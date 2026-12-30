/**
 * Minimal Home Assistant frontend type definitions and small helpers.
 *
 * These mirror just the slices of the `hass` object the card needs — no
 * dependency on the HA frontend sources themselves.
 */

import type { PersonColorScheme } from "./person-colors";

/** The integration's domain; matches `custom_components/routine_chores`. */
export const DOMAIN = "routine_chores";

/** Weekday keys, Monday-first; matches the backend's `WEEKDAYS` in const.py. */
export const WEEKDAY_KEYS = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"] as const;
export type WeekdayKey = (typeof WEEKDAY_KEYS)[number];

const DAY_LABELS: Record<WeekdayKey, string> = {
  mon: "Mon",
  tue: "Tue",
  wed: "Wed",
  thu: "Thu",
  fri: "Fri",
  sat: "Sat",
  sun: "Sun",
};

/** The current local weekday key, e.g. "mon" (Monday-first). */
export function todayKey(now: Date = new Date()): WeekdayKey {
  return WEEKDAY_KEYS[(now.getDay() + 6) % 7];
}

/** Human-readable schedule text, e.g. "Mon, Wed, Fri" / "Every day" / "Weekends". */
export function formatDays(days: string[]): string {
  const known = days.filter((d): d is WeekdayKey =>
    (WEEKDAY_KEYS as readonly string[]).includes(d)
  );
  if (known.length === 0) return "Not scheduled";
  if (known.length === 7) return "Every day";
  if (known.length === 2 && known.includes("sat") && known.includes("sun")) {
    return "Weekends";
  }
  if (
    known.length === 5 &&
    !known.includes("sat") &&
    !known.includes("sun")
  ) {
    return "Weekdays";
  }
  return known.map((d) => DAY_LABELS[d]).join(", ");
}

/* ------------------------------------------------------------------ */
/* Slices of the hass object                                           */
/* ------------------------------------------------------------------ */

export interface HassEntityState {
  entity_id: string;
  state: string;
  last_updated?: string;
  attributes: Record<string, unknown>;
}

export interface HassDevice {
  id: string;
  /** Display name; one Routine Chores device exists per person. */
  name: string | null;
  name_by_user?: string | null;
  /** [[domain, identifier], ...] — Routine Chores devices carry the domain. */
  identifiers?: string[][];
}

export interface HassEntityRegistryEntry {
  entity_id: string;
  device_id?: string | null;
  unique_id?: string;
  disabled_by?: string | null;
  hidden_by?: string | null;
}

export interface HomeAssistant {
  states: Record<string, HassEntityState>;
  devices: Record<string, HassDevice>;
  entities: Record<string, HassEntityRegistryEntry>;
  callService(
    domain: string,
    service: string,
    serviceData?: Record<string, unknown>,
    target?: Record<string, unknown>,
    notifyOnError?: boolean,
    returnResponse?: boolean
  ): Promise<{ response?: unknown }>;
  callWS<T = unknown>(message: Record<string, unknown>): Promise<T>;
}

export interface CardConfig {
  type: "custom:routine-chores-card";
  /** Optional card header. */
  title?: string;
  /** Display layout; routine matches the grouped tablet dashboard. */
  layout?: "people" | "routine";
  /**
   * Chores not scheduled today: hidden when true, greyed out (default)
   * when false/undefined.
   */
  hide_unscheduled?: boolean;
  /**
   * Optional filter: only show widgets for these people, matched
   * case-insensitively against the person's device name.
   */
  persons?: string[];
  /** Optional accent palette per person display name (people layout only). */
  person_colors?: Record<string, PersonColorScheme>;
}

export interface LedgerCardConfig {
  type: "custom:routine-chores-ledger-card";
  /** Optional card header. */
  title?: string;
  /** Optional filter matched case-insensitively against person device names. */
  persons?: string[];
  /** Optional accent palette per person, matching the Routine Chores card. */
  person_colors?: Record<string, PersonColorScheme>;
  /** Number of transactions loaded per page, from 1 to 100. */
  page_size?: number;
}

export interface SharedCardConfig {
  type: "custom:routine-chores-shared-card";
  /** Optional card header; defaults to "Shared Chores". */
  title?: string;
  /** Optional filter matched case-insensitively against person device names. */
  persons?: string[];
  /** Optional accent palette per person, matching the Routine Chores card. */
  person_colors?: Record<string, PersonColorScheme>;
}

export interface AddSharedCardConfig {
  type: "custom:routine-chores-add-shared-card";
  /** Optional card header; defaults to "Add Shared Chore". */
  title?: string;
}
