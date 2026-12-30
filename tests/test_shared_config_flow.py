"""Tests for shared-list configuration and entry setup."""

from unittest.mock import AsyncMock

from homeassistant.config_entries import SOURCE_USER
from homeassistant.helpers import entity_registry as er
from pytest_homeassistant_custom_component.common import MockConfigEntry

import custom_components.routine_chores as integration
from custom_components.routine_chores.const import (
    CONF_CHORES,
    CONF_PERSON_ID,
    CONF_TODO_ENTITY,
    CONF_TYPE,
    DOMAIN,
    TYPE_PERSON,
    TYPE_SHARED,
)


async def _start_shared_flow(hass):
    """Open the shared-list configuration form."""
    result = await hass.config_entries.flow.async_init(
        DOMAIN, context={"source": SOURCE_USER}
    )
    return await hass.config_entries.flow.async_configure(
        result["flow_id"], user_input={CONF_TYPE: TYPE_SHARED}
    )


def _person_entry(hass, todo_entity="todo.personal"):
    """Create a person config entry with a linked TODO list."""
    entry = MockConfigEntry(
        domain=DOMAIN,
        version=2,
        data={
            CONF_TYPE: TYPE_PERSON,
            CONF_PERSON_ID: "alex-person",
            CONF_CHORES: [],
            CONF_TODO_ENTITY: todo_entity,
        },
    )
    entry.add_to_hass(hass)
    return entry


def _shared_entry(hass, todo_entity="todo.shared"):
    """Create a shared-list config entry."""
    entry = MockConfigEntry(
        domain=DOMAIN,
        version=2,
        unique_id=TYPE_SHARED,
        data={CONF_TYPE: TYPE_SHARED, CONF_TODO_ENTITY: todo_entity},
    )
    entry.add_to_hass(hass)
    return entry


async def test_shared_flow_creates_singleton_entry(hass):
    """The shared flow stores its dedicated list and rejects a second entry."""
    result = await _start_shared_flow(hass)
    assert result["type"] == "form"
    assert result["step_id"] == "shared"

    result = await hass.config_entries.flow.async_configure(
        result["flow_id"], user_input={CONF_TODO_ENTITY: "todo.shared"}
    )
    assert result["type"] == "create_entry"
    assert result["title"] == "Shared Chores"
    assert result["data"] == {
        CONF_TYPE: TYPE_SHARED,
        CONF_TODO_ENTITY: "todo.shared",
    }

    duplicate = await _start_shared_flow(hass)
    duplicate = await hass.config_entries.flow.async_configure(
        duplicate["flow_id"], user_input={CONF_TODO_ENTITY: "todo.other"}
    )
    assert duplicate["type"] == "abort"
    assert duplicate["reason"] == "already_configured"


async def test_shared_flow_rejects_personal_list(hass):
    """A personal TODO list cannot also be designated as shared."""
    _person_entry(hass)
    result = await _start_shared_flow(hass)
    result = await hass.config_entries.flow.async_configure(
        result["flow_id"], user_input={CONF_TODO_ENTITY: "todo.personal"}
    )
    assert result["type"] == "form"
    assert result["errors"][CONF_TODO_ENTITY] == "todo_in_use"


async def test_person_flow_and_options_reject_shared_list(hass):
    """A shared list cannot be linked during person creation or later editing."""
    _shared_entry(hass)
    person = er.async_get(hass).async_get_or_create(
        "person", "person", "alex-person", suggested_object_id="alex"
    )
    result = await hass.config_entries.flow.async_init(
        DOMAIN, context={"source": SOURCE_USER}
    )
    result = await hass.config_entries.flow.async_configure(
        result["flow_id"], user_input={CONF_TYPE: TYPE_PERSON}
    )
    result = await hass.config_entries.flow.async_configure(
        result["flow_id"],
        user_input={CONF_PERSON_ID: person.entity_id, CONF_TODO_ENTITY: "todo.shared"},
    )
    assert result["type"] == "form"
    assert result["errors"][CONF_TODO_ENTITY] == "shared_todo"

    entry = _person_entry(hass)
    options = await hass.config_entries.options.async_init(entry.entry_id)
    options = await hass.config_entries.options.async_configure(
        options["flow_id"], user_input={"next_step_id": "todo"}
    )
    options = await hass.config_entries.options.async_configure(
        options["flow_id"], user_input={CONF_TODO_ENTITY: "todo.shared"}
    )
    assert options["type"] == "form"
    assert options["errors"][CONF_TODO_ENTITY] == "shared_todo"
    assert entry.data[CONF_TODO_ENTITY] == "todo.personal"


async def test_shared_options_replace_list_but_reject_personal_list(hass):
    """The shared entry can move to another dedicated list."""
    entry = _shared_entry(hass)
    result = await hass.config_entries.options.async_init(entry.entry_id)
    result = await hass.config_entries.options.async_configure(
        result["flow_id"], user_input={CONF_TODO_ENTITY: "todo.replacement"}
    )
    assert result["type"] == "create_entry"
    assert entry.data[CONF_TODO_ENTITY] == "todo.replacement"

    _person_entry(hass)
    result = await hass.config_entries.options.async_init(entry.entry_id)
    result = await hass.config_entries.options.async_configure(
        result["flow_id"], user_input={CONF_TODO_ENTITY: "todo.personal"}
    )
    assert result["type"] == "form"
    assert result["errors"][CONF_TODO_ENTITY] == "todo_in_use"
    assert entry.data[CONF_TODO_ENTITY] == "todo.replacement"


async def test_shared_entry_has_no_platforms_or_personal_todo_listeners(
    hass, monkeypatch
):
    """Shared items never enter personal midnight cleanup or reconciliation."""
    entry = _shared_entry(hass)
    forward = AsyncMock()
    monkeypatch.setattr(
        hass.config_entries, "async_forward_entry_setups", forward
    )

    def fail_time_listener(*args, **kwargs):
        raise AssertionError("Shared entries must not schedule personal TODO cleanup")

    monkeypatch.setattr(integration, "async_track_time_change", fail_time_listener)
    assert await integration.async_setup_entry(hass, entry) is True
    forward.assert_not_called()
    assert await integration.async_unload_entry(hass, entry) is True
