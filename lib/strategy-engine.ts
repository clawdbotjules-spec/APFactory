// Deterministic basic strategy engine.
//
// Takes (player cards, dealer upcard, rules) and returns the correct action
// plus a fallback when the primary action is unavailable. Based on
// composition-independent multi-deck basic strategy with S17/H17, DAS and
// late-surrender adjustments.

import type { Action, Card, StrategyResult, TableRules } from "./types";
import { cardValue, handValue, isPair } from "./shoe";

/** Dealer upcard normalized: 2-10, 11 = Ace. */
export function dealerValue(card: Card): number {
  return cardValue(card.rank);
}

interface Ctx {
  rules: TableRules;
  /** First two cards — double/surrender only legal here. */
  firstTwo: boolean;
  /** Whether this hand is the result of a split (affects surrender/double). */
  afterSplit: boolean;
}

function r(action: Action, why: string, fallback?: Action): StrategyResult {
  return { action, fallback, why };
}

/** Double if allowed, otherwise fall back. */
function dbl(ctx: Ctx, fallback: Action, why: string): StrategyResult {
  if (ctx.firstTwo && (!ctx.afterSplit || ctx.rules.das)) {
    return r("double", why, fallback);
  }
  return r(fallback, why);
}

function surr(ctx: Ctx, fallback: Action, why: string): StrategyResult {
  if (ctx.rules.surrender && ctx.firstTwo && !ctx.afterSplit) {
    return r("surrender", why, fallback);
  }
  return r(fallback, why);
}

function hardStrategy(total: number, up: number, ctx: Ctx): StrategyResult {
  const { h17 } = ctx.rules;

  // Surrender checks come first (late surrender).
  if (total === 16 && (up === 9 || up === 10 || up === 11)) {
    const fb: Action = "hit";
    const res = surr(ctx, fb, "Hard 16 loses too often vs a strong upcard — surrender saves half the bet.");
    if (res.action === "surrender") return res;
  }
  if (total === 15 && (up === 10 || (h17 && up === 11))) {
    const res = surr(ctx, "hit", "Hard 15 vs a ten (and vs ace under H17) is a big underdog — surrender.");
    if (res.action === "surrender") return res;
  }
  if (h17 && total === 17 && up === 11) {
    const res = surr(ctx, "stand", "Under H17 the dealer's ace is stronger — surrender hard 17 vs ace.");
    if (res.action === "surrender") return res;
  }

  if (total >= 17) return r("stand", "Hard 17+ always stands — the bust risk outweighs any improvement.");
  if (total >= 13) {
    return up <= 6
      ? r("stand", "Stand on stiff hands vs a weak dealer upcard (2–6) and let the dealer bust.")
      : r("hit", "The dealer's strong upcard (7–A) means you must improve — hit.");
  }
  if (total === 12) {
    return up >= 4 && up <= 6
      ? r("stand", "12 stands only vs 4–6, where the dealer busts most often.")
      : r("hit", "12 vs 2, 3 or a strong card — the dealer makes too many hands, so hit.");
  }
  if (total === 11) {
    if (up === 11 && !h17) {
      return r("hit", "Vs an ace under S17, 11 hits — doubling is only correct under H17.");
    }
    return dbl(ctx, "hit", "11 is the best doubling hand — maximum chance to make 21.");
  }
  if (total === 10) {
    return up <= 9
      ? dbl(ctx, "hit", "10 doubles vs 2–9 — you out-total everything the dealer likely makes.")
      : r("hit", "Never double 10 into a ten or ace — just hit.");
  }
  if (total === 9) {
    return up >= 3 && up <= 6
      ? dbl(ctx, "hit", "9 doubles vs 3–6 while the dealer is weakest.")
      : r("hit", "9 vs anything else is a plain hit.");
  }
  return r("hit", "8 or less always hits — you can't bust.");
}

function softStrategy(total: number, up: number, ctx: Ctx): StrategyResult {
  const { h17 } = ctx.rules;

  if (total >= 20) return r("stand", "Soft 20 is a made hand — always stand.");
  if (total === 19) {
    if (h17 && up === 6) {
      return dbl(ctx, "stand", "Under H17, soft 19 doubles vs 6 — the dealer busts often enough to press.");
    }
    return r("stand", "Soft 19 stands — a strong made hand.");
  }
  if (total === 18) {
    if (up >= 2 && up <= 6) {
      return dbl(ctx, "stand", "Soft 18 doubles vs 2–6 — press the dealer's weakest cards.");
    }
    if (up === 7 || up === 8) {
      return r("stand", "Soft 18 stands vs 7–8 — 18 beats or pushes the dealer's likely total.");
    }
    return r("hit", "Soft 18 vs 9, 10 or ace is a loser — hit to improve.");
  }
  if (total === 17) {
    return up >= 3 && up <= 6
      ? dbl(ctx, "hit", "Soft 17 doubles vs 3–6 — you can't bust and the dealer is weak.")
      : r("hit", "Soft 17 hits — it never stands.");
  }
  if (total === 16 || total === 15) {
    return up >= 4 && up <= 6
      ? dbl(ctx, "hit", "Soft 15–16 doubles vs 4–6 only.")
      : r("hit", "Otherwise soft 15–16 hits.");
  }
  // Soft 13–14
  return up === 5 || up === 6
    ? dbl(ctx, "hit", "Soft 13–14 doubles vs 5–6 only.")
    : r("hit", "Otherwise soft 13–14 hits.");
}

function pairStrategy(pairCard: number, up: number, ctx: Ctx): StrategyResult | null {
  const { das, h17, surrender } = ctx.rules;

  if (pairCard === 11) return r("split", "Always split aces — two chances at 21 beats a clumsy soft 12.");
  if (pairCard === 10) return null; // Play as hard 20 → stand.
  if (pairCard === 9) {
    if ((up >= 2 && up <= 6) || up === 8 || up === 9) {
      return r("split", "9,9 splits vs 2–6 and 8–9; 18 isn't enough against those upcards.");
    }
    return r("stand", "9,9 stands vs 7, 10 and ace — 18 beats a dealer 17 and splitting into strength loses more.");
  }
  if (pairCard === 8) {
    if (up === 11 && h17 && surrender && ctx.firstTwo && !ctx.afterSplit) {
      return r("surrender", "Under H17 with surrender, 8,8 vs ace surrenders — even split hands lose too much.");
    }
    return r("split", "Always split 8,8 — hard 16 is the worst hand in blackjack.");
  }
  if (pairCard === 7) {
    return up <= 7
      ? r("split", "7,7 splits vs 2–7 — turn a bad 14 into two live hands.")
      : null; // Play as hard 14.
  }
  if (pairCard === 6) {
    const low = das ? 2 : 3;
    return up >= low && up <= 6
      ? r("split", "6,6 splits vs weak dealer cards (vs 2 only with DAS).")
      : null;
  }
  if (pairCard === 5) return null; // Never split fives — play as hard 10.
  if (pairCard === 4) {
    return das && (up === 5 || up === 6)
      ? r("split", "4,4 splits vs 5–6 only when you can double after the split.")
      : null; // Play as hard 8.
  }
  // 2,2 and 3,3
  const low = das ? 2 : 4;
  return up >= low && up <= 7
    ? r("split", "2,2 and 3,3 split vs 4–7 (vs 2–3 too with DAS).")
    : null;
}

export interface StrategyInput {
  playerCards: Card[];
  dealerUpcard: Card;
  rules: TableRules;
  /** Defaults to true when the hand has exactly two cards. */
  afterSplit?: boolean;
}

/** The core lookup: returns the correct basic-strategy action for any hand. */
export function basicStrategy(input: StrategyInput): StrategyResult {
  const { playerCards, dealerUpcard, rules } = input;
  const ctx: Ctx = {
    rules,
    firstTwo: playerCards.length === 2,
    afterSplit: input.afterSplit ?? false,
  };
  const up = dealerValue(dealerUpcard);
  const hv = handValue(playerCards);

  if (hv.bust) return r("stand", "Hand is bust.");

  if (isPair(playerCards) && !ctx.afterSplit) {
    const res = pairStrategy(cardValue(playerCards[0].rank), up, ctx);
    if (res) return res;
  }

  if (hv.soft && hv.total < 21) return softStrategy(hv.total, up, ctx);
  if (hv.total === 21) return r("stand", "21 — stand, obviously.");
  return hardStrategy(hv.total, up, ctx);
}

/** Convenience for chart rendering: lookup by abstract totals instead of cards. */
export function chartAction(
  kind: "hard" | "soft" | "pair",
  playerKey: number,
  dealerUp: number,
  rules: TableRules
): Action {
  const ctx: Ctx = { rules, firstTwo: true, afterSplit: false };
  if (kind === "pair") {
    const res = pairStrategy(playerKey, dealerUp, ctx);
    if (res) return res.action;
    // Fall through to the equivalent total hand.
    if (playerKey === 11) return "split";
    if (playerKey === 10) return "stand";
    return hardStrategy(playerKey * 2, dealerUp, ctx).action;
  }
  if (kind === "soft") return softStrategy(playerKey, dealerUp, ctx).action;
  return hardStrategy(playerKey, dealerUp, ctx).action;
}

export const ACTION_LABELS: Record<Action, string> = {
  hit: "Hit",
  stand: "Stand",
  double: "Double",
  split: "Split",
  surrender: "Surrender",
};
