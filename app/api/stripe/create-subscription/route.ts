import { NextRequest, NextResponse } from "next/server";
import type Stripe from "stripe";
import { z } from "zod";
import { stripe } from "@/lib/stripe/client";
import {
  PLATFORM_PRICE_IDS,
  DEFAULT_CHANNEL_SUB_CENTS,
  type PlatformTier,
} from "@/lib/stripe/products";
import { getCurrentUser } from "@/lib/auth/utils";
import { isRateLimited } from "@/lib/utils/rate-limit";

const schema = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("platform"),
    tier: z.enum(["monthly_9", "monthly_13"]),
  }),
  z.object({
    type: z.literal("channel"),
    chef_id: z.string().uuid(),
    chef_name: z.string().min(1),
    chef_stripe_account_id: z.string().min(1),
    price_cents: z.number().int().positive().optional(),
  }),
]);

async function getClientSecretForSubscription(subscription: Stripe.Subscription): Promise<string | null> {
  // pending_setup_intent covers subscriptions with no immediate charge (free trials etc.)
  if (subscription.pending_setup_intent) {
    const siId = typeof subscription.pending_setup_intent === "string"
      ? subscription.pending_setup_intent
      : subscription.pending_setup_intent.id;
    const si = await stripe.setupIntents.retrieve(siId);
    if (si.client_secret) return si.client_secret;
  }

  // For subscriptions with an immediate charge, retrieve the invoice and its confirmation_secret
  const invoiceId = typeof subscription.latest_invoice === "string"
    ? subscription.latest_invoice
    : subscription.latest_invoice?.id;
  if (!invoiceId) return null;

  const invoice = await stripe.invoices.retrieve(invoiceId, {
    expand: ["confirmation_secret"],
  });
  return invoice.confirmation_secret?.client_secret ?? null;
}

async function getOrCreateCustomer(email: string, userId: string): Promise<string> {
  const existing = await stripe.customers.list({ email, limit: 1 });
  if (existing.data.length > 0) return existing.data[0].id;

  const customer = await stripe.customers.create({
    email,
    metadata: { supabase_id: userId },
  });
  return customer.id;
}

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (isRateLimited(`stripe-sub:${user.id}`, 10, 60_000)) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 422 });
  }

  try {
    const customerId = await getOrCreateCustomer(user.email, user.id);

    if (parsed.data.type === "platform") {
      const priceId = PLATFORM_PRICE_IDS[parsed.data.tier as PlatformTier];
      if (!priceId) {
        return NextResponse.json({ error: "Platform price not configured" }, { status: 500 });
      }

      const subscription = await stripe.subscriptions.create({
        customer: customerId,
        items: [{ price: priceId }],
        payment_behavior: "default_incomplete",
        payment_settings: { save_default_payment_method: "on_subscription" },
        expand: ["pending_setup_intent"],
        metadata: { type: "platform", viewer_id: user.id, tier: parsed.data.tier },
      });

      return NextResponse.json({
        subscriptionId: subscription.id,
        clientSecret: await getClientSecretForSubscription(subscription),
      });
    }

    // Channel subscription
    const { chef_id, chef_name, chef_stripe_account_id, price_cents } = parsed.data;
    const priceCents = price_cents ?? DEFAULT_CHANNEL_SUB_CENTS;

    const price = await stripe.prices.create({
      currency: "usd",
      unit_amount: priceCents,
      recurring: { interval: "month" },
      product_data: { name: `${chef_name} Channel` },
    });

    const subscription = await stripe.subscriptions.create({
      customer: customerId,
      items: [{ price: price.id }],
      payment_behavior: "default_incomplete",
      payment_settings: { save_default_payment_method: "on_subscription" },
      application_fee_percent: 30,
      transfer_data: { destination: chef_stripe_account_id },
      expand: ["pending_setup_intent"],
      metadata: { type: "channel", viewer_id: user.id, chef_id },
    });

    return NextResponse.json({
      subscriptionId: subscription.id,
      clientSecret: await getClientSecretForSubscription(subscription),
    });
  } catch (err) {
    console.error("[create-subscription]", err);
    return NextResponse.json({ error: "Failed to create subscription" }, { status: 500 });
  }
}
