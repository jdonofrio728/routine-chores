/**
 * <routine-chores-card> — the Lovelace card.
 *
 * Renders one widget per Routine Chores person device. Options (YAML or
 * dashboard UI editor):
 *
 *   type: custom:routine-chores-card
 *   title: Chores              # optional header
 *   hide_unscheduled: false    # true hides off-day chores; default greys them
 *   persons:                   # optional filter, matched against device names
 *     - Alex
 *   person_colors:             # optional people-layout accent palettes
 *     Alex: ocean
 */

import { LitElement, css, html, nothing } from "lit";
import { collectPeople } from "./data";
import type { CardConfig, HomeAssistant } from "./ha";
import {
  isPersonColorScheme,
  personColorForIndex,
  type PersonColorScheme,
} from "./person-colors";
import "./card-editor"; // registers <routine-chores-card-editor>
import { getEditorElement } from "./card-editor";
import "./person-widget";
import "./routine-dashboard";

export class RoutineChoresCard extends LitElement {
  static properties = {
    hass: { attribute: false },
    config: { attribute: false },
  };

  hass?: HomeAssistant;
  config?: CardConfig;

  private _lastDay: string = "";
  private _dayTimer?: number;

  static styles = css`
    :host {
      display: block;
      color: var(--primary-text-color);
    }
    ha-card {
      overflow: visible; /* tooltips may extend past the card edge */
    }
    .card-header {
      padding: 12px 16px 0;
      font-size: 1.05em;
      font-weight: 500;
    }
    .warning {
      padding: 16px;
      color: var(--warning-color, #ff9800);
      font-size: 0.9em;
    }
  `;

  /** Called by Home Assistant when the card is added to a dashboard. */
  setConfig(config: CardConfig): void {
    if (!config || typeof config !== "object") {
      throw new Error("Invalid configuration");
    }
    this.config = config;
  }

  /** Element shown in the dashboard's visual card editor. */
  static async getConfigElement(): Promise<HTMLElement> {
    return getEditorElement();
  }

  /**
   * Starter config when the card is picked from the picker — without the
   * `type` key; Home Assistant adds it.
   */
  static getStubConfig(): Partial<CardConfig> {
    return {};
  }

  /**
   * Rough masonry-view height estimate: one unit ≈ 50 px.
   */
  getCardSize(): number {
    const people = this.hass
      ? collectPeople(this.hass, this.config?.persons)
      : [];
    if (this.config?.layout === "routine") {
      const chores = people.reduce(
        (count, person) => count + person.todaysChores.length,
        0
      );
      return Math.max(8, 6 + chores * 1.5);
    }
    return Math.max(3, 2 + people.length * 2);
  }

  connectedCallback(): void {
    super.connectedCallback();
    // "Scheduled today" is computed against the local day, so re-check each
    // minute and re-render once the day rolls over (e.g. midnight).
    this._lastDay = this._currentDay();
    this._dayTimer = window.setInterval(() => {
      const day = this._currentDay();
      if (day !== this._lastDay) {
        this._lastDay = day;
        this.requestUpdate();
      }
    }, 60_000);
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    if (this._dayTimer !== undefined) {
      clearInterval(this._dayTimer);
      this._dayTimer = undefined;
    }
  }

  private _currentDay(): string {
    // Local-date string (UTC ISO would roll over at the wrong hour).
    return new Date().toDateString();
  }

  protected render() {
    if (!this.hass || !this.config) return nothing;

    const allPeople = collectPeople(this.hass);
    const wanted = this.config.persons?.map((name) => name.trim().toLowerCase());
    const people = wanted?.length
      ? allPeople.filter((person) => wanted.includes(person.name.toLowerCase()))
      : allPeople;
    const personColorSchemes = new Map<string, PersonColorScheme>();
    allPeople.forEach((person, index) => {
      const configuredScheme = this.config?.person_colors?.[person.name];
      personColorSchemes.set(
        person.deviceId,
        isPersonColorScheme(configuredScheme)
          ? configuredScheme
          : personColorForIndex(index)
      );
    });
    if (people.length === 0) {
      return html`
        <ha-card>
          <div class="warning">
            No Routine Chores people found. Add a person in Settings →
            Devices &amp; Services → Routine Chores.
          </div>
        </ha-card>
      `;
    }

    return html`
      <ha-card>
        ${this.config.title
          ? html`<div class="card-header">${this.config.title}</div>`
          : nothing}
        ${this.config.layout === "routine"
          ? html`
              <rc-routine-dashboard
                .hass=${this.hass}
                .people=${people}
                .personColorSchemes=${personColorSchemes}
              ></rc-routine-dashboard>
            `
          : people.map((person) => {
              const colorScheme = personColorSchemes.get(person.deviceId) ?? "ocean";
              return html`
                <rc-person-widget
                  .hass=${this.hass}
                  .person=${person}
                  .hideUnscheduled=${this.config?.hide_unscheduled === true}
                  .colorScheme=${colorScheme}
                ></rc-person-widget>
              `;
            })}
      </ha-card>
    `;
  }
}

if (!customElements.get("routine-chores-card")) {
  customElements.define("routine-chores-card", RoutineChoresCard);
}
