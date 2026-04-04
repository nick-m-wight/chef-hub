# ChefHub — Next Session Instructions
## Build this next — reads alongside CLAUDE.md

---

## What's Complete (do not rebuild)

- Phase 1–7, Quest World, Admin controls panel ✅
- Merch store + partner listings + studio import ✅
- Chef recruitment pipeline (apply → score → call → background check → approve) ✅
- Live streaming polish (indicators, watch page actions, broadcast chat, mini player) ✅
- Pre-launch hardening (security audit, rate limiting, error boundaries, env validation) ✅
- Notifications system (bell, fan-out, Realtime, triggered by Mux webhook) ✅
- Double email fix on chef approval ✅

---

## Remaining Before MVP Launch

### 1 — Viewer onboarding ✅
- Auth callback redirects new viewers to `/onboarding` (cuisine picker → auto-follow up to 3 matching chefs → `/dashboard`)
- `onboarding_complete` + `preferred_cuisines` columns added to profiles
- Migration: `20260403000001_onboarding_feedback.sql`

### 2 — Stripe price IDs (config, not code)
Before any platform subscriptions work in production:
- Create two products in Stripe dashboard: "ChefHub Monthly $9" and "ChefHub Monthly $13"
- Set `STRIPE_PLATFORM_MONTHLY_9_PRICE_ID` and `STRIPE_PLATFORM_MONTHLY_13_PRICE_ID` in Vercel env

### 3 — Terms of Service + Privacy Policy pages
Legally required before public launch. Simple static pages at `/terms` and `/privacy`.
Add links in the footer.

### 4 — Supabase PostgREST max-rows (investigate)
`.order(ascending: false)` silently drops rows — workaround (JS sort) is in place everywhere.
Root cause: likely `max-rows` project setting in Supabase dashboard (Settings → API).
Check and raise the limit before launch so we can remove the workarounds.

---

### 5 — Feedback system ✅
- `/feedback` public page (all user types, anonymous OK)
- `/api/feedback` POST route (Zod validated)
- `/admin/feedback` admin view with status management (open → reviewed → resolved)
- Footer "Send Feedback" link added
- Admin sidebar "Feedback" nav item added
- Migration: `20260403000001_onboarding_feedback.sql`

## Upcoming (post-MVP)

1. Search — chef/video search (the input in the header is currently disabled)
2. Error monitoring — Sentry or similar
3. Mobile audit — full pass on small screens
4. Booking confirmation emails
5. Chef payout dashboard

---

## Known Issues

- **PostgREST DESC ordering bug** — workaround in place (JS sort). Check Supabase Settings → API → `max-rows`.
- **Supabase Realtime on notifications** — must be enabled in Supabase dashboard: Database → Publications → supabase_realtime → add `notifications` table.
- **Dev viewer has no DB row** — `00000000-0000-0000-0000-000000000002` doesn't exist in `profiles`. Follow/unfollow skip DB in dev. Use a real account to test notifications.

---

## Brand

- **Chef's Quest** — BLOCKED (iOS trademark conflict, NextGen Reality Pty. Ltd., 2016)
- **Provision** = confirmed section name for Recipes
- **The Gathering Fire** = confirmed homepage name
- Code stays as **ChefHub** until brand is finalized

---

## DO NOT

- Trust client for XP amounts
- Use service role key in client-side code
- Use 30% for merch — it's **15%** (`Math.round(price_cents * 0.85)`)
- Expose `instagram_access_token`, `tiktok_access_token`, `youtube_access_token` to client
- Auto-set `is_approved = true` when approving — founder reviews in `/admin/chefs`
- Show admin/recruitment routes in public nav or studio sidebar
- Use `createClient()` in admin routes — always `createAdminClient()` to bypass RLS
- Use `.order(ascending: false)` with Supabase until PostgREST ordering bug is resolved
- Use `inviteUserByEmail` for chef approval — use `createUser` + `generateLink` instead
