"""Home Assistant services and the daily coin reward."""

from __future__ import annotations

import logging
from datetime import date
from typing import Any

import voluptuous as vol
from homeassistant import config_entries
from homeassistant.const import STATE_ON
from homeassistant.core import HomeAssistant, ServiceCall, callback
from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers import selector
from homeassistant.helpers.event import async_track_time_change
from homeassistant.util import dt as dt_util

from .const import (
    CONF_CHORE_ID,
    CONF_CHORES,
    CONF_DAYS,
    CONF_PERSON_ID,
    CONF_TYPE,
    DAILY_BONUS_COINS,
    DOMAIN,
    SERVICE_ADD_COINS,
    SERVICE_BACKFILL_DAILY_BONUS,
    SERVICE_RESET_MISSED_DAYS,
    SERVICE_SPEND_COINS,
    TYPE_PERSON,
    WEEKDAYS,
)
from .ledger import CoinLedger
from .missed_days import MissedDayStore

_LOGGER = logging.getLogger(__name__)

_PERSON_SELECTOR = selector.EntitySelector(
    selector.EntitySelectorConfig(domain="person")
)


def _positive_integer(value: Any) -> int:
    """Validate a positive whole number without truncating decimal amounts."""
    if isinstance(value, bool):
        raise vol.Invalid("Expected a positive whole number")
    if isinstance(value, int):
        amount = value
    elif (
        isinstance(value, float)
        and value.is_integer()
        or isinstance(value, str)
        and value.isdecimal()
    ):
        amount = int(value)
    else:
        raise vol.Invalid("Expected a positive whole number")
    if amount < 1:
        raise vol.Invalid("Expected a positive whole number")
    return amount


_POSITIVE_INTEGER = _positive_integer
_REASON = vol.All(str, vol.Length(min=1, max=200))


def _person_config_entry(
    hass: HomeAssistant, person_entity_id: str
) -> config_entries.ConfigEntry:
    """Resolve a person entity to its Routine Chores config entry."""
    registry_entry = er.async_get(hass).async_get(person_entity_id)
    if registry_entry is None or registry_entry.domain != "person":
        raise HomeAssistantError(f"{person_entity_id} is not a registered person")

    for entry in hass.config_entries.async_entries(DOMAIN):
        if (
            entry.data.get(CONF_TYPE) == TYPE_PERSON
            and entry.data.get(CONF_PERSON_ID) == registry_entry.unique_id
            and not entry.disabled_by
        ):
            return entry
    raise HomeAssistantError(
        f"No enabled Routine Chores entry is configured for {person_entity_id}"
    )


async def _async_add_coins(
    hass: HomeAssistant,
    ledger: CoinLedger,
    call: ServiceCall,
) -> None:
    """Add coins with an auditable reason."""
    entry = _person_config_entry(hass, call.data["person"])
    try:
        await ledger.async_apply(
            entry.data[CONF_PERSON_ID],
            call.data["amount"],
            call.data["reason"],
            source="service_add",
            person_name=entry.title,
            entry_id=entry.entry_id,
            user_id=call.context.user_id,
        )
    except ValueError as err:
        raise HomeAssistantError(str(err)) from err


async def _async_spend_coins(
    hass: HomeAssistant,
    ledger: CoinLedger,
    call: ServiceCall,
) -> None:
    """Spend coins, rejecting a balance below zero."""
    entry = _person_config_entry(hass, call.data["person"])
    try:
        await ledger.async_apply(
            entry.data[CONF_PERSON_ID],
            -call.data["amount"],
            call.data["reason"],
            source="service_spend",
            person_name=entry.title,
            entry_id=entry.entry_id,
            user_id=call.context.user_id,
        )
    except ValueError as err:
        raise HomeAssistantError(str(err)) from err


async def _async_backfill_daily_bonus(
    hass: HomeAssistant,
    ledger: CoinLedger,
    call: ServiceCall,
) -> None:
    """Backfill a skipped bonus for a past day with scheduled chores."""
    entry = _person_config_entry(hass, call.data["person"])
    date_value = call.data["date"]
    try:
        reward_date = date.fromisoformat(date_value)
    except ValueError as err:
        raise HomeAssistantError("The date must use YYYY-MM-DD format") from err
    if reward_date.isoformat() != date_value:
        raise HomeAssistantError("The date must use YYYY-MM-DD format")

    today = dt_util.now().date()
    if reward_date >= today:
        raise HomeAssistantError("Only a past date can be backfilled")

    day_key = WEEKDAYS[reward_date.weekday()]
    if not any(
        day_key in chore.get(CONF_DAYS, []) for chore in entry.data.get(CONF_CHORES, [])
    ):
        raise HomeAssistantError(
            "A daily bonus cannot be backfilled for a day with no scheduled chores"
        )

    transaction = await ledger.async_backfill_daily_bonus(
        entry.data[CONF_PERSON_ID],
        reward_date,
        person_name=entry.title,
        entry_id=entry.entry_id,
        user_id=call.context.user_id,
    )
    if transaction is None:
        raise HomeAssistantError("The daily bonus for that date was already recorded")


async def _async_reset_missed_days(
    hass: HomeAssistant,
    missed_days: MissedDayStore,
    call: ServiceCall,
) -> None:
    """Reset a person's visible missed-day count."""
    entry = _person_config_entry(hass, call.data["person"])
    await missed_days.async_reset(entry.data[CONF_PERSON_ID])


async def async_finalize_daily_chores(
    hass: HomeAssistant,
    ledger: CoinLedger,
    missed_days: MissedDayStore,
    *,
    finalization_date: date | None = None,
) -> None:
    """Award a completed day or record one missed day for each person.

    This runs at 23:59:59 local time, before the switches reset at midnight.
    It deliberately does not catch up after a restart because completion can no
    longer be determined reliably after the switches reset.
    """
    finalization_date = finalization_date or dt_util.now().date()
    day_key = WEEKDAYS[finalization_date.weekday()]
    registry = er.async_get(hass)

    for entry in hass.config_entries.async_entries(DOMAIN):
        if entry.data.get(CONF_TYPE) != TYPE_PERSON or entry.disabled_by:
            continue

        due_chores = [
            chore
            for chore in entry.data.get(CONF_CHORES, [])
            if day_key in chore.get(CONF_DAYS, [])
        ]
        if not due_chores:
            # The all-done binary sensor is vacuously on on empty days, but
            # those days never earn coins or count as missed.
            continue

        all_done = True
        for chore in due_chores:
            entity_id = registry.async_get_entity_id(
                "switch", DOMAIN, f"{entry.entry_id}:{chore[CONF_CHORE_ID]}"
            )
            state = hass.states.get(entity_id) if entity_id else None
            if (
                state is None
                or state.state != STATE_ON
                or state.attributes.get("last_done_date")
                != finalization_date.isoformat()
            ):
                all_done = False
                break
        if not all_done:
            try:
                await missed_days.async_record(
                    entry.data[CONF_PERSON_ID], finalization_date
                )
            except Exception:
                _LOGGER.exception("Unable to record a missed day for %s", entry.title)
            continue

        try:
            await ledger.async_apply(
                entry.data[CONF_PERSON_ID],
                DAILY_BONUS_COINS,
                "Daily bonus: all scheduled chores completed",
                source="daily_bonus",
                person_name=entry.title,
                entry_id=entry.entry_id,
                idempotency_key=(
                    f"daily_bonus:{entry.data[CONF_PERSON_ID]}:"
                    f"{finalization_date.isoformat()}"
                ),
            )
        except Exception:
            _LOGGER.exception("Unable to award the daily coin bonus to %s", entry.title)


def async_register_coin_services(
    hass: HomeAssistant, ledger: CoinLedger, missed_days: MissedDayStore
) -> None:
    """Register coin actions and missed-day counter actions."""
    if not hass.services.has_service(DOMAIN, SERVICE_ADD_COINS):
        async def handle_add(call: ServiceCall) -> None:
            await _async_add_coins(hass, ledger, call)

        hass.services.async_register(
            DOMAIN,
            SERVICE_ADD_COINS,
            handle_add,
            schema=vol.Schema(
                {
                    vol.Required("person"): _PERSON_SELECTOR,
                    vol.Required("amount"): _POSITIVE_INTEGER,
                    vol.Required("reason"): _REASON,
                }
            ),
        )
    if not hass.services.has_service(DOMAIN, SERVICE_SPEND_COINS):
        async def handle_spend(call: ServiceCall) -> None:
            await _async_spend_coins(hass, ledger, call)

        hass.services.async_register(
            DOMAIN,
            SERVICE_SPEND_COINS,
            handle_spend,
            schema=vol.Schema(
                {
                    vol.Required("person"): _PERSON_SELECTOR,
                    vol.Required("amount"): _POSITIVE_INTEGER,
                    vol.Required("reason"): _REASON,
                }
            ),
        )
    if not hass.services.has_service(DOMAIN, SERVICE_BACKFILL_DAILY_BONUS):
        async def handle_backfill(call: ServiceCall) -> None:
            await _async_backfill_daily_bonus(hass, ledger, call)

        hass.services.async_register(
            DOMAIN,
            SERVICE_BACKFILL_DAILY_BONUS,
            handle_backfill,
            schema=vol.Schema(
                {
                    vol.Required("person"): _PERSON_SELECTOR,
                    vol.Required("date"): str,
                }
            ),
        )
    if not hass.services.has_service(DOMAIN, SERVICE_RESET_MISSED_DAYS):
        async def handle_reset_missed_days(call: ServiceCall) -> None:
            await _async_reset_missed_days(hass, missed_days, call)

        hass.services.async_register(
            DOMAIN,
            SERVICE_RESET_MISSED_DAYS,
            handle_reset_missed_days,
            schema=vol.Schema({vol.Required("person"): _PERSON_SELECTOR}),
        )


def async_track_daily_chores(
    hass: HomeAssistant, ledger: CoinLedger, missed_days: MissedDayStore
):
    """Finalize each chore day at the final second before local midnight."""

    @callback
    def _handle_cutoff(now: Any) -> None:
        finalization_date = dt_util.as_local(now).date()
        hass.async_create_task(
            async_finalize_daily_chores(
                hass,
                ledger,
                missed_days,
                finalization_date=finalization_date,
            )
        )

    return async_track_time_change(
        hass,
        _handle_cutoff,
        hour=23,
        minute=59,
        second=59,
    )
