"use client";

// Slide-in detail panel: casino conditions, community rating and reviews.

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X, Send } from "lucide-react";
import Stars from "@/components/ui/Stars";
import { fetchReviews, submitReview } from "@/lib/reviews";
import {
  REVIEW_TAGS,
  REVIEW_TAG_LABELS,
  type Casino,
  type CasinoReview,
  type ReviewTag,
} from "@/lib/types";

interface Props {
  casino: Casino | null;
  onClose: () => void;
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg bg-white/[0.03] p-3">
      <div className="text-[10px] uppercase tracking-widest text-ink-muted">
        {label}
      </div>
      <div className="mt-1 font-mono text-sm font-semibold">{value}</div>
    </div>
  );
}

export default function CasinoPanel({ casino, onClose }: Props) {
  const [reviews, setReviews] = useState<CasinoReview[] | null>(null);
  const [rating, setRating] = useState(0);
  const [text, setText] = useState("");
  const [tags, setTags] = useState<Set<ReviewTag>>(new Set());
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!casino) return;
    setReviews(null);
    setRating(0);
    setText("");
    setTags(new Set());
    fetchReviews(casino.id).then(setReviews);
  }, [casino]);

  const avgRating =
    reviews && reviews.length > 0
      ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length
      : null;

  const toggleTag = (t: ReviewTag) =>
    setTags((prev) => {
      const next = new Set(prev);
      if (next.has(t)) next.delete(t);
      else next.add(t);
      return next;
    });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!casino || rating === 0 || submitting) return;
    setSubmitting(true);
    const review = await submitReview({
      casinoId: casino.id,
      rating,
      reviewText: text.trim(),
      tags: Array.from(tags),
    });
    setReviews((prev) => [review, ...(prev ?? [])]);
    setRating(0);
    setText("");
    setTags(new Set());
    setSubmitting(false);
  };

  return (
    <AnimatePresence>
      {casino && (
        <motion.aside
          key={casino.id}
          initial={{ x: "100%" }}
          animate={{ x: 0 }}
          exit={{ x: "100%" }}
          transition={{ type: "spring", stiffness: 300, damping: 32 }}
          className="absolute right-0 top-0 bottom-0 z-20 w-full sm:w-[400px] bg-surface/95 backdrop-blur border-l border-white/[0.08] overflow-y-auto"
        >
          <div className="sticky top-0 bg-surface/95 backdrop-blur px-5 py-4 border-b border-white/[0.06] flex items-start justify-between gap-3 z-10">
            <div>
              <h2 className="font-display text-lg font-bold leading-tight">
                {casino.name}
              </h2>
              <p className="text-xs text-ink-muted mt-0.5">
                {casino.city}, {casino.state}
              </p>
              <div className="mt-1.5 flex items-center gap-2">
                <Stars value={avgRating ?? 0} />
                <span className="font-mono text-xs text-ink-muted">
                  {avgRating
                    ? `${avgRating.toFixed(1)} (${reviews!.length})`
                    : "No reviews yet"}
                </span>
              </div>
            </div>
            <button
              onClick={onClose}
              className="text-ink-muted hover:text-ink shrink-0 mt-1"
              aria-label="Close panel"
            >
              <X size={18} />
            </button>
          </div>

          <div className="p-5 space-y-5">
            {/* Conditions */}
            <div className="grid grid-cols-2 gap-2">
              <Detail
                label="Blackjack tables"
                value={casino.numTables ? `~${casino.numTables}` : "Unknown"}
              />
              <Detail
                label="Bets"
                value={
                  casino.minBet
                    ? `$${casino.minBet}–$${casino.maxBet?.toLocaleString() ?? "?"}`
                    : "Unknown"
                }
              />
              <Detail
                label="Decks"
                value={casino.numDecks ? `${casino.numDecks}` : "Unknown"}
              />
              <Detail label="Penetration" value={casino.penetration ?? "Unknown"} />
            </div>
            <div className="flex flex-wrap gap-1.5 text-[11px] font-mono">
              <span className="rounded-full border border-indigo/40 text-indigo-400 px-2.5 py-1">
                {casino.rules.h17 === false ? "S17" : "H17"}
              </span>
              <span
                className={`rounded-full border px-2.5 py-1 ${
                  casino.rules.das
                    ? "border-mint/40 text-mint"
                    : "border-white/10 text-ink-muted"
                }`}
              >
                {casino.rules.das ? "DAS" : "No DAS"}
              </span>
              <span
                className={`rounded-full border px-2.5 py-1 ${
                  casino.rules.surrender
                    ? "border-mint/40 text-mint"
                    : "border-white/10 text-ink-muted"
                }`}
              >
                {casino.rules.surrender ? "Surrender" : "No surrender"}
              </span>
            </div>

            {/* Review form */}
            <form
              onSubmit={handleSubmit}
              className="rounded-xl border border-white/[0.08] p-4 space-y-3"
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold">Leave a report</span>
                <Stars value={rating} onChange={setRating} size={18} />
              </div>
              <textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                rows={3}
                placeholder="Rules, penetration, heat, minimums you actually saw…"
                className="input-dark resize-none"
              />
              <div className="flex flex-wrap gap-1.5">
                {REVIEW_TAGS.map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => toggleTag(t)}
                    className={`rounded-full border px-2.5 py-1 text-[11px] transition-colors ${
                      tags.has(t)
                        ? t === "heat_warning" || t === "back_off_risk"
                          ? "border-danger/60 text-danger bg-danger/10"
                          : "border-mint/60 text-mint bg-mint/10"
                        : "border-white/10 text-ink-muted hover:text-ink"
                    }`}
                  >
                    {REVIEW_TAG_LABELS[t]}
                  </button>
                ))}
              </div>
              <button
                type="submit"
                disabled={rating === 0 || submitting}
                className="btn-primary w-full !py-2.5"
              >
                <Send size={14} />
                {submitting ? "Posting…" : "Post review"}
              </button>
            </form>

            {/* Reviews list */}
            <div className="space-y-3">
              {reviews === null ? (
                Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className="skeleton h-20" />
                ))
              ) : reviews.length === 0 ? (
                <p className="text-xs text-ink-muted text-center py-4">
                  No reports yet. First one in gets the good karma.
                </p>
              ) : (
                reviews.map((r) => (
                  <div
                    key={r.id}
                    className="rounded-xl bg-white/[0.03] border border-white/[0.05] p-4"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold">{r.userName}</span>
                      <span className="text-[10px] text-ink-muted font-mono">
                        {new Date(r.createdAt).toLocaleDateString(undefined, {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        })}
                      </span>
                    </div>
                    <div className="mt-1.5">
                      <Stars value={r.rating} size={13} />
                    </div>
                    {r.reviewText && (
                      <p className="mt-2 text-xs leading-relaxed text-ink/90">
                        {r.reviewText}
                      </p>
                    )}
                    {r.tags.length > 0 && (
                      <div className="mt-2.5 flex flex-wrap gap-1.5">
                        {r.tags.map((t) => (
                          <span
                            key={t}
                            className={`rounded-full border px-2 py-0.5 text-[10px] ${
                              t === "heat_warning" || t === "back_off_risk"
                                ? "border-danger/40 text-danger"
                                : "border-white/10 text-ink-muted"
                            }`}
                          >
                            {REVIEW_TAG_LABELS[t as ReviewTag] ?? t}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
