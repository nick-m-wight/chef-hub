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
│   ├── (public)/               # No auth required
│   │   ├── page.tsx            # Homepage — BUILT
│   │   ├── watch/
│   │   │   ├── page.tsx        # Browse/discover — BUILT
│   │   │   ├── loading.tsx     # BUILT
│   │   │   └── [id]/page.tsx   # Single video watch — BUILT
│   │   └── chef/[slug]/
│   │       ├── page.tsx        # Chef profile — BUILT
│   │       └── layout.tsx
│   ├── (auth)/                 # Auth pages
│   │   ├── sign-in/page.tsx    # BUILT
│   │   └── sign-up/page.tsx    # BUILT
│   ├── (viewer)/               # Viewer dashboard (authed)
│   │   ├── dashboard/page.tsx  # BUILT (basic)
│   │   ├── library/page.tsx    # TODO
│   │   └── bookings/page.tsx   # TODO
│   ├── (chef)/                 # Chef dashboard (authed + chef role)
│   │   ├── studio/page.tsx     # BUILT (basic shell — needs full Studio UI)
│   │   ├── studio/
│   │   │   ├── upload/page.tsx # TODO — see Studio UI spec below
│   │   │   ├── schedule/page.tsx # TODO
│   │   │   ├── go-live/page.tsx  # TODO — see Go Live spec below
│   │   │   ├── merch/page.tsx    # TODO
│   │   │   ├── classes/page.tsx  # TODO
│   │   │   └── recipes/page.tsx  # TODO
│   │   ├── earnings/page.tsx   # TODO
│   │   └── popups/page.tsx     # TODO
│   ├── (admin)/                # Admin panel (authed + admin role)
│   │   └── dashboard/page.tsx  # TODO
│   └── api/
│       ├── webhooks/stripe/route.ts  # TODO
│       ├── webhooks/mux/route.ts     # TODO
│       └── [other API routes]        # TODO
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
│   ├── studio/                 # Chef Studio components — TODO
│   │   ├── sidebar.tsx
│   │   ├── content-library.tsx
│   │   ├── upload-recipe.tsx
│   │   ├── upload-class.tsx
│   │   ├── upload-merch.tsx
│   │   └── go-live.tsx
│   └── stream/                 # Streaming components — TODO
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
└── CLAUDE.md                   # This file
```

---

## Chef Studio — Full UI Spec

The chef studio is the most important backend section to build next. It has a persistent
sidebar nav and multiple sub-pages. Reference HTML prototypes are in:
`C:\Users\wight\Desktop\mcp\chefhub\files\research\`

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
- Each card: thumbnail area with colored background by content type, title, meta (views/saves/price)

### Upload page (`/studio/upload`)

Three-tab form: **Recipe** | **Class** | **Merch**

**Recipe tab:**
- Title, cuisine dropdown, prep time, cook time, servings
- Tag pills (Quick, Vegetarian, Vegan, Gluten-free, Dairy-free, Beginner, Meal prep) — toggle on/off
- Mode toggle: "Build it" (structured) vs "Paste & parse" (AI-powered)
  - Build it: ingredient rows (qty + unit dropdown + name + delete), numbered step builder
  - Paste & parse: free-form textarea + "Parse with AI" button → calls AI to extract structure
- Access control: Free / Subscribers only / Paid one-time
- Linked video association (optional)
- Save draft / Publish recipe actions

**Class tab:**
- Type selector cards: Live stream / Pre-recorded / In-person
- Title, skill level (Beginner/Intermediate/Advanced/All levels)
- Description textarea
- Date, start time, duration dropdowns
- Capacity slider (1–100 students)
- Ticket tiers (General + VIP with custom prices, add tier button)
- Tags
- Save draft / Publish class actions

**Merch tab:**
- Fulfillment toggle: Print-on-demand (Printful integration) vs Own store link
- POD flow: product type selector (Apron / T-shirt / Mug / Cookbook), name, retail price,
  4-slot image upload grid, variant rows (size/stock/price adjustment)
- Own store flow: product name, display price, external URL, description, image slots
- Shared: tag pills, Save draft / List product actions

### Go Live page (`/studio/go-live`)

**Two states: Setup → Live Control Room**

Setup state:
- Stream title input
- Category dropdown, language dropdown
- Tag pills
- Thumbnail upload zone (1280×720 recommended)
- Access control (Public / Subscribers only / Ticket holders)
- Pre-flight checklist panel (internet speed, camera, mic, thumbnail) — green/amber status
- Stream key display (password-masked, Show/Copy buttons)
  - Stream key is a Mux live stream RTMP key — fetch from `chefs.mux_stream_key`
  - Regenerate button invalidates old key and creates new Mux stream
- Multistream destination toggles: Twitch, YouTube, Instagram, Facebook
  - Multistream is an optional paid add-on ($49–$129/mo via Restream API)
  - Show upgrade prompt if chef doesn't have add-on
- "Go Live" button

Live Control Room (after Go Live):
- Live banner: LIVE pill + stream title + running timer (MM:SS)
- 4-stat strip: Viewers (real-time via Mux), Chat messages, Tips received ($), Stream health
- 2-column layout: Preview + controls | Chat panel
- Preview: Mux player embed in preview mode, LIVE badge overlay
- Control bar toggles: Camera, Mic, Screen share, Recipe overlay, Poll, Tips
- Scene switcher: Main camera, Recipe overlay, Screen share, Outro/end card
- Chat panel: real-time messages via Supabase Realtime, pinned message, send input
- "End stream" button — calls Mux API to end stream, saves VOD record to `videos` table

---

## Transformation Challenge & Smart Scale

### The Competition Mechanic

ChefHub's key differentiator. Monthly city-based competition where chefs compete based on
combined pounds lost by their viewer community.

- **Winner:** Chef whose community loses the most combined lbs in the month
- **Risk mechanic:** More viewers = more potential lbs lost, but also more risk — unhealthy
  recipes can cost you the competition
- **Site-wide Transformation Clock:** A running counter (like a national debt clock) showing
  total lbs lost across ALL of ChefHub since launch — displayed prominently on the platform

### Smart Scale Product

- ChefHub-branded smart scale, $129 retail, sold in merch store
- Landed cost: ~$70 (white-label BIA hardware + branding + fulfillment)
- Gross margin: ~$54 per unit (42%)
- Paired to one ChefHub account — cannot transfer without support review

### Two-Step Human Verification (prevents cat-on-scale fraud)

**Layer 1 — BIA (Bioelectrical Impedance Analysis)**
Built into scale hardware. Sends electrical current through body via foot electrodes.
Adult human body composition signature is completely distinct from a cat, child, or object.
Non-human readings rejected automatically before any camera check.

**Layer 2 — Passive Liveness Detection**
Phone camera SDK (Veriff or OLOID) runs background check during weigh-in.
Analyzes micro-movements, skin texture, and depth — confirms live human present.
No user action required. Cost: ~$0.10–$0.30 per weigh-in.

**Layer 3 — Active Liveness (competition submissions only)**
Blink/smile/head movement prompt. Takes 2–3 seconds.
Virtually impossible to fake with photo, video replay, or deepfake.
Cost: ~$0.20–$0.50 per competition submission.

**Layer 4 — Plausibility gates (app logic, $0 cost)**
- Weight floor: readings under 80 lbs rejected (eliminates pets and children)
- Plausibility gate: more than 3 lbs lost in 7 days → flagged for review
- Baseline lock: set at registration, cannot be reset without support review
- One scale per account
- Geography check: unusual device location flagged for review
- Top 1% weekly lb loss held for manual review before counting toward competition tally

### Database additions needed

```sql
-- Smart scale registrations
scale_registrations (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  viewer_id       uuid REFERENCES profiles NOT NULL UNIQUE,
  device_id       text NOT NULL,              -- hardware serial
  baseline_weight_lbs numeric(6,2) NOT NULL,  -- locked at registration
  registered_at   timestamptz DEFAULT now()
)

-- Weigh-in events
weigh_ins (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  viewer_id       uuid REFERENCES profiles NOT NULL,
  chef_id         uuid REFERENCES chefs,      -- which chef's community this counts toward
  weight_lbs      numeric(6,2) NOT NULL,
  lbs_lost        numeric(6,2),               -- vs previous weigh-in
  bia_signature   text,                       -- body composition fingerprint hash
  liveness_verified boolean DEFAULT false,
  liveness_provider text,                     -- 'veriff' | 'oloid'
  is_competition  boolean DEFAULT false,       -- true = active liveness check required
  is_flagged      boolean DEFAULT false,
  flag_reason     text,
  counted         boolean DEFAULT false,       -- false until review passes
  created_at      timestamptz DEFAULT now()
)

-- Monthly competition tallies
transformation_tallies (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  chef_id         uuid REFERENCES chefs NOT NULL,
  city            text NOT NULL,
  month           date NOT NULL,              -- first day of month
  total_lbs_lost  numeric(10,2) DEFAULT 0,
  participant_count integer DEFAULT 0,
  rank            integer,
  updated_at      timestamptz DEFAULT now(),
  UNIQUE(chef_id, month)
)

-- Platform-wide transformation clock
transformation_clock (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  total_lbs_lost  numeric(14,2) DEFAULT 0,   -- all-time platform total
  last_updated    timestamptz DEFAULT now()
)
```

### Legal requirements

- All competition recipes must be reviewed against government daily caloric intake guidelines
- Legal disclaimer required for all participants before first weigh-in
- Data is opt-in only — explicit consent at scale registration
- Privacy: weigh-in data encrypted at rest, never exposed in public APIs
- Clear disqualification policy published in terms of service

---

## Anti-Cheat & View Bot Defense

### Two cheating vectors

1. **View botting** — inflating live viewer counts with automated traffic
2. **Weight data manipulation** — submitting fraudulent weigh-in data

### Competition winner is determined by verified lbs lost — NOT raw viewer count

This is the primary structural defense. Botting viewers does not directly win the competition.
View count affects discoverability only.

### View bot detection layers

- **Registered Viewer Ratio (RVR):** Only verified, logged-in ChefHub accounts count toward
  competition-relevant metrics. Anonymous/unregistered views are excluded from scoring.
- **Behavioral signals via Mux telemetry:** Flag streams where:
  - Chat activity dramatically mismatches viewer count
  - Mass connection events at stream start (bot signature)
  - Zero player interactions (no volume changes, seeking, fullscreen)
- **Geography check:** Chef competing in Minneapolis with 90% viewers from unrelated regions → flagged
- **Engagement scoring:** Competition scoring weights real human actions:
  Recipe saves, bookings made, weigh-ins submitted — bots cannot do these
- **Published disqualification policy:** Clear rules, chef reporting mechanism,
  swift public disqualification. The threat of disqualification is itself a deterrent.

### Weight data integrity

- Two-step scale verification (BIA + liveness) — see Smart Scale section above
- Opt-in only: viewers must purchase scale and explicitly consent
- One scale per account — prevents multi-account abuse
- Statistical outlier review: top 1% weekly lb loss held for manual review
- Baseline cannot be reset to manufacture artificial loss
- Transformation Clock only updates after verified, non-flagged weigh-ins pass review

---

## Restream / Multistream Add-On

Multistream to external platforms is an **optional paid add-on** — not a default feature.

| Tier | Platforms | Chef pays | ChefHub wholesale |
|---|---|---|---|
| Starter | 3 platforms | $49/mo | Restream Business $199/mo flat |
| Pro | 5 platforms + 1080p | $69/mo | (same flat bill) |
| Max | 8 platforms + SRT | $129/mo | (same flat bill) |

- ChefHub pays ONE flat Restream Business plan bill ($199/mo)
- Charges each chef individually above that
- Break-even: ~4 chefs on Pro tier
- At 16 add-on chefs (20% of Y1 chefs): ~$905/mo gross profit
- Chefs with their own Restream accounts connect independently at no cost to ChefHub

---

## Database Schema (Supabase / Postgres)

### Core Tables

```sql
-- Users (extends Supabase auth.users)
profiles (
  id          uuid PRIMARY KEY REFERENCES auth.users,
  role        text CHECK (role IN ('viewer', 'chef', 'admin')) DEFAULT 'viewer',
  username    text UNIQUE NOT NULL,
  display_name text,
  avatar_url  text,
  bio         text,
  created_at  timestamptz DEFAULT now()
)

-- Chef-specific data
chefs (
  id              uuid PRIMARY KEY REFERENCES profiles,
  slug            text UNIQUE NOT NULL,
  tagline         text,
  cuisines        text[],
  location        text,
  base_rate       integer,                    -- cents
  is_verified     boolean DEFAULT false,
  is_approved     boolean DEFAULT false,
  stripe_account_id text,
  mux_stream_key  text,
  mux_stream_id   text,
  background_check_status text DEFAULT 'pending',
  servsafe_verified boolean DEFAULT false,
  restream_add_on text,                       -- null | 'starter' | 'pro' | 'max'
  rating          numeric(3,2),
  total_reviews   integer DEFAULT 0,
  follower_count  integer DEFAULT 0,
  created_at      timestamptz DEFAULT now()
)

-- Videos (VOD + live stream recordings)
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

-- Recipes
recipes (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  chef_id         uuid REFERENCES chefs NOT NULL,
  video_id        uuid REFERENCES videos,     -- optional linked video
  title           text NOT NULL,
  cuisine         text,
  prep_time_mins  integer,
  cook_time_mins  integer,
  servings        integer,
  ingredients     jsonb NOT NULL,             -- [{qty, unit, name}]
  steps           jsonb NOT NULL,             -- [{step_number, instruction}]
  tags            text[],
  access          text CHECK (access IN ('free', 'subscribers', 'paid')) DEFAULT 'free',
  price_cents     integer,
  is_competition  boolean DEFAULT false,      -- reviewed against caloric guidelines
  caloric_reviewed boolean DEFAULT false,
  published_at    timestamptz,
  created_at      timestamptz DEFAULT now()
)

-- Classes
classes (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  chef_id         uuid REFERENCES chefs NOT NULL,
  type            text CHECK (type IN ('live', 'recorded', 'in_person')),
  title           text NOT NULL,
  description     text,
  skill_level     text CHECK (skill_level IN ('beginner', 'intermediate', 'advanced', 'all')),
  scheduled_at    timestamptz,
  duration_mins   integer,
  location        text,                       -- for in_person
  max_students    integer,
  tags            text[],
  published_at    timestamptz,
  created_at      timestamptz DEFAULT now()
)

-- Class ticket tiers
class_tickets (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  class_id        uuid REFERENCES classes NOT NULL,
  name            text NOT NULL,              -- 'General', 'VIP'
  description     text,
  price_cents     integer NOT NULL,
  quantity        integer,                    -- null = unlimited
  sold_count      integer DEFAULT 0
)

-- Merch listings
merch (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  chef_id         uuid REFERENCES chefs NOT NULL,
  fulfillment     text CHECK (fulfillment IN ('printful', 'external')),
  product_type    text,                       -- 'apron', 'tshirt', 'mug', 'cookbook'
  title           text NOT NULL,
  description     text,
  price_cents     integer NOT NULL,
  external_url    text,                       -- for external fulfillment
  image_urls      text[],
  tags            text[],
  variants        jsonb,                      -- [{size, stock, price_adj_cents}]
  published_at    timestamptz,
  created_at      timestamptz DEFAULT now()
)

-- Platform subscriptions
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

-- Chef channel subscriptions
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

-- Content unlocks
content_unlocks (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  viewer_id       uuid REFERENCES profiles NOT NULL,
  video_id        uuid REFERENCES videos NOT NULL,
  stripe_payment_intent_id text UNIQUE NOT NULL,
  amount_cents    integer NOT NULL,
  created_at      timestamptz DEFAULT now(),
  UNIQUE(viewer_id, video_id)
)

-- Tips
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

-- In-home bookings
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

-- Popup events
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

-- Popup tickets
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

-- Cook-along kit orders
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

-- Follows
follows (
  viewer_id   uuid REFERENCES profiles NOT NULL,
  chef_id     uuid REFERENCES chefs NOT NULL,
  created_at  timestamptz DEFAULT now(),
  PRIMARY KEY (viewer_id, chef_id)
)

-- Reviews
reviews (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id  uuid REFERENCES bookings UNIQUE NOT NULL,
  reviewer_id uuid REFERENCES profiles NOT NULL,
  reviewee_id uuid REFERENCES profiles NOT NULL,
  rating      integer CHECK (rating BETWEEN 1 AND 5) NOT NULL,
  body        text,
  created_at  timestamptz DEFAULT now()
)

-- Smart scale (see Transformation Challenge section)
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

## Revenue Rates (Source of Truth)

| Stream | ChefHub Cut | Chef Gets | Notes |
|---|---|---|---|
| ChefHub Premium | 100% of $9–$13/mo | — | Platform subscription |
| Chef Channel Sub | 30% | 70% of $5–$9/mo | Stripe Connect transfer |
| Live Tips | 12% | 88% | Stripe Connect transfer |
| In-home Booking | 15–20% | 80–85% | Stripe Connect transfer |
| Popup Ticket | 6–8% | 92–94% | Stripe Connect transfer |
| Cook-Along Kit Fee | $5.09 net | $0.90 royalty | $5.99 total kit fee |
| Meal Delivery Referral | 18–22% of order | — | DoorDash/Instacart referral |
| Ingredient Delivery Referral | 8–10% of order | — | Instacart referral |
| Restream Add-on (Starter) | $49 − $39 wholesale = $10/mo | — | Chef pays ChefHub |
| Restream Add-on (Pro) | $69 − share of $199 flat | — | Chef pays ChefHub |
| Smart Scale | ~$54/unit gross margin | — | $129 retail − ~$75 landed |

---

## Authentication & Authorization Rules

```
Public (no auth):
  - View homepage, watch page, chef profile public info
  - View free video content
  - Browse popups

Viewer (authed, role = 'viewer'):
  - Subscribe to platform or chef channels
  - Tip chefs
  - Unlock craft tier content
  - Book in-home dinners (requires ID verification via Stripe Identity before first booking)
  - Purchase popup tickets, class tickets
  - Order cook-along kits
  - Follow chefs
  - Register smart scale, submit weigh-ins (opt-in)

Chef (authed, role = 'chef', is_approved = true):
  - Everything a viewer can do
  - Access Chef Studio (/studio/*)
  - Go live (requires mux_stream_key)
  - Upload VOD, recipes, classes, merch
  - Create popups
  - Set availability and rates
  - View earnings dashboard
  - Receive Stripe Connect payouts
  - Opt into Restream add-on

Admin (authed, role = 'admin'):
  - Everything above
  - Approve/reject chef applications
  - Review flagged weigh-ins
  - Manage Transformation Challenge
  - View platform analytics
  - Feature/boost popups
```

### Row Level Security (Supabase RLS) — Key Rules

- `profiles`: Users can read all, update only their own
- `chefs`: Public read for approved chefs only; chefs update their own row
- `videos`: Free videos public read; paid tiers check unlock/subscription before read
- `recipes`: Free recipes public read; paid/subscriber recipes check access
- `bookings`: Viewers see their own; chefs see bookings assigned to them
- `channel_subscriptions`: Viewer sees their own; chef sees subs for their channel
- `tips`: Viewer sees their own; chef sees tips received
- `weigh_ins`: Viewer sees their own only — body data is private
- `scale_registrations`: Viewer sees their own only
- `transformation_tallies`: Public read (aggregate, not personal data)
- `merch`: Public read for published listings

---

## Stripe Configuration

### Products to Create

```
1. ChefHub Premium              → recurring, $9/mo and $13/mo price IDs
2. Chef Channel Subscription    → recurring, created per-chef ($5–$9/mo)
3. Craft Tier Unlock            → one-time payment intent
4. Tip                          → one-time payment intent
5. In-Home Booking Deposit      → one-time payment intent
6. Popup Ticket                 → one-time payment intent or Stripe Checkout
7. Class Ticket                 → one-time payment intent
8. Cook-Along Kit Fee           → one-time payment intent
9. Restream Add-on              → recurring, per tier ($49/$69/$129/mo)
```

### Stripe Connect (for chef payouts)

- Use Express accounts for chefs
- All payments through ChefHub's Stripe account
- Transfer to chef after ChefHub fee using `transfer_data`
- Webhooks: `payment_intent.succeeded`, `invoice.paid`, `customer.subscription.deleted`,
  `account.updated` (Connect)

---

## Key API Routes

```
POST /api/stripe/create-subscription       → ChefHub Premium or channel sub
POST /api/stripe/create-payment-intent     → tips, unlocks, bookings, tickets
POST /api/stripe/create-connect-account    → chef onboarding
POST /api/webhooks/stripe                  → all Stripe events (verify signature)
POST /api/webhooks/mux                     → stream start/end, asset ready (verify signature)
POST /api/mux/create-stream                → chef starts live session
POST /api/mux/end-stream                   → chef ends live session
POST /api/bookings/create                  → new booking request
POST /api/bookings/[id]/confirm            → chef confirms booking
POST /api/checkr/initiate                  → start chef background check
POST /api/noonlight/session                → start safety session for booking
POST /api/weigh-in/submit                  → submit verified weigh-in data
POST /api/weigh-in/verify-liveness         → liveness check result from SDK
GET  /api/chef/[slug]/access               → check viewer's access level for chef content
GET  /api/transformation/clock             → platform-wide total lbs lost
GET  /api/transformation/leaderboard       → monthly city leaderboard
```

---

## Mux Integration

- Chefs stream via OBS or browser to Mux RTMP endpoint
- Stream key stored in `chefs.mux_stream_key` — encrypted at rest
- On stream end, Mux creates VOD asset automatically
- Use `@mux/mux-player-react` for all video playback
- `mux_playback_id` stored on `videos` table after asset is ready
- Webhook `video.asset.ready` → update video record, set `published_at`
- Verify all Mux webhooks using Mux signing secret before processing

---

## OWASP Top 10 — Security Requirements

These apply to **every part of the app** — auth, studio, streaming, payments, smart scale,
Transformation Challenge, and admin. Non-negotiable.

### A01 — Broken Access Control

- Every API route and server action must verify the authenticated user has permission
- Chefs can only edit their own content, streams, recipes, classes, and merch
- Viewers can only see their own weigh-ins, bookings, orders, and subscriptions
- Admin routes protected with explicit `role = 'admin'` check — never infer from UI
- Supabase RLS must be enabled on every table — never rely on application-layer checks alone
- CORS: explicitly define allowed origins — no wildcard `*` in production
- Default-deny: if a permission is not explicitly granted, deny
- No direct object references (UUIDs in URLs) without ownership verification on the server
- Chef studio routes (`/studio/*`) must verify `role = 'chef'` AND `is_approved = true`

### A02 — Cryptographic Failures

- All traffic must use TLS 1.2+ — enforce HTTPS, no HTTP fallback anywhere
- Passwords handled by Supabase Auth (bcrypt) — never roll your own password hashing
- Weigh-in body data and BIA signatures must be encrypted at rest (Supabase column encryption)
- Mux stream keys stored encrypted in `chefs.mux_stream_key` — decrypt only server-side
- All API keys (Mux, Stripe, Checkr, Noonlight, Restream, liveness SDK) in environment
  variables — never committed to git, never exposed to client
- JWTs issued by Supabase — use as-is, never re-sign or modify
- Liveness session tokens must be single-use, cryptographically random, and short-lived

### A03 — Injection

- All Supabase queries use the SDK's parameterized query builder — never string concatenation
- Input validation with Zod on all API routes and server actions
- Sanitize all user-supplied HTML with DOMPurify before rendering (recipe descriptions,
  bio text, class descriptions — anything that might contain markup)
- File uploads (thumbnails, merch photos): validate MIME type AND file signature (magic bytes),
  not just extension; enforce size limits (10MB images, 4GB video)
- Store uploaded files in Supabase Storage outside the web root — serve via signed URLs or CDN
- Chef bio, recipe descriptions, stream titles: strip and encode special characters before
  storing; never trust client-submitted HTML

### A04 — Insecure Design

- Transformation Challenge fraud prevention is designed in from day one (BIA + liveness)
  — not added later as a patch
- Weigh-in data is immutable once submitted and verified — no editing after the fact
- Stream keys are regeneratable by the chef and invalidated immediately on regeneration
- Chef accounts require email verification before accessing Studio or going live
- Rate limiting required on: login attempts, weigh-in submissions, stream start events,
  tip sending, recipe publish, signup
- Sensitive operations (payout requests, account deletion, stream key regeneration)
  require re-authentication (Supabase `reauthenticate()`)
- Competition leaderboard uses only `counted = true` weigh-ins — flagged data never counts
- Smart scale device binding is enforced server-side, not just client-side

### A05 — Security Misconfiguration

- Remove all sample data, test accounts, and debug routes before any public deployment
- Error messages shown to users must never expose stack traces, Supabase errors,
  internal paths, or table names
- Required HTTP security headers on every response (add in `next.config.js` headers):
  ```
  Strict-Transport-Security: max-age=31536000; includeSubDomains; preload
  X-Content-Type-Options: nosniff
  X-Frame-Options: DENY
  Content-Security-Policy: default-src 'self'; [extend per feature]
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=()
  ```
- Supabase anon key is public by design — RLS is the security layer, not key secrecy
- Service role key must NEVER be exposed to the client or committed to git
- Disable Supabase auth email enumeration in project settings
- Dev/staging environments must not be publicly accessible without auth

### A06 — Vulnerable and Outdated Components

- Run `npm audit` before every deployment — fix critical and high severity findings
- Pin all production dependency versions in `package.json` (no loose `^` in critical deps)
- Third-party SDKs (Mux player, Stripe.js, Supabase, liveness SDK) reviewed on each update
- Enable Dependabot on the GitHub repo for automated dependency alerts
- Keep `node_modules` out of git — never commit it
- Do not add dependencies without evaluating their security posture

### A07 — Identification and Authentication Failures

- Authentication handled by Supabase Auth — do not roll custom auth logic
- MFA must be available for chef accounts; required before first payout request
- Supabase session tokens expire per project settings — do not extend beyond recommended
- Server-side session invalidation on signout — call `supabase.auth.signOut()` server-side
- Account lockout: Supabase handles rate limiting on auth attempts — verify it is enabled
  in project settings
- Password reset tokens: single-use, handled by Supabase — do not build custom reset flow
- Liveness verification tokens for weigh-ins: single-use, tied to specific weigh-in event ID,
  expire after 5 minutes
- Chef studio access: verify both Supabase session AND `role = 'chef'` AND `is_approved = true`
  on every studio route — do not cache authorization decisions

### A08 — Software and Data Integrity Failures

- Stripe webhooks: verify `stripe-signature` header using `stripe.webhooks.constructEvent()`
  before processing any event — reject unverified webhooks with 400
- Mux webhooks: verify using Mux webhook signing secret — reject unverified with 400
- Liveness SDK callbacks: verify SDK-provided signature before trusting result
- Weigh-in data from scale app: cryptographically signed by device before transmission;
  verify signature server-side before accepting
- CI/CD: require at least one code review approval before merging to main
- Never accept unsigned or unverified build artifacts in deployment pipeline
- Lock `package-lock.json` to exact versions — commit it to git

### A09 — Security Logging and Monitoring

Log all of the following — send to structured logging (Vercel logs + Supabase logs at minimum):

**Auth events:** signup, signin, signout, failed attempts, password reset, MFA events  
**Chef actions:** studio access, go-live start/end, content publish, stream key regeneration,
payout requests  
**Payment events:** all Stripe webhook events, payment successes and failures  
**Weigh-in events:** submission, BIA result, liveness result, flag triggers, manual review outcomes  
**Competition events:** tally updates, disqualification actions, leaderboard changes  
**Admin actions:** chef approvals/rejections, flagged content reviews, user management  
**Security events:** RLS policy violations, rate limit hits, invalid webhook signatures,
unusual access patterns  

**Never log:** plaintext passwords, full card numbers, weigh-in body composition raw data,
Supabase service role key, Mux stream keys, liveness session tokens  

Alert on: multiple failed logins from same IP, abnormal weigh-in patterns,
stream key exposure attempts, repeated RLS denials from same user  

Retain logs: minimum 90 days

### A10 — Server-Side Request Forgery (SSRF)

- Any feature fetching a user-supplied URL (chef's external merch store link, webhook URLs)
  must validate against an allowlist of permitted domains
- Instacart/DoorDash/Restream/Mux/Stripe/Checkr/Noonlight APIs must only be called
  server-side — never expose API keys or internal service URLs to the browser client
- Block requests to private IP ranges from any user-supplied URL:
  `10.x.x.x`, `172.16.x.x–172.31.x.x`, `192.168.x.x`, `127.0.0.1`, `169.254.x.x`, `::1`
- External merch URLs: validate that the domain is not an internal address before storing
- Webhook URLs configured by chefs (if implemented): validate against allowlist before saving

---

## Component Conventions

- Server components by default — add `'use client'` only when needed (event handlers, hooks)
- Payment: single shared `<PaymentModal mode="subscribe|tip|unlock|book|order|ticket|class" />`
- All monetary values stored and passed as **cents (integers)**
  Display: `(cents / 100).toFixed(2)` — never do math on formatted strings
- Never store card details — all payment via Stripe Elements
- Loading: use Suspense + skeleton components, not spinners
- Error boundaries on all payment flows and studio actions
- TypeScript strict mode — no `any`
- Use Zod for all API request/response validation
- Use React Hook Form for all forms
- All database queries through `lib/supabase/` — no direct Supabase calls in components
- All Stripe calls through `lib/stripe/` — never import Stripe directly in components
- Dates: store UTC, convert to local time only in UI layer
- Slugs: auto-generated from chef display name, must be unique

---

## Environment Variables

```bash
# Supabase
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=          # server-side only, never expose to client

# Stripe
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=
STRIPE_SECRET_KEY=
STRIPE_WEBHOOK_SECRET=

# Mux
MUX_TOKEN_ID=
MUX_TOKEN_SECRET=
MUX_WEBHOOK_SIGNING_SECRET=
NEXT_PUBLIC_MUX_ENV_KEY=

# Checkr
CHECKR_API_KEY=

# Noonlight
NOONLIGHT_API_KEY=

# Resend
RESEND_API_KEY=

# Restream (for multistream add-on)
RESTREAM_CLIENT_ID=
RESTREAM_CLIENT_SECRET=

# Liveness (Veriff or OLOID)
LIVENESS_API_KEY=
LIVENESS_WEBHOOK_SECRET=

# App
NEXT_PUBLIC_APP_URL=https://chefhub.com
```

---

## MVP Build Order

**Phase 1 — Foundation** ✅ DONE
- Next.js scaffold + Tailwind config
- Supabase auth (sign up, sign in)
- Homepage, watch/browse pages
- Chef profile page (public)
- Core UI components

**Phase 2 — Chef Studio** ← BUILD THIS NEXT
- Studio sidebar layout + navigation
- Content library page (grid + stats)
- Upload flows: recipe, class, merch (see Studio UI spec above)
- Schedule queue
- Go Live page (setup + control room)
- Mux live stream integration

**Phase 3 — Video & Content**
- Mux VOD player component
- Watch single video page (full)
- Craft tier access gating
- Recipe display page

**Phase 4 — Monetization**
- Stripe Connect chef onboarding
- ChefHub Premium subscription
- Chef channel subscriptions
- Tips
- Content unlocks

**Phase 5 — Bookings & Events**
- In-home booking flow
- Noonlight safety integration
- Popup creation + ticket sales
- Class creation + ticket sales
- Cook-along kit orders

**Phase 6 — Transformation Challenge**
- Smart scale registration flow
- Weigh-in submission + BIA verification
- Liveness detection SDK integration
- Competition tally system
- Transformation Clock display component
- Monthly leaderboard page

**Phase 7 — Trust & Operations**
- Checkr background check integration
- Review system
- Admin dashboard
- Chef earnings dashboard
- Restream add-on management

---

## DO NOT

- Do not store secrets in code — use environment variables
- Do not use `eval()` or `innerHTML` with user-supplied content
- Do not skip server-side validation because client-side exists
- Do not deploy with `console.log` containing sensitive data
- Do not use `SELECT *` — always name columns explicitly in Supabase queries
- Do not commit directly to `main` — all changes via pull request with review
- Do not invent financial figures — all financial data comes from `ChefHub_Financials_Final.xlsx`
- Do not expose `SUPABASE_SERVICE_ROLE_KEY` to the client under any circumstances
- Do not process a Stripe or Mux webhook without verifying its signature first
- Do not accept weigh-in data without server-side BIA and liveness verification
- Do not hardcode Tailwind colors inline — use the design token names from `tailwind.config.ts`
- Do not use `any` in TypeScript — use proper types or `unknown` with type guards

---

*Last updated: March 2026*
