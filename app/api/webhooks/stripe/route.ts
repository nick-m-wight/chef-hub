import { NextRequest, NextResponse } from "next/server";
import type Stripe from "stripe";
import { stripe } from "@/lib/stripe/client";
import { createClient } from "@/lib/supabase/server";

export async function POST(req: NextRequest) {
  const body = await req.text();
  const sig = req.headers.get("stripe-signature");

  if (!sig) {
    return NextResponse.json({ error: "Missing stripe-signature" }, { status: 400 });
  }

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(body, sig, process.env.STRIPE_WEBHOOK_SECRET!);
  } catch (err) {
    console.error("[stripe-webhook] Invalid signature", err);
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  const supabase = await createClient();

  try {
    switch (event.type) {
      case "payment_intent.succeeded": {
        const pi = event.data.object as Stripe.PaymentIntent;
        const { mode, viewer_id, chef_id, video_id, popup_id, class_id, message } = pi.metadata;

        if (mode === "tip") {
          await supabase.from("tips").insert({
            viewer_id,
            chef_id,
            stripe_payment_intent_id: pi.id,
            amount_cents: pi.amount,
            message: message || null,
          });
        } else if (mode === "unlock" && video_id) {
          await supabase.from("content_unlocks").insert({
            viewer_id,
            video_id,
            stripe_payment_intent_id: pi.id,
            amount_cents: pi.amount,
          });
        } else if (mode === "ticket" && popup_id) {
          await supabase.from("popup_tickets").insert({
            popup_id,
            viewer_id,
            stripe_payment_intent_id: pi.id,
            quantity: 1,
            amount_cents: pi.amount,
          });
        } else if (mode === "class_ticket" && class_id) {
          // Class enrollment — insert a class ticket record
          // Full implementation: decrement max_students counter
          console.log("[stripe-webhook] class_ticket purchased", { class_id, viewer_id });
        }
        break;
      }

      case "invoice.paid": {
        const invoice = event.data.object as Stripe.Invoice;

        // Stripe v20 (clover): subscription is accessed via invoice.parent
        const parent = invoice.parent as { type: string; subscription_details?: { subscription?: string } } | null;
        const subscriptionId =
          parent?.type === "subscription_details"
            ? parent.subscription_details?.subscription
            : null;

        if (!subscriptionId) break;

        const sub = await stripe.subscriptions.retrieve(subscriptionId);
        const { type, viewer_id, chef_id, tier } = sub.metadata;

        // Use invoice.period_end as the subscription period end (Stripe v20)
        const periodEnd = invoice.period_end
          ? new Date(invoice.period_end * 1000).toISOString()
          : null;

        if (type === "platform") {
          await supabase.from("platform_subscriptions").upsert({
            viewer_id,
            stripe_subscription_id: sub.id,
            stripe_customer_id: sub.customer as string,
            status: sub.status,
            price_cents: invoice.amount_paid,
            current_period_end: periodEnd,
          }, { onConflict: "stripe_subscription_id" });
        } else if (type === "channel" && chef_id) {
          await supabase.from("channel_subscriptions").upsert({
            viewer_id,
            chef_id,
            stripe_subscription_id: sub.id,
            status: sub.status,
            price_cents: invoice.amount_paid,
            current_period_end: periodEnd,
          }, { onConflict: "stripe_subscription_id" });
        }

        console.log("[stripe-webhook] invoice.paid", { type, viewer_id, chef_id, tier });
        break;
      }

      case "customer.subscription.deleted": {
        const sub = event.data.object as Stripe.Subscription;
        const { type } = sub.metadata;

        if (type === "platform") {
          await supabase
            .from("platform_subscriptions")
            .update({ status: "canceled" })
            .eq("stripe_subscription_id", sub.id);
        } else if (type === "channel") {
          await supabase
            .from("channel_subscriptions")
            .update({ status: "canceled" })
            .eq("stripe_subscription_id", sub.id);
        }
        break;
      }

      case "account.updated": {
        const account = event.data.object as Stripe.Account;
        const supabaseId = account.metadata?.supabase_id;
        if (!supabaseId) break;

        const isActive =
          account.details_submitted &&
          account.charges_enabled &&
          account.payouts_enabled;

        if (isActive) {
          await supabase
            .from("chefs")
            .update({ is_approved: true })
            .eq("id", supabaseId);
        }
        break;
      }

      default:
        // Unhandled event — log and move on
        console.log("[stripe-webhook] Unhandled event:", event.type);
    }

    return NextResponse.json({ received: true });
  } catch (err) {
    console.error("[stripe-webhook] Handler error", err);
    return NextResponse.json({ error: "Webhook handler failed" }, { status: 500 });
  }
}
