/** Standalone Lovelace card for claiming chores from the shared TODO list. */

import { LitElement, css, html, nothing } from "lit";
import { collectPeople, type PersonView } from "./data";
import type { HomeAssistant, SharedCardConfig } from "./ha";
import {
  PERSON_COLOR_PALETTES,
  personColorSchemeMap,
  type PersonColorScheme,
} from "./person-colors";
import "./person-picker";
import { getEditorElement } from "./card-editor";

interface SharedTodoItem {
  uid: string;
  summary: string;
  status: string;
}

export class RoutineChoresSharedCard extends LitElement {
  static properties = {
    hass: { attribute: false },
    config: { attribute: false },
    _selectedPersonId: { state: true },
    _sharedTodoEntity: { state: true },
    _items: { state: true },
    _rewards: { state: true },
    _loading: { state: true },
    _error: { state: true },
    _pendingClaims: { state: true },
  };

  hass?: HomeAssistant;
  config?: SharedCardConfig;
  private _selectedPersonId = "all";
  private _sharedTodoEntity: string | null | undefined;
  private _items: SharedTodoItem[] = [];
  private _rewards: Record<string, number> = {};
  private _loading = false;
  private _error = "";
  private _pendingClaims = new Set<string>();
  private _requestId = 0;
  private _sharedStateSignature = "";
  private _refreshTimer?: number;

  static styles = css`
    :host {
      display: block;
      color: var(--primary-text-color);
      --routine-accent: var(--routine-chores-accent, #70b9ba);
    }
    ha-card {
      overflow: hidden;
      border-radius: var(--ha-card-border-radius, 18px);
      background: var(--card-background-color, var(--ha-card-background, white));
    }
    .header {
      padding: 18px 18px 0;
      font-size: 1.08em;
      font-weight: 600;
    }
    .body {
      padding: 16px 18px 22px;
      background: var(
        --routine-chores-page-background,
        var(--secondary-background-color, #f2f7f6)
      );
    }
    .chores {
      display: grid;
      gap: 9px;
    }
    .chore {
      display: grid;
      grid-template-columns: minmax(0, 1fr) auto;
      align-items: center;
      gap: 12px;
      min-height: 64px;
      padding: 10px 14px;
      border-radius: 18px;
      background: color-mix(
        in srgb,
        var(--person-accent, var(--routine-accent)) 15%,
        var(--card-background-color, white)
      );
    }
    .details {
      display: flex;
      min-width: 0;
      align-items: center;
      flex-wrap: wrap;
      gap: 8px;
    }
    .summary {
      overflow-wrap: anywhere;
      font-weight: 500;
    }
    .reward {
      flex: none;
      font-size: 0.86em;
      font-weight: 650;
      font-variant-numeric: tabular-nums;
      white-space: nowrap;
    }
    .claim {
      min-width: 76px;
      min-height: 44px;
      padding: 8px 16px;
      border: 1px solid var(--person-accent, var(--routine-accent));
      border-radius: 22px;
      background: var(--card-background-color, white);
      color: var(--primary-text-color);
      font: inherit;
      font-weight: 600;
      cursor: pointer;
    }
    .claim:disabled {
      opacity: 0.55;
      cursor: not-allowed;
    }
    .hint,
    .empty,
    .status {
      padding: 10px 4px;
      color: var(--secondary-text-color);
      font-size: 0.92em;
    }
    .hint {
      padding-top: 0;
    }
    .status.error {
      color: var(--error-color, #b3261e);
    }
    @media (max-width: 420px) {
      .body {
        padding: 14px 12px 18px;
      }
      .chore {
        gap: 9px;
        padding: 10px 11px;
      }
      .claim {
        min-width: 68px;
        padding: 8px 12px;
      }
    }
  `;

  setConfig(config: SharedCardConfig): void {
    if (!config || typeof config !== "object") {
      throw new Error("Invalid configuration");
    }
    this.config = config;
  }

  static async getConfigElement(): Promise<HTMLElement> {
    return getEditorElement("shared");
  }

  static getStubConfig(): Partial<SharedCardConfig> {
    return {};
  }

  getCardSize(): number {
    return Math.max(5, Math.ceil(this._items.length / 2) + 4);
  }

  connectedCallback(): void {
    super.connectedCallback();
    this._refreshTimer = window.setInterval(() => {
      void this._loadSharedChores();
    }, 60_000);
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    if (this._refreshTimer !== undefined) {
      window.clearInterval(this._refreshTimer);
      this._refreshTimer = undefined;
    }
  }

  protected updated(changed: Map<string, unknown>): void {
    if (!this.hass || !this.config) return;
    if (!changed.has("hass") && !changed.has("config")) return;

    const signature = this._currentSharedStateSignature();
    if (changed.has("config") || signature !== this._sharedStateSignature) {
      this._sharedStateSignature = signature;
      void this._loadSharedChores();
    }
  }

  private _allRoutinePeople(): PersonView[] {
    return this.hass ? collectPeople(this.hass) : [];
  }

  private _people(): PersonView[] {
    return this.hass
      ? collectPeople(this.hass, this.config?.persons)
      : [];
  }

  private _selectedPerson(): PersonView | undefined {
    if (this._selectedPersonId === "all") return undefined;
    return this._people().find(
      (person) => person.deviceId === this._selectedPersonId
    );
  }

  private _currentSharedStateSignature(): string {
    const state = this._sharedTodoEntity
      ? this.hass?.states[this._sharedTodoEntity]
      : undefined;
    return `${this._sharedTodoEntity ?? "unresolved"}:${
      state?.last_updated ?? state?.state ?? "missing"
    }`;
  }

  private async _loadSharedChores(): Promise<void> {
    const hass = this.hass;
    if (!hass || !this.config) return;
    const requestId = ++this._requestId;
    this._loading = true;
    this._error = "";

    try {
      const shared = await hass.callWS<{ entity_id?: string | null }>({
        type: "routine_chores/shared_todo",
      });
      if (requestId !== this._requestId) return;
      const entityId =
        typeof shared.entity_id === "string" && shared.entity_id
          ? shared.entity_id
          : null;
      if (entityId !== this._sharedTodoEntity) {
        this._items = [];
        this._rewards = {};
      }
      this._sharedTodoEntity = entityId;
      if (!entityId) {
        this._items = [];
        this._rewards = {};
        this._sharedStateSignature = this._currentSharedStateSignature();
        return;
      }

      // Reward metadata is optional; a failure must not hide the chores.
      const rewardsRequest = hass
        .callWS<{ rewards?: Record<string, unknown> }>({
          type: "routine_chores/todo_rewards",
          entity_id: entityId,
        })
        .catch(() => undefined);
      const [result, rewardsResponse] = await Promise.all([
        hass.callService(
          "todo",
          "get_items",
          { entity_id: entityId, status: ["needs_action"] },
          undefined,
          false,
          true
        ),
        rewardsRequest,
      ]);
      if (requestId !== this._requestId) return;

      const response = result.response as
        | Record<string, { items?: unknown }>
        | undefined;
      const rawItems = response?.[entityId]?.items;
      this._items = Array.isArray(rawItems)
        ? rawItems.filter(
            (item): item is SharedTodoItem =>
              typeof item === "object" &&
              item !== null &&
              typeof (item as SharedTodoItem).uid === "string" &&
              typeof (item as SharedTodoItem).summary === "string" &&
              (item as SharedTodoItem).status === "needs_action"
          )
        : [];
      this._rewards = Object.fromEntries(
        Object.entries(rewardsResponse?.rewards ?? {}).filter(
          ([, coins]) =>
            typeof coins === "number" && Number.isInteger(coins) && coins > 0
        )
      ) as Record<string, number>;
      this._sharedStateSignature = this._currentSharedStateSignature();
    } catch (error) {
      if (requestId !== this._requestId) return;
      this._error =
        error instanceof Error ? error.message : "Unable to load shared chores.";
    } finally {
      if (requestId === this._requestId) this._loading = false;
    }
  }

  private _handlePersonSelected(
    event: CustomEvent<{ personId: string }>
  ): void {
    this._selectedPersonId = event.detail.personId;
    this._error = "";
  }

  private _personPaletteMap(): Map<string, PersonColorScheme> {
    return personColorSchemeMap(
      this._allRoutinePeople(),
      this.config?.person_colors
    );
  }

  private _paletteFor(person: PersonView | undefined): string {
    if (!person) return PERSON_COLOR_PALETTES.ocean.accent;
    const scheme = this._personPaletteMap().get(person.deviceId) ?? "ocean";
    return PERSON_COLOR_PALETTES[scheme].accent;
  }

  private _claimPrompt(person: PersonView | undefined): string {
    if (!person) return "Select a person to claim a shared chore.";
    if (!person.todoEntity) {
      return `Link a TODO list for ${person.name} to claim shared chores.`;
    }
    if (!person.personEntityId) {
      return `Unable to find ${person.name}'s Home Assistant person entity.`;
    }
    return "";
  }

  private async _claim(item: SharedTodoItem): Promise<void> {
    const hass = this.hass;
    const person = this._selectedPerson();
    if (
      !hass ||
      !person?.todoEntity ||
      !person.personEntityId ||
      this._pendingClaims.has(item.uid)
    ) {
      return;
    }

    this._pendingClaims = new Set(this._pendingClaims).add(item.uid);
    this._error = "";
    try {
      await hass.callService("routine_chores", "claim_shared_todo", {
        person: person.personEntityId,
        item_uid: item.uid,
      });
      // Remove the claimed row immediately so it cannot be submitted twice
      // while the authoritative shared list is being refreshed.
      this._items = this._items.filter((candidate) => candidate.uid !== item.uid);
      await this._loadSharedChores();
    } catch (error) {
      this._error =
        error instanceof Error ? error.message : "Unable to claim this shared chore.";
    } finally {
      const pending = new Set(this._pendingClaims);
      pending.delete(item.uid);
      this._pendingClaims = pending;
    }
  }

  protected render() {
    if (!this.hass || !this.config) return nothing;
    const title = this.config.title || "Shared Chores";
    const people = this._people();
    if (people.length === 0) {
      return html`
        <ha-card>
          <div class="header">${title}</div>
          <div class="status">
            No Routine Chores people found. Add a person in Settings →
            Devices &amp; Services → Routine Chores.
          </div>
        </ha-card>
      `;
    }

    const selectedPerson = this._selectedPerson();
    const claimPrompt = this._claimPrompt(selectedPerson);
    const accent = this._paletteFor(selectedPerson);
    return html`
      <ha-card>
        <div class="header">${title}</div>
        <div class="body">
          <rc-person-picker
            .people=${people}
            .personColorSchemes=${this._personPaletteMap()}
            .selectedPersonId=${this._selectedPersonId}
            @person-selected=${this._handlePersonSelected}
          ></rc-person-picker>

          ${this._items.length > 0 && claimPrompt
            ? html`<div class="hint">${claimPrompt}</div>`
            : nothing}
          ${this._error
            ? html`<div class="status error" role="alert">${this._error}</div>`
            : nothing}
          ${this._items.length > 0
            ? html`
                <div class="chores" style=${`--person-accent: ${accent}`}>
                  ${this._items.map((item) => {
                    const pending = this._pendingClaims.has(item.uid);
                    const disabled = Boolean(claimPrompt) || pending;
                    const coins = this._rewards[item.uid];
                    return html`
                      <article class="chore">
                        <div class="details">
                          <span class="summary">${item.summary}</span>
                          ${coins
                            ? html`
                                <span class="reward" aria-label=${`${coins} coins`}>
                                  🪙 ${coins}
                                </span>
                              `
                            : nothing}
                        </div>
                        <button
                          class="claim"
                          ?disabled=${disabled}
                          title=${claimPrompt || `Claim for ${selectedPerson?.name}`}
                          @click=${() => void this._claim(item)}
                        >
                          ${pending ? "Claiming…" : "Claim"}
                        </button>
                      </article>
                    `;
                  })}
                </div>
              `
            : nothing}
          ${this._loading
            ? html`<div class="status">Loading shared chores…</div>`
            : this._sharedTodoEntity === null && !this._error
              ? html`<div class="empty">No shared TODO list is configured.</div>`
              : this._items.length === 0 && !this._error
                ? html`<div class="empty">No shared chores right now.</div>`
                : nothing}
        </div>
      </ha-card>
    `;
  }
}

if (!customElements.get("routine-chores-shared-card")) {
  customElements.define("routine-chores-shared-card", RoutineChoresSharedCard);
}
