"""Static asset serving and Lovelace registration for the dashboard card.

The compiled card bundle lives in ``frontend/dist`` inside the integration
directory. It is served by the integration at ``/routine_chores/`` (the
modern replacement for the deprecated ``/local`` path), so users don't need
a separate frontend install. The card still needs a one-time Lovelace
"resource" entry pointing at the served URL; this module tries to create
that entry automatically in the storage-managed case and falls back to a
log message with manual instructions (e.g. YAML-managed dashboards).
"""

from __future__ import annotations

import asyncio
import json
import logging
from pathlib import Path
from typing import Any

from homeassistant.components.http import StaticPathConfig
from homeassistant.core import HomeAssistant

from .const import DOMAIN

_LOGGER = logging.getLogger(__name__)

STATIC_URL = "/routine_chores"
CARD_FILE = "routine-chores-card.js"
RESOURCE_PATH = f"{STATIC_URL}/{CARD_FILE}"


def _card_version() -> str:
    """Manifest version, used to cache-bust the resource URL on releases."""
    try:
        manifest = json.loads((Path(__file__).parent / "manifest.json").read_text())
        return str(manifest["version"])
    except (OSError, ValueError, KeyError):
        return "0"


# The version query makes the URL change whenever the integration version
# changes, so browsers can't keep an old module in their ES module map after
# an update (HA is a single-page app and does not reload resources in a live
# tab until the page is refreshed).
RESOURCE_URL = f"{RESOURCE_PATH}?v={_card_version()}"

# The lovelace component may not have created its resource store yet when
# this integration starts, so poll for a while before giving up.
_RESOURCE_WAIT_SECONDS = 60
_RESOURCE_POLL_INTERVAL = 2.0


def _dist_dir() -> Path:
    """Directory holding the compiled card bundle."""
    return Path(__file__).parent / "frontend" / "dist"


async def async_register_static_paths(hass: HomeAssistant) -> None:
    """Serve the compiled card bundle at /routine_chores/."""
    flag = f"{DOMAIN}_static_registered"
    if hass.data.get(flag):
        return

    dist = _dist_dir()
    if not (dist / CARD_FILE).is_file():
        _LOGGER.warning(
            "Routine Chores dashboard card bundle not found at %s — the "
            "dashboard card will not be available (reinstall the "
            "integration or rebuild the bundle with `npm run build`)",
            dist / CARD_FILE,
        )
        return
    if hass.http is None:
        _LOGGER.debug("HTTP is not initialized; skipping static card registration")
        return

    await hass.http.async_register_static_paths(
        [StaticPathConfig(STATIC_URL, str(dist), cache_headers=False)]
    )
    hass.data[flag] = True
    _LOGGER.debug("Serving Routine Chores card from %s", STATIC_URL)


def _async_get_resources(hass: HomeAssistant) -> Any | None:
    """Return the lovelace resource collection, or None when unavailable.

    Supports both shapes hass.data["lovelace"] has had:
    - a dict ``{"resources": store | None}`` (HA 2024.6 – 2025.x),
    - the ``LovelaceData`` dataclass (HA ≥ 2026: ``.resources``).
    """
    lovelace = hass.data.get("lovelace")
    if isinstance(lovelace, dict):
        return lovelace.get("resources")
    return getattr(lovelace, "resources", None)


def _async_is_yaml_mode(lovelace: Any) -> bool:
    """True when lovelace is up but resources are YAML-managed."""
    if isinstance(lovelace, dict):
        # Dict shape: YAML mode means the key exists but holds None.
        return "resources" in lovelace and lovelace["resources"] is None
    return getattr(lovelace, "resource_mode", None) == "yaml"


async def async_register_lovelace_resource(hass: HomeAssistant) -> None:
    """Add the card as a Lovelace resource when resources are storage-based.

    Waits for the lovelace component to finish starting, skips work when the
    resource already exists, and logs manual instructions when automatic
    registration is impossible (YAML mode, or the store never appears).
    """
    waited = 0.0
    while True:
        lovelace = hass.data.get("lovelace")
        resources = _async_get_resources(hass)
        if resources is not None:
            break
        if lovelace is not None and _async_is_yaml_mode(lovelace):
            _LOGGER.info(
                "Lovelace resources are managed in YAML, so the Routine "
                "Chores card could not be registered automatically. Add "
                "this resource manually: type module, url %s", RESOURCE_URL,
            )
            return
        if waited >= _RESOURCE_WAIT_SECONDS:
            _LOGGER.info(
                "The Routine Chores card could not be registered "
                "automatically. Add a manual Lovelace resource: type "
                "module, url %s (Settings → Dashboards → Resources)",
                RESOURCE_URL,
            )
            return
        await asyncio.sleep(_RESOURCE_POLL_INTERVAL)
        waited += _RESOURCE_POLL_INTERVAL

    try:
        if not hasattr(resources, "async_create_item"):
            # ResourceYAMLCollection (HA ≥ 2026 YAML mode): read-only.
            _LOGGER.info(
                "Lovelace resources are managed in YAML, so the Routine "
                "Chores card could not be registered automatically. Add "
                "this resource manually: type module, url %s", RESOURCE_URL,
            )
            return
        if hasattr(resources, "async_load"):
            await resources.async_load()
        items = resources.async_items() or []
        existing = next(
            (
                item
                for item in items
                if str(item.get("url", "")).startswith(RESOURCE_PATH)
            ),
            None,
        )
        if existing is not None:
            if existing.get("url") == RESOURCE_URL:
                return
            # Keep the same resource item but point it at the new versioned
            # URL, so we never end up with two resources loading the bundle
            # (which would break customElements.define).
            await resources.async_update_item(
                existing["id"], {"url": RESOURCE_URL}
            )
            _LOGGER.info("Updated Lovelace resource to %s", RESOURCE_URL)
            return
        await resources.async_create_item({"res_type": "module", "url": RESOURCE_URL})
        _LOGGER.info("Registered Lovelace resource %s", RESOURCE_URL)
    except Exception:  # noqa: BLE001 — storage failure must not break setup
        _LOGGER.exception(
            "Failed to register the Routine Chores Lovelace resource; add "
            "it manually (type module, url %s)", RESOURCE_URL,
        )
