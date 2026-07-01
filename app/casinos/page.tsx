"use client";

// Casino Map — full-screen Mapbox map with pulsing markers, search overlay,
// slide-in detail panel with community reviews, and add-casino submissions.

import { useMemo, useState } from "react";
import { Search, Plus } from "lucide-react";
import CasinoMap from "@/components/casinos/CasinoMap";
import CasinoPanel from "@/components/casinos/CasinoPanel";
import AddCasinoModal from "@/components/casinos/AddCasinoModal";
import { CASINO_SEED, US_STATES } from "@/lib/casino-seed-data";
import type { Casino } from "@/lib/types";

export default function CasinosPage() {
  const [selected, setSelected] = useState<Casino | null>(null);
  const [query, setQuery] = useState("");
  const [stateFilter, setStateFilter] = useState("");
  const [addOpen, setAddOpen] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return CASINO_SEED.filter((c) => {
      if (stateFilter && c.state !== stateFilter) return false;
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        c.city.toLowerCase().includes(q) ||
        c.state.toLowerCase().includes(q)
      );
    });
  }, [query, stateFilter]);

  const showResultList = query.trim().length > 0 || stateFilter !== "";

  return (
    <div className="relative h-[calc(100vh-0px)] md:h-screen overflow-hidden">
      <CasinoMap
        casinos={CASINO_SEED}
        selectedId={selected?.id ?? null}
        onSelect={setSelected}
      />

      {/* Search overlay */}
      <div className="absolute top-4 left-4 right-4 sm:right-auto sm:w-[360px] z-10 space-y-2">
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search
              size={15}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-muted"
            />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search casinos or cities…"
              className="input-dark !pl-9 !bg-surface/90 backdrop-blur"
            />
          </div>
          <select
            value={stateFilter}
            onChange={(e) => setStateFilter(e.target.value)}
            className="input-dark !w-20 !bg-surface/90 backdrop-blur"
            aria-label="Filter by state"
          >
            <option value="">All</option>
            {US_STATES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>

        {showResultList && (
          <div className="panel !bg-surface/95 backdrop-blur max-h-72 overflow-y-auto divide-y divide-white/[0.05]">
            {filtered.length === 0 ? (
              <p className="p-4 text-xs text-ink-muted">No matches.</p>
            ) : (
              filtered.map((c) => (
                <button
                  key={c.id}
                  onClick={() => setSelected(c)}
                  className="w-full text-left px-4 py-2.5 hover:bg-white/5 transition-colors"
                >
                  <div className="text-sm font-medium">{c.name}</div>
                  <div className="text-[11px] text-ink-muted">
                    {c.city}, {c.state}
                  </div>
                </button>
              ))
            )}
          </div>
        )}
      </div>

      {/* Add casino */}
      <button
        onClick={() => setAddOpen(true)}
        className="absolute bottom-24 md:bottom-6 left-4 z-10 btn-primary shadow-glow"
      >
        <Plus size={16} /> Add casino
      </button>

      <CasinoPanel casino={selected} onClose={() => setSelected(null)} />
      <AddCasinoModal open={addOpen} onClose={() => setAddOpen(false)} />
    </div>
  );
}
