"use client";

// Basic Strategy Trainer — deals hands from a real shoe, grades the player's
// first decision against the strategy engine, tracks accuracy and misses.

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Settings as SettingsIcon, Square } from "lucide-react";
import PlayingCard from "@/components/ui/PlayingCard";
import CountHUD from "@/components/ui/CountHUD";
import SettingsDrawer, {
  type TrainerSettings,
} from "@/components/practice/SettingsDrawer";
import SessionSummary, {
  type MissRecord,
} from "@/components/practice/SessionSummary";
import { buildShoe, handValue, hiLoValue, isPair } from "@/lib/shoe";
import { basicStrategy, ACTION_LABELS, dealerValue } from "@/lib/strategy-engine";
import { DEFAULT_RULES, type Action, type Card } from "@/lib/types";
import { saveSession } from "@/lib/stats";

type Feedback =
  | { kind: "correct"; correct: Action }
  | { kind: "incorrect"; correct: Action; why: string };

const SPEED_MS = { slow: 2200, normal: 1400, fast: 800 } as const;
const DEAL_DELAY = { slow: 0.35, normal: 0.18, fast: 0.08 } as const;

function handLabel(cards: Card[], dealer: Card): string {
  const hv = handValue(cards);
  const up = dealerValue(dealer);
  const upLabel = up === 11 ? "A" : String(up);
  if (isPair(cards)) {
    const r = cards[0].rank;
    const v = r === "A" ? "A" : ["10", "J", "Q", "K"].includes(r) ? "10" : r;
    return `${v},${v} vs ${upLabel}`;
  }
  return `${hv.soft ? "soft " : ""}${hv.total} vs ${upLabel}`;
}

export default function PracticePage() {
  const [settings, setSettings] = useState<TrainerSettings>({
    rules: DEFAULT_RULES,
    speed: "normal",
  });
  const [shoe, setShoe] = useState<Card[]>([]);
  const [playerCards, setPlayerCards] = useState<Card[]>([]);
  const [dealerCards, setDealerCards] = useState<Card[]>([]);
  const [runningCount, setRunningCount] = useState(0);
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [hands, setHands] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [misses, setMisses] = useState<Map<string, MissRecord>>(new Map());
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [summaryOpen, setSummaryOpen] = useState(false);
  const startRef = useRef<number>(Date.now());
  const shoeRef = useRef<Card[]>([]);
  const timerRef = useRef<ReturnType<typeof setTimeout>>();

  const dealHand = useCallback(() => {
    setFeedback(null);
    let cards = shoeRef.current;
    if (cards.length < 20) {
      cards = buildShoe(settings.rules.decks);
      setRunningCount(0);
    }
    const [p1, d1, p2, d2, ...rest] = cards;
    shoeRef.current = rest;
    setShoe(rest);
    setPlayerCards([p1, p2]);
    setDealerCards([d1, d2]);
    // Count what's visible: both player cards + dealer upcard.
    setRunningCount((rc) => rc + hiLoValue(p1.rank) + hiLoValue(p2.rank) + hiLoValue(d1.rank));
  }, [settings.rules.decks]);

  // New shoe + first hand on mount and whenever the rules change.
  useEffect(() => {
    shoeRef.current = buildShoe(settings.rules.decks);
    setRunningCount(0);
    dealHand();
    return () => clearTimeout(timerRef.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [settings.rules]);

  const expected = useMemo(() => {
    if (playerCards.length < 2 || dealerCards.length < 1) return null;
    return basicStrategy({
      playerCards,
      dealerUpcard: dealerCards[0],
      rules: settings.rules,
    });
  }, [playerCards, dealerCards, settings.rules]);

  const availableActions: Action[] = useMemo(() => {
    const acts: Action[] = ["hit", "stand", "double"];
    if (playerCards.length === 2 && isPair(playerCards)) acts.push("split");
    if (settings.rules.surrender) acts.push("surrender");
    return acts;
  }, [playerCards, settings.rules.surrender]);

  const answer = (action: Action) => {
    if (!expected || feedback) return;
    const isCorrect = action === expected.action;
    setHands((h) => h + 1);
    if (isCorrect) {
      setCorrect((c) => c + 1);
      setFeedback({ kind: "correct", correct: expected.action });
    } else {
      const label = handLabel(playerCards, dealerCards[0]);
      setMisses((m) => {
        const next = new Map(m);
        const rec = next.get(label) ?? {
          label,
          count: 0,
          correctPlay: ACTION_LABELS[expected.action],
        };
        next.set(label, { ...rec, count: rec.count + 1 });
        return next;
      });
      setFeedback({
        kind: "incorrect",
        correct: expected.action,
        why: expected.why,
      });
    }
    timerRef.current = setTimeout(dealHand, SPEED_MS[settings.speed]);
  };

  const endSession = async () => {
    clearTimeout(timerRef.current);
    setSummaryOpen(true);
    if (hands > 0) {
      await saveSession({
        type: "basic_strategy",
        handsPlayed: hands,
        correct,
        accuracy: (correct / hands) * 100,
        durationSeconds: Math.round((Date.now() - startRef.current) / 1000),
      });
    }
  };

  const restart = () => {
    setSummaryOpen(false);
    setHands(0);
    setCorrect(0);
    setMisses(new Map());
    startRef.current = Date.now();
    shoeRef.current = buildShoe(settings.rules.decks);
    setRunningCount(0);
    dealHand();
  };

  const accuracy = hands > 0 ? Math.round((correct / hands) * 100) : null;
  const playerValue = playerCards.length ? handValue(playerCards) : null;
  const dealDelay = DEAL_DELAY[settings.speed];

  return (
    <div>
      <CountHUD count={runningCount} />

      <div className="max-w-3xl mx-auto px-4 md:px-8 py-6">
        {/* Header row */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="font-display text-xl font-bold">Basic Strategy</h1>
            <p className="text-xs text-ink-muted mt-0.5 font-mono">
              {settings.rules.decks}D · {settings.rules.h17 ? "H17" : "S17"} ·{" "}
              {settings.rules.das ? "DAS" : "no DAS"} ·{" "}
              {settings.rules.surrender ? "LS" : "no surr"}
            </p>
          </div>
          <div className="flex items-center gap-2.5">
            <div className="font-mono text-sm text-ink-muted">
              {hands > 0 && (
                <>
                  <span className={accuracy! >= 90 ? "text-mint" : accuracy! >= 70 ? "text-gold" : "text-danger"}>
                    {accuracy}%
                  </span>{" "}
                  · {hands} hands
                </>
              )}
            </div>
            <button
              onClick={endSession}
              className="btn-ghost !px-3 !py-2"
              title="End session"
            >
              <Square size={14} />
              <span className="hidden sm:inline">End</span>
            </button>
            <button
              onClick={() => setSettingsOpen(true)}
              className="btn-ghost !px-3 !py-2"
              aria-label="Settings"
            >
              <SettingsIcon size={16} />
            </button>
          </div>
        </div>

        {/* Table */}
        <div className="mt-6 panel relative overflow-hidden p-6 md:p-10 min-h-[420px] flex flex-col items-center justify-between bg-[radial-gradient(ellipse_at_center,rgba(99,102,241,0.05),transparent_70%)]">
          {/* Dealer */}
          <div className="flex flex-col items-center gap-2">
            <span className="text-[10px] uppercase tracking-[0.2em] text-ink-muted">
              Dealer
            </span>
            <div className="flex gap-2">
              {dealerCards.map((c, i) => (
                <PlayingCard
                  key={c.id}
                  card={c}
                  faceDown={i === 1}
                  delay={i * dealDelay}
                />
              ))}
            </div>
          </div>

          {/* Feedback flash */}
          <div className="h-16 flex items-center">
            <AnimatePresence mode="wait">
              {feedback && (
                <motion.div
                  key={feedback.kind + hands}
                  initial={{ opacity: 0, scale: 0.85 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  className={`rounded-xl px-5 py-2.5 text-sm font-semibold text-center border ${
                    feedback.kind === "correct"
                      ? "bg-mint/10 border-mint/40 text-mint"
                      : "bg-danger/10 border-danger/40 text-danger"
                  }`}
                >
                  {feedback.kind === "correct" ? (
                    "Correct"
                  ) : (
                    <>
                      Incorrect — correct play was{" "}
                      <span className="underline underline-offset-2">
                        {ACTION_LABELS[feedback.correct]}
                      </span>
                      <div className="mt-1 text-[11px] font-normal text-ink-muted max-w-xs">
                        {feedback.why}
                      </div>
                    </>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Player */}
          <div className="flex flex-col items-center gap-2">
            <div className="flex gap-2">
              {playerCards.map((c, i) => (
                <PlayingCard key={c.id} card={c} delay={0.3 + i * dealDelay} />
              ))}
            </div>
            <span className="text-[10px] uppercase tracking-[0.2em] text-ink-muted">
              You{" "}
              {playerValue && (
                <span className="font-mono text-ink normal-case tracking-normal text-xs">
                  — {playerValue.soft ? "soft " : ""}
                  {playerValue.total}
                </span>
              )}
            </span>
          </div>
        </div>

        {/* Actions */}
        <div className="mt-5 grid grid-cols-5 gap-2">
          {(["hit", "stand", "double", "split", "surrender"] as Action[]).map(
            (a) => {
              const enabled = availableActions.includes(a) && !feedback;
              return (
                <button
                  key={a}
                  disabled={!enabled}
                  onClick={() => answer(a)}
                  className={`rounded-xl border py-3.5 text-xs md:text-sm font-semibold transition
                    ${
                      enabled
                        ? "border-white/15 hover:border-mint/50 hover:text-mint hover:bg-mint/5 active:scale-[0.97]"
                        : "border-white/[0.05] text-ink-muted/40"
                    }`}
                >
                  {ACTION_LABELS[a]}
                </button>
              );
            }
          )}
        </div>
        <p className="mt-3 text-center text-[11px] text-ink-muted font-mono">
          {shoe.length} cards left in shoe
        </p>
      </div>

      <SettingsDrawer
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        settings={settings}
        onChange={setSettings}
      />
      <SessionSummary
        open={summaryOpen}
        hands={hands}
        correct={correct}
        seconds={Math.round((Date.now() - startRef.current) / 1000)}
        misses={Array.from(misses.values()).sort((a, b) => b.count - a.count)}
        onRestart={restart}
        onClose={() => setSummaryOpen(false)}
      />
    </div>
  );
}
