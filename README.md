# Routine Chores

[![Open your Home Assistant instance and add Routine Chores to HACS.](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=jdonofrio728&repository=routine-chores&category=integration)

A Home Assistant custom component that turns your routine chores into switch
entities per person, and tells you at a glance when everything for today is
done.

- Each **person** is added from the UI (Settings → Devices & Services → Add
  Integration → **Routine Chores**) as a config entry linked to an HA
  `person.*` entity.
- A person's entry holds any number of **chores**, each with its own weekday
  schedule and time-of-day group: **Morning**, **Evening**, or **All Day**.
  Chores are added, removed, edited and rescheduled any time via **Configure**
  on the person's entry.
- Each person can optionally link a Home Assistant **TODO list**. In the
  routine dashboard, its items appear in a separate **TODO** section and can be
  checked off there or in Home Assistant. Completed items are removed from the
  list at local midnight; incomplete items are left alone. Individual pending
  items can optionally earn a one-time coin reward, shown as a read-only coin
  badge in the dashboard.
- A separate, dedicated **Shared Chores** TODO list lets anyone claim a pending
  chore into their personal TODO list. Its optional coin value moves with the
  chore and is awarded only when the claimed item is completed.
- Each chore creates a **switch** entity that:
  - is only *available* on its scheduled days (it disappears/greys out on other
    days),
  - resets to **off** at local midnight, so every day starts fresh,
  - remembers "done today" across Home Assistant restarts.
- If the same chore name is used in multiple time-of-day groups, its switch
  name in Home Assistant includes the group (for example, `Brush Teeth
  (Morning)`). The dashboard keeps the shorter name within each group.
- All of a person's switches and their own **binary sensor** are grouped under
  a device named after the person. That sensor turns **on** when every one of
  that person's chores scheduled for today is done.
- Optionally, a single global **"All chores done"** binary sensor covers every
  person: it turns **on** when all scheduled chores (for everyone) are done.
  On days with no scheduled chores the sensors report on (nothing
  outstanding). They expose `today`, `total_chores`, `done_chores`,
  `remaining_chores`, and `chores_by_time_of_day` as state attributes. Only
  chores scheduled today contribute to these totals. A person's sensor exposes
  their stable `person_id`, current `person_entity`, and optional linked TODO
  entity ID for dashboard discovery and claiming, but never TODO item state or
  completion.
- The bundled **dashboard card** (`routine-chores-card`) includes both the
  original people-widget layout and a touch-friendly routine dashboard with
  chores grouped by time of day — see [Dashboard card](#dashboard-card).
- Each person also gets a persistent **coin balance**. A one-coin daily bonus
  is recorded at the end of the local day when they completed at least one
  scheduled chore and all of that day's scheduled chores are done. Linked TODO
  items do not count toward this daily bonus; their optional per-item rewards
  are independent.
- Coin changes are stored in a full transaction ledger. The integration
  provides Home Assistant actions for adding, spending, and backfilling coins,
  plus a separate **Coin Ledger** dashboard card for balances and transaction
  history.
- Each person also gets a **Missed chore days** sensor. It counts local dates
  with at least one scheduled routine chore left incomplete at the end-of-day
  cutoff, and can be reset without deleting the all-time history.

## Installation

### Marketplace (Home Assistant 2026.11 and newer)

1. Select the **Open in Home Assistant** badge above to open this repository in
   your Home Assistant instance.
2. Follow the prompts to add the repository as an **Integration** and install
   **Routine Chores**.
3. Restart Home Assistant if prompted, then follow [Usage](#usage) to add your
   first person.

You can also open **Settings → Marketplace** and add
`https://github.com/jdonofrio728/routine-chores` as a custom integration
repository.

### HACS (Home Assistant 2026.10 and older)

1. HACS → ⋮ → Custom repositories.
2. Add `https://github.com/jdonofrio728/routine-chores` with category
   *Integration*.
3. Install **Routine Chores**, then restart Home Assistant.

### Manual

Copy `custom_components/routine_chores/` into the `custom_components/` folder
of your Home Assistant configuration, then restart.

## Development and testing

Run the Home Assistant integration tests and frontend checks locally:

```sh
uv venv .venv
uv pip install --python .venv/bin/python -r requirements_test.txt
.venv/bin/python -m pytest
npm ci
npm run build
```

The backend tests cover config flows, entry migration, switch restore/reset
behavior, all-done sensor summaries, TODO cleanup and per-item rewards, shared
chore claiming and reward transfers, and coin ledger/reward behavior. CI runs these checks on pushes and pull requests,
verifies that the committed card bundle matches its source, and validates the
repository with HACS and hassfest.

## Usage

1. Settings → Devices & Services → Add Integration → **Routine Chores**.
2. Choose what to add:
   - **Person** — pick the person from the dropdown, optionally link a TODO
     list, and optionally add a first chore with its weekday schedule and time
     of day right away.
   - **Shared chores** — link one dedicated Home Assistant TODO list whose
     pending items can be claimed. Only one shared entry can exist, and its list
     cannot also be linked to a person.
   - **'All chores done' sensor** — the global sensor across everyone. Only
     one can exist.
3. To add more chores, open the person's entry and click **Configure**:
   - **Link a TODO list** — select or clear the person's Home Assistant TODO
     list. Only the routine dashboard displays TODO items. At local midnight,
     completed items on linked lists are removed; incomplete items are
     unchanged. Use a daily list, since completed items are deleted.
   - **Add a chore** — name + days + time of day. The same name can be used
     in different time-of-day groups (for example, Morning and Evening), with
     independent completion switches; duplicate names within one group are
     rejected.
   - **Remove chores** — multi-select; removed chore switches are removed too.
    - **Edit a chore** — rename, reschedule, or change its time-of-day group; the
      entity keeps its history and "done today" state across edits.

## Coins and transaction history

Each person has a `sensor.<person>_coins` balance entity attached to their
Routine Chores device. Home Assistant's History view can graph the balance;
the integration also keeps a separate persistent ledger so each change retains
its timestamp, amount, reason, and resulting balance.

At **23:59:59 local time**, the integration checks the day before the chore
switches reset. A person earns **1 coin** only when at least one routine chore
was scheduled and all such chores were marked done. Linked TODO items are
excluded from this daily bonus. If Home Assistant is offline at the cutoff, the
automatic reward is skipped.

The following Home Assistant actions can be used in automations or scripts:

- `routine_chores.add_coins` — positive whole-number amount, person, and reason.
- `routine_chores.spend_coins` — positive whole-number amount, person, and
  reason. The action fails if the person would have a negative balance.
- `routine_chores.backfill_daily_bonus` — person and a past local date in
  `YYYY-MM-DD` format. This records the fixed one-coin bonus once for a day
  with scheduled chores; it does not verify completion, so use it to manually
  backfill a missed eligible day.
- `routine_chores.create_todo` — person, a non-empty item name, and an optional
  non-negative whole-number coin value (default `0`). It creates a pending item
  on the person's linked TODO list and can return its provider UID, TODO entity,
  configured coin value, and whether an idempotency key reused an earlier
  result.
- `routine_chores.set_todo_coins` — person, TODO item UID, and a non-negative
  whole-number coin value. Use `0` to clear a reward. Rewards can only be
  assigned to pending items, and the list must be linked to exactly one enabled
  Routine Chores person so its coin account is unambiguous.
- `routine_chores.create_shared_todo` — item name and optional coin value;
  creates a pending item on the configured shared list.
- `routine_chores.set_shared_todo_coins` — shared item UID and coin value; `0`
  clears the value.
- `routine_chores.claim_shared_todo` — person and shared item UID; moves the
  item and its reward to that person's linked TODO list and can return the new
  provider UID, destination list, coin value, and original shared UID.

Example:

```yaml
actions:
  - action: routine_chores.add_coins
    data:
      person: person.alex
      amount: 2
      reason: Helped with an extra task
```

### TODO item rewards

Create a pending item and optionally assign its completion reward in one action:

```yaml
action: routine_chores.create_todo
data:
  person: person.jacob
  item: "Sweep lemon tree mess"
  coins: 2
  idempotency_key: "bible-plan:household-plan:2027-01-12"
response_variable: created_todo
```

The optional response contains:

```yaml
created_todo:
  item_uid: "provider-generated-uid"
  todo_entity: todo.jacob
  coins: 2
  reused: false
```

`idempotency_key` is optional. Give each logical TODO a stable key and reuse it
when retrying that creation (for example, a plan ID plus the reading date).
Keys are scoped to the person's linked TODO list. A repeat with the same key,
item, and coin value returns the original UID without adding another item; its
response has `reused: true`. Reusing a key with a different item or coin value
fails. Keep the key unique per intended TODO. The key record is retained even if
the TODO is later removed, so a delayed retry does not recreate it.

Omit `coins`, or set it to `0`, to create an item without reward metadata. A
positive value is stored against the new item UID; it does **not** add coins
immediately. The normal completion reconciliation awards them later. Rewarded
creation requires the list to be linked to exactly one enabled Routine Chores
person, just like explicit reward assignment.

Because native `todo.add_item` does not return a UID, the action compares full
list snapshots before and after creation and requires exactly one new UID. If it
finds zero or multiple new UIDs, it raises an error rather than guessing; the
item may already exist. When an idempotency key is supplied, Routine Chores
persists a creation intent before calling the TODO provider and saves the
identified UID, key, and optional reward together. A retry can recover a
matching item from that intent. Because the TODO provider and Routine Chores
storage cannot commit atomically, an interrupted or provider-inconsistent
creation can still have an uncertain outcome; the key prevents ordinary retries
from creating duplicates, but is not a provider-level exactly-once guarantee.
Without an idempotency key, creation retains its prior behavior. If an
unkeyed TODO is created but saving its reward fails, retry assignment with
`routine_chores.set_todo_coins` instead of creating a duplicate.

Alternatively, create items with Home Assistant's normal `todo.add_item` action,
use `todo.get_items` to obtain the provider-assigned `uid`, and assign an optional
reward separately:

```yaml
action: routine_chores.set_todo_coins
data:
  person: person.alex
  item_uid: "provider-generated-uid"
  coins: 2
```

Completing a rewarded item records a transaction such as **+2 coins — Completed
TODO: Empty dishwasher**, whether completion happens in the routine dashboard,
native Home Assistant, or an automation. Each item UID is paid only once:
reopening and recompleting it neither removes nor repeats the reward. Changing
or clearing its configured value never changes an existing transaction. If HA
was offline during completion, reconciliation awards the item on restart when
the completed item is still available. An item completed and deleted before HA
can observe it cannot be rewarded automatically.

Rewards are stored separately from the TODO provider, keyed by the list's
stable entity-registry ID and item UID. Metadata for deleted items is pruned
after a successful full-list read; ledger history is retained. There are no
reward-editing controls in the dashboard, and the creation and assignment actions
perform no administrator check—this follows the integration's trusted-household
security model.

The ledger card can live on its own dashboard tab. Its person picker and palette
behavior match the routine dashboard; custom per-person colors are configured
separately on each card. Selecting **All** shows each person's balance
separately and a combined, person-labeled transaction stream. Older
transactions are paginated.

```yaml
type: custom:routine-chores-ledger-card
title: Coin History
page_size: 20
```

The Coin Ledger visual editor provides the same person filter and palette
choices as the Routine Chores card. `page_size` controls how many transactions
are fetched at a time (1–100); older entries load on demand.

## Shared chores and claiming

Add a **Shared chores** entry and select a dedicated Home Assistant TODO list.
The list must not be linked to any Routine Chores person. Unlike personal TODO
lists, Routine Chores never removes its completed items or pays rewards directly
from it.

Create a shared item with an optional reward:

```yaml
action: routine_chores.create_shared_todo
data:
  item: "Empty the dishwasher"
  coins: 2
response_variable: created_shared_todo
```

For quick creation from a dashboard, add the standalone **Add Shared Chore**
card:

```yaml
type: custom:routine-chores-add-shared-card
title: Add Shared Chore
```

The form discovers the configured shared TODO list and provides a chore-name
field, an optional non-negative whole-number coin value, and an **Add chore**
button. It trims the name, prevents duplicate submissions while the action is
running, and supports Enter-to-submit. Successful submissions clear the name,
reset coins to `0`, and return focus to the name field. Errors preserve the
entered values. If no shared list is configured, the card explains how to add
one instead of showing an unusable form. Its visual editor supports the optional
title.

You can also use native `todo.add_item`, obtain the UID with `todo.get_items`,
and assign a value with `routine_chores.set_shared_todo_coins`. The dashboard
has no reward-editing controls after creation.

Add the standalone **Shared Chores** claiming card:

```yaml
type: custom:routine-chores-shared-card
title: Shared Chores
persons:
  - Alex
  - Sam
person_colors:
  Alex: ocean
  Sam: rose
```

The card shows pending shared items and read-only **🪙 N** badges. Select a
person, then select **Claim**. In **All** mode the list remains visible, but a
person must be selected before claiming. The destination person needs a linked
personal TODO list that is not shared with another enabled person.

Claiming copies the item name, stores any reward against the new personal item
UID, and then removes the shared original. The response includes `item_uid`,
`todo_entity`, `coins`, and `shared_item_uid`. Claiming itself awards nothing;
completing the personal item uses the normal one-time TODO payout and midnight
cleanup. Simultaneous claims are serialized so only one personal copy is created.

TODO providers do not offer an atomic cross-list move. If destination creation
or reward persistence fails, the shared original remains and the error warns
you to check for a destination copy before retrying. If the copy succeeds but
the original cannot be removed, the error includes the new UID and explicitly
warns not to claim it again; remove the shared original manually in that case.

## Missed chore days

Each person has a `sensor.<person>_missed_chore_days` entity attached to their
Routine Chores device. At **23:59:59 local time**, the same finalization pass
that checks the daily coin bonus records one missed day when at least one
routine chore was scheduled and any scheduled chore was incomplete. Days with
no scheduled chores are excluded, multiple incomplete chores still count as
only one day, and linked TODO items never participate.

The sensor state is the number of missed days since the last reset. Its
attributes include `all_time_total`, `last_missed_date`, and `reset_at` when
available. Records contain only the stable person ID and missed date—not which
chores were incomplete—and are retained across restarts. Recording the same
person and date more than once has no effect.

Use the `routine_chores.reset_missed_days` action with a `person` entity to set
the visible counter back to zero. Resetting retains the all-time history and
prevents an older date from being counted again if finalization is retried.

Missed-day tracking begins when this feature is installed; existing history is
not backfilled. If Home Assistant is offline at the cutoff, that date is left
uncounted because completion cannot be reconstructed reliably after the chore
switches reset. Manually backfilling a daily coin does not change missed-day
history.

## Dashboard card

The integration ships four Lovelace cards. **Routine Chores** shows **one
widget per person**: today's chores as tappable chips (tap to mark done /
not done), a per-person "done" counter, and — on chores not scheduled today —
they're greyed out with a tooltip explaining their full weekly schedule.

Set `layout: routine` to use the tablet-friendly layout inspired by the
reference image. It shows a date, an All/person selector, completion progress,
time-of-day filter pills, and large chore rows grouped into Morning, Evening,
and All Day. Selecting a pill hides the other groups; selecting it again shows
all groups. Chore progress includes chores only. The default `people` layout is
unchanged for existing dashboards.

The routine layout also has a separate **TODO** section for the linked lists.
Pending and completed items stay visible (completed items are checked); the
TODO filter pill can show that section by itself. Optional rewards appear as
read-only **🪙 N** badges; rewards are managed only through the action above.
At local midnight, completed items are reconciled for rewards and then removed
from linked lists, while incomplete items stay unchanged. The linked list's
Home Assistant integration must support deleting completed items for the
cleanup to succeed.

```yaml
type: custom:routine-chores-card
title: Chores
layout: routine
```

For a dedicated tablet screen, place the card alone in a panel view:

```yaml
views:
  - title: Routines
    path: routines
    type: panel
    cards:
      - type: custom:routine-chores-card
        layout: routine
```

### Card options

All options are editable in the dashboard's **visual card editor** (opened
by double-clicking the card or clicking ⋮ → *Edit*). The `persons`
multi-select is populated automatically from your Routine Chores people.
The same options can be set in YAML:

| Option             | Default | Description                                                                 |
| ------------------ | ------- | --------------------------------------------------------------------------- |
| `title`            | *(none)*| Optional card header.                                                        |
| `layout`           | `people` | `people` keeps the original widgets; `routine` shows the grouped tablet dashboard. |
| `hide_unscheduled` | `false` | In `people` layout, `false` greys off-day chores; `true` hides them. Ignored by `routine`, which shows only today's chores. |
| `persons`          | *(all)* | Optional list of person names to include in either layout.                   |
| `person_colors`    | *(automatic)* | Optional per-person palettes in either layout. Choose `ocean`, `rose`, `sunshine`, `violet`, `forest`, or `sky`; unset people get distinct colors automatically. |

```yaml
type: custom:routine-chores-card
title: Chores
layout: people
hide_unscheduled: false
persons:
  - Alex
  - Sam
person_colors:
  Alex: ocean
  Sam: rose
```

The visual editor provides a palette selector for each Routine Chores person.
The palette tints the person's widget and chore chips in the `people` layout,
and colors their avatar indicator and chore rows in the `routine` layout.
The Coin Ledger and Shared Chores cards provide the same palette settings and
person picker. The Shared Chores editor supports its title, person filter, and
palettes; claiming is described in [Shared chores and claiming](#shared-chores-and-claiming).
The Add Shared Chore editor supports only its optional title.

### Installing the card (usually automatic)

The compiled card is served by the integration itself at
`/routine_chores/routine-chores-card.js`, and the Lovelace **resource** is
registered automatically when you (re)start Home Assistant with the
integration loaded (storage-managed dashboards, the default). Its URL is
version-stamped (`/routine_chores/routine-chores-card.js?v=0.6.1`), and each
release updates the resource in place so browsers can't keep an old copy of
the module cached.

If your dashboards are YAML-managed — or registration was not possible, see
the HA log for a notice — add the resource once by hand:

1. Settings → Dashboards → ⋮ → **Resources** → **Add resource**.
2. URL: `/routine_chores/routine-chores-card.js?v=0.6.1` (the version suffix
   can be omitted; for YAML-managed resources, update it when upgrading), type
   **JavaScript module**.

Because Home Assistant is a single-page app, a module stays loaded in the
browser tab until the page is refreshed. After updating the integration, do a
full browser reload (Ctrl+Shift+R) — restarting HA alone is not enough.

### Troubleshooting: "Visual editor not supported"

This means the browser is still executing an older copy of the card bundle
(the pre-editor build). Check, in order:

1. Confirm the file on the HA host is the new one — it must contain the
   string `hui-tile-card`:
   `grep -c hui-tile-card /config/custom_components/routine_chores/frontend/dist/routine-chores-card.js`
   (a `0` means the `frontend/dist` folder wasn't copied over).
2. Restart Home Assistant and look for
   `Updated Lovelace resource to /routine_chores/routine-chores-card.js?v=…`
   in the log.
3. Hard-refresh the browser (Ctrl+Shift+R), then check in the browser console:
   `typeof customElements.get("routine-chores-card")?.getConfigElement`
   must print `"function"`.
4. Reopen the card editor — the form should appear.

### Behavior details

- Greyed-out (off-day) chores are **not tappable**: the backend marks the
  switch unavailable on non-scheduled days, so toggling would just error.
- The card recomputes "scheduled today" locally each minute, so the display
  switches over correctly at local midnight without waiting for entity
  updates.
- People with nothing scheduled today still get their widget, showing
  "Nothing scheduled today" so the layout stays stable.

## Example automation

```yaml
automation:
  - alias: "Alex's chores all done"
    trigger:
      - platform: state
        entity_id: binary_sensor.alex_all_chores_done
        to: "on"
    action:
      - service: notify.persistent_notification
        data:
          title: "Chores"
          message: "Alex has finished all of today's chores! 🎉"
```

## Notes & behavior details

- **Day matching** uses local time (`homeassistant.util.dt.now()`); Monday is
  the first day of the week.
- **Midnight reset**: switches turn off at 00:00 local time; the binary sensors
  recompute just after midnight as well.
- **Restart handling**: a chore counts as "done today" after a restart only if
  it was on and its `last_done_date` attribute matches today, so a chore
  completed yesterday never carries over.
- **Person link**: entries are tied to the person's registry ID, so renaming
  the person entity in HA does not break anything.
- **Unavailable switches**: on non-scheduled days a chore's switch is
  unavailable, so it cannot be turned on from the UI or automations. Remove a
  day from the chore's schedule (or the chore itself) if you need it
  year-round.
- **Upgrading from 0.1.x**: the old per-chore entries (type `chore`) are no
  longer supported — delete them and re-add each person.

## License

MIT
