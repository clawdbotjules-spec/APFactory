"use client";

import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import type { TableRules } from "@/lib/types";

export type DealSpeed = "slow" | "normal" | "fast";

export interface TrainerSettings {
  rules: TableRules;
  speed: DealSpeed;
}

interface Props {
  open: boolean;
  onClose: () => void;
  settings: TrainerSettings;
  onChange: (s: TrainerSettings) => void;
}

const DECK_OPTIONS = [1, 2, 6, 8] as const;
const SPEED_OPTIONS: DealSpeed[] = ["slow", "normal", "fast"];

function Toggle({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <label className="flex items-center justify-between py-1 cursor-pointer">
      <span className="text-sm">{label}</span>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative w-10 h-[22px] rounded-full transition-colors ${
          checked ? "bg-mint/80" : "bg-white/10"
        }`}
      >
        <span
          className={`absolute top-[3px] w-4 h-4 rounded-full bg-white transition-all ${
            checked ? "left-[21px]" : "left-[3px]"
          }`}
        />
      </button>
    </label>
  );
}

/** Slide-out drawer with table rules + deal speed. */
export default function SettingsDrawer({ open, onClose, settings, onChange }: Props) {
  const { rules, speed } = settings;
  const setRules = (patch: Partial<TableRules>) =>
    onChange({ ...settings, rules: { ...rules, ...patch } });

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-40 bg-black/60"
          />
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
            className="fixed right-0 top-0 bottom-0 z-50 w-80 max-w-full bg-surface border-l border-white/[0.08] p-6 overflow-y-auto"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display font-semibold">Table settings</h2>
              <button onClick={onClose} aria-label="Close settings" className="text-ink-muted hover:text-ink">
                <X size={18} />
              </button>
            </div>

            <div className="mt-6">
              <div className="text-xs uppercase tracking-widest text-ink-muted mb-2.5">
                Decks
              </div>
              <div className="grid grid-cols-4 gap-2">
                {DECK_OPTIONS.map((d) => (
                  <button
                    key={d}
                    onClick={() => setRules({ decks: d })}
                    className={`rounded-lg border py-2 font-mono text-sm transition-colors ${
                      rules.decks === d
                        ? "border-mint/60 text-mint bg-mint/10"
                        : "border-white/10 text-ink-muted hover:text-ink"
                    }`}
                  >
                    {d}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-6 space-y-2.5">
              <Toggle
                label="Dealer hits soft 17 (H17)"
                checked={rules.h17}
                onChange={(v) => setRules({ h17: v })}
              />
              <Toggle
                label="Late surrender allowed"
                checked={rules.surrender}
                onChange={(v) => setRules({ surrender: v })}
              />
              <Toggle
                label="Double after split (DAS)"
                checked={rules.das}
                onChange={(v) => setRules({ das: v })}
              />
            </div>

            <div className="mt-6">
              <div className="text-xs uppercase tracking-widest text-ink-muted mb-2.5">
                Deal speed
              </div>
              <div className="grid grid-cols-3 gap-2">
                {SPEED_OPTIONS.map((s) => (
                  <button
                    key={s}
                    onClick={() => onChange({ ...settings, speed: s })}
                    className={`rounded-lg border py-2 text-xs capitalize transition-colors ${
                      speed === s
                        ? "border-mint/60 text-mint bg-mint/10"
                        : "border-white/10 text-ink-muted hover:text-ink"
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            <p className="mt-8 text-[11px] text-ink-muted leading-relaxed">
              Rule changes apply from the next hand and reshuffle the shoe.
              Strategy grading always reflects the current rule set.
            </p>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
