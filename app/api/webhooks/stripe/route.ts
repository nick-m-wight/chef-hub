import { NextRequest, NextResponse } from "next/server";
import type Stripe from "stripe";
import { stripe } from "@/lib/stripe/client";
import { chefTransferAmount } from "@/lib/stripe/products";
import { createClient, createAdminClient } from "@/lib/supabase/server";
import { notifySubscriptionConfirmed } from "@/lib/recruitment/notify";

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
          const admin = createAdminClient();
          await admin.from("class_enrollments").insert({
            class_id,
            viewer_id,
            chef_id,
            stripe_payment_intent_id: pi.id,
            amount_cents: pi.amount,
          });
        } else if (mode === "merch") {
          const { merch_item_id } = pi.metadata;
          if (merch_item_id) {
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            await (supabase.rpc as any)("increment_merch_sales", { item_id: merch_item_id });
          }
        } else if (mode === "cart_checkout") {
          const { order_id } = pi.metadata;
          if (!order_id) break;

          const admin = createAdminClient();

          // Fetch order items with chef stripe account
          const { data: orderItems } = await admin
            .from("order_items")
            .select("id, merch_id, chef_id, qty, unit_price_cents, chef:chefs!order_items_chef_id_fkey(stripe_account_id)")
            .eq("order_id", order_id);

          if (!orderItems?.length) break;

          // Get the charge ID to use as source_transaction for transfers
          const piExpanded = await stripe.paymentIntents.retrieve(pi.id, {
            expand: ["latest_charge"],
          });
          const chargeId = (piExpanded.latest_charge as Stripe.Charge)?.id;

          // Group items by chef and create one transfer per chef
          const byChef = new Map<string, { stripeAccountId: string; subtotalCents: number; itemIds: string[] }>();
          for (const item of orderItems) {
            const chef = item.chef as unknown as { stripe_account_id: string | null } | null;
            if (!chef?.stripe_account_id) continue;

            const existing = byChef.get(item.chef_id);
            const itemTotal = item.unit_price_cents * item.qty;
            if (existing) {
              existing.subtotalCents += itemTotal;
              existing.itemIds.push(item.id);
            } else {
              byChef.set(item.chef_id, {
                stripeAccountId: chef.stripe_account_id,
                subtotalCents: itemTotal,
                itemIds: [item.id],
              });
            }
          }

          for (const [, chefData] of byChef) {
            try {
              const transfer = await stripe.transfers.create({
                amount: chefTransferAmount(chefData.subtotalCents, 'merch_common'),
                currency: "usd",
                destination: chefData.stripeAccountId,
                ...(chargeId ? { source_transaction: chargeId } : {}),
                metadata: { order_id },
              });

              // Record transfer ID on each item
              await admin
                .from("order_items")
                .update({ stripe_transfer_id: transfer.id })
                .in("id", chefData.itemIds);

              // Increment merch sales counts
              for (const item of orderItems.filter(i => chefData.itemIds.includes(i.id))) {
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                await (admin.rpc as any)("increment_merch_sales", { item_id: item.merch_id });
              }
            } catch (transferErr) {
              console.error("[stripe-webhook] Transfer failed for chef", transferErr);
            }
          }

          // Mark order as paid
          await admin
            .from("orders")
            .update({ status: "paid" })
            .eq("id", order_id);

        } else if (mode === "cart_chef") {
          // Single-chef direct charge — transfer handled by Stripe via transfer_data.
          // Just mark order paid and increment sales counts.
          const { order_id } = pi.metadata;
          if (!order_id) break;

          const admin = createAdminClient();
          const { data: orderItems } = await admin
            .from("order_items")
            .select("merch_id")
            .eq("order_id", order_id);

          if (orderItems?.length) {
            for (const item of orderItems) {
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              await (admin.rpc as any)("increment_merch_sales", { item_id: item.merch_id });
            }
          }

          await admin
            .from("orders")
            .update({ status: "paid" })
            .eq("id", order_id);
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

        const periodEnd = invoice.period_end
          ? new Date(invoice.period_end * 1000).toISOString()
          : null;
        console.log("[stripe-webhook] invoice.paid debug:", { period_end_raw: invoice.period_end, periodEnd, billing_reason: invoice.billing_reason });

        const admin = createAdminClient();

        if (type === "platform") {
          await admin.from("platform_subscriptions").upsert({
            viewer_id,
            stripe_subscription_id: sub.id,
            stripe_customer_id: sub.customer as string,
            status: sub.status,
            price_cents: invoice.amount_paid,
            current_period_end: periodEnd,
          }, { onConflict: "stripe_subscription_id" });

          // Send confirmation email only on first payment
          if (invoice.billing_reason === "subscription_create") {
            try {
              const customer = await stripe.customers.retrieve(sub.customer as string);
              const email = "deleted" in customer ? null : customer.email;
              if (email && periodEnd) {
                const tierName = invoice.amount_paid === 1300 ? "Premium+" : "Premium";
                const renewal = new Date(periodEnd).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
                await notifySubscriptionConfirmed({ email, tierName, priceCents: invoice.amount_paid, renewalDate: renewal });
              }
            } catch (emailErr) {
              console.error("[stripe-webhook] Subscription email failed", emailErr);
            }
          }
        } else if (type === "channel" && chef_id) {
          await admin.from("channel_subscriptions").upsert({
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

      case "customer.subscription.updated": {
        const sub = event.data.object as Stripe.Subscription;
        const { type } = sub.metadata;
        const admin = createAdminClient();

        const status = sub.cancel_at_period_end ? "canceling" : sub.status;

        console.log("[stripe-webhook] subscription.updated debug:", {
          sub_id: sub.id,
          type,
          cancel_at_period_end: sub.cancel_at_period_end,
          sub_status: sub.status,
          computed_status: status,
        });

        if (type === "platform") {
          const { error, count } = await admin
            .from("platform_subscriptions")
            .update({ status })
            .eq("stripe_subscription_id", sub.id);
          console.log("[stripe-webhook] platform update result:", { error, count });
        } else if (type === "channel") {
          const { error, count } = await admin
            .from("channel_subscriptions")
            .update({ status })
            .eq("stripe_subscription_id", sub.id);
          console.log("[stripe-webhook] channel update result:", { error, count });
        } else {
          console.log("[stripe-webhook] subscription.updated — no matching type, skipping");
        }
        break;
      }

      case "customer.subscription.deleted": {
        const sub = event.data.object as Stripe.Subscription;
        const { type } = sub.metadata;
        const admin = createAdminClient();

        if (type === "platform") {
          await admin
            .from("platform_subscriptions")
            .update({ status: "canceled" })
            .eq("stripe_subscription_id", sub.id);
        } else if (type === "channel") {
          await admin
            .from("channel_subscriptions")
            .update({ status: "canceled" })
            .eq("stripe_subscription_id", sub.id);
        }
        break;
      }

      case "account.updated": {
        // Stripe Connect onboarding status change — no action needed.
        // stripe_account_id is saved at account creation time in create-connect-account.
        // Chef approval is a manual step done by the founder in /admin/chefs.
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
