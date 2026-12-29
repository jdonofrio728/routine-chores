"""Tests for optional per-item TODO coin rewards."""

import pytest
import voluptuous as vol
from homeassistant.core import SupportsResponse
from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers import entity_registry as er
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.routine_chores import _async_finish_todo_day
from custom_components.routine_chores.const import (
    CONF_CHORES,
    CONF_PERSON_ID,
    CONF_TODO_ENTITY,
    CONF_TYPE,
    DATA_COIN_LEDGER,
    DATA_TODO_REWARD_STORE,
    DOMAIN,
    SERVICE_SET_TODO_COINS,
    TYPE_PERSON,
)
from custom_components.routine_chores.ledger import CoinLedger
from custom_components.routine_chores.todo_rewards import (
    TodoRewardStore,
    async_reconcile_todo_rewards,
    async_register_todo_reward_service,
    async_set_todo_coins,
    async_track_todo_rewards,
)


def _person(
    hass,
    *,
    name: str = "alex",
    todo_entity: str | None = "todo.daily",
) -> tuple[object, MockConfigEntry]:
    """Create a registered HA person and their Routine Chores entry."""
    registry = er.async_get(hass)
    person = registry.async_get_or_create(
        "person",
        "person",
        f"{name}-person",
        suggested_object_id=name,
    )
    entry = MockConfigEntry(
        domain=DOMAIN,
        title=name.capitalize(),
        version=2,
        data={
            CONF_TYPE: TYPE_PERSON,
            CONF_PERSON_ID: f"{name}-person",
            CONF_CHORES: [],
            **({CONF_TODO_ENTITY: todo_entity} if todo_entity else {}),
        },
    )
    entry.add_to_hass(hass)
    return person, entry


def _todo_list(hass, entity_id: str = "todo.daily"):
    """Create a TODO registry entry and return its stable registry ID."""
    object_id = entity_id.removeprefix("todo.")
    entry = er.async_get(hass).async_get_or_create(
        "todo",
        "test",
        f"{object_id}-list",
        suggested_object_id=object_id,
    )
    assert entry.entity_id == entity_id
    return entry.id


def _register_items(hass, items: list[dict], *, entity_id: str = "todo.daily"):
    """Register a mutable fake todo.get_items implementation."""
    state = {"items": items, "fail": False}

    async def get_items(call):
        if state["fail"]:
            raise HomeAssistantError("List unavailable")
        statuses = call.data.get("status")
        visible = [
            dict(item)
            for item in state["items"]
            if not statuses or item.get("status") in statuses
        ]
        return {entity_id: {"items": visible}}

    hass.services.async_register(
        "todo", "get_items", get_items, supports_response=SupportsResponse.ONLY
    )
    return state


async def test_todo_reward_store_persists_and_clears_values(hass):
    """Optional values survive reloads and zero removes the association."""
    store = TodoRewardStore(hass)
    await store.async_load()
    await store.async_set("list-registry-id", "item-uid", 3)

    restored = TodoRewardStore(hass)
    await restored.async_load()
    assert restored.rewards("list-registry-id") == {"item-uid": 3}

    await restored.async_set("list-registry-id", "item-uid", 0)
    empty = TodoRewardStore(hass)
    await empty.async_load()
    assert empty.rewards("list-registry-id") == {}


async def test_set_todo_coins_validates_item_and_completion_state(hass):
    """The action assigns pending items, clears values, and rejects completed items."""
    person, entry = _person(hass)
    list_id = _todo_list(hass)
    _register_items(
        hass,
        [
            {"uid": "pending", "summary": "Dishes", "status": "needs_action"},
            {"uid": "done", "summary": "Laundry", "status": "completed"},
        ],
    )
    store = TodoRewardStore(hass)
    await store.async_load()
    async_register_todo_reward_service(hass, store)

    await hass.services.async_call(
        DOMAIN,
        SERVICE_SET_TODO_COINS,
        {"person": person.entity_id, "item_uid": "pending", "coins": 2},
        blocking=True,
    )
    assert store.rewards(list_id) == {"pending": 2}

    await async_set_todo_coins(
        hass,
        store,
        person=person.entity_id,
        item_uid="pending",
        coins=0,
    )
    assert store.rewards(list_id) == {}

    with pytest.raises(HomeAssistantError, match="pending TODO item"):
        await async_set_todo_coins(
            hass,
            store,
            person=person.entity_id,
            item_uid="done",
            coins=4,
        )
    with pytest.raises(HomeAssistantError, match="does not exist"):
        await async_set_todo_coins(
            hass,
            store,
            person=person.entity_id,
            item_uid="missing",
            coins=1,
        )
    with pytest.raises(vol.Invalid, match="non-negative whole number"):
        await hass.services.async_call(
            DOMAIN,
            SERVICE_SET_TODO_COINS,
            {"person": person.entity_id, "item_uid": "pending", "coins": -1},
            blocking=True,
        )
    assert store.rewards(list_id) == {}
    assert entry.data[CONF_TODO_ENTITY] == "todo.daily"


async def test_completion_awards_only_once_and_deleted_metadata_is_pruned(hass):
    """Completion pays the configured value once, including after reconciliation repeats."""
    person, entry = _person(hass)
    list_id = _todo_list(hass)
    item = {"uid": "dishes", "summary": "Empty dishwasher", "status": "needs_action"}
    state = _register_items(
        hass,
        [
            item,
            {"uid": "plain", "summary": "Read", "status": "needs_action"},
        ],
    )
    store = TodoRewardStore(hass)
    await store.async_load()
    ledger = CoinLedger(hass)
    await ledger.async_load()

    await async_set_todo_coins(
        hass, store, person=person.entity_id, item_uid="dishes", coins=3
    )
    await async_reconcile_todo_rewards(hass, entry, store, ledger)
    assert ledger.balance("alex-person") == 0

    item["status"] = "completed"
    state["items"][1]["status"] = "completed"
    await async_reconcile_todo_rewards(hass, entry, store, ledger)
    await async_reconcile_todo_rewards(hass, entry, store, ledger)

    assert ledger.balance("alex-person") == 3
    transactions, total = ledger.transactions(account_id="alex-person")
    assert total == 1
    assert transactions[0]["reason"] == "Completed TODO: Empty dishwasher"
    assert transactions[0]["source"] == "todo_completion"
    assert transactions[0]["idempotency_key"] == (
        f"todo_completion:{list_id}:dishes"
    )

    item["status"] = "needs_action"
    await async_reconcile_todo_rewards(hass, entry, store, ledger)
    item["status"] = "completed"
    await async_reconcile_todo_rewards(hass, entry, store, ledger)
    assert ledger.balance("alex-person") == 3

    state["items"] = []
    await async_reconcile_todo_rewards(hass, entry, store, ledger)
    assert store.rewards(list_id) == {}
    assert ledger.balance("alex-person") == 3


async def test_restart_reconciliation_pays_completed_unpaid_item(hass):
    """An item completed while HA was offline pays when it remains available."""
    person, entry = _person(hass)
    list_id = _todo_list(hass)
    item = {"uid": "offline", "summary": "Offline task", "status": "needs_action"}
    _register_items(hass, [item])
    store = TodoRewardStore(hass)
    await store.async_load()
    ledger = CoinLedger(hass)
    await ledger.async_load()
    await async_set_todo_coins(
        hass, store, person=person.entity_id, item_uid="offline", coins=2
    )

    item["status"] = "completed"
    restored_store = TodoRewardStore(hass)
    await restored_store.async_load()
    assert restored_store.rewards(list_id) == {"offline": 2}
    await async_reconcile_todo_rewards(hass, entry, restored_store, ledger)

    assert ledger.balance("alex-person") == 2


async def test_failed_fetch_does_not_prune_or_award(hass):
    """A failed list read leaves metadata intact and never writes a transaction."""
    person, entry = _person(hass)
    list_id = _todo_list(hass)
    item = {"uid": "dishes", "summary": "Dishes", "status": "needs_action"}
    state = _register_items(hass, [item])
    store = TodoRewardStore(hass)
    await store.async_load()
    ledger = CoinLedger(hass)
    await ledger.async_load()
    await async_set_todo_coins(
        hass, store, person=person.entity_id, item_uid="dishes", coins=5
    )

    state["fail"] = True
    item["status"] = "completed"
    await async_reconcile_todo_rewards(hass, entry, store, ledger)

    assert store.rewards(list_id) == {"dishes": 5}
    assert ledger.balance("alex-person") == 0


async def test_shared_todo_list_rejects_assignment_and_skips_rewards(hass):
    """A shared list cannot ambiguously award more than one person's account."""
    alex, alex_entry = _person(hass, name="alex")
    _sam, sam_entry = _person(hass, name="sam")
    list_id = _todo_list(hass)
    item = {"uid": "shared", "summary": "Shared task", "status": "needs_action"}
    _register_items(hass, [item])
    store = TodoRewardStore(hass)
    await store.async_load()
    ledger = CoinLedger(hass)
    await ledger.async_load()

    with pytest.raises(HomeAssistantError, match="exactly one enabled person"):
        await async_set_todo_coins(
            hass, store, person=alex.entity_id, item_uid="shared", coins=2
        )

    # Preserve existing metadata if a list becomes shared, but do not pay it to
    # either account until ownership is unambiguous again.
    await store.async_set(list_id, "shared", 2)
    item["status"] = "completed"
    await async_reconcile_todo_rewards(hass, alex_entry, store, ledger)
    await async_reconcile_todo_rewards(hass, sam_entry, store, ledger)
    assert ledger.balance("alex-person") == 0
    assert ledger.balance("sam-person") == 0
    assert store.rewards(list_id) == {"shared": 2}


async def test_todo_state_listener_reconciles_completion(hass):
    """Completing a TODO through HA triggers backend reward reconciliation."""
    person, entry = _person(hass)
    _todo_list(hass)
    item = {"uid": "listener", "summary": "Listener task", "status": "needs_action"}
    _register_items(hass, [item])
    store = TodoRewardStore(hass)
    await store.async_load()
    ledger = CoinLedger(hass)
    await ledger.async_load()
    await async_set_todo_coins(
        hass, store, person=person.entity_id, item_uid="listener", coins=2
    )
    unsubscribe = async_track_todo_rewards(hass, entry, store, ledger)

    hass.states.async_set("todo.daily", "1")
    await hass.async_block_till_done()
    item["status"] = "completed"
    hass.states.async_set("todo.daily", "0")
    await hass.async_block_till_done()

    assert ledger.balance("alex-person") == 2
    unsubscribe()


async def test_midnight_rewards_completed_items_before_removing_them(hass):
    """Midnight cleanup cannot delete a completed item before its reward is paid."""
    person, entry = _person(hass)
    _todo_list(hass)
    item = {"uid": "midnight", "summary": "Midnight task", "status": "needs_action"}
    state = _register_items(hass, [item])
    store = TodoRewardStore(hass)
    await store.async_load()
    ledger = CoinLedger(hass)
    await ledger.async_load()
    hass.data.setdefault(DOMAIN, {})[DATA_TODO_REWARD_STORE] = store
    hass.data[DOMAIN][DATA_COIN_LEDGER] = ledger
    await async_set_todo_coins(
        hass, store, person=person.entity_id, item_uid="midnight", coins=4
    )
    item["status"] = "completed"
    removed = False

    async def remove_completed(call):
        nonlocal removed
        assert ledger.balance("alex-person") == 4
        removed = True
        state["items"] = []

    hass.services.async_register("todo", "remove_completed_items", remove_completed)
    await _async_finish_todo_day(hass, entry)

    assert removed is True
    assert ledger.balance("alex-person") == 4
