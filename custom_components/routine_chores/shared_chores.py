"""Shared TODO chores, coin values, and claiming into personal lists."""

from __future__ import annotations

import logging
from typing import Any

import voluptuous as vol
from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant, ServiceCall, SupportsResponse
from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers import selector

from .coin_services import _person_config_entry
from .const import (
    CONF_TODO_ENTITY,
    CONF_TYPE,
    DOMAIN,
    SERVICE_CLAIM_SHARED_TODO,
    SERVICE_CREATE_SHARED_TODO,
    SERVICE_SET_SHARED_TODO_COINS,
    TYPE_SHARED,
)
from .todo_rewards import (
    TodoRewardStore,
    _async_get_items,
    _linked_person_entries,
    _list_lock,
    _non_negative_integer,
    _todo_list_registry_id,
    async_create_todo_on_list,
    async_set_todo_coins_on_list,
)

_LOGGER = logging.getLogger(__name__)

_PERSON_SELECTOR = selector.EntitySelector(
    selector.EntitySelectorConfig(domain="person")
)


def shared_todo_entity(hass: HomeAssistant) -> str | None:
    """Return the enabled shared TODO entity, when configured."""
    entry = next(
        (
            entry
            for entry in hass.config_entries.async_entries(DOMAIN)
            if entry.data.get(CONF_TYPE) == TYPE_SHARED and not entry.disabled_by
        ),
        None,
    )
    return entry.data.get(CONF_TODO_ENTITY) if entry else None


def _shared_entry(hass: HomeAssistant) -> ConfigEntry:
    """Return the enabled shared entry or raise a configuration error."""
    entry = next(
        (
            entry
            for entry in hass.config_entries.async_entries(DOMAIN)
            if entry.data.get(CONF_TYPE) == TYPE_SHARED and not entry.disabled_by
        ),
        None,
    )
    if entry is None or not entry.data.get(CONF_TODO_ENTITY):
        raise HomeAssistantError("Configure a Shared Chores TODO list first")
    return entry


def _validated_shared_todo_entity(hass: HomeAssistant) -> str:
    """Return a dedicated shared list that no enabled person also owns."""
    todo_entity = _shared_entry(hass).data[CONF_TODO_ENTITY]
    if _linked_person_entries(hass, todo_entity):
        raise HomeAssistantError(
            "The Shared Chores TODO list must not be linked to a person"
        )
    return todo_entity


async def async_create_shared_todo(
    hass: HomeAssistant,
    store: TodoRewardStore,
    *,
    item: str,
    coins: int,
) -> dict[str, Any]:
    """Create a pending shared chore with an optional completion reward."""
    todo_entity = _validated_shared_todo_entity(hass)
    return await async_create_todo_on_list(
        hass,
        store,
        todo_entity=todo_entity,
        item=item,
        coins=coins,
        reward_service="routine_chores.set_shared_todo_coins",
    )


async def async_set_shared_todo_coins(
    hass: HomeAssistant,
    store: TodoRewardStore,
    *,
    item_uid: str,
    coins: int,
) -> None:
    """Assign or clear a pending shared chore's optional reward."""
    todo_entity = _validated_shared_todo_entity(hass)
    await async_set_todo_coins_on_list(
        hass,
        store,
        todo_entity=todo_entity,
        item_uid=item_uid,
        coins=coins,
    )


async def async_claim_shared_todo(
    hass: HomeAssistant,
    store: TodoRewardStore,
    *,
    person: str,
    item_uid: str,
) -> dict[str, Any]:
    """Move a shared chore and its reward to one person's linked TODO list."""
    shared_entity = _validated_shared_todo_entity(hass)
    entry = _person_config_entry(hass, person)
    target_entity = entry.data.get(CONF_TODO_ENTITY)
    if not target_entity:
        raise HomeAssistantError(f"{entry.title} does not have a linked TODO list")
    if target_entity == shared_entity:
        raise HomeAssistantError("A person's TODO list must differ from the shared list")

    linked_targets = _linked_person_entries(hass, target_entity)
    if len(linked_targets) != 1 or linked_targets[0].entry_id != entry.entry_id:
        raise HomeAssistantError(
            "Claiming requires the destination list to be linked to exactly one "
            "enabled person"
        )

    shared_list_id = _todo_list_registry_id(hass, shared_entity)
    async with _list_lock(hass, shared_list_id):
        items = await _async_get_items(hass, shared_entity)
        source_item = next(
            (item for item in items if item.get("uid") == item_uid), None
        )
        if source_item is None:
            raise HomeAssistantError(
                f"Shared TODO item {item_uid} does not exist on {shared_entity}; "
                "it may already have been claimed"
            )
        if source_item.get("status") != "needs_action":
            raise HomeAssistantError("Only a pending shared TODO item can be claimed")
        summary = source_item.get("summary")
        if not isinstance(summary, str) or not summary.strip():
            raise HomeAssistantError("The shared TODO item does not have a valid name")

        coins = store.rewards(shared_list_id).get(item_uid, 0)
        try:
            response = await async_create_todo_on_list(
                hass,
                store,
                todo_entity=target_entity,
                item=summary,
                coins=coins,
                reward_service="routine_chores.set_todo_coins",
            )
        except HomeAssistantError as err:
            raise HomeAssistantError(
                f"Unable to finish claiming shared TODO item {item_uid}. The shared "
                "item has not been removed. Check the destination list before "
                f"retrying so an existing copy is not duplicated. {err}"
            ) from err

        target_uid = response["item_uid"]
        try:
            await hass.services.async_call(
                "todo",
                "remove_item",
                {"entity_id": shared_entity, "item": item_uid},
                blocking=True,
            )
        except Exception as err:
            raise HomeAssistantError(
                f"The chore was copied to {target_entity} as TODO item {target_uid}, "
                f"but shared item {item_uid} could not be removed. Do not claim it "
                "again; remove the original shared item manually."
            ) from err

        try:
            await store.async_set(shared_list_id, item_uid, 0)
        except Exception:
            # The item itself is gone, so this stale metadata cannot be paid or
            # claimed. Keep the successful claim result and leave a useful log.
            _LOGGER.exception(
                "Unable to clear reward metadata for removed shared TODO item %s",
                item_uid,
            )

    return {**response, "shared_item_uid": item_uid}


def async_register_shared_chore_services(
    hass: HomeAssistant, store: TodoRewardStore
) -> None:
    """Register shared TODO creation, reward assignment, and claiming actions."""
    if hass.services.has_service(DOMAIN, SERVICE_CREATE_SHARED_TODO):
        return

    async def handle_create(call: ServiceCall) -> dict[str, Any]:
        return await async_create_shared_todo(
            hass,
            store,
            item=call.data["item"],
            coins=call.data["coins"],
        )

    async def handle_set_coins(call: ServiceCall) -> None:
        await async_set_shared_todo_coins(
            hass,
            store,
            item_uid=call.data["item_uid"],
            coins=call.data["coins"],
        )

    async def handle_claim(call: ServiceCall) -> dict[str, Any]:
        return await async_claim_shared_todo(
            hass,
            store,
            person=call.data["person"],
            item_uid=call.data["item_uid"],
        )

    hass.services.async_register(
        DOMAIN,
        SERVICE_CREATE_SHARED_TODO,
        handle_create,
        schema=vol.Schema(
            {
                vol.Required("item"): vol.All(str, vol.Length(min=1)),
                vol.Optional("coins", default=0): _non_negative_integer,
            }
        ),
        supports_response=SupportsResponse.OPTIONAL,
    )
    hass.services.async_register(
        DOMAIN,
        SERVICE_SET_SHARED_TODO_COINS,
        handle_set_coins,
        schema=vol.Schema(
            {
                vol.Required("item_uid"): vol.All(str, vol.Length(min=1, max=500)),
                vol.Required("coins"): _non_negative_integer,
            }
        ),
    )
    hass.services.async_register(
        DOMAIN,
        SERVICE_CLAIM_SHARED_TODO,
        handle_claim,
        schema=vol.Schema(
            {
                vol.Required("person"): _PERSON_SELECTOR,
                vol.Required("item_uid"): vol.All(str, vol.Length(min=1, max=500)),
            }
        ),
        supports_response=SupportsResponse.OPTIONAL,
    )
