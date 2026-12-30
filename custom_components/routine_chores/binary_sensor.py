"""Binary sensor platform for Routine Chores.

One coordinator per config entry gathers the state of chore switches. Two
sensor types are built on it:

- Per-person: one binary sensor per person entry, on when all of that person's
  chores scheduled for today are done. Its coordinator watches only that
  person's switches.
- Global: the optional "all chores done" sensor entry, on when everyone's
  chores are done. Its coordinator watches every person's switches.

On days with no scheduled chores both report on (nothing outstanding). The
coordinator refreshes immediately when a chore switch changes state and right
after midnight, when the switches reset.
"""

from __future__ import annotations

import logging
from dataclasses import dataclass
from datetime import timedelta
from typing import Any

from homeassistant.components.binary_sensor import BinarySensorEntity
from homeassistant.config_entries import ConfigEntry
from homeassistant.const import EVENT_STATE_CHANGED, STATE_ON
from homeassistant.core import Event, HomeAssistant, State, callback, split_entity_id
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers.device_registry import DeviceInfo
from homeassistant.helpers.entity_platform import AddEntitiesCallback
from homeassistant.helpers.event import async_track_time_change
from homeassistant.helpers.update_coordinator import (
    CoordinatorEntity,
    DataUpdateCoordinator,
)
from homeassistant.util import dt as dt_util

from .const import (
    CONF_CHORE_ID,
    CONF_CHORES,
    CONF_DAYS,
    CONF_NAME,
    CONF_PERSON_ID,
    CONF_TIME_OF_DAY,
    CONF_TODO_ENTITY,
    CONF_TYPE,
    DOMAIN,
    TIME_OF_DAY_ALL_DAY,
    TIME_OF_DAY_VALUES,
    TYPE_PERSON,
    TYPE_SENSOR,
    WEEKDAYS,
)
from .people import (
    async_get_person_device_info,
    async_get_person_entity_id,
    async_get_person_name,
)

_LOGGER = logging.getLogger(__name__)

SCAN_INTERVAL = timedelta(seconds=30)

ATTR_TODAY = "today"
ATTR_TOTAL_CHORES = "total_chores"
ATTR_DONE_CHORES = "done_chores"
ATTR_REMAINING_CHORES = "remaining_chores"
ATTR_CHORES_BY_TIME_OF_DAY = "chores_by_time_of_day"
ATTR_PERSON_ENTITY = "person_entity"


@dataclass(slots=True)
class ChoreStatus:
    """The state of one chore as seen by the coordinator."""

    entry_id: str
    chore_id: str
    person_name: str | None
    name: str
    entity_id: str | None
    time_of_day: str
    scheduled_today: bool
    done: bool


class ChoresCoordinator(DataUpdateCoordinator[list[ChoreStatus]]):
    """Collect the state of chore switches.

    With ``all_persons=False`` only the owning person entry's chores are
    gathered; with ``all_persons=True`` every person entry is included (the
    global sensor).
    """

    def __init__(
        self,
        hass: HomeAssistant,
        entry: ConfigEntry,
        all_persons: bool,
    ) -> None:
        """Initialize the coordinator."""
        super().__init__(
            hass,
            _LOGGER,
            name=f"{DOMAIN}_chores_done",
            config_entry=entry,
            update_interval=SCAN_INTERVAL,
        )
        self._all_persons = all_persons
        self._chore_entity_ids: set[str] = set()

        # Refresh immediately whenever a chore switch changes state.
        entry.async_on_unload(
            hass.bus.async_listen(EVENT_STATE_CHANGED, self._handle_state_changed)
        )

        # Recompute right after midnight, when the switches reset.
        entry.async_on_unload(
            async_track_time_change(
                hass, self._handle_midnight, hour=0, minute=0, second=0
            )
        )

    @callback
    def _handle_state_changed(self, event: Event) -> None:
        """Trigger a refresh when a chore switch entity changes."""
        entity_id = event.data.get("entity_id")
        if entity_id is None or split_entity_id(entity_id)[0] != "switch":
            return
        if self._chore_entity_ids and entity_id not in self._chore_entity_ids:
            return
        self.hass.async_create_task(self.async_refresh())

    @callback
    def _handle_midnight(self, now) -> None:
        """Trigger a refresh just after midnight."""
        self.hass.async_create_task(self.async_refresh())

    async def _async_update_data(self) -> list[ChoreStatus]:
        """Gather the chore switches' state."""
        registry = er.async_get(self.hass)

        if self._all_persons:
            entries = [
                entry
                for entry in self.hass.config_entries.async_entries(DOMAIN)
                if entry.data.get(CONF_TYPE) == TYPE_PERSON and not entry.disabled_by
            ]
        else:
            entries = [self.config_entry]

        statuses: list[ChoreStatus] = []
        for entry in entries:
            person_name = async_get_person_name(
                self.hass, entry.data[CONF_PERSON_ID]
            )
            for chore in entry.data.get(CONF_CHORES, []):
                unique_id = f"{entry.entry_id}:{chore[CONF_CHORE_ID]}"
                entity_id = registry.async_get_entity_id(
                    "switch", DOMAIN, unique_id
                )
                state: State | None = (
                    self.hass.states.get(entity_id) if entity_id else None
                )
                scheduled_today = _today_key() in chore.get(CONF_DAYS, [])
                statuses.append(
                    ChoreStatus(
                        entry_id=entry.entry_id,
                        chore_id=chore[CONF_CHORE_ID],
                        person_name=person_name,
                        name=chore[CONF_NAME],
                        entity_id=entity_id,
                        time_of_day=chore.get(
                            CONF_TIME_OF_DAY, TIME_OF_DAY_ALL_DAY
                        ),
                        scheduled_today=scheduled_today,
                        done=(
                            scheduled_today
                            and state is not None
                            and state.state == STATE_ON
                        ),
                    )
                )

        self._chore_entity_ids = {
            status.entity_id for status in statuses if status.entity_id
        }
        return statuses


def _today_key() -> str:
    """Return the current local weekday key."""
    return WEEKDAYS[dt_util.now().weekday()]


def _summary_attributes(
    statuses: list[ChoreStatus], *, include_person_names: bool = False
) -> dict[str, Any]:
    """Build today's totals, including totals grouped by time of day."""
    todays = [status for status in statuses if status.scheduled_today]
    done = sum(1 for status in todays if status.done)

    def chore_label(status: ChoreStatus) -> str:
        if include_person_names and status.person_name is not None:
            return f"{status.person_name}: {status.name}"
        return status.name

    remaining = [chore_label(status) for status in todays if not status.done]

    grouped: dict[str, dict[str, Any]] = {}
    for time_of_day in TIME_OF_DAY_VALUES:
        chores = [status for status in todays if status.time_of_day == time_of_day]
        grouped[time_of_day] = {
            ATTR_TOTAL_CHORES: len(chores),
            ATTR_DONE_CHORES: sum(1 for status in chores if status.done),
            ATTR_REMAINING_CHORES: [
                chore_label(status) for status in chores if not status.done
            ],
        }

    return {
        ATTR_TODAY: _today_key(),
        ATTR_TOTAL_CHORES: len(todays),
        ATTR_DONE_CHORES: done,
        ATTR_REMAINING_CHORES: remaining,
        ATTR_CHORES_BY_TIME_OF_DAY: grouped,
    }


async def async_setup_entry(
    hass: HomeAssistant,
    entry: ConfigEntry,
    async_add_entities: AddEntitiesCallback,
) -> None:
    """Set up the all-done binary sensors from a config entry."""
    all_persons = entry.data[CONF_TYPE] == TYPE_SENSOR
    coordinator = ChoresCoordinator(hass, entry, all_persons)
    # Plain refresh (not async_config_entry_first_refresh): the coordinator
    # reads local state only, so a failure should not fail entry setup, and
    # this also works when the entry is being reloaded from its update
    # listener.
    await coordinator.async_refresh()

    if all_persons:
        async_add_entities([GlobalAllChoresDoneSensor(entry, coordinator)])
    else:
        device_info = async_get_person_device_info(
            hass, entry.data[CONF_PERSON_ID], entry.entry_id
        )
        async_add_entities([PersonAllChoresDoneSensor(entry, coordinator, device_info)])


class GlobalAllChoresDoneSensor(CoordinatorEntity, BinarySensorEntity):
    """Binary sensor that is on when everyone's chores are done."""

    _attr_has_entity_name = True
    _attr_icon = "mdi:check-all"

    def __init__(
        self,
        entry: ConfigEntry,
        coordinator: ChoresCoordinator,
    ) -> None:
        """Initialize the global binary sensor."""
        super().__init__(coordinator)
        self._entry = entry
        self._attr_unique_id = entry.entry_id
        self._attr_name = entry.data[CONF_NAME]

    @property
    def is_on(self) -> bool:
        """On when every chore scheduled today is done (vacuously true)."""
        statuses = [
            status
            for status in (self.coordinator.data or [])
            if status.scheduled_today
        ]
        return all(status.done for status in statuses)

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        """Expose a summary of today's chores."""
        statuses = self.coordinator.data or []
        return _summary_attributes(statuses, include_person_names=True)


class PersonAllChoresDoneSensor(CoordinatorEntity, BinarySensorEntity):
    """Binary sensor that is on when one person's chores are all done."""

    _attr_has_entity_name = True
    _attr_icon = "mdi:account-check-outline"

    def __init__(
        self,
        entry: ConfigEntry,
        coordinator: ChoresCoordinator,
        device_info: DeviceInfo,
    ) -> None:
        """Initialize the per-person binary sensor."""
        super().__init__(coordinator)
        self._entry = entry
        self._device_info = device_info
        self._attr_unique_id = f"{entry.entry_id}:all_done"
        self._attr_name = "All chores done"

    @property
    def device_info(self) -> DeviceInfo:
        """Attach to the person's device."""
        return self._device_info

    def _statuses(self) -> list[ChoreStatus]:
        return [
            status
            for status in (self.coordinator.data or [])
            if status.entry_id == self._entry.entry_id
        ]

    @property
    def is_on(self) -> bool:
        """On when every chore scheduled today is done (vacuously true)."""
        statuses = self._statuses()
        return all(status.done for status in statuses if status.scheduled_today)

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        """Expose a summary of this person's chores for today."""
        statuses = self._statuses()
        attributes = _summary_attributes(statuses)
        # Stable and current person identifiers let dashboard actions resolve
        # their target without depending on the coin sensor being available.
        person_id = self._entry.data[CONF_PERSON_ID]
        attributes[CONF_PERSON_ID] = person_id
        if person_entity := async_get_person_entity_id(self.hass, person_id):
            attributes[ATTR_PERSON_ENTITY] = person_entity
        # This is only dashboard metadata; TODO items never enter chore totals.
        if todo_entity := self._entry.data.get(CONF_TODO_ENTITY):
            attributes[CONF_TODO_ENTITY] = todo_entity
        return attributes
