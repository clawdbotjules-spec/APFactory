// Creates a Stripe Customer Portal session for self-service subscription
// management.

import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getStripe, siteUrl } from "@/lib/stripe";
import { createServerSupabase } from "@/lib/supabase";

export async function POST() {
  const stripe = getStripe();
  if (!stripe) {
    return NextResponse.json(
      { error: "Payments aren't configured yet (missing Stripe keys)." },
      { status: 503 }
    );
  }

  const supabase = createServerSupabase(cookies());
  if (!supabase) {
    return NextResponse.json(
      { error: "Auth isn't configured yet (missing Supabase keys)." },
      { status: 503 }
    );
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("stripe_customer_id")
    .eq("id", user.id)
    .single();

  if (!profile?.stripe_customer_id) {
    return NextResponse.json(
      { error: "No subscription found for this account." },
      { status: 404 }
    );
  }

  const session = await stripe.billingPortal.sessions.create({
    customer: profile.stripe_customer_id,
    return_url: `${siteUrl()}/settings`,
  });

  return NextResponse.json({ url: session.url });
}
