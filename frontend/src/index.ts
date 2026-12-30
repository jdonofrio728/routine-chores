/**
 * Entry point for the Routine Chores Lovelace card bundle.
 *
 * Registers the card with Home Assistant's card picker and defines the
 * custom elements. The integration serves this bundle at
 * /routine_chores/routine-chores-card.js (see static.py).
 */

import { DOMAIN } from "./ha";
import { RoutineChoresCard } from "./routine-chores-card";
import { RoutineChoresLedgerCard } from "./coin-ledger-card";
import { RoutineChoresSharedCard } from "./shared-chores-card";
import { RoutineChoresAddSharedCard } from "./add-shared-chore-card";

declare const __VERSION__: string;

// Announce the card to the Lovelace card picker.
interface CustomCardEntry {
  type: string;
  name: string;
  description: string;
  preview?: boolean;
  documentationURL?: string;
}
type WindowWithCards = Window & {
  customCards?: CustomCardEntry[];
  loadCardHelpers?: () => Promise<unknown>;
};

const win = window as WindowWithCards;
win.customCards = win.customCards || [];
win.customCards.push({
  type: "routine-chores-card",
  name: "Routine Chores",
  description: "Daily chore widgets or a touch-friendly, time-of-day routine dashboard.",
  preview: true,
  documentationURL: "https://github.com/jdonofrio728/routine-chores",
});
win.customCards.push({
  type: "routine-chores-ledger-card",
  name: "Routine Chores Coin Ledger",
  description: "Per-person coin balances and paginated transaction history.",
  preview: true,
  documentationURL: "https://github.com/jdonofrio728/routine-chores",
});
win.customCards.push({
  type: "routine-chores-shared-card",
  name: "Routine Chores Shared Chores",
  description: "Claim shared TODO chores for a person and their linked TODO list.",
  preview: true,
  documentationURL: "https://github.com/jdonofrio728/routine-chores",
});
win.customCards.push({
  type: "routine-chores-add-shared-card",
  name: "Routine Chores Add Shared Chore",
  description: "Create a shared TODO chore with an optional coin reward.",
  preview: true,
  documentationURL: "https://github.com/jdonofrio728/routine-chores",
});

console.info(
  `%c ROUTINE-CHORES-CARD %c ${__VERSION__} `,
  "color: white; background: #4caf50; font-weight: 700;",
  "color: #4caf50; background: white; font-weight: 700;"
);

// Defensive definitions (never re-define).
if (!customElements.get("routine-chores-card")) {
  customElements.define("routine-chores-card", RoutineChoresCard);
}

export { RoutineChoresCard, DOMAIN };
export { RoutineChoresLedgerCard };
export { RoutineChoresSharedCard };
export { RoutineChoresAddSharedCard };
