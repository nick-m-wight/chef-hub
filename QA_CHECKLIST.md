# ChefHub — MVP QA Checklist
> Run this checklist before closed beta and before any public launch.
> Use a real account (not dev seed users) for all payment and notification tests.
> Quest mode is disabled for MVP — do not test quest flows.

---

## How to Use
- [ ] = not tested
- [x] = passed
- [!] = failed — log issue in Known Issues section at the bottom

Run as three separate user roles: **Viewer**, **Chef**, **Admin**

---

## 1. Auth

### Viewer
- [x] Sign up with email — receives confirmation email
- [!] Confirm email — redirected to `/onboarding` — needs Supabase Site URL set to production domain in Auth → URL Configuration
- [x] Complete onboarding (cuisine picker with country flags → auto-follows up to 3 chefs → lands on `/dashboard`)
- [x] Sign in with existing account — lands on `/dashboard`
- [x] Sign out — redirected to homepage
- [x] Forgot password — full flow works (email → reset link → new password → sign-in success message)

### Chef
- [x] Apply via `/apply` — application submitted, row confirmed in DB
- [!] Application triggers Checkr background check (verify in Checkr dashboard)
- [!] Admin approves chef — chef receives approval email with login link
- [x] Chef signs in — lands on Studio, not viewer dashboard
- [ ] Chef cannot access `/admin/*` routes (should get 403 or redirect)

### Admin
- [x] Admin signs in — can access `/admin/dashboard`
- [x] Non-admin cannot access `/admin/*` routes

---

## 2. Viewer Dashboard & Discovery

- [ ] Homepage loads — featured chefs, live now section visible
- [ ] Filter by cuisine — results update correctly
- [ ] Live Now filter — shows only currently streaming chefs
- [ ] Chef profile page loads — bio, videos, booking CTA visible
- [ ] Follow a chef — follow count updates, chef appears in Following tab
- [ ] Unfollow a chef — removed from Following tab

---

## 3. Live Streaming (Chef)

- [ ] Chef navigates to Studio → Go Live
- [ ] Stream key and RTMP URL displayed correctly
- [ ] Chef sets title, category, thumbnail and goes live
- [ ] Live indicator appears on chef profile and homepage
- [ ] Viewer can navigate to watch page and see stream
- [ ] Chat messages send and appear in real time
- [ ] Viewer count updates while streaming
- [ ] Chef ends stream — live indicator clears within 60 seconds
- [ ] VOD appears in chef's video list after stream ends (Mux asset created)

---

## 4. Video on Demand

- [x] Chef uploads a pre-recorded video in Studio
- [ ] Video processes and appears in chef's channel
- [ ] Free video — viewer can watch without subscription
- [ ] Locked video — viewer sees paywall, can unlock
- [ ] Unlocked video — viewer can watch after payment

---

## 5. Subscriptions & Payments (REAL Stripe test mode)

> Use Stripe test card `4242 4242 4242 4242`, exp any future date, CVC any 3 digits

### Platform Subscription
- [ ] Viewer subscribes to ChefHub Monthly ($9 or $13) — Stripe checkout completes
- [ ] Subscriber badge appears on viewer profile
- [ ] Cancel subscription — access continues until period end

### Channel Subscription
- [ ] Viewer subscribes to a chef channel — payment processes
- [ ] Chef receives 70% transfer in Stripe Connect dashboard
- [ ] Subscriber-only content unlocks for viewer

### Tips
- [ ] Viewer sends tip during live stream — payment processes
- [ ] Chef receives 88% transfer
- [ ] Tip appears in chat

### Booking Payment
- [ ] Viewer requests in-home chef booking — payment processes
- [ ] Chef receives 82% transfer after booking confirmed
- [ ] Booking appears in both viewer and chef dashboards

---

## 6. Bookings

- [ ] Viewer submits booking request (date, time, guests, notes)
- [ ] Chef sees request in Studio → Bookings
- [ ] Chef accepts booking — viewer notified
- [ ] Chef declines booking — viewer notified
- [ ] Booking status updates correctly throughout

---

## 7. Popup Events

- [ ] Chef creates a popup event with ticket price
- [ ] Event appears on public popups page
- [ ] Viewer purchases ticket — payment processes
- [ ] Chef receives 93% transfer
- [ ] Ticket confirmation shown to viewer

---

## 8. Recipes (Provisions)

- [ ] Chef creates a recipe in Studio
- [ ] Recipe appears on chef's public profile
- [ ] Free recipe visible to all
- [ ] Subscriber-only recipe gated for non-subscribers

---

## 9. Merch Store

- [ ] Chef adds a merch item in Studio
- [ ] Item appears in public shop
- [ ] Viewer adds to cart and completes purchase
- [ ] Chef receives 85% transfer — verify `Math.round(price_cents * 0.85)` is correct
- [ ] Partner listing import works (test with an allowed domain from SSRF allowlist)
- [ ] Partner listing with disallowed domain is rejected with 400

---

## 10. Notifications

- [ ] New follower — chef receives notification
- [ ] New subscriber — chef receives notification
- [ ] New booking request — chef receives notification
- [ ] Booking accepted — viewer receives notification
- [ ] Bell icon shows unread count
- [ ] Mark all read — count clears
- [ ] Supabase Realtime is enabled for `notifications` table (check Supabase dashboard → Publications)

---

## 11. Feedback

- [ ] `/feedback` page loads for logged-out user (anonymous submission works)
- [ ] `/feedback` page loads for viewer and chef
- [ ] Feedback submits successfully — confirmation shown
- [ ] Admin can view feedback at `/admin/feedback`
- [ ] Admin can change status: open → reviewed → resolved

---

## 12. Admin Panel

- [x] `/admin/chefs` — pending applications visible, approve/decline works
- [x] `/admin/chefs` — add chef via admin, invite email sent, delete with cascade ✅
- [x] `/admin/viewers` — add viewer via admin, invite email sent, delete with cascade ✅
- [x] `/admin/dashboard` — stat cards clickable, counts update after add/remove ✅
- [ ] `/admin/feedback` — feedback list loads, status management works
- [ ] Business Control Panel projections tab loads

---

## 13. Chef Recruitment Pipeline

- [ ] Application form at `/apply` submits correctly
- [ ] Checkr background check triggers on submission
- [ ] AI scoring runs (verify in recruitment dashboard or logs)
- [ ] Bland.ai qualification call triggers (verify in Bland.ai dashboard)
- [ ] Approved chef receives exactly ONE welcome email (double-email bug was fixed)

---

## 14. Security Spot Checks

- [ ] Viewer cannot access `/chef/studio/*` routes
- [ ] Chef cannot access `/admin/*` routes
- [ ] Unauthenticated user cannot POST to `/api/feedback` with invalid data (Zod rejects)
- [ ] Stripe webhook rejects requests without valid signature
- [ ] Mux webhook rejects requests without valid signature
- [ ] Partner listing URL from blocked domain (e.g. `http://192.168.1.1`) returns 400
- [ ] XP/quest API routes return 503 (quest mode disabled)

---

## 15. Static & Legal Pages

- [ ] `/terms` page exists and loads
- [ ] `/privacy` page exists and loads
- [ ] Footer links to both pages
- [ ] Footer "Send Feedback" link works

---

## 16. Infrastructure

- [ ] `npm run build` passes with zero errors
- [ ] No TypeScript errors (`tsc --noEmit`)
- [ ] Vercel preview deployment builds successfully
- [ ] `NEXT_PUBLIC_QUEST_ENABLED=false` is set in Vercel env
- [ ] Stripe price IDs are set in Vercel env
- [ ] All environment variables in CLAUDE.md are set in Vercel

---

## Known Issues (log failures here)

| # | Area | Description | Status |
|---|------|-------------|--------|
| 1 | Auth email | Confirmation email link redirected to localhost instead of production URL | config — set Site URL in Supabase → Auth → URL Configuration |
| 2 | Sign-up | No confirm password field | fixed in code |
| 3 | Sign-in | No forgot password link | fixed in code — /forgot-password and /reset-password pages added |
| 4 | Sign-up | Chef role radio in sign-up bypassed recruitment pipeline | fixed — removed chef option, redirects to /apply |
| 5 | Studio | Chef created via sign-up (not /apply) had no studio access | fixed by #4 — chefs must go through /apply to get is_approved=true |
| 6 | Apply | No obvious link to /apply for chef applicants | fixed — footer "Become a Chef" now links to /apply |
| 7 | Apply | No admin email received after application | config — verify ADMIN_EMAIL and RESEND_FROM are set in Vercel env |
|8|viewer sign-in|no onboarding prompt on direct sign-in (sign-up email flow worked, direct sign-in skipped onboarding check)|fixed — sign-in form now checks onboarding_complete and redirects to /onboarding|
|8b|viewer sign-up|no confirmation email received|config — set Site URL in Supabase → Auth → URL Configuration (same as issue 1)|
|9|chef apply|checkr error due to no auth|known|
|10|chef apply|admin notification email goes to ADMIN_EMAIL env var (defaults to admin@chefhub.com)|config — set ADMIN_EMAIL in Vercel env|
|11|chef admin|new approved chef did not show up in chefs list|fixed — approve route now calls revalidatePath("/admin/chefs"); stale router cache was the cause|
|12|chef approve|generateLink failure was silent — chef got broken "Get Started" link with no password and no way to log in|fixed — approve route now returns 500 if generateLink fails instead of sending broken link|
---

---

## 17. Admin CRM

- [x] Admin can add viewer — invite email sent with 24h sign-in link
- [x] Admin can add chef — invite email sent, account marked pending approval
- [x] Admin can delete viewer — cascade delete, deletion email sent to user
- [x] Admin can delete chef — cascade delete across all FK chains, deletion email sent
- [x] Email failure surfaced as warning (not silent) when invite email fails to send
- [x] Viewer signs in via email link — lands on onboarding, completes flow

---

*Last updated: April 2026 — QA in progress, sections 1 + admin CRM + food log + chef studio tested*
