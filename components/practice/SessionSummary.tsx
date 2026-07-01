"use client";

import { AnimatePresence, motion } from "framer-motion";

export interface MissRecord {
  label: string;
  count: number;
  correctPlay: string;
}

interface Props {
  open: boolean;
  hands: number;
  correct: number;
  seconds: number;
  misses: MissRecord[];
  onRestart: () => void;
  onClose: () => void;
}

/** End-of-session modal: accuracy, most-missed hands, time spent. */
export default function SessionSummary({
  open,
  hands,
  correct,
  seconds,
  misses,
  onRestart,
  onClose,
}: Props) {
  const accuracy = hands > 0 ? Math.round((correct / hands) * 100) : 0;
  const minutes = Math.floor(seconds / 60);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 grid place-items-center bg-black/70 px-4"
        >
          <motion.div
            initial={{ scale: 0.92, y: 16 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.92, y: 16 }}
            transition={{ type: "spring", stiffness: 300, damping: 26 }}
            className="panel w-full max-w-md p-7"
          >
            <h2 className="font-display text-xl font-bold">Session complete</h2>
            <div className="mt-5 grid grid-cols-3 gap-3 text-center">
              <div className="rounded-xl bg-white/[0.03] p-4">
                <div
                  className={`font-mono text-3xl font-bold ${
                    accuracy >= 90 ? "text-mint" : accuracy >= 70 ? "text-gold" : "text-danger"
                  }`}
                >
                  {accuracy}%
                </div>
                <div className="mt-1 text-[11px] text-ink-muted">Accuracy</div>
              </div>
              <div className="rounded-xl bg-white/[0.03] p-4">
                <div className="font-mono text-3xl font-bold">{hands}</div>
                <div className="mt-1 text-[11px] text-ink-muted">Plays</div>
              </div>
              <div className="rounded-xl bg-white/[0.03] p-4">
                <div className="font-mono text-3xl font-bold">
                  {minutes > 0 ? `${minutes}m` : `${seconds}s`}
                </div>
                <div className="mt-1 text-[11px] text-ink-muted">Time</div>
              </div>
            </div>

            {misses.length > 0 && (
              <div className="mt-6">
                <div className="text-xs uppercase tracking-widest text-ink-muted">
                  Most missed
                </div>
                <ul className="mt-2.5 space-y-1.5">
                  {misses.slice(0, 5).map((m) => (
                    <li
                      key={m.label}
                      className="flex items-center justify-between text-sm rounded-lg bg-danger/5 border border-danger/20 px-3 py-2"
                    >
                      <span className="font-mono">{m.label}</span>
                      <span className="text-xs text-ink-muted">
                        {m.count}× — play: <span className="text-ink font-medium">{m.correctPlay}</span>
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="mt-7 flex gap-3">
              <button onClick={onRestart} className="btn-primary flex-1">
                New session
              </button>
              <button onClick={onClose} className="btn-ghost flex-1">
                Close
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
