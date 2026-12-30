/**
 * <routine-chores-card-editor> — visual options editor for the card.
 *
 * Returned from RoutineChoresCard.getConfigElement(). Home Assistant calls
 * setConfig() on it with the card's configuration and sets hass on it, and
 * forwards "config-changed" events back into the card editor dialog.
 *
 * Built on <ha-form>, the same form system built-in cards use. The persons
 * multi-select is populated dynamically from the Routine Chores person
 * devices in hass.devices, which is why a hand-written editor element is
 * used instead of the static getConfigForm() API.
 */

import { LitElement, css, html, nothing } from "lit";
import {
  DOMAIN,
  type AddSharedCardConfig,
  type CardConfig,
  type HomeAssistant,
  type LedgerCardConfig,
  type SharedCardConfig,
} from "./ha";
import {
  isPersonColorScheme,
  PERSON_COLOR_OPTIONS,
} from "./person-colors";

const CARD_TYPE = "custom:routine-chores-card";
const LEDGER_CARD_TYPE = "custom:routine-chores-ledger-card";
const SHARED_CARD_TYPE = "custom:routine-chores-shared-card";
const ADD_SHARED_CARD_TYPE = "custom:routine-chores-add-shared-card";

/**
 * How long to wait for `ha-form` to be defined before rendering the editor
 * anyway (the `<ha-form>` element upgrades automatically if it shows up
 * later, so a timeout only prevents an endless await).
 */
const HA_FORM_TIMEOUT_MS = 10_000;

/**
 * Make sure `ha-form` is registered before the editor renders.
 *
 * The HA frontend lazy-loads `ha-form` (it is only pulled in by built-in
 * card editors that use it), so in a fresh editor session it may not be
 * defined when a custom card's editor is the first thing shown. Forcing the
 * always-available tile card to produce its config element loads the editor
 * chunk that registers `ha-form` — the same approach as lovelace-mushroom's
 * `loadHaComponents()`.
 */
async function ensureHaFormDefined(): Promise<void> {
  if (customElements.get("ha-form")) return;

  const tileCard = customElements.get("hui-tile-card") as
    | { getConfigElement?: () => Promise<unknown> }
    | undefined;
  try {
    await tileCard?.getConfigElement?.();
  } catch {
    // Non-fatal: ha-form may still arrive later; see HA_FORM_TIMEOUT_MS.
  }

  await Promise.race([
    customElements.whenDefined("ha-form"),
    new Promise<void>((resolve) => setTimeout(resolve, HA_FORM_TIMEOUT_MS)),
  ]);
}

/** Create the editor element, with `ha-form` guaranteed to be loadable. */
export async function getEditorElement(
  cardMode: "routine" | "ledger" | "shared" | "add-shared" = "routine"
): Promise<HTMLElement> {
  await ensureHaFormDefined();
  const editor = document.createElement(
    "routine-chores-card-editor"
  ) as CardEditor;
  editor.cardMode = cardMode;
  return editor;
}

interface FormSchemaItem {
  name: string;
  selector: Record<string, unknown>;
}

const LABELS: Record<string, string> = {
    title: "Title",
    layout: "Layout",
    hide_unscheduled: "Hide chores not scheduled today",
    persons: "Persons shown",
    page_size: "Transactions per page",
};

interface SelectOption {
  value: string;
  label: string;
}

export class CardEditor extends LitElement {
  static properties = {
    hass: { attribute: false },
    cardMode: { attribute: false },
  };

  hass?: HomeAssistant;
  cardMode: "routine" | "ledger" | "shared" | "add-shared" = "routine";
  private _config?:
    | CardConfig
    | LedgerCardConfig
    | SharedCardConfig
    | AddSharedCardConfig;

  static styles = css`
    :host {
      display: block;
    }
  `;

  /** Called by Home Assistant's card editor with the card configuration. */
  setConfig(
    config: CardConfig | LedgerCardConfig | SharedCardConfig | AddSharedCardConfig
  ): void {
    this._config = config;
    this.requestUpdate();
  }

  private _schema(): FormSchemaItem[] {
    const schema: FormSchemaItem[] = [
      { name: "title", selector: { text: {} } },
    ];
    if (this.cardMode === "routine") {
      schema.push(
        {
          name: "layout",
          selector: {
            select: {
              options: [
                { value: "people", label: "People" },
                { value: "routine", label: "Routine dashboard" },
              ],
            },
          },
        },
        { name: "hide_unscheduled", selector: { boolean: {} } }
      );
    } else if (this.cardMode === "ledger") {
      schema.push({
        name: "page_size",
        selector: { number: { min: 1, max: 100, step: 1, mode: "box" } },
      });
    }
    if (this.cardMode !== "add-shared") {
      schema.push(
        {
          name: "persons",
          selector: { select: { multiple: true, options: this._personOptions() } },
        },
        ...this._personColorFields().map(({ field }) => ({
          name: field,
          selector: { select: { options: PERSON_COLOR_OPTIONS } },
        }))
      );
    }
    return schema;
  }

  private _personColorFields(): Array<{ field: string; personName: string }> {
    return this._personOptions().map((person, index) => ({
      field: `person_color_${index}`,
      personName: person.value,
    }));
  }

  /** Routine Chores person device names, for the persons multi-select. */
  private _personOptions(): SelectOption[] {
    if (!this.hass?.devices) return [];
    return Object.values(this.hass.devices)
      .filter((device) =>
        (device.identifiers ?? []).some(
          (pair) => Array.isArray(pair) && pair[0] === DOMAIN
        )
      )
      .map((device) => {
        const name = device.name_by_user || device.name || device.id;
        return { value: name, label: name };
      })
      .sort((a, b) => a.label.localeCompare(b.label));
  }

  /** Value fed to the form, normalized from the card config. */
  private get _formValue(): Record<string, unknown> {
    const config = this._config;
    const peopleConfig =
      this.cardMode === "add-shared"
        ? undefined
        : (config as CardConfig | LedgerCardConfig | SharedCardConfig | undefined);
    const value: Record<string, unknown> = {
      title: typeof config?.title === "string" ? config.title : "",
      persons: Array.isArray(peopleConfig?.persons) ? peopleConfig.persons : [],
    };
    if (this.cardMode === "routine") {
      const routineConfig = config as CardConfig | undefined;
      value.layout = routineConfig?.layout === "routine" ? "routine" : "people";
      value.hide_unscheduled = routineConfig?.hide_unscheduled === true;
    } else if (this.cardMode === "ledger") {
      const ledgerConfig = config as LedgerCardConfig | undefined;
      value.page_size = ledgerConfig?.page_size ?? 20;
    }
    if (this.cardMode !== "add-shared") {
      for (const { field, personName } of this._personColorFields()) {
        const scheme = peopleConfig?.person_colors?.[personName];
        value[field] = isPersonColorScheme(scheme) ? scheme : "auto";
      }
    }
    return value;
  }

  private _computeLabel = (schema: FormSchemaItem): string => {
    const colorField = this._personColorFields().find(
      ({ field }) => field === schema.name
    );
    if (colorField) return `${colorField.personName} color palette`;
    return LABELS[schema.name] ?? schema.name;
  };

  private _valueChanged(ev: Event): void {
    ev.stopPropagation();
    const detail = (ev as CustomEvent).detail as
      | { value?: Record<string, unknown> }
      | undefined;
    const value = detail?.value ?? {};

    // Rebuild the config from the form, keeping YAML minimal: defaults are
    // omitted rather than written out.
    const config:
      | CardConfig
      | LedgerCardConfig
      | SharedCardConfig
      | AddSharedCardConfig = {
      type:
        this.cardMode === "routine"
          ? CARD_TYPE
          : this.cardMode === "ledger"
            ? LEDGER_CARD_TYPE
            : this.cardMode === "shared"
              ? SHARED_CARD_TYPE
              : ADD_SHARED_CARD_TYPE,
    } as CardConfig | LedgerCardConfig | SharedCardConfig | AddSharedCardConfig;
    if (typeof value.title === "string" && value.title.trim() !== "") {
      config.title = value.title.trim();
    }
    if (this.cardMode === "routine") {
      const routineConfig = config as CardConfig;
      if (value.layout === "routine") {
        routineConfig.layout = "routine";
      }
      if (value.hide_unscheduled === true) {
        routineConfig.hide_unscheduled = true;
      }
    } else if (
      this.cardMode === "ledger" &&
      typeof value.page_size === "number" &&
      value.page_size !== 20
    ) {
      (config as LedgerCardConfig).page_size = value.page_size;
    }
    if (this.cardMode !== "add-shared") {
      const peopleConfig = config as CardConfig | LedgerCardConfig | SharedCardConfig;
      const previousConfig = this._config as
        | CardConfig
        | LedgerCardConfig
        | SharedCardConfig
        | undefined;
      if (Array.isArray(value.persons) && value.persons.length > 0) {
        peopleConfig.persons = value.persons.map(String);
      }

      const colorFields = this._personColorFields();
      const knownPeople = new Set(colorFields.map(({ personName }) => personName));
      const personColors: NonNullable<CardConfig["person_colors"]> = {};
      // Keep colors for people not currently available in the device registry.
      for (const [personName, scheme] of Object.entries(
        previousConfig?.person_colors ?? {}
      )) {
        if (!knownPeople.has(personName) && isPersonColorScheme(scheme)) {
          personColors[personName] = scheme;
        }
      }
      for (const { field, personName } of colorFields) {
        const scheme = value[field];
        if (isPersonColorScheme(scheme)) {
          personColors[personName] = scheme;
        }
      }
      if (Object.keys(personColors).length > 0) {
        peopleConfig.person_colors = personColors;
      }
    }

    this.dispatchEvent(
      new CustomEvent("config-changed", {
        detail: { config },
        bubbles: true,
        composed: true,
      })
    );
  }

  protected render() {
    if (!this._config) return nothing;
    return html`
      <ha-form
        .hass=${this.hass}
        .data=${this._formValue}
        .schema=${this._schema()}
        .computeLabel=${this._computeLabel}
        @value-changed=${this._valueChanged}
      ></ha-form>
    `;
  }
}

if (!customElements.get("routine-chores-card-editor")) {
  customElements.define("routine-chores-card-editor", CardEditor);
}
