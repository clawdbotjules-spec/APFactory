"use client";

// Strategy Charts — interactive, rule-aware tables generated live from the
// strategy engine (never hardcoded images). Includes hover tooltips and a
// study mode that hides colors for self-testing.

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { GraduationCap } from "lucide-react";
import { chartAction, ACTION_LABELS } from "@/lib/strategy-engine";
import { DEFAULT_RULES, type Action, type TableRules } from "@/lib/types";

const DEALER_CARDS = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
const HARD_TOTALS = [17, 16, 15, 14, 13, 12, 11, 10, 9, 8, 7, 6, 5];
const SOFT_TOTALS = [20, 19, 18, 17, 16, 15, 14, 13];
const PAIRS = [11, 10, 9, 8, 7, 6, 5, 4, 3, 2];

const ACTION_STYLES: Record<Action, string> = {
  hit: "bg-[#F87171]/80 text-[#450a0a]",
  stand: "bg-[#60A5FA]/80 text-[#172554]",
  double: "bg-[#34D399]/80 text-[#052e16]",
  split: "bg-[#FBBF24]/80 text-[#451a03]",
  surrender: "bg-[#A78BFA]/80 text-[#2e1065]",
};

const ACTION_SHORT: Record<Action, string> = {
  hit: "H",
  stand: "S",
  double: "D",
  split: "P",
  surrender: "R",
};

const EXPLANATIONS: Record<Action, string> = {
  hit: "Take a card — standing loses more here.",
  stand: "Keep your total and let the dealer act.",
  double: "Double your bet, take exactly one card.",
  split: "Split into two hands, one bet each.",
  surrender: "Give up half the bet — this hand loses more than that on average.",
};

interface Tooltip {
  x: number;
  y: number;
  hand: string;
  dealer: string;
  action: Action;
}

function dealerLabel(d: number): string {
  return d === 11 ? "A" : String(d);
}

function ChartTable({
  kind,
  rows,
  rowLabel,
  rules,
  studyMode,
  onHover,
  onLeave,
}: {
  kind: "hard" | "soft" | "pair";
  rows: number[];
  rowLabel: (r: number) => string;
  rules: TableRules;
  studyMode: boolean;
  onHover: (t: Tooltip) => void;
  onLeave: () => void;
}) {
  const [revealed, setRevealed] = useState<Set<string>>(new Set());

  const cellFor = (row: number, dealer: number): Action =>
    chartAction(kind, row, dealer, rules);

  return (
    <div className="overflow-x-auto">
      <table className="border-separate border-spacing-[3px] font-mono text-xs w-full min-w-[440px]">
        <thead>
          <tr>
            <th className="text-ink-muted text-[10px] px-2 text-left">
              {kind === "hard" ? "Hard" : kind === "soft" ? "Soft" : "Pair"}
            </th>
            {DEALER_CARDS.map((d) => (
              <th key={d} className="text-ink-muted font-bold px-1 py-1.5 w-9">
                {dealerLabel(d)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row}>
              <td className="text-ink font-bold pr-2 whitespace-nowrap">
                {rowLabel(row)}
              </td>
              {DEALER_CARDS.map((d) => {
                const action = cellFor(row, d);
                const key = `${row}-${d}`;
                const hidden = studyMode && !revealed.has(key);
                return (
                  <td
                    key={d}
                    onMouseEnter={(e) => {
                      if (hidden) return;
                      const rect = (e.target as HTMLElement).getBoundingClientRect();
                      onHover({
                        x: rect.left + rect.width / 2,
                        y: rect.top,
                        hand: rowLabel(row),
                        dealer: dealerLabel(d),
                        action,
                      });
                    }}
                    onMouseLeave={onLeave}
                    onClick={() => {
                      if (!studyMode) return;
                      setRevealed((prev) => {
                        const next = new Set(prev);
                        if (next.has(key)) next.delete(key);
                        else next.add(key);
                        return next;
                      });
                    }}
                    className={`text-center rounded-[5px] h-8 font-bold cursor-default transition-all
                      ${
                        hidden
                          ? "bg-white/[0.05] text-transparent cursor-pointer hover:bg-white/[0.1]"
                          : `${ACTION_STYLES[action]} hover:ring-2 hover:ring-white/60 hover:brightness-110 cursor-help`
                      }`}
                  >
                    {ACTION_SHORT[action]}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function ChartsPage() {
  const [rules, setRules] = useState<TableRules>(DEFAULT_RULES);
  const [studyMode, setStudyMode] = useState(false);
  const [tooltip, setTooltip] = useState<Tooltip | null>(null);

  const ruleToggles = useMemo(
    () =>
      [
        {
          key: "h17",
          label: rules.h17 ? "H17" : "S17",
          value: rules.h17,
          set: (v: boolean) => setRules((r) => ({ ...r, h17: v })),
        },
        {
          key: "das",
          label: "DAS",
          value: rules.das,
          set: (v: boolean) => setRules((r) => ({ ...r, das: v })),
        },
        {
          key: "surrender",
          label: "Surrender",
          value: rules.surrender,
          set: (v: boolean) => setRules((r) => ({ ...r, surrender: v })),
        },
      ] as const,
    [rules]
  );

  return (
    <div className="max-w-4xl mx-auto px-4 md:px-8 py-8">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold">Strategy Charts</h1>
          <p className="mt-1 text-sm text-ink-muted">
            Generated live from the strategy engine for your exact rule set.
          </p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          {ruleToggles.map((t) => (
            <button
              key={t.key}
              onClick={() => t.set(!t.value)}
              className={`rounded-lg border px-3.5 py-2 text-xs font-mono transition-colors ${
                t.value
                  ? "border-indigo/60 text-indigo-400 bg-indigo/10"
                  : "border-white/10 text-ink-muted"
              }`}
            >
              {t.label}
            </button>
          ))}
          <button
            onClick={() => setStudyMode((s) => !s)}
            className={`flex items-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs transition-colors ${
              studyMode
                ? "border-gold/60 text-gold bg-gold/10"
                : "border-white/10 text-ink-muted"
            }`}
          >
            <GraduationCap size={14} />
            Study mode
          </button>
        </div>
      </div>

      {studyMode && (
        <p className="mt-4 text-xs text-gold/80 bg-gold/5 border border-gold/20 rounded-lg px-4 py-2.5">
          Study mode: cells are hidden. Guess the play, then click a cell to
          reveal it. Click again to re-hide.
        </p>
      )}

      {/* Legend */}
      <div className="mt-5 flex flex-wrap gap-2.5 text-[11px] font-mono">
        {(Object.keys(ACTION_STYLES) as Action[]).map((a) => (
          <span key={a} className="flex items-center gap-1.5">
            <span className={`w-4 h-4 rounded ${ACTION_STYLES[a]} grid place-items-center text-[9px] font-bold`}>
              {ACTION_SHORT[a]}
            </span>
            <span className="text-ink-muted">{ACTION_LABELS[a]}</span>
          </span>
        ))}
      </div>

      <div className="mt-6 space-y-8">
        <section className="panel p-5">
          <h2 className="font-display font-semibold mb-3">Hard totals</h2>
          <ChartTable
            kind="hard"
            rows={HARD_TOTALS}
            rowLabel={(r) => String(r)}
            rules={rules}
            studyMode={studyMode}
            onHover={setTooltip}
            onLeave={() => setTooltip(null)}
          />
        </section>

        <section className="panel p-5">
          <h2 className="font-display font-semibold mb-3">Soft totals</h2>
          <ChartTable
            kind="soft"
            rows={SOFT_TOTALS}
            rowLabel={(r) => `A,${r - 11}`}
            rules={rules}
            studyMode={studyMode}
            onHover={setTooltip}
            onLeave={() => setTooltip(null)}
          />
        </section>

        <section className="panel p-5">
          <h2 className="font-display font-semibold mb-3">Pairs</h2>
          <ChartTable
            kind="pair"
            rows={PAIRS}
            rowLabel={(r) => (r === 11 ? "A,A" : `${r},${r}`)}
            rules={rules}
            studyMode={studyMode}
            onHover={setTooltip}
            onLeave={() => setTooltip(null)}
          />
        </section>
      </div>

      {/* Tooltip */}
      <AnimatePresence>
        {tooltip && (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.12 }}
            style={{
              position: "fixed",
              left: tooltip.x,
              top: tooltip.y - 10,
              transform: "translate(-50%, -100%)",
            }}
            className="z-50 pointer-events-none rounded-lg border border-white/10 bg-surface px-3.5 py-2.5 shadow-card max-w-[240px]"
          >
            <div className="font-mono text-xs font-bold">
              {tooltip.hand} vs {tooltip.dealer} →{" "}
              <span className="text-mint">{ACTION_LABELS[tooltip.action]}</span>
            </div>
            <div className="mt-1 text-[11px] text-ink-muted leading-snug">
              {EXPLANATIONS[tooltip.action]}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
