"""Tests for chore summaries and all-done sensor semantics."""

from datetime import datetime
from types import SimpleNamespace
from zoneinfo import ZoneInfo

from custom_components.routine_chores import binary_sensor as binary_sensor_module
from custom_components.routine_chores.binary_sensor import (
    ChoreStatus,
    GlobalAllChoresDoneSensor,
    PersonAllChoresDoneSensor,
    _summary_attributes,
)
from custom_components.routine_chores.const import (
    CONF_PERSON_ID,
    CONF_TODO_ENTITY,
    TIME_OF_DAY_ALL_DAY,
    TIME_OF_DAY_EVENING,
    TIME_OF_DAY_MORNING,
)


def _status(
    name,
    *,
    entry_id="person-alex",
    person_name="Alex",
    time_of_day=TIME_OF_DAY_ALL_DAY,
    scheduled_today=True,
    done=False,
):
    """Create one status record for summary and sensor tests."""
    return ChoreStatus(
        entry_id=entry_id,
        chore_id=name.lower().replace(" ", "-"),
        person_name=person_name,
        name=name,
        entity_id=f"switch.{name.lower().replace(' ', '_')}",
        time_of_day=time_of_day,
        scheduled_today=scheduled_today,
        done=done,
    )


def test_summary_excludes_unscheduled_chores_and_groups_by_time(monkeypatch):
    """Summary totals include only today's chores in the right groups."""
    monkeypatch.setattr(
        binary_sensor_module.dt_util,
        "now",
        lambda: datetime(
            2026, 11, 16, 12, tzinfo=ZoneInfo("America/Los_Angeles")
        ),
    )
    statuses = [
        _status("Dishes", time_of_day=TIME_OF_DAY_MORNING, done=True),
        _status("Laundry", time_of_day=TIME_OF_DAY_EVENING),
        _status("Bins", scheduled_today=False, done=True),
    ]

    summary = _summary_attributes(statuses)

    assert summary["today"] == "mon"
    assert summary["total_chores"] == 2
    assert summary["done_chores"] == 1
    assert summary["remaining_chores"] == ["Laundry"]
    assert summary["chores_by_time_of_day"] == {
        "morning": {
            "total_chores": 1,
            "done_chores": 1,
            "remaining_chores": [],
        },
        "evening": {
            "total_chores": 1,
            "done_chores": 0,
            "remaining_chores": ["Laundry"],
        },
        "all_day": {
            "total_chores": 0,
            "done_chores": 0,
            "remaining_chores": [],
        },
    }


def test_global_summary_prefixes_person_name():
    """Global summaries identify which person owns each remaining chore."""
    statuses = [
        _status("Dishes", person_name="Alex"),
        _status("Vacuum", entry_id="person-sam", person_name="Sam"),
    ]

    summary = _summary_attributes(statuses, include_person_names=True)

    assert summary["remaining_chores"] == ["Alex: Dishes", "Sam: Vacuum"]


def test_global_sensor_is_vacuously_on_without_scheduled_chores():
    """No chores scheduled today means there is nothing outstanding."""
    sensor = SimpleNamespace(coordinator=SimpleNamespace(data=[]))

    assert GlobalAllChoresDoneSensor.is_on.fget(sensor) is True


def test_person_sensor_ignores_other_people_and_unscheduled_chores():
    """The person sensor evaluates only that person's chores for today."""

    class PersonSensorProbe:
        _statuses = PersonAllChoresDoneSensor._statuses
        is_on = PersonAllChoresDoneSensor.is_on

        def __init__(self, statuses):
            self._entry = SimpleNamespace(entry_id="person-alex")
            self.coordinator = SimpleNamespace(data=statuses)

    sensor = PersonSensorProbe(
        [
            _status("Dishes", done=True),
            _status("Laundry", scheduled_today=False),
            _status("Vacuum", entry_id="person-sam", person_name="Sam"),
        ]
    )

    assert sensor.is_on is True


def test_person_sensor_is_off_for_a_remaining_scheduled_chore():
    """A scheduled chore that is not done keeps the sensor off."""

    class PersonSensorProbe:
        _statuses = PersonAllChoresDoneSensor._statuses
        is_on = PersonAllChoresDoneSensor.is_on

        def __init__(self, statuses):
            self._entry = SimpleNamespace(entry_id="person-alex")
            self.coordinator = SimpleNamespace(data=statuses)

    sensor = PersonSensorProbe([_status("Dishes", done=True), _status("Laundry")])

    assert sensor.is_on is False


def test_dashboard_metadata_is_not_part_of_chore_summary(monkeypatch):
    """Person and TODO metadata are exposed without changing chore totals."""
    monkeypatch.setattr(
        binary_sensor_module,
        "async_get_person_entity_id",
        lambda hass, person_id: "person.alex",
    )

    class PersonSensorProbe:
        _statuses = PersonAllChoresDoneSensor._statuses
        extra_state_attributes = PersonAllChoresDoneSensor.extra_state_attributes

        def __init__(self):
            self.hass = SimpleNamespace()
            self._entry = SimpleNamespace(
                entry_id="person-alex",
                data={
                    CONF_PERSON_ID: "alex-person-registry-id",
                    CONF_TODO_ENTITY: "todo.daily",
                },
            )
            self.coordinator = SimpleNamespace(data=[_status("Dishes", done=True)])

    attrs = PersonSensorProbe().extra_state_attributes

    assert attrs[CONF_PERSON_ID] == "alex-person-registry-id"
    assert attrs["person_entity"] == "person.alex"
    assert attrs[CONF_TODO_ENTITY] == "todo.daily"
    assert attrs["total_chores"] == 1
    assert attrs["done_chores"] == 1
