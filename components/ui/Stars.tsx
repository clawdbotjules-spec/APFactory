"use client";

import { Star } from "lucide-react";

interface Props {
  value: number;
  onChange?: (v: number) => void;
  size?: number;
}

/** Star rating — read-only display or interactive picker when onChange is set. */
export default function Stars({ value, onChange, size = 16 }: Props) {
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          disabled={!onChange}
          onClick={() => onChange?.(n)}
          className={onChange ? "cursor-pointer hover:scale-110 transition-transform" : "cursor-default"}
          aria-label={`${n} star${n > 1 ? "s" : ""}`}
        >
          <Star
            size={size}
            className={
              n <= Math.round(value)
                ? "fill-gold text-gold"
                : "text-ink-muted/40"
            }
          />
        </button>
      ))}
    </div>
  );
}
