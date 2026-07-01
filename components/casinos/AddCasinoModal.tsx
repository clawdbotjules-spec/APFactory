"use client";

// "Add Casino" modal — submissions land in the casinos table as pending
// for admin review.

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { submitCasino } from "@/lib/reviews";

interface Props {
  open: boolean;
  onClose: () => void;
}

export default function AddCasinoModal({ open, onClose }: Props) {
  const [form, setForm] = useState({
    name: "",
    address: "",
    city: "",
    state: "",
    details: "",
  });
  const [status, setStatus] = useState<"idle" | "sending" | "done">("idle");

  const set = (k: keyof typeof form) => (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("sending");
    await submitCasino(form);
    setStatus("done");
  };

  const close = () => {
    setStatus("idle");
    setForm({ name: "", address: "", city: "", state: "", details: "" });
    onClose();
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 grid place-items-center bg-black/70 px-4"
          onClick={close}
        >
          <motion.div
            initial={{ scale: 0.92, y: 16 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.92, y: 16 }}
            transition={{ type: "spring", stiffness: 300, damping: 26 }}
            onClick={(e) => e.stopPropagation()}
            className="panel w-full max-w-md p-6"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display font-semibold">Add a casino</h2>
              <button onClick={close} className="text-ink-muted hover:text-ink" aria-label="Close">
                <X size={18} />
              </button>
            </div>

            {status === "done" ? (
              <div className="py-10 text-center">
                <div className="text-mint font-display text-lg font-semibold">
                  Submitted for review
                </div>
                <p className="mt-2 text-sm text-ink-muted">
                  We&apos;ll verify the details and add it to the map.
                </p>
                <button onClick={close} className="btn-ghost mt-6">
                  Done
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-5 space-y-3">
                <input
                  required
                  placeholder="Casino name"
                  value={form.name}
                  onChange={set("name")}
                  className="input-dark"
                />
                <input
                  required
                  placeholder="Street address"
                  value={form.address}
                  onChange={set("address")}
                  className="input-dark"
                />
                <div className="grid grid-cols-2 gap-3">
                  <input
                    required
                    placeholder="City"
                    value={form.city}
                    onChange={set("city")}
                    className="input-dark"
                  />
                  <input
                    required
                    placeholder="State (e.g. NV)"
                    maxLength={2}
                    value={form.state}
                    onChange={set("state")}
                    className="input-dark uppercase"
                  />
                </div>
                <textarea
                  rows={3}
                  placeholder="Game details — decks, rules, minimums, penetration…"
                  value={form.details}
                  onChange={set("details")}
                  className="input-dark resize-none"
                />
                <button
                  type="submit"
                  disabled={status === "sending"}
                  className="btn-primary w-full"
                >
                  {status === "sending" ? "Submitting…" : "Submit for review"}
                </button>
              </form>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
