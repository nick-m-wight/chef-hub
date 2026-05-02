# ChefHub — CLAUDE.md

**Stack:** Next.js 16 App Router · Supabase (Postgres + RLS) · Stripe Connect · Mux · Vercel · Tailwind  
**Users:** viewer · chef · admin  
**Market:** Twin Cities MN · Stage: Build/Beta

---

## Critical Rules

- **Merch fee is 15%** — `Math.round(price_cents * 0.85)` in all `transfer_data.amount`. Never 30%.
- **RLS on every table** — never rely on app-layer checks alone
- **Service role key server-side only** — never in client code
- **XP always validated server-side** — never trust client for XP amounts
- **Verify Stripe + Mux webhook signatures** before processing — reject unverified with 400
- **No `any` in TypeScript** — use proper types or `unknown` with guards
- **Money in cents** everywhere in DB/API — `(cents/100).toFixed(2)` in UI only
- **Zod on every API route** — no unvalidated input
- **Supabase SDK parameterized queries only** — no string concatenation
- **Server components by default** — `'use client'` only for event handlers/hooks
- **SSRF:** validate partner listing URLs against domain allowlist before fetching. Block private IPs.
- **No `SELECT *`** — name columns explicitly
- **No commits directly to main** — PR required
- **`npm run build` must pass before committing**
- **Batch fix commits** — one `fix:` per bug, not one per attempt

---

## Design Tokens

```js
// tailwind.config.js colors
bg:'#09090F' · deep:'#111118' · panel:'#16161F' · raised:'#1C1C28' · slate:'#242434'
signal:'#5B8FEF' · sky:'#A8C8FF' · ice:'#E8EFFF' · mid:'#72748A' · muted:'#3A3A50'
red:'#FF3355' · amber:'#FF8C42' · green:'#3DDB84' · gold:'#FFD566'

// fonts
serif: 'Cormorant Garamond'  // display, chef names, prices
sans:  'Syne'                // UI, buttons, body
mono:  'DM Mono'             // badges, metadata, timestamps
```

---

## Revenue Rates

| Stream | ChefHub | Chef |
|---|---|---|
| Platform Premium | 100% ($9–13/mo) | — |
| Channel Sub | 30% | 70% |
| Tips | 12% | 88% |
| Booking | 15–20% | 80–85% |
| Popup Ticket | 6–8% | 92–94% |
| Merch POD | **15%** | **85%** — `Math.round(price_cents * 0.85)` |
| Kit Fee | $5.09 net | $0.90 royalty |
| Smart Scale | ~$54 margin | — ($129 retail) |

---

## Auth / RLS Rules

- Public: homepage, watch, chef profile, free video, /shop browse, popups
- Viewer: subscribe, tip, unlock, book, tickets, merch cart, kits, follow, weigh-in (opt-in)
- Chef (`is_approved=true`): studio, go live, upload, import partner listings, popups, payouts
- Admin: approve chefs, approve partner listings, review weigh-ins, platform analytics

Key RLS:
- `chefs`: public read `is_approved=true` only
- `partner_listings`: public read `status='active'` only
- `weigh_ins`: viewer sees own only
- Studio routes: verify `role='chef' AND is_approved=true` server-side every request

---

## Stripe Transfers

```typescript
merch:   Math.round(price_cents * 0.85)   // 85% to chef
tips:    Math.round(amount_cents * 0.88)
booking: Math.round(total_cents * 0.82)
popup:   Math.round(ticket_cents * 0.93)
```

---

## Partner Listing SSRF Allowlist

```
amazon.com · shopify.com · myshopify.com · etsy.com · williams-sonoma.com
madeincookware.com · hedleyandbennett.com · allclad.com · staub-online.com
wusthof.com · global-knife.com · brightlandolive.com · diasporaco.com
burlapandbarrel.com · instantpot.com
```
Reject anything not on this list with 400. Block: `10.x`, `172.16-31.x`, `192.168.x`, `127.0.0.1`, `169.254.x`

---

## Environment Variables

```
NEXT_PUBLIC_SUPABASE_URL · NEXT_PUBLIC_SUPABASE_ANON_KEY · SUPABASE_SERVICE_ROLE_KEY
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY · STRIPE_SECRET_KEY · STRIPE_WEBHOOK_SECRET
MUX_TOKEN_ID · MUX_TOKEN_SECRET · MUX_WEBHOOK_SIGNING_SECRET · NEXT_PUBLIC_MUX_ENV_KEY
CHECKR_API_KEY · NOONLIGHT_API_KEY · RESEND_API_KEY
RESTREAM_CLIENT_ID · RESTREAM_CLIENT_SECRET
LIVENESS_API_KEY · LIVENESS_WEBHOOK_SECRET
NEXT_PUBLIC_APP_URL=https://chefhub.com
```

---

## What's Built

Phase 1 foundation · Phase 2 Chef Studio (all pages) · Phase 3+4 video/Stripe · Phase 5 monetization · Phase 6 bookings/popups/recipes · Phase 7 viewer pages + merch store + test suite · Quest World (full) · Admin controls panel · Chef recruitment pipeline (apply → score → call → background check → approve) · Live streaming polish (indicators, watch page, broadcast chat, mini player) · Pre-launch hardening (security, rate limiting, error boundaries, env validation) · Notifications system (bell, fan-out, Realtime) · Security & CI/CD sprint (Next.js 16 upgrade, Snyk pipeline, Dependabot, Supabase strict typing, types/database.ts audit)

**DB schema is finalized and migrated** — see git history for full schema. Do not re-run migrations.

---

## Current Sprint

See `NEXT_SESSION.md` for task list and build order.  
Visual references: `C:\Users\wight\Desktop\mcp\chefhub\files\research\`

---

*Last updated: May 2026*
