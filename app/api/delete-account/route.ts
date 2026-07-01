// Deletes the signed-in user's account: cancels any Stripe subscription,
// then removes the auth user (profiles cascade via FK).

import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getStripe } from "@/lib/stripe";
import { createServerSupabase, createServiceClient } from "@/lib/supabase";

export async function POST() {
  const supabase = createServerSupabase(cookies());
  const service = createServiceClient();
  if (!supabase || !service) {
    return NextResponse.json(
      { error: "Account management isn't configured yet." },
      { status: 503 }
    );
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  }

  // Cancel any live Stripe subscription first.
  const stripe = getStripe();
  if (stripe) {
    const { data: profile } = await service
      .from("profiles")
      .select("stripe_customer_id")
      .eq("id", user.id)
      .single();
    if (profile?.stripe_customer_id) {
      const subs = await stripe.subscriptions.list({
        customer: profile.stripe_customer_id,
        status: "all",
        limit: 10,
      });
      for (const sub of subs.data) {
        if (sub.status !== "canceled") {
          await stripe.subscriptions.cancel(sub.id);
        }
      }
    }
  }

  // Remove dependent rows, then the auth user.
  await service.from("profiles").delete().eq("id", user.id);
  const { error } = await service.auth.admin.deleteUser(user.id);
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ deleted: true });
}
