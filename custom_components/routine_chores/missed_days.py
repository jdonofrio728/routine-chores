"""Persistent per-person missed chore day records."""

from __future__ import annotations

import asyncio
import logging
from datetime import date
from typing import Any

from homeassistant.core import HomeAssistant
from homeassistant.helpers import dispatcher
from homeassistant.helpers.storage import Store
from homeassistant.util import dt as dt_util

from .const import DOMAIN

_LOGGER = logging.getLogger(__name__)

STORAGE_VERSION = 1
STORAGE_KEY = f"{DOMAIN}_missed_days"
SIGNAL_MISSED_DAYS_UPDATED = f"{DOMAIN}_missed_days_updated"


def _valid_date(value: Any) -> bool:
    """Return whether a value is a canonical ISO calendar date."""
    if not isinstance(value, str):
        return False
    try:
        return date.fromisoformat(value).isoformat() == value
    except ValueError:
        return False


def _valid_timestamp(value: Any) -> bool:
    """Return whether a value is an aware ISO timestamp understood by HA."""
    if not isinstance(value, str):
        return False
    parsed = dt_util.parse_datetime(value)
    return parsed is not None and parsed.tzinfo is not None


class MissedDayStore:
    """Store one persistent record per person and missed local date."""

    def __init__(self, hass: HomeAssistant) -> None:
        """Initialize the store and in-memory indexes."""
        self.hass = hass
        self._store = Store(hass, STORAGE_VERSION, STORAGE_KEY)
        self._records: list[dict[str, str]] = []
        self._seen: set[tuple[str, str]] = set()
        self._resets: dict[str, str] = {}
        self._lock = asyncio.Lock()

    async def async_load(self) -> None:
        """Load records and reset timestamps, ignoring malformed entries."""
        data = await self._store.async_load()
        raw_records = data.get("records", []) if isinstance(data, dict) else []
        if not isinstance(raw_records, list):
            raw_records = []

        self._records = [
            dict(record)
            for record in raw_records
            if isinstance(record, dict)
            and isinstance(record.get("person_id"), str)
            and _valid_date(record.get("date"))
            and _valid_timestamp(record.get("recorded_at"))
        ]
        self._seen = {
            (record["person_id"], record["date"]) for record in self._records
        }

        raw_resets = data.get("resets", {}) if isinstance(data, dict) else {}
        if not isinstance(raw_resets, dict):
            raw_resets = {}
        self._resets = {
            person_id: reset_at
            for person_id, reset_at in raw_resets.items()
            if isinstance(person_id, str) and _valid_timestamp(reset_at)
        }

        if len(self._records) != len(raw_records) or len(self._resets) != len(
            raw_resets
        ):
            _LOGGER.warning("Ignored malformed Routine Chores missed-day data")

    def count(self, person_id: str) -> int:
        """Return the number of missed days since the person's last reset."""
        reset_at = self._resets.get(person_id)
        if reset_at is None:
            return self.all_time_count(person_id)

        reset_datetime = dt_util.parse_datetime(reset_at)
        return sum(
            1
            for record in self._records
            if record["person_id"] == person_id
            and dt_util.parse_datetime(record["recorded_at"]) > reset_datetime
        )

    def all_time_count(self, person_id: str) -> int:
        """Return the person's number of unique persisted missed dates."""
        return sum(
            record["person_id"] == person_id
            for record in self._records
        )

    def last_missed_date(self, person_id: str) -> str | None:
        """Return the person's latest missed local date, if any."""
        dates = [
            record["date"]
            for record in self._records
            if record["person_id"] == person_id
        ]
        return max(dates) if dates else None

    def reset_timestamp(self, person_id: str) -> str | None:
        """Return the person's latest counter reset timestamp."""
        return self._resets.get(person_id)

    async def async_record(
        self, person_id: str, missed_date: date
    ) -> dict[str, str] | None:
        """Persist a missed date once, rolling back if the write fails."""
        date_value = missed_date.isoformat()
        key = (person_id, date_value)

        async with self._lock:
            if key in self._seen:
                return None

            record = {
                "person_id": person_id,
                "date": date_value,
                "recorded_at": dt_util.utcnow().isoformat(),
            }
            self._records.append(record)
            self._seen.add(key)
            try:
                await self._async_save()
            except Exception:
                self._records.pop()
                self._seen.discard(key)
                raise

        dispatcher.async_dispatcher_send(
            self.hass, SIGNAL_MISSED_DAYS_UPDATED, person_id
        )
        return record

    async def async_reset(self, person_id: str) -> None:
        """Reset the visible count while retaining missed-date history."""
        async with self._lock:
            previous = self._resets.get(person_id)
            self._resets[person_id] = dt_util.utcnow().isoformat()
            try:
                await self._async_save()
            except Exception:
                if previous is None:
                    self._resets.pop(person_id, None)
                else:
                    self._resets[person_id] = previous
                raise

        dispatcher.async_dispatcher_send(
            self.hass, SIGNAL_MISSED_DAYS_UPDATED, person_id
        )

    async def _async_save(self) -> None:
        """Persist records and reset metadata together."""
        await self._store.async_save(
            {"records": self._records, "resets": self._resets}
        )
