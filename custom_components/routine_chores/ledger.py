"""Persistent per-person coin ledger."""

from __future__ import annotations

import asyncio
import logging
from datetime import date
from typing import Any
from uuid import uuid4

from homeassistant.core import HomeAssistant
from homeassistant.helpers import dispatcher
from homeassistant.helpers.storage import Store
from homeassistant.util import dt as dt_util

from .const import DAILY_BONUS_COINS, DOMAIN

_LOGGER = logging.getLogger(__name__)

STORAGE_VERSION = 1
STORAGE_KEY = f"{DOMAIN}_coin_ledger"
SIGNAL_COINS_UPDATED = f"{DOMAIN}_coins_updated"


class CoinLedger:
    """Append-only transaction ledger stored in Home Assistant storage."""

    def __init__(self, hass: HomeAssistant) -> None:
        """Initialize the store and in-memory transaction index."""
        self.hass = hass
        self._store = Store(hass, STORAGE_VERSION, STORAGE_KEY)
        self._transactions: list[dict[str, Any]] = []
        self._idempotency_keys: set[str] = set()
        self._lock = asyncio.Lock()

    async def async_load(self) -> None:
        """Load and validate the persisted transaction list."""
        data = await self._store.async_load()
        raw_transactions = (
            data.get("transactions", []) if isinstance(data, dict) else []
        )
        if not isinstance(raw_transactions, list):
            raw_transactions = []
        self._transactions = [
            transaction
            for transaction in raw_transactions
            if isinstance(transaction, dict)
            and isinstance(transaction.get("account_id"), str)
            and isinstance(transaction.get("amount"), int)
            and not isinstance(transaction.get("amount"), bool)
            and isinstance(transaction.get("timestamp"), str)
        ]
        self._idempotency_keys = {
            key
            for transaction in self._transactions
            if isinstance((key := transaction.get("idempotency_key")), str)
        }
        if len(self._transactions) != len(raw_transactions):
            _LOGGER.warning(
                "Ignored malformed transaction(s) in the Routine Chores coin ledger"
            )

    def balance(self, account_id: str) -> int:
        """Return a person's balance, calculated from the ledger."""
        return sum(
            transaction["amount"]
            for transaction in self._transactions
            if transaction["account_id"] == account_id
        )

    def last_transaction(self, account_id: str) -> dict[str, Any] | None:
        """Return the newest transaction for one account, if any."""
        return next(
            (
                transaction
                for transaction in reversed(self._transactions)
                if transaction["account_id"] == account_id
            ),
            None,
        )

    def transactions(
        self,
        *,
        account_id: str | None = None,
        offset: int = 0,
        limit: int = 20,
    ) -> tuple[list[dict[str, Any]], int]:
        """Return newest-first transactions and the total matching count."""
        matching = [
            transaction
            for transaction in self._transactions
            if account_id is None or transaction["account_id"] == account_id
        ]
        matching.reverse()
        return matching[offset : offset + limit], len(matching)

    async def async_apply(
        self,
        account_id: str,
        amount: int,
        reason: str,
        *,
        source: str,
        person_name: str | None = None,
        entry_id: str | None = None,
        user_id: str | None = None,
        idempotency_key: str | None = None,
    ) -> dict[str, Any] | None:
        """Append and persist one transaction.

        A repeated idempotency key is ignored. A failed save rolls the in-memory
        append back so the balance sensor never reports an unpersisted change.
        """
        if amount == 0:
            raise ValueError("Coin transactions must have a non-zero amount")
        if not reason.strip():
            raise ValueError("A reason is required for coin transactions")

        async with self._lock:
            if idempotency_key and idempotency_key in self._idempotency_keys:
                return None

            new_balance = self.balance(account_id) + amount
            if new_balance < 0:
                raise ValueError("The person does not have enough coins")

            transaction: dict[str, Any] = {
                "id": uuid4().hex,
                "account_id": account_id,
                "timestamp": dt_util.utcnow().isoformat(),
                "amount": amount,
                "balance_after": new_balance,
                "reason": reason.strip(),
                "source": source,
            }
            if person_name:
                transaction["person_name"] = person_name
            if entry_id:
                transaction["entry_id"] = entry_id
            if user_id:
                transaction["user_id"] = user_id
            if idempotency_key:
                transaction["idempotency_key"] = idempotency_key

            self._transactions.append(transaction)
            if idempotency_key:
                self._idempotency_keys.add(idempotency_key)
            try:
                await self._store.async_save({"transactions": self._transactions})
            except Exception:
                self._transactions.pop()
                if idempotency_key:
                    self._idempotency_keys.discard(idempotency_key)
                raise

        dispatcher.async_dispatcher_send(self.hass, SIGNAL_COINS_UPDATED, account_id)
        return transaction

    async def async_backfill_daily_bonus(
        self,
        account_id: str,
        reward_date: date,
        *,
        person_name: str | None = None,
        entry_id: str | None = None,
        user_id: str | None = None,
    ) -> dict[str, Any] | None:
        """Record the fixed daily bonus for a previously missed date."""
        return await self.async_apply(
            account_id,
            DAILY_BONUS_COINS,
            "Daily bonus backfilled by a user",
            source="daily_bonus_backfill",
            person_name=person_name,
            entry_id=entry_id,
            user_id=user_id,
            idempotency_key=f"daily_bonus:{account_id}:{reward_date.isoformat()}",
        )
