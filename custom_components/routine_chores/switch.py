"""Switch platform for Routine Chores.

Each chore in a person's config entry creates one switch entity:
- is only available (visible/actionable) on the days it is scheduled,
- exposes its time-of-day group for the dashboard,
- resets to off at local midnight,
- remembers "done today" across restarts (via RestoreEntity plus a
  `last_done_date` attribute, so a chore done yesterday doesn't count today).

All of a person's switches share that person's device. The chore id keeps the
entity's unique_id stable across renames.
"""

from __future__ import annotations

from datetime import date
import logging
from typing import Any

from homeassistant.components.switch import SwitchEntity
from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant, State, callback
from homeassistant.helpers.device_registry import DeviceInfo
from homeassistant.helpers.entity_platform import AddEntitiesCallback
from homeassistant.helpers.event import async_track_time_change
from homeassistant.helpers.restore_state import RestoreEntity
from homeassistant.util import dt as dt_util

from .const import (
    CONF_CHORE_ID,
    CONF_CHORES,
    CONF_DAYS,
    CONF_NAME,
    CONF_PERSON_ID,
    CONF_TIME_OF_DAY,
    TIME_OF_DAY_ALL_DAY,
    TIME_OF_DAY_EVENING,
    TIME_OF_DAY_MORNING,
    WEEKDAYS,
)
from .people import async_get_person_device_info

_LOGGER = logging.getLogger(__name__)

ATTR_SCHEDULED_DAYS = "scheduled_days"
ATTR_SCHEDULED_TODAY = "scheduled_today"
ATTR_LAST_DONE_DATE = "last_done_date"
ATTR_CHORE_NAME = "chore_name"

TIME_OF_DAY_LABELS = {
    TIME_OF_DAY_MORNING: "Morning",
    TIME_OF_DAY_EVENING: "Evening",
    TIME_OF_DAY_ALL_DAY: "All Day",
}

STATE_ON = "on"


def _should_restore_as_done(last_state: State | None, today: date) -> bool:
    """Return whether a saved state represents a completion from today."""
    return (
        last_state is not None
        and last_state.state == STATE_ON
        and last_state.attributes.get(ATTR_LAST_DONE_DATE) == today.isoformat()
    )


async def async_setup_entry(
    hass: HomeAssistant,
    entry: ConfigEntry,
    async_add_entities: AddEntitiesCallback,
) -> None:
    """Set up one switch per chore for a person config entry."""
    device_info = async_get_person_device_info(
        hass, entry.data[CONF_PERSON_ID], entry.entry_id
    )
    async_add_entities(
        [ChoreSwitch(entry, chore, device_info) for chore in entry.data[CONF_CHORES]]
    )


def _today_key() -> str:
    """Return the current local weekday key, e.g. 'mon'."""
    return WEEKDAYS[dt_util.now().weekday()]


def _entity_name(chore: dict[str, Any], chores: list[dict[str, Any]]) -> str:
    """Add the time group to repeated chore names to distinguish switches."""
    name = chore[CONF_NAME]
    has_same_name = any(
        other[CONF_CHORE_ID] != chore[CONF_CHORE_ID]
        and other[CONF_NAME].strip().casefold() == name.strip().casefold()
        for other in chores
    )
    if not has_same_name:
        return name

    time_of_day = chore.get(CONF_TIME_OF_DAY, TIME_OF_DAY_ALL_DAY)
    label = TIME_OF_DAY_LABELS.get(time_of_day, str(time_of_day).title())
    return f"{name} ({label})"


class ChoreSwitch(SwitchEntity, RestoreEntity):
    """A switch representing one of a person's chores."""

    _attr_should_poll = False
    _attr_has_entity_name = True

    def __init__(
        self,
        entry: ConfigEntry,
        chore: dict[str, Any],
        device_info: DeviceInfo,
    ) -> None:
        """Initialize the chore switch."""
        self._entry = entry
        self._chore = chore
        self._attr_device_info = device_info
        self._attr_unique_id = f"{entry.entry_id}:{chore['id']}"
        self._attr_name = _entity_name(chore, entry.data[CONF_CHORES])
        self._attr_is_on = False

    @property
    def available(self) -> bool:
        """The chore only appears on its scheduled days."""
        return _today_key() in self._chore[CONF_DAYS]

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        """Expose the schedule and the date the chore was last done."""
        attrs: dict[str, Any] = {
            ATTR_CHORE_NAME: self._chore[CONF_NAME],
            ATTR_SCHEDULED_DAYS: list(self._chore[CONF_DAYS]),
            ATTR_SCHEDULED_TODAY: self.available,
            CONF_TIME_OF_DAY: self._chore.get(
                CONF_TIME_OF_DAY, TIME_OF_DAY_ALL_DAY
            ),
        }
        if self._attr_is_on:
            attrs[ATTR_LAST_DONE_DATE] = dt_util.now().date().isoformat()
        return attrs

    async def async_added_to_hass(self) -> None:
        """Restore state and schedule the midnight reset."""
        await super().async_added_to_hass()

        last_state = await self.async_get_last_state()
        # Count as "done today" only if it was on and turned on today.
        self._attr_is_on = _should_restore_as_done(last_state, dt_util.now().date())

        # Local midnight, every day.
        self.async_on_remove(
            async_track_time_change(
                self.hass, self._handle_midnight, hour=0, minute=0, second=0
            )
        )

    @callback
    def _handle_midnight(self, now) -> None:
        """Reset the chore and refresh its availability at the start of each day."""
        self._attr_is_on = False
        # Availability depends on the current weekday. Write even when the
        # switch was already off so Home Assistant reevaluates it as a new day
        # begins (for example, an unavailable Wednesday chore becoming
        # available on Wednesday).
        self.async_write_ha_state()

    async def async_turn_on(self, **kwargs: Any) -> None:
        """Mark the chore as done."""
        self._attr_is_on = True
        self.async_write_ha_state()

    async def async_turn_off(self, **kwargs: Any) -> None:
        """Mark the chore as not done."""
        self._attr_is_on = False
        self.async_write_ha_state()
