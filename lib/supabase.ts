// Supabase helpers for browser, server components and route handlers.
//
// Every helper is a lazy factory that checks configuration first, so the app
// builds and runs in "demo mode" without Supabase credentials — auth-gated
// features simply degrade gracefully.

import { createBrowserClient, createServerClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";

export function supabaseConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );
}

/** Browser client — safe to call in client components only. */
export function createClient(): SupabaseClient | null {
  if (!supabaseConfigured()) return null;
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
}

/**
 * Server client for route handlers / server components.
 * Pass Next's cookies() store: `createServerSupabase(cookies())`.
 */
export function createServerSupabase(cookieStore: {
  get: (name: string) => { value: string } | undefined;
  set?: (name: string, value: string, options?: object) => void;
}): SupabaseClient | null {
  if (!supabaseConfigured()) return null;
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        get: (name: string) => cookieStore.get(name)?.value,
        set: (name: string, value: string, options: object) => {
          try {
            cookieStore.set?.(name, value, options);
          } catch {
            // Called from a Server Component — middleware refreshes sessions.
          }
        },
        remove: (name: string, options: object) => {
          try {
            cookieStore.set?.(name, "", { ...options, maxAge: 0 });
          } catch {
            // Same as above.
          }
        },
      },
    }
  );
}

/** Service-role client for privileged server-side operations (webhooks). */
export function createServiceClient(): SupabaseClient | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null;
  // Service client never persists sessions.
  return createServerClient(url, key, {
    cookies: { get: () => undefined, set: () => {}, remove: () => {} },
  });
}

const TRIAL_DAYS = 7;

export interface AccessState {
  hasAccess: boolean;
  reason: "active" | "trialing" | "trial_expired" | "no_subscription";
  trialDaysLeft: number;
}

/** Compute access from a profile row. */
export function computeAccess(profile: {
  trial_start?: string | null;
  subscription_status?: string | null;
}): AccessState {
  if (profile.subscription_status === "active") {
    return { hasAccess: true, reason: "active", trialDaysLeft: 0 };
  }
  const trialStart = profile.trial_start
    ? new Date(profile.trial_start).getTime()
    : Date.now();
  const elapsedDays = (Date.now() - trialStart) / 86_400_000;
  const daysLeft = Math.max(0, Math.ceil(TRIAL_DAYS - elapsedDays));
  if (elapsedDays < TRIAL_DAYS) {
    return { hasAccess: true, reason: "trialing", trialDaysLeft: daysLeft };
  }
  return { hasAccess: false, reason: "trial_expired", trialDaysLeft: 0 };
}
