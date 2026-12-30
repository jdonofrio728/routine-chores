"""Tests for shared TODO chores, claiming, and reward transfers."""

import asyncio

import pytest
from homeassistant.core import SupportsResponse
from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers import entity_registry as er
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.routine_chores.const import (
    CONF_CHORES,
    CONF_PERSON_ID,
    CONF_TODO_ENTITY,
    CONF_TYPE,
    DATA_TODO_REWARD_STORE,
    DOMAIN,
    SERVICE_CLAIM_SHARED_TODO,
    SERVICE_CREATE_SHARED_TODO,
    SERVICE_SET_SHARED_TODO_COINS,
    TYPE_PERSON,
    TYPE_SHARED,
)
from custom_components.routine_chores.ledger import CoinLedger
from custom_components.routine_chores.shared_chores import (
    async_claim_shared_todo,
    async_create_shared_todo,
    async_register_shared_chore_services,
)
from custom_components.routine_chores.todo_rewards import (
    TodoRewardStore,
    async_reconcile_todo_rewards,
)
from custom_components.routine_chores.websocket import (
    websocket_shared_todo,
    websocket_todo_rewards,
)


def _person(hass, name: str, todo_entity: str):
    """Create a registered person and their Routine Chores entry."""
    person = er.async_get(hass).async_get_or_create(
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
            CONF_TODO_ENTITY: todo_entity,
        },
    )
    entry.add_to_hass(hass)
    return person, entry


def _person_without_todo(hass, name: str = "alex"):
    """Create a person who has no linked destination list."""
    person = er.async_get(hass).async_get_or_create(
        "person", "person", f"{name}-person", suggested_object_id=name
    )
    entry = MockConfigEntry(
        domain=DOMAIN,
        title=name.capitalize(),
        version=2,
        data={
            CONF_TYPE: TYPE_PERSON,
            CONF_PERSON_ID: f"{name}-person",
            CONF_CHORES: [],
        },
    )
    entry.add_to_hass(hass)
    return person, entry


def _shared(hass, todo_entity: str = "todo.shared"):
    """Create the singleton shared-list entry."""
    entry = MockConfigEntry(
        domain=DOMAIN,
        title="Shared Chores",
        version=2,
        unique_id=TYPE_SHARED,
        data={CONF_TYPE: TYPE_SHARED, CONF_TODO_ENTITY: todo_entity},
    )
    entry.add_to_hass(hass)
    return entry


def _todo_list(hass, entity_id: str) -> str:
    """Register a TODO entity and return its stable list registry ID."""
    object_id = entity_id.removeprefix("todo.")
    entry = er.async_get(hass).async_get_or_create(
        "todo",
        "test",
        f"{object_id}-list",
        suggested_object_id=object_id,
    )
    assert entry.entity_id == entity_id
    return entry.id


def _todo_state(items=None):
    """Build one mutable fake provider list."""
    return {
        "items": list(items or []),
        "next_uid": 1,
        "add_fail": False,
        "remove_fail": False,
    }


def _register_todo_services(hass, states: dict[str, dict]):
    """Register fake native TODO services backed by per-entity state."""

    async def get_items(call):
        await asyncio.sleep(0)
        state = states[call.data["entity_id"]]
        if state.get("get_fail"):
            raise HomeAssistantError("List unavailable")
        statuses = call.data.get("status")
        items = [
            dict(item)
            for item in state["items"]
            if not statuses or item.get("status") in statuses
        ]
        return {call.data["entity_id"]: {"items": items}}

    async def add_item(call):
        await asyncio.sleep(0)
        state = states[call.data["entity_id"]]
        if state["add_fail"]:
            raise HomeAssistantError("Unable to add TODO item")
        uid = f"{call.data['entity_id'].removeprefix('todo.')}-{state['next_uid']}"
        state["next_uid"] += 1
        state["items"].append(
            {
                "uid": uid,
                "summary": call.data["item"],
                "status": "needs_action",
            }
        )

    async def remove_item(call):
        await asyncio.sleep(0)
        state = states[call.data["entity_id"]]
        if state["remove_fail"]:
            raise HomeAssistantError("Unable to remove TODO item")
        state["items"] = [
            item for item in state["items"] if item["uid"] != call.data["item"]
        ]

    hass.services.async_register(
        "todo", "get_items", get_items, supports_response=SupportsResponse.ONLY
    )
    hass.services.async_register("todo", "add_item", add_item)
    hass.services.async_register("todo", "remove_item", remove_item)


async def _store(hass):
    """Create and load a reward store."""
    store = TodoRewardStore(hass)
    await store.async_load()
    return store


async def test_shared_actions_create_and_update_coin_values(hass):
    """Shared actions create items and maintain their optional coin values."""
    _shared(hass)
    shared_id = _todo_list(hass, "todo.shared")
    states = {"todo.shared": _todo_state()}
    _register_todo_services(hass, states)
    store = await _store(hass)
    async_register_shared_chore_services(hass, store)

    response = await hass.services.async_call(
        DOMAIN,
        SERVICE_CREATE_SHARED_TODO,
        {"item": "Wash the dog", "coins": 3},
        blocking=True,
        return_response=True,
    )

    assert response == {
        "item_uid": "shared-1",
        "todo_entity": "todo.shared",
        "coins": 3,
    }
    assert store.rewards(shared_id) == {"shared-1": 3}
    assert states["todo.shared"]["items"][0]["status"] == "needs_action"

    await hass.services.async_call(
        DOMAIN,
        SERVICE_SET_SHARED_TODO_COINS,
        {"item_uid": "shared-1", "coins": 5},
        blocking=True,
    )
    assert store.rewards(shared_id) == {"shared-1": 5}

    await hass.services.async_call(
        DOMAIN,
        SERVICE_SET_SHARED_TODO_COINS,
        {"item_uid": "shared-1", "coins": 0},
        blocking=True,
    )
    assert store.rewards(shared_id) == {}


async def test_claim_moves_item_and_pays_only_after_personal_completion(hass):
    """A claim transfers the UID-scoped reward without awarding it immediately."""
    alex, alex_entry = _person(hass, "alex", "todo.alex")
    _shared(hass)
    shared_id = _todo_list(hass, "todo.shared")
    alex_id = _todo_list(hass, "todo.alex")
    states = {
        "todo.shared": _todo_state(
            [{"uid": "chore", "summary": "Empty dishwasher", "status": "needs_action"}]
        ),
        "todo.alex": _todo_state(),
    }
    _register_todo_services(hass, states)
    store = await _store(hass)
    await store.async_set(shared_id, "chore", 4)
    async_register_shared_chore_services(hass, store)
    ledger = CoinLedger(hass)
    await ledger.async_load()

    response = await hass.services.async_call(
        DOMAIN,
        SERVICE_CLAIM_SHARED_TODO,
        {"person": alex.entity_id, "item_uid": "chore"},
        blocking=True,
        return_response=True,
    )

    assert response == {
        "item_uid": "alex-1",
        "todo_entity": "todo.alex",
        "coins": 4,
        "shared_item_uid": "chore",
    }
    assert states["todo.shared"]["items"] == []
    assert states["todo.alex"]["items"] == [
        {"uid": "alex-1", "summary": "Empty dishwasher", "status": "needs_action"}
    ]
    assert store.rewards(shared_id) == {}
    assert store.rewards(alex_id) == {"alex-1": 4}
    assert ledger.balance("alex-person") == 0

    await async_reconcile_todo_rewards(hass, alex_entry, store, ledger)
    assert ledger.balance("alex-person") == 0
    states["todo.alex"]["items"][0]["status"] = "completed"
    await async_reconcile_todo_rewards(hass, alex_entry, store, ledger)
    await async_reconcile_todo_rewards(hass, alex_entry, store, ledger)
    assert ledger.balance("alex-person") == 4
    _transactions, total = ledger.transactions(account_id="alex-person")
    assert total == 1


async def test_concurrent_claims_create_only_one_personal_copy(hass):
    """The shared-list lock makes the second claimant observe a missing item."""
    alex, _alex_entry = _person(hass, "alex", "todo.alex")
    sam, _sam_entry = _person(hass, "sam", "todo.sam")
    _shared(hass)
    shared_id = _todo_list(hass, "todo.shared")
    alex_id = _todo_list(hass, "todo.alex")
    sam_id = _todo_list(hass, "todo.sam")
    states = {
        "todo.shared": _todo_state(
            [{"uid": "chore", "summary": "Vacuum", "status": "needs_action"}]
        ),
        "todo.alex": _todo_state(),
        "todo.sam": _todo_state(),
    }
    _register_todo_services(hass, states)
    store = await _store(hass)
    await store.async_set(shared_id, "chore", 2)

    results = await asyncio.gather(
        async_claim_shared_todo(
            hass, store, person=alex.entity_id, item_uid="chore"
        ),
        async_claim_shared_todo(
            hass, store, person=sam.entity_id, item_uid="chore"
        ),
        return_exceptions=True,
    )

    assert sum(isinstance(result, dict) for result in results) == 1
    assert sum(isinstance(result, HomeAssistantError) for result in results) == 1
    assert states["todo.shared"]["items"] == []
    assert len(states["todo.alex"]["items"]) + len(states["todo.sam"]["items"]) == 1
    assert sum(store.rewards(alex_id).values()) + sum(
        store.rewards(sam_id).values()
    ) == 2
    assert store.rewards(shared_id) == {}


async def test_failed_destination_creation_preserves_shared_item_and_reward(hass):
    """A native destination failure leaves the original claimable."""
    alex, _entry = _person(hass, "alex", "todo.alex")
    _shared(hass)
    shared_id = _todo_list(hass, "todo.shared")
    _todo_list(hass, "todo.alex")
    states = {
        "todo.shared": _todo_state(
            [{"uid": "chore", "summary": "Laundry", "status": "needs_action"}]
        ),
        "todo.alex": _todo_state(),
    }
    states["todo.alex"]["add_fail"] = True
    _register_todo_services(hass, states)
    store = await _store(hass)
    await store.async_set(shared_id, "chore", 3)

    with pytest.raises(HomeAssistantError, match="shared item has not been removed"):
        await async_claim_shared_todo(
            hass, store, person=alex.entity_id, item_uid="chore"
        )

    assert len(states["todo.shared"]["items"]) == 1
    assert states["todo.alex"]["items"] == []
    assert store.rewards(shared_id) == {"chore": 3}


async def test_failed_source_removal_reports_created_destination_uid(hass):
    """A partial claim reports the copy and warns against claiming twice."""
    alex, _entry = _person(hass, "alex", "todo.alex")
    _shared(hass)
    shared_id = _todo_list(hass, "todo.shared")
    alex_id = _todo_list(hass, "todo.alex")
    states = {
        "todo.shared": _todo_state(
            [{"uid": "chore", "summary": "Laundry", "status": "needs_action"}]
        ),
        "todo.alex": _todo_state(),
    }
    states["todo.shared"]["remove_fail"] = True
    _register_todo_services(hass, states)
    store = await _store(hass)
    await store.async_set(shared_id, "chore", 3)

    with pytest.raises(HomeAssistantError) as exc_info:
        await async_claim_shared_todo(
            hass, store, person=alex.entity_id, item_uid="chore"
        )

    message = str(exc_info.value)
    assert "alex-1" in message
    assert "Do not claim it again" in message
    assert len(states["todo.shared"]["items"]) == 1
    assert len(states["todo.alex"]["items"]) == 1
    assert store.rewards(shared_id) == {"chore": 3}
    assert store.rewards(alex_id) == {"alex-1": 3}


async def test_claim_rejects_completed_item_and_missing_destination(hass):
    """Only pending items can be claimed into a configured personal list."""
    alex, _entry = _person_without_todo(hass)
    _shared(hass)
    _todo_list(hass, "todo.shared")
    states = {
        "todo.shared": _todo_state(
            [{"uid": "chore", "summary": "Laundry", "status": "completed"}]
        )
    }
    _register_todo_services(hass, states)
    store = await _store(hass)

    with pytest.raises(HomeAssistantError, match="does not have a linked TODO list"):
        await async_claim_shared_todo(
            hass, store, person=alex.entity_id, item_uid="chore"
        )

    alex_entry = next(
        entry
        for entry in hass.config_entries.async_entries(DOMAIN)
        if entry.data.get(CONF_PERSON_ID) == "alex-person"
    )
    hass.config_entries.async_update_entry(
        alex_entry, data={**alex_entry.data, CONF_TODO_ENTITY: "todo.alex"}
    )
    _todo_list(hass, "todo.alex")
    states["todo.alex"] = _todo_state()
    with pytest.raises(HomeAssistantError, match="Only a pending shared TODO item"):
        await async_claim_shared_todo(
            hass, store, person=alex.entity_id, item_uid="chore"
        )
    assert states["todo.alex"]["items"] == []


async def test_shared_rewards_reject_list_linked_to_person(hass):
    """The shared actions refuse ambiguous lists with personal reward tracking."""
    _person(hass, "alex", "todo.shared")
    _shared(hass)
    _todo_list(hass, "todo.shared")
    states = {"todo.shared": _todo_state()}
    _register_todo_services(hass, states)
    store = await _store(hass)

    with pytest.raises(HomeAssistantError, match="must not be linked to a person"):
        await async_create_shared_todo(
            hass, store, item="Invalid shared chore", coins=2
        )
    assert states["todo.shared"]["items"] == []


async def test_shared_websocket_discovery_and_rewards(hass):
    """The card can discover the shared list and read its UID-scoped rewards."""
    _shared(hass)
    shared_id = _todo_list(hass, "todo.shared")
    store = await _store(hass)
    await store.async_set(shared_id, "chore", 6)
    hass.data.setdefault(DOMAIN, {})[DATA_TODO_REWARD_STORE] = store

    class Connection:
        def __init__(self):
            self.result = None

        def send_result(self, _msg_id, result):
            self.result = result

    discovery = Connection()
    websocket_shared_todo(hass, discovery, {"id": 1})
    assert discovery.result == {"entity_id": "todo.shared"}

    rewards = Connection()
    websocket_todo_rewards(
        hass, rewards, {"id": 2, "entity_id": "todo.shared"}
    )
    assert rewards.result == {"rewards": {"chore": 6}}
