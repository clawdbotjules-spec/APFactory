"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { createClient } from "@/lib/supabase";

interface Props {
  mode: "login" | "signup";
}

export default function AuthForm({ mode }: Props) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const supabase = createClient();
  const next = searchParams.get("next") ?? "/dashboard";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!supabase) {
      // Demo mode — no backend configured; let the user straight in.
      router.push(next);
      return;
    }

    setLoading(true);
    const { error } =
      mode === "signup"
        ? await supabase.auth.signUp({
            email,
            password,
            options: {
              data: { display_name: email.split("@")[0] },
            },
          })
        : await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);

    if (error) {
      setError(error.message);
      return;
    }
    router.push(next);
    router.refresh();
  };

  const handleGoogle = async () => {
    if (!supabase) {
      router.push(next);
      return;
    }
    await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}${next}`,
      },
    });
  };

  return (
    <div className="min-h-screen grid place-items-center px-6 relative">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(99,102,241,0.08),transparent_60%)]" />
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="panel w-full max-w-sm p-8 relative"
      >
        <Link href="/" className="flex items-center gap-2.5 justify-center">
          <span className="grid place-items-center w-10 h-10 rounded-lg border border-mint/60 font-mono font-bold text-mint">
            21
          </span>
        </Link>
        <h1 className="mt-5 font-display text-xl font-semibold text-center">
          {mode === "signup" ? "Create your account" : "Welcome back"}
        </h1>
        <p className="mt-1.5 text-sm text-ink-muted text-center">
          {mode === "signup"
            ? "7 days free. No card required to train."
            : "Pick up the count where you left off."}
        </p>

        <form onSubmit={handleSubmit} className="mt-7 space-y-4">
          <input
            type="email"
            required
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="input-dark"
            autoComplete="email"
          />
          <input
            type="password"
            required
            minLength={8}
            placeholder="Password (8+ characters)"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="input-dark"
            autoComplete={mode === "signup" ? "new-password" : "current-password"}
          />
          {error && (
            <p className="text-danger text-xs bg-danger/10 border border-danger/30 rounded-lg px-3 py-2">
              {error}
            </p>
          )}
          <button type="submit" disabled={loading} className="btn-primary w-full">
            {loading
              ? "Working…"
              : mode === "signup"
                ? "Start free trial"
                : "Log in"}
          </button>
        </form>

        <div className="my-5 flex items-center gap-3 text-xs text-ink-muted">
          <div className="flex-1 h-px bg-white/10" />
          or
          <div className="flex-1 h-px bg-white/10" />
        </div>

        <button onClick={handleGoogle} className="btn-ghost w-full">
          <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden>
            <path
              fill="currentColor"
              d="M21.35 11.1h-9.17v2.73h6.51c-.33 3.81-3.5 5.44-6.5 5.44C8.36 19.27 5 16.25 5 12c0-4.1 3.2-7.27 7.2-7.27 3.09 0 4.9 1.97 4.9 1.97L19 4.72S16.56 2 12.1 2C6.42 2 2.03 6.8 2.03 12c0 5.05 4.13 10 10.22 10 5.35 0 9.25-3.67 9.25-9.09 0-1.15-.15-1.81-.15-1.81"
            />
          </svg>
          Continue with Google
        </button>

        {!supabase && (
          <p className="mt-4 text-[11px] text-gold/80 bg-gold/5 border border-gold/20 rounded-lg px-3 py-2 text-center">
            Demo mode — Supabase isn&apos;t configured, so you&apos;ll go straight
            to the app without an account.
          </p>
        )}

        <p className="mt-6 text-xs text-ink-muted text-center">
          {mode === "signup" ? (
            <>
              Already have an account?{" "}
              <Link href="/login" className="text-mint hover:underline">
                Log in
              </Link>
            </>
          ) : (
            <>
              New here?{" "}
              <Link href="/signup" className="text-mint hover:underline">
                Start your free trial
              </Link>
            </>
          )}
        </p>
      </motion.div>
    </div>
  );
}
