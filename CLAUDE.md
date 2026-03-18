# ChefHub — CLAUDE.md

This file is the primary instruction set for Claude Code working on the ChefHub platform.
Read this entire file before writing any code or making any changes.

---

## What ChefHub Is

ChefHub is an AI-powered culinary marketplace and streaming platform. It connects food lovers
with professional chefs through live streaming, in-home bookings, popup experiences, ingredient
delivery, and meal delivery. Think Twitch meets Airbnb for food — but with a mission rooted in
real human health transformation.

**Mission:** ChefHub exists to put real chefs in real lives — because we believe the simple act
of learning to cook can change your health, your confidence, your family, and your future.
Food is not the problem. The right chef changes everything.

**Tagline:** The fire that changes everything.  
**Sub-tagline:** Watch. Cook. Live.

**Three user types:** Viewers, Chefs, Admins.  
**Launch market:** Twin Cities, MN (Minneapolis-St. Paul)  
**Stage:** Build / Beta — pre-launch

---

## Tech Stack

| Layer | Tool | Notes |
|---|---|---|
| Framework | Next.js 14 (App Router) | Use `app/` directory. Server components by default. |
| Database + Auth | Supabase | Postgres + Row Level Security + Realtime |
| Payments | Stripe Connect | Marketplace model — payouts go to chefs |
| Video | Mux | Live streams + VOD storage + playback |
| Deployment | Vercel | Auto-deploy from main branch |
| Styling | Tailwind CSS | Use design tokens below. No inline styles. |
| Email | Resend | Transactional email only |
| Background checks | Checkr API | Chef onboarding gate |
| Safety | Noonlight API | In-home booking safety timer |
| Delivery referrals | DoorDash / Instacart APIs | Cook-along kits + meal delivery |
| Liveness detection | Veriff / OLOID | Smart scale weigh-in verification |

---

## Design System

### Colors (Tailwind config)

```js
colors: {
  bg:      '#09090F',  // page background
  deep:    '#111118',  // section backgrounds
  panel:   '#16161F',  // cards, panels
  raised:  '#1C1C28',  // elevated elements
  slate:   '#242434',  // hover states
  signal:  '#5B8FEF',  // primary accent (CTAs, active states)
  sky:     '#A8C8FF',  // secondary blue
  ice:     '#E8EFFF',  // primary text
  mid:     '#72748A',  // secondary text
  muted:   '#3A3A50',  // disabled/placeholder
  red:     '#FF3355',  // live indicators, errors
  amber:   '#FF8C42',  // tips, warm accents
  green:   '#3DDB84',  // booking, success
  gold:    '#FFD566',  // reserved tier
}
```

### Typography

```js
fontFamily: {
  serif: ['Cormorant Garamond', 'serif'],   // display, chef names, prices
  sans:  ['Syne', 'sans-serif'],             // UI, buttons, body
  mono:  ['DM Mono', 'monospace'],           // badges, metadata, timestamps
}
```

### Craft Tier Colors

| Tier | Background | Text | Border |
|---|---|---|---|
| Signature | rgba(255,140,66,0.15) | #FF9F55 | rgba(255,140,66,0.4) |
| Tasting | rgba(220,180,255,0.12) | #D4A8FF | rgba(200,140,255,0.4) |
| Feature | rgba(168,200,255,0.12) | #A8C8FF | rgba(168,200,255,0.35) |
| Reserved | rgba(255,210,100,0.1) | #FFD566 | rgba(255,210,100,0.35) |

---

## Project Structure

```
chef-hub/
├── app/
│   ├── (public)/
│   │   ├── page.tsx            # Homepage — BUILT
│   │   ├── watch/
│   │   │   ├── page.tsx        # Browse/discover — BUILT
│   │   │   ├── loading.tsx     # BUILT
│   │   │   └── [id]/page.tsx   # Single video watch — BUILT
│   │   ├── chef/[slug]/
│   │   │   ├── page.tsx        # Chef profile — BUILT
│   │   │   └── layout.tsx
│   │   └── shop/
│   │       ├── page.tsx        # Main merch store — TODO (viewer-facing, no admin UI)
│   │       └── loading.tsx     # TODO
│   ├── (auth)/
│   │   ├── sign-in/page.tsx    # BUILT
│   │   └── sign-up/page.tsx    # BUILT
│   ├── (viewer)/
│   │   ├── dashboard/page.tsx  # BUILT (basic)
│   │   ├── library/page.tsx    # TODO
│   │   └── bookings/page.tsx   # TODO
│   ├── (chef)/
│   │   ├── studio/page.tsx     # BUILT
│   │   ├── studio/
│   │   │   ├── upload/page.tsx   # BUILT
│   │   │   ├── schedule/page.tsx # BUILT
│   │   │   ├── go-live/page.tsx  # BUILT
│   │   │   ├── merch/page.tsx    # BUILT — needs import partner listing section added
│   │   │   ├── classes/page.tsx  # BUILT
│   │   │   ├── recipes/page.tsx  # BUILT
│   │   │   ├── insights/page.tsx # BUILT
│   │   │   └── layout.tsx        # BUILT
│   │   ├── earnings/page.tsx   # TODO
│   │   └── popups/page.tsx     # TODO
│   ├── (admin)/
│   │   └── dashboard/page.tsx  # TODO
│   └── api/
│       ├── webhooks/stripe/route.ts   # TODO
│       ├── webhooks/mux/route.ts      # TODO
│       ├── shop/route.ts              # TODO — GET paginated product list
│       ├── shop/click/[id]/route.ts   # TODO — POST click tracking
│       ├── shop/brands/route.ts       # TODO — GET active brand list
│       ├── studio/import-listing/
│       │   ├── url/route.ts           # TODO — POST URL import (chef/admin only)
│       │   └── csv/route.ts           # TODO — POST CSV batch import (admin only)
│       └── [other API routes]
├── components/
│   ├── ui/                     # Primitives — BUILT
│   │   ├── button.tsx
│   │   ├── badge.tsx
│   │   ├── card.tsx
│   │   ├── input.tsx
│   │   ├── avatar.tsx
│   │   ├── carousel.tsx
│   │   └── live-indicator.tsx
│   ├── chef/                   # Chef components — BUILT
│   │   ├── chef-card.tsx
│   │   └── video-card.tsx
│   ├── browse/                 # Browse components — BUILT
│   │   └── filter-bar.tsx
│   ├── layout/                 # Layout — BUILT
│   │   ├── header.tsx
│   │   ├── footer.tsx
│   │   └── user-menu.tsx
│   ├── auth/                   # Auth forms — BUILT
│   │   ├── sign-in-form.tsx
│   │   └── sign-up-form.tsx
│   ├── studio/                 # Chef Studio — BUILT
│   │   ├── sidebar.tsx
│   │   ├── content-library.tsx
│   │   ├── upload-recipe.tsx
│   │   ├── upload-class.tsx
│   │   ├── upload-merch.tsx
│   │   ├── upload-tabs.tsx
│   │   ├── go-live.tsx
│   │   └── import-listing.tsx  # TODO — modal for partner listing import (Studio only)
│   ├── shop/                   # Merch store — TODO
│   │   ├── product-card.tsx    # unified chef merch + partner card
│   │   ├── shop-filter-bar.tsx # source + category + sort filters
│   │   ├── cart-drawer.tsx     # chef merch cart + Stripe checkout
│   │   └── click-tracker.tsx   # fires POST /api/shop/click on external link
│   └── stream/                 # Streaming — TODO
│       ├── mux-player.tsx
│       └── live-chat.tsx
├── lib/
│   ├── supabase/
│   │   ├── client.ts
│   │   ├── server.ts
│   │   └── middleware.ts
│   ├── stripe/
│   │   ├── client.ts
│   │   └── products.ts
│   ├── mux/
│   │   └── client.ts
│   └── utils.ts
├── types/
│   └── database.ts
└── CLAUDE.md
```

---

## Chef Studio — Full UI Spec

Reference HTML prototypes: `C:\Users\wight\Desktop\mcp\chefhub\files\research\`

### Studio sidebar nav structure

```
Content
  Library       → /studio (default)
  Upload        → /studio/upload
  Schedule      → /studio/schedule

Monetize
  Merch         → /studio/merch
  Classes       → /studio/classes
  Recipes       → /studio/recipes

Broadcast
  Go Live       → /studio/go-live  (pulsing red dot when live)

Analytics
  Insights      → /studio/insights
```

### Library page (`/studio`)

- 4-stat strip: Total videos, Total views, Recipes published, Content revenue
- Tab filter: All / Videos / Recipes / Classes / Merch
- 3-column content card grid
- Card badge states: Live (red), Published (green), Scheduled (amber), Draft (grey)

### Upload page (`/studio/upload`)

Three-tab form: **Recipe** | **Class** | **Merch**

**Recipe tab:**
- Title, cuisine dropdown, prep time, cook time, servings
- Tag pills (Quick, Vegetarian, Vegan, Gluten-free, Dairy-free, Beginner, Meal prep)
- Mode toggle: "Build it" (structured) vs "Paste & parse" (AI-powered)
- Access control: Free / Subscribers only / Paid one-time
- Linked video association (optional)
- Save draft / Publish recipe

**Class tab:**
- Type selector cards: Live stream / Pre-recorded / In-person
- Title, skill level, description, date, time, duration
- Capacity slider (1–100 students)
- Ticket tiers (General + VIP with custom prices)
- Save draft / Publish class

**Merch tab:**
- Fulfillment toggle: Print-on-demand (Printful) vs Own store link
- POD: product type (Apron / T-shirt / Mug / Cookbook), name, price, 4-slot images, variants
- Own store: name, display price, external URL, description, images
- Save draft / List product

### Merch page (`/studio/merch`) — NEEDS UPDATE

Two sections on this page:

**Section 1 — Your products** (already built)
- Grid of chef's own published/draft merch listings

**Section 2 — Partner listings you've imported** (ADD THIS)
- Grid of `partner_listings` rows where `imported_by = chef.id`
- Status badges: Pending review (amber) / Active (green) / Archived (grey)
- "Pending review" items show note: "Awaiting admin approval before going live"
- "Import a partner listing" button in page header → opens `import-listing.tsx` modal

### import-listing.tsx modal (ADD THIS — Studio only, never on public storefront)

Two input paths:

**URL import:**
- Input: product URL
- Supported domains shown below field (Amazon, Shopify, Etsy, Made In, Williams-Sonoma, etc.)
- On submit → POST `/api/studio/import-listing/url`
- Backend fetches Open Graph metadata, validates domain allowlist, creates `pending_review` record
- Success toast: "Listing submitted — will appear once approved"

**CSV upload:**
- File input accepting `.csv`
- Column format shown: `title, price_cents, image_url, product_url, category, brand, description`
- Max 100 rows, max 2MB
- On submit → POST `/api/studio/import-listing/csv`
- Success toast: "N listings submitted for review"

Both paths: category select + brand name field.
Allowlist validated server-side — see SSRF section in OWASP A10.

### Go Live page (`/studio/go-live`)

**Setup state:**
- Stream title, category, language, tags, thumbnail upload, access control
- Pre-flight checklist (internet, camera, mic, thumbnail)
- Stream key (masked, Show/Copy/Regenerate) — fetched from `chefs.mux_stream_key`
- Multistream toggles (Twitch, YouTube, Instagram, Facebook) — paid add-on, show upgrade prompt if not active
- "Go Live" button

**Live control room:**
- Live banner: LIVE pill + title + MM:SS timer
- 4-stat strip: Viewers (Mux real-time), Chat messages, Tips received, Stream health
- 2-column: Preview + controls | Chat panel (Supabase Realtime)
- Control toggles: Camera, Mic, Screen share, Recipe overlay, Poll, Tips
- Scene switcher: Main camera, Recipe overlay, Screen share, Outro
- "End stream" → Mux API end stream → saves VOD record to `videos` table

---

## Merch Store — `/shop`

Full spec: `C:\Users\wight\Desktop\mcp\chefhub\files\research\merch_store_spec.md`
Visual reference: `C:\Users\wight\Desktop\mcp\chefhub\files\research\chefhub_merch_store.html`

### What the store is

Unified public marketplace combining:
- **Chef merch** — from existing `merch` table (Printful POD or external links)
- **Partner listings** — from new `partner_listings` table (curated external brands, redirect only)

**The public `/shop` page has NO import UI, NO admin banners, NO chef-only controls.**
Import lives in Studio → Merch only.

### Fee structure for merch

| Type | ChefHub takes | Chef keeps | How it's applied |
|---|---|---|---|
| Physical merch (Printful POD) | **15%** | **85%** (before Stripe ~3%) | Deducted from Stripe payment, remainder transferred via Connect |
| Chef external store merch | **15%** | **85%** | Click-through only if `external_url` set — no Stripe flow |
| Partner listings (external redirect) | **0%** | N/A | Future: affiliate/revenue share per brand |

**Why 15%:** Beats Amazon Handmade (15% flat), beats Etsy once Offsite Ads fire (12–26%).
Etsy organic is ~11.5% but chefs there build cold audiences. On ChefHub they sell to viewers
who already watch them cook. The audience relationship justifies the rate.

Do not apply the old 30% merch cut anywhere in payment intent creation. Use 15% for all
physical merch Stripe transfers. See Revenue Rates table below.

### Stripe transfer for merch purchases

```typescript
// Chef keeps 85%, ChefHub keeps 15% + Stripe fees
// Example: $40.00 sale
// Stripe takes: $40 × 2.9% + $0.30 = $1.46
// ChefHub fee: $40 × 15% = $6.00
// Chef receives: $40 - $1.46 - $6.00 = $32.54

const paymentIntent = await stripe.paymentIntents.create({
  amount: price_cents,
  currency: 'usd',
  transfer_data: {
    destination: chef.stripe_account_id,
    amount: Math.round(price_cents * 0.85), // 85% to chef
  },
})
```

### Product card — source distinction

```typescript
interface ProductCardProps {
  id: string
  source: 'chef' | 'partner'
  title: string
  price_cents: number
  image_url?: string | null
  product_url?: string | null    // partner listings: external redirect
  external_url?: string | null   // chef external merch
  tag_label?: string | null      // 'Bestseller', 'As seen on ChefHub', etc.
  category: string
  chef?: { display_name: string; slug: string; avatar_url?: string | null } | null
  brand?: string | null
  is_featured?: boolean
  onAddToCart?: (id: string) => void  // chef POD only
}
```

Action button logic:
- Chef POD merch → `+` adds to cart → Stripe checkout
- Chef external URL merch → `↗` opens URL, logs click
- Partner listing → `↗` opens product_url, logs click to `partner_clicks`

### Cart drawer (chef merch only)

- 360px slide-in from right
- Chef merch items only — partner listings are never added to cart
- Checkout → Stripe payment intent with 85/15 split
- Footer note: "Chef products ship via Printful · Partner links open externally"

### Partner listing import domains (server-side allowlist — SSRF A10)

```
amazon.com, amazon.co.uk, amazon.ca
shopify.com, myshopify.com
etsy.com
williams-sonoma.com
madeincookware.com
hedleyandbennett.com
allclad.com
staub-online.com
wusthof.com
global-knife.com
brightlandolive.com
diasporaco.com
burlapandbarrel.com
instantpot.com
```

Reject any URL not on this list with 400. Check server-side only — never trust client validation.

### Shop API routes

```
GET  /api/shop                           → paginated merged product list
POST /api/shop/click/[listing_id]        → log partner listing click (anon ok)
GET  /api/shop/brands                    → active brand list for filter UI
POST /api/studio/import-listing/url      → URL import (role: chef or admin)
POST /api/studio/import-listing/csv      → CSV import (role: admin only)
```

### Shop build order

1. DB migration: add `tag_label` + `is_featured` to `merch` table
2. DB migration: create `partner_listings` + `partner_clicks` + RLS
3. Build `/api/shop` GET route (merge + filter + paginate)
4. Build `product-card.tsx`
5. Build `shop-filter-bar.tsx`
6. Build `/shop/page.tsx` — viewer-facing only, no import UI
7. Build `cart-drawer.tsx` (Stripe 85/15 split)
8. Build `click-tracker.tsx` + `/api/shop/click/[id]`
9. Build `import-listing.tsx` modal + `/api/studio/import-listing/url` + `/csv`
10. Update `/studio/merch/page.tsx` — add import button + partner listings section
11. Add Shop section (max 4 items) to `/chef/[slug]` profile page

---

## Transformation Challenge & Smart Scale

### Competition Mechanic

Monthly city-based competition. Chef whose viewer community loses the most combined lbs wins.

- Winner determined by **verified lbs lost — NOT raw viewer count**
- Risk mechanic: more viewers = more potential lbs, but unhealthy recipes cost you
- Site-wide Transformation Clock: running counter showing total lbs lost since launch

### Smart Scale

- ChefHub-branded, $129 retail, ~$70 landed cost, ~$54 gross margin (42%)
- Sold via the `/shop` merch store
- Paired one-to-one with a ChefHub account

### Two-Step Human Verification

**Layer 1 — BIA:** Scale hardware rejects non-human readings before any camera check.
**Layer 2 — Passive liveness:** Phone camera SDK (Veriff/OLOID), ~$0.15/weigh-in, background.
**Layer 3 — Active liveness (competition only):** Blink/smile prompt, ~$0.35/submission.
**Layer 4 — App logic gates:** 80 lbs floor, 3 lbs/week plausibility, baseline lock, device binding.

### Database additions needed

```sql
scale_registrations (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  viewer_id       uuid REFERENCES profiles NOT NULL UNIQUE,
  device_id       text NOT NULL,
  baseline_weight_lbs numeric(6,2) NOT NULL,
  registered_at   timestamptz DEFAULT now()
)

weigh_ins (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  viewer_id       uuid REFERENCES profiles NOT NULL,
  chef_id         uuid REFERENCES chefs,
  weight_lbs      numeric(6,2) NOT NULL,
  lbs_lost        numeric(6,2),
  bia_signature   text,
  liveness_verified boolean DEFAULT false,
  liveness_provider text,
  is_competition  boolean DEFAULT false,
  is_flagged      boolean DEFAULT false,
  flag_reason     text,
  counted         boolean DEFAULT false,
  created_at      timestamptz DEFAULT now()
)

transformation_tallies (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  chef_id         uuid REFERENCES chefs NOT NULL,
  city            text NOT NULL,
  month           date NOT NULL,
  total_lbs_lost  numeric(10,2) DEFAULT 0,
  participant_count integer DEFAULT 0,
  rank            integer,
  updated_at      timestamptz DEFAULT now(),
  UNIQUE(chef_id, month)
)
```

---

## Anti-Cheat & View Bot Defense

- Competition winner = verified lbs lost, NOT viewer count. Botting viewers doesn't win.
- Registered Viewer Ratio (RVR): only logged-in accounts count for competition scoring
- Mux telemetry flags: chat/viewer mismatch, mass join, zero player interaction
- Geography mismatch: 90%+ viewers from unrelated region → flagged
- Engagement scoring weights real actions: recipe saves, bookings, weigh-ins — bots can't do these
- Published disqualification policy + chef reporting mechanism

---

## Restream / Multistream Add-On

| Tier | Platforms | Chef pays | Notes |
|---|---|---|---|
| Starter | 3 platforms | $49/mo | ChefHub pays flat $199/mo Restream Business |
| Pro | 5 + 1080p | $69/mo | same flat bill |
| Max | 8 + SRT | $129/mo | same flat bill |

Break-even at ~4 Pro chefs. Net positive at ~16 add-on chefs (20% of Y1).

---

## Database Schema (Supabase / Postgres)

### Core Tables

```sql
profiles (
  id          uuid PRIMARY KEY REFERENCES auth.users,
  role        text CHECK (role IN ('viewer', 'chef', 'admin')) DEFAULT 'viewer',
  username    text UNIQUE NOT NULL,
  display_name text,
  avatar_url  text,
  bio         text,
  created_at  timestamptz DEFAULT now()
)

chefs (
  id              uuid PRIMARY KEY REFERENCES profiles,
  slug            text UNIQUE NOT NULL,
  tagline         text,
  cuisines        text[],
  location        text,
  base_rate       integer,
  is_verified     boolean DEFAULT false,
  is_approved     boolean DEFAULT false,
  stripe_account_id text,
  mux_stream_key  text,
  mux_stream_id   text,
  background_check_status text DEFAULT 'pending',
  servsafe_verified boolean DEFAULT false,
  restream_add_on text,
  rating          numeric(3,2),
  total_reviews   integer DEFAULT 0,
  follower_count  integer DEFAULT 0,
  created_at      timestamptz DEFAULT now()
)

videos (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  chef_id         uuid REFERENCES chefs NOT NULL,
  mux_asset_id    text,
  mux_playback_id text,
  title           text NOT NULL,
  description     text,
  cuisine         text,
  thumbnail_url   text,
  duration_seconds integer,
  view_count      integer DEFAULT 0,
  is_live         boolean DEFAULT false,
  tier            text CHECK (tier IN ('free', 'signature', 'tasting', 'feature', 'reserved')),
  price_cents     integer,
  published_at    timestamptz,
  created_at      timestamptz DEFAULT now()
)

recipes (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  chef_id         uuid REFERENCES chefs NOT NULL,
  video_id        uuid REFERENCES videos,
  title           text NOT NULL,
  cuisine         text,
  prep_time_mins  integer,
  cook_time_mins  integer,
  servings        integer,
  ingredients     jsonb NOT NULL,
  steps           jsonb NOT NULL,
  tags            text[],
  access          text CHECK (access IN ('free', 'subscribers', 'paid')) DEFAULT 'free',
  price_cents     integer,
  is_competition  boolean DEFAULT false,
  caloric_reviewed boolean DEFAULT false,
  published_at    timestamptz,
  created_at      timestamptz DEFAULT now()
)

classes (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  chef_id         uuid REFERENCES chefs NOT NULL,
  type            text CHECK (type IN ('live', 'recorded', 'in_person')),
  title           text NOT NULL,
  description     text,
  skill_level     text CHECK (skill_level IN ('beginner', 'intermediate', 'advanced', 'all')),
  scheduled_at    timestamptz,
  duration_mins   integer,
  location        text,
  max_students    integer,
  tags            text[],
  published_at    timestamptz,
  created_at      timestamptz DEFAULT now()
)

class_tickets (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  class_id        uuid REFERENCES classes NOT NULL,
  name            text NOT NULL,
  description     text,
  price_cents     integer NOT NULL,
  quantity        integer,
  sold_count      integer DEFAULT 0
)

-- Merch listings (chef-created products)
-- Chef earns 85%, ChefHub keeps 15% on all physical merch sales
-- Apply 15% fee in all payment intent transfer_data calculations
merch (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  chef_id         uuid REFERENCES chefs NOT NULL,
  fulfillment     text CHECK (fulfillment IN ('printful', 'external')),
  product_type    text,
  title           text NOT NULL,
  description     text,
  price_cents     integer NOT NULL,
  external_url    text,
  image_urls      text[],
  tags            text[],
  variants        jsonb,
  tag_label       text,                       -- 'Bestseller', 'New', 'Low stock', etc.
  is_featured     boolean DEFAULT false,
  published_at    timestamptz,
  created_at      timestamptz DEFAULT now()
)

-- Partner listings (curated external brands — admin/chef imported via Studio)
-- These are NOT chef-created products. They redirect to external URLs.
-- Imported via Studio → Merch → "Import a partner listing" (NOT on public /shop page)
-- Requires admin review before going live (status = 'pending_review' → 'active')
partner_listings (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  imported_by     uuid REFERENCES profiles NOT NULL,
  title           text NOT NULL,
  description     text,
  brand           text NOT NULL,
  brand_slug      text NOT NULL,
  category        text CHECK (category IN ('apparel','cookware','knives','pantry','books','appliances','tools','other')),
  price_cents     integer NOT NULL,
  image_url       text,
  product_url     text NOT NULL,              -- external URL, domain-allowlisted on import
  tags            text[],
  is_featured     boolean DEFAULT false,
  tag_label       text,
  status          text CHECK (status IN ('pending_review','active','archived')) DEFAULT 'pending_review',
  click_count     integer DEFAULT 0,
  imported_at     timestamptz DEFAULT now(),
  reviewed_by     uuid REFERENCES profiles,
  reviewed_at     timestamptz
)

-- Partner click tracking (affiliate analytics)
partner_clicks (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  listing_id      uuid REFERENCES partner_listings NOT NULL,
  viewer_id       uuid REFERENCES profiles,
  session_id      text,
  clicked_at      timestamptz DEFAULT now()
)

platform_subscriptions (
  id                    uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  viewer_id             uuid REFERENCES profiles NOT NULL,
  stripe_subscription_id text UNIQUE NOT NULL,
  stripe_customer_id    text NOT NULL,
  status                text NOT NULL,
  price_cents           integer NOT NULL,
  current_period_end    timestamptz,
  created_at            timestamptz DEFAULT now()
)

channel_subscriptions (
  id                    uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  viewer_id             uuid REFERENCES profiles NOT NULL,
  chef_id               uuid REFERENCES chefs NOT NULL,
  stripe_subscription_id text UNIQUE NOT NULL,
  status                text NOT NULL,
  price_cents           integer NOT NULL,
  current_period_end    timestamptz,
  created_at            timestamptz DEFAULT now(),
  UNIQUE(viewer_id, chef_id)
)

content_unlocks (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  viewer_id       uuid REFERENCES profiles NOT NULL,
  video_id        uuid REFERENCES videos NOT NULL,
  stripe_payment_intent_id text UNIQUE NOT NULL,
  amount_cents    integer NOT NULL,
  created_at      timestamptz DEFAULT now(),
  UNIQUE(viewer_id, video_id)
)

tips (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  viewer_id       uuid REFERENCES profiles NOT NULL,
  chef_id         uuid REFERENCES chefs NOT NULL,
  stripe_payment_intent_id text UNIQUE NOT NULL,
  amount_cents    integer NOT NULL,
  message         text,
  stream_id       uuid REFERENCES videos,
  created_at      timestamptz DEFAULT now()
)

bookings (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  viewer_id       uuid REFERENCES profiles NOT NULL,
  chef_id         uuid REFERENCES chefs NOT NULL,
  stripe_payment_intent_id text,
  status          text CHECK (status IN ('pending','confirmed','completed','canceled')) DEFAULT 'pending',
  booking_date    date NOT NULL,
  start_time      time NOT NULL,
  guest_count     integer NOT NULL,
  address         text NOT NULL,
  menu_notes      text,
  chef_rate_cents integer NOT NULL,
  ingredient_est_cents integer,
  deposit_cents   integer NOT NULL,
  total_cents     integer NOT NULL,
  noonlight_session_id text,
  created_at      timestamptz DEFAULT now()
)

popups (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  chef_id         uuid REFERENCES chefs NOT NULL,
  title           text NOT NULL,
  description     text,
  location        text NOT NULL,
  event_date      timestamptz NOT NULL,
  ticket_price_cents integer NOT NULL,
  total_seats     integer NOT NULL,
  seats_remaining integer NOT NULL,
  wine_pairing_available boolean DEFAULT false,
  wine_pairing_price_cents integer,
  stripe_price_id text,
  is_featured     boolean DEFAULT false,
  created_at      timestamptz DEFAULT now()
)

popup_tickets (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  popup_id        uuid REFERENCES popups NOT NULL,
  viewer_id       uuid REFERENCES profiles NOT NULL,
  stripe_payment_intent_id text UNIQUE NOT NULL,
  quantity        integer NOT NULL DEFAULT 1,
  wine_pairing    boolean DEFAULT false,
  amount_cents    integer NOT NULL,
  created_at      timestamptz DEFAULT now()
)

kit_orders (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  viewer_id       uuid REFERENCES profiles NOT NULL,
  chef_id         uuid REFERENCES chefs NOT NULL,
  video_id        uuid REFERENCES videos,
  delivery_provider text CHECK (delivery_provider IN ('instacart','doordash')),
  external_order_id text,
  ingredient_total_cents integer NOT NULL,
  kit_fee_cents   integer NOT NULL DEFAULT 599,
  chef_royalty_cents integer NOT NULL DEFAULT 90,
  referral_fee_cents integer,
  status          text DEFAULT 'pending',
  created_at      timestamptz DEFAULT now()
)

follows (
  viewer_id   uuid REFERENCES profiles NOT NULL,
  chef_id     uuid REFERENCES chefs NOT NULL,
  created_at  timestamptz DEFAULT now(),
  PRIMARY KEY (viewer_id, chef_id)
)

reviews (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id  uuid REFERENCES bookings UNIQUE NOT NULL,
  reviewer_id uuid REFERENCES profiles NOT NULL,
  reviewee_id uuid REFERENCES profiles NOT NULL,
  rating      integer CHECK (rating BETWEEN 1 AND 5) NOT NULL,
  body        text,
  created_at  timestamptz DEFAULT now()
)

scale_registrations (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  viewer_id       uuid REFERENCES profiles NOT NULL UNIQUE,
  device_id       text NOT NULL,
  baseline_weight_lbs numeric(6,2) NOT NULL,
  registered_at   timestamptz DEFAULT now()
)

weigh_ins (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  viewer_id       uuid REFERENCES profiles NOT NULL,
  chef_id         uuid REFERENCES chefs,
  weight_lbs      numeric(6,2) NOT NULL,
  lbs_lost        numeric(6,2),
  bia_signature   text,
  liveness_verified boolean DEFAULT false,
  liveness_provider text,
  is_competition  boolean DEFAULT false,
  is_flagged      boolean DEFAULT false,
  flag_reason     text,
  counted         boolean DEFAULT false,
  created_at      timestamptz DEFAULT now()
)

transformation_tallies (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  chef_id         uuid REFERENCES chefs NOT NULL,
  city            text NOT NULL,
  month           date NOT NULL,
  total_lbs_lost  numeric(10,2) DEFAULT 0,
  participant_count integer DEFAULT 0,
  rank            integer,
  updated_at      timestamptz DEFAULT now(),
  UNIQUE(chef_id, month)
)
```

### RLS additions for new tables

```sql
-- partner_listings
ALTER TABLE partner_listings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Active listings public" ON partner_listings
  FOR SELECT USING (status = 'active');
CREATE POLICY "Admins manage all" ON partner_listings
  FOR ALL USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'));
CREATE POLICY "Chefs can import" ON partner_listings
  FOR INSERT WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('chef','admin')));

-- partner_clicks
ALTER TABLE partner_clicks ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can log click" ON partner_clicks FOR INSERT WITH CHECK (true);
CREATE POLICY "Admins read clicks" ON partner_clicks
  FOR SELECT USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'));
```

---

## Revenue Rates (Source of Truth)

| Stream | ChefHub Cut | Chef Gets | Notes |
|---|---|---|---|
| ChefHub Premium | 100% of $9–$13/mo | — | Platform subscription |
| Chef Channel Sub | 30% | 70% of $5–$9/mo | Stripe Connect transfer |
| Live Tips | 12% | 88% | Stripe Connect transfer |
| In-home Booking | 15–20% | 80–85% | Stripe Connect transfer |
| Popup Ticket | 6–8% | 92–94% | Stripe Connect transfer |
| **Physical Merch (Printful POD)** | **15%** | **85%** | **Stripe Connect transfer — use `Math.round(price_cents * 0.85)` in `transfer_data.amount`** |
| Chef External Merch | 15% | 85% | Click-through only, no Stripe flow |
| Partner Listing Click | 0% | N/A | Future: affiliate/revenue share per brand |
| Cook-Along Kit Fee | $5.09 net | $0.90 royalty | $5.99 total kit fee |
| Meal Delivery Referral | 18–22% of order | — | DoorDash/Instacart referral |
| Ingredient Delivery Referral | 8–10% of order | — | Instacart referral |
| Restream Add-on (Starter) | $49 − $39 wholesale = $10/mo | — | Chef pays ChefHub |
| Restream Add-on (Pro) | $69 − share of $199 flat | — | Chef pays ChefHub |
| Smart Scale | ~$54/unit gross margin | — | $129 retail − ~$75 landed |

**Merch fee rationale:** 15% beats Amazon Handmade (15% flat) on value — chefs sell to an
existing audience, not cold traffic. Beats Etsy once Offsite Ads fire (12–26%). The old 30%
cut has been replaced. Do NOT use 30% anywhere in merch payment intent code.

---

## Authentication & Authorization Rules

```
Public (no auth):
  - View homepage, watch page, chef profile
  - View free video content
  - Browse /shop (product grid, no cart without auth)
  - Browse popups

Viewer (authed, role = 'viewer'):
  - Subscribe to platform or chef channels
  - Tip chefs
  - Unlock craft tier content
  - Book in-home dinners (requires Stripe Identity before first booking)
  - Purchase popup tickets, class tickets
  - Add chef merch to cart, checkout via Stripe
  - Order cook-along kits
  - Follow chefs
  - Register smart scale, submit weigh-ins (opt-in)

Chef (authed, role = 'chef', is_approved = true):
  - Everything a viewer can do
  - Access Chef Studio (/studio/*)
  - Go live (requires mux_stream_key)
  - Upload VOD, recipes, classes, merch
  - Import partner listings via Studio → Merch
  - Create popups
  - Set availability and rates
  - View earnings dashboard
  - Receive Stripe Connect payouts
  - Opt into Restream add-on

Admin (authed, role = 'admin'):
  - Everything above
  - Approve/reject chef applications
  - Approve/reject partner listing imports
  - Review flagged weigh-ins
  - Manage Transformation Challenge
  - View platform analytics
  - Feature/boost popups and partner listings
```

### RLS — Key Rules

- `profiles`: read all, update own only
- `chefs`: public read for `is_approved = true` only; chef updates own row
- `videos`: free = public; paid tiers check unlock/subscription
- `recipes`: free = public; paid/subscriber check access
- `merch`: public read for published listings only
- `partner_listings`: public read for `status = 'active'` only; admin manages all
- `partner_clicks`: insert-only for all; admin read
- `bookings`: viewer sees own; chef sees assigned bookings
- `channel_subscriptions`: viewer sees own; chef sees own channel subs
- `tips`: viewer sees own; chef sees received tips
- `weigh_ins`: viewer sees own only — body data is private
- `transformation_tallies`: public read (aggregate data only)

---

## Stripe Configuration

### Products to Create

```
1. ChefHub Premium              → recurring, $9/mo and $13/mo price IDs
2. Chef Channel Subscription    → recurring, per-chef ($5–$9/mo)
3. Craft Tier Unlock            → one-time payment intent
4. Tip                          → one-time payment intent
5. In-Home Booking Deposit      → one-time payment intent
6. Popup Ticket                 → one-time payment intent or Stripe Checkout
7. Class Ticket                 → one-time payment intent
8. Physical Merch (POD)         → one-time payment intent, 85/15 split via transfer_data
9. Cook-Along Kit Fee           → one-time payment intent
10. Restream Add-on             → recurring, per tier ($49/$69/$129/mo)
```

### Stripe Connect (chef payouts)

- Express accounts for chefs
- All payments through ChefHub's Stripe account
- Transfer to chef using `transfer_data.amount`:
  - Merch: `Math.round(price_cents * 0.85)` — chef keeps 85%
  - Tips: `Math.round(amount_cents * 0.88)` — chef keeps 88%
  - Bookings: `Math.round(total_cents * 0.82)` — chef keeps 80–85% (midpoint)
  - Popup tickets: `Math.round(ticket_cents * 0.93)` — chef keeps 92–94% (midpoint)
- Webhooks: `payment_intent.succeeded`, `invoice.paid`, `customer.subscription.deleted`, `account.updated`

---

## Key API Routes

```
POST /api/stripe/create-subscription       → ChefHub Premium or channel sub
POST /api/stripe/create-payment-intent     → tips, unlocks, bookings, tickets, merch
POST /api/stripe/create-connect-account    → chef onboarding
POST /api/webhooks/stripe                  → all Stripe events (verify signature)
POST /api/webhooks/mux                     → stream events (verify signature)
POST /api/mux/create-stream                → chef starts live session
POST /api/mux/end-stream                   → chef ends live session
POST /api/bookings/create                  → new booking request
POST /api/bookings/[id]/confirm            → chef confirms booking
POST /api/checkr/initiate                  → start chef background check
POST /api/noonlight/session                → start safety session for booking
POST /api/weigh-in/submit                  → submit verified weigh-in data
POST /api/weigh-in/verify-liveness         → liveness check result from SDK
GET  /api/chef/[slug]/access               → viewer's access level for chef content
GET  /api/transformation/clock             → platform-wide total lbs lost
GET  /api/transformation/leaderboard       → monthly city leaderboard
GET  /api/shop                             → paginated merged product list (public)
POST /api/shop/click/[listing_id]          → log partner listing click (anon ok)
GET  /api/shop/brands                      → active brand list for filter UI
POST /api/studio/import-listing/url        → URL import (role: chef or admin)
POST /api/studio/import-listing/csv        → CSV import (role: admin only)
```

---

## Mux Integration

- Chefs stream via OBS to Mux RTMP endpoint
- `chefs.mux_stream_key` encrypted at rest — decrypt server-side only
- `@mux/mux-player-react` for all video playback
- Webhook `video.asset.ready` → update `videos` record, set `published_at`
- Verify all Mux webhooks with signing secret before processing

---

## OWASP Top 10 — Security Requirements

Non-negotiable. Applies to every route, component, and data access pattern.

### A01 — Broken Access Control
- Every API route verifies authenticated user has permission for the resource
- Chefs edit only their own content, merch, and imported partner listings
- Studio routes verify `role = 'chef'` AND `is_approved = true` server-side on every request
- `/api/studio/import-listing/*` requires `role IN ('chef', 'admin')` — server-side check
- `/api/studio/import-listing/csv` requires `role = 'admin'` — server-side check
- Public `/shop` never exposes `pending_review` or `archived` partner listings
- Admin routes require explicit `role = 'admin'` check
- Supabase RLS on every table — never rely on application-layer checks alone
- Default-deny: if permission not explicitly granted, deny

### A02 — Cryptographic Failures
- TLS 1.2+ everywhere, no HTTP fallback
- Passwords via Supabase Auth (bcrypt) — no custom hashing
- Weigh-in body data + BIA signatures encrypted at rest
- Mux stream keys encrypted in DB — server-side decrypt only
- All API keys in environment variables — never in code or committed to git
- Liveness session tokens: single-use, short-lived

### A03 — Injection
- Supabase SDK parameterized queries only — no string concatenation
- Zod validation on all API routes and server actions
- DOMPurify for any user-supplied HTML rendered on screen
- File uploads: validate MIME type AND magic bytes; 10MB image limit, 4GB video limit
- Partner listing import: validate URL domain allowlist server-side before fetching metadata
- CSV import: parse server-side with sanitization — never eval or render raw CSV content
- Partner listing `image_url` values: only allow known CDN domains before storing

### A04 — Insecure Design
- Transformation Challenge fraud prevention designed in from day one
- Weigh-in data immutable after submission
- Stream keys regeneratable, old key invalidated immediately on regeneration
- Rate limiting: login attempts, weigh-in submissions, stream start, tip sending, listing imports
- Sensitive operations (payout requests, stream key regeneration) require re-auth

### A05 — Security Misconfiguration
- No sample data, test accounts, or debug routes in production
- Error messages never expose stack traces, table names, or internal paths
- HTTP security headers in `next.config.js`:
  ```
  Strict-Transport-Security: max-age=31536000; includeSubDomains; preload
  X-Content-Type-Options: nosniff
  X-Frame-Options: DENY
  Content-Security-Policy: default-src 'self'
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=()
  ```
- SUPABASE_SERVICE_ROLE_KEY: server-side only, never exposed to client

### A06 — Vulnerable and Outdated Components
- `npm audit` before every deployment
- Dependabot enabled on GitHub repo
- No unused dependencies

### A07 — Identification and Authentication Failures
- Auth via Supabase — no custom auth logic
- MFA available for chefs; required before first payout
- Server-side session invalidation on signout
- Liveness tokens: single-use, tied to specific weigh-in event, expire in 5 minutes

### A08 — Software and Data Integrity Failures
- Stripe webhooks: verify `stripe-signature` before processing — reject unverified with 400
- Mux webhooks: verify signing secret — reject unverified with 400
- Weigh-in data: device-signed before transmission, signature verified server-side
- CI/CD: PR review required before merging to main

### A09 — Security Logging and Monitoring
Log: auth events, chef studio actions, all payment events, weigh-in events, competition events,
admin actions, RLS violations, rate limit hits, invalid webhook signatures.
Never log: passwords, card numbers, body composition data, service role key, stream keys.
Retain: minimum 90 days.

### A10 — Server-Side Request Forgery (SSRF)
- Partner listing import: validate URL against domain allowlist before fetching
- All third-party API calls (Mux, Stripe, Checkr, Noonlight, Restream) server-side only
- Block private IP ranges in any user-supplied URL:
  `10.x.x.x`, `172.16–31.x.x`, `192.168.x.x`, `127.0.0.1`, `169.254.x.x`, `::1`
- External merch URLs validated against allowlist before storing

---

## Component Conventions

- Server components by default — `'use client'` only for event handlers / hooks
- Payment: `<PaymentModal mode="subscribe|tip|unlock|book|order|ticket|class|merch" />`
- Merch mode uses 85/15 split — `transfer_data.amount = Math.round(price_cents * 0.85)`
- Money: always cents (integers) in DB and API; `(cents / 100).toFixed(2)` in UI only
- Never store card details — Stripe Elements only
- Loading: Suspense + skeleton components, not spinners
- TypeScript strict mode — no `any`
- Zod for all API validation
- React Hook Form for all forms
- DB queries through `lib/supabase/` only
- Stripe calls through `lib/stripe/` only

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

## MVP Build Order

**Phase 1 — Foundation** ✅ DONE
**Phase 2 — Chef Studio** ✅ DONE (sidebar, library, upload flows, go-live, all studio pages)

**Phase 3 — Merch Store** ← BUILD THIS NEXT
Follow the shop build order in the Merch Store section above (10 steps).

**Phase 4 — Video & Content**
- Mux VOD player component
- Watch single video page (full)
- Craft tier access gating
- Recipe display page

**Phase 5 — Monetization**
- Stripe Connect chef onboarding
- ChefHub Premium subscription
- Chef channel subscriptions
- Tips
- Content unlocks

**Phase 6 — Bookings & Events**
- In-home booking flow + Noonlight safety
- Popup creation + ticket sales
- Class creation + ticket sales
- Cook-along kit orders

---

## Recipe Ingredient Delivery — "Cook This" Feature

### What it is
On every public recipe page, viewers can click **"Cook This"** to instantly send the full ingredient list to Instacart or DoorDash for same-day delivery. This is the primary revenue driver for ingredient delivery referrals.

### User flow
1. Viewer reads a recipe → clicks **"Cook This"** button (prominent, below ingredient list)
2. Modal opens: provider selector (Instacart / DoorDash) + serving size adjuster
3. Ingredients are mapped to provider SKUs server-side and passed to the provider cart API
4. User is redirected to the provider's pre-filled cart
5. On successful order, ChefHub earns an 8–22% referral fee (logged to `kit_orders`)
6. Chef earns $0.90 royalty per kit order

### Ingredient mapping
- Store ingredients as structured JSONB: `{ qty, unit, name }` (already the schema)
- Server-side: normalize units (e.g. "2 cloves garlic" → search query "garlic") before passing to provider
- DoorDash: use Drive API cart deeplink
- Instacart: use Instacart Connect (formerly Carrot) affiliate API

### "Cook This" button placement
- Recipe public page (`/recipes/[id]`) — primary CTA below ingredients section
- Recipe card on chef profile (Recipes tab) — secondary "Cook This" link
- Watch page video sidebar — if video has a linked recipe

### kit_orders record
Created server-side when the redirect fires (not on payment confirmation — we can't track that):
```typescript
kit_orders.insert({
  viewer_id,
  chef_id,
  video_id,       // optional, if triggered from watch page
  delivery_provider: 'instacart' | 'doordash',
  ingredient_total_cents: estimated total from ingredient list,
  kit_fee_cents: 599,
  chef_royalty_cents: 90,
  referral_fee_cents: null, // updated by webhook when order confirmed
  status: 'pending',
})
```

### Revenue
- ChefHub: $5.09 net per kit ($5.99 fee − Stripe ~$0.90)
- Chef: $0.90 royalty per kit
- Instacart referral: 8–10% of total order value
- DoorDash referral: 18–22% of total order value

### Build order
1. Public recipe page (`/recipes/[id]`) — display recipe ingredients + steps
2. `CookThisButton` component — provider selector modal + serving adjuster
3. `/api/recipes/[id]/cook-this` — POST, maps ingredients → provider cart URL, creates kit_orders record, returns redirect URL
4. Instacart Connect integration (affiliate deeplink)
5. DoorDash Drive cart deeplink
6. Referral webhook handlers to confirm orders and update kit_orders status

**Phase 7 — Transformation Challenge**
- Smart scale registration flow
- Weigh-in + BIA + liveness verification
- Competition tally system
- Transformation Clock display
- Monthly leaderboard

**Phase 8 — Trust & Operations**
- Checkr background check integration
- Review system
- Admin dashboard (include partner listing review queue)
- Chef earnings dashboard
- Restream add-on management

---

## DO NOT

- Do not use 30% for merch — the correct rate is **15%**. Use `Math.round(price_cents * 0.85)` in all merch `transfer_data.amount` calculations.
- Do not add import listing UI to the public `/shop` page — import lives in Studio → Merch only
- Do not expose `pending_review` or `archived` partner listings to the public API
- Do not fetch partner listing URLs without validating against the domain allowlist first
- Do not store secrets in code — use environment variables
- Do not use `eval()` or `innerHTML` with user-supplied content
- Do not skip server-side validation because client-side exists
- Do not deploy with `console.log` containing sensitive data
- Do not use `SELECT *` — name columns explicitly in Supabase queries
- Do not commit directly to `main` — all changes via pull request with review
- Do not invent financial figures — all financial data from `ChefHub_Financials_Final.xlsx`
- Do not expose `SUPABASE_SERVICE_ROLE_KEY` to the client
- Do not process a Stripe or Mux webhook without verifying its signature first
- Do not use `any` in TypeScript — use proper types or `unknown` with type guards

---

*Last updated: March 2026*
