// Session stats — localStorage-first so trainers work instantly (and in demo
// mode), with best-effort sync to Supabase when configured and signed in.

"use client";

import { createClient } from "./supabase";
import type { PracticeSession } from "./types";

const KEY = "21edge_sessions";

export function loadSessions(): PracticeSession[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? "[]");
  } catch {
    return [];
  }
}

export async function saveSession(
  session: Omit<PracticeSession, "id" | "createdAt">
): Promise<PracticeSession> {
  const full: PracticeSession = {
    ...session,
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
  };
  const all = [full, ...loadSessions()].slice(0, 200);
  try {
    localStorage.setItem(KEY, JSON.stringify(all));
  } catch {
    // Storage full or unavailable — stats are best-effort.
  }

  // Best-effort remote sync.
  const supabase = createClient();
  if (supabase) {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (user) {
      await supabase.from("practice_sessions").insert({
        user_id: user.id,
        type: full.type,
        hands_played: full.handsPlayed,
        correct: full.correct,
        accuracy: full.accuracy,
        duration_seconds: full.durationSeconds,
      });
    }
  }
  return full;
}

export interface AggregateStats {
  sessions: number;
  accuracy: number;
  currentStreak: number;
  bestStreak: number;
  recent: PracticeSession[];
}

/**
 * Streaks count consecutive calendar days with at least one session,
 * ending today (current) or anywhere in history (best).
 */
export function aggregateStats(): AggregateStats {
  const sessions = loadSessions();
  const totalHands = sessions.reduce((s, x) => s + x.handsPlayed, 0);
  const totalCorrect = sessions.reduce((s, x) => s + x.correct, 0);

  const days = Array.from(
    new Set(sessions.map((s) => s.createdAt.slice(0, 10)))
  ).sort();

  let bestStreak = 0;
  let run = 0;
  let prev: string | null = null;
  for (const day of days) {
    if (prev && new Date(day).getTime() - new Date(prev).getTime() === 86_400_000) {
      run += 1;
    } else {
      run = 1;
    }
    bestStreak = Math.max(bestStreak, run);
    prev = day;
  }

  let currentStreak = 0;
  const daySet = new Set(days);
  const cursor = new Date();
  // Today counts if practiced; otherwise streak may still be alive from yesterday.
  if (!daySet.has(cursor.toISOString().slice(0, 10))) {
    cursor.setDate(cursor.getDate() - 1);
  }
  while (daySet.has(cursor.toISOString().slice(0, 10))) {
    currentStreak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }

  return {
    sessions: sessions.length,
    accuracy: totalHands > 0 ? Math.round((totalCorrect / totalHands) * 100) : 0,
    currentStreak,
    bestStreak,
    recent: sessions.slice(0, 5),
  };
}
