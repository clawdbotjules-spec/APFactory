// Casino reviews — Supabase-backed when configured, localStorage fallback in
// demo mode so the review flow is fully usable either way.

"use client";

import { createClient } from "./supabase";
import type { CasinoReview } from "./types";

const KEY = "21edge_reviews";

function loadLocal(): CasinoReview[] {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? "[]");
  } catch {
    return [];
  }
}

function saveLocal(reviews: CasinoReview[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(reviews.slice(0, 500)));
  } catch {
    // best-effort
  }
}

export async function fetchReviews(casinoId: string): Promise<CasinoReview[]> {
  const supabase = createClient();
  if (supabase) {
    const { data, error } = await supabase
      .from("casino_reviews")
      .select("id, casino_id, rating, review_text, tags, created_at, profiles(display_name)")
      .eq("casino_id", casinoId)
      .order("created_at", { ascending: false });
    if (!error && data) {
      return data.map((r: Record<string, unknown>) => ({
        id: String(r.id),
        casinoId: String(r.casino_id),
        rating: Number(r.rating),
        reviewText: String(r.review_text ?? ""),
        tags: (r.tags as string[]) ?? [],
        createdAt: String(r.created_at),
        userName:
          ((r.profiles as { display_name?: string } | null)?.display_name) ??
          "player",
      }));
    }
  }
  return loadLocal()
    .filter((r) => r.casinoId === casinoId)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function submitReview(
  review: Omit<CasinoReview, "id" | "createdAt" | "userName">
): Promise<CasinoReview> {
  const supabase = createClient();
  if (supabase) {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (user) {
      const { data, error } = await supabase
        .from("casino_reviews")
        .insert({
          casino_id: review.casinoId,
          user_id: user.id,
          rating: review.rating,
          review_text: review.reviewText,
          tags: review.tags,
        })
        .select("id, created_at")
        .single();
      if (!error && data) {
        return {
          ...review,
          id: String(data.id),
          createdAt: String(data.created_at),
          userName:
            (user.user_metadata?.display_name as string | undefined) ??
            user.email?.split("@")[0] ??
            "you",
        };
      }
    }
  }
  const local: CasinoReview = {
    ...review,
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
    userName: "you",
  };
  saveLocal([local, ...loadLocal()]);
  return local;
}

export interface PendingCasino {
  name: string;
  address: string;
  city: string;
  state: string;
  details: string;
}

/** Submit a new casino for admin review (pending status). */
export async function submitCasino(c: PendingCasino): Promise<boolean> {
  const supabase = createClient();
  if (supabase) {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (user) {
      const { error } = await supabase.from("casinos").insert({
        name: c.name,
        city: c.city,
        state: c.state,
        penetration: null,
        rules: {},
        status: "pending",
        submitted_by: user.id,
      });
      return !error;
    }
  }
  // Demo mode — accept and discard.
  return true;
}
