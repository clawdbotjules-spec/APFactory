"use client";

import { motion, useReducedMotion } from "framer-motion";

interface Props {
  count: number;
  label?: string;
  /** Optionally hide the numeric value (counting drills). */
  hidden?: boolean;
  trueCount?: number | null;
}

/**
 * The signature running-count HUD strip — a thin glowing bar that shifts
 * from indigo (negative) through neutral to mint (positive), pulsing on
 * count changes.
 */
export default function CountHUD({
  count,
  label = "Running count",
  hidden = false,
  trueCount = null,
}: Props) {
  const reduceMotion = useReducedMotion();
  // Map count -10..+10 to 0..100% fill.
  const pct = Math.max(0, Math.min(100, ((count + 10) / 20) * 100));
  const color =
    count > 0 ? "#00E5A0" : count < 0 ? "#6366F1" : "#64748B";

  return (
    <div className="sticky top-0 z-30 bg-night/85 backdrop-blur border-b border-white/[0.06]">
      <div className="flex items-center gap-4 px-4 md:px-6 py-2">
        <span className="text-[11px] uppercase tracking-[0.15em] text-ink-muted whitespace-nowrap">
          {label}
        </span>
        <div className="relative flex-1 h-1.5 rounded-full bg-white/[0.06] overflow-hidden">
          <motion.div
            className="absolute inset-y-0 left-0 rounded-full"
            animate={{
              width: `${pct}%`,
              backgroundColor: color,
              boxShadow: `0 0 12px ${color}`,
            }}
            transition={
              reduceMotion ? { duration: 0 } : { type: "spring", stiffness: 120, damping: 20 }
            }
          />
        </div>
        <motion.span
          key={hidden ? "hidden" : count}
          initial={reduceMotion ? false : { scale: 1.35 }}
          animate={{ scale: 1, color }}
          transition={{ type: "spring", stiffness: 400, damping: 18 }}
          className="font-mono font-bold text-lg tabular-nums w-14 text-right"
        >
          {hidden ? "· ·" : count > 0 ? `+${count}` : count}
        </motion.span>
        {trueCount !== null && (
          <span className="font-mono text-xs text-ink-muted whitespace-nowrap">
            TC{" "}
            <span className="text-ink font-semibold">
              {trueCount > 0 ? `+${trueCount}` : trueCount}
            </span>
          </span>
        )}
      </div>
    </div>
  );
}
