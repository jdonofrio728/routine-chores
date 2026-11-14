"""The Routine Chores integration.

One config entry per person holds that person's chores, each with its own
weekday schedule and time-of-day group, and creates one switch per chore plus
that person's own "all chores done" binary sensor. A single additional config
entry provides a global binary sensor that turns on once every chore of every
person scheduled for today has been switched on.
"""

from __future__ import annotations

import logging

from homeassistant.config_entries import ConfigEntry
from homeassistant.const import Platform
from homeassistant.core import HomeAssistant

from . import static
from .const import (
    CONF_CHORES,
    CONF_TIME_OF_DAY,
    CONF_TYPE,
    DOMAIN,
    TIME_OF_DAY_ALL_DAY,
    TIME_OF_DAY_VALUES,
    TYPE_PERSON,
    TYPE_SENSOR,
)

try:
    # HA 2024.6 – 2025.11: ConfigType lives in homeassistant.core.
    from homeassistant.core import ConfigType
except ImportError:  # pragma: no cover — HA ≥ 2025.12 moved it back to
    # homeassistant.helpers.typing.
    from homeassistant.helpers.typing import ConfigType

_LOGGER = logging.getLogger(__name__)

PLATFORMS_BY_TYPE = {
    TYPE_PERSON: (Platform.SWITCH, Platform.BINARY_SENSOR),
    TYPE_SENSOR: (Platform.BINARY_SENSOR,),
}


async def async_setup(hass: HomeAssistant, config: ConfigType) -> bool:
    """Set up the integration once: serve the dashboard card.

    The compiled card bundle is exposed at /routine_chores/ and registered
    as a Lovelace resource (best effort — storage dashboards only).
    """
    await static.async_register_static_paths(hass)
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

    await hass.config_entries.async_forward_entry_setups(entry, list(platforms))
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


async def async_unload_entry(hass: HomeAssistant, entry: ConfigEntry) -> bool:
    """Unload a config entry."""
    platforms = list(PLATFORMS_BY_TYPE[entry.data[CONF_TYPE]])
    return await hass.config_entries.async_unload_platforms(entry, platforms)


async def async_reload_entry(hass: HomeAssistant, entry: ConfigEntry) -> None:
    """Reload a config entry when its data changes.

    Uses the public reload API so the entry state is managed correctly
    (SETUP_IN_PROGRESS during setup), which keeps coordinator setup valid.
    """
    await hass.config_entries.async_reload(entry.entry_id)
