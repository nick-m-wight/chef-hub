import { NextResponse } from "next/server";
import { stripe } from "@/lib/stripe/client";
import { getCurrentUser } from "@/lib/auth/utils";
import { createAdminClient } from "@/lib/supabase/server";

export async function POST() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const admin = createAdminClient();

  // Try platform subscription first (has stripe_customer_id stored)
  const { data: platformSub } = await admin
    .from("platform_subscriptions")
    .select("stripe_customer_id")
    .eq("viewer_id", user.id)
    .maybeSingle();

  let customerId = platformSub?.stripe_customer_id ?? null;

  // Fall back to looking up customer ID via channel subscription
  if (!customerId) {
    const { data: channelSub } = await admin
      .from("channel_subscriptions")
      .select("stripe_subscription_id")
      .eq("viewer_id", user.id)
      .limit(1)
      .maybeSingle();

    if (channelSub?.stripe_subscription_id) {
      const sub = await stripe.subscriptions.retrieve(channelSub.stripe_subscription_id);
      customerId = sub.customer as string;
    }
  }

  if (!customerId) {
    return NextResponse.json({ error: "No billing account found" }, { status: 404 });
  }

  try {
    const session = await stripe.billingPortal.sessions.create({
      customer: customerId,
      return_url: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard`,
    });
    return NextResponse.json({ url: session.url });
  } catch (err) {
    console.error("[customer-portal]", err);
    return NextResponse.json({ error: "Failed to open billing portal" }, { status: 500 });
  }
}
