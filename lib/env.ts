/**
 * Validates required environment variables at startup.
 * Call this in instrumentation.ts (server-only) so missing vars crash loudly at boot.
 */

// Always required — app won't function at all without these
const REQUIRED_ALWAYS: string[] = [
  "NEXT_PUBLIC_SUPABASE_URL",
  "NEXT_PUBLIC_SUPABASE_ANON_KEY",
  "SUPABASE_SERVICE_ROLE_KEY",
  "NEXT_PUBLIC_APP_URL",
]

// Required in production — warn in dev, throw in prod
const REQUIRED_PRODUCTION: string[] = [
  "NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY",
  "STRIPE_SECRET_KEY",
  "STRIPE_WEBHOOK_SECRET",
  "STRIPE_PLATFORM_MONTHLY_9_PRICE_ID",
  "STRIPE_PLATFORM_MONTHLY_13_PRICE_ID",
  "MUX_TOKEN_ID",
  "MUX_TOKEN_SECRET",
  "MUX_WEBHOOK_SIGNING_SECRET",
  "ANTHROPIC_API_KEY",
  "BLAND_AI_API_KEY",
  "BLAND_AI_WEBHOOK_SECRET",
  "CHECKR_API_KEY",
  "CHECKR_WEBHOOK_SECRET",
  "RESEND_API_KEY",
  "RESEND_FROM",
  "ADMIN_EMAIL",
]

export function validateEnv(): void {
  if (process.env.NODE_ENV === "test") return

  const isProd = process.env.NODE_ENV === "production"

  const missingCore = REQUIRED_ALWAYS.filter((key) => !process.env[key])
  if (missingCore.length > 0) {
    throw new Error(
      `Missing required environment variables:\n${missingCore.map((k) => `  • ${k}`).join("\n")}\n\nSee .env.example for setup instructions.`
    )
  }

  const missingProd = REQUIRED_PRODUCTION.filter((key) => !process.env[key])
  if (missingProd.length > 0) {
    const msg = `Missing production environment variables:\n${missingProd.map((k) => `  • ${k}`).join("\n")}`
    if (isProd) {
      throw new Error(msg + "\n\nSee .env.example for setup instructions.")
    } else {
      console.warn(`[env] ${msg}`)
    }
  }
}
