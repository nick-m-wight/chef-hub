import { NextRequest, NextResponse } from "next/server";
import { stripe } from "@/lib/stripe/client";
import { getCurrentUser } from "@/lib/auth/utils";
import { createAdminClient } from "@/lib/supabase/server";

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user || user.profile.role !== "chef") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // Don't create a second account if one already exists
  if (user.chef?.stripe_account_id) {
    const accountLink = await stripe.accountLinks.create({
      account: user.chef.stripe_account_id,
      refresh_url: `${process.env.NEXT_PUBLIC_APP_URL}/studio/connect?refresh=1`,
      return_url:  `${process.env.NEXT_PUBLIC_APP_URL}/studio/connect?success=1`,
      type: "account_onboarding",
    });
    return NextResponse.json({ url: accountLink.url });
  }

  try {
    const account = await stripe.accounts.create({
      type: "express",
      email: user.email,
      capabilities: { transfers: { requested: true }, card_payments: { requested: true } },
      metadata: { supabase_id: user.id },
    });

    const supabase = createAdminClient();
    await supabase
      .from("chefs")
      .update({ stripe_account_id: account.id })
      .eq("id", user.id);

    const accountLink = await stripe.accountLinks.create({
      account: account.id,
      refresh_url: `${process.env.NEXT_PUBLIC_APP_URL}/studio/connect?refresh=1`,
      return_url:  `${process.env.NEXT_PUBLIC_APP_URL}/studio/connect?success=1`,
      type: "account_onboarding",
    });

    return NextResponse.json({ url: accountLink.url });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to create Stripe account";
    console.error("[create-connect-account]", err);
    if (message.toLowerCase().includes("signed up for connect")) {
      return NextResponse.json({ error: "connect_not_enabled" }, { status: 400 });
    }
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
