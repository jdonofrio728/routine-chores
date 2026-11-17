"""Tests for clearing completed items from linked TODO lists."""

import logging
from datetime import timedelta

from homeassistant.core import SupportsResponse
from homeassistant.util import dt as dt_util
from pytest_homeassistant_custom_component.common import (
    MockConfigEntry,
    async_fire_time_changed,
)

from custom_components.routine_chores import _async_clear_completed_todos, static
from custom_components.routine_chores.const import (
    CONF_CHORES,
    CONF_PERSON_ID,
    CONF_TIME_OF_DAY,
    CONF_TODO_ENTITY,
    CONF_TYPE,
    DOMAIN,
    TIME_OF_DAY_ALL_DAY,
    TYPE_PERSON,
)


async def test_clear_removes_completed_items(hass, monkeypatch, caplog):
    """Completed items are removed with the dedicated TODO service."""
    caplog.set_level(logging.INFO)
    calls = []

    async def fake_async_call(service_registry, domain, service, service_data, **kwargs):
        calls.append((domain, service, service_data, kwargs))
        if service == "get_items":
            return {
                "todo.daily": {
                    "items": [
                        {"uid": "complete-1", "summary": "First"},
                        {"summary": "Missing UID"},
                        None,
                    ]
                }
            }

    monkeypatch.setattr(type(hass.services), "async_call", fake_async_call)

    await _async_clear_completed_todos(hass, "todo.daily", "Alex")

    assert calls[0][0:3] == (
        "todo",
        "get_items",
        {"entity_id": "todo.daily", "status": ["completed"]},
    )
    assert calls[1][0:3] == (
        "todo",
        "remove_completed_items",
        {"entity_id": "todo.daily"},
    )
    assert len(calls) == 2
    assert "Midnight cleanup removed 1 completed TODO item(s)" in caplog.text


async def test_clear_handles_remove_failure(hass, monkeypatch, caplog):
    """A list that cannot delete completed items logs a warning."""

    async def fake_async_call(service_registry, domain, service, service_data, **kwargs):
        if service == "get_items":
            return {"todo.daily": {"items": [{"uid": "done-1"}]}}
        if service == "remove_completed_items":
            raise RuntimeError("TODO service failed")

    monkeypatch.setattr(type(hass.services), "async_call", fake_async_call)

    await _async_clear_completed_todos(hass, "todo.daily", "Alex")

    assert "Unable to remove completed TODO items for Alex (todo.daily)" in caplog.text


async def test_clear_still_attempts_removal_if_count_fetch_fails(hass, monkeypatch):
    """Failure to count items does not prevent the removal attempt."""
    calls = []

    async def fake_async_call(service_registry, domain, service, service_data, **kwargs):
        calls.append(service)
        if service == "get_items":
            raise RuntimeError("TODO service unavailable")

    monkeypatch.setattr(type(hass.services), "async_call", fake_async_call)

    await _async_clear_completed_todos(hass, "todo.daily", "Alex")

    assert calls == ["get_items", "remove_completed_items"]


async def test_midnight_listener_resets_linked_todo_list(hass, monkeypatch, caplog):
    """The entry's midnight listener resets its linked TODO list.

    End-to-end guard for the wiring that regressed when the listener was a
    plain lambda: it ran in the executor thread pool, so the cleanup task was
    never created and completed items survived midnight.
    """

    async def _noop(*args, **kwargs):
        return None

    # hass.http is unavailable in the test harness; skip static serving.
    monkeypatch.setattr(static, "async_register_static_paths", _noop)
    monkeypatch.setattr(static, "async_register_lovelace_resource", _noop)

    calls = []

    async def fake_get_items(call):
        calls.append(("get_items", dict(call.data)))
        return {
            "todo.daily": {
                "items": [{"uid": "done-1", "summary": "Mop", "status": "completed"}]
            }
        }

    async def fake_remove_completed_items(call):
        calls.append(("remove_completed_items", dict(call.data)))

    hass.services.async_register(
        "todo", "get_items", fake_get_items, supports_response=SupportsResponse.ONLY
    )
    hass.services.async_register(
        "todo", "remove_completed_items", fake_remove_completed_items
    )

    entry = MockConfigEntry(
        domain=DOMAIN,
        title="Alex",
        version=2,
        data={
            CONF_TYPE: TYPE_PERSON,
            CONF_PERSON_ID: "alex-uuid",
            CONF_CHORES: [
                {
                    "id": "chore-1",
                    "name": "Dishes",
                    "days": ["mon", "tue", "wed", "thu", "fri", "sat", "sun"],
                    CONF_TIME_OF_DAY: TIME_OF_DAY_ALL_DAY,
                }
            ],
            CONF_TODO_ENTITY: "todo.daily",
        },
    )
    entry.add_to_hass(hass)

    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()

    # Cross local midnight.
    now = dt_util.now()
    next_midnight = (now + timedelta(days=1)).replace(
        hour=0, minute=0, second=0, microsecond=0
    )
    with caplog.at_level(logging.INFO, logger="custom_components.routine_chores"):
        async_fire_time_changed(hass, next_midnight + timedelta(seconds=1))
        await hass.async_block_till_done()

    assert (
        "get_items",
        {"entity_id": "todo.daily", "status": ["completed"]},
    ) in calls
    assert ("remove_completed_items", {"entity_id": "todo.daily"}) in calls
    assert (
        "Midnight cleanup removed 1 completed TODO item(s) for Alex (todo.daily)"
        in caplog.text
    )
