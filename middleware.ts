// Auth + subscription gate for protected routes.
//
// Rules:
//  - Not authenticated → /login
//  - Authenticated, trial expired and no active subscription → /pricing
//  - Supabase not configured → allow through (demo mode)

import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { computeAccess } from "./lib/supabase";

const PROTECTED_PREFIXES = [
  "/dashboard",
  "/practice",
  "/counting",
  "/deviations",
  "/charts",
  "/casinos",
  "/settings",
];

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const isProtected = PROTECTED_PREFIXES.some((p) => pathname.startsWith(p));
  if (!isProtected) return NextResponse.next();

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  // Demo mode — no Supabase configured, no gate.
  if (!url || !anonKey) return NextResponse.next();

  let response = NextResponse.next({ request });

  const supabase = createServerClient(url, anonKey, {
    cookies: {
      get: (name: string) => request.cookies.get(name)?.value,
      set: (name: string, value: string, options: Record<string, unknown>) => {
        request.cookies.set(name, value);
        response = NextResponse.next({ request });
        response.cookies.set(name, value, options);
      },
      remove: (name: string, options: Record<string, unknown>) => {
        request.cookies.set(name, "");
        response = NextResponse.next({ request });
        response.cookies.set(name, "", { ...options, maxAge: 0 });
      },
    },
  });

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("next", pathname);
    return NextResponse.redirect(loginUrl);
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("trial_start, subscription_status")
    .eq("id", user.id)
    .single();

  const access = computeAccess(profile ?? {});
  if (!access.hasAccess) {
    const pricingUrl = new URL("/pricing", request.url);
    pricingUrl.searchParams.set("expired", "1");
    return NextResponse.redirect(pricingUrl);
  }

  return response;
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/practice/:path*",
    "/counting/:path*",
    "/deviations/:path*",
    "/charts/:path*",
    "/casinos/:path*",
    "/settings/:path*",
  ],
};
