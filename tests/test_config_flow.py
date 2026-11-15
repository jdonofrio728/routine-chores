"""Tests for person and chore configuration flows."""

from homeassistant.config_entries import SOURCE_USER
from homeassistant.helpers import entity_registry as er
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.routine_chores.const import (
    CONF_CHORES,
    CONF_DAYS,
    CONF_NAME,
    CONF_PERSON_ID,
    CONF_TIME_OF_DAY,
    CONF_TYPE,
    DOMAIN,
    TIME_OF_DAY_EVENING,
    TIME_OF_DAY_MORNING,
    TYPE_PERSON,
)


async def _start_person_flow(hass):
    """Open the config flow's person form and return its flow ID/entity ID."""
    registry_entry = er.async_get(hass).async_get_or_create(
        "person",
        "person",
        "person-registry-id",
        suggested_object_id="alex",
    )
    result = await hass.config_entries.flow.async_init(
        DOMAIN,
        context={"source": SOURCE_USER},
    )
    result = await hass.config_entries.flow.async_configure(
        result["flow_id"], user_input={CONF_TYPE: TYPE_PERSON}
    )
    return result["flow_id"], registry_entry.entity_id


async def _start_add_chore_flow(hass, entry):
    """Open the add-chore form for an existing person entry."""
    result = await hass.config_entries.options.async_init(entry.entry_id)
    return await hass.config_entries.options.async_configure(
        result["flow_id"], user_input={"next_step_id": "add"}
    )


async def test_person_flow_rejects_chore_without_a_day(hass):
    """An optional first chore still requires at least one scheduled day."""
    flow_id, person_entity_id = await _start_person_flow(hass)

    result = await hass.config_entries.flow.async_configure(
        flow_id,
        user_input={CONF_PERSON_ID: person_entity_id, "chore_name": "Dishes"},
    )

    assert result["type"] == "form"
    assert result["errors"][CONF_DAYS] == "at_least_one_day"


async def test_person_flow_accepts_optional_todo_and_first_chore(hass):
    """A valid initial chore and TODO link are stored on the person entry."""
    flow_id, person_entity_id = await _start_person_flow(hass)

    result = await hass.config_entries.flow.async_configure(
        flow_id,
        user_input={
            CONF_PERSON_ID: person_entity_id,
            "todo_entity": "todo.daily",
            "chore_name": "Dishes",
            CONF_DAYS: ["mon", "fri"],
            CONF_TIME_OF_DAY: TIME_OF_DAY_MORNING,
        },
    )

    assert result["type"] == "create_entry"
    assert result["data"]["todo_entity"] == "todo.daily"
    assert result["data"][CONF_CHORES][0][CONF_NAME] == "Dishes"
    assert result["data"][CONF_CHORES][0][CONF_DAYS] == ["mon", "fri"]
    assert result["data"][CONF_CHORES][0][CONF_TIME_OF_DAY] == TIME_OF_DAY_MORNING
    assert result["data"][CONF_CHORES][0]["id"]


async def test_add_flow_rejects_duplicate_in_group_but_allows_other_group(hass):
    """Names are unique case-insensitively within a group, not across groups."""
    entry = MockConfigEntry(
        domain=DOMAIN,
        data={
            CONF_TYPE: TYPE_PERSON,
            "person_id": "person-registry-id",
            CONF_CHORES: [
                {
                    "id": "existing-id",
                    CONF_NAME: "Dishes",
                    CONF_DAYS: ["mon"],
                    CONF_TIME_OF_DAY: TIME_OF_DAY_EVENING,
                }
            ],
        },
    )
    entry.add_to_hass(hass)
    result = await _start_add_chore_flow(hass, entry)
    flow_id = result["flow_id"]

    result = await hass.config_entries.options.async_configure(
        flow_id,
        user_input={
            CONF_NAME: " dishes ",
            CONF_DAYS: ["tue"],
            CONF_TIME_OF_DAY: TIME_OF_DAY_EVENING,
        },
    )

    assert result["type"] == "form"
    assert result["errors"][CONF_NAME] == "duplicate_name"

    result = await hass.config_entries.options.async_configure(
        flow_id,
        user_input={
            CONF_NAME: "Dishes",
            CONF_DAYS: ["tue"],
            CONF_TIME_OF_DAY: TIME_OF_DAY_MORNING,
        },
    )

    assert result["type"] == "create_entry"
    chores = entry.data[CONF_CHORES]
    assert len(chores) == 2
    assert chores[0]["id"] == "existing-id"
    assert chores[1][CONF_NAME] == "Dishes"
    assert chores[1][CONF_TIME_OF_DAY] == TIME_OF_DAY_MORNING
    assert chores[1]["id"] != chores[0]["id"]
