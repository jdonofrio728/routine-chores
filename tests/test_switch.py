"""Tests for chore switch schedule, restore, and reset behavior."""

from datetime import date, datetime
from types import SimpleNamespace
from unittest.mock import Mock
from zoneinfo import ZoneInfo

import pytest
from homeassistant.helpers.device_registry import DeviceInfo

from custom_components.routine_chores import switch as switch_module
from custom_components.routine_chores.const import (
    CONF_CHORES,
    CONF_DAYS,
    CONF_NAME,
    CONF_TIME_OF_DAY,
    DOMAIN,
    TIME_OF_DAY_EVENING,
    TIME_OF_DAY_MORNING,
)
from custom_components.routine_chores.switch import (
    ATTR_LAST_DONE_DATE,
    ChoreSwitch,
    _should_restore_as_done,
)
from pytest_homeassistant_custom_component.common import MockConfigEntry


def _make_switch(chore, chores=None):
    """Build a switch without setting up a full config entry platform."""
    chores = chores or [chore]
    entry = MockConfigEntry(
        domain=DOMAIN,
        data={CONF_CHORES: chores},
    )
    device_info = DeviceInfo(identifiers={(DOMAIN, entry.entry_id)})
    return ChoreSwitch(entry, chore, device_info)


LOCAL_TZ = ZoneInfo("America/Los_Angeles")


@pytest.mark.parametrize(
    ("now", "days", "expected"),
    [
        (datetime(2026, 11, 16, 12, tzinfo=LOCAL_TZ), ["mon"], True),
        (datetime(2026, 11, 16, 12, tzinfo=LOCAL_TZ), ["tue"], False),
        (datetime(2026, 11, 17, 0, tzinfo=LOCAL_TZ), ["tue"], True),
    ],
)
def test_availability_uses_local_weekday(monkeypatch, now, days, expected):
    """A switch is available exactly on its configured weekdays."""
    monkeypatch.setattr(switch_module.dt_util, "now", lambda: now)
    chore = {"id": "chore-1", CONF_NAME: "Dishes", CONF_DAYS: days}

    assert _make_switch(chore).available is expected


def test_duplicate_names_get_time_group_in_entity_name():
    """Same-name chores remain distinguishable in Home Assistant."""
    morning = {
        "id": "morning-id",
        CONF_NAME: "Brush Teeth",
        CONF_DAYS: ["mon"],
        CONF_TIME_OF_DAY: TIME_OF_DAY_MORNING,
    }
    evening = {
        "id": "evening-id",
        CONF_NAME: "Brush Teeth",
        CONF_DAYS: ["tue"],
        CONF_TIME_OF_DAY: TIME_OF_DAY_EVENING,
    }

    assert _make_switch(morning, [morning, evening]).name == "Brush Teeth (Morning)"
    assert _make_switch(evening, [morning, evening]).name == "Brush Teeth (Evening)"


@pytest.mark.parametrize(
    ("state", "last_done_date", "expected"),
    [
        ("on", "2026-11-16", True),
        ("on", "2026-11-15", False),
        ("off", "2026-11-16", False),
        ("on", None, False),
        (None, None, False),
    ],
)
def test_restore_only_counts_completion_from_today(state, last_done_date, expected):
    """A restored completion must be on and have today's local date."""
    last_state = (
        None
        if state is None
        else SimpleNamespace(
            state=state,
            attributes=(
                {ATTR_LAST_DONE_DATE: last_done_date}
                if last_done_date is not None
                else {}
            ),
        )
    )

    assert _should_restore_as_done(last_state, date(2026, 11, 16)) is expected


def test_switch_exposes_last_done_date_only_while_on(monkeypatch):
    """The persisted date follows the current local date while on."""
    now = datetime(2026, 11, 16, 12, tzinfo=LOCAL_TZ)
    monkeypatch.setattr(switch_module.dt_util, "now", lambda: now)
    chore = {"id": "chore-1", CONF_NAME: "Dishes", CONF_DAYS: ["mon"]}
    switch = _make_switch(chore)

    assert ATTR_LAST_DONE_DATE not in switch.extra_state_attributes
    switch._attr_is_on = True
    assert switch.extra_state_attributes[ATTR_LAST_DONE_DATE] == "2026-11-16"


def test_midnight_reset_turns_off_and_writes_state():
    """The midnight callback clears an on switch and writes its new state."""
    entity = SimpleNamespace(_attr_is_on=True, async_write_ha_state=Mock())

    ChoreSwitch._handle_midnight(entity, None)

    assert entity._attr_is_on is False
    entity.async_write_ha_state.assert_called_once_with()


def test_midnight_refreshes_availability_when_already_off():
    """Refresh availability even when the switch is already off."""
    entity = SimpleNamespace(_attr_is_on=False, async_write_ha_state=Mock())

    ChoreSwitch._handle_midnight(entity, None)

    assert entity._attr_is_on is False
    entity.async_write_ha_state.assert_called_once_with()
