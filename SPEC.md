# Routine Chores — Specification

**Version:** 0.6.1
**Domain:** `routine_chores`
**Target:** Home Assistant 2026.11 (see [HA version notes](#ha-version-notes))

Routine Chores turns recurring household chores into Home Assistant switch
entities, scoped to persons, with per-chore weekday schedules and time-of-day
groups, automatic daily reset, and binary sensors that indicate when chores are
done. A person may also link a Home Assistant TODO list for the routine
dashboard. TODO items do not participate in chore sensors or the daily bonus,
but a pending item may have an optional one-time coin reward assigned through
an action. Each person also has a persistent coin balance and transaction ledger,
exposed through Home Assistant sensors, actions, and a standalone Lovelace
history card. A dedicated shared TODO list supports creating chores with optional
rewards through a standalone form and claiming them into personal lists through
a separate claiming card. A persistent missed-day counter records dates with
incomplete scheduled chores.

---

## 1. Goals

1. Chores are created, edited and removed entirely from the UI — no YAML.
2. Chores belong to a **person**; a person may have any number of chores.
3. Every chore has its **own schedule** (days of the week) and a time-of-day
   group: Morning, Evening, or All Day.
4. A chore's switch only "appears" (is available/actionable) on its scheduled
   days and **resets to off at local midnight**.
5. "Done" state survives Home Assistant restarts — but never carries over to a
   new day.
6. Binary sensors indicate when chores are done, at **per-person** level and
   optionally at a **global (all persons)** level, with summaries by time of
   day.
7. The bundled Lovelace card offers both the original people-widget layout and
   a touch-friendly grouped routine dashboard.
8. In the routine dashboard, each person's linked TODO list is shown in its own
   section; completed items are removed at local midnight.
9. Each person has a persistent coin ledger, with a one-coin daily bonus for
   completing all chores scheduled that day.
10. Coin changes are available as Home Assistant actions and full history is
    shown in a separate paginated Lovelace card.
11. Each person has a resettable missed-day sensor backed by persistent,
    idempotent person/date records.
12. Individual pending TODO items may be created with an optional one-time coin
    reward or have one assigned later, without adding reward-editing controls to
    the card.
13. A dedicated shared TODO list supports creating chores with optional rewards
    in a standalone form and exposes pending chores in a separate claiming card;
    selecting a person and claiming moves the item and reward into that person's
    linked list for completion.

## 2. Non-goals (v1)

- No custom time ranges or streaks.
- No YAML configuration.
- No in-card coin spending controls, TODO reward editor, or general reward-rule
  editor.

## 3. Concepts

| Concept     | Meaning                                                                 |
| ----------- | ----------------------------------------------------------------------- |
| **Person**  | A config entry bound to an HA `person.*` entity. Holds a chore list and may link one HA TODO list. |
| **Chore**   | `{id, name, days, time_of_day}` — `id` is a stable random hex string; `days` is a list of weekday keys; `time_of_day` is `morning`, `evening`, or `all_day`. |
| **TODO item** | An item from the person's linked HA `todo.*` entity. Completed items are rewarded, when configured, and removed at local midnight; incomplete items are unchanged. |
| **TODO reward** | An optional positive coin value stored by stable TODO list registry ID and item UID. Absence means no reward; each item UID is paid at most once. |
| **Shared TODO item** | A pending item on the singleton dedicated shared list. It cannot pay coins directly; claiming moves its summary and reward to one person's list. |
| **Weekday** | `mon, tue, wed, thu, fri, sat, sun` — indexed to `datetime.weekday()` (Monday = 0). Local time via `homeassistant.util.dt.now()`. |
| **Time of day** | One display group per chore: `morning`, `evening`, or `all_day`; independent of weekday schedule. |
| **Done**    | A chore's switch is `on` **and** its `last_done_date` attribute equals today. |
| **Coin transaction** | An append-only record of a positive or negative coin change, with timestamp, reason, source, resulting balance, and optional HA user ID. |
| **Daily coin bonus** | One coin for a local date with at least one scheduled chore, only if every scheduled chore is done at the fixed end-of-day cutoff. |
| **Missed chore day** | One persistent person/date record for a local date with at least one scheduled chore and any scheduled chore incomplete at the cutoff. |

## 4. Config entries

The integration registers a config flow. The first step asks what to add:

### 4.1 Person entry (`type = "person"`)

- **Config step:** a person selector (HA `person.*` entities only), an optional
  TODO entity selector, and an *optional* first chore (name + days + time of day).
- **Data:**
  ```json
  {
    "type": "person",
    "person_id": "<person registry unique_id>",
    "todo_entity": "todo.daily_list",
    "chores": [ {"id": "a1b2c3d4e5", "name": "Dishes", "days": ["mon","wed"], "time_of_day": "evening"} ]
  }
  ```
- **Uniqueness:** `unique_id` = the person's registry ID → one entry per
  person; duplicates abort with "already configured".
- **Stability:** bound to the person's **registry ID**, not the entity ID, so
  renaming the person entity in HA does not break anything.
- **Entities created:**
  - one `switch` per chore,
  - one `binary_sensor` ("All chores done") for that person,
  - one `sensor` ("Coins") for that person's current balance,
  - one `sensor` ("Missed chore days") for that person's missed-day count,
  - all grouped under a **device** named after the person.

### 4.2 Shared chores entry (`type = "shared_chores"`)

- **Config step:** one required HA `todo.*` entity selector.
- **Data:** `{"type": "shared_chores", "todo_entity": "todo.shared"}`.
- **Uniqueness:** `unique_id` = `"shared_chores"` → only one may exist.
- The selected list is dedicated: config and options flows reject a list already
  linked to a person, and person flows reject the configured shared list.
- **Entities created:** none. The shared entry has no personal midnight cleanup
  or reward-reconciliation listener. Its items do not affect chore sensors,
  missed days, daily bonuses, or personal progress.

### 4.3 Global sensor entry (`type = "all_done_sensor"`)

- **Config step:** a name (default "All chores done").
- **Data:** `{"type": "all_done_sensor", "name": "..."}`
- **Uniqueness:** `unique_id` = `"all_done_sensor"` → only one may exist.
- **Entities created:** one global `binary_sensor` covering every person's
  chores. Deviceless.

### 4.4 Options flow (Configure on an entry)

- **Person entries** show a menu:
  - **Link a TODO list** — select or clear the person's HA `todo.*` entity.
  - **Add a chore** — name + days + time of day. The same name may be used in
    different time-of-day groups, but duplicate names within the same group are
    rejected (case-insensitive). At least one day required.
  - **Remove chores** — multi-select; removal also deletes the chore's switch
    entity-registry entry.
  - **Edit a chore** — pick a chore; rename, reschedule, and/or change its time
    of day. The chore's
    `id` (and therefore its entity's unique_id, entity_id, and restore
    state) is preserved across renames.
- **Shared chores entries** can replace their dedicated TODO list, subject to
  the same not-linked-to-a-person validation.
- **Global sensor entries** support a rename only.
- Edit and remove selectors key chores by stable chore ID and include the
  time-of-day group in their labels, so chores with the same name remain
  distinguishable.
- Saving **writes directly to `entry.data`** via
  `hass.config_entries.async_update_entry()` and finishes the flow with an
  empty options payload, so `entry.data` remains the single source of truth.
- Every change triggers a full entry reload via an update listener →
  `hass.config_entries.async_reload()` (proper entry-state lifecycle), so new
  entities appear immediately without a restart.
- Entry version 2 adds `time_of_day`; migration assigns existing chores to
  `all_day` without changing chore IDs, entity IDs, schedules, or restored
  completion state.

## 5. Entities

### 5.1 Chore switch (`switch.<chore_name>`)

- Class: `SwitchEntity` + `RestoreEntity`; deviceless name policy
  (`has_entity_name = True`), attached to the person's device.
- `unique_id`: `"{entry.entry_id}:{chore_id}"`.
- Behavior:
  - When a chore name is reused in another time-of-day group, each switch's
    Home Assistant entity name includes its group (for example, `Brush Teeth
    (Morning)`); the dashboard uses the unqualified chore name in its group.
  - `turn_on` → on; `turn_off` → off. While on, the state attribute
    `last_done_date` is the local ISO date (used for restore semantics).
  - **Availability:** `available` ⇔ today's weekday ∈ chore's days. On other
    days the switch is unavailable (greyed out; not controllable from UI or
    automations).
  - **Midnight reset:** a local-time `async_track_time_change(0,0,0)` listener
    sets the switch off every day.
  - **Restore:** on `async_added_to_hass`, the previous state counts as "on"
    only if the state was `on` **and** its `last_done_date` attribute equals
    today; otherwise the chore starts off. A chore completed yesterday never
    counts today.
- State attributes: `chore_name`, `scheduled_days`, `scheduled_today`,
  `time_of_day`, and (when on) `last_done_date`. `chore_name` retains the
  configured name when the entity name adds a time-of-day suffix for clarity.

### 5.2 All-done binary sensors

Both sensors share the same completion semantics and chore-summary attributes;
they differ in scope. The per-person sensor also exposes the stable `person_id`,
current registry-resolved `person_entity`, and optional linked TODO entity ID as
frontend metadata.

- **Per-person** (`binary_sensor.<person>_all_chores_done`)
  - `unique_id`: `"{entry.entry_id}:all_done"`.
  - Icon `mdi:account-check-outline`; attached to the person's device.
- **Global** (name chosen in the flow)
  - `unique_id`: the global entry's `entry_id`.
  - Icon `mdi:check-all`; deviceless.
  - Remaining-chores attribute entries are prefixed with the person's name
    (`"Alex: Dishes"`).
- Semantics:
  - `is_on` ⇔ every chore in scope scheduled **today** is done.
    **Vacuously on** when no chores are scheduled in scope today (including
    "no chores at all").
  - State attributes: `today`, `total_chores`, `done_chores`,
    `remaining_chores` (names of today's not-done chores in scope), and
    `chores_by_time_of_day` (the same totals and remaining names grouped under
    `morning`, `evening`, and `all_day`).
  - Chores not scheduled today are excluded from completion state and totals.
  - TODO item status and content are never included in sensor states, chore
    totals, remaining-chore lists, or time-of-day summaries. The per-person
    sensor's additional `person_id`, `person_entity`, and `todo_entity`
    attributes are dashboard metadata only. `person_entity` is resolved by the
    backend entity registry, so claiming does not depend on coin sensor state.

### 5.3 Coin balance and transaction ledger

- **Balance sensor** (`sensor.<person>_coins`)
  - `unique_id`: `"{entry.entry_id}:coins"`.
  - Read-only numeric state in coins; attached to the person's device.
  - Balance is calculated from the transaction ledger. HA Recorder may also
    retain sensor state history according to its normal retention settings.
- **Persistent source of truth:** a versioned, append-only JSON store managed by
  Home Assistant's `Store` helper, separate from config-entry data and Recorder.
  The low-volume household ledger is retained in full.
- Each transaction stores a stable ID, stable person registry ID and display
  name, originating config-entry ID, UTC timestamp, signed integer amount,
  resulting balance, reason, source, and optional HA user ID and idempotency key.
- Add/spend actions require a positive whole-number amount and reason. Spending
  below zero is rejected. A failed storage write must not update the balance.
- The automatic daily bonus is checked at **23:59:59 local time**, before the
  midnight switch reset. It is one coin only when at least one chore is
  scheduled that day and all scheduled chores are on with `last_done_date`
  equal to that local date. TODO items never participate in this daily bonus;
  their independent per-item rewards do not affect eligibility. Missed cutoffs
  are skipped rather than caught up on restart.
- A backfill action records the fixed one-coin bonus for a past date with at
  least one currently configured chore scheduled on that weekday. It is
  idempotent per person and local date; the user is responsible for confirming
  that the missed day qualified.
- Removing a person's config entry removes their entities but does not erase
  the ledger. The stable person registry ID keeps the balance available if the
  same person is configured again.

### 5.4 Coin actions

- `routine_chores.add_coins`: person, positive integer amount, and reason.
- `routine_chores.spend_coins`: person, positive integer amount, and reason;
  rejects a spend that would produce a negative balance.
- `routine_chores.backfill_daily_bonus`: person and past local date
  (`YYYY-MM-DD`); adds exactly one coin and rejects duplicate dates and dates
  with no scheduled chores.
- `routine_chores.create_todo`: person, non-empty item name, and optional
  non-negative integer `coins` (default zero); creates a pending TODO and
  supports an optional action response. An optional `idempotency_key` makes
  retries reuse the original creation result when the key, item, and coin value
  match.
- `routine_chores.set_todo_coins`: person, TODO item UID, and non-negative
  integer `coins`; positive values assign a reward and zero clears it.
- `routine_chores.create_shared_todo`: non-empty item name and optional
  non-negative integer `coins` (default zero); creates on the shared list.
- `routine_chores.set_shared_todo_coins`: shared item UID and non-negative
  integer `coins`; assigns or clears a pending shared item's value.
- `routine_chores.claim_shared_todo`: person and shared item UID; moves the
  pending item and optional reward to that person's linked list and supports an
  optional response containing `item_uid`, `todo_entity`, `coins`, and
  `shared_item_uid`.
- Other future reward conditions can call the same add action. V1 does not
  provide an in-integration reward-rule editor or spend UI.

### 5.5 Optional TODO item rewards

- **Persistent source of truth:** a versioned JSON store managed by HA's
  `Store` helper, separate from the TODO provider, config entries, Recorder,
  and coin ledger. Records are nested by the TODO entity's stable registry ID
  and provider item UID, with a positive integer coin value. An absent record
  means no reward. Entity and item renames therefore retain the association;
  deleting and recreating an item with a new UID requires a new assignment.
- `routine_chores.create_todo` resolves the person's linked TODO entity and
  creates a normal pending item through native `todo.add_item`. `item` is a
  required non-empty string. `coins` is optional, defaults to zero, and must be
  a non-negative whole number. Zero creates no reward metadata; a positive value
  associates the new UID with that value without immediately changing the
  ledger. Completion reconciliation pays it later under the normal rules.
- `idempotency_key` is an optional non-empty string up to 255 characters. It is
  scoped to the linked TODO list's stable entity-registry ID. The same key and
  same `item`/`coins` return the saved UID and do not create another TODO;
  reusing a key with different values raises an error. Create-request records
  remain after the TODO is deleted so a delayed retry cannot recreate it.

  ```yaml
  action: routine_chores.create_todo
  data:
    person: person.jacob
    item: "Sweep lemon tree mess"
    coins: 2
    idempotency_key: "bible-plan:household-plan:2027-01-12"
  response_variable: created_todo
  ```

  The action supports an optional response containing the identified UID,
  linked TODO entity, configured value, and (when a key was supplied) whether
  an earlier result was reused:

  ```yaml
  created_todo:
    item_uid: "provider-generated-uid"
    todo_entity: todo.jacob
    coins: 2
    reused: false
  ```

  Native `todo.add_item` does not return its UID. While holding the existing
  per-list lock, creation snapshots all valid UIDs, performs a blocking add,
  fetches the full list again, and subtracts the UID sets. Exactly one new UID
  is required; summaries are never used as identity. Zero or multiple new UIDs
  produce an explicit error that the item may exist but cannot be identified
  reliably. The new item must be pending before a reward can be stored. Reward
  persistence uses `TodoRewardStore` directly under the list lock rather than
  recursively calling the assignment action.
- For keyed creation, Routine Chores persists a pending request and baseline UID
  snapshot before calling `todo.add_item`. It then persists the request result
  and optional reward together. If a retry finds one matching item added since
  the baseline, it finalizes and returns that UID instead of adding another.
  Multiple matching items are treated as ambiguous and require manual
  resolution. If no matching item is visible, the action attempts creation
  again; a provider that reports stale or incomplete snapshots can therefore
  still leave an uncertain outcome. This is retry-safe under normal provider
  behavior, not a transactional exactly-once guarantee.
- Creation and reward persistence are not atomic with the TODO provider. A
  failed `todo.add_item` never writes final reward or completed-request metadata,
  though a keyed request's pending intent remains. If creation succeeds but
  final metadata persistence fails, the item remains and no full success is
  reported. A keyed retry can use the persisted intent to recover the item and
  finish saving its result; for an unkeyed request the error includes the UID
  when known and directs the caller to `routine_chores.set_todo_coins` rather
  than creating a duplicate. Native `todo.add_item` followed by
  `todo.get_items` and `routine_chores.set_todo_coins` remains available as a
  separate alternative.
- `routine_chores.set_todo_coins` resolves the person's linked TODO entity and
  requires a currently existing item UID on that list. Positive values are only
  accepted for `needs_action` items, preventing accidental back-payment of an
  already-completed task. Zero clears the value. Invalid writes leave storage
  unchanged.
- Both actions deliberately perform **no user/admin authorization check**. They
  may be called by users and userless automations under the trusted-household
  security model. The dashboard exposes no mutation endpoint or reward editor.
- A personally rewarded list must be linked to exactly one enabled Routine
  Chores person. Personal reward assignment and rewarded creation on a list
  linked to multiple people are rejected. Reconciliation skips existing metadata
  while ownership is ambiguous, rather than paying multiple accounts. The
  dedicated shared-list actions use separate ownership and claiming rules.
- Completion is reconciled in the backend after TODO entity state changes and
  at entry setup. Thus completion through the routine card, native HA, or an
  automation has identical behavior. A completed item still present at startup
  is paid if its idempotency key is absent, covering completion while HA was
  offline. An item completed and deleted before a successful observation cannot
  be rewarded automatically.
- Payment calls `CoinLedger.async_apply()` with source `todo_completion`, reason
  `Completed TODO: <summary>`, and idempotency key
  `todo_completion:<list-registry-id>:<item-uid>`. Duplicate events and repeated
  reconciliation cannot pay twice. Reopening does not revoke coins, and
  recompleting the same UID does not pay again. Later edits or clearing do not
  alter an existing ledger transaction.
- Midnight finalization reconciles rewards **before** completed-item deletion.
  After any successful full-list fetch, metadata unchanged since the snapshot
  may be pruned for UIDs no longer present. Failed fetches never prune metadata;
  pruning never deletes ledger history.
- TODO rewards are independent of chore all-done sensors, daily bonuses, missed
  days, and chore progress totals.
- The routine dashboard merges read-only values from the authenticated
  `routine_chores/todo_rewards` WebSocket endpoint with TODO items and displays
  a `🪙 N` badge. It exposes no combined creation or reward-editing controls.

### 5.6 Shared chores and claiming

- Shared creation and reward assignment reuse the TODO snapshot/UID-identification
  helpers and persistent `TodoRewardStore`. Values are stored against the shared
  list registry ID and source UID but are never reconciled into an account while
  they remain shared.
- `routine_chores.claim_shared_todo` resolves an enabled person and requires a
  linked destination list owned by exactly that enabled person. The source and
  destination must differ, and the source UID must identify a `needs_action`
  item with a non-empty summary.
- A per-source-list lock serializes claims. Destination creation takes the
  existing destination-list lock, so a second claimant observes the removed
  source UID instead of creating another copy.
- The claim copies the summary, identifies exactly one new destination UID, and
  stores the source coin value against that UID. Only then does it call native
  `todo.remove_item` for the source and clear the source reward metadata.
- Claiming never writes a coin transaction. Completing the destination item pays
  under the normal personal TODO reconciliation and idempotency rules. Reopening,
  midnight cleanup, and missed-day behavior are unchanged.
- Cross-provider moves are not atomic. Destination or reward failures leave the
  source present and produce an error directing the user to check for a copy
  before retrying. If source deletion fails after the destination exists, the
  error includes the destination UID and explicitly prohibits a second claim.
  Failure to clear metadata after successful source deletion is logged without
  converting the completed claim into a failure; orphaned source metadata cannot
  be paid or displayed against an item.
- `routine_chores/shared_todo` is an authenticated read-only WebSocket discovery
  endpoint returning `{"entity_id": "todo.shared"}` or `null`. The existing
  `routine_chores/todo_rewards` endpoint returns shared-list values in addition
  to unambiguous personal-list values.
- Shared actions follow the same trusted-household model as personal TODO
  actions. A dedicated creation card calls `create_shared_todo`; the claiming
  card has no creation or reward editor.

### 5.7 Missed-day counter

- **Missed-day sensor** (`sensor.<person>_missed_chore_days`)
  - `unique_id`: `"{entry.entry_id}:missed_days"`.
  - Read-only numeric state in days, attached to the person's device.
  - State is the number of persisted missed dates recorded after the person's
    latest reset. Attributes expose the all-time total, latest missed local
    date, stable person ID, and reset timestamp when available.
- The persistent source of truth is a versioned JSON store managed by HA's
  `Store` helper, separate from config-entry data, Recorder, and the coin
  ledger. Records contain only stable person ID, local date, and UTC recording
  timestamp; incomplete chore identities are never retained.
- The daily coin finalization pass also finalizes missed days. An eligible date
  with any incomplete scheduled chore produces one person/date record and no
  automatic coin. Empty schedules produce neither outcome. TODO items do not
  participate, and repeated finalization is idempotent.
- `routine_chores.reset_missed_days` accepts a person and stores a reset
  timestamp. It does not delete date records, so retrying an older date cannot
  increment the reset counter.
- Tracking starts when the feature is installed; historical dates and cutoffs
  missed while HA is offline are not automatically backfilled. Coin backfills
  do not alter missed-day records.
- A failed storage write must not change the visible count. One person's write
  failure does not stop finalization for other people.

## 6. Data flow (coordinator)

- One `ChoresCoordinator` **per config entry**, constructed with its
  `config_entry` (required by HA 2026 API):
  - person entry → scoped to that person's chores,
  - global entry → scans all non-disabled person entries.
- Update gathers, for each chore in scope: the entity registry lookup
  (`"switch"` domain, platform `routine_chores`, unique_id
  `entry:chore_id`) and the current `hass.states` value. Missing/unavailable
  entities count as **not done**.
- Refresh triggers:
  - interval poll every **30 s** (fallback),
  - immediately on any `state_changed` event for a chore switch entity id
    (tracked set updated on each refresh),
  - immediately after local midnight.
- Sensor entities are `CoordinatorEntity` subclasses; both sensors of an entry
  share that entry's coordinator.
- Initial load uses a plain `coordinator.async_refresh()` (never raises), not
  `async_config_entry_first_refresh()`, so setup cannot fail due to entry
  state.
- Linked TODO entities have entry-scoped state-change listeners for reward
  reconciliation. Assignment and reconciliation for the same stable list ID
  share an asyncio lock; the ledger remains the final duplicate-payment guard.
  Entry setup schedules an initial reconciliation without making setup depend
  on TODO provider availability.

## 7. File layout

```
custom_components/routine_chores/
├── manifest.json          # domain, config_flow, codeowners @jdonofrio728
├── LICENSE                # project license included in HACS downloads
├── THIRD_PARTY_NOTICES.md # bundled-code and artwork attribution
├── licenses/              # complete third-party license texts
├── brand/                 # integration icon PNGs
├── const.py               # domain, entry types, chore fields, WEEKDAYS, time groups
├── __init__.py            # setup/unload/reload, platform routing, update listener
├── config_flow.py         # config + options flow, schemas, selectors
├── switch.py              # ChoreSwitch (per chore)
├── binary_sensor.py       # ChoresCoordinator, per-person + global sensors
├── sensor.py              # per-person coin balance and missed-day sensors
├── ledger.py              # append-only coin transactions in HA Store
├── missed_days.py         # idempotent missed person/date records in HA Store
├── todo_rewards.py        # TODO values, creation/assignment actions, reconciliation
├── shared_chores.py       # shared TODO actions and serialized claiming
├── coin_services.py       # coin/reset actions and daily finalization
├── websocket.py           # ledger, shared discovery, and TODO reward endpoints
├── people.py              # person entity/name/device resolution helpers
├── static.py              # card bundle serving + Lovelace resource registration
├── frontend/dist/         # compiled dashboard card bundle (committed)
│   └── routine-chores-card.js
├── services.yaml          # action descriptions/selectors
├── strings.json           # flow strings (source of truth)
└── translations/en.json   # English translations (mirror of strings.json)
```

Platform routing: `person` → (`switch`, `binary_sensor`, `sensor`);
`all_done_sensor` → (`binary_sensor`); `shared_chores` → no platforms. The frontend source lives in
`frontend/src/` at the repository root, including `routine-dashboard.ts`, and is bundled with esbuild
(`npm run build`) into `frontend/dist/` inside the integration.

## 8. User-visible behavior summary

| Event                          | Result                                                       |
| ------------------------------ | ------------------------------------------------------------ |
| Add person entry               | Person device appears; optionally with first chore's switch. |
| Add chore via Configure        | New switch entity immediately; starts off with schedule and time group. |
| Edit chore time group          | Switch identity and done state are preserved.                 |
| Toggle all of a person's chores| Person's all-done sensor turns on.                           |
| Toggle everyone's chores       | Global sensor turns on (if added).                           |
| Midnight (local)               | All chore switches reset off; sensors recompute.             |
| Complete a TODO item           | It stays checked; any configured optional reward is added to the ledger once. |
| Assign TODO coins action       | Stores an optional value for a pending UID; zero clears it; lists linked to multiple people are rejected. |
| Assign shared TODO coins       | Stores a pending shared UID's value without paying any account. |
| Add shared TODO via card       | Creates a pending shared item with its optional coin value.   |
| Claim shared TODO              | The item and reward move to the selected person's list; the shared original is removed. |
| Complete claimed TODO          | The transferred value is paid once under normal personal TODO rules. |
| Midnight (shared TODO list)    | No Routine Chores cleanup or reconciliation runs. |
| Reopen/recomplete rewarded TODO| No ledger reversal and no second payment for the same UID. |
| Midnight (linked TODO list)    | Completed items are rewarded/reconciled, then removed; incomplete items are unchanged. |
| Non-scheduled day              | Chore switch unavailable; excluded from all-done logic.      |
| HA restart mid-day             | Chores done earlier today stay on; others start off.         |
| Delete chore                   | Switch and registry entry removed; re-adding same name creates a fresh entity. |
| Delete person entry            | Entities are removed; persistent stores remain keyed to person registry ID. |
| Eligible day cutoff            | All done: one coin is added once. Any incomplete: one missed date is recorded once. |
| No scheduled chores             | No daily bonus or missed day, even though the all-done sensor is on. |
| HA offline at cutoff            | Automatic finalization is skipped; user may backfill a bonus but not a missed day. |
| Add/spend coins action          | Ledger records a signed transaction with the supplied reason. |
| Spend exceeds balance           | Action fails and no ledger transaction is written. |
| Reset missed days              | Visible count becomes zero; all-time person/date records remain. |

## 10. Dashboard cards

A Lit-based Lovelace custom card is bundled with the integration; no
separate frontend install is needed.

### Serving & registration

- Compiled bundle: `custom_components/routine_chores/frontend/dist/
routine-chores-card.js` (committed; rebuilt via `npm run build` with
  esbuild + TypeScript check).
- On `async_setup` the integration registers a static path
  (`hass.http.async_register_static_paths`) exposing the bundle at
  `/routine_chores/…` (requires HA ≥ 2024.6, hence the raised
  `min_ha_version`).
- It then registers a Lovelace resource (`res_type: module`,
  url `/routine_chores/routine-chores-card.js?v=<manifest version>`)
  best-effort. The version query busts the browser's ES module map on each
  release (HA is a SPA — an imported module stays loaded in a tab until the
  page is refreshed):
  - waits up to 60 s for the lovelace resource collection,
  - updates an existing resource in place via `async_update_item` (never
    creates a second one: duplicate resources would re-run
    `customElements.define` and break the card; definitions are also
    guarded),
  - YAML-managed dashboards or a missing store → log message with manual
    instructions; setup never fails because of the card.
- Uninstalling the resource is left to the user (a stale resource pointing
  at a removed file is harmless).

### Data source (frontend-only)

- One widget per **person device**: devices whose `identifiers` contain the
  `routine_chores` domain; each device's `switch.*` registry entries are
  that person's chores.
- Per chore, the card reads the state attributes
  (`scheduled_days`, `last_done_date`, `time_of_day`) and the switch state.
  `scheduled_days` is compared against the **browser-local** day rather than the
  `scheduled_today` attribute, because the backend only rewrites that
  attribute on state changes — a never-touched switch would keep
  yesterday's value past midnight.
- Chores scheduled today: tappable chips calling `switch.turn_on` /
  `switch.turn_off`. Off-day chores are greyed out and **not tappable**
  (the backend switch is unavailable then anyway).
- Per-person progress ("x of y done", "All done ✓") is computed from
  today's chores.
- `layout: people` preserves the original widget-per-person display. The
  `layout: routine` dashboard shows a local date, an All/person selector,
  chore-only completion progress, Morning/Evening/All Day filters, and today's
  chores as large grouped rows. Selecting a time filter hides the other time groups;
  selecting it again clears the filter and shows all groups. Selecting All
  aggregates chores across the configured people and prefixes row names with
  the person's name. Person pictures are used when a matching HA `person.*`
  entity can be found; otherwise initials are shown.
- The routine dashboard is a today-only view: its date is informational, not a
  historical date picker. With no time filter active, all three sections are
  visible.
- The routine dashboard also displays linked TODO items in a separate **TODO**
  section and adds a TODO filter pill. Items stay checked after completion and
  can be toggled back to pending. Read-only coin values are fetched alongside
  items from `routine_chores/todo_rewards` and rendered as badges; the card has
  no assignment controls. At local midnight, completed items on linked lists
  are reconciled and removed; incomplete items are left unchanged. The linked
  TODO integration must support deleting completed items. The original
  people-widget layout does not display TODO items.

### Card options

| Option             | Default | Meaning                                                        |
| ------------------ | ------- | -------------------------------------------------------------- |
| `title`            | —       | Optional header.                                               |
| `layout`           | `people` | `people` for the original widgets; `routine` for the grouped tablet dashboard. |
| `hide_unscheduled` | `false` | Off-day chores greyed out; `true` hides them instead.          |
| `persons`          | —       | Optional person-name filter (case-insensitive device-name match) in either layout. |

- Card re-renders on HA state changes; a 60 s local timer re-renders once
  the local day rolls over so the view flips at midnight without entity
  updates.
- `getStubConfig()` returns `{}` (the picker adds the `type`); a visual editor
  supports title, layout, off-day visibility, and person filters.

### Visual editor

- `getConfigElement()` is async and returns the editor element only after
  `ha-form` has been registered: since HA lazy-loads `ha-form`, the editor
  first triggers the tile card's editor chunk (the lovelace-mushroom
  `loadHaComponents()` approach) and waits (max 10 s) for `ha-form` to be
  defined, so the form renders even in a fresh editor session.
- Saving keeps the YAML minimal: default `layout: people`, `title`,
  `hide_unscheduled: false`, and empty `persons` are omitted from the emitted
  config.
- `getStubConfig()` returns `{}` (no `type` — the picker adds it), and the
  picker entry sets `preview: true`, so the card shows a live preview in
  the picker.
- The card implements `getCardSize()` for masonry views; the routine layout is
  intended for a full-width card in a dedicated dashboard view.

### Coin Ledger card (`routine-chores-ledger-card`)

- A separate card for use on its own dashboard view/tab. Example:
  ```yaml
  type: custom:routine-chores-ledger-card
  title: Coin History
  page_size: 20
  ```
- Reuses the routine dashboard's shared All/person avatar picker, automatic
  palette assignment, and palette choices. Custom palettes are configured
  independently on each card; the picker selection is local to each card.
- A single-person selection shows that person's balance and transactions.
  **All** shows each person's balance separately and a newest-first,
  person-labeled transaction stream; there is no combined spendable balance.
- Requests transaction pages over the integration's authenticated Home
  Assistant WebSocket API. The full ledger is not copied into sensor
  attributes. Older rows load on demand; page size defaults to 20 and is
  limited to 100.
- Balance sensor state updates refresh the visible history. The card is
  read-only in v1; coin changes use the integration's HA actions.
- The visual editor supports title, person filter, page size, and the same
  per-person palette choices as the Routine Chores card.

### Shared Chores card (`routine-chores-shared-card`)

- A separate claiming card using the configured shared TODO list:
  ```yaml
  type: custom:routine-chores-shared-card
  title: Shared Chores
  persons: [Alex, Sam]
  ```
- Reuses the All/person avatar picker, automatic palettes, optional `persons`
  filter, and per-card `person_colors`. It reads the backend-provided stable
  `person_id` and current `person_entity` for the claim action, with the older
  coin-sensor/registry lookup retained only as a compatibility fallback.
- Fetches only `needs_action` items and read-only reward metadata. Pending items
  show a summary, optional `🪙 N` badge, and Claim button. The card never marks
  shared items complete and has no creation or reward editor.
- **All** leaves items visible but disables Claim with a selection prompt.
  Claiming also requires a resolved person entity and linked personal TODO list.
  Per-item pending state prevents repeated submissions from that card.
- Successful claims remove the row immediately and refresh the authoritative
  shared list. Shared TODO state changes and a 60-second timer trigger refreshes;
  stale asynchronous responses are ignored. Backend locking remains the actual
  concurrency guard across cards and clients.
- The visual editor supports title, person filter, and palettes. The routine and
  people layouts do not gain a separate shared section; claimed items appear in
  the existing personal TODO display.

### Add Shared Chore card (`routine-chores-add-shared-card`)

- A standalone creation form for the configured shared TODO list:
  ```yaml
  type: custom:routine-chores-add-shared-card
  title: Add Shared Chore
  ```
- The authenticated `routine_chores/shared_todo` WebSocket endpoint discovers
  the destination and its current friendly name is shown in the form. Missing
  configuration produces setup guidance; discovery failures provide an error and
  retry action.
- The required chore name is trimmed before submission. Coins are optional,
  default to zero, and must be a non-negative whole number. Submitting calls
  `routine_chores.create_shared_todo` with `item` and `coins`; no person or
  destination selector is needed.
- Pending submissions disable the form to prevent duplicate action calls.
  Success clears the name, resets coins to zero, displays confirmation, and
  returns focus to the name input. Failure retains both values and displays the
  action error. Native form semantics provide labels and Enter-to-submit.
- The visual editor supports only the optional title; person filters and
  palettes do not apply.

## 11. Known limitations / future work

- No chore-management services (e.g. `routine_chores.add_chore`) — chores are
  managed through the config/options flows. Coin add/spend/backfill, combined
  TODO creation/reward-assignment, and separate TODO reward-assignment actions
  are provided.
- No reconfigure flow; renaming/rescheduling is via options flow, and the
  person assignment cannot be changed after creation.
- No custom time ranges, streaks, or historical statistics beyond missed-day
  counts.
- Dashboard card: "scheduled today" is based on the browser's local time;
  there is no historical date picker, and the visual editor does not support
  reordering persons or per-card icons/area placement.
- `strings.json` is English-only in `en.json`; other languages untested.
- Minimal diagnostics support (no diagnostics platform).
- Automated backend tests use `pytest-homeassistant-custom-component` and cover
  config-flow validation, entry migration, switch schedule/restore/midnight
  behavior, TODO reset failure handling, the TODO midnight listener end to end,
  TODO creation/reward assignment/persistence/reconciliation/idempotency/
  ambiguous-list handling, shared configuration, claiming, concurrent-claim,
  reward-transfer and partial-failure handling, all-done sensor summaries, coin
  ledger behavior, and missed-day persistence, finalization, reset actions, and
  sensor updates. CI runs these tests alongside the frontend build and
  TypeScript check. Platform lifecycle/coordinator integration tests and
  browser-level card tests remain useful future coverage.

## HA version notes

Targeted for Home Assistant 2026.11. Version-specific decisions:

- `Platform.TOGGLE` / the `toggle` platform **no longer exist** — chores are
  `switch` entities.
- `DataUpdateCoordinator` has no `async_on_remove()` and expects an explicit
  `config_entry`; entry-scoped listeners are registered with
  `entry.async_on_unload(...)`.
- `async_config_entry_first_refresh()` requires `SETUP_IN_PROGRESS`; reloads
  go through `hass.config_entries.async_reload()` so that state is correct.
- Options-flow results land in `entry.options`, not `entry.data`; this
  integration deliberately writes `entry.data` directly from the options flow.
- `ConfigType` is no longer importable from `homeassistant.core` (removed in
  2025.12; it now lives in `homeassistant.helpers.typing`). `__init__.py`
  imports it via a try/except so both generations work without warnings.
- `hass.data["lovelace"]` changed from a `{"resources": store|None}` dict
  (2024.6–2025.x) to the `LovelaceData` dataclass with `.resources` /
  `.resource_mode` (2026.x), and storage resource collections now
  self-load on `async_create_item`. `static.py` handles both shapes and
  both YAML-mode signals.
- The one-time "blocking call to import_module" warning during first import
  of a failing module is an HA loader side effect of the import error above,
  not an integration bug; it goes away once the import succeeds.
