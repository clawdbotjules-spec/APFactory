"use client";

// Pricing / paywall — Stripe Checkout with a 7-day trial, or the Customer
// Portal when the user already has an active subscription.

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { Check, AlertTriangle } from "lucide-react";
import { createClient, computeAccess } from "@/lib/supabase";

const FEATURES = [
  "Unlimited basic strategy drills with full rule variations",
  "Hi-Lo counting trainer with speed modes down to 0.25s",
  "True count conversion practice",
  "Illustrious 18 + Fab 4 reference and quiz mode",
  "Interactive strategy charts with study mode",
  "Full casino map with community reviews",
  "Session stats, accuracy tracking and streaks",
];

function PricingContent() {
  const searchParams = useSearchParams();
  const expired = searchParams.get("expired") === "1";
  const [status, setStatus] = useState<"loading" | "subscribed" | "unsubscribed">("loading");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const supabase = createClient();
    if (!supabase) {
      setStatus("unsubscribed");
      return;
    }
    (async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        setStatus("unsubscribed");
        return;
      }
      const { data: profile } = await supabase
        .from("profiles")
        .select("trial_start, subscription_status")
        .eq("id", user.id)
        .single();
      setStatus(
        computeAccess(profile ?? {}).reason === "active"
          ? "subscribed"
          : "unsubscribed"
      );
    })();
  }, []);

  const startCheckout = async () => {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/create-checkout", { method: "POST" });
      const data = await res.json();
      if (data.url) {
        window.location.href = data.url;
      } else {
        setError(data.error ?? "Checkout is not configured yet.");
      }
    } catch {
      setError("Something went wrong starting checkout.");
    } finally {
      setBusy(false);
    }
  };

  const openPortal = async () => {
    setBusy(true);
    try {
      const res = await fetch("/api/create-portal", { method: "POST" });
      const data = await res.json();
      if (data.url) window.location.href = data.url;
      else setError(data.error ?? "Portal is not configured yet.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen grid place-items-center px-4 py-16 relative">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(0,229,160,0.06),transparent_60%)]" />
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative w-full max-w-md"
      >
        <Link href="/" className="flex justify-center mb-8">
          <span className="grid place-items-center w-10 h-10 rounded-lg border border-mint/60 font-mono font-bold text-mint">
            21
          </span>
        </Link>

        {expired && (
          <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-gold/30 bg-gold/5 px-4 py-3 text-sm text-gold">
            <AlertTriangle size={16} className="mt-0.5 shrink-0" />
            Your free trial has ended. Subscribe to keep training — your stats
            and progress are safe.
          </div>
        )}

        <div className="panel p-8 relative overflow-hidden">
          <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-mint to-transparent" />
          <h1 className="font-display text-xl font-bold">Full Access</h1>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="font-display text-5xl font-bold">$15</span>
            <span className="text-ink-muted">/month</span>
          </div>
          <p className="mt-1.5 text-xs font-mono text-gold">
            7-day free trial · cancel anytime
          </p>

          <ul className="mt-7 space-y-2.5">
            {FEATURES.map((f) => (
              <li key={f} className="flex items-start gap-2.5 text-sm">
                <Check size={15} className="text-mint mt-0.5 shrink-0" />
                {f}
              </li>
            ))}
          </ul>

          {status === "loading" ? (
            <div className="skeleton h-12 mt-8" />
          ) : status === "subscribed" ? (
            <div className="mt-8 space-y-3">
              <div className="rounded-xl border border-mint/40 bg-mint/10 px-4 py-3 text-center text-sm text-mint font-semibold">
                You have full access
              </div>
              <button onClick={openPortal} disabled={busy} className="btn-ghost w-full">
                Manage subscription
              </button>
            </div>
          ) : (
            <button
              onClick={startCheckout}
              disabled={busy}
              className="btn-primary w-full mt-8 !py-3.5 shadow-glow"
            >
              {busy ? "Redirecting…" : "Start 7-day free trial"}
            </button>
          )}

          {error && (
            <p className="mt-3 text-xs text-danger text-center">{error}</p>
          )}
        </div>

        <p className="mt-5 text-center text-xs text-ink-muted">
          <Link href="/dashboard" className="hover:text-ink underline underline-offset-2">
            Back to dashboard
          </Link>
        </p>
      </motion.div>
    </div>
  );
}

export default function PricingPage() {
  return (
    <Suspense>
      <PricingContent />
    </Suspense>
  );
}
