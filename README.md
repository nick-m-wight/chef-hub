# ChefHub

> **"Build the brand behind the apron."**  
> Where culinary talent becomes a business. The chef's business, simplified.

ChefHub is an AI-powered culinary marketplace and streaming platform connecting food lovers with professional chefs through live streaming, video on demand, in-home bookings, popup experiences, ingredient delivery, and meal delivery.

**Mission:** ChefHub exists to put real chefs in real lives — giving chefs the tools to build a real career (videos, classes, bookings, merch, live streaming) while connecting food lovers with the chefs who'll change the way they cook. Food is not the problem. The right chef changes yours.

**Launch market:** Twin Cities, MN (Minneapolis-St. Paul)  
**Stage:** Build / Beta — pre-launch  
**Founder:** Solo technical founder, self-funded

---

## Tech Stack

| Layer | Tool |
|---|---|
| Framework | Next.js 16 (App Router) |
| Database + Auth | Supabase (Postgres + RLS + Realtime) |
| Payments | Stripe Connect (marketplace model) |
| Video | Mux (live streams + VOD) |
| Deployment | Vercel |
| Styling | Tailwind CSS |
| Email | Resend |
| Background checks | Checkr API |
| Safety | Noonlight API |
| Delivery referrals | DoorDash / Instacart APIs |
| Liveness detection | Veriff / OLOID |

---

## Project Structure

```
chef-hub/
├── app/
│   ├── (public)/
│   │   ├── page.tsx              ✅ Homepage
│   │   ├── watch/page.tsx        ✅ Browse/discover
│   │   ├── watch/loading.tsx     ✅
│   │   ├── watch/[id]/page.tsx   ✅ Single video watch
│   │   ├── chef/[slug]/page.tsx  ✅ Chef profile
│   │   └── shop/page.tsx         🔲 Merch store (viewer-facing, no admin UI)
│   ├── (auth)/
│   │   ├── sign-in/page.tsx      ✅
│   │   └── sign-up/page.tsx      ✅
│   ├── (viewer)/
│   │   ├── dashboard/page.tsx    ✅ (basic)
│   │   ├── library/page.tsx      🔲
│   │   └── bookings/page.tsx     🔲
│   ├── (chef)/
│   │   ├── studio/page.tsx       ✅
│   │   ├── studio/upload/        ✅
│   │   ├── studio/schedule/      ✅
│   │   ├── studio/go-live/       ✅
│   │   ├── studio/merch/         ✅ (needs partner listing section)
│   │   ├── studio/classes/       ✅
│   │   ├── studio/recipes/       ✅
│   │   ├── studio/insights/      ✅
│   │   ├── earnings/page.tsx     🔲
│   │   └── popups/page.tsx       🔲
│   ├── (admin)/
│   │   └── dashboard/page.tsx    🔲
│   └── api/
│       ├── quest/complete        ✅
│       ├── quest/daily           ✅
│       ├── quest/progress        ✅
│       ├── quest/equipment       ✅
│       ├── quest/inventory       ✅
│       ├── quest/items           ✅
│       ├── quest/unlock-check    ✅
│       ├── shop/route.ts         🔲
│       ├── shop/click/[id]       🔲
│       ├── shop/brands           🔲
│       ├── studio/import-listing/url  🔲
│       ├── studio/import-listing/csv  🔲
│       ├── webhooks/stripe       🔲
│       └── webhooks/mux          🔲
├── components/
│   ├── ui/           ✅ button, badge, card, input, avatar, carousel, live-indicator
│   ├── chef/         ✅ chef-card, video-card
│   ├── browse/       ✅ filter-bar
│   ├── layout/       ✅ header, footer, user-menu
│   ├── auth/         ✅ sign-in-form, sign-up-form
│   ├── studio/       ✅ sidebar, content-library, upload flows, go-live, import-listing (🔲 TODO)
│   ├── shop/         🔲 product-card, shop-filter-bar, cart-drawer, click-tracker
│   └── stream/       🔲 mux-player, live-chat
├── lib/
│   ├── supabase/     ✅ client, server, middleware
│   ├── stripe/       ✅ client, products
│   ├── mux/          ✅ client
│   └── utils.ts      ✅
├── types/
│   └── database.ts   ✅
├── CLAUDE.md         ✅ Primary instruction set for Claude Code
├── NEXT_SESSION.md   ✅ Current session task list
└── README.md         ← you are here
```

---

## What's Built

### ✅ Phase 1 — Foundation
- Next.js 14 App Router scaffold
- Supabase auth (sign in / sign up)
- Core UI component library
- Design system (colors, typography, craft tiers)
- Homepage, watch page, chef profile page

### ✅ Phase 2 — Chef Studio
- Full studio layout with sidebar nav
- Content library with tab filters and card grid
- Upload flows: Recipe, Class, Merch (3-tab form)
- Go Live page with stream key management and live control room
- Schedule, Insights, and all studio sub-pages

### ✅ Phase 3 + 4 — Video, Access Gating, Stripe
- Mux VOD player
- Craft tier access gating
- Stripe monetization wiring (subscriptions, tips, unlocks)
- About page, nav links, homepage brand refresh

### ✅ Phase 5 — Monetization
- Stripe Connect chef onboarding
- Chef profiles
- Tip button on watch page

### ✅ Phase 6 — Bookings & Events
- In-home booking flow
- Popups, cook-along kits, recipe page
- Studio booking management

### ✅ Phase 7 — Viewer & Merch
- Viewer pages (dashboard, etc.)
- Transformation tracker + food logging + weigh-ins
- Merch store (multi-chef cart)
- Partner listings (studio import + admin review)
- Vitest unit + Playwright E2E test suite

### ✅ Quest World (`/quest`) — feature-flagged off for MVP
- Fullscreen 3-column RPG layout: Guild Hall / World Map / Quest Log
- Character equipment rack, 2D chibi character creator, 20 XP-unlockable items
- Real cooking skill quests wired to `chef_engagement_events` → `chef_visibility_scores`
- Disabled via `NEXT_PUBLIC_QUEST_ENABLED=false` — code stays in repo for post-MVP

### ✅ Admin & Recruitment
- Chef recruitment pipeline: apply → AI score → Bland.ai call → Checkr background check → approve
- Admin dashboard with stat cards linking to detail pages
- Admin CRM: add/remove viewers and chefs, invite emails (24h recovery links), cascade delete, deletion emails
- Admin feedback inbox, listings review queue, business controls panel

### ✅ Live Streaming Polish
- Live indicators (homepage, chef profile, watch page)
- Broadcast chat, mini player, viewer count
- Mux webhook → VOD creation → notifications fan-out

### ✅ Pre-launch Hardening
- Security audit (SSRF allowlist, rate limiting, Zod on all routes, no `any` types)
- Error boundaries, env validation
- Auth redesign: two-panel sign-up, confirm password, forgot/reset password flow
- Notifications system (bell, fan-out, Supabase Realtime)
- Feedback system (`/feedback`, `/admin/feedback`)
- Terms + Privacy pages, footer links
- Footer pages: `/how-it-works`, `/safety`, `/chef-resources`, `/pricing`, `/contact`
- Quest mode feature-flagged off

### ✅ Security & CI/CD (May 2026)
- Upgraded Next.js 14 → 16 (async `searchParams`/`params`, dropped ESLint from build)
- Snyk CI pipeline (`.github/workflows/snyk.yml`) — Open Source CVE scan + Code SAST on every push/PR
- Dependabot weekly npm updates (`.github/dependabot.yml`) — major version ignores for react, react-dom, stripe, eslint
- npm security overrides: picomatch ^4, uuid ^10
- Supabase strict typing fixes across all API routes — removed `Record<string, unknown>` casts, removed `updated_at` from all `.update()` payloads (DB-managed trigger)
- `types/database.ts` audited and updated: added missing columns for `chefs`, `user_health_profiles`, `weigh_ins`, `chef_applications`, `popups`
- `.snyk` policy file: excludes SSRF allowlist route from Snyk Code false-positive

### ✅ Onboarding & UX
- Onboarding: country flag grid (flag-icons, 16 popular cuisines) + searchable dropdown
- Food log: hover image cards (Wikipedia proxy), detail links to recipe or USDA FDC page
- Admin invite flow: viewer/chef accounts created by admin receive correct invite emails

### ✅ Content Studio Polish (April 2026)
- Recipe AI parsing — Claude Haiku parses pasted text into structured recipe JSON
- Recipe public page redesign — hero with thumbnail, meta strip, ingredient table, linked video card
- Chef preview bar — slim "Previewing as viewer" bar on recipe + watch pages with one-click edit link
- Thumbnail upload — reusable `ThumbnailUpload` component for videos, recipes, classes, and avatars
- Video edit page — `/studio/videos/[id]/edit` with full field editing and inline saved state
- View count tracking — `POST /api/videos/[id]/view` fires on player mount; count surfaces in Insights
- Studio UX — contextual "+ New [type]" button in sticky tab bar replaces standalone Upload nav
- Classes — clickable list rows link to edit page; ExternalLink icon for published viewer preview
- Classes — cover image upload on create; edit page at `/studio/classes/[id]/edit`
- Provisions — cards fully clickable to edit via overlay Link; inline viewer preview on published recipes
- Merch — cards link to edit; product type is a select dropdown (no emoji grid); free-text tag input; price near end of form; product name + type side-by-side
- Popups — cards link to edit page (`/studio/popups/[id]/edit`); no duplicate create button
- Chef profile page — two tabs (Profile | Account); searchable alphabetical cuisine picker; stream schedule field in Profile tab; Account tab holds email, password, Stripe, stream key
- Public chef profile — avatar enlarged (144px), wider container, stream schedule displayed near location
- Sidebar — Schedule nav item removed; single Profile entry point via bottom chef info block

---

## What's Next (Pre-launch)

Tracked in `NEXT_SESSION.md`. Remaining before MVP:

1. **Stripe price IDs** — create products in Stripe dashboard, set env vars in Vercel
2. **QA pass** — resume at Section 2 (Viewer Dashboard & Discovery); sections 1 + admin + food log + chef studio already passing

---

## Database Tables

| Table | Status |
|---|---|
| profiles | ✅ |
| chefs | ✅ |
| videos | ✅ |
| recipes | ✅ |
| classes | ✅ |
| class_tickets | ✅ |
| merch | ✅ |
| platform_subscriptions | ✅ |
| channel_subscriptions | ✅ |
| content_unlocks | ✅ |
| tips | ✅ |
| bookings | ✅ |
| popups | ✅ |
| popup_tickets | ✅ |
| kit_orders | ✅ |
| follows | ✅ |
| reviews | ✅ |
| items | ✅ (Quest) |
| player_inventory | ✅ (Quest) |
| player_equipment | ✅ (Quest) |
| chef_engagement_events | ✅ (Quest) |
| chef_visibility_scores | ✅ (Quest) |
| quest_progress | ✅ (Quest) |
| xp_ledger | ✅ (Quest) |
| daily_quests | ✅ (Quest) |
| partner_listings | ✅ |
| partner_clicks | ✅ |
| orders | ✅ |
| order_items | ✅ |
| notifications | ✅ |
| weigh_ins | ✅ |
| user_health_profiles | ✅ |
| food_logs | ✅ |
| transform_challenges | ✅ |
| transform_profiles | ✅ |
| character_profiles | ✅ (Quest) |
| character_item_inventory | ✅ (Quest) |
| scale_registrations | 🔲 Post-MVP |

---

## Revenue Rates

| Stream | ChefHub Cut | Chef Gets |
|---|---|---|
| ChefHub Premium | 100% of $9–$13/mo | — |
| Chef Channel Sub | 30% | 70% |
| Live Tips | 12% | 88% |
| In-home Booking | 15–20% | 80–85% |
| Popup Ticket | 6–8% | 92–94% |
| Physical Merch (Printful POD) | 15% | 85% |
| Chef External Merch | 15% (click-through) | 85% |
| Cook-Along Kit Fee | $5.09 net | $0.90 royalty |
| Meal Delivery Referral | 18–22% of order | — |
| Ingredient Delivery Referral | 8–10% of order | — |
| Smart Scale | ~$54/unit gross margin | — |

---

## Environment Variables

```bash
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=

NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=
STRIPE_SECRET_KEY=
STRIPE_WEBHOOK_SECRET=

MUX_TOKEN_ID=
MUX_TOKEN_SECRET=
MUX_WEBHOOK_SIGNING_SECRET=
NEXT_PUBLIC_MUX_ENV_KEY=

CHECKR_API_KEY=
NOONLIGHT_API_KEY=
RESEND_API_KEY=

RESTREAM_CLIENT_ID=
RESTREAM_CLIENT_SECRET=

LIVENESS_API_KEY=
LIVENESS_WEBHOOK_SECRET=

NEXT_PUBLIC_APP_URL=https://chefhub.com
```

---

## Getting Started

```bash
# Install dependencies
npm install

# Copy env file and fill in values
cp .env.example .env.local

# Run dev server
npm run dev
```

---

## Security Principles

- RLS enabled on every Supabase table — never rely on app-layer checks alone
- `SUPABASE_SERVICE_ROLE_KEY` server-side only, never exposed to client
- XP amounts always validated server-side — never trust client
- Stripe/Mux webhooks: signature verified before processing
- SSRF protection on all partner listing imports (domain allowlist + private IP block)
- OWASP Top 10 compliance required on every route — see `CLAUDE.md` for full spec
- Weigh-in body data encrypted at rest
- MFA required for chefs before first payout

## CI/CD

| Tool | What it does |
|---|---|
| **Snyk Open Source** | Scans `package.json` for CVEs on every push/PR — blocks at `high` severity |
| **Snyk Code** | SAST taint analysis — runs on every push/PR (exit 2 = upload error, non-blocking) |
| **Dependabot** | Weekly npm minor/patch PRs; major versions ignored for react, react-dom, stripe, eslint |

### Setup required (once per repo)
1. Add `SNYK_TOKEN` to GitHub → Settings → Secrets → **Actions**
2. Add `SNYK_TOKEN` to GitHub → Settings → Secrets → **Dependabot** (separate store)
3. Dependabot PRs will trigger Snyk automatically once both secrets are set

---

## AI Development Cost Tracking

Claude Code (claude.ai) is the primary AI coding assistant for this project.  
Sources: `docs/claude_code_team_2026_04_01_to_2026_05_01.csv` · `claude_api_cost_2026_03_01_to_2026_03_24.csv` — exported from console.anthropic.com.

> Costs reflect Claude Code API usage (Sonnet 4.5/4.6 + Haiku 4.5).  
> Note: costs on a given day may not map 1:1 to commits — large CLAUDE.md context is cached and billed across sessions.

### Cost by Day + Git Commits

| Date | Daily Cost | Commits | Work Done |
|---|---|---|---|
| 2026-03-06 | **$8.18** | `31933244` `6565d2e8` | Phase 1 foundation + initial auth work |
| 2026-03-17 | **$13.65** | `a97848c0` `5b22330e` `de309170` `5c1b16f4` | Phase 2 Chef Studio · Phase 3+4 video/Stripe · About page |
| 2026-03-18 | **$14.66** | `1a3ae044` `bc53f646` | Chef profiles · Studio UX improvements · video upload · bookings scaffold |
| 2026-03-19 | **$26.10** | `03194459` → `d73de819` *(23 commits)* | Phase 5 monetization · admin CRM · Phase 6 bookings/popups/recipes · dev bypass system |
| 2026-03-20 | **$13.07** | `116d7877` `278e7dce` | Viewer pages · Transform tracker · merch store · test suite (Vitest + Playwright) |
| 2026-03-22 | **$28.99** | `714af1a3` → `677d6f2a` *(18 commits)* | Quest World · chibi character creator · Terraria character screen · guild hall · admin controls |
| 2026-03-27 | **~$19.44** *(est.)* | — | Token data only — no cost CSV for this date |
| 2026-03-30 | **~$17.22** *(est.)* | — | Token data only — no cost CSV for this date |
| 2026-03-31 | **~$4.09** *(est.)* | — | Token data only — no cost CSV for this date |
| 2026-04-01 → 04-30 | **$100.19** *(actual)* | — | From CSV: $85.50 nick.m.wight@gmail.com (Claude Code) · $14.69 chat-key API · 18,959 lines total · content studio polish, security & CI/CD sprint, Next.js 16 upgrade |

### Totals

| | |
|---|---|
| **Total AI dev cost (Mar 1–24, 2026)** | **$104.65** *(from cost CSV)* |
| **Estimated cost (Mar 27–31, 2026)** | **~$40.75** *(from token data)* |
| **April 2026 actual (from CSV)** | **$100.19** |
| **Estimated total to date** | **~$245.59** |
| **Total commits (through Mar 22)** | **51** |
| **Avg cost per commit** | **~$2.05** |
| **Most expensive day** | **Mar 22 — $28.99** (Quest World, 18 commits) |

> ⚠️ Rows marked *(est.)* are estimated from token counts using Sonnet 4.6 pricing ($3.00/MTok input, $0.30/MTok cache read, $15.00/MTok output) and Haiku 4.5 pricing.

### Model breakdown (from CSV)

| Model | Role |
|---|---|
| Claude Sonnet 4.5 | Used Mar 6 (early build) |
| Claude Sonnet 4.6 | Primary model Mar 17–22 |
| Claude Haiku 4.5 | Secondary / fast tasks throughout |

### To update this table going forward

```bash
# Get git log with dates
git log --oneline --pretty=format:"%ad | %h | %s" --date=short

# Then export new CSV from console.anthropic.com → Usage → Export
# Match by date and add new rows above
```

---

*Last updated: May 1, 2026*
