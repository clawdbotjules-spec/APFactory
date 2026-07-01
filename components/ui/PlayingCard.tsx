"use client";

import { motion, useReducedMotion } from "framer-motion";
import type { Card } from "@/lib/types";

const RED_SUITS = new Set(["♥", "♦"]);

interface Props {
  card: Card;
  /** Deal-in with 3D flip animation. */
  dealt?: boolean;
  /** Deal delay in seconds for staggering. */
  delay?: number;
  faceDown?: boolean;
  size?: "sm" | "md" | "lg";
}

const SIZES = {
  sm: "w-12 h-[4.2rem] text-sm rounded-md",
  md: "w-16 h-[5.6rem] text-lg rounded-lg",
  lg: "w-20 h-28 text-xl rounded-lg",
};

/** A minimal, crisp playing card with a 3D deal-flip animation. */
export default function PlayingCard({
  card,
  dealt = true,
  delay = 0,
  faceDown = false,
  size = "md",
}: Props) {
  const reduceMotion = useReducedMotion();
  const red = RED_SUITS.has(card.suit);

  return (
    <motion.div
      initial={
        reduceMotion || !dealt
          ? false
          : { rotateY: 180, y: -60, x: 40, opacity: 0 }
      }
      animate={{ rotateY: faceDown ? 180 : 0, y: 0, x: 0, opacity: 1 }}
      transition={{
        type: "spring",
        stiffness: 260,
        damping: 22,
        delay,
      }}
      style={{ transformStyle: "preserve-3d", perspective: 800 }}
      className={`relative ${SIZES[size]} select-none shrink-0`}
    >
      {/* Face */}
      <div
        className={`absolute inset-0 ${SIZES[size]} bg-[#F8FAFC] border border-black/20 shadow-card
          flex flex-col justify-between p-1.5 font-mono font-bold
          ${red ? "text-[#DC2626]" : "text-[#0F172A]"}`}
        style={{ backfaceVisibility: "hidden" }}
      >
        <div className="leading-none">
          {card.rank}
          <div className="text-[0.8em]">{card.suit}</div>
        </div>
        <div className="self-end rotate-180 leading-none">
          {card.rank}
          <div className="text-[0.8em]">{card.suit}</div>
        </div>
      </div>
      {/* Back */}
      <div
        className={`absolute inset-0 ${SIZES[size]} border border-white/10
          bg-[repeating-linear-gradient(45deg,#151b2e_0_6px,#1a2138_6px_12px)]
          flex items-center justify-center`}
        style={{ backfaceVisibility: "hidden", transform: "rotateY(180deg)" }}
      >
        <span className="text-mint/60 font-mono text-xs font-bold">21</span>
      </div>
    </motion.div>
  );
}
