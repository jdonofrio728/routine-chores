/** Photo-inspired, touch-friendly routine dashboard layout. */

import { LitElement, css, html } from "lit";
import type { PersonView, TimeOfDayKey } from "./data";
import type { HomeAssistant } from "./ha";
import {
  PERSON_COLOR_PALETTES,
  personColorForIndex,
  type PersonColorScheme,
} from "./person-colors";
import "./chore-chip";

const TIME_GROUPS: Array<{
  key: TimeOfDayKey;
  label: string;
  icon: string;
}> = [
  { key: "morning", label: "Morning", icon: "☀️" },
  { key: "evening", label: "Evening", icon: "🌙" },
  { key: "all_day", label: "All Day", icon: "✨" },
];

export class RoutineDashboard extends LitElement {
  static properties = {
    hass: { attribute: false },
    people: { attribute: false },
    personColorSchemes: { attribute: false },
    _selectedPersonId: { state: true },
    _activeGroup: { state: true },
  };

  hass?: HomeAssistant;
  people: PersonView[] = [];
  personColorSchemes = new Map<string, PersonColorScheme>();
  private _selectedPersonId = "all";
  private _activeGroup: TimeOfDayKey | null = null;

  static styles = css`
    :host {
      display: block;
      color: var(--primary-text-color);
      --routine-accent: var(--routine-chores-accent, #70b9ba);
      --routine-accent-soft: var(--routine-chores-accent-soft, #e5f4f2);
      --routine-sun: var(--routine-chores-sun, #e3bd22);
    }
    .dashboard {
      overflow: clip;
      border-radius: var(--ha-card-border-radius, 18px);
      background: var(--card-background-color, var(--ha-card-background, white));
    }
    .overview {
      padding: 18px 18px 16px;
    }
    .date-row {
      display: flex;
      align-items: center;
      gap: 12px;
      margin-bottom: 18px;
      font-size: 1.15em;
    }
    .date {
      font-weight: 600;
    }
    .today {
      padding: 4px 11px;
      border-radius: 14px;
      background: var(--secondary-background-color, #f1f3f4);
      color: var(--secondary-text-color);
      font-size: 0.9em;
    }
    .people {
      display: flex;
      gap: 16px;
      overflow-x: auto;
      margin: 0 -4px 16px;
      padding: 4px 4px 8px;
      scrollbar-width: thin;
    }
    .person-choice {
      display: flex;
      flex: 0 0 68px;
      flex-direction: column;
      align-items: center;
      gap: 6px;
      padding: 0;
      border: 0;
      background: transparent;
      color: var(--secondary-text-color);
      font: inherit;
      cursor: pointer;
    }
    .avatar {
      display: grid;
      width: 56px;
      height: 56px;
      place-items: center;
      overflow: hidden;
      border: 3px solid var(--person-accent, var(--routine-accent));
      border: 3px solid color-mix(
        in srgb,
        var(--person-accent, var(--routine-accent)) 45%,
        var(--secondary-background-color, #eef1f1)
      );
      border-radius: 50%;
      background: var(--secondary-background-color, #eef1f1);
      background: color-mix(
        in srgb,
        var(--person-accent, var(--routine-accent)) 18%,
        var(--secondary-background-color, #eef1f1)
      );
      color: var(--primary-text-color);
      font-size: 1.1em;
      font-weight: 600;
    }
    .avatar img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
    .person-choice.selected {
      color: var(--primary-text-color);
      font-weight: 600;
    }
    .person-choice.selected .avatar {
      border-color: var(--person-accent, var(--routine-accent));
      box-shadow: 0 0 0 2px color-mix(in srgb, var(--person-accent, var(--routine-accent)) 30%, transparent);
    }
    .person-name {
      width: 100%;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      text-align: center;
      font-size: 0.85em;
    }
    .progress-row {
      display: flex;
      align-items: center;
      gap: 12px;
    }
    .progress-track {
      position: relative;
      flex: 1;
      height: 24px;
      overflow: hidden;
      border-radius: 16px;
      background: var(--routine-accent-soft);
    }
    .progress-fill {
      height: 100%;
      min-width: 0;
      border-radius: inherit;
      background: var(--routine-accent);
      transition: width 180ms ease;
    }
    .progress-label {
      position: absolute;
      inset: 0;
      display: grid;
      place-items: center;
      color: var(--primary-text-color);
      font-weight: 600;
      font-variant-numeric: tabular-nums;
    }
    .progress-text {
      min-width: 46px;
      color: var(--secondary-text-color);
      font-size: 0.9em;
      text-align: right;
      white-space: nowrap;
    }
    .groups {
      padding: 16px 18px 24px;
      background: var(--routine-chores-page-background, var(--secondary-background-color, #f2f7f6));
    }
    .group-nav {
      position: sticky;
      z-index: 1;
      top: 0;
      display: flex;
      justify-content: space-between;
      gap: 8px;
      margin: -4px -4px 24px;
      padding: 4px;
      background: var(--routine-chores-page-background, var(--secondary-background-color, #f2f7f6));
    }
    .group-pill {
      display: inline-flex;
      min-height: 42px;
      align-items: center;
      justify-content: center;
      gap: 7px;
      padding: 7px 12px;
      border: 1px solid transparent;
      border-radius: 24px;
      background: var(--card-background-color, white);
      color: var(--primary-text-color);
      font: inherit;
      white-space: nowrap;
      cursor: pointer;
    }
    .group-pill[aria-pressed="true"] {
      border-color: var(--routine-accent);
      box-shadow: 0 0 0 1px var(--routine-accent);
    }
    .group-pill .icon {
      color: var(--routine-sun);
      font-size: 1.1em;
    }
    .group {
      scroll-margin-top: 58px;
      margin-top: 26px;
    }
    .group:first-of-type {
      margin-top: 0;
    }
    .group h2 {
      display: flex;
      align-items: center;
      gap: 10px;
      margin: 0 0 12px;
      font-size: 1.05em;
      font-weight: 500;
    }
    .group h2 .icon {
      color: var(--routine-accent);
      font-size: 1.2em;
    }
    .chores {
      display: grid;
      gap: 10px;
    }
    .empty {
      padding: 12px 4px;
      color: var(--secondary-text-color);
      font-size: 0.92em;
    }
    @media (max-width: 420px) {
      .overview {
        padding: 14px 12px;
      }
      .groups {
        padding: 14px 12px 20px;
      }
      .group-pill {
        gap: 4px;
        padding-inline: 8px;
        font-size: 0.88em;
      }
      .person-choice {
        flex-basis: 60px;
      }
      .avatar {
        width: 50px;
        height: 50px;
      }
    }
    @media (prefers-reduced-motion: reduce) {
      *, *::before, *::after {
        scroll-behavior: auto !important;
        transition-duration: 0.01ms !important;
      }
    }
  `;

  private _dateLabel(): string {
    return new Intl.DateTimeFormat(undefined, {
      month: "short",
      day: "numeric",
    }).format(new Date());
  }

  private _allSelected(): boolean {
    return (
      this._selectedPersonId === "all" ||
      !this.people.some((person) => person.deviceId === this._selectedPersonId)
    );
  }

  private _selectedPeople(): PersonView[] {
    if (this._allSelected()) return this.people;
    const selected = this.people.find(
      (person) => person.deviceId === this._selectedPersonId
    );
    return selected ? [selected] : this.people;
  }

  private _todayChores() {
    const all = this._allSelected();
    return this._selectedPeople().flatMap((person) =>
      person.todaysChores.map((chore) => ({
        person,
        chore: {
          ...chore,
          name: all ? `${person.name}: ${chore.name}` : chore.name,
        },
      }))
    );
  }

  private _personPalette(person: PersonView) {
    const index = this.people.findIndex(
      (candidate) => candidate.deviceId === person.deviceId
    );
    const scheme =
      this.personColorSchemes.get(person.deviceId) ??
      personColorForIndex(index < 0 ? 0 : index);
    return PERSON_COLOR_PALETTES[scheme] ?? PERSON_COLOR_PALETTES.ocean;
  }

  private _initials(name: string): string {
    return name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0] ?? "")
      .join("")
      .toLocaleUpperCase();
  }

  private _selectPerson(deviceId: string): void {
    this._selectedPersonId = deviceId;
  }

  private _toggleGroup(key: TimeOfDayKey): void {
    this._activeGroup = this._activeGroup === key ? null : key;
  }

  protected render() {
    const people = this.people;
    const allSelected = this._allSelected();
    const chores = this._todayChores();
    const done = chores.filter(({ chore }) => chore.done).length;
    const progress = chores.length > 0 ? (done / chores.length) * 100 : 0;

    return html`
      <div class="dashboard">
        <div class="overview">
          <div class="date-row">
            <span class="date">${this._dateLabel()}</span>
            <span class="today">Today</span>
          </div>

          <div class="people" role="group" aria-label="Choose a person">
            <button
              class="person-choice ${allSelected ? "selected" : ""}"
              aria-pressed=${allSelected}
              @click=${() => this._selectPerson("all")}
            >
              <span class="avatar">All</span>
              <span class="person-name">All</span>
            </button>
            ${people.map((person) => {
              const palette = this._personPalette(person);
              return html`
                <button
                  class="person-choice ${this._selectedPersonId === person.deviceId ? "selected" : ""}"
                  style=${`--person-accent: ${palette.accent}`}
                  aria-pressed=${this._selectedPersonId === person.deviceId}
                  @click=${() => this._selectPerson(person.deviceId)}
                >
                  <span class="avatar">
                    ${person.avatarUrl
                      ? html`<img src=${person.avatarUrl} alt="" />`
                      : this._initials(person.name)}
                  </span>
                  <span class="person-name">${person.name}</span>
                </button>
              `;
            })}
          </div>

          <div class="progress-row">
            <div
              class="progress-track"
              role="progressbar"
              aria-label="Chore completion"
              aria-valuemin="0"
              aria-valuemax=${chores.length}
              aria-valuenow=${done}
            >
              <div class="progress-fill" style=${`width: ${progress}%`}></div>
              <span class="progress-label">${done}/${chores.length}</span>
            </div>
            <span class="progress-text">${done} of ${chores.length}</span>
          </div>
        </div>

        <div class="groups">
          <nav class="group-nav" aria-label="Filter chores by time of day">
            ${TIME_GROUPS.map(
              (group) => html`
                <button
                  class="group-pill"
                  aria-pressed=${this._activeGroup === group.key}
                  @click=${() => this._toggleGroup(group.key)}
                >
                  <span class="icon" aria-hidden="true">${group.icon}</span>
                  ${group.label}
                </button>
              `
            )}
          </nav>

          ${TIME_GROUPS.filter(
            (group) => this._activeGroup === null || this._activeGroup === group.key
          ).map((group) => {
            const grouped = chores.filter(({ chore }) => chore.timeOfDay === group.key);
            return html`
              <section class="group" data-category=${group.key}>
                <h2>
                  <span class="icon" aria-hidden="true">${group.icon}</span>
                  ${group.label}
                </h2>
                ${grouped.length > 0
                  ? html`
                      <div class="chores">
                        ${grouped.map(
                          ({ chore, person }) => html`
                            <rc-chore-chip
                              .hass=${this.hass}
                              .chore=${chore}
                              style=${`--person-accent: ${this._personPalette(person).accent}`}
                              mode="row"
                            ></rc-chore-chip>
                          `
                        )}
                      </div>
                    `
                  : html`<div class="empty">No ${group.label.toLocaleLowerCase()} chores today</div>`}
              </section>
            `;
          })}
        </div>
      </div>
    `;
  }
}

if (!customElements.get("rc-routine-dashboard")) {
  customElements.define("rc-routine-dashboard", RoutineDashboard);
}
