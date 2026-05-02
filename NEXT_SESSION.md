# ChefHub — Next Session Instructions
## Build this next — reads alongside CLAUDE.md

---

## What's Complete (do not rebuild)

- Phase 1–7, Quest World, Admin controls panel ✅
- Merch store + partner listings + studio import ✅
- Chef recruitment pipeline (apply → score → call → background check → approve) ✅
- Live streaming polish (indicators, watch page actions, broadcast chat, mini player) ✅
- Live streaming full end-to-end (Mux stream reuse, stream key stability, post-stream recording via Mux API polling bypass, duplicate asset prevention, delete protection for live stream object) ✅
- Pre-launch hardening (security audit, rate limiting, error boundaries, env validation) ✅
- Notifications system (bell, fan-out, Realtime, triggered by Mux webhook) ✅
- Double email fix on chef approval ✅
- Viewer onboarding (cuisine picker → auto-follow → /dashboard) ✅
- Feedback system (/feedback, /api/feedback, /admin/feedback, footer link) ✅
- Quest mode feature-flagged off (NEXT_PUBLIC_QUEST_ENABLED=false) ✅
- Terms + Privacy pages (/terms, /privacy) ✅
- Supabase max-rows raised to 10k, JS sort workarounds removed ✅
- Auth signup redesign (two-panel viewer/chef, confirm password, forgot password flow) ✅
- Auth callback fix: handles both PKCE code and token_hash OTP flows; type=recovery always lands on /reset-password ✅
- Admin CRM: add/remove viewers and chefs, invite emails, cascade delete, account deletion emails ✅
- Admin dashboard stat cards clickable (link to chefs/viewers/listings pages) ✅
- Onboarding redesign: country flags (flag-icons), popular 16-cuisine grid, searchable dropdown ✅
- Food log hover image card (Wikipedia proxy, CSP fix, detail links to recipe or FDC) ✅
- Footer pages: `/how-it-works`, `/safety`, `/chef-resources`, `/pricing`, `/contact` ✅
- Recipe public page redesign (hero with image, meta strip, ingredient table, linked video card) ✅
- Chef preview bar on recipe + watch pages (isOwner server check → "Previewing as viewer" + edit link) ✅
- Recipe AI parsing (`/api/studio/parse-recipe` with Claude Haiku, Zod coercion, `is_recipe` guard) ✅
- Thumbnail upload system (`thumbnails` bucket, magic byte validation, `/api/studio/upload-thumbnail`) ✅
- Video edit page (`/studio/videos/[id]/edit`, `EditVideo` component, `updateVideo` server action) ✅
- Video view tracking (`POST /api/videos/[id]/view`, fires on player mount via `useEffect`) ✅
- Studio upload UX: removed standalone Upload nav/button; contextual "+ New [type]" button in sticky tab bar ✅
- Admin cascade delete fixed for `user_health_profiles` and `food_logs` FK constraints ✅
- Classes edit: clickable rows → `/studio/classes/[id]/edit`; cover image upload; ExternalLink viewer preview ✅
- Provisions: cards clickable to edit; inline viewer preview icon on published recipes ✅
- Merch: cards clickable to edit; select dropdown product type; free-text tags; price near end; name+type side-by-side ✅
- Popups: cards clickable → `/studio/popups/[id]/edit`; EditPopup component + updatePopup action ✅
- Chef profile (`/studio/profile`): page-header avatar + horizontal tabs (Profile | Account) ✅
- Stream schedule: field in Profile form, stored on `chefs.stream_schedule`, shown on public chef profile ✅
- Social handles: Instagram, TikTok, YouTube editable on Profile tab; displayed on public /chef About tab ✅
- Public chef profile: avatar 144px (2xl), max-w-6xl container ✅
- Sidebar: Schedule nav removed; Account section removed (profile via bottom chef block only) ✅
- Chef login redirects to `/studio/profile` (not library) for better first-login onboarding flow ✅
- Stripe Connect banner removed from library; lives on Account tab in profile ✅
- Library stats removed; all stats consolidated to Insights (Audience / Content / Revenue / Performance) ✅
- Provisions stats removed; provisions cards now library-style (aspect-video thumbnail, status badge, grid) ✅
- Classes page: switched from list rows to library-style grid cards with thumbnail area ✅
- Merch cards: status badge moved into thumbnail header, consistent with library style ✅
- Popups cards: aspect-video header with date + sold progress bar, consistent with library style ✅
- Provisions page: Add Provision button color changed from amber (quest) to signal blue ✅

- Next.js upgraded 14 → 16 (async searchParams, config cleanup, ESLint removed from build) ✅
- Snyk CI/CD pipeline (`.github/workflows/snyk.yml`) — Open Source + Code SAST on push/PR ✅
- Dependabot weekly npm updates (`.github/dependabot.yml`) — major version ignores configured ✅
- npm security overrides: picomatch ^4, uuid ^10 ✅
- Supabase strict typing: removed all `Record<string, unknown>` casts, removed `updated_at` from all `.update()` payloads ✅
- `types/database.ts` audited: added missing columns for chefs, user_health_profiles, weigh_ins, chef_applications, popups ✅
- `.snyk` policy file: suppresses SSRF false positive on import-listing route ✅

**All DB migrations applied. ✅** No pending manual SQL steps.

---

## Remaining Before MVP Launch

### 1 — Quest Mode: feature-flag off for MVP ✅

**Decision:** Quest mode is deferred to post-MVP. Code stays in the repo. DO NOT delete migrations.

**Strategy:** Gate everything behind `NEXT_PUBLIC_QUEST_ENABLED=false` env var.

**What Claude Code must do:**
- Add `NEXT_PUBLIC_QUEST_ENABLED` to `.env.local` (false) and `env.ts` validation
- `app/(quest-world)/quest/quest-world-client.tsx` — return early with null if flag is false
- All routes under `app/api/quest/*` — return `{ error: 'Coming soon' }` with 503 if flag is false
- `app/api/dev/quest` — same 503 gate
- `components/quest/quest-log.tsx` — render null if flag is false
- Remove any quest nav links from viewer dashboard, chef studio sidebar, and public nav
- Remind Nick to add `NEXT_PUBLIC_QUEST_ENABLED=false` to Vercel env manually
- Do NOT delete any quest files, migrations, or DB tables

### 2 — Stripe price IDs (config, not code) — pending Nick
Before any platform subscriptions work in production:
- Create two products in Stripe dashboard: "ChefHub Monthly $9" and "ChefHub Monthly $13"
- Set `STRIPE_PLATFORM_MONTHLY_9_PRICE_ID` and `STRIPE_PLATFORM_MONTHLY_13_PRICE_ID` in Vercel env

### 3 — Terms of Service + Privacy Policy pages ✅

### 4 — Supabase PostgREST max-rows ✅

### 5 — Footer pages ✅

### 6 — MVP QA pass *(in progress)*
Run the full manual QA checklist before any public launch:
`C:\dev\chef-hub\QA_CHECKLIST.md`

**Before resuming QA:**
- Set Supabase Site URL to production domain: Auth → URL Configuration → Site URL
- Set `RESEND_API_KEY`, `RESEND_FROM`, `ADMIN_EMAIL` in Vercel env (email notifications not working without these)

**Tested and passing (April 2026):**
- Chef signup, login, create video, upload video ✅
- Viewer added by admin, sign in via email link, onboarding, food logging ✅
- Admin dashboard, add/remove viewers and chefs, stat cards ✅
- Recipe create, AI parse, publish, thumbnail upload, public view, chef preview bar ✅
- Video edit, thumbnail upload, preview bar on watch page ✅
- View count increments on video watch (useEffect on player mount) ✅

**Resume QA at:** Section 2 — Viewer Dashboard & Discovery

**Flag — Chef auth flow after admin invite:**
When admin creates a chef account, the chef receives a magic link email and is logged in directly — they never set a password. Verify:
- Can the chef log out and log back in with a password? (likely no password exists)
- Is there a "set password" or "forgot password" prompt after first magic-link login?
- Does the sign-in page handle the passwordless-chef case gracefully?
- Fix: after magic-link login, redirect new chefs to a "set your password" step, or ensure the forgot-password flow works as a workaround.

---

## Next Up (polish backlog)

1. **Provisions card aspect ratio** — user prefers portrait (taller than wide). Change `aspect-video` to `aspect-[3/4]` in `app/(chef)/studio/recipes/page.tsx` ProvisionCard thumbnail div. Discuss with Nick first.
2. **Classes card cover image** — cover_url column needs SQL migration run (above); once done, covers will show on grid cards.
3. **Social handles on studio profile** — confirm save works after running the SQL migrations above.
4. **Mobile audit** — studio sidebar drawer + go-live responsive layout done ✅. Remaining: admin tables need `overflow-x-auto` wrapper (chefs-client, viewers-client, listings, recruitment pages).

---

## Upcoming (post-MVP)

1. Quest mode re-enable — flip `NEXT_PUBLIC_QUEST_ENABLED=true`, QA quest flows, announce as Season 1
2. Search — chef/video search (header input currently disabled)
3. Error monitoring — Sentry or similar
4. Mobile audit — admin tables (overflow-x-auto) + viewer pages pass
5. Booking confirmation emails
6. Chef payout dashboard

---

## Known Issues

- **PostgREST DESC ordering bug** — workaround in place (JS sort). Check Supabase Settings → API → `max-rows`.
- **Supabase Realtime on notifications** — must be enabled in Supabase dashboard: Database → Publications → supabase_realtime → add `notifications` table.
- **Dev viewer has no DB row** — `00000000-0000-0000-0000-000000000002` doesn't exist in `profiles`. Follow/unfollow skip DB in dev. Use a real account to test notifications.

---

## Brand

- **Chef's Quest** — BLOCKED (iOS trademark conflict, NextGen Reality Pty. Ltd., 2016)
- **ChefHub** — name is not final; Nick is uncomfortable with similarity to "PornHub"
- **Provision** = confirmed section name for Recipes
- **The Gathering Fire** = confirmed homepage name
- Candidates: Hearthside, The Hearth, The Mise, Gathrd, Kindl, Bráise, Commune Table
- Code stays as **ChefHub** until brand is finalized — do a trademark search before committing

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
- Delete quest files, components, or migrations — they are deferred, not removed
