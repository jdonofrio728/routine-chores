/** Photo-inspired, touch-friendly routine dashboard layout. */

import { LitElement, css, html, nothing } from "lit";
import type { PersonView, TimeOfDayKey } from "./data";
import type { HomeAssistant } from "./ha";
import {
  PERSON_COLOR_PALETTES,
  personColorForIndex,
  type PersonColorScheme,
} from "./person-colors";
import "./chore-chip";
import "./person-picker";

const TIME_GROUPS: Array<{
  key: TimeOfDayKey;
  label: string;
  icon: string;
}> = [
  { key: "morning", label: "Morning", icon: "☀️" },
  { key: "evening", label: "Evening", icon: "🌙" },
  { key: "all_day", label: "All Day", icon: "✨" },
];

interface TodoItemView {
  uid: string;
  summary: string;
  status: "needs_action" | "completed";
}

type RoutineGroup = TimeOfDayKey | "todo";

export class RoutineDashboard extends LitElement {
  static properties = {
    hass: { attribute: false },
    people: { attribute: false },
    personColorSchemes: { attribute: false },
    _selectedPersonId: { state: true },
    _activeGroup: { state: true },
    _todoItems: { state: true },
    _todoRewards: { state: true },
    _todoLoading: { state: true },
    _todoErrors: { state: true },
  };

  hass?: HomeAssistant;
  people: PersonView[] = [];
  personColorSchemes = new Map<string, PersonColorScheme>();
  private _selectedPersonId = "all";
  private _activeGroup: RoutineGroup | null = null;
  private _todoItems = new Map<string, TodoItemView[]>();
  private _todoRewards = new Map<string, Record<string, number>>();
  private _todoLoading = new Set<string>();
  private _todoErrors = new Map<string, string>();
  private _todoVersions = new Map<string, string>();
  private _todoPendingActions = new Set<string>();
  private _todoQueuedRefresh = new Set<string>();
  private _todoTimer?: number;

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
    .todo-row {
      display: flex;
      width: 100%;
      box-sizing: border-box;
      min-height: 64px;
      align-items: center;
      justify-content: space-between;
      padding: 12px 16px;
      border: 0;
      border-radius: 20px;
      background: var(
        --routine-chore-background,
        color-mix(
          in srgb,
          var(--person-accent, var(--routine-accent, #70b9ba)) 24%,
          var(--secondary-background-color, #e8f5f4)
        )
      );
      color: var(--primary-text-color);
      font: inherit;
      font-size: 1em;
      text-align: left;
      cursor: pointer;
    }
    .todo-row:not(.done):hover {
      background: var(
        --routine-chore-hover-background,
        color-mix(
          in srgb,
          var(--person-accent, var(--routine-accent, #70b9ba)) 34%,
          var(--secondary-background-color, #e8f5f4)
        )
      );
    }
    .todo-row.done {
      background: var(
        --routine-chore-done-background,
        color-mix(
          in srgb,
          var(--person-accent, var(--routine-accent, #70b9ba)) 42%,
          var(--secondary-background-color, #e8f5f4)
        )
      );
      color: var(--routine-chore-done-color, var(--primary-text-color, #477c83));
    }
    .todo-row:disabled {
      opacity: 0.65;
      cursor: wait;
    }
    .todo-check {
      order: 2;
      display: grid;
      flex: none;
      width: 32px;
      height: 32px;
      place-items: center;
      border: 2px solid var(
        --routine-chore-check-color,
        var(--person-accent, var(--routine-accent, #72b9b8))
      );
      border-radius: 50%;
      color: var(
        --routine-chore-check-color,
        var(--person-accent, var(--routine-accent, #397d83))
      );
      font-size: 1.1em;
      line-height: 1;
    }
    .todo-row.done .todo-check {
      border-color: transparent;
      background: var(
        --routine-chore-check-done-background,
        var(--person-accent, var(--routine-accent, #77bfc1))
      );
      color: white;
    }
    .todo-label {
      order: 0;
      flex: 1;
      align-self: center;
      overflow: hidden;
      text-overflow: ellipsis;
      font-size: 1.02em;
      font-weight: 500;
    }
    .todo-reward {
      order: 1;
      flex: none;
      margin-right: 8px;
      margin-left: 12px;
      padding: 4px 8px;
      border-radius: 10px;
      background: color-mix(in srgb, var(--routine-sun) 20%, transparent);
      font-size: 0.88em;
      font-weight: 600;
      white-space: nowrap;
    }
    .todo-error {
      color: var(--error-color, #b3261e);
      font-size: 0.88em;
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

  private _selectPerson(deviceId: string): void {
    this._selectedPersonId = deviceId;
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

  private _handlePersonSelected(event: CustomEvent<{ personId: string }>): void {
    this._selectPerson(event.detail.personId);
  }

  private _toggleGroup(key: RoutineGroup): void {
    this._activeGroup = this._activeGroup === key ? null : key;
  }

  connectedCallback(): void {
    super.connectedCallback();
    this._todoTimer = window.setInterval(() => {
      for (const person of this.people) {
        if (person.todoEntity) void this._loadTodoItems(person.todoEntity);
      }
    }, 60_000);
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    if (this._todoTimer !== undefined) {
      clearInterval(this._todoTimer);
      this._todoTimer = undefined;
    }
  }

  protected updated(changedProperties: Map<string, unknown>): void {
    if (changedProperties.has("hass") || changedProperties.has("people")) {
      this._refreshTodoLists();
    }
  }

  private _refreshTodoLists(): void {
    const hass = this.hass;
    if (!hass) return;
    const entities = new Set(
      this.people
        .map((person) => person.todoEntity)
        .filter((entity): entity is string => Boolean(entity))
    );
    for (const entityId of entities) {
      const state = hass.states[entityId];
      const version =
        typeof state?.last_updated === "string"
          ? state.last_updated
          : state?.state ?? "missing";
      if (this._todoVersions.get(entityId) !== version) {
        this._todoVersions.set(entityId, version);
        void this._loadTodoItems(entityId);
      }
    }
  }

  private async _loadTodoItems(
    entityId: string,
    refreshAfterCurrent = false
  ): Promise<void> {
    const hass = this.hass;
    if (!hass) return;
    if (this._todoLoading.has(entityId)) {
      if (refreshAfterCurrent) {
        this._todoQueuedRefresh = new Set(this._todoQueuedRefresh).add(entityId);
      }
      return;
    }

    this._todoLoading = new Set(this._todoLoading).add(entityId);
    const errors = new Map(this._todoErrors);
    errors.delete(entityId);
    this._todoErrors = errors;

    try {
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
          { entity_id: entityId, status: ["needs_action", "completed"] },
          undefined,
          false,
          true
        ),
        rewardsRequest,
      ]);
      const response = result.response as
        | Record<string, { items?: unknown }>
        | undefined;
      const rawItems = response?.[entityId]?.items;
      const items = Array.isArray(rawItems)
        ? rawItems.filter(
            (item): item is TodoItemView =>
              typeof item === "object" &&
              item !== null &&
              typeof (item as TodoItemView).uid === "string" &&
              typeof (item as TodoItemView).summary === "string" &&
              ((item as TodoItemView).status === "needs_action" ||
                (item as TodoItemView).status === "completed")
          )
        : [];
      this._todoItems = new Map(this._todoItems).set(entityId, items);
      if (rewardsResponse) {
        const rewards = Object.fromEntries(
          Object.entries(rewardsResponse.rewards ?? {}).filter(
            ([, coins]) =>
              typeof coins === "number" && Number.isInteger(coins) && coins > 0
          )
        ) as Record<string, number>;
        this._todoRewards = new Map(this._todoRewards).set(entityId, rewards);
      }
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Unable to load this TODO list.";
      this._todoErrors = new Map(this._todoErrors).set(entityId, message);
    } finally {
      const loading = new Set(this._todoLoading);
      loading.delete(entityId);
      this._todoLoading = loading;
      if (this._todoQueuedRefresh.has(entityId)) {
        const queued = new Set(this._todoQueuedRefresh);
        queued.delete(entityId);
        this._todoQueuedRefresh = queued;
        void this._loadTodoItems(entityId);
      }
    }
  }

  private async _toggleTodo(entityId: string, item: TodoItemView): Promise<void> {
    const hass = this.hass;
    const actionId = `${entityId}:${item.uid}`;
    if (!hass || this._todoPendingActions.has(actionId)) return;

    this._todoPendingActions = new Set(this._todoPendingActions).add(actionId);
    try {
      await hass.callService("todo", "update_item", {
        entity_id: entityId,
        item: item.uid,
        status: item.status === "completed" ? "needs_action" : "completed",
      });
      await this._loadTodoItems(entityId, true);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Unable to update this TODO item.";
      this._todoErrors = new Map(this._todoErrors).set(entityId, message);
    } finally {
      const pending = new Set(this._todoPendingActions);
      pending.delete(actionId);
      this._todoPendingActions = pending;
    }
  }

  private _todoRows() {
    const allSelected = this._allSelected();
    return this._selectedPeople().flatMap((person) => {
      if (!person.todoEntity) return [];
      return (this._todoItems.get(person.todoEntity) ?? []).map((item) => ({
        person,
        entityId: person.todoEntity!,
        item,
        label: allSelected ? `${person.name}: ${item.summary}` : item.summary,
      }));
    });
  }

  private _todoMessage(): string {
    const linkedEntities = this._selectedPeople()
      .map((person) => person.todoEntity)
      .filter((entity): entity is string => Boolean(entity));
    if (linkedEntities.length === 0) return "No TODO list linked";
    for (const entityId of linkedEntities) {
      const error = this._todoErrors.get(entityId);
      if (error) return `TODO list error: ${error}`;
    }
    if (linkedEntities.some((entityId) => this._todoLoading.has(entityId))) {
      return "Loading TODO items…";
    }
    return "No TODO items";
  }

  protected render() {
    const people = this.people;
    const allSelected = this._allSelected();
    const chores = this._todayChores();
    const todos = this._todoRows();
    const done = chores.filter(({ chore }) => chore.done).length;
    const progress = chores.length > 0 ? (done / chores.length) * 100 : 0;

    return html`
      <div class="dashboard">
        <div class="overview">
          <div class="date-row">
            <span class="date">${this._dateLabel()}</span>
            <span class="today">Today</span>
          </div>

          <rc-person-picker
            .people=${people}
            .personColorSchemes=${this.personColorSchemes}
            .selectedPersonId=${this._selectedPersonId}
            @person-selected=${this._handlePersonSelected}
          ></rc-person-picker>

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
          <nav class="group-nav" aria-label="Filter routine sections">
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
            <button
              class="group-pill"
              aria-pressed=${this._activeGroup === "todo"}
              @click=${() => this._toggleGroup("todo")}
            >
              <span class="icon" aria-hidden="true">☑️</span>
              TODO
            </button>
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

          ${this._activeGroup === null || this._activeGroup === "todo"
            ? html`
                <section class="group" data-category="todo">
                  <h2><span class="icon" aria-hidden="true">☑️</span>TODO</h2>
                  ${todos.length > 0
                    ? html`
                        <div class="chores">
                          ${todos.map(({ person, entityId, item, label }) => {
                            const done = item.status === "completed";
                            const coins = this._todoRewards.get(entityId)?.[item.uid];
                            const actionId = `${entityId}:${item.uid}`;
                            const rewardLabel = coins ? `: ${coins} coins` : "";
                            return html`
                              <button
                                class="todo-row ${done ? "done" : ""}"
                                style=${`--person-accent: ${this._personPalette(person).accent}`}
                                aria-pressed=${done}
                                aria-label=${`${label}${rewardLabel}: ${done ? "completed" : "not completed"}`}
                                ?disabled=${this._todoPendingActions.has(actionId)}
                                @click=${() => this._toggleTodo(entityId, item)}
                              >
                                <span class="todo-check" aria-hidden="true">${done ? "✓" : nothing}</span>
                                <span class="todo-label">${label}</span>
                                ${coins
                                  ? html`<span class="todo-reward" title="Coin reward">🪙 ${coins}</span>`
                                  : nothing}
                              </button>
                            `;
                          })}
                        </div>
                        ${[...new Set(
                          this._selectedPeople()
                            .map((person) => person.todoEntity)
                            .filter((entity): entity is string => Boolean(entity))
                        )]
                          .filter((entityId) => this._todoErrors.has(entityId))
                          .map(
                            (entityId) => html`
                              <div class="todo-error" role="status">
                                TODO list error: ${this._todoErrors.get(entityId)}
                              </div>
                            `
                          )}
                      `
                    : html`<div class="empty">${this._todoMessage()}</div>`}
                </section>
              `
            : nothing}
        </div>
      </div>
    `;
  }
}

if (!customElements.get("rc-routine-dashboard")) {
  customElements.define("rc-routine-dashboard", RoutineDashboard);
}
