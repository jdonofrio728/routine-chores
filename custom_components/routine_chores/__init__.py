"""The Routine Chores integration.

One config entry per person holds that person's chores, each with its own
weekday schedule and time-of-day group, and may link a Home Assistant TODO list
for the dashboard. It creates one switch per chore, per-person "all chores
done" binary sensors, and coin balance and missed-day sensors. Persistent
stores back coin actions, daily completion bonuses, optional TODO item rewards,
shared TODO claiming, and missed-day counts. Additional config entries provide
a dedicated shared TODO list and an optional global all-done binary sensor.
"""

from __future__ import annotations

import logging

from homeassistant.config_entries import ConfigEntry
from homeassistant.const import EVENT_HOMEASSISTANT_STOP, Platform
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers import config_validation as cv
from homeassistant.helpers.event import async_track_time_change

from . import static
from .coin_services import async_register_coin_services, async_track_daily_chores
from .const import (
    CONF_CHORES,
    CONF_TIME_OF_DAY,
    CONF_TODO_ENTITY,
    CONF_TYPE,
    DATA_COIN_LEDGER,
    DATA_MISSED_DAY_STORE,
    DATA_TODO_REWARD_STORE,
    DOMAIN,
    TIME_OF_DAY_ALL_DAY,
    TIME_OF_DAY_VALUES,
    TYPE_PERSON,
    TYPE_SENSOR,
    TYPE_SHARED,
)
from .ledger import CoinLedger
from .missed_days import MissedDayStore
from .shared_chores import async_register_shared_chore_services
from .todo_rewards import (
    TodoRewardStore,
    async_reconcile_todo_rewards,
    async_register_todo_reward_service,
    async_track_todo_rewards,
)
from .websocket import async_register_websocket_api

try:
    # HA 2024.6 – 2025.11: ConfigType lives in homeassistant.core.
    from homeassistant.core import ConfigType
except ImportError:  # pragma: no cover — HA ≥ 2025.12 moved it back to
    # homeassistant.helpers.typing.
    from homeassistant.helpers.typing import ConfigType

_LOGGER = logging.getLogger(__name__)

PLATFORMS_BY_TYPE = {
    TYPE_PERSON: (Platform.SWITCH, Platform.BINARY_SENSOR, Platform.SENSOR),
    TYPE_SENSOR: (Platform.BINARY_SENSOR,),
    TYPE_SHARED: (),
}
CONFIG_SCHEMA = cv.config_entry_only_config_schema(DOMAIN)


async def async_setup(hass: HomeAssistant, config: ConfigType) -> bool:
    """Set up persistent coin services and serve the dashboard card.

    The compiled card bundle is exposed at /routine_chores/ and registered
    as a Lovelace resource (best effort — storage dashboards only).
    """
    await static.async_register_static_paths(hass)

    domain_data = hass.data.setdefault(DOMAIN, {})
    ledger = CoinLedger(hass)
    await ledger.async_load()
    domain_data[DATA_COIN_LEDGER] = ledger
    missed_days = MissedDayStore(hass)
    await missed_days.async_load()
    domain_data[DATA_MISSED_DAY_STORE] = missed_days
    todo_rewards = TodoRewardStore(hass)
    await todo_rewards.async_load()
    domain_data[DATA_TODO_REWARD_STORE] = todo_rewards
    async_register_coin_services(hass, ledger, missed_days)
    async_register_todo_reward_service(hass, todo_rewards)
    async_register_shared_chore_services(hass, todo_rewards)
    async_register_websocket_api(hass)
    unsubscribe = async_track_daily_chores(hass, ledger, missed_days)
    domain_data["daily_chores_unsubscribe"] = unsubscribe
    hass.bus.async_listen_once(EVENT_HOMEASSISTANT_STOP, lambda event: unsubscribe())

    # Don't block setup on the lovelace resource store becoming available.
    hass.async_create_task(static.async_register_lovelace_resource(hass))
    return True


async def async_setup_entry(hass: HomeAssistant, entry: ConfigEntry) -> bool:
    """Set up a person or the global all-done sensor from a config entry."""
    hass.data.setdefault(DOMAIN, {})

    platforms = PLATFORMS_BY_TYPE.get(entry.data.get(CONF_TYPE))
    if platforms is None:
        _LOGGER.error(
            "Unknown Routine Chores entry type %r — please remove this entry "
            "and re-add it",
            entry.data.get(CONF_TYPE),
        )
        return False

    # Reload the entry whenever its data changes (options flow saves).
    entry.async_on_unload(entry.add_update_listener(_async_update_listener))

    todo_entity = (
        entry.data.get(CONF_TODO_ENTITY)
        if entry.data.get(CONF_TYPE) == TYPE_PERSON
        else None
    )
    if todo_entity:
        @callback
        def handle_todo_midnight(now) -> None:
            """Reward and then reset this person's linked TODO list at midnight."""
            _handle_todo_midnight(hass, entry, now)

        entry.async_on_unload(
            async_track_time_change(
                hass,
                handle_todo_midnight,
                hour=0,
                minute=0,
                second=0,
            )
        )

    if platforms:
        await hass.config_entries.async_forward_entry_setups(entry, list(platforms))

    if todo_entity:
        todo_rewards = hass.data[DOMAIN][DATA_TODO_REWARD_STORE]
        ledger = hass.data[DOMAIN][DATA_COIN_LEDGER]
        entry.async_on_unload(
            async_track_todo_rewards(hass, entry, todo_rewards, ledger)
        )
        hass.async_create_task(
            async_reconcile_todo_rewards(hass, entry, todo_rewards, ledger)
        )
    return True


async def async_migrate_entry(hass: HomeAssistant, entry: ConfigEntry) -> bool:
    """Add a time-of-day group to older chore records.

    Existing chores become All Day, preserving their IDs, schedules, and
    restored switch state.
    """
    if entry.version > 2:
        _LOGGER.error(
            "Cannot migrate Routine Chores entry %s from newer version %s",
            entry.title,
            entry.version,
        )
        return False

    data = dict(entry.data)
    if data.get(CONF_TYPE) == TYPE_PERSON:
        chores = []
        for chore in data.get(CONF_CHORES, []):
            updated = dict(chore)
            if updated.get(CONF_TIME_OF_DAY) not in TIME_OF_DAY_VALUES:
                updated[CONF_TIME_OF_DAY] = TIME_OF_DAY_ALL_DAY
            chores.append(updated)
        data[CONF_CHORES] = chores

    hass.config_entries.async_update_entry(entry, data=data, version=2)
    _LOGGER.info("Migrated Routine Chores entry %s to version 2", entry.title)
    return True


async def _async_update_listener(hass: HomeAssistant, entry: ConfigEntry) -> None:
    """Reload the entry when its data changes."""
    await async_reload_entry(hass, entry)


@callback
def _handle_todo_midnight(hass: HomeAssistant, entry: ConfigEntry, now) -> None:
    """Reconcile rewards before removing completed TODO items at midnight."""
    hass.async_create_task(_async_finish_todo_day(hass, entry))


async def _async_finish_todo_day(hass: HomeAssistant, entry: ConfigEntry) -> None:
    """Award completed items before the midnight cleanup can delete them."""
    await async_reconcile_todo_rewards(
        hass,
        entry,
        hass.data[DOMAIN][DATA_TODO_REWARD_STORE],
        hass.data[DOMAIN][DATA_COIN_LEDGER],
    )
    await _async_clear_completed_todos(
        hass, entry.data[CONF_TODO_ENTITY], entry.title
    )


async def _async_clear_completed_todos(
    hass: HomeAssistant, todo_entity: str, person_name: str
) -> None:
    """Remove completed items without changing incomplete items."""
    completed_count: int | None = None
    try:
        result = await hass.services.async_call(
            "todo",
            "get_items",
            {"entity_id": todo_entity, "status": ["completed"]},
            blocking=True,
            return_response=True,
        )
    except Exception:
        _LOGGER.warning(
            "Unable to count completed TODO items for %s (%s); "
            "will still attempt to remove them",
            person_name,
            todo_entity,
            exc_info=True,
        )
    else:
        items = (result or {}).get(todo_entity, {}).get("items", [])
        completed_count = sum(
            1
            for item in items
            if isinstance(item, dict) and item.get("uid")
        )

    try:
        await hass.services.async_call(
            "todo",
            "remove_completed_items",
            {"entity_id": todo_entity},
            blocking=True,
        )
    except Exception:
        _LOGGER.warning(
            "Unable to remove completed TODO items for %s (%s). "
            "The linked list may not support deleting items.",
            person_name,
            todo_entity,
            exc_info=True,
        )
        return

    if completed_count is None:
        _LOGGER.info(
            "Midnight cleanup removed completed TODO items for %s (%s); "
            "count unavailable",
            person_name,
            todo_entity,
        )
    else:
        _LOGGER.info(
            "Midnight cleanup removed %d completed TODO item(s) for %s (%s)",
            completed_count,
            person_name,
            todo_entity,
        )


async def async_unload_entry(hass: HomeAssistant, entry: ConfigEntry) -> bool:
    """Unload a config entry."""
    platforms = list(PLATFORMS_BY_TYPE[entry.data[CONF_TYPE]])
    if not platforms:
        return True
    return await hass.config_entries.async_unload_platforms(entry, platforms)


async def async_reload_entry(hass: HomeAssistant, entry: ConfigEntry) -> None:
    """Reload a config entry when its data changes.

    Uses the public reload API so the entry state is managed correctly
    (SETUP_IN_PROGRESS during setup), which keeps coordinator setup valid.
    """
    await hass.config_entries.async_reload(entry.entry_id)
