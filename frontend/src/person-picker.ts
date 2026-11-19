/** Shared person picker used by the routine dashboard and coin ledger card. */

import { LitElement, css, html, nothing } from "lit";
import type { PersonView } from "./data";
import {
  PERSON_COLOR_PALETTES,
  personColorForIndex,
  type PersonColorScheme,
} from "./person-colors";

export class RoutinePersonPicker extends LitElement {
  static properties = {
    people: { attribute: false },
    personColorSchemes: { attribute: false },
    selectedPersonId: { attribute: false },
  };

  people: PersonView[] = [];
  personColorSchemes = new Map<string, PersonColorScheme>();
  selectedPersonId = "all";

  static styles = css`
    :host {
      display: block;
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
      border: 3px solid color-mix(
        in srgb,
        var(--person-accent, var(--routine-accent, #70b9ba)) 45%,
        var(--secondary-background-color, #eef1f1)
      );
      border-radius: 50%;
      background: color-mix(
        in srgb,
        var(--person-accent, var(--routine-accent, #70b9ba)) 18%,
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
      border-color: var(--person-accent, var(--routine-accent, #70b9ba));
      box-shadow: 0 0 0 2px color-mix(
        in srgb,
        var(--person-accent, var(--routine-accent, #70b9ba)) 30%,
        transparent
      );
    }
    .person-name {
      width: 100%;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      text-align: center;
      font-size: 0.85em;
    }
    @media (max-width: 420px) {
      .person-choice {
        flex-basis: 60px;
      }
      .avatar {
        width: 50px;
        height: 50px;
      }
    }
  `;

  private _allSelected(): boolean {
    return (
      this.selectedPersonId === "all" ||
      !this.people.some((person) => person.deviceId === this.selectedPersonId)
    );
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

  private _selectPerson(personId: string): void {
    this.dispatchEvent(
      new CustomEvent("person-selected", {
        detail: { personId },
        bubbles: true,
        composed: true,
      })
    );
  }

  protected render() {
    if (this.people.length === 0) return nothing;
    const allSelected = this._allSelected();
    return html`
      <div class="people" role="group" aria-label="Choose a person">
        <button
          class="person-choice ${allSelected ? "selected" : ""}"
          aria-pressed=${allSelected}
          @click=${() => this._selectPerson("all")}
        >
          <span class="avatar">All</span>
          <span class="person-name">All</span>
        </button>
        ${this.people.map((person) => {
          const index = this.people.findIndex(
            (candidate) => candidate.deviceId === person.deviceId
          );
          const scheme =
            this.personColorSchemes.get(person.deviceId) ??
            personColorForIndex(index < 0 ? 0 : index);
          const palette = PERSON_COLOR_PALETTES[scheme] ?? PERSON_COLOR_PALETTES.ocean;
          const selected = this.selectedPersonId === person.deviceId;
          return html`
            <button
              class="person-choice ${selected ? "selected" : ""}"
              style=${`--person-accent: ${palette.accent}`}
              aria-pressed=${selected}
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
    `;
  }
}

if (!customElements.get("rc-person-picker")) {
  customElements.define("rc-person-picker", RoutinePersonPicker);
}
