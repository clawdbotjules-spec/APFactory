// Stripe webhook — keeps profile subscription status in sync.
//
// Handled events:
//   checkout.session.completed      → status 'active' (trial or paid)
//   customer.subscription.updated   → sync status from subscription state
//   customer.subscription.deleted   → status 'expired'

import { NextResponse, type NextRequest } from "next/server";
import type Stripe from "stripe";
import { getStripe } from "@/lib/stripe";
import { createServiceClient } from "@/lib/supabase";

function statusFromSubscription(sub: Stripe.Subscription): string {
  switch (sub.status) {
    case "active":
    case "trialing":
      return "active";
    case "canceled":
    case "unpaid":
    case "incomplete_expired":
      return "expired";
    case "past_due":
    case "incomplete":
    case "paused":
      return "canceled";
    default:
      return "expired";
  }
}

export async function POST(request: NextRequest) {
  const stripe = getStripe();
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!stripe || !webhookSecret) {
    return NextResponse.json({ error: "Webhook not configured" }, { status: 503 });
  }

  const signature = request.headers.get("stripe-signature");
  if (!signature) {
    return NextResponse.json({ error: "Missing signature" }, { status: 400 });
  }

  const body = await request.text();
  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(body, signature, webhookSecret);
  } catch (err) {
    return NextResponse.json(
      { error: `Invalid signature: ${err instanceof Error ? err.message : "unknown"}` },
      { status: 400 }
    );
  }

  const supabase = createServiceClient();
  if (!supabase) {
    return NextResponse.json({ error: "Supabase not configured" }, { status: 503 });
  }

  const updateByCustomer = async (
    customerId: string,
    patch: Record<string, unknown>
  ) => {
    await supabase
      .from("profiles")
      .update(patch)
      .eq("stripe_customer_id", customerId);
  };

  switch (event.type) {
    case "checkout.session.completed": {
      const session = event.data.object as Stripe.Checkout.Session;
      const userId = session.metadata?.supabase_user_id;
      const patch = {
        subscription_status: "active",
        stripe_customer_id: String(session.customer),
      };
      if (userId) {
        await supabase.from("profiles").update(patch).eq("id", userId);
      } else if (session.customer) {
        await updateByCustomer(String(session.customer), patch);
      }
      break;
    }
    case "customer.subscription.updated": {
      const sub = event.data.object as Stripe.Subscription;
      await updateByCustomer(String(sub.customer), {
        subscription_status: statusFromSubscription(sub),
        subscription_end: sub.cancel_at
          ? new Date(sub.cancel_at * 1000).toISOString()
          : sub.current_period_end
            ? new Date(sub.current_period_end * 1000).toISOString()
            : null,
      });
      break;
    }
    case "customer.subscription.deleted": {
      const sub = event.data.object as Stripe.Subscription;
      await updateByCustomer(String(sub.customer), {
        subscription_status: "expired",
        subscription_end: new Date().toISOString(),
      });
      break;
    }
    default:
      // Unhandled event types are acknowledged and ignored.
      break;
  }

  return NextResponse.json({ received: true });
}
