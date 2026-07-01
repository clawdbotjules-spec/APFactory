"use client";

// Hi-Lo Counting Trainer — cards flash from a shoe at a chosen speed; the
// player maintains the running count and is quizzed after each batch.
// True-count mode adds running-count → true-count conversion.

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Play, Square, RotateCcw } from "lucide-react";
import PlayingCard from "@/components/ui/PlayingCard";
import CountHUD from "@/components/ui/CountHUD";
import { buildShoe, decksRemaining, hiLoValue, trueCount } from "@/lib/shoe";
import type { Card } from "@/lib/types";
import { saveSession } from "@/lib/stats";

type Mode = "running" | "true";
type Phase = "idle" | "flashing" | "quiz" | "feedback";

const FLASH_SPEEDS = [
  { label: "1s", ms: 1000 },
  { label: "0.5s", ms: 500 },
  { label: "0.25s", ms: 250 },
];
const BATCH_SIZES = [1, 3, 5, 10];

export default function CountingPage() {
  const [mode, setMode] = useState<Mode>("running");
  const [speedMs, setSpeedMs] = useState(1000);
  const [batchSize, setBatchSize] = useState(3);
  const [decks] = useState(6);

  const [phase, setPhase] = useState<Phase>("idle");
  const [currentCard, setCurrentCard] = useState<Card | null>(null);
  const [runningCount, setRunningCount] = useState(0);
  const [cardsDealt, setCardsDealt] = useState(0);
  const [guess, setGuess] = useState("");
  const [result, setResult] = useState<{ ok: boolean; actual: number } | null>(null);
  const [attempts, setAttempts] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);

  const shoeRef = useRef<Card[]>([]);
  const countRef = useRef(0);
  const dealtRef = useRef(0);
  const timerRef = useRef<ReturnType<typeof setTimeout>>();
  const startRef = useRef(Date.now());
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => () => clearTimeout(timerRef.current), []);

  const flashBatch = useCallback(() => {
    setPhase("flashing");
    setResult(null);
    setGuess("");

    let i = 0;
    const step = () => {
      if (shoeRef.current.length === 0 || dealtRef.current >= decks * 52 * 0.75) {
        // ~75% penetration, then reshuffle.
        shoeRef.current = buildShoe(decks);
        countRef.current = 0;
        dealtRef.current = 0;
        setRunningCount(0);
        setCardsDealt(0);
      }
      const card = shoeRef.current.shift()!;
      countRef.current += hiLoValue(card.rank);
      dealtRef.current += 1;
      setCardsDealt(dealtRef.current);
      setCurrentCard(card);

      i += 1;
      if (i < batchSize) {
        timerRef.current = setTimeout(step, speedMs);
      } else {
        timerRef.current = setTimeout(() => {
          setCurrentCard(null);
          setRunningCount(countRef.current);
          setCardsDealt(dealtRef.current);
          setPhase("quiz");
          setTimeout(() => inputRef.current?.focus(), 50);
        }, speedMs);
      }
    };
    step();
  }, [batchSize, speedMs, decks]);

  const start = () => {
    shoeRef.current = buildShoe(decks);
    countRef.current = 0;
    dealtRef.current = 0;
    setRunningCount(0);
    setCardsDealt(0);
    setAttempts(0);
    setCorrectCount(0);
    startRef.current = Date.now();
    flashBatch();
  };

  const submitGuess = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = parseInt(guess, 10);
    if (Number.isNaN(parsed)) return;

    const dr = decksRemaining(decks * 52 - dealtRef.current);
    const actual =
      mode === "running" ? countRef.current : trueCount(countRef.current, dr);
    const ok = parsed === actual;
    setAttempts((a) => a + 1);
    if (ok) setCorrectCount((c) => c + 1);
    setResult({ ok, actual });
    setPhase("feedback");
    timerRef.current = setTimeout(flashBatch, ok ? 900 : 2200);
  };

  const endSession = async () => {
    clearTimeout(timerRef.current);
    setPhase("idle");
    setCurrentCard(null);
    if (attempts > 0) {
      await saveSession({
        type: "counting",
        handsPlayed: attempts,
        correct: correctCount,
        accuracy: (correctCount / attempts) * 100,
        durationSeconds: Math.round((Date.now() - startRef.current) / 1000),
      });
    }
  };

  const accuracy = attempts > 0 ? Math.round((correctCount / attempts) * 100) : null;
  const dr = decksRemaining(decks * 52 - cardsDealt);

  return (
    <div>
      <CountHUD
        count={runningCount}
        hidden={phase === "flashing" || phase === "quiz"}
        trueCount={
          mode === "true" && phase === "feedback"
            ? trueCount(runningCount, dr)
            : null
        }
      />

      <div className="max-w-2xl mx-auto px-4 md:px-8 py-6">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div>
            <h1 className="font-display text-xl font-bold">Counting Trainer</h1>
            <p className="text-xs text-ink-muted mt-0.5">
              Hi-Lo: 2–6 <span className="text-mint font-mono">+1</span> · 7–9{" "}
              <span className="font-mono">0</span> · 10–A{" "}
              <span className="text-indigo-400 font-mono">−1</span>
            </p>
          </div>
          {accuracy !== null && (
            <div className="font-mono text-sm">
              <span className={accuracy >= 90 ? "text-mint" : accuracy >= 70 ? "text-gold" : "text-danger"}>
                {accuracy}%
              </span>{" "}
              <span className="text-ink-muted">· {attempts} checks</span>
            </div>
          )}
        </div>

        {/* Mode + speed controls */}
        <div className="mt-5 panel p-4 flex flex-wrap items-center gap-x-6 gap-y-3 text-xs">
          <div className="flex items-center gap-2">
            <span className="text-ink-muted uppercase tracking-widest text-[10px]">Mode</span>
            {(["running", "true"] as Mode[]).map((m) => (
              <button
                key={m}
                onClick={() => setMode(m)}
                disabled={phase !== "idle"}
                className={`rounded-md px-3 py-1.5 border transition-colors disabled:opacity-50 ${
                  mode === m
                    ? "border-mint/60 text-mint bg-mint/10"
                    : "border-white/10 text-ink-muted"
                }`}
              >
                {m === "running" ? "Running count" : "True count"}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <span className="text-ink-muted uppercase tracking-widest text-[10px]">Speed</span>
            {FLASH_SPEEDS.map((s) => (
              <button
                key={s.ms}
                onClick={() => setSpeedMs(s.ms)}
                disabled={phase !== "idle"}
                className={`rounded-md px-3 py-1.5 border font-mono transition-colors disabled:opacity-50 ${
                  speedMs === s.ms
                    ? "border-mint/60 text-mint bg-mint/10"
                    : "border-white/10 text-ink-muted"
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <span className="text-ink-muted uppercase tracking-widest text-[10px]">Cards per check</span>
            {BATCH_SIZES.map((b) => (
              <button
                key={b}
                onClick={() => setBatchSize(b)}
                disabled={phase !== "idle"}
                className={`rounded-md px-3 py-1.5 border font-mono transition-colors disabled:opacity-50 ${
                  batchSize === b
                    ? "border-mint/60 text-mint bg-mint/10"
                    : "border-white/10 text-ink-muted"
                }`}
              >
                {b}
              </button>
            ))}
          </div>
        </div>

        {/* Card stage */}
        <div className="mt-6 panel min-h-[340px] p-8 flex flex-col items-center justify-center gap-6 relative overflow-hidden">
          {phase === "idle" && (
            <div className="text-center">
              <p className="text-sm text-ink-muted max-w-sm">
                Cards flash one at a time from a {decks}-deck shoe. Keep the
                {mode === "true" ? " running count, then convert to true count" : " running count"}{" "}
                — you&apos;ll be checked every {batchSize} card{batchSize > 1 ? "s" : ""}.
              </p>
              <button onClick={() => start()} className="btn-primary mt-6 !px-8 shadow-glow">
                <Play size={15} /> Start drill
              </button>
            </div>
          )}

          {phase === "flashing" && currentCard && (
            <AnimatePresence mode="wait">
              <motion.div
                key={currentCard.id}
                initial={{ opacity: 0, scale: 0.7 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 1.1 }}
                transition={{ duration: Math.min(0.15, speedMs / 2000) }}
              >
                <PlayingCard card={currentCard} dealt={false} size="lg" />
              </motion.div>
            </AnimatePresence>
          )}

          {phase === "quiz" && (
            <form onSubmit={submitGuess} className="text-center w-full max-w-xs">
              <label className="text-sm text-ink-muted">
                {mode === "running" ? (
                  "What is the running count?"
                ) : (
                  <>
                    Running count → true count?
                    <span className="block mt-1 font-mono text-xs">
                      ~{dr.toFixed(1)} decks remaining
                    </span>
                  </>
                )}
              </label>
              <input
                ref={inputRef}
                type="number"
                inputMode="numeric"
                value={guess}
                onChange={(e) => setGuess(e.target.value)}
                className="input-dark mt-3 text-center font-mono text-2xl !py-3"
                placeholder="0"
              />
              <button type="submit" className="btn-primary w-full mt-3">
                Check
              </button>
            </form>
          )}

          {phase === "feedback" && result && (
            <motion.div
              initial={{ scale: 0.85, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className={`text-center rounded-2xl border px-8 py-6 ${
                result.ok
                  ? "border-mint/40 bg-mint/10"
                  : "border-danger/40 bg-danger/10"
              }`}
            >
              <div
                className={`font-display text-2xl font-bold ${
                  result.ok ? "text-mint" : "text-danger"
                }`}
              >
                {result.ok ? "Locked in." : "Off count."}
              </div>
              <div className="mt-2 font-mono text-sm text-ink-muted">
                {mode === "running" ? "Running count" : "True count"} is{" "}
                <span className="text-ink font-bold">
                  {result.actual > 0 ? `+${result.actual}` : result.actual}
                </span>
              </div>
            </motion.div>
          )}

          {phase !== "idle" && (
            <div className="absolute bottom-4 right-4 flex gap-2">
              <button onClick={endSession} className="btn-ghost !px-3 !py-1.5 !text-xs">
                <Square size={12} /> End
              </button>
              <button
                onClick={() => {
                  clearTimeout(timerRef.current);
                  start();
                }}
                className="btn-ghost !px-3 !py-1.5 !text-xs"
              >
                <RotateCcw size={12} /> Restart
              </button>
            </div>
          )}

          <div className="absolute bottom-4 left-4 font-mono text-[11px] text-ink-muted">
            {cardsDealt} dealt · ~{dr.toFixed(1)} decks left
          </div>
        </div>
      </div>
    </div>
  );
}
