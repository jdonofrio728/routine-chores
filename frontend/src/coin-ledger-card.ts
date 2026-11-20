/** Standalone, paginated Lovelace card for coin balances and transactions. */

import { LitElement, css, html, nothing } from "lit";
import { collectPeople, type PersonView } from "./data";
import type { HomeAssistant, LedgerCardConfig } from "./ha";
import {
  PERSON_COLOR_PALETTES,
  personColorSchemeMap,
  type PersonColorScheme,
} from "./person-colors";
import "./person-picker";
import { getEditorElement } from "./card-editor";

interface CoinTransaction {
  id: string;
  account_id: string;
  entry_id: string;
  timestamp: string;
  amount: number;
  balance_after: number;
  reason: string;
  source: string;
  person_name?: string;
}

interface CoinAccount {
  entry_id: string;
  account_id: string;
  balance: number;
}

interface CoinTransactionPage {
  transactions: CoinTransaction[];
  total: number;
  offset: number;
  limit: number;
  accounts: CoinAccount[];
}

const DEFAULT_PAGE_SIZE = 20;
const MAX_PAGE_SIZE = 100;

export class RoutineChoresLedgerCard extends LitElement {
  static properties = {
    hass: { attribute: false },
    config: { attribute: false },
    _selectedPersonId: { state: true },
    _transactions: { state: true },
    _accounts: { state: true },
    _total: { state: true },
    _loading: { state: true },
    _error: { state: true },
  };

  hass?: HomeAssistant;
  config?: LedgerCardConfig;
  private _selectedPersonId = "all";
  private _transactions: CoinTransaction[] = [];
  private _accounts: CoinAccount[] = [];
  private _total = 0;
  private _loading = false;
  private _error = "";
  private _requestId = 0;
  private _balanceSignature = "";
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
    .balances {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
      gap: 10px;
      margin-bottom: 22px;
    }
    .balance {
      padding: 12px 15px;
      border-radius: 18px;
      background: color-mix(
        in srgb,
        var(--person-accent, var(--routine-accent)) 20%,
        var(--card-background-color, white)
      );
    }
    .balance-name {
      overflow: hidden;
      color: var(--secondary-text-color);
      font-size: 0.88em;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .balance-value {
      margin-top: 3px;
      font-size: 1.35em;
      font-weight: 650;
      font-variant-numeric: tabular-nums;
    }
    .section-title {
      margin: 0 0 10px;
      font-size: 1.02em;
      font-weight: 550;
    }
    .transactions {
      display: grid;
      gap: 9px;
    }
    .transaction {
      display: grid;
      grid-template-columns: minmax(56px, auto) 1fr auto;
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
    .amount {
      min-width: 54px;
      font-size: 1.05em;
      font-weight: 700;
      font-variant-numeric: tabular-nums;
      text-align: center;
      white-space: nowrap;
    }
    .amount.positive {
      color: var(--success-color, #2e7d32);
    }
    .amount.negative {
      color: var(--error-color, #b3261e);
    }
    .details {
      min-width: 0;
    }
    .reason {
      overflow-wrap: anywhere;
      font-weight: 500;
    }
    .person {
      margin-bottom: 2px;
      color: var(--secondary-text-color);
      font-size: 0.82em;
      font-weight: 600;
    }
    .timestamp {
      margin-top: 4px;
      color: var(--secondary-text-color);
      font-size: 0.82em;
    }
    .balance-after {
      color: var(--secondary-text-color);
      font-size: 0.84em;
      font-variant-numeric: tabular-nums;
      text-align: right;
      white-space: nowrap;
    }
    .empty,
    .status {
      padding: 14px 4px;
      color: var(--secondary-text-color);
      font-size: 0.92em;
    }
    .status.error {
      color: var(--error-color, #b3261e);
    }
    .load-more {
      display: block;
      min-height: 44px;
      margin: 14px auto 0;
      padding: 8px 18px;
      border: 1px solid var(--routine-accent);
      border-radius: 22px;
      background: var(--card-background-color, white);
      color: var(--primary-text-color);
      font: inherit;
      cursor: pointer;
    }
    .load-more:disabled {
      opacity: 0.6;
      cursor: wait;
    }
    @media (max-width: 420px) {
      .body {
        padding: 14px 12px 18px;
      }
      .transaction {
        grid-template-columns: 48px 1fr;
        gap: 9px;
        padding: 10px 11px;
      }
      .balance-after {
        grid-column: 2;
        text-align: left;
      }
    }
  `;

  setConfig(config: LedgerCardConfig): void {
    if (!config || typeof config !== "object") {
      throw new Error("Invalid configuration");
    }
    this.config = config;
  }

  static async getConfigElement(): Promise<HTMLElement> {
    return getEditorElement("ledger");
  }

  static getStubConfig(): Partial<LedgerCardConfig> {
    return {};
  }

  getCardSize(): number {
    return Math.max(5, Math.ceil(this._transactions.length / 2) + 4);
  }

  connectedCallback(): void {
    super.connectedCallback();
    this._refreshTimer = window.setInterval(() => {
      void this._loadTransactions(false);
    }, 30_000);
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    if (this._refreshTimer !== undefined) {
      window.clearInterval(this._refreshTimer);
      this._refreshTimer = undefined;
    }
  }

  protected updated(changed: Map<string, unknown>): void {
    if (!this.hass || (!changed.has("hass") && !changed.has("config"))) return;
    const signature = this._currentBalanceSignature();
    if (changed.has("config") || signature !== this._balanceSignature) {
      this._balanceSignature = signature;
      void this._loadTransactions(false);
    }
  }

  private _allRoutinePeople(): PersonView[] {
    return this.hass ? collectPeople(this.hass) : [];
  }

  private _allPeople(): PersonView[] {
    const allPeople = this._allRoutinePeople();
    const wanted = this.config?.persons?.map((name) => name.trim().toLowerCase());
    return wanted?.length
      ? allPeople.filter((person) => wanted.includes(person.name.toLowerCase()))
      : allPeople;
  }

  private _selectedPeople(): PersonView[] {
    const people = this._allPeople();
    if (
      this._selectedPersonId === "all" ||
      !people.some((person) => person.deviceId === this._selectedPersonId)
    ) {
      return people;
    }
    const selected = people.find(
      (person) => person.deviceId === this._selectedPersonId
    );
    return selected ? [selected] : people;
  }

  private _currentBalanceSignature(): string {
    return this._allPeople()
      .map((person) => {
        const state = person.coinEntityId
          ? this.hass?.states[person.coinEntityId]
          : undefined;
        return `${person.entryId}:${state?.last_updated ?? state?.state ?? "missing"}`;
      })
      .join("|");
  }

  private _pageSize(): number {
    const requested = this.config?.page_size ?? DEFAULT_PAGE_SIZE;
    if (!Number.isFinite(requested)) return DEFAULT_PAGE_SIZE;
    return Math.max(1, Math.min(MAX_PAGE_SIZE, Math.floor(requested)));
  }

  private async _loadTransactions(append: boolean): Promise<void> {
    if (!this.hass) return;
    const requestId = ++this._requestId;
    const offset = append ? this._transactions.length : 0;
    const selected = this._selectedPeople();
    const entryId =
      this._selectedPersonId !== "all" && selected.length === 1
        ? selected[0].entryId
        : undefined;
    const accountId =
      this._selectedPersonId !== "all" && selected.length === 1
        ? selected[0].coinAccountId
        : undefined;

    this._loading = true;
    this._error = "";
    try {
      const page = await this.hass.callWS<CoinTransactionPage>({
        type: "routine_chores/coin_transactions",
        ...(entryId ? { entry_id: entryId } : {}),
        ...(accountId ? { account_id: accountId } : {}),
        offset,
        limit: this._pageSize(),
      });
      if (requestId !== this._requestId) return;
      this._transactions = append
        ? [...this._transactions, ...page.transactions]
        : page.transactions;
      this._accounts = page.accounts ?? [];
      this._total = page.total;
    } catch (error) {
      if (requestId !== this._requestId) return;
      this._error =
        error instanceof Error ? error.message : "Unable to load coin history";
    } finally {
      if (requestId === this._requestId) this._loading = false;
    }
  }

  private _handlePersonSelected(
    event: CustomEvent<{ personId: string }>
  ): void {
    if (this._selectedPersonId === event.detail.personId) return;
    this._selectedPersonId = event.detail.personId;
    this._transactions = [];
    this._total = 0;
    void this._loadTransactions(false);
  }

  private _personPaletteMap(): Map<string, PersonColorScheme> {
    return personColorSchemeMap(
      this._allRoutinePeople(),
      this.config?.person_colors
    );
  }

  private _paletteFor(person: PersonView): string {
    const schemes = this._personPaletteMap();
    const scheme = schemes.get(person.deviceId) ?? "ocean";
    return PERSON_COLOR_PALETTES[scheme].accent;
  }

  private _timestamp(value: string): string {
    const date = new Date(value);
    return Number.isNaN(date.getTime())
      ? value
      : new Intl.DateTimeFormat(undefined, {
          dateStyle: "medium",
          timeStyle: "short",
        }).format(date);
  }

  protected render() {
    if (!this.hass || !this.config) return nothing;
    const allPeople = this._allPeople();
    const selectedPeople = this._selectedPeople();
    const selectedIsAll =
      this._selectedPersonId === "all" || selectedPeople.length !== 1;

    if (allPeople.length === 0) {
      return html`
        <ha-card>
          <div class="status">
            No Routine Chores people found. Add a person in Settings →
            Devices &amp; Services → Routine Chores.
          </div>
        </ha-card>
      `;
    }

    const schemes = this._personPaletteMap();
    const peopleByAccountId = new Map<string, PersonView>();
    for (const person of allPeople) {
      const account = this._accounts.find(
        (candidate) => candidate.entry_id === person.entryId
      );
      if (account) peopleByAccountId.set(account.account_id, person);
    }

    return html`
      <ha-card>
        ${this.config.title
          ? html`<div class="header">${this.config.title}</div>`
          : nothing}
        <div class="body">
          <rc-person-picker
            .people=${allPeople}
            .personColorSchemes=${schemes}
            .selectedPersonId=${this._selectedPersonId}
            @person-selected=${this._handlePersonSelected}
          ></rc-person-picker>

          <div class="balances">
            ${selectedPeople.map(
              (person) => html`
                <div
                  class="balance"
                  style=${`--person-accent: ${this._paletteFor(person)}`}
                >
                  <div class="balance-name">${person.name}</div>
                  <div class="balance-value">
                    ${this._balanceFor(person)} coins
                  </div>
                </div>
              `
            )}
          </div>

          <h2 class="section-title">Transactions</h2>
          ${this._error
            ? html`<div class="status error">${this._error}</div>`
            : nothing}
          ${this._transactions.length === 0 && !this._loading
            ? html`<div class="empty">No coin transactions yet.</div>`
            : html`
                <div class="transactions">
                  ${this._transactions.map((transaction) => {
                    const person = peopleByAccountId.get(transaction.account_id);
                    const accent = person ? this._paletteFor(person) : "#70b9ba";
                    const amountText =
                      transaction.amount > 0
                        ? `+${transaction.amount}`
                        : String(transaction.amount);
                    return html`
                      <article
                        class="transaction"
                        style=${`--person-accent: ${accent}`}
                      >
                        <div
                          class="amount ${transaction.amount > 0
                            ? "positive"
                            : "negative"}"
                        >
                          ${amountText}
                        </div>
                        <div class="details">
                          ${selectedIsAll
                            ? html`<div class="person">
                                ${person?.name ?? transaction.person_name ?? "Former person"}
                              </div>`
                            : nothing}
                          <div class="reason">${transaction.reason}</div>
                          <div class="timestamp">
                            ${this._timestamp(transaction.timestamp)}
                          </div>
                        </div>
                        <div class="balance-after">
                          ${transaction.balance_after} coins
                        </div>
                      </article>
                    `;
                  })}
                </div>
              `}
          ${this._loading
            ? html`<div class="status">Loading coin history…</div>`
            : nothing}
          ${this._transactions.length < this._total
            ? html`
                <button
                  class="load-more"
                  ?disabled=${this._loading}
                  @click=${() => void this._loadTransactions(true)}
                >
                  Load older transactions
                </button>
              `
            : nothing}
        </div>
      </ha-card>
    `;
  }

  private _balanceFor(person: PersonView): number {
    return (
      this._accounts.find((account) => account.entry_id === person.entryId)
        ?.balance ??
      person.coinBalance ??
      0
    );
  }
}

if (!customElements.get("routine-chores-ledger-card")) {
  customElements.define("routine-chores-ledger-card", RoutineChoresLedgerCard);
}
