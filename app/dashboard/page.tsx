"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Spade,
  Calculator,
  GitBranch,
  Table2,
  MapPin,
  Flame,
  Target,
  Trophy,
  Activity,
} from "lucide-react";
import { aggregateStats, type AggregateStats } from "@/lib/stats";
import { createClient } from "@/lib/supabase";

const QUICK_ACTIONS = [
  { href: "/practice", label: "Basic Strategy", icon: Spade, desc: "Drill perfect plays" },
  { href: "/counting", label: "Counting", icon: Calculator, desc: "Keep the count" },
  { href: "/deviations", label: "Deviations", icon: GitBranch, desc: "Illustrious 18 + Fab 4" },
  { href: "/charts", label: "Charts", icon: Table2, desc: "Reference tables" },
  { href: "/casinos", label: "Casino Map", icon: MapPin, desc: "Scout the games" },
];

const TYPE_LABELS: Record<string, string> = {
  basic_strategy: "Basic Strategy",
  counting: "Counting",
  deviations: "Deviations",
};

function formatDuration(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return m > 0 ? `${m}m ${s}s` : `${s}s`;
}

export default function DashboardPage() {
  const [stats, setStats] = useState<AggregateStats | null>(null);
  const [firstName, setFirstName] = useState<string | null>(null);

  useEffect(() => {
    setStats(aggregateStats());
    const supabase = createClient();
    if (supabase) {
      supabase.auth.getUser().then(({ data: { user } }) => {
        const name =
          (user?.user_metadata?.display_name as string | undefined) ??
          user?.email?.split("@")[0];
        if (name) setFirstName(name.split(" ")[0]);
      });
    }
  }, []);

  const statCards = [
    { label: "Sessions", value: stats?.sessions ?? null, icon: Activity, color: "text-indigo-400" },
    { label: "Accuracy", value: stats ? `${stats.accuracy}%` : null, icon: Target, color: "text-mint" },
    { label: "Current streak", value: stats ? `${stats.currentStreak}d` : null, icon: Flame, color: "text-gold" },
    { label: "Best streak", value: stats ? `${stats.bestStreak}d` : null, icon: Trophy, color: "text-gold" },
  ];

  return (
    <div className="max-w-5xl mx-auto px-4 md:px-8 py-8 md:py-12">
      <h1 className="font-display text-2xl md:text-3xl font-bold">
        {firstName ? `Welcome back, ${firstName}.` : "Welcome back."}
      </h1>
      <p className="mt-1.5 text-ink-muted text-sm">
        The count doesn&apos;t keep itself. Where to?
      </p>

      {/* Stats */}
      <div className="mt-8 grid grid-cols-2 md:grid-cols-4 gap-4">
        {statCards.map((s, i) => (
          <motion.div
            key={s.label}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.06 }}
            className="panel p-5"
          >
            <s.icon size={18} className={s.color} />
            {s.value === null ? (
              <div className="skeleton h-8 w-16 mt-3" />
            ) : (
              <div className="mt-3 font-mono text-2xl font-bold tabular-nums">
                {s.value}
              </div>
            )}
            <div className="mt-1 text-xs text-ink-muted">{s.label}</div>
          </motion.div>
        ))}
      </div>

      {/* Quick actions */}
      <h2 className="mt-10 font-display text-lg font-semibold">Jump in</h2>
      <div className="mt-4 grid grid-cols-2 md:grid-cols-5 gap-4">
        {QUICK_ACTIONS.map((a, i) => (
          <motion.div
            key={a.href}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 + i * 0.06 }}
          >
            <Link
              href={a.href}
              className="panel p-4 flex flex-col gap-2 hover:border-mint/40 hover:shadow-glow transition-all group h-full"
            >
              <a.icon size={20} className="text-ink-muted group-hover:text-mint transition-colors" />
              <span className="text-sm font-semibold">{a.label}</span>
              <span className="text-[11px] text-ink-muted">{a.desc}</span>
            </Link>
          </motion.div>
        ))}
      </div>

      {/* Recent activity */}
      <h2 className="mt-10 font-display text-lg font-semibold">Recent sessions</h2>
      <div className="mt-4 panel divide-y divide-white/[0.05]">
        {stats === null ? (
          Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="p-4">
              <div className="skeleton h-5 w-full" />
            </div>
          ))
        ) : stats.recent.length === 0 ? (
          <div className="p-8 text-center text-sm text-ink-muted">
            No sessions yet. Run your first drill — accuracy tracking starts
            immediately.
          </div>
        ) : (
          stats.recent.map((s) => (
            <div key={s.id} className="p-4 flex items-center gap-4 text-sm">
              <span className="font-medium w-36 shrink-0">
                {TYPE_LABELS[s.type] ?? s.type}
              </span>
              <span className="text-ink-muted text-xs">
                {new Date(s.createdAt).toLocaleDateString(undefined, {
                  month: "short",
                  day: "numeric",
                })}
              </span>
              <span className="ml-auto font-mono text-xs text-ink-muted">
                {s.handsPlayed} hands · {formatDuration(s.durationSeconds)}
              </span>
              <span
                className={`font-mono font-bold tabular-nums ${
                  s.accuracy >= 90
                    ? "text-mint"
                    : s.accuracy >= 70
                      ? "text-gold"
                      : "text-danger"
                }`}
              >
                {Math.round(s.accuracy)}%
              </span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
