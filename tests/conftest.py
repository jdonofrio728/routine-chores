"""Pytest configuration for Home Assistant integration tests."""

import sys
from pathlib import Path

import pytest

# The project keeps its custom integration under custom_components/ without a
# root package initializer; explicitly include the repository root for imports.
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

pytest_plugins = "pytest_homeassistant_custom_component"


@pytest.fixture(autouse=True)
def enable_custom_integrations_fixture(enable_custom_integrations):
    """Allow Home Assistant to load this repository's custom integration."""
    yield
