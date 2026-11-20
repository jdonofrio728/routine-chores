"""WebSocket API for paginated coin transaction history."""

from __future__ import annotations

import voluptuous as vol
from homeassistant.components import websocket_api
from homeassistant.core import HomeAssistant

from .const import (
    CONF_PERSON_ID,
    CONF_TYPE,
    DATA_COIN_LEDGER,
    DOMAIN,
    TYPE_PERSON,
)


@websocket_api.websocket_command(
    {
        vol.Required("type"): f"{DOMAIN}/coin_transactions",
        vol.Optional("account_id"): str,
        vol.Optional("entry_id"): str,
        vol.Optional("offset", default=0): vol.All(vol.Coerce(int), vol.Range(min=0)),
        vol.Optional("limit", default=20): vol.All(
            vol.Coerce(int), vol.Range(min=1, max=100)
        ),
    }
)
@websocket_api.async_response
async def websocket_coin_transactions(hass, connection, msg):
    """Return one page of transactions, newest first."""
    ledger = hass.data[DOMAIN][DATA_COIN_LEDGER]
    connection.send_result(
        msg["id"],
        coin_history_response(hass, ledger, msg),
    )


def coin_history_response(hass, ledger, msg):
    """Build a page of transactions and authoritative current balances."""
    entries = [
        entry
        for entry in hass.config_entries.async_entries(DOMAIN)
        if entry.data.get(CONF_TYPE) == TYPE_PERSON and not entry.disabled_by
    ]

    requested_entry_id = msg.get("entry_id")
    if requested_entry_id:
        entries = [
            entry for entry in entries if entry.entry_id == requested_entry_id
        ]
        account_id = (
            entries[0].data[CONF_PERSON_ID]
            if entries
            else msg.get("account_id", "__missing_account__")
        )
    else:
        account_id = msg.get("account_id")

    transactions, total = ledger.transactions(
        account_id=account_id,
        offset=msg["offset"],
        limit=msg["limit"],
    )
    accounts = [
        {
            "entry_id": entry.entry_id,
            "account_id": entry.data[CONF_PERSON_ID],
            "balance": ledger.balance(entry.data[CONF_PERSON_ID]),
        }
        for entry in entries
        if account_id is None or entry.data[CONF_PERSON_ID] == account_id
    ]
    return {
        "transactions": transactions,
        "total": total,
        "accounts": accounts,
        "offset": msg["offset"],
        "limit": msg["limit"],
    }


def async_register_websocket_api(hass: HomeAssistant) -> None:
    """Register the history endpoint."""
    websocket_api.async_register_command(hass, websocket_coin_transactions)
