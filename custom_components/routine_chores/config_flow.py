"""Config flow for Routine Chores.

Three entry types:
- A person entry: one HA person entity plus that person's list of chores,
  each with its own weekday schedule and time-of-day group. The chore list is
  managed via the options flow (Configure on the entry). An optional first
  chore can be added inline.
- A singleton shared-chores entry linking a dedicated HA TODO list.
- A single global "all chores done" sensor entry covering every person.
"""

from __future__ import annotations

import logging
import uuid
from typing import Any

import voluptuous as vol
from homeassistant import config_entries
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers import selector

from .const import (
    CONF_CHORE_ID,
    CONF_CHORE_NAME,
    CONF_CHORES,
    CONF_CHORES_TO_REMOVE,
    CONF_DAYS,
    CONF_NAME,
    CONF_PERSON_ID,
    CONF_TIME_OF_DAY,
    CONF_TODO_ENTITY,
    CONF_TYPE,
    DOMAIN,
    TIME_OF_DAY_ALL_DAY,
    TIME_OF_DAY_EVENING,
    TIME_OF_DAY_MORNING,
    TYPE_PERSON,
    TYPE_SENSOR,
    TYPE_SHARED,
    WEEKDAYS,
)
from .people import async_get_person_name

_LOGGER = logging.getLogger(__name__)

DAY_OPTIONS = [
    selector.SelectOptionDict(value=day, label=day.capitalize())
    for day in WEEKDAYS
]

TYPE_OPTIONS = [
    selector.SelectOptionDict(value=TYPE_PERSON, label="Person"),
    selector.SelectOptionDict(value=TYPE_SHARED, label="Shared chores"),
    selector.SelectOptionDict(value=TYPE_SENSOR, label="'All chores done' sensor"),
]

TYPE_SELECTOR = selector.SelectSelector(
    selector.SelectSelectorConfig(
        options=TYPE_OPTIONS,
        mode=selector.SelectSelectorMode.DROPDOWN,
    )
)

DAYS_SELECTOR = selector.SelectSelector(
    selector.SelectSelectorConfig(
        options=DAY_OPTIONS,
        multiple=True,
        mode=selector.SelectSelectorMode.LIST,
    )
)

TIME_OF_DAY_OPTIONS = [
    selector.SelectOptionDict(value=TIME_OF_DAY_MORNING, label="Morning"),
    selector.SelectOptionDict(value=TIME_OF_DAY_EVENING, label="Evening"),
    selector.SelectOptionDict(value=TIME_OF_DAY_ALL_DAY, label="All Day"),
]

TIME_OF_DAY_LABELS = {
    TIME_OF_DAY_MORNING: "Morning",
    TIME_OF_DAY_EVENING: "Evening",
    TIME_OF_DAY_ALL_DAY: "All Day",
}

TIME_OF_DAY_SELECTOR = selector.SelectSelector(
    selector.SelectSelectorConfig(
        options=TIME_OF_DAY_OPTIONS,
        mode=selector.SelectSelectorMode.DROPDOWN,
    )
)

PERSON_SELECTOR = selector.EntitySelector(
    selector.EntitySelectorConfig(domain="person")
)

NAME_SCHEMA = vol.Schema(
    {
        vol.Required(CONF_NAME): str,
        vol.Required(CONF_DAYS): DAYS_SELECTOR,
        vol.Required(CONF_TIME_OF_DAY, default=TIME_OF_DAY_ALL_DAY): TIME_OF_DAY_SELECTOR,
    }
)

PERSON_SCHEMA = vol.Schema(
    {
        vol.Required(CONF_PERSON_ID): PERSON_SELECTOR,
        vol.Optional(CONF_TODO_ENTITY): selector.EntitySelector(
            selector.EntitySelectorConfig(domain="todo")
        ),
        vol.Optional(CONF_CHORE_NAME): str,
        vol.Optional(CONF_DAYS): DAYS_SELECTOR,
        vol.Optional(
            CONF_TIME_OF_DAY, default=TIME_OF_DAY_ALL_DAY
        ): TIME_OF_DAY_SELECTOR,
    }
)

SENSOR_SCHEMA = vol.Schema(
    {
        vol.Required(CONF_NAME, default="All chores done"): str,
    }
)

MENU = ["todo", "add", "remove", "edit_select"]


def _new_chore(
    name: str,
    days: list[str],
    time_of_day: str = TIME_OF_DAY_ALL_DAY,
) -> dict[str, Any]:
    """Create a chore dict with a stable random id."""
    return {
        CONF_CHORE_ID: uuid.uuid4().hex[:10],
        CONF_NAME: name,
        CONF_DAYS: days,
        CONF_TIME_OF_DAY: time_of_day,
    }


def _person_entry_data(
    entry_data: dict[str, Any], chores: list[dict[str, Any]]
) -> dict[str, Any]:
    """Return full person-entry data with a new chore list."""
    data = {
        CONF_TYPE: TYPE_PERSON,
        CONF_PERSON_ID: entry_data[CONF_PERSON_ID],
        CONF_CHORES: chores,
    }
    if todo_entity := entry_data.get(CONF_TODO_ENTITY):
        data[CONF_TODO_ENTITY] = todo_entity
    return data


def _same_name_and_time_of_day(
    chore: dict[str, Any], name: str, time_of_day: str
) -> bool:
    """Return whether a chore already uses this name in this time group."""
    return (
        chore[CONF_NAME].strip().casefold() == name.strip().casefold()
        and chore.get(CONF_TIME_OF_DAY, TIME_OF_DAY_ALL_DAY) == time_of_day
    )


def _chore_label(chore: dict[str, Any]) -> str:
    """Label a chore with its time group to distinguish repeated names."""
    time_of_day = chore.get(CONF_TIME_OF_DAY, TIME_OF_DAY_ALL_DAY)
    time_label = TIME_OF_DAY_LABELS.get(time_of_day, str(time_of_day).title())
    return f"{chore[CONF_NAME]} — {time_label}"


def _resolve_person_id(hass: HomeAssistant, person_entity_id: str) -> str | None:
    """Return the person registry unique_id for a person entity id."""
    registry = er.async_get(hass)
    entry = registry.async_get(person_entity_id)
    if entry is not None and entry.domain == "person":
        return entry.unique_id
    return None


def _is_shared_todo(hass: HomeAssistant, todo_entity: str) -> bool:
    """Return whether a TODO entity is reserved for shared chores."""
    return any(
        entry.data.get(CONF_TYPE) == TYPE_SHARED
        and entry.data.get(CONF_TODO_ENTITY) == todo_entity
        for entry in hass.config_entries.async_entries(DOMAIN)
    )


def _todo_linked_to_person(hass: HomeAssistant, todo_entity: str) -> bool:
    """Return whether a TODO entity already belongs to a person entry."""
    return any(
        entry.data.get(CONF_TYPE) == TYPE_PERSON
        and entry.data.get(CONF_TODO_ENTITY) == todo_entity
        for entry in hass.config_entries.async_entries(DOMAIN)
    )


def _chore_schema_with_defaults(data: dict[str, Any]) -> vol.Schema:
    """Schema pre-filled with the current values."""
    return vol.Schema(
        {
            vol.Required(CONF_NAME, default=data.get(CONF_NAME, "")): str,
            vol.Required(CONF_DAYS, default=data.get(CONF_DAYS, [])): DAYS_SELECTOR,
            vol.Required(
                CONF_TIME_OF_DAY,
                default=data.get(CONF_TIME_OF_DAY, TIME_OF_DAY_ALL_DAY),
            ): TIME_OF_DAY_SELECTOR,
        }
    )


class RoutineChoresConfigFlow(config_entries.ConfigFlow, domain=DOMAIN):
    """Handle the Routine Chores config flow."""

    VERSION = 2

    def __init__(self) -> None:
        """Initialize the flow."""
        self._entry_type: str = TYPE_PERSON

    async def async_step_user(
        self, user_input: dict[str, Any] | None = None
    ) -> config_entries.ConfigFlowResult:
        """Ask the user what to add."""
        if user_input is not None:
            self._entry_type = user_input[CONF_TYPE]
            if self._entry_type == TYPE_PERSON:
                return await self.async_step_person()
            if self._entry_type == TYPE_SHARED:
                return await self.async_step_shared()
            return await self.async_step_sensor()

        return self.async_show_form(
            step_id="user",
            data_schema=vol.Schema(
                {vol.Required(CONF_TYPE, default=TYPE_PERSON): TYPE_SELECTOR}
            ),
        )

    async def async_step_person(
        self, user_input: dict[str, Any] | None = None
    ) -> config_entries.ConfigFlowResult:
        """Create a person config entry with an optional first chore."""
        errors: dict[str, str] = {}

        if user_input is not None:
            person_entity_id = user_input[CONF_PERSON_ID]
            person_id = _resolve_person_id(self.hass, person_entity_id)
            chore_name = (user_input.get(CONF_CHORE_NAME) or "").strip()
            days = user_input.get(CONF_DAYS) or []
            time_of_day = user_input.get(CONF_TIME_OF_DAY, TIME_OF_DAY_ALL_DAY)

            if person_id is None:
                errors[CONF_PERSON_ID] = "invalid_person"
            elif chore_name and not days:
                errors[CONF_DAYS] = "at_least_one_day"
            elif days and not chore_name:
                errors[CONF_CHORE_NAME] = "name_required"
            elif user_input.get(CONF_TODO_ENTITY) and _is_shared_todo(
                self.hass, user_input[CONF_TODO_ENTITY]
            ):
                errors[CONF_TODO_ENTITY] = "shared_todo"
            else:
                await self.async_set_unique_id(person_id)
                self._abort_if_unique_id_configured()

                chores = (
                    [_new_chore(chore_name, days, time_of_day)]
                    if chore_name and days
                    else []
                )
                title = (
                    async_get_person_name(self.hass, person_id) or person_entity_id
                )
                return self.async_create_entry(
                    title=title,
                    data={
                        CONF_TYPE: TYPE_PERSON,
                        CONF_PERSON_ID: person_id,
                        CONF_CHORES: chores,
                        **(
                            {CONF_TODO_ENTITY: user_input[CONF_TODO_ENTITY]}
                            if user_input.get(CONF_TODO_ENTITY)
                            else {}
                        ),
                    },
                )

        return self.async_show_form(
            step_id="person", data_schema=PERSON_SCHEMA, errors=errors
        )

    async def async_step_shared(
        self, user_input: dict[str, Any] | None = None
    ) -> config_entries.ConfigFlowResult:
        """Create the singleton shared-chores TODO list entry."""
        errors: dict[str, str] = {}
        if user_input is not None:
            todo_entity = user_input[CONF_TODO_ENTITY]
            if _todo_linked_to_person(self.hass, todo_entity):
                errors[CONF_TODO_ENTITY] = "todo_in_use"
            else:
                await self.async_set_unique_id(TYPE_SHARED)
                self._abort_if_unique_id_configured()
                return self.async_create_entry(
                    title="Shared Chores",
                    data={
                        CONF_TYPE: TYPE_SHARED,
                        CONF_TODO_ENTITY: todo_entity,
                    },
                )

        return self.async_show_form(
            step_id="shared",
            data_schema=vol.Schema(
                {
                    vol.Required(CONF_TODO_ENTITY): selector.EntitySelector(
                        selector.EntitySelectorConfig(domain="todo")
                    )
                }
            ),
            errors=errors,
        )

    async def async_step_sensor(
        self, user_input: dict[str, Any] | None = None
    ) -> config_entries.ConfigFlowResult:
        """Create the global all-done sensor config entry."""
        errors: dict[str, str] = {}

        if user_input is not None:
            name = user_input[CONF_NAME].strip()

            if not name:
                errors[CONF_NAME] = "name_required"
            else:
                await self.async_set_unique_id(TYPE_SENSOR)
                self._abort_if_unique_id_configured()

                return self.async_create_entry(
                    title=name,
                    data={
                        CONF_TYPE: TYPE_SENSOR,
                        CONF_NAME: name,
                    },
                )

        return self.async_show_form(
            step_id="sensor", data_schema=SENSOR_SCHEMA, errors=errors
        )

    @staticmethod
    @callback
    def async_get_options_flow(
        config_entry: config_entries.ConfigEntry,
    ) -> RoutineChoresOptionsFlow:
        """Get the options flow for this handler."""
        return RoutineChoresOptionsFlow()


class RoutineChoresOptionsFlow(config_entries.OptionsFlow):
    """Manage a person's chore list (or rename the global sensor)."""

    @property
    def _chores(self) -> list[dict[str, Any]]:
        """The current chore list."""
        return list(self.config_entry.data.get(CONF_CHORES, []))

    def _save_data(
        self, data: dict[str, Any]
    ) -> config_entries.ConfigFlowResult:
        """Save new data directly to the entry and finish the options flow."""
        self.hass.config_entries.async_update_entry(self.config_entry, data=data)
        return self.async_create_entry(title=None, data={})

    @callback
    def _menu(self) -> config_entries.ConfigFlowResult:
        """Show the chore management menu."""
        return self.async_show_menu(step_id="init", menu_options=MENU)

    async def async_step_shared(
        self, user_input: dict[str, Any] | None = None
    ) -> config_entries.ConfigFlowResult:
        """Replace the dedicated shared-chores TODO list."""
        errors: dict[str, str] = {}
        if user_input is not None:
            todo_entity = user_input[CONF_TODO_ENTITY]
            if _todo_linked_to_person(self.hass, todo_entity):
                errors[CONF_TODO_ENTITY] = "todo_in_use"
            else:
                return self._save_data(
                    {CONF_TYPE: TYPE_SHARED, CONF_TODO_ENTITY: todo_entity}
                )
        return self.async_show_form(
            step_id="shared",
            data_schema=vol.Schema(
                {
                    vol.Required(
                        CONF_TODO_ENTITY,
                        default=self.config_entry.data[CONF_TODO_ENTITY],
                    ): selector.EntitySelector(
                        selector.EntitySelectorConfig(domain="todo")
                    )
                }
            ),
            errors=errors,
        )

    async def async_step_todo(
        self, user_input: dict[str, Any] | None = None
    ) -> config_entries.ConfigFlowResult:
        """Link or unlink this person's Home Assistant to-do list."""
        errors: dict[str, str] = {}
        if user_input is not None:
            data = dict(self.config_entry.data)
            todo_entity = user_input.get(CONF_TODO_ENTITY)
            if todo_entity and _is_shared_todo(self.hass, todo_entity):
                errors[CONF_TODO_ENTITY] = "shared_todo"
            else:
                if todo_entity:
                    data[CONF_TODO_ENTITY] = todo_entity
                else:
                    data.pop(CONF_TODO_ENTITY, None)
                return self._save_data(data)

        schema = vol.Schema(
            {
                vol.Optional(
                    CONF_TODO_ENTITY,
                    default=self.config_entry.data.get(CONF_TODO_ENTITY),
                ): selector.EntitySelector(
                    selector.EntitySelectorConfig(domain="todo")
                )
            }
        )
        return self.async_show_form(step_id="todo", data_schema=schema, errors=errors)

    def _chore_options(self) -> list[selector.SelectOptionDict]:
        """Dropdown options keyed by chore id, with distinct display labels."""
        return [
            selector.SelectOptionDict(
                value=chore[CONF_CHORE_ID], label=_chore_label(chore)
            )
            for chore in self._chores
        ]

    def _chore_id_options(self) -> list[selector.SelectOptionDict]:
        """Multi-select options keyed by stable chore ids."""
        return [
            selector.SelectOptionDict(
                value=chore[CONF_CHORE_ID], label=_chore_label(chore)
            )
            for chore in self._chores
        ]

    async def async_step_init(
        self, user_input: dict[str, Any] | None = None
    ) -> config_entries.ConfigFlowResult:
        """Manage the options."""
        entry = self.config_entry

        if entry.data[CONF_TYPE] == TYPE_SHARED:
            return await self.async_step_shared(user_input)

        if entry.data[CONF_TYPE] == TYPE_SENSOR:
            # The global sensor only supports a rename.
            if user_input is not None:
                name = user_input[CONF_NAME].strip()
                if name:
                    return self._save_data(
                        {CONF_TYPE: TYPE_SENSOR, CONF_NAME: name}
                    )
            return self.async_show_form(
                step_id="sensor",
                data_schema=vol.Schema(
                    {
                        vol.Required(
                            CONF_NAME,
                            default=entry.data.get(CONF_NAME, "All chores done"),
                        ): str,
                    }
                ),
            )

        return self._menu()

    async def async_step_add(
        self, user_input: dict[str, Any] | None = None
    ) -> config_entries.ConfigFlowResult:
        """Add a chore to this person."""
        errors: dict[str, str] = {}

        if user_input is not None:
            name = user_input[CONF_NAME].strip()
            days = user_input[CONF_DAYS]
            time_of_day = user_input[CONF_TIME_OF_DAY]

            if not name:
                errors[CONF_NAME] = "name_required"
            elif not days:
                errors[CONF_DAYS] = "at_least_one_day"
            elif any(
                _same_name_and_time_of_day(c, name, time_of_day)
                for c in self._chores
            ):
                errors[CONF_NAME] = "duplicate_name"
            else:
                return self._save_data(
                    _person_entry_data(
                        self.config_entry.data,
                        self._chores + [_new_chore(name, days, time_of_day)],
                    )
                )

        return self.async_show_form(
            step_id="add", data_schema=NAME_SCHEMA, errors=errors
        )

    async def async_step_remove(
        self, user_input: dict[str, Any] | None = None
    ) -> config_entries.ConfigFlowResult:
        """Remove one or more chores from this person."""
        chores = self._chores
        errors: dict[str, str] = {}

        if user_input is not None:
            selected = user_input.get(CONF_CHORES_TO_REMOVE, [])
            # HA selectors normally return a list for multi-select fields, but
            # tolerate a scalar as well. Also accept an old name value from a
            # flow opened before options were keyed by stable chore ids, but
            # only when that name identifies exactly one chore.
            selected_values = (
                {selected}
                if isinstance(selected, str)
                else {str(value) for value in (selected or [])}
            )
            selected_ids = {
                chore[CONF_CHORE_ID]
                for chore in chores
                if chore[CONF_CHORE_ID] in selected_values
            }
            for value in selected_values - selected_ids:
                matching = [chore for chore in chores if chore[CONF_NAME] == value]
                if len(matching) == 1:
                    selected_ids.add(matching[0][CONF_CHORE_ID])
            removed = [
                chore
                for chore in chores
                if chore[CONF_CHORE_ID] in selected_ids
            ]
            if not removed:
                errors[CONF_CHORES_TO_REMOVE] = "select_at_least_one"
            else:
                removed_ids = {chore[CONF_CHORE_ID] for chore in removed}
                entity_registry = er.async_get(self.hass)
                for chore in removed:
                    entity_id = entity_registry.async_get_entity_id(
                        "switch",
                        DOMAIN,
                        f"{self.config_entry.entry_id}:{chore[CONF_CHORE_ID]}",
                    )
                    if entity_id is not None:
                        # Removing the registry entry also removes any stale
                        # switch left behind after the config entry reload.
                        entity_registry.async_remove(entity_id)

                return self._save_data(
                    _person_entry_data(
                        self.config_entry.data,
                        [
                            chore
                            for chore in chores
                            if chore[CONF_CHORE_ID] not in removed_ids
                        ],
                    )
                )

        schema = vol.Schema(
            {
                vol.Required(CONF_CHORES_TO_REMOVE): selector.SelectSelector(
                    selector.SelectSelectorConfig(
                        options=self._chore_id_options(),
                        multiple=True,
                        mode=selector.SelectSelectorMode.LIST,
                    )
                )
            }
        )
        return self.async_show_form(
            step_id="remove", data_schema=schema, errors=errors
        )

    async def async_step_edit_select(
        self, user_input: dict[str, Any] | None = None
    ) -> config_entries.ConfigFlowResult:
        """Pick a chore to edit."""
        if user_input is not None:
            self._edit_chore_id: str = user_input[CONF_CHORE_ID]
            return await self.async_step_edit()

        schema = vol.Schema(
            {
                vol.Required(CONF_CHORE_ID): selector.SelectSelector(
                    selector.SelectSelectorConfig(
                        options=self._chore_options(),
                        mode=selector.SelectSelectorMode.DROPDOWN,
                    )
                )
            }
        )
        return self.async_show_form(step_id="edit_select", data_schema=schema)

    async def async_step_edit(
        self, user_input: dict[str, Any] | None = None
    ) -> config_entries.ConfigFlowResult:
        """Rename a chore and/or change its schedule."""
        target = next(
            (
                chore
                for chore in self._chores
                if chore[CONF_CHORE_ID] == self._edit_chore_id
            ),
            None,
        )
        if target is None:
            # Chore was removed while editing; back to the menu.
            return self._menu()

        errors: dict[str, str] = {}

        if user_input is not None:
            name = user_input[CONF_NAME].strip()
            days = user_input[CONF_DAYS]
            time_of_day = user_input[CONF_TIME_OF_DAY]

            if not name:
                errors[CONF_NAME] = "name_required"
            elif not days:
                errors[CONF_DAYS] = "at_least_one_day"
            elif any(
                chore is not target
                and _same_name_and_time_of_day(chore, name, time_of_day)
                for chore in self._chores
            ):
                errors[CONF_NAME] = "duplicate_name"
            else:
                updated = [
                    {
                        **chore,
                        CONF_NAME: name,
                        CONF_DAYS: days,
                        CONF_TIME_OF_DAY: time_of_day,
                    }
                    if chore is target
                    else chore
                    for chore in self._chores
                ]
                return self._save_data(
                    _person_entry_data(self.config_entry.data, updated)
                )

        return self.async_show_form(
            step_id="edit",
            data_schema=_chore_schema_with_defaults(target),
            errors=errors,
        )
