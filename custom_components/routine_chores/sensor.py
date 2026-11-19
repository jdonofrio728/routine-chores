"""Coin balance sensor platform."""

from __future__ import annotations

from homeassistant.components.sensor import SensorEntity, SensorStateClass
from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers import dispatcher
from homeassistant.helpers.device_registry import DeviceInfo
from homeassistant.helpers.entity_platform import AddEntitiesCallback

from .const import CONF_PERSON_ID, DATA_COIN_LEDGER, DOMAIN
from .ledger import SIGNAL_COINS_UPDATED, CoinLedger
from .people import async_get_person_device_info


async def async_setup_entry(
    hass: HomeAssistant,
    entry: ConfigEntry,
    async_add_entities: AddEntitiesCallback,
) -> None:
    """Set up the person's coin balance sensor."""
    ledger: CoinLedger = hass.data[DOMAIN][DATA_COIN_LEDGER]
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
            )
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
