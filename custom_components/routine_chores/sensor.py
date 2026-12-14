"""Per-person coin balance and missed chore day sensors."""

from __future__ import annotations

from homeassistant.components.sensor import SensorEntity, SensorStateClass
from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers import dispatcher
from homeassistant.helpers.device_registry import DeviceInfo
from homeassistant.helpers.entity_platform import AddEntitiesCallback

from .const import (
    CONF_PERSON_ID,
    DATA_COIN_LEDGER,
    DATA_MISSED_DAY_STORE,
    DOMAIN,
)
from .ledger import SIGNAL_COINS_UPDATED, CoinLedger
from .missed_days import SIGNAL_MISSED_DAYS_UPDATED, MissedDayStore
from .people import async_get_person_device_info


async def async_setup_entry(
    hass: HomeAssistant,
    entry: ConfigEntry,
    async_add_entities: AddEntitiesCallback,
) -> None:
    """Set up the person's coin balance and missed-day sensors."""
    ledger: CoinLedger = hass.data[DOMAIN][DATA_COIN_LEDGER]
    missed_days: MissedDayStore = hass.data[DOMAIN][DATA_MISSED_DAY_STORE]
    device_info = async_get_person_device_info(
        hass, entry.data[CONF_PERSON_ID], entry.entry_id
    )
    async_add_entities(
        [
            CoinBalanceSensor(
                entry,
                entry.data[CONF_PERSON_ID],
                ledger,
                device_info,
            ),
            MissedDaysSensor(
                entry,
                entry.data[CONF_PERSON_ID],
                missed_days,
                device_info,
            ),
        ]
    )


class CoinBalanceSensor(SensorEntity):
    """Read-only current balance, with the full history in the ledger card."""

    _attr_has_entity_name = True
    _attr_icon = "mdi:circle-multiple"
    _attr_native_unit_of_measurement = "coins"
    _attr_suggested_display_precision = 0
    _attr_state_class = SensorStateClass.MEASUREMENT

    def __init__(
        self,
        entry: ConfigEntry,
        account_id: str,
        ledger: CoinLedger,
        device_info: DeviceInfo,
    ) -> None:
        """Initialize the balance sensor."""
        self._entry = entry
        self._account_id = account_id
        self._ledger = ledger
        self._attr_device_info = device_info
        self._attr_unique_id = f"{entry.entry_id}:coins"
        self._attr_name = "Coins"

    @property
    def native_value(self) -> int:
        """Return the balance calculated from the person's transactions."""
        return self._ledger.balance(self._account_id)

    @property
    def extra_state_attributes(self) -> dict[str, str]:
        """Expose ledger identity and refresh metadata for the history card."""
        attributes = {"person_id": self._account_id}
        if transaction := self._ledger.last_transaction(self._account_id):
            attributes["last_transaction_id"] = transaction["id"]
        return attributes

    async def async_added_to_hass(self) -> None:
        """Subscribe to ledger changes for this person."""
        await super().async_added_to_hass()

        @callback
        def _handle_update(account_id: str) -> None:
            if account_id == self._account_id:
                self.async_write_ha_state()

        self.async_on_remove(
            dispatcher.async_dispatcher_connect(
                self.hass, SIGNAL_COINS_UPDATED, _handle_update
            )
        )


class MissedDaysSensor(SensorEntity):
    """Read-only missed-day counter backed by persistent person/date records."""

    _attr_has_entity_name = True
    _attr_icon = "mdi:calendar-remove"
    _attr_native_unit_of_measurement = "days"
    _attr_suggested_display_precision = 0
    _attr_state_class = SensorStateClass.TOTAL

    def __init__(
        self,
        entry: ConfigEntry,
        person_id: str,
        missed_days: MissedDayStore,
        device_info: DeviceInfo,
    ) -> None:
        """Initialize the missed-day counter."""
        self._entry = entry
        self._person_id = person_id
        self._missed_days = missed_days
        self._attr_device_info = device_info
        self._attr_unique_id = f"{entry.entry_id}:missed_days"
        self._attr_name = "Missed chore days"

    @property
    def native_value(self) -> int:
        """Return the number of missed days since the last reset."""
        return self._missed_days.count(self._person_id)

    @property
    def extra_state_attributes(self) -> dict[str, str | int]:
        """Expose all-time and reset metadata without chore details."""
        attributes: dict[str, str | int] = {
            "person_id": self._person_id,
            "all_time_total": self._missed_days.all_time_count(self._person_id),
        }
        if last_date := self._missed_days.last_missed_date(self._person_id):
            attributes["last_missed_date"] = last_date
        if reset_at := self._missed_days.reset_timestamp(self._person_id):
            attributes["reset_at"] = reset_at
        return attributes

    async def async_added_to_hass(self) -> None:
        """Subscribe to missed-day changes for this person."""
        await super().async_added_to_hass()

        @callback
        def _handle_update(person_id: str) -> None:
            if person_id == self._person_id:
                self.async_write_ha_state()

        self.async_on_remove(
            dispatcher.async_dispatcher_connect(
                self.hass, SIGNAL_MISSED_DAYS_UPDATED, _handle_update
            )
        )
