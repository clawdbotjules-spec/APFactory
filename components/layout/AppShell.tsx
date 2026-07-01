"use client";

import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import Sidebar, { APP_ROUTES } from "./Sidebar";

/**
 * Wraps app pages with the sidebar + mobile tab bar; marketing/auth pages
 * render full-bleed. Also provides the 200ms slide-fade page transition.
 */
export default function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const reduceMotion = useReducedMotion();
  const isAppRoute = APP_ROUTES.some((r) => pathname.startsWith(r.href));

  const content = (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={pathname}
        initial={reduceMotion ? false : { opacity: 0, x: 12 }}
        animate={{ opacity: 1, x: 0 }}
        exit={reduceMotion ? undefined : { opacity: 0, x: -12 }}
        transition={{ duration: 0.2, ease: "easeOut" }}
        className="min-h-screen"
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );

  if (!isAppRoute) return content;

  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <main className="flex-1 min-w-0 pb-20 md:pb-0">{content}</main>
    </div>
  );
}
