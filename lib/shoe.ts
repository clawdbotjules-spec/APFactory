import type { Card, Rank, Suit } from "./types";

const SUITS: Suit[] = ["♠", "♥", "♦", "♣"];
const RANKS: Rank[] = [
  "A",
  "2",
  "3",
  "4",
  "5",
  "6",
  "7",
  "8",
  "9",
  "10",
  "J",
  "Q",
  "K",
];

let cardSeq = 0;

/** Fisher–Yates shuffle, in place. */
export function shuffle<T>(arr: T[]): T[] {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/** Build and shuffle a shoe of N standard 52-card decks. */
export function buildShoe(decks: number): Card[] {
  const shoe: Card[] = [];
  for (let d = 0; d < decks; d++) {
    for (const suit of SUITS) {
      for (const rank of RANKS) {
        shoe.push({ rank, suit, id: `${rank}${suit}-${d}-${cardSeq++}` });
      }
    }
  }
  return shuffle(shoe);
}

/** Blackjack value of a single card. Ace counts as 11 here; hand logic soft-adjusts. */
export function cardValue(rank: Rank): number {
  if (rank === "A") return 11;
  if (rank === "K" || rank === "Q" || rank === "J" || rank === "10") return 10;
  return parseInt(rank, 10);
}

/** Hi-Lo count value: 2-6 → +1, 7-9 → 0, 10-A → -1. */
export function hiLoValue(rank: Rank): number {
  const v = cardValue(rank);
  if (v >= 2 && v <= 6) return 1;
  if (v >= 7 && v <= 9) return 0;
  return -1;
}

export interface HandValue {
  total: number;
  soft: boolean;
  blackjack: boolean;
  bust: boolean;
}

/** Best blackjack total for a hand, tracking softness. */
export function handValue(cards: Card[]): HandValue {
  let total = 0;
  let aces = 0;
  for (const c of cards) {
    total += cardValue(c.rank);
    if (c.rank === "A") aces++;
  }
  while (total > 21 && aces > 0) {
    total -= 10;
    aces--;
  }
  return {
    total,
    soft: aces > 0,
    blackjack: cards.length === 2 && total === 21,
    bust: total > 21,
  };
}

export function isPair(cards: Card[]): boolean {
  return (
    cards.length === 2 && cardValue(cards[0].rank) === cardValue(cards[1].rank)
  );
}

/** True count = running count / decks remaining (rounded down toward zero floor convention). */
export function trueCount(runningCount: number, decksRemaining: number): number {
  if (decksRemaining <= 0) return runningCount;
  return Math.floor(runningCount / decksRemaining);
}

export function decksRemaining(cardsLeft: number): number {
  return Math.max(cardsLeft / 52, 0.5);
}
