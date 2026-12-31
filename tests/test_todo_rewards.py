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
    SERVICE_CREATE_TODO,
    SERVICE_SET_TODO_COINS,
    TYPE_PERSON,
)
from custom_components.routine_chores.ledger import CoinLedger
from custom_components.routine_chores.todo_rewards import (
    TodoRewardStore,
    async_create_todo,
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


def _register_add_item(hass, state, *, entity_id: str = "todo.daily"):
    """Register a controllable fake todo.add_item implementation."""
    state.setdefault("add_calls", [])
    state.setdefault("next_uid", 1)

    async def add_item(call):
        state["add_calls"].append(dict(call.data))
        if state.get("add_fail"):
            raise HomeAssistantError("Unable to add TODO item")

        new_uids = state.pop("add_uids", None)
        if new_uids is None:
            new_uids = [f"new-{state['next_uid']}"]
            state["next_uid"] += 1
        for uid in new_uids:
            state["items"].append(
                {
                    "uid": uid,
                    "summary": call.data["item"],
                    "status": state.get("created_status", "needs_action"),
                }
            )
        if state.get("add_fail_after_create"):
            raise HomeAssistantError("Add result was lost after provider creation")

    hass.services.async_register("todo", "add_item", add_item)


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


async def test_create_todo_without_reward_returns_response(hass):
    """Omitting coins creates a normal pending TODO without reward metadata."""
    person, _entry = _person(hass)
    list_id = _todo_list(hass)
    state = _register_items(
        hass,
        [{"uid": "existing", "summary": "Existing", "status": "needs_action"}],
    )
    _register_add_item(hass, state)
    store = TodoRewardStore(hass)
    await store.async_load()
    async_register_todo_reward_service(hass, store)

    response = await hass.services.async_call(
        DOMAIN,
        SERVICE_CREATE_TODO,
        {"person": person.entity_id, "item": "Sweep lemon tree mess"},
        blocking=True,
        return_response=True,
    )

    assert response == {
        "item_uid": "new-1",
        "todo_entity": "todo.daily",
        "coins": 0,
    }
    assert state["items"][-1] == {
        "uid": "new-1",
        "summary": "Sweep lemon tree mess",
        "status": "needs_action",
    }
    assert store.rewards(list_id) == {}


async def test_create_rewarded_todo_persists_uid_without_immediate_payment(hass):
    """A rewarded creation uses the new UID despite a duplicate summary."""
    person, _entry = _person(hass)
    list_id = _todo_list(hass)
    state = _register_items(
        hass,
        [
            {
                "uid": "same-summary",
                "summary": "Sweep lemon tree mess",
                "status": "needs_action",
            }
        ],
    )
    _register_add_item(hass, state)
    store = TodoRewardStore(hass)
    await store.async_load()
    ledger = CoinLedger(hass)
    await ledger.async_load()
    async_register_todo_reward_service(hass, store)

    response = await hass.services.async_call(
        DOMAIN,
        SERVICE_CREATE_TODO,
        {
            "person": person.entity_id,
            "item": "Sweep lemon tree mess",
            "coins": 2,
        },
        blocking=True,
        return_response=True,
    )

    assert response == {
        "item_uid": "new-1",
        "todo_entity": "todo.daily",
        "coins": 2,
    }
    assert store.rewards(list_id) == {"new-1": 2}
    assert ledger.balance("alex-person") == 0
    _transactions, total = ledger.transactions(account_id="alex-person")
    assert total == 0


async def test_create_todo_idempotency_key_reuses_saved_result_after_restart(hass):
    """A stable key creates one item and survives loading a new store instance."""
    person, _entry = _person(hass)
    list_id = _todo_list(hass)
    state = _register_items(hass, [])
    _register_add_item(hass, state)
    store = TodoRewardStore(hass)
    await store.async_load()
    async_register_todo_reward_service(hass, store)
    request = {
        "person": person.entity_id,
        "item": "Read Psalm 23",
        "coins": 2,
        "idempotency_key": "bible-plan:family:2027-01-12",
    }

    first = await hass.services.async_call(
        DOMAIN,
        SERVICE_CREATE_TODO,
        request,
        blocking=True,
        return_response=True,
    )
    assert first == {
        "item_uid": "new-1",
        "todo_entity": "todo.daily",
        "coins": 2,
        "reused": False,
    }
    assert store.rewards(list_id) == {"new-1": 2}

    restored_store = TodoRewardStore(hass)
    await restored_store.async_load()
    replay = await async_create_todo(
        hass,
        restored_store,
        person=person.entity_id,
        item=request["item"],
        coins=request["coins"],
        idempotency_key=request["idempotency_key"],
    )

    assert replay == {
        "item_uid": "new-1",
        "todo_entity": "todo.daily",
        "coins": 2,
        "reused": True,
    }
    assert len(state["add_calls"]) == 1
    assert [item["uid"] for item in state["items"]] == ["new-1"]


async def test_create_todo_idempotency_key_rejects_changed_request(hass):
    """A key cannot silently change the item or its configured coin value."""
    person, _entry = _person(hass)
    _todo_list(hass)
    state = _register_items(hass, [])
    _register_add_item(hass, state)
    store = TodoRewardStore(hass)
    await store.async_load()
    async_register_todo_reward_service(hass, store)
    request = {
        "person": person.entity_id,
        "item": "Read Psalm 23",
        "coins": 2,
        "idempotency_key": "bible-plan:family:2027-01-12",
    }

    await hass.services.async_call(
        DOMAIN, SERVICE_CREATE_TODO, request, blocking=True
    )
    with pytest.raises(HomeAssistantError, match="different item or coin value"):
        await hass.services.async_call(
            DOMAIN,
            SERVICE_CREATE_TODO,
            {**request, "coins": 3},
            blocking=True,
        )

    assert len(state["add_calls"]) == 1


async def test_create_todo_idempotency_recovers_item_after_provider_error(hass):
    """A retry discovers an item created just before the provider call errored."""
    person, _entry = _person(hass)
    _todo_list(hass)
    state = _register_items(hass, [])
    _register_add_item(hass, state)
    state["add_fail_after_create"] = True
    store = TodoRewardStore(hass)
    await store.async_load()
    request = {
        "person": person.entity_id,
        "item": "Read Psalm 23",
        "coins": 0,
        "idempotency_key": "bible-plan:family:2027-01-12",
    }

    with pytest.raises(HomeAssistantError, match="lost after provider creation"):
        await async_create_todo(hass, store, **request)

    state["add_fail_after_create"] = False
    replay = await async_create_todo(hass, store, **request)

    assert replay == {
        "item_uid": "new-1",
        "todo_entity": "todo.daily",
        "coins": 0,
        "reused": True,
    }
    assert len(state["add_calls"]) == 1


async def test_create_todo_idempotency_recovers_after_result_save_failure(
    hass, monkeypatch
):
    """A persisted intent recovers the item when saving the final result fails."""
    person, _entry = _person(hass)
    list_id = _todo_list(hass)
    state = _register_items(hass, [])
    _register_add_item(hass, state)
    store = TodoRewardStore(hass)
    await store.async_load()
    request = {
        "person": person.entity_id,
        "item": "Read Psalm 23",
        "coins": 2,
        "idempotency_key": "bible-plan:family:2027-01-12",
    }
    real_save = store._store.async_save
    save_count = 0

    async def fail_final_save(data):
        nonlocal save_count
        save_count += 1
        if save_count == 2:
            raise OSError("Storage unavailable")
        await real_save(data)

    monkeypatch.setattr(store._store, "async_save", fail_final_save)
    with pytest.raises(HomeAssistantError, match="saving its idempotency result"):
        await async_create_todo(hass, store, **request)

    restored_store = TodoRewardStore(hass)
    await restored_store.async_load()
    replay = await async_create_todo(hass, restored_store, **request)

    assert replay["item_uid"] == "new-1"
    assert replay["reused"] is True
    assert restored_store.rewards(list_id) == {"new-1": 2}
    assert len(state["add_calls"]) == 1


@pytest.mark.parametrize(
    "data",
    [
        {"item": ""},
        {"item": "Valid", "coins": -1},
        {"item": "Valid", "coins": 1.5},
        {"item": "Valid", "coins": "1.5"},
        {"item": "Valid", "coins": True},
    ],
)
async def test_create_todo_rejects_invalid_item_and_coins(hass, data):
    """Invalid names and coin values fail before reading or creating items."""
    person, _entry = _person(hass)
    list_id = _todo_list(hass)
    state = _register_items(hass, [])
    _register_add_item(hass, state)
    store = TodoRewardStore(hass)
    await store.async_load()
    async_register_todo_reward_service(hass, store)

    with pytest.raises(vol.Invalid):
        await hass.services.async_call(
            DOMAIN,
            SERVICE_CREATE_TODO,
            {"person": person.entity_id, **data},
            blocking=True,
        )

    assert state["add_calls"] == []
    assert state["items"] == []
    assert store.rewards(list_id) == {}


async def test_create_todo_requires_linked_list(hass):
    """Creation fails clearly when the person has no linked TODO list."""
    person, _entry = _person(hass, todo_entity=None)
    store = TodoRewardStore(hass)
    await store.async_load()
    async_register_todo_reward_service(hass, store)

    with pytest.raises(HomeAssistantError, match="does not have a linked TODO list"):
        await hass.services.async_call(
            DOMAIN,
            SERVICE_CREATE_TODO,
            {"person": person.entity_id, "item": "Dishes"},
            blocking=True,
        )


async def test_create_rewarded_todo_rejects_ambiguous_shared_list(hass):
    """Only unrewarded creation is allowed when reward ownership is ambiguous."""
    alex, _alex_entry = _person(hass, name="alex")
    _sam, _sam_entry = _person(hass, name="sam")
    list_id = _todo_list(hass)
    state = _register_items(hass, [])
    _register_add_item(hass, state)
    store = TodoRewardStore(hass)
    await store.async_load()
    async_register_todo_reward_service(hass, store)

    with pytest.raises(HomeAssistantError, match="exactly one enabled person"):
        await hass.services.async_call(
            DOMAIN,
            SERVICE_CREATE_TODO,
            {"person": alex.entity_id, "item": "Shared", "coins": 2},
            blocking=True,
        )
    assert state["add_calls"] == []
    assert store.rewards(list_id) == {}

    response = await hass.services.async_call(
        DOMAIN,
        SERVICE_CREATE_TODO,
        {"person": alex.entity_id, "item": "Shared"},
        blocking=True,
        return_response=True,
    )
    assert response["item_uid"] == "new-1"
    assert store.rewards(list_id) == {}


async def test_create_todo_add_failure_does_not_write_metadata(hass):
    """A failed native creation leaves both the list and reward store unchanged."""
    person, _entry = _person(hass)
    list_id = _todo_list(hass)
    state = _register_items(hass, [])
    _register_add_item(hass, state)
    state["add_fail"] = True
    store = TodoRewardStore(hass)
    await store.async_load()
    async_register_todo_reward_service(hass, store)

    with pytest.raises(HomeAssistantError, match="Unable to add TODO item"):
        await hass.services.async_call(
            DOMAIN,
            SERVICE_CREATE_TODO,
            {"person": person.entity_id, "item": "Dishes", "coins": 3},
            blocking=True,
        )

    assert state["items"] == []
    assert store.rewards(list_id) == {}


@pytest.mark.parametrize(
    "new_uids",
    [[], ["first-new", "second-new"]],
    ids=["zero-new-uids", "multiple-new-uids"],
)
async def test_create_todo_rejects_unreliable_uid_detection(hass, new_uids):
    """Zero or multiple new UIDs never result in a guessed reward assignment."""
    person, _entry = _person(hass)
    list_id = _todo_list(hass)
    state = _register_items(hass, [])
    _register_add_item(hass, state)
    state["add_uids"] = new_uids
    store = TodoRewardStore(hass)
    await store.async_load()
    async_register_todo_reward_service(hass, store)

    with pytest.raises(
        HomeAssistantError, match="UID could not be identified reliably"
    ) as exc_info:
        await hass.services.async_call(
            DOMAIN,
            SERVICE_CREATE_TODO,
            {"person": person.entity_id, "item": "Dishes", "coins": 3},
            blocking=True,
        )

    assert "may have been created" in str(exc_info.value)
    assert f"found {len(new_uids)}" in str(exc_info.value)
    assert [item["uid"] for item in state["items"]] == new_uids
    assert store.rewards(list_id) == {}


async def test_create_todo_metadata_failure_preserves_item_and_reports_uid(
    hass, monkeypatch
):
    """A metadata failure reports partial success without deleting the TODO."""
    person, _entry = _person(hass)
    list_id = _todo_list(hass)
    state = _register_items(hass, [])
    _register_add_item(hass, state)
    store = TodoRewardStore(hass)
    await store.async_load()
    async_register_todo_reward_service(hass, store)

    async def fail_save(_data):
        raise OSError("Storage unavailable")

    monkeypatch.setattr(store._store, "async_save", fail_save)

    with pytest.raises(HomeAssistantError) as exc_info:
        await hass.services.async_call(
            DOMAIN,
            SERVICE_CREATE_TODO,
            {"person": person.entity_id, "item": "Dishes", "coins": 4},
            blocking=True,
        )

    message = str(exc_info.value)
    assert "new-1" in message
    assert "was created" in message
    assert "saving its reward failed" in message
    assert "routine_chores.set_todo_coins" in message
    assert "instead of creating a duplicate TODO" in message
    assert [item["uid"] for item in state["items"]] == ["new-1"]
    assert store.rewards(list_id) == {}


async def test_created_todo_completion_awards_exactly_once(hass):
    """Existing reconciliation pays a newly created rewarded item only once."""
    person, entry = _person(hass)
    list_id = _todo_list(hass)
    state = _register_items(hass, [])
    _register_add_item(hass, state)
    store = TodoRewardStore(hass)
    await store.async_load()
    ledger = CoinLedger(hass)
    await ledger.async_load()
    async_register_todo_reward_service(hass, store)

    response = await hass.services.async_call(
        DOMAIN,
        SERVICE_CREATE_TODO,
        {"person": person.entity_id, "item": "Dishes", "coins": 3},
        blocking=True,
        return_response=True,
    )
    item_uid = response["item_uid"]
    await async_reconcile_todo_rewards(hass, entry, store, ledger)
    assert ledger.balance("alex-person") == 0

    state["items"][0]["status"] = "completed"
    await async_reconcile_todo_rewards(hass, entry, store, ledger)
    await async_reconcile_todo_rewards(hass, entry, store, ledger)

    assert ledger.balance("alex-person") == 3
    transactions, total = ledger.transactions(account_id="alex-person")
    assert total == 1
    assert transactions[0]["reason"] == "Completed TODO: Dishes"
    assert transactions[0]["idempotency_key"] == (
        f"todo_completion:{list_id}:{item_uid}"
    )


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
