# Routine Chores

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
  list at local midnight; incomplete items are left alone.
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
  chores scheduled today contribute to these totals. A person's sensor may
  expose the linked TODO entity ID for dashboard discovery, but never TODO
  item state or completion.
- The bundled **dashboard card** (`routine-chores-card`) includes both the
  original people-widget layout and a touch-friendly routine dashboard with
  chores grouped by time of day — see [Dashboard card](#dashboard-card).

## Installation

### HACS (custom repository)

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
behavior, and all-done sensor summaries. CI runs these checks on pushes and
pull requests and verifies that the committed card bundle matches its source.

## Usage

1. Settings → Devices & Services → Add Integration → **Routine Chores**.
2. Choose what to add:
   - **Person** — pick the person from the dropdown, optionally link a TODO
     list, and optionally add a first chore with its weekday schedule and time
     of day right away.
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

## Dashboard card

The integration ships a Lovelace card, **Routine Chores**, that shows **one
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
TODO filter pill can show that section by itself. At local midnight, completed
items are removed from linked lists, while incomplete items stay unchanged.
The linked list's Home Assistant integration must support deleting completed
items for the cleanup to succeed.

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

### Installing the card (usually automatic)

The compiled card is served by the integration itself at
`/routine_chores/routine-chores-card.js`, and the Lovelace **resource** is
registered automatically when you (re)start Home Assistant with the
integration loaded (storage-managed dashboards, the default). Its URL is
version-stamped (`/routine_chores/routine-chores-card.js?v=0.3.3`), and each
release updates the resource in place so browsers can't keep an old copy of
the module cached.

If your dashboards are YAML-managed — or registration was not possible, see
the HA log for a notice — add the resource once by hand:

1. Settings → Dashboards → ⋮ → **Resources** → **Add resource**.
2. URL: `/routine_chores/routine-chores-card.js?v=0.3.3` (the version suffix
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
