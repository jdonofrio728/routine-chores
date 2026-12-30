/**
 * Turns the hass object into the card's view model.
 *
 * Grouping rule: the backend creates one device per person (identified via
 * the `routine_chores` domain, see people.py) and puts that person's chore
 * switches and their "all chores done" binary sensor on it. So the card
 * finds those devices, then every non-hidden switch entity on each device.
 *
 * "Scheduled today" is computed here from the `scheduled_days` attribute
 * rather than read from `scheduled_today`, because the backend only rewrites
 * that attribute when the switch state changes — a chore left untouched
 * would carry yesterday's value past midnight. Computing locally means the
 * card is always correct for the current day.
 */

import { DOMAIN, formatDays, todayKey, type HomeAssistant, type WeekdayKey } from "./ha";

export const TIME_OF_DAY_KEYS = ["morning", "evening", "all_day"] as const;
export type TimeOfDayKey = (typeof TIME_OF_DAY_KEYS)[number];

export interface ChoreView {
  entityId: string;
  /** Friendly name, e.g. "Dishes". */
  name: string;
  days: string[];
  timeOfDay: TimeOfDayKey;
  /** Computed from `days` against the current local day. */
  scheduledToday: boolean;
  /** Switch is on (done today). */
  done: boolean;
  /** ISO date the chore was last done, if known. */
  lastDone: string | null;
}

export interface PersonView {
  deviceId: string;
  /** Routine Chores config-entry ID carried in the device identifier. */
  entryId: string;
  /** Stable coin sensor entity, when available. */
  coinEntityId?: string;
  /** Person-registry ID used as the durable ledger account key. */
  coinAccountId?: string;
  coinBalance?: number;
  /** Current Home Assistant person entity for the stable account ID. */
  personEntityId?: string;
  /** Person's display name (device name). */
  name: string;
  /** Person entity image, if a same-name HA person entity is available. */
  avatarUrl?: string;
  /** Linked Home Assistant TODO list, when configured for this person. */
  todoEntity?: string;
  /** Every visible chore for the person, in registry order. */
  chores: ChoreView[];
  /** Only the chores scheduled today. */
  todaysChores: ChoreView[];
  /** Count of done among today's chores. */
  doneCount: number;
}

/** Extract the view model for one chore switch entity, or null if unreadable. */
export function choreView(
  hass: HomeAssistant,
  entityId: string
): ChoreView | null {
  const stateObj = hass.states[entityId];
  if (!stateObj) return null;
  const attrs = stateObj.attributes as {
    friendly_name?: string;
    chore_name?: unknown;
    scheduled_days?: unknown;
    last_done_date?: unknown;
    time_of_day?: unknown;
  };
  const days = Array.isArray(attrs.scheduled_days)
    ? attrs.scheduled_days.filter((d): d is string => typeof d === "string")
    : [];
  const timeOfDay = TIME_OF_DAY_KEYS.includes(attrs.time_of_day as TimeOfDayKey)
    ? (attrs.time_of_day as TimeOfDayKey)
    : "all_day";
  const configuredName = typeof attrs.chore_name === "string" ? attrs.chore_name : null;
  const friendlyName = attrs.friendly_name ?? entityId;
  return {
    entityId,
    // The configured name is authoritative; Home Assistant may decorate the
    // entity's friendly name with its device/person name.
    name: configuredName ?? friendlyName,
    days,
    timeOfDay,
    scheduledToday: days.includes(todayKey()),
    done: stateObj.state === "on",
    lastDone: typeof attrs.last_done_date === "string" ? attrs.last_done_date : null,
  };
}

/** Tooltip text for a chore: schedule plus last-done info. */
export function choreTooltip(chore: ChoreView): string {
  const lines: string[] = [];
  if (!chore.scheduledToday) {
    lines.push("Not scheduled today");
  }
  lines.push(`Scheduled: ${formatDays(chore.days)}`);
  if (chore.done) {
    lines.push("Done today ✓");
  } else if (chore.lastDone) {
    lines.push(`Last done: ${chore.lastDone}`);
  } else {
    lines.push("Not done yet");
  }
  return lines.join("\n");
}

/** True when the device belongs to this integration (one per person). */
function isRoutineChoresDevice(identifiers: unknown): boolean {
  if (!Array.isArray(identifiers)) return false;
  return identifiers.some(
    (pair) => Array.isArray(pair) && pair[0] === DOMAIN
  );
}

/** Resolve the current person entity without relying on a renameable entity ID. */
function personEntity(
  hass: HomeAssistant,
  accountId: string | undefined
): string | undefined {
  if (!accountId) return undefined;
  const registered = Object.entries(hass.entities ?? {}).find(
    ([entityId, entity]) =>
      entityId.startsWith("person.") && entity.unique_id === accountId
  )?.[0];
  if (registered) return registered;

  // Older or partially restored registries may not expose the entry yet.
  return Object.values(hass.states).find(
    (state) =>
      state.entity_id.startsWith("person.") && state.attributes.id === accountId
  )?.entity_id;
}

/** Resolve a person's image when the person and device display names match. */
function personAvatar(hass: HomeAssistant, name: string): string | undefined {
  const wanted = name.trim().toLocaleLowerCase();
  const person = Object.values(hass.states).find((state) => {
    if (!state.entity_id.startsWith("person.")) return false;
    const friendlyName = state.attributes.friendly_name;
    return typeof friendlyName === "string"
      && friendlyName.trim().toLocaleLowerCase() === wanted;
  });
  const picture = person?.attributes.entity_picture;
  return typeof picture === "string" ? picture : undefined;
}

/**
 * Collect one widget per Routine Chores person device, optionally filtered
 * to specific person names (case-insensitive, order from the config wins).
 */
export function collectPeople(
  hass: HomeAssistant,
  personFilter?: string[]
): PersonView[] {
  const devices = Object.values(hass.devices ?? {}).filter((device) =>
    isRoutineChoresDevice(device.identifiers)
  );

  // Registry switch entities grouped by device.
  const byDevice = new Map<string, string[]>();
  for (const [entityId, entry] of Object.entries(hass.entities ?? {})) {
    if (!entityId.startsWith("switch.") || !entry.device_id) continue;
    if (entry.disabled_by || entry.hidden_by) continue;
    const list = byDevice.get(entry.device_id) ?? [];
    list.push(entityId);
    byDevice.set(entry.device_id, list);
  }

  let people: PersonView[] = devices.map((device) => {
    const name = device.name_by_user || device.name || "Unknown person";
    const entryId =
      device.identifiers?.find(
        (identifier) => identifier[0] === DOMAIN
      )?.[1] ?? device.id;
    const chores: ChoreView[] = [];
    for (const entityId of byDevice.get(device.id) ?? []) {
      const view = choreView(hass, entityId);
      if (view) chores.push(view);
    }
    const todaysChores = chores.filter((c) => c.scheduledToday);
    const personMetadata = Object.entries(hass.entities ?? {}).reduce<{
      todoEntity?: string;
      personEntityId?: string;
      personAccountId?: string;
    }>((metadata, [entityId, entity]) => {
      if (!entityId.startsWith("binary_sensor.") || entity.device_id !== device.id) {
        return metadata;
      }
      const attributes = hass.states[entityId]?.attributes;
      const linkedTodo = attributes?.todo_entity;
      const linkedPerson = attributes?.person_entity;
      const personAccountId = attributes?.person_id;
      return {
        todoEntity:
          metadata.todoEntity ??
          (typeof linkedTodo === "string" && linkedTodo.startsWith("todo.")
            ? linkedTodo
            : undefined),
        personEntityId:
          metadata.personEntityId ??
          (typeof linkedPerson === "string" && linkedPerson.startsWith("person.")
            ? linkedPerson
            : undefined),
        personAccountId:
          metadata.personAccountId ??
          (typeof personAccountId === "string" ? personAccountId : undefined),
      };
    }, {});
    const todoEntity = personMetadata.todoEntity;
    const coinEntityId = Object.entries(hass.entities ?? {}).find(
      ([, entity]) =>
        entity.device_id === device.id &&
        entity.unique_id === `${entryId}:coins`
    )?.[0];
    const coinState = coinEntityId ? hass.states[coinEntityId] : undefined;
    const coinAccountId =
      personMetadata.personAccountId ??
      (typeof coinState?.attributes.person_id === "string"
        ? coinState.attributes.person_id
        : undefined);
    const coinValue = coinState
      ? Number(coinState.state)
      : Number.NaN;
    return {
      deviceId: device.id,
      entryId,
      coinEntityId,
      coinAccountId,
      coinBalance: Number.isFinite(coinValue) ? coinValue : undefined,
      personEntityId:
        personMetadata.personEntityId ?? personEntity(hass, coinAccountId),
      name,
      avatarUrl: personAvatar(hass, name),
      todoEntity,
      chores,
      todaysChores,
      doneCount: todaysChores.filter((c) => c.done).length,
    };
  });

  if (personFilter && personFilter.length > 0) {
    const wanted = personFilter.map((p) => p.trim().toLowerCase());
    people = people.filter((p) => wanted.includes(p.name.toLowerCase()));
  }

  return people;
}
