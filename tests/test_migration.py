"""Tests for config-entry migration."""

import pytest
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.routine_chores import async_migrate_entry
from custom_components.routine_chores.const import (
    CONF_CHORES,
    CONF_TYPE,
    DOMAIN,
    TIME_OF_DAY_ALL_DAY,
    TYPE_PERSON,
    TYPE_SENSOR,
)


@pytest.mark.asyncio
async def test_migration_adds_all_day_without_changing_chore_identity(hass):
    """Legacy chores get a group while retaining their IDs and schedules."""
    old_chore = {"id": "stable-id", "name": "Dishes", "days": ["mon", "fri"]}
    entry = MockConfigEntry(
        domain=DOMAIN,
        data={CONF_TYPE: TYPE_PERSON, "person_id": "person-1", CONF_CHORES: [old_chore]},
        version=1,
    )
    entry.add_to_hass(hass)

    assert await async_migrate_entry(hass, entry) is True

    migrated = entry.data[CONF_CHORES][0]
    assert migrated == {**old_chore, "time_of_day": TIME_OF_DAY_ALL_DAY}
    assert entry.version == 2


@pytest.mark.asyncio
async def test_migration_replaces_unknown_group_but_preserves_valid_group(hass):
    """Migration normalizes invalid groups and leaves current ones untouched."""
    entry = MockConfigEntry(
        domain=DOMAIN,
        data={
            CONF_TYPE: TYPE_PERSON,
            "person_id": "person-1",
            CONF_CHORES: [
                {"id": "old", "name": "Old", "days": ["mon"], "time_of_day": "noon"},
                {"id": "new", "name": "New", "days": ["tue"], "time_of_day": "morning"},
            ],
        },
        version=1,
    )
    entry.add_to_hass(hass)

    assert await async_migrate_entry(hass, entry) is True

    chores = entry.data[CONF_CHORES]
    assert chores[0]["time_of_day"] == TIME_OF_DAY_ALL_DAY
    assert chores[1]["time_of_day"] == "morning"
    assert [chore["id"] for chore in chores] == ["old", "new"]


@pytest.mark.asyncio
async def test_migration_refuses_future_entry_version(hass):
    """An entry created by a newer integration version is not downgraded."""
    entry = MockConfigEntry(
        domain=DOMAIN,
        data={CONF_TYPE: TYPE_SENSOR},
        version=3,
    )
    entry.add_to_hass(hass)

    assert await async_migrate_entry(hass, entry) is False
    assert entry.version == 3
