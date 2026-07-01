"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  LayoutDashboard,
  Spade,
  Calculator,
  GitBranch,
  Table2,
  MapPin,
  Settings,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

export const APP_ROUTES = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/practice", label: "Practice", icon: Spade },
  { href: "/counting", label: "Counting", icon: Calculator },
  { href: "/deviations", label: "Deviations", icon: GitBranch },
  { href: "/charts", label: "Charts", icon: Table2 },
  { href: "/casinos", label: "Casinos", icon: MapPin },
  { href: "/settings", label: "Settings", icon: Settings },
];

export default function Sidebar() {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);

  return (
    <>
      {/* Desktop sidebar */}
      <aside
        className={`hidden md:flex sticky top-0 h-screen flex-col border-r border-white/[0.06]
          bg-surface/60 backdrop-blur transition-all duration-200
          ${collapsed ? "w-[68px]" : "w-56"}`}
      >
        <Link
          href="/"
          className="flex items-center gap-2.5 px-4 h-16 border-b border-white/[0.06]"
        >
          <span className="grid place-items-center w-9 h-9 rounded-lg border border-mint/60 font-mono font-bold text-mint text-sm shrink-0">
            21
          </span>
          {!collapsed && (
            <span className="font-display font-semibold tracking-tight">
              Edge
            </span>
          )}
        </Link>

        <nav className="flex-1 py-4 space-y-1 px-2.5">
          {APP_ROUTES.map(({ href, label, icon: Icon }) => {
            const active = pathname.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                title={label}
                className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors
                  ${
                    active
                      ? "bg-mint/10 text-mint"
                      : "text-ink-muted hover:text-ink hover:bg-white/5"
                  }`}
              >
                <Icon size={18} className="shrink-0" />
                {!collapsed && <span>{label}</span>}
              </Link>
            );
          })}
        </nav>

        <button
          onClick={() => setCollapsed((c) => !c)}
          className="m-2.5 flex items-center justify-center rounded-lg border border-white/[0.06] py-2 text-ink-muted hover:text-ink hover:bg-white/5 transition-colors"
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
        </button>
      </aside>

      {/* Mobile bottom tab bar */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 flex justify-around border-t border-white/[0.06] bg-surface/90 backdrop-blur px-1 py-1.5">
        {APP_ROUTES.slice(0, 6).map(({ href, label, icon: Icon }) => {
          const active = pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              className={`flex flex-col items-center gap-0.5 rounded-lg px-2 py-1.5 text-[10px]
                ${active ? "text-mint" : "text-ink-muted"}`}
            >
              <Icon size={18} />
              {label}
            </Link>
          );
        })}
      </nav>
    </>
  );
}
