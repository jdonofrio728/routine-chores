"""WebSocket API for paginated coin transaction history."""

from __future__ import annotations

import voluptuous as vol
from homeassistant.components import websocket_api
from homeassistant.core import HomeAssistant

from .const import DATA_COIN_LEDGER, DOMAIN


@websocket_api.websocket_command(
    {
        vol.Required("type"): f"{DOMAIN}/coin_transactions",
        vol.Optional("account_id"): str,
        vol.Optional("offset", default=0): vol.All(vol.Coerce(int), vol.Range(min=0)),
        vol.Optional("limit", default=20): vol.All(
            vol.Coerce(int), vol.Range(min=1, max=100)
        ),
    }
)
@websocket_api.async_response
async def websocket_coin_transactions(hass, connection, msg):
    """Return one page of transactions, newest first."""
    ledger = hass.data[DOMAIN][DATA_COIN_LEDGER]
    transactions, total = ledger.transactions(
        account_id=msg.get("account_id"),
        offset=msg["offset"],
        limit=msg["limit"],
    )
    connection.send_result(
        msg["id"],
        {
            "transactions": transactions,
            "total": total,
            "offset": msg["offset"],
            "limit": msg["limit"],
        },
    )


def async_register_websocket_api(hass: HomeAssistant) -> None:
    """Register the history endpoint."""
    websocket_api.async_register_command(hass, websocket_coin_transactions)
