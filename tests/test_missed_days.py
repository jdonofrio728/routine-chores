"""Tests for persistent missed days, daily finalization, and sensors."""

from datetime import date, datetime
from zoneinfo import ZoneInfo

import pytest
from homeassistant.helpers import entity_registry as er
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.routine_chores import missed_days as missed_days_module
from custom_components.routine_chores import static
from custom_components.routine_chores.coin_services import (
    async_finalize_daily_chores,
)
from custom_components.routine_chores.const import (
    CONF_CHORES,
    CONF_DAYS,
    CONF_PERSON_ID,
    CONF_TYPE,
    DATA_MISSED_DAY_STORE,
    DOMAIN,
    SERVICE_RESET_MISSED_DAYS,
    TYPE_PERSON,
)
from custom_components.routine_chores.ledger import CoinLedger
from custom_components.routine_chores.missed_days import MissedDayStore


async def test_missed_days_persist_deduplicate_and_reset(hass, monkeypatch):
    """Dates survive reloads and resets hide them without deleting history."""
    current_time = [datetime(2026, 12, 12, 23, 59, 59, tzinfo=ZoneInfo("UTC"))]
    monkeypatch.setattr(
        missed_days_module.dt_util, "utcnow", lambda: current_time[0]
    )

    store = MissedDayStore(hass)
    await store.async_load()
    first = await store.async_record("alex-person", date(2026, 12, 12))
    duplicate = await store.async_record("alex-person", date(2026, 12, 12))
    await store.async_record("sam-person", date(2026, 12, 12))

    assert first is not None
    assert duplicate is None
    assert store.count("alex-person") == 1
    assert store.all_time_count("alex-person") == 1

    restored = MissedDayStore(hass)
    await restored.async_load()
    assert restored.count("alex-person") == 1
    assert restored.count("sam-person") == 1
    assert restored.last_missed_date("alex-person") == "2026-12-12"

    current_time[0] = datetime(2026, 12, 13, 12, tzinfo=ZoneInfo("UTC"))
    await restored.async_reset("alex-person")
    assert restored.count("alex-person") == 0
    assert restored.all_time_count("alex-person") == 1
    assert restored.reset_timestamp("alex-person") is not None

    assert await restored.async_record("alex-person", date(2026, 12, 12)) is None
    assert restored.count("alex-person") == 0

    current_time[0] = datetime(2026, 12, 13, 23, 59, 59, tzinfo=ZoneInfo("UTC"))
    await restored.async_record("alex-person", date(2026, 12, 13))
    assert restored.count("alex-person") == 1
    assert restored.all_time_count("alex-person") == 2

    reloaded = MissedDayStore(hass)
    await reloaded.async_load()
    assert reloaded.count("alex-person") == 1
    assert reloaded.all_time_count("alex-person") == 2


async def test_failed_writes_roll_back_records_and_resets(hass, monkeypatch):
    """Unsaved records and reset timestamps never change the visible count."""
    store = MissedDayStore(hass)
    await store.async_load()
    await store.async_record("alex-person", date(2026, 12, 14))
    original_reset = store.reset_timestamp("alex-person")

    async def fail_save(data):
        raise RuntimeError("storage failed")

    monkeypatch.setattr(store._store, "async_save", fail_save)
    with pytest.raises(RuntimeError, match="storage failed"):
        await store.async_record("alex-person", date(2026, 12, 15))
    assert store.count("alex-person") == 1
    assert store.all_time_count("alex-person") == 1

    with pytest.raises(RuntimeError, match="storage failed"):
        await store.async_reset("alex-person")
    assert store.count("alex-person") == 1
    assert store.reset_timestamp("alex-person") == original_reset


@pytest.mark.parametrize(
    "switch_state",
    [
        None,
        ("off", {"last_done_date": "2026-12-14"}),
        ("on", {"last_done_date": "2026-12-13"}),
        ("unavailable", {"last_done_date": "2026-12-14"}),
    ],
    ids=["missing", "off", "stale-date", "unavailable"],
)
async def test_incomplete_due_chore_records_one_missed_day_without_a_coin(
    hass, switch_state
):
    """Every incomplete switch state produces one idempotent missed date."""
    entry = MockConfigEntry(
        domain=DOMAIN,
        data={
            CONF_TYPE: TYPE_PERSON,
            CONF_PERSON_ID: "alex-person",
            CONF_CHORES: [
                {"id": "dishes", "name": "Dishes", CONF_DAYS: ["mon"]},
                {"id": "laundry", "name": "Laundry", CONF_DAYS: ["mon"]},
            ],
        },
    )
    entry.add_to_hass(hass)
    registry = er.async_get(hass)
    dishes = registry.async_get_or_create(
        "switch",
        DOMAIN,
        f"{entry.entry_id}:dishes",
        suggested_object_id="alex_dishes",
    )
    registry.async_get_or_create(
        "switch",
        DOMAIN,
        f"{entry.entry_id}:laundry",
        suggested_object_id="alex_laundry",
    )
    if switch_state is not None:
        hass.states.async_set(dishes.entity_id, *switch_state)

    ledger = CoinLedger(hass)
    await ledger.async_load()
    missed_days = MissedDayStore(hass)
    await missed_days.async_load()

    for _ in range(2):
        await async_finalize_daily_chores(
            hass,
            ledger,
            missed_days,
            finalization_date=date(2026, 12, 14),
        )

    assert ledger.balance("alex-person") == 0
    assert missed_days.all_time_count("alex-person") == 1
    assert missed_days.last_missed_date("alex-person") == "2026-12-14"


async def test_missed_day_storage_failure_does_not_stop_other_people(
    hass, monkeypatch
):
    """One failed person write does not prevent later finalization writes."""
    for name in ("alex", "sam"):
        entry = MockConfigEntry(
            domain=DOMAIN,
            title=name.title(),
            data={
                CONF_TYPE: TYPE_PERSON,
                CONF_PERSON_ID: f"{name}-person",
                CONF_CHORES: [
                    {"id": "dishes", "name": "Dishes", CONF_DAYS: ["mon"]}
                ],
            },
        )
        entry.add_to_hass(hass)

    ledger = CoinLedger(hass)
    await ledger.async_load()
    missed_days = MissedDayStore(hass)
    await missed_days.async_load()
    original_record = missed_days.async_record

    async def fail_for_alex(person_id, missed_date):
        if person_id == "alex-person":
            raise RuntimeError("storage failed")
        return await original_record(person_id, missed_date)

    monkeypatch.setattr(missed_days, "async_record", fail_for_alex)
    await async_finalize_daily_chores(
        hass,
        ledger,
        missed_days,
        finalization_date=date(2026, 12, 14),
    )

    assert missed_days.all_time_count("alex-person") == 0
    assert missed_days.all_time_count("sam-person") == 1


async def test_missed_day_sensor_updates_and_reset_action(hass, monkeypatch):
    """The sensor follows persistent writes and the person-scoped reset action."""
    async def _noop(*args, **kwargs):
        return None

    monkeypatch.setattr(static, "async_register_static_paths", _noop)
    monkeypatch.setattr(static, "async_register_lovelace_resource", _noop)

    registry = er.async_get(hass)
    person = registry.async_get_or_create(
        "person",
        "person",
        "alex-person",
        suggested_object_id="alex",
    )
    hass.states.async_set(person.entity_id, "home", {"friendly_name": "Alex"})
    entry = MockConfigEntry(
        domain=DOMAIN,
        title="Alex",
        version=2,
        data={
            CONF_TYPE: TYPE_PERSON,
            CONF_PERSON_ID: "alex-person",
            CONF_CHORES: [],
        },
    )
    entry.add_to_hass(hass)

    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()

    sensor_id = registry.async_get_entity_id(
        "sensor", DOMAIN, f"{entry.entry_id}:missed_days"
    )
    coin_sensor_id = registry.async_get_entity_id(
        "sensor", DOMAIN, f"{entry.entry_id}:coins"
    )
    assert sensor_id is not None
    assert coin_sensor_id is not None
    assert registry.async_get(sensor_id).device_id == registry.async_get(
        coin_sensor_id
    ).device_id
    assert hass.states.get(sensor_id).state == "0"

    missed_days = hass.data[DOMAIN][DATA_MISSED_DAY_STORE]
    await missed_days.async_record("alex-person", date(2026, 12, 14))
    await hass.async_block_till_done()

    state = hass.states.get(sensor_id)
    assert state.state == "1"
    assert state.attributes["person_id"] == "alex-person"
    assert state.attributes["all_time_total"] == 1
    assert state.attributes["last_missed_date"] == "2026-12-14"

    await hass.services.async_call(
        DOMAIN,
        SERVICE_RESET_MISSED_DAYS,
        {"person": person.entity_id},
        blocking=True,
    )
    await hass.async_block_till_done()

    state = hass.states.get(sensor_id)
    assert state.state == "0"
    assert state.attributes["all_time_total"] == 1
    assert state.attributes["reset_at"]

    assert await missed_days.async_record("alex-person", date(2026, 12, 14)) is None
    await missed_days.async_record("alex-person", date(2026, 12, 15))
    await hass.async_block_till_done()

    state = hass.states.get(sensor_id)
    assert state.state == "1"
    assert state.attributes["all_time_total"] == 2
    assert state.attributes["last_missed_date"] == "2026-12-15"
