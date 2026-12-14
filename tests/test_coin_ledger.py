"""Tests for the persistent coin ledger and daily reward rules."""

from datetime import date, datetime
from zoneinfo import ZoneInfo

import pytest
from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers import entity_registry as er
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.routine_chores import coin_services, static
from custom_components.routine_chores.coin_services import (
    async_finalize_daily_chores,
    async_register_coin_services,
)
from custom_components.routine_chores.const import (
    CONF_CHORES,
    CONF_DAYS,
    CONF_PERSON_ID,
    CONF_TODO_ENTITY,
    CONF_TYPE,
    DATA_COIN_LEDGER,
    DOMAIN,
    SERVICE_ADD_COINS,
    SERVICE_BACKFILL_DAILY_BONUS,
    SERVICE_SPEND_COINS,
    TYPE_PERSON,
)
from custom_components.routine_chores.ledger import CoinLedger
from custom_components.routine_chores.missed_days import MissedDayStore
from custom_components.routine_chores.websocket import coin_history_response


async def test_ledger_persists_transactions_and_calculates_balance(hass):
    """Transactions survive a new ledger instance and retain their order."""
    ledger = CoinLedger(hass)
    await ledger.async_load()

    await ledger.async_apply(
        "alex-person",
        5,
        "Daily bonus",
        source="test",
        entry_id="old-person-entry",
    )
    await ledger.async_apply(
        "alex-person",
        -2,
        "Bought a treat",
        source="test",
        entry_id="reconfigured-person-entry",
    )

    restored = CoinLedger(hass)
    await restored.async_load()

    assert restored.balance("alex-person") == 3
    transactions, total = restored.transactions(account_id="alex-person")
    assert total == 2
    assert [transaction["amount"] for transaction in transactions] == [-2, 5]
    assert transactions[0]["balance_after"] == 3
    assert transactions[0]["entry_id"] == "reconfigured-person-entry"


async def test_ledger_rejects_overspending_and_deduplicates(hass):
    """Balances cannot go negative and idempotency keys are only recorded once."""
    ledger = CoinLedger(hass)
    await ledger.async_load()

    transaction = await ledger.async_apply(
        "alex-entry",
        1,
        "Daily bonus",
        source="test",
        idempotency_key="daily:2026-11-16",
    )
    duplicate = await ledger.async_apply(
        "alex-entry",
        1,
        "Daily bonus",
        source="test",
        idempotency_key="daily:2026-11-16",
    )

    assert transaction is not None
    assert duplicate is None
    with pytest.raises(ValueError, match="enough coins"):
        await ledger.async_apply("alex-entry", -2, "Spend", source="test")
    assert ledger.balance("alex-entry") == 1


async def test_daily_bonus_requires_scheduled_chores_and_all_done(hass):
    """Empty days and incomplete schedules do not award coins."""
    empty_entry = MockConfigEntry(
        domain=DOMAIN,
        data={
            CONF_TYPE: TYPE_PERSON,
            CONF_PERSON_ID: "alex-person",
            CONF_CHORES: [],
            CONF_TODO_ENTITY: "todo.alex",
        },
    )
    empty_entry.add_to_hass(hass)

    incomplete_entry = MockConfigEntry(
        domain=DOMAIN,
        data={
            CONF_TYPE: TYPE_PERSON,
            CONF_PERSON_ID: "sam-person",
            CONF_CHORES: [
                {"id": "dishes", "name": "Dishes", CONF_DAYS: ["mon"]},
                {"id": "laundry", "name": "Laundry", CONF_DAYS: ["mon"]},
            ],
        },
    )
    incomplete_entry.add_to_hass(hass)

    registry = er.async_get(hass)
    done_switch = registry.async_get_or_create(
        "switch",
        DOMAIN,
        f"{incomplete_entry.entry_id}:dishes",
        suggested_object_id="sam_dishes",
    )
    registry.async_get_or_create(
        "switch",
        DOMAIN,
        f"{incomplete_entry.entry_id}:laundry",
        suggested_object_id="sam_laundry",
    )
    hass.states.async_set(
        done_switch.entity_id,
        "on",
        {"last_done_date": "2026-11-16"},
    )

    ledger = CoinLedger(hass)
    await ledger.async_load()
    missed_days = MissedDayStore(hass)
    await missed_days.async_load()
    await async_finalize_daily_chores(
        hass, ledger, missed_days, finalization_date=date(2026, 11, 16)
    )

    assert ledger.balance("alex-person") == 0
    assert ledger.balance("sam-person") == 0
    assert missed_days.all_time_count("alex-person") == 0
    assert missed_days.all_time_count("sam-person") == 1
    assert missed_days.last_missed_date("sam-person") == "2026-11-16"


async def test_daily_bonus_is_one_coin_once_per_eligible_date(hass):
    """A completed chore day earns one coin, even if the check repeats."""
    entry = MockConfigEntry(
        domain=DOMAIN,
        data={
            CONF_TYPE: TYPE_PERSON,
            CONF_PERSON_ID: "alex-person",
            CONF_CHORES: [{"id": "dishes", "name": "Dishes", CONF_DAYS: ["mon"]}],
        },
    )
    entry.add_to_hass(hass)
    switch = er.async_get(hass).async_get_or_create(
        "switch",
        DOMAIN,
        f"{entry.entry_id}:dishes",
        suggested_object_id="alex_dishes",
    )
    hass.states.async_set(
        switch.entity_id,
        "on",
        {"last_done_date": "2026-11-16"},
    )

    ledger = CoinLedger(hass)
    await ledger.async_load()
    missed_days = MissedDayStore(hass)
    await missed_days.async_load()
    await async_finalize_daily_chores(
        hass, ledger, missed_days, finalization_date=date(2026, 11, 16)
    )
    await async_finalize_daily_chores(
        hass, ledger, missed_days, finalization_date=date(2026, 11, 16)
    )

    assert ledger.balance("alex-person") == 1
    transactions, total = ledger.transactions(account_id="alex-person")
    assert total == 1
    assert transactions[0]["amount"] == 1
    assert transactions[0]["source"] == "daily_bonus"
    assert missed_days.all_time_count("alex-person") == 0


async def test_coin_services_add_spend_and_reject_negative_balance(hass):
    """HA service actions record adds and spends and prevent overspending."""
    person = er.async_get(hass).async_get_or_create(
        "person",
        "person",
        "alex-person",
        suggested_object_id="alex",
    )
    entry = MockConfigEntry(
        domain=DOMAIN,
        data={
            CONF_TYPE: TYPE_PERSON,
            CONF_PERSON_ID: "alex-person",
            CONF_CHORES: [],
        },
    )
    entry.add_to_hass(hass)

    ledger = CoinLedger(hass)
    await ledger.async_load()
    hass.data.setdefault(DOMAIN, {})[DATA_COIN_LEDGER] = ledger
    missed_days = MissedDayStore(hass)
    await missed_days.async_load()
    async_register_coin_services(hass, ledger, missed_days)

    await hass.services.async_call(
        DOMAIN,
        SERVICE_ADD_COINS,
        {"person": person.entity_id, "amount": 4, "reason": "Extra help"},
        blocking=True,
    )
    await hass.services.async_call(
        DOMAIN,
        SERVICE_SPEND_COINS,
        {"person": person.entity_id, "amount": 3, "reason": "Movie night"},
        blocking=True,
    )

    assert ledger.balance("alex-person") == 1
    with pytest.raises(HomeAssistantError):
        await hass.services.async_call(
            DOMAIN,
            SERVICE_SPEND_COINS,
            {"person": person.entity_id, "amount": 2, "reason": "Too expensive"},
            blocking=True,
        )
    assert ledger.balance("alex-person") == 1


async def test_backfill_service_is_once_per_date_and_requires_scheduled_chores(
    hass, monkeypatch
):
    """Users can backfill an eligible past date but not duplicate or empty days."""
    monkeypatch.setattr(
        coin_services.dt_util,
        "now",
        lambda: datetime(2026, 11, 18, 12, tzinfo=ZoneInfo("UTC")),
    )
    registry = er.async_get(hass)
    person = registry.async_get_or_create(
        "person",
        "person",
        "alex-person",
        suggested_object_id="alex",
    )
    entry = MockConfigEntry(
        domain=DOMAIN,
        data={
            CONF_TYPE: TYPE_PERSON,
            CONF_PERSON_ID: "alex-person",
            CONF_CHORES: [{"id": "dishes", "name": "Dishes", CONF_DAYS: ["mon"]}],
        },
    )
    entry.add_to_hass(hass)
    no_chores_person = registry.async_get_or_create(
        "person",
        "person",
        "sam-person",
        suggested_object_id="sam",
    )
    no_chores_entry = MockConfigEntry(
        domain=DOMAIN,
        data={
            CONF_TYPE: TYPE_PERSON,
            CONF_PERSON_ID: "sam-person",
            CONF_CHORES: [],
        },
    )
    no_chores_entry.add_to_hass(hass)

    ledger = CoinLedger(hass)
    await ledger.async_load()
    missed_days = MissedDayStore(hass)
    await missed_days.async_load()
    async_register_coin_services(hass, ledger, missed_days)

    await hass.services.async_call(
        DOMAIN,
        SERVICE_BACKFILL_DAILY_BONUS,
        {"person": person.entity_id, "date": "2026-11-16"},
        blocking=True,
    )
    assert ledger.balance("alex-person") == 1

    with pytest.raises(HomeAssistantError, match="already recorded"):
        await hass.services.async_call(
            DOMAIN,
            SERVICE_BACKFILL_DAILY_BONUS,
            {"person": person.entity_id, "date": "2026-11-16"},
            blocking=True,
        )
    with pytest.raises(HomeAssistantError, match="no scheduled chores"):
        await hass.services.async_call(
            DOMAIN,
            SERVICE_BACKFILL_DAILY_BONUS,
            {"person": no_chores_person.entity_id, "date": "2026-11-16"},
            blocking=True,
        )

    assert ledger.balance("alex-person") == 1
    assert ledger.balance("sam-person") == 0


async def test_history_response_includes_authoritative_account_balance(hass):
    """The history card can read current balance and transactions together."""
    entry = MockConfigEntry(
        domain=DOMAIN,
        data={
            CONF_TYPE: TYPE_PERSON,
            CONF_PERSON_ID: "alex-person",
            CONF_CHORES: [],
        },
    )
    entry.add_to_hass(hass)
    ledger = CoinLedger(hass)
    await ledger.async_load()
    await ledger.async_apply(
        "alex-person",
        1,
        "Daily bonus",
        source="test",
        entry_id=entry.entry_id,
    )

    response = coin_history_response(
        hass,
        ledger,
        {"entry_id": entry.entry_id, "offset": 0, "limit": 20},
    )

    assert response["accounts"] == [
        {
            "entry_id": entry.entry_id,
            "account_id": "alex-person",
            "balance": 1,
        }
    ]
    assert response["transactions"][0]["balance_after"] == 1


async def test_coin_sensor_is_attached_and_updates_from_the_ledger(hass, monkeypatch):
    """The sensor uses the same stable account and device as the ledger card."""
    async def _noop(*args, **kwargs):
        return None

    monkeypatch.setattr(static, "async_register_static_paths", _noop)
    monkeypatch.setattr(static, "async_register_lovelace_resource", _noop)

    person = er.async_get(hass).async_get_or_create(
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

    entity_registry = er.async_get(hass)
    sensor_id = entity_registry.async_get_entity_id(
        "sensor", DOMAIN, f"{entry.entry_id}:coins"
    )
    assert sensor_id is not None
    sensor_registry_entry = entity_registry.async_get(sensor_id)
    assert sensor_registry_entry is not None
    assert sensor_registry_entry.device_id is not None
    assert hass.states.get(sensor_id).state == "0"

    ledger = hass.data[DOMAIN][DATA_COIN_LEDGER]
    await ledger.async_apply(
        "alex-person",
        1,
        "Test bonus",
        source="test",
        entry_id=entry.entry_id,
    )
    await hass.async_block_till_done()

    state = hass.states.get(sensor_id)
    assert state.state == "1"
    assert state.attributes["person_id"] == "alex-person"
    assert state.attributes["last_transaction_id"]
