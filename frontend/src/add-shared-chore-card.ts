/** Standalone Lovelace form for creating chores on the shared TODO list. */

import { LitElement, css, html, nothing } from "lit";
import type { AddSharedCardConfig, HomeAssistant } from "./ha";
import { getEditorElement } from "./card-editor";

export class RoutineChoresAddSharedCard extends LitElement {
  static properties = {
    hass: { attribute: false },
    config: { attribute: false },
    _item: { state: true },
    _coins: { state: true },
    _sharedTodoEntity: { state: true },
    _loadingList: { state: true },
    _listError: { state: true },
    _submitting: { state: true },
    _error: { state: true },
    _success: { state: true },
  };

  hass?: HomeAssistant;
  config?: AddSharedCardConfig;
  private _item = "";
  private _coins = "0";
  private _sharedTodoEntity: string | null | undefined;
  private _loadingList = false;
  private _listError = "";
  private _submitting = false;
  private _error = "";
  private _success = "";
  private _discoveryAttempted = false;
  private _requestId = 0;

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
    form,
    fieldset {
      display: grid;
      gap: 16px;
    }
    fieldset {
      min-width: 0;
      margin: 0;
      padding: 0;
      border: 0;
    }
    .destination {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      padding: 10px 14px;
      border-radius: 14px;
      background: color-mix(
        in srgb,
        var(--routine-accent) 15%,
        var(--card-background-color, white)
      );
    }
    .destination-label {
      color: var(--secondary-text-color);
      font-size: 0.9em;
    }
    .destination-name {
      overflow-wrap: anywhere;
      text-align: end;
      font-weight: 600;
    }
    .field {
      display: grid;
      gap: 6px;
    }
    .field label {
      font-size: 0.92em;
      font-weight: 600;
    }
    input {
      box-sizing: border-box;
      width: 100%;
      min-height: 48px;
      padding: 10px 12px;
      border: 1px solid var(--divider-color, rgba(0, 0, 0, 0.2));
      border-radius: 12px;
      outline: none;
      background: var(--card-background-color, white);
      color: var(--primary-text-color);
      font: inherit;
    }
    input:focus {
      border-color: var(--routine-accent);
      box-shadow: 0 0 0 2px color-mix(in srgb, var(--routine-accent) 30%, transparent);
    }
    input:disabled {
      opacity: 0.65;
    }
    .submit {
      min-height: 46px;
      padding: 10px 18px;
      border: 0;
      border-radius: 23px;
      background: var(--primary-color, var(--routine-accent));
      color: var(--text-primary-color, white);
      font: inherit;
      font-weight: 600;
      cursor: pointer;
    }
    .submit:disabled {
      opacity: 0.55;
      cursor: not-allowed;
    }
    .status {
      margin: 0;
      padding: 10px 4px 0;
      color: var(--secondary-text-color);
      font-size: 0.92em;
    }
    .status.error {
      color: var(--error-color, #b3261e);
    }
    .status.success {
      color: var(--success-color, #2e7d32);
    }
    .retry {
      min-height: 40px;
      padding: 8px 16px;
      border: 1px solid var(--routine-accent);
      border-radius: 20px;
      background: var(--card-background-color, white);
      color: var(--primary-text-color);
      font: inherit;
      font-weight: 600;
      cursor: pointer;
    }
    @media (max-width: 420px) {
      .body {
        padding: 14px 12px 18px;
      }
      .destination {
        align-items: flex-start;
        flex-direction: column;
        gap: 4px;
      }
      .destination-name {
        text-align: start;
      }
    }
  `;

  setConfig(config: AddSharedCardConfig): void {
    if (!config || typeof config !== "object") {
      throw new Error("Invalid configuration");
    }
    this.config = config;
    this._discoveryAttempted = false;
    this._sharedTodoEntity = undefined;
    this._listError = "";
  }

  static async getConfigElement(): Promise<HTMLElement> {
    return getEditorElement("add-shared");
  }

  static getStubConfig(): Partial<AddSharedCardConfig> {
    return {};
  }

  getCardSize(): number {
    return 4;
  }

  connectedCallback(): void {
    super.connectedCallback();
    this._discoveryAttempted = false;
    if (this.hass && this.config) void this._loadSharedList();
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    this._requestId += 1;
    this._discoveryAttempted = false;
    this._loadingList = false;
  }

  protected updated(changed: Map<string, unknown>): void {
    if (!this.hass || !this.config) return;
    if (!changed.has("hass") && !changed.has("config")) return;
    if (!this._discoveryAttempted && !this._loadingList) {
      void this._loadSharedList();
    }
  }

  private async _loadSharedList(): Promise<void> {
    const hass = this.hass;
    if (!hass || !this.config || this._loadingList) return;

    const requestId = ++this._requestId;
    this._discoveryAttempted = true;
    this._loadingList = true;
    this._listError = "";
    try {
      const shared = await hass.callWS<{ entity_id?: string | null }>({
        type: "routine_chores/shared_todo",
      });
      if (requestId !== this._requestId) return;
      this._sharedTodoEntity =
        typeof shared.entity_id === "string" && shared.entity_id
          ? shared.entity_id
          : null;
    } catch (error) {
      if (requestId !== this._requestId) return;
      this._sharedTodoEntity = undefined;
      this._listError =
        error instanceof Error ? error.message : "Unable to find the shared TODO list.";
    } finally {
      if (requestId === this._requestId) this._loadingList = false;
    }
  }

  private _retryDiscovery(): void {
    this._listError = "";
    void this._loadSharedList();
  }

  private _listName(): string {
    const entityId = this._sharedTodoEntity;
    const friendlyName = entityId
      ? this.hass?.states[entityId]?.attributes.friendly_name
      : undefined;
    return typeof friendlyName === "string" && friendlyName.trim()
      ? friendlyName
      : "Shared Chores";
  }

  private _clearFeedback(): void {
    this._error = "";
    this._success = "";
  }

  private _handleItemInput(event: Event): void {
    this._item = (event.currentTarget as HTMLInputElement).value;
    this._clearFeedback();
  }

  private _handleCoinsInput(event: Event): void {
    this._coins = (event.currentTarget as HTMLInputElement).value;
    this._clearFeedback();
  }

  private async _focusItem(): Promise<void> {
    await this.updateComplete;
    this.renderRoot.querySelector<HTMLInputElement>("#shared-chore-item")?.focus();
  }

  private async _submit(event: SubmitEvent): Promise<void> {
    event.preventDefault();
    const hass = this.hass;
    if (!hass || this._submitting || !this._sharedTodoEntity) return;

    const item = this._item.trim();
    const coins = this._coins.trim() === "" ? 0 : Number(this._coins);
    if (!item) {
      this._error = "Enter a chore name.";
      this._success = "";
      return;
    }
    if (!Number.isInteger(coins) || coins < 0) {
      this._error = "Coins must be a whole number of 0 or greater.";
      this._success = "";
      return;
    }

    this._submitting = true;
    this._clearFeedback();
    try {
      await hass.callService("routine_chores", "create_shared_todo", {
        item,
        coins,
      });
      this._item = "";
      this._coins = "0";
      this._success = `Added “${item}” to ${this._listName()}.`;
    } catch (error) {
      this._error =
        error instanceof Error ? error.message : "Unable to add this shared chore.";
    } finally {
      this._submitting = false;
    }
    if (this._success) void this._focusItem();
  }

  protected render() {
    if (!this.hass || !this.config) return nothing;
    const title = this.config.title || "Add Shared Chore";
    return html`
      <ha-card>
        <div class="header">${title}</div>
        <div class="body">
          ${this._loadingList || (this._sharedTodoEntity === undefined && !this._listError)
            ? html`<p class="status" role="status">Finding shared TODO list…</p>`
            : this._listError
              ? html`
                  <p class="status error" role="alert">${this._listError}</p>
                  <button class="retry" @click=${this._retryDiscovery}>Try again</button>
                `
              : this._sharedTodoEntity === null
                ? html`
                    <p class="status" role="status">
                      No shared TODO list is configured. Add a Shared chores entry in
                      Settings → Devices &amp; Services → Routine Chores.
                    </p>
                  `
                : html`
                    <form @submit=${this._submit}>
                      <fieldset ?disabled=${this._submitting}>
                        <div class="destination">
                          <span class="destination-label">Shared TODO list</span>
                          <span class="destination-name">${this._listName()}</span>
                        </div>
                        <div class="field">
                          <label for="shared-chore-item">Chore name</label>
                          <input
                            id="shared-chore-item"
                            name="item"
                            type="text"
                            autocomplete="off"
                            placeholder="What needs doing?"
                            required
                            .value=${this._item}
                            @input=${this._handleItemInput}
                          />
                        </div>
                        <div class="field">
                          <label for="shared-chore-coins">Coins (optional)</label>
                          <input
                            id="shared-chore-coins"
                            name="coins"
                            type="number"
                            inputmode="numeric"
                            min="0"
                            step="1"
                            .value=${this._coins}
                            @input=${this._handleCoinsInput}
                          />
                        </div>
                        <button class="submit" type="submit" ?disabled=${this._submitting}>
                          ${this._submitting ? "Adding…" : "Add chore"}
                        </button>
                      </fieldset>
                    </form>
                    ${this._error
                      ? html`<p class="status error" role="alert">${this._error}</p>`
                      : nothing}
                    ${this._success
                      ? html`<p class="status success" role="status">${this._success}</p>`
                      : nothing}
                  `}
        </div>
      </ha-card>
    `;
  }
}

if (!customElements.get("routine-chores-add-shared-card")) {
  customElements.define("routine-chores-add-shared-card", RoutineChoresAddSharedCard);
}
