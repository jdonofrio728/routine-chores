"""Helpers for resolving Home Assistant person entities."""

from __future__ import annotations

from typing import Any

from homeassistant.core import HomeAssistant
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers.device_registry import DeviceInfo

from .const import DOMAIN


def async_get_person_entity_id(hass: HomeAssistant, person_id: str) -> str | None:
    """Resolve a person registry unique_id to its current entity_id."""
    return er.async_get(hass).async_get_entity_id("person", "person", person_id)


def async_get_person_name(hass: HomeAssistant, person_id: str) -> str | None:
    """Resolve a person registry unique_id to a display name."""
    registry = er.async_get(hass)
    entity_id = async_get_person_entity_id(hass, person_id)
    if entity_id and (state := hass.states.get(entity_id)) is not None:
        return state.name
    if entity_id and (entry := registry.async_get(entity_id)) is not None:
        return entry.name or entry.original_name
    return None


def async_get_person_device_info(
    hass: HomeAssistant, person_id: str, entry_id: str
) -> DeviceInfo:
    """Build the device representing a person's chores."""
    name = async_get_person_name(hass, person_id) or "Routine Chores"
    info: dict[str, Any] = {
        "identifiers": {(DOMAIN, entry_id)},
        "name": name,
        "manufacturer": "Routine Chores",
    }
    return DeviceInfo(**info)
