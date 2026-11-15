"""Tests for resetting completed items on linked TODO lists."""

from custom_components.routine_chores import _async_reset_completed_todos


async def test_reset_only_updates_completed_items_with_uids(hass, monkeypatch):
    """Completed items are reset; malformed results are safely skipped."""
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

    await _async_reset_completed_todos(hass, "todo.daily", "Alex")

    assert calls[0][0:3] == (
        "todo",
        "get_items",
        {"entity_id": "todo.daily", "status": ["completed"]},
    )
    assert calls[1][0:3] == (
        "todo",
        "update_item",
        {
            "entity_id": "todo.daily",
            "item": "complete-1",
            "status": "needs_action",
        },
    )
    assert len(calls) == 2


async def test_reset_continues_after_an_item_update_fails(hass, monkeypatch):
    """One failed update must not prevent later completed items from resetting."""
    updated = []

    async def fake_async_call(service_registry, domain, service, service_data, **kwargs):
        if service == "get_items":
            return {
                "todo.daily": {
                    "items": [{"uid": "broken"}, {"uid": "works"}]
                }
            }
        updated.append(service_data["item"])
        if service_data["item"] == "broken":
            raise RuntimeError("TODO service failed")

    monkeypatch.setattr(type(hass.services), "async_call", fake_async_call)

    await _async_reset_completed_todos(hass, "todo.daily", "Alex")

    assert updated == ["broken", "works"]


async def test_reset_handles_failure_to_fetch_completed_items(hass, monkeypatch):
    """A TODO service failure is logged and does not escape the reset task."""

    async def fake_async_call(service_registry, domain, service, service_data, **kwargs):
        raise RuntimeError("TODO service unavailable")

    monkeypatch.setattr(type(hass.services), "async_call", fake_async_call)

    await _async_reset_completed_todos(hass, "todo.daily", "Alex")
