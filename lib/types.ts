// Core domain types for 21 Edge.

export type Suit = "♠" | "♥" | "♦" | "♣";
export type Rank =
  | "A"
  | "2"
  | "3"
  | "4"
  | "5"
  | "6"
  | "7"
  | "8"
  | "9"
  | "10"
  | "J"
  | "Q"
  | "K";

export interface Card {
  rank: Rank;
  suit: Suit;
  /** Stable id for React keys / animation tracking. */
  id: string;
}

export type Action = "hit" | "stand" | "double" | "split" | "surrender";

export interface TableRules {
  decks: 1 | 2 | 6 | 8;
  /** Dealer hits soft 17 when true (H17), stands when false (S17). */
  h17: boolean;
  /** Double after split allowed. */
  das: boolean;
  /** Late surrender allowed. */
  surrender: boolean;
}

export const DEFAULT_RULES: TableRules = {
  decks: 6,
  h17: true,
  das: true,
  surrender: true,
};

export interface StrategyResult {
  /** The correct play given full rule set. */
  action: Action;
  /** Fallback when the primary action is unavailable (e.g. can't double). */
  fallback?: Action;
  /** One-line explanation used in tooltips and feedback. */
  why: string;
}

export interface Deviation {
  id: string;
  group: "illustrious18" | "fab4";
  /** Human-readable hand, e.g. "16 vs 10". */
  label: string;
  /** Player total, "10,10" for the tens split, or "insurance". */
  hand: string;
  dealerCard: string;
  basicPlay: Action | "no insurance";
  deviationPlay: Action | "insurance";
  trueCountThreshold: number;
  /** ">=" means take the deviation at or above the index; "<=" at or below. */
  direction: ">=" | "<=";
  note: string;
}

export interface Casino {
  id: string;
  name: string;
  city: string;
  state: string;
  latitude: number;
  longitude: number;
  minBet: number | null;
  maxBet: number | null;
  numDecks: number | null;
  penetration: string | null;
  numTables: number | null;
  rules: {
    h17?: boolean;
    das?: boolean;
    surrender?: boolean;
    rsa?: boolean;
  };
}

export interface CasinoReview {
  id: string;
  casinoId: string;
  userName: string;
  rating: number;
  reviewText: string;
  tags: string[];
  createdAt: string;
}

export const REVIEW_TAGS = [
  "good_penetration",
  "low_minimums",
  "heat_warning",
  "friendly_dealers",
  "crowded",
  "good_rules",
  "high_limits",
  "back_off_risk",
] as const;

export type ReviewTag = (typeof REVIEW_TAGS)[number];

export const REVIEW_TAG_LABELS: Record<ReviewTag, string> = {
  good_penetration: "Good penetration",
  low_minimums: "Low minimums",
  heat_warning: "Heat warning",
  friendly_dealers: "Friendly dealers",
  crowded: "Crowded",
  good_rules: "Good rules",
  high_limits: "High limits",
  back_off_risk: "Back-off risk",
};

export interface PracticeSession {
  id: string;
  type: "basic_strategy" | "counting" | "deviations";
  handsPlayed: number;
  correct: number;
  accuracy: number;
  durationSeconds: number;
  createdAt: string;
}

export interface Profile {
  id: string;
  displayName: string | null;
  email: string | null;
  trialStart: string;
  subscriptionStatus: "trialing" | "active" | "canceled" | "expired";
  subscriptionEnd: string | null;
  stripeCustomerId: string | null;
}
