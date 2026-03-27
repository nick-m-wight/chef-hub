# ChefHub

> **"The fire that changes everything."**  
> Watch. Cook. Live.

ChefHub is an AI-powered culinary marketplace and streaming platform connecting food lovers with professional chefs through live streaming, video on demand, in-home bookings, popup experiences, ingredient delivery, and meal delivery.

**Mission:** ChefHub exists to put real chefs in real lives — because we believe the simple act of learning to cook can change your health, your confidence, your family, and your future. Food is not the problem. The right chef changes everything.

**Launch market:** Twin Cities, MN (Minneapolis-St. Paul)  
**Stage:** Build / Beta — pre-launch  
**Founder:** Solo technical founder, self-funded

---

## Tech Stack

| Layer | Tool |
|---|---|
| Framework | Next.js 14 (App Router) |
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
- Admin CRM (chef list + edit form, viewers, listings)
- Tip button on watch page

### ✅ Phase 6 — Bookings & Events
- In-home booking flow
- Popups, cook-along kits, recipe page
- Studio booking management
- Dev bypass system (DEV_BYPASS_AUTH + DEV_ROLE)

### ✅ Phase 7 — Viewer & Merch
- Viewer pages (dashboard, etc.)
- Transformation tracker
- Merch store (multi-chef cart)
- Vitest unit + Playwright E2E test suite

### ✅ Quest World (`/quest`)
- Fullscreen 3-column RPG layout: Guild Hall / World Map / Quest Log
- Character equipment rack (`/quest/character`) with Terraria-style flanking slots
- 2D chibi character creator with seasonal quest items
- 20 XP-unlockable cooking items (common → legendary) seeded in DB
- Real cooking skill quests (dice onion, sear protein, build pan sauce, etc.)
- Chef-tagged quests → `chef_engagement_events` → `chef_visibility_scores`
- Guild Hall: followed + subscribed chefs sorted by viewer engagement + trending bar
- Quest opt-in gate, dev panel, quest nav link
- Admin business controls panel
- `GameNav` shared site nav with active state per page

### 🔲 Phase 8 — Merch Store (Current Sprint)
See `NEXT_SESSION.md` for task breakdown.

---

## What's Next (Current Sprint)

Tracked in `NEXT_SESSION.md`. Build order:

1. **Task 1** — Run partner listing DB migrations in Supabase SQL editor
2. **Task 2** — `/shop` public merch store (full implementation)
3. **Task 3** — Studio merch import modal + API routes
4. **Task 4** — Admin control panel `/admin/controls` (UI only, no DB yet)
5. **Task 5** — Fix About page earnings grid percentages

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
| partner_listings | 🔲 Migration pending |
| partner_clicks | 🔲 Migration pending |
| scale_registrations | 🔲 Phase 9 |
| weigh_ins | 🔲 Phase 9 |
| transformation_tallies | 🔲 Phase 9 |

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

---

## AI Development Cost Tracking

Claude Code (claude.ai) is the primary AI coding assistant for this project.  
Source: `claude_api_cost_2026_03_01_to_2026_03_24.csv` — exported from console.anthropic.com.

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

### Totals

| | |
|---|---|
| **Total AI dev cost (Mar 1–24, 2026)** | **$104.65** |
| **Total commits** | **51** |
| **Avg cost per commit** | **~$2.05** |
| **Most expensive day** | **Mar 22 — $28.99** (Quest World, 18 commits) |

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

*Last updated: March 24, 2026*
