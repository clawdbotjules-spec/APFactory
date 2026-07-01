"use client";

// Count-Based Deviations — Illustrious 18 + Fab 4 reference with filtering,
// mastery tracking, and a quiz mode that tests plays at random true counts.

import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { BookOpen, Zap, CheckCircle2, Circle } from "lucide-react";
import {
  ALL_DEVIATIONS,
  deviationApplies,
  formatThreshold,
} from "@/lib/deviations-data";
import type { Deviation } from "@/lib/types";
import { saveSession } from "@/lib/stats";

const MASTERED_KEY = "21edge_mastered_deviations";

type Tab = "reference" | "quiz";
type GroupFilter = "all" | "illustrious18" | "fab4";
type MasteryFilter = "all" | "mastered" | "unmastered";
type SortKey = "default" | "threshold" | "hand";

const PLAY_LABELS: Record<string, string> = {
  hit: "Hit",
  stand: "Stand",
  double: "Double",
  split: "Split",
  surrender: "Surrender",
  insurance: "Take insurance",
  "no insurance": "No insurance",
};

function loadMastered(): Set<string> {
  try {
    return new Set(JSON.parse(localStorage.getItem(MASTERED_KEY) ?? "[]"));
  } catch {
    return new Set();
  }
}

// ——— Quiz helpers ———

interface QuizQuestion {
  dev: Deviation;
  tc: number;
  correct: string;
  options: string[];
}

function makeQuestion(mastered?: Set<string>): QuizQuestion {
  // Bias 70% of questions toward unmastered deviations so quiz time goes
  // where it's needed.
  const unmastered = ALL_DEVIATIONS.filter((d) => !mastered?.has(d.id));
  const pool =
    unmastered.length > 0 && unmastered.length < ALL_DEVIATIONS.length && Math.random() < 0.7
      ? unmastered
      : ALL_DEVIATIONS;
  const dev = pool[Math.floor(Math.random() * pool.length)];
  // Random true count in a window around the threshold so both sides appear.
  const offset = Math.floor(Math.random() * 7) - 3;
  const tc = dev.trueCountThreshold + offset;
  const applies = deviationApplies(dev, tc);
  const correct = applies ? String(dev.deviationPlay) : String(dev.basicPlay);
  const options = Array.from(
    new Set([
      String(dev.basicPlay),
      String(dev.deviationPlay),
      ...(dev.hand === "Any" ? [] : ["hit", "stand"]),
    ])
  ).slice(0, 4);
  return { dev, tc, correct, options };
}

export default function DeviationsPage() {
  const [tab, setTab] = useState<Tab>("reference");
  const [group, setGroup] = useState<GroupFilter>("all");
  const [mastery, setMastery] = useState<MasteryFilter>("all");
  const [sort, setSort] = useState<SortKey>("default");
  const [mastered, setMastered] = useState<Set<string>>(new Set());

  // Quiz state
  const [question, setQuestion] = useState<QuizQuestion | null>(null);
  const [picked, setPicked] = useState<string | null>(null);
  const [quizStats, setQuizStats] = useState({ asked: 0, correct: 0 });
  const [quizStart] = useState(Date.now());

  useEffect(() => {
    setMastered(loadMastered());
  }, []);

  const toggleMastered = (id: string) => {
    setMastered((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      localStorage.setItem(MASTERED_KEY, JSON.stringify(Array.from(next)));
      return next;
    });
  };

  const visible = useMemo(() => {
    let list = ALL_DEVIATIONS.filter(
      (d) => group === "all" || d.group === group
    );
    if (mastery === "mastered") list = list.filter((d) => mastered.has(d.id));
    if (mastery === "unmastered") list = list.filter((d) => !mastered.has(d.id));
    if (sort === "threshold") {
      list = [...list].sort((a, b) => a.trueCountThreshold - b.trueCountThreshold);
    } else if (sort === "hand") {
      list = [...list].sort((a, b) => a.hand.localeCompare(b.hand, undefined, { numeric: true }));
    }
    return list;
  }, [group, mastery, sort, mastered]);

  const answerQuiz = (option: string) => {
    if (!question || picked) return;
    setPicked(option);
    setQuizStats((s) => ({
      asked: s.asked + 1,
      correct: s.correct + (option === question.correct ? 1 : 0),
    }));
    setTimeout(() => {
      setPicked(null);
      setQuestion(makeQuestion(mastered));
    }, option === question.correct ? 1100 : 2600);
  };

  const endQuiz = async () => {
    if (quizStats.asked > 0) {
      await saveSession({
        type: "deviations",
        handsPlayed: quizStats.asked,
        correct: quizStats.correct,
        accuracy: (quizStats.correct / quizStats.asked) * 100,
        durationSeconds: Math.round((Date.now() - quizStart) / 1000),
      });
    }
    setQuestion(null);
    setQuizStats({ asked: 0, correct: 0 });
    setTab("reference");
  };

  return (
    <div className="max-w-5xl mx-auto px-4 md:px-8 py-8">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold">Deviations</h1>
          <p className="mt-1 text-sm text-ink-muted">
            The Illustrious 18 and Fab 4 — where the count overrides basic
            strategy. Master these before anything else.
          </p>
        </div>
        <div className="flex rounded-lg border border-white/10 p-1 gap-1">
          <button
            onClick={() => setTab("reference")}
            className={`flex items-center gap-1.5 rounded-md px-4 py-2 text-xs font-medium transition-colors ${
              tab === "reference" ? "bg-mint/10 text-mint" : "text-ink-muted hover:text-ink"
            }`}
          >
            <BookOpen size={14} /> Reference
          </button>
          <button
            onClick={() => {
              setTab("quiz");
              setQuestion(makeQuestion(mastered));
            }}
            className={`flex items-center gap-1.5 rounded-md px-4 py-2 text-xs font-medium transition-colors ${
              tab === "quiz" ? "bg-mint/10 text-mint" : "text-ink-muted hover:text-ink"
            }`}
          >
            <Zap size={14} /> Quiz mode
          </button>
        </div>
      </div>

      {tab === "reference" ? (
        <>
          {/* Filters */}
          <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3 text-xs">
            <div className="flex gap-1.5">
              {(
                [
                  ["all", "All"],
                  ["illustrious18", "Illustrious 18"],
                  ["fab4", "Fab 4"],
                ] as [GroupFilter, string][]
              ).map(([k, label]) => (
                <button
                  key={k}
                  onClick={() => setGroup(k)}
                  className={`rounded-full border px-3.5 py-1.5 transition-colors ${
                    group === k
                      ? "border-indigo/60 text-indigo-400 bg-indigo/10"
                      : "border-white/10 text-ink-muted hover:text-ink"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
            <div className="flex gap-1.5">
              {(
                [
                  ["all", "Any progress"],
                  ["mastered", "Mastered"],
                  ["unmastered", "To learn"],
                ] as [MasteryFilter, string][]
              ).map(([k, label]) => (
                <button
                  key={k}
                  onClick={() => setMastery(k)}
                  className={`rounded-full border px-3.5 py-1.5 transition-colors ${
                    mastery === k
                      ? "border-gold/60 text-gold bg-gold/10"
                      : "border-white/10 text-ink-muted hover:text-ink"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as SortKey)}
              className="input-dark !w-auto !py-1.5 !text-xs"
            >
              <option value="default">Sort: by value</option>
              <option value="threshold">Sort: count threshold</option>
              <option value="hand">Sort: hand</option>
            </select>
            <span className="ml-auto font-mono text-ink-muted">
              {mastered.size}/{ALL_DEVIATIONS.length} mastered
            </span>
          </div>

          {/* Deviation cards */}
          <div className="mt-6 grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <AnimatePresence>
              {visible.map((d, i) => {
                const isMastered = mastered.has(d.id);
                return (
                  <motion.div
                    key={d.id}
                    layout
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ delay: i * 0.02 }}
                    className={`panel p-5 relative ${
                      isMastered ? "border-mint/20" : ""
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div className="font-mono font-bold text-lg">{d.label}</div>
                      <button
                        onClick={() => toggleMastered(d.id)}
                        title={isMastered ? "Mark unmastered" : "Mark mastered"}
                        className={isMastered ? "text-mint" : "text-ink-muted/50 hover:text-ink"}
                      >
                        {isMastered ? <CheckCircle2 size={18} /> : <Circle size={18} />}
                      </button>
                    </div>
                    <div className="mt-0.5 text-[10px] uppercase tracking-widest text-ink-muted">
                      {d.group === "fab4" ? "Fab 4 · surrender" : "Illustrious 18"}
                    </div>
                    <div className="mt-4 grid grid-cols-2 gap-2 text-xs">
                      <div className="rounded-lg bg-white/[0.03] p-2.5">
                        <div className="text-ink-muted">Basic play</div>
                        <div className="mt-1 font-semibold">
                          {PLAY_LABELS[String(d.basicPlay)]}
                        </div>
                      </div>
                      <div className="rounded-lg bg-indigo/10 border border-indigo/20 p-2.5">
                        <div className="text-indigo-400">
                          At TC {formatThreshold(d)}
                        </div>
                        <div className="mt-1 font-semibold text-ink">
                          {PLAY_LABELS[String(d.deviationPlay)]}
                        </div>
                      </div>
                    </div>
                    <p className="mt-3 text-xs text-ink-muted leading-relaxed">
                      {d.note}
                    </p>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
          {visible.length === 0 && (
            <p className="mt-10 text-center text-sm text-ink-muted">
              Nothing matches those filters.
            </p>
          )}
        </>
      ) : (
        /* ——— Quiz mode ——— */
        <div className="mt-8 max-w-xl mx-auto">
          {question && (
            <motion.div
              key={question.dev.id + question.tc + quizStats.asked}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="panel p-7"
            >
              <div className="flex items-center justify-between text-xs font-mono text-ink-muted">
                <span>
                  Question {quizStats.asked + 1} ·{" "}
                  {quizStats.asked > 0 &&
                    `${Math.round((quizStats.correct / quizStats.asked) * 100)}% correct`}
                </span>
                <button onClick={endQuiz} className="hover:text-ink underline underline-offset-2">
                  End quiz
                </button>
              </div>

              <div className="mt-6 text-center">
                <div className="font-mono text-3xl font-bold">
                  {question.dev.hand === "Any" ? "Insurance?" : question.dev.label}
                </div>
                <div className="mt-3 inline-block rounded-full border border-indigo/40 bg-indigo/10 px-4 py-1.5 font-mono text-sm text-indigo-400">
                  True count: {question.tc > 0 ? `+${question.tc}` : question.tc}
                </div>
              </div>

              <div className="mt-7 grid grid-cols-2 gap-2.5">
                {question.options.map((opt) => {
                  const isCorrect = opt === question.correct;
                  const isPicked = opt === picked;
                  let cls = "border-white/15 hover:border-mint/50 hover:bg-mint/5";
                  if (picked) {
                    cls = isCorrect
                      ? "border-mint/60 bg-mint/10 text-mint"
                      : isPicked
                        ? "border-danger/60 bg-danger/10 text-danger"
                        : "border-white/[0.05] text-ink-muted/40";
                  }
                  return (
                    <button
                      key={opt}
                      disabled={!!picked}
                      onClick={() => answerQuiz(opt)}
                      className={`rounded-xl border py-3.5 text-sm font-semibold transition ${cls}`}
                    >
                      {PLAY_LABELS[opt]}
                    </button>
                  );
                })}
              </div>

              <AnimatePresence>
                {picked && (
                  <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="mt-5 text-xs text-ink-muted leading-relaxed text-center"
                  >
                    {deviationApplies(question.dev, question.tc)
                      ? `The count is ${formatThreshold(question.dev).replace(">= ", "at or above ").replace("<= ", "at or below ")} — take the deviation. `
                      : `The count hasn't reached the index (${formatThreshold(question.dev)}) — stick with basic strategy. `}
                    {question.dev.note}
                  </motion.p>
                )}
              </AnimatePresence>
            </motion.div>
          )}
        </div>
      )}
    </div>
  );
}
