"use client";

// Mapbox GL map of US casinos. Lazy-initializes mapbox-gl on mount only,
// and renders a graceful fallback grid when no token is configured.

import { useEffect, useRef } from "react";
import type { Casino } from "@/lib/types";

interface Props {
  casinos: Casino[];
  selectedId: string | null;
  onSelect: (casino: Casino) => void;
}

export default function CasinoMap({ casinos, selectedId, onSelect }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const mapRef = useRef<any>(null);
  const markersRef = useRef<Map<string, HTMLDivElement>>(new Map());
  const onSelectRef = useRef(onSelect);
  onSelectRef.current = onSelect;

  const token = process.env.NEXT_PUBLIC_MAPBOX_TOKEN;

  useEffect(() => {
    if (!token || !containerRef.current || mapRef.current) return;

    let cancelled = false;
    (async () => {
      const mapboxgl = (await import("mapbox-gl")).default;
      await import("mapbox-gl/dist/mapbox-gl.css" as string).catch(() => {});
      if (cancelled || !containerRef.current) return;

      mapboxgl.accessToken = token;
      const map = new mapboxgl.Map({
        container: containerRef.current,
        style: "mapbox://styles/mapbox/dark-v11",
        center: [-98.5, 38.5],
        zoom: 3.6,
        attributionControl: true,
      });
      map.addControl(new mapboxgl.NavigationControl(), "bottom-right");
      mapRef.current = map;

      for (const casino of casinos) {
        const el = document.createElement("div");
        el.className = "casino-marker";
        el.style.cssText = "width:14px;height:14px;cursor:pointer;position:relative;";
        el.innerHTML = `
          <span style="position:absolute;inset:0;border-radius:9999px;background:#00E5A0;opacity:.9;"></span>
          <span class="marker-ring" style="position:absolute;inset:0;border-radius:9999px;background:#00E5A0;animation:pulse-ring 1.8s cubic-bezier(.4,0,.6,1) infinite;"></span>
        `;
        el.addEventListener("click", (e) => {
          e.stopPropagation();
          onSelectRef.current(casino);
        });
        el.title = casino.name;
        new mapboxgl.Marker({ element: el })
          .setLngLat([casino.longitude, casino.latitude])
          .addTo(map);
        markersRef.current.set(casino.id, el);
      }
    })();

    return () => {
      cancelled = true;
      mapRef.current?.remove();
      mapRef.current = null;
    };
    // Markers are seeded once; casinos list is static per page load.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  // Fly to the selected casino and highlight its marker.
  useEffect(() => {
    if (!mapRef.current || !selectedId) return;
    const casino = casinos.find((c) => c.id === selectedId);
    if (casino) {
      mapRef.current.flyTo({
        center: [casino.longitude, casino.latitude],
        zoom: 9,
        duration: 1200,
      });
    }
    markersRef.current.forEach((el, id) => {
      const dot = el.firstElementChild as HTMLElement | null;
      if (dot) dot.style.background = id === selectedId ? "#F59E0B" : "#00E5A0";
    });
  }, [selectedId, casinos]);

  if (!token) {
    // No Mapbox token — card-grid fallback so the feature still works.
    return (
      <div className="h-full overflow-y-auto p-4 md:p-6">
        <p className="text-xs text-gold/80 bg-gold/5 border border-gold/20 rounded-lg px-4 py-2.5 mb-4">
          Map view requires <code className="font-mono">NEXT_PUBLIC_MAPBOX_TOKEN</code>.
          Showing the casino directory instead.
        </p>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {casinos.map((c) => (
            <button
              key={c.id}
              onClick={() => onSelect(c)}
              className={`panel p-4 text-left hover:border-mint/40 transition-colors ${
                selectedId === c.id ? "border-mint/50" : ""
              }`}
            >
              <div className="font-semibold text-sm">{c.name}</div>
              <div className="mt-1 text-xs text-ink-muted">
                {c.city}, {c.state}
              </div>
              <div className="mt-2 font-mono text-[11px] text-ink-muted">
                {c.numDecks ? `${c.numDecks}D` : "?"} ·{" "}
                {c.rules.h17 === false ? "S17" : "H17"} · min $
                {c.minBet ?? "?"}
              </div>
            </button>
          ))}
        </div>
      </div>
    );
  }

  return <div ref={containerRef} className="h-full w-full" />;
}
