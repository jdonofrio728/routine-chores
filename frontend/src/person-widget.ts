/**
 * <rc-person-widget> — one person's chores, grouped as a widget.
 *
 * Header: person name + a "done/total" progress line for today's chores.
 * Below: every chore as a chip. Chores not scheduled today are greyed out
 * (or omitted when the card's `hide_unscheduled` option is set).
 */

import { LitElement, css, html, nothing } from "lit";
import "./chore-chip"; // registers <rc-chore-chip>
import type { PersonView } from "./data";
import type { HomeAssistant } from "./ha";
import { PERSON_COLOR_PALETTES, type PersonColorScheme } from "./person-colors";

export class PersonWidget extends LitElement {
  static properties = {
    hass: { attribute: false },
    person: { attribute: false },
    hideUnscheduled: { type: Boolean },
    colorScheme: { type: String },
  };

  hass?: HomeAssistant;
  person?: PersonView;
  hideUnscheduled = false;
  colorScheme: PersonColorScheme = "ocean";

  static styles = css`
    :host {
      display: block;
    }
    .person {
      padding: 10px 16px 10px 12px;
      border-inline-start: 4px solid var(--person-accent, var(--primary-color));
      border-top: 1px solid var(--divider-color, rgba(0, 0, 0, 0.12));
      background: var(--card-background-color, transparent);
      background: color-mix(
        in srgb,
        var(--person-accent, var(--primary-color)) 12%,
        var(--card-background-color, #fff)
      );
    }
    :host(:first-child) .person {
      border-top: none;
    }
    header {
      display: flex;
      align-items: baseline;
      justify-content: space-between;
      gap: 8px;
      margin-bottom: 8px;
    }
    .name {
      font-weight: 500;
      font-size: 1em;
    }
    .progress {
      color: var(--secondary-text-color);
      font-size: 0.85em;
      white-space: nowrap;
    }
    .progress.complete {
      color: var(--success-color, #43a047);
    }
    .chips {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
    }
    .empty {
      color: var(--secondary-text-color);
      font-size: 0.9em;
      font-style: italic;
    }
  `;

  protected render() {
    const person = this.person;
    if (!person) return nothing;

    const visible = this.hideUnscheduled
      ? person.chores.filter((c) => c.scheduledToday)
      : person.chores;
    const palette = PERSON_COLOR_PALETTES[this.colorScheme] ?? PERSON_COLOR_PALETTES.ocean;

    let progress: unknown = nothing;
    if (person.todaysChores.length === 0) {
      progress = html`<span class="progress">Nothing scheduled today</span>`;
    } else if (person.doneCount === person.todaysChores.length) {
      progress = html`<span class="progress complete">All done ✓</span>`;
    } else {
      progress = html`<span class="progress">${person.doneCount} of ${person.todaysChores.length} done</span>`;
    }

    return html`
      <div class="person" style=${`--person-accent: ${palette.accent}`}>
        <header>
          <span class="name">${person.name}</span>
          ${progress}
        </header>
        ${visible.length > 0
          ? html`
              <div class="chips">
                ${visible.map(
                  (chore) => html`
                    <rc-chore-chip .hass=${this.hass} .chore=${chore}></rc-chore-chip>
                  `
                )}
              </div>
            `
          : html`<div class="empty">No chores to show today</div>`}
      </div>
    `;
  }
}

if (!customElements.get("rc-person-widget")) {
  customElements.define("rc-person-widget", PersonWidget);
}
