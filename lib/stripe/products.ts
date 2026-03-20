// Revenue splits in basis points (bps). 10000 bps = 100%.
export const REVENUE_SPLITS = {
  tip:          { chefBps: 8800, platformBps: 1200 }, // 88% / 12%
  unlock:       { chefBps: 7000, platformBps: 3000 }, // 70% / 30%
  channel_sub:  { chefBps: 7000, platformBps: 3000 }, // 70% / 30%
  booking:      { chefBps: 8250, platformBps: 1750 }, // ~82.5% / 17.5%
  popup_ticket: { chefBps: 9300, platformBps:  700 }, // 93% / 7%
  class_ticket: { chefBps: 7000, platformBps: 3000 }, // 70% / 30%
  merch:        { chefBps: 8500, platformBps: 1500 }, // 85% / 15% — chef's own shop
  merch_common: { chefBps: 8000, platformBps: 2000 }, // 80% / 20% — ChefHub common store (discovery premium)
} as const;

export type RevenueSplitKey = keyof typeof REVENUE_SPLITS;

/** Returns the amount (in cents) to transfer to the chef after the platform fee. */
export function chefTransferAmount(amountCents: number, splitKey: RevenueSplitKey): number {
  return Math.floor((amountCents * REVENUE_SPLITS[splitKey].chefBps) / 10000);
}

/** Returns the application_fee_amount (in cents) that ChefHub retains. */
export function platformFeeAmount(amountCents: number, splitKey: RevenueSplitKey): number {
  return Math.floor((amountCents * REVENUE_SPLITS[splitKey].platformBps) / 10000);
}

// Platform subscription Stripe price IDs (set in Stripe Dashboard + env)
export const PLATFORM_PRICE_IDS = {
  monthly_9:  process.env.STRIPE_PLATFORM_MONTHLY_9_PRICE_ID  ?? "",
  monthly_13: process.env.STRIPE_PLATFORM_MONTHLY_13_PRICE_ID ?? "",
} as const;

export type PlatformTier = keyof typeof PLATFORM_PRICE_IDS;

// Default channel subscription price: $7/month
export const DEFAULT_CHANNEL_SUB_CENTS = 700;
