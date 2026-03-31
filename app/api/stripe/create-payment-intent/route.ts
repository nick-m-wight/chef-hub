import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { stripe } from "@/lib/stripe/client";
import { platformFeeAmount } from "@/lib/stripe/products";
import { getCurrentUser } from "@/lib/auth/utils";
import { isRateLimited } from "@/lib/utils/rate-limit";

const schema = z.object({
  mode: z.enum(["tip", "unlock", "ticket", "class_ticket", "merch"]),
  amount_cents: z.number().int().positive().max(1_000_000),
  chef_id: z.string().uuid(),
  chef_stripe_account_id: z.string().min(1),
  video_id: z.string().uuid().optional(),
  popup_id: z.string().uuid().optional(),
  class_id: z.string().uuid().optional(),
  merch_item_id: z.string().uuid().optional(),
  message: z.string().max(280).optional(),
});

const SPLIT_KEY: Record<string, Parameters<typeof platformFeeAmount>[1]> = {
  tip:          "tip",
  unlock:       "unlock",
  ticket:       "popup_ticket",
  class_ticket: "class_ticket",
  merch:        "merch",
};

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (isRateLimited(`stripe-pi:${user.id}`, 20, 60_000)) {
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

  const {
    mode,
    amount_cents,
    chef_id,
    chef_stripe_account_id,
    video_id,
    popup_id,
    class_id,
    merch_item_id,
    message,
  } = parsed.data;

  try {
    const applicationFeeAmount = platformFeeAmount(amount_cents, SPLIT_KEY[mode]);

    const paymentIntent = await stripe.paymentIntents.create({
      amount: amount_cents,
      currency: "usd",
      application_fee_amount: applicationFeeAmount,
      transfer_data: { destination: chef_stripe_account_id },
      metadata: {
        mode,
        viewer_id: user.id,
        chef_id,
        video_id: video_id ?? "",
        popup_id: popup_id ?? "",
        class_id: class_id ?? "",
        merch_item_id: merch_item_id ?? "",
        message: message ?? "",
      },
    });

    return NextResponse.json({ clientSecret: paymentIntent.client_secret });
  } catch (err) {
    console.error("[create-payment-intent]", err);
    return NextResponse.json({ error: "Failed to create payment intent" }, { status: 500 });
  }
}
