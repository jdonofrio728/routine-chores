"""Optional per-item TODO rewards backed by persistent Home Assistant storage."""

from __future__ import annotations

import asyncio
import logging
from typing import Any

import voluptuous as vol
from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant, ServiceCall, SupportsResponse, callback
from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers import selector
from homeassistant.helpers.dispatcher import async_dispatcher_send
from homeassistant.helpers.event import async_track_state_change_event
from homeassistant.helpers.storage import Store

from .coin_services import _person_config_entry
from .const import (
    CONF_PERSON_ID,
    CONF_TODO_ENTITY,
    CONF_TYPE,
    DATA_TODO_REWARD_LOCKS,
    DOMAIN,
    SERVICE_CREATE_TODO,
    SERVICE_SET_TODO_COINS,
    TYPE_PERSON,
)
from .ledger import CoinLedger

_LOGGER = logging.getLogger(__name__)

STORAGE_VERSION = 1
STORAGE_KEY = f"{DOMAIN}_todo_rewards"
SIGNAL_TODO_REWARDS_UPDATED = f"{DOMAIN}_todo_rewards_updated"

_PERSON_SELECTOR = selector.EntitySelector(
    selector.EntitySelectorConfig(domain="person")
)


def _non_negative_integer(value: Any) -> int:
    """Validate a non-negative whole number without truncating decimals."""
    if isinstance(value, bool):
        raise vol.Invalid("Expected a non-negative whole number")
    if isinstance(value, int):
        coins = value
    elif (
        isinstance(value, float)
        and value.is_integer()
        or isinstance(value, str)
        and value.isdecimal()
    ):
        coins = int(value)
    else:
        raise vol.Invalid("Expected a non-negative whole number")
    if coins < 0:
        raise vol.Invalid("Expected a non-negative whole number")
    return coins


class TodoRewardStore:
    """Persistent optional coin values keyed by TODO list registry ID and UID."""

    def __init__(self, hass: HomeAssistant) -> None:
        """Initialize the store and its in-memory reward mapping."""
        self.hass = hass
        self._store = Store(hass, STORAGE_VERSION, STORAGE_KEY)
        self._rewards: dict[str, dict[str, int]] = {}
        self._lock = asyncio.Lock()

    async def async_load(self) -> None:
        """Load and validate persisted TODO reward values."""
        data = await self._store.async_load()
        raw_rewards = data.get("rewards", {}) if isinstance(data, dict) else {}
        if not isinstance(raw_rewards, dict):
            raw_rewards = {}

        rewards: dict[str, dict[str, int]] = {}
        discarded = 0
        for list_id, raw_items in raw_rewards.items():
            if not isinstance(list_id, str) or not list_id or not isinstance(
                raw_items, dict
            ):
                discarded += 1
                continue
            items: dict[str, int] = {}
            for uid, coins in raw_items.items():
                if (
                    isinstance(uid, str)
                    and uid
                    and isinstance(coins, int)
                    and not isinstance(coins, bool)
                    and coins > 0
                ):
                    items[uid] = coins
                else:
                    discarded += 1
            if items:
                rewards[list_id] = items

        self._rewards = rewards
        if discarded:
            _LOGGER.warning(
                "Ignored %d malformed TODO reward record(s) in Routine Chores",
                discarded,
            )

    def rewards(self, list_id: str) -> dict[str, int]:
        """Return a copy of one TODO list's UID-to-coins mapping."""
        return dict(self._rewards.get(list_id, {}))

    async def async_set(self, list_id: str, uid: str, coins: int) -> None:
        """Set one reward, or remove it when coins is zero, with rollback on error."""
        async with self._lock:
            previous_list = self._rewards.get(list_id)
            had_list = list_id in self._rewards
            if coins and previous_list and previous_list.get(uid) == coins:
                return
            if not coins and (not previous_list or uid not in previous_list):
                return

            updated = dict(previous_list or {})
            if coins:
                updated[uid] = coins
            else:
                updated.pop(uid, None)

            if updated:
                self._rewards[list_id] = updated
            else:
                self._rewards.pop(list_id, None)
            try:
                await self._store.async_save({"rewards": self._rewards})
            except Exception:
                if had_list:
                    self._rewards[list_id] = dict(previous_list or {})
                else:
                    self._rewards.pop(list_id, None)
                raise

        async_dispatcher_send(self.hass, SIGNAL_TODO_REWARDS_UPDATED, list_id)

    async def async_prune_missing(
        self,
        list_id: str,
        existing_uids: set[str],
        expected_rewards: dict[str, int],
    ) -> None:
        """Prune unchanged snapshot entries absent from a successful full fetch."""
        async with self._lock:
            previous_list = self._rewards.get(list_id)
            if not previous_list:
                return
            updated = dict(previous_list)
            for uid, coins in expected_rewards.items():
                if uid not in existing_uids and updated.get(uid) == coins:
                    updated.pop(uid, None)
            if updated == previous_list:
                return

            if updated:
                self._rewards[list_id] = updated
            else:
                self._rewards.pop(list_id, None)
            try:
                await self._store.async_save({"rewards": self._rewards})
            except Exception:
                self._rewards[list_id] = dict(previous_list)
                raise

        async_dispatcher_send(self.hass, SIGNAL_TODO_REWARDS_UPDATED, list_id)


def _linked_person_entries(hass: HomeAssistant, todo_entity: str) -> list[ConfigEntry]:
    """Return enabled person entries linked to a TODO entity."""
    return [
        entry
        for entry in hass.config_entries.async_entries(DOMAIN)
        if entry.data.get(CONF_TYPE) == TYPE_PERSON
        and not entry.disabled_by
        and entry.data.get(CONF_TODO_ENTITY) == todo_entity
    ]


def _todo_list_registry_id(hass: HomeAssistant, todo_entity: str) -> str:
    """Resolve the stable entity-registry ID for a TODO list."""
    registry_entry = er.async_get(hass).async_get(todo_entity)
    if registry_entry is None or registry_entry.domain != "todo":
        raise HomeAssistantError(f"{todo_entity} is not a registered TODO list")
    return registry_entry.id


def _list_lock(hass: HomeAssistant, list_id: str) -> asyncio.Lock:
    """Return the lock serializing assignment and reconciliation for one list."""
    domain_data = hass.data.setdefault(DOMAIN, {})
    locks = domain_data.setdefault(DATA_TODO_REWARD_LOCKS, {})
    return locks.setdefault(list_id, asyncio.Lock())


async def _async_get_items(
    hass: HomeAssistant, todo_entity: str
) -> list[dict[str, Any]]:
    """Fetch and validate every item on a TODO list."""
    result = await hass.services.async_call(
        "todo",
        "get_items",
        {"entity_id": todo_entity},
        blocking=True,
        return_response=True,
    )
    items = (result or {}).get(todo_entity, {}).get("items")
    if not isinstance(items, list):
        raise HomeAssistantError(f"Unable to read TODO items from {todo_entity}")
    return [item for item in items if isinstance(item, dict)]


def _item_uids(items: list[dict[str, Any]]) -> set[str]:
    """Return the valid provider UIDs in a TODO item snapshot."""
    return {
        item["uid"]
        for item in items
        if isinstance(item.get("uid"), str) and item["uid"]
    }


async def async_create_todo(
    hass: HomeAssistant,
    store: TodoRewardStore,
    *,
    person: str,
    item: str,
    coins: int,
) -> dict[str, Any]:
    """Create a pending TODO item and optionally assign its completion reward."""
    entry = _person_config_entry(hass, person)
    todo_entity = entry.data.get(CONF_TODO_ENTITY)
    if not todo_entity:
        raise HomeAssistantError(f"{entry.title} does not have a linked TODO list")
    if coins and len(_linked_person_entries(hass, todo_entity)) != 1:
        raise HomeAssistantError(
            "TODO rewards require the list to be linked to exactly one enabled person"
        )
    return await async_create_todo_on_list(
        hass,
        store,
        todo_entity=todo_entity,
        item=item,
        coins=coins,
        reward_service="routine_chores.set_todo_coins",
    )


async def async_create_todo_on_list(
    hass: HomeAssistant,
    store: TodoRewardStore,
    *,
    todo_entity: str,
    item: str,
    coins: int,
    reward_service: str,
) -> dict[str, Any]:
    """Create an item on a validated list and reliably identify its new UID."""
    list_id = _todo_list_registry_id(hass, todo_entity)

    async with _list_lock(hass, list_id):
        before_uids = _item_uids(await _async_get_items(hass, todo_entity))
        await hass.services.async_call(
            "todo",
            "add_item",
            {"entity_id": todo_entity, "item": item},
            blocking=True,
        )
        try:
            after_items = await _async_get_items(hass, todo_entity)
        except Exception as err:
            raise HomeAssistantError(
                f"The TODO item may have been created on {todo_entity}, but its UID "
                "could not be identified reliably because the list could not be read "
                "after creation"
            ) from err

        new_uids = _item_uids(after_items) - before_uids
        if len(new_uids) != 1:
            raise HomeAssistantError(
                f"The TODO item may have been created on {todo_entity}, but its UID "
                "could not be identified reliably: expected exactly one new UID, "
                f"found {len(new_uids)}"
            )

        item_uid = next(iter(new_uids))
        created_item = next(
            item for item in after_items if item.get("uid") == item_uid
        )
        if created_item.get("status") != "needs_action":
            raise HomeAssistantError(
                f"TODO item {item_uid} was created on {todo_entity}, but it is not "
                "pending; no reward was assigned"
            )

        if coins:
            try:
                await store.async_set(list_id, item_uid, coins)
            except Exception as err:
                raise HomeAssistantError(
                    f"TODO item {item_uid} was created on {todo_entity}, but saving "
                    f"its reward failed. Retry assignment with {reward_service} "
                    "instead of creating a duplicate TODO."
                ) from err

    return {"item_uid": item_uid, "todo_entity": todo_entity, "coins": coins}


async def async_set_todo_coins(
    hass: HomeAssistant,
    store: TodoRewardStore,
    *,
    person: str,
    item_uid: str,
    coins: int,
) -> None:
    """Assign or clear a pending TODO item's optional reward."""
    entry = _person_config_entry(hass, person)
    todo_entity = entry.data.get(CONF_TODO_ENTITY)
    if not todo_entity:
        raise HomeAssistantError(f"{entry.title} does not have a linked TODO list")
    if len(_linked_person_entries(hass, todo_entity)) != 1:
        raise HomeAssistantError(
            "TODO rewards require the list to be linked to exactly one enabled person"
        )
    await async_set_todo_coins_on_list(
        hass,
        store,
        todo_entity=todo_entity,
        item_uid=item_uid,
        coins=coins,
    )


async def async_set_todo_coins_on_list(
    hass: HomeAssistant,
    store: TodoRewardStore,
    *,
    todo_entity: str,
    item_uid: str,
    coins: int,
) -> None:
    """Assign or clear a reward on a validated TODO list."""
    list_id = _todo_list_registry_id(hass, todo_entity)

    async with _list_lock(hass, list_id):
        items = await _async_get_items(hass, todo_entity)
        item = next((item for item in items if item.get("uid") == item_uid), None)
        if item is None:
            raise HomeAssistantError(
                f"TODO item {item_uid} does not exist on {todo_entity}"
            )
        if coins and item.get("status") != "needs_action":
            raise HomeAssistantError("Coins can only be assigned to a pending TODO item")
        await store.async_set(list_id, item_uid, coins)


async def async_reconcile_todo_rewards(
    hass: HomeAssistant,
    entry: ConfigEntry,
    store: TodoRewardStore,
    ledger: CoinLedger,
) -> None:
    """Award completed rewarded items once and prune metadata for deleted items."""
    todo_entity = entry.data.get(CONF_TODO_ENTITY)
    if not todo_entity:
        return
    linked_entries = _linked_person_entries(hass, todo_entity)
    if len(linked_entries) != 1 or linked_entries[0].entry_id != entry.entry_id:
        return
    try:
        list_id = _todo_list_registry_id(hass, todo_entity)
    except HomeAssistantError:
        _LOGGER.debug("Skipping rewards for unregistered TODO list %s", todo_entity)
        return

    async with _list_lock(hass, list_id):
        rewards = store.rewards(list_id)
        if not rewards:
            return
        try:
            items = await _async_get_items(hass, todo_entity)
        except Exception:
            _LOGGER.warning(
                "Unable to reconcile TODO rewards for %s (%s)",
                entry.title,
                todo_entity,
                exc_info=True,
            )
            return

        by_uid = {
            item["uid"]: item
            for item in items
            if isinstance(item.get("uid"), str) and item["uid"]
        }
        for uid, coins in rewards.items():
            item = by_uid.get(uid)
            if not item or item.get("status") != "completed":
                continue
            summary = item.get("summary")
            reason = f"Completed TODO: {summary if isinstance(summary, str) else uid}"
            try:
                await ledger.async_apply(
                    entry.data[CONF_PERSON_ID],
                    coins,
                    reason,
                    source="todo_completion",
                    person_name=entry.title,
                    entry_id=entry.entry_id,
                    idempotency_key=f"todo_completion:{list_id}:{uid}",
                )
            except Exception:
                _LOGGER.exception(
                    "Unable to award TODO completion coins to %s for item %s",
                    entry.title,
                    uid,
                )

        try:
            await store.async_prune_missing(list_id, set(by_uid), rewards)
        except Exception:
            _LOGGER.exception("Unable to prune deleted TODO reward metadata")


@callback
def async_track_todo_rewards(
    hass: HomeAssistant,
    entry: ConfigEntry,
    store: TodoRewardStore,
    ledger: CoinLedger,
):
    """Reconcile a person's linked TODO rewards after list state changes."""

    @callback
    def _handle_todo_update(event) -> None:
        hass.async_create_task(async_reconcile_todo_rewards(hass, entry, store, ledger))

    return async_track_state_change_event(
        hass,
        [entry.data[CONF_TODO_ENTITY]],
        _handle_todo_update,
    )


def async_register_todo_reward_service(
    hass: HomeAssistant, store: TodoRewardStore
) -> None:
    """Register the intentionally unprotected TODO creation and reward actions."""
    if hass.services.has_service(DOMAIN, SERVICE_SET_TODO_COINS):
        return

    async def handle_set_todo_coins(call: ServiceCall) -> None:
        await async_set_todo_coins(
            hass,
            store,
            person=call.data["person"],
            item_uid=call.data["item_uid"],
            coins=call.data["coins"],
        )

    async def handle_create_todo(call: ServiceCall) -> dict[str, Any]:
        return await async_create_todo(
            hass,
            store,
            person=call.data["person"],
            item=call.data["item"],
            coins=call.data["coins"],
        )

    hass.services.async_register(
        DOMAIN,
        SERVICE_SET_TODO_COINS,
        handle_set_todo_coins,
        schema=vol.Schema(
            {
                vol.Required("person"): _PERSON_SELECTOR,
                vol.Required("item_uid"): vol.All(str, vol.Length(min=1, max=500)),
                vol.Required("coins"): _non_negative_integer,
            }
        ),
    )
    hass.services.async_register(
        DOMAIN,
        SERVICE_CREATE_TODO,
        handle_create_todo,
        schema=vol.Schema(
            {
                vol.Required("person"): _PERSON_SELECTOR,
                vol.Required("item"): vol.All(str, vol.Length(min=1)),
                vol.Optional("coins", default=0): _non_negative_integer,
            }
        ),
        supports_response=SupportsResponse.OPTIONAL,
    )
