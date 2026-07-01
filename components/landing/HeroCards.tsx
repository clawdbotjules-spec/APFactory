"use client";

import { motion, useReducedMotion } from "framer-motion";
import PlayingCard from "@/components/ui/PlayingCard";
import type { Card } from "@/lib/types";

const FAN: { card: Card; rot: number; x: number }[] = [
  { card: { rank: "A", suit: "♠", id: "hero-as" }, rot: -18, x: -70 },
  { card: { rank: "K", suit: "♥", id: "hero-kh" }, rot: -6, x: -24 },
  { card: { rank: "10", suit: "♦", id: "hero-td" }, rot: 6, x: 24 },
  { card: { rank: "5", suit: "♣", id: "hero-5c" }, rot: 18, x: 70 },
];

/** Animated card fan for the landing hero — pure CSS/Framer, no images. */
export default function HeroCards() {
  const reduceMotion = useReducedMotion();

  return (
    <div className="relative h-56 flex items-end justify-center">
      {FAN.map(({ card, rot, x }, i) => (
        <motion.div
          key={card.id}
          className="absolute bottom-0"
          initial={
            reduceMotion
              ? { rotate: rot, x }
              : { rotate: 0, x: 0, y: 80, opacity: 0 }
          }
          animate={{ rotate: rot, x, y: 0, opacity: 1 }}
          transition={{
            type: "spring",
            stiffness: 160,
            damping: 18,
            delay: 0.35 + i * 0.12,
          }}
          style={{ transformOrigin: "bottom center" }}
        >
          <PlayingCard card={card} dealt={false} size="lg" />
        </motion.div>
      ))}
      {/* Hi-Lo tags under the fan */}
      <motion.div
        initial={reduceMotion ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.1 }}
        className="absolute -bottom-9 flex gap-9 font-mono text-xs"
      >
        <span className="text-danger">−1</span>
        <span className="text-danger">−1</span>
        <span className="text-danger">−1</span>
        <span className="text-mint">+1</span>
      </motion.div>
    </div>
  );
}
