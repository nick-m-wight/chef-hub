# ChefHub — CLAUDE.md

This file is the primary instruction set for Claude Code working on the ChefHub platform.
Read this entire file before writing any code or making any changes.

---

## What ChefHub Is

ChefHub is a culinary platform that connects chefs with audiences through multiple revenue streams.
Think Twitch meets Airbnb for food. Chefs build audiences through live streaming, then monetize
through subscriptions, tips, in-home private dinners, popup events, and cook-along ingredient kits.

**Tagline:** "Be the fire that brings us together."

**Three user types:** Viewers, Chefs, Admins.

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
chefhub/
├── app/
│   ├── (public)/               # No auth required
│   │   ├── page.tsx            # Homepage
│   │   ├── watch/page.tsx      # Browse/discover chefs
│   │   └── chef/[slug]/        # Chef profile + channel
│   │       ├── page.tsx
│   │       └── layout.tsx
│   ├── (auth)/                 # Auth pages
│   │   ├── sign-in/page.tsx
│   │   └── sign-up/page.tsx
│   ├── (viewer)/               # Viewer dashboard (authed)
│   │   ├── dashboard/page.tsx
│   │   ├── library/page.tsx    # Unlocked content
│   │   └── bookings/page.tsx
│   ├── (chef)/                 # Chef dashboard (authed + chef role)
│   │   ├── studio/page.tsx     # Stream management
│   │   ├── earnings/page.tsx
│   │   └── popups/page.tsx
│   ├── (admin)/                # Admin panel (authed + admin role)
│   │   └── dashboard/page.tsx
│   └── api/
│       ├── webhooks/stripe/route.ts
│       ├── webhooks/mux/route.ts
│       └── [other API routes]
├── components/
│   ├── ui/                     # Primitives (Button, Badge, Modal, Input)
│   ├── chef/                   # Chef-specific components
│   ├── stream/                 # Video/streaming components
│   ├── payment/                # Payment modal and forms
│   └── layout/                 # Nav, Footer, PageShell
├── lib/
│   ├── supabase/
│   │   ├── client.ts           # Browser client
│   │   ├── server.ts           # Server client
│   │   └── middleware.ts       # Auth middleware
│   ├── stripe/
│   │   ├── client.ts
│   │   └── products.ts         # Product/price ID constants
│   ├── mux/
│   │   └── client.ts
│   └── utils.ts
├── types/
│   └── database.ts             # Generated Supabase types
└── CLAUDE.md                   # This file
```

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
  slug            text UNIQUE NOT NULL,       -- URL: /chef/[slug]
  tagline         text,
  cuisines        text[],
  location        text,
  base_rate       integer,                    -- cents, e.g. 28000 = $280
  is_verified     boolean DEFAULT false,
  is_approved     boolean DEFAULT false,      -- admin approval gate
  stripe_account_id text,                     -- Stripe Connect account
  mux_stream_key  text,
  mux_stream_id   text,
  background_check_status text DEFAULT 'pending',
  servsafe_verified boolean DEFAULT false,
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
  price_cents     integer,                    -- for paid tiers
  published_at    timestamptz,
  created_at      timestamptz DEFAULT now()
)

-- Platform subscriptions (ChefHub Premium)
platform_subscriptions (
  id                    uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  viewer_id             uuid REFERENCES profiles NOT NULL,
  stripe_subscription_id text UNIQUE NOT NULL,
  stripe_customer_id    text NOT NULL,
  status                text NOT NULL,        -- active, canceled, past_due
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

-- Content unlocks (craft tiers — one-time purchases)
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
  stream_id       uuid REFERENCES videos,    -- optional, which stream during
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
  - Purchase popup tickets
  - Order cook-along kits (requires platform or channel subscription)
  - Follow chefs

Chef (authed, role = 'chef', is_approved = true):
  - Everything a viewer can do
  - Access chef dashboard / studio
  - Go live (requires Mux stream key)
  - Upload VOD content
  - Create popups
  - Set availability and rates
  - View earnings dashboard
  - Receive Stripe Connect payouts

Admin (authed, role = 'admin'):
  - Everything above
  - Approve/reject chef applications
  - View platform analytics
  - Feature/boost popups
  - Manage users
```

### Row Level Security (Supabase RLS) — Key Rules

- `profiles`: Users can read all, update only their own
- `chefs`: Public read for approved chefs, chefs update their own
- `videos`: Free videos public read; paid tier videos — check unlock/subscription
- `bookings`: Viewers see their own, chefs see bookings for them
- `channel_subscriptions`: Viewer sees their own, chef sees for their channel
- `tips`: Viewer sees their own, chef sees received tips
- `kit_orders`: Viewer sees their own only

---

## Stripe Configuration

### Products to Create

```
1. ChefHub Premium              → recurring, $9/mo and $13/mo price IDs
2. Chef Channel Subscription    → recurring, created per-chef ($5–$9/mo)
3. Craft Tier Unlock            → one-time payment intent (not a product)
4. Tip                          → one-time payment intent
5. In-Home Booking Deposit      → one-time payment intent
6. Popup Ticket                 → one-time payment intent or Stripe Checkout
7. Cook-Along Kit Fee           → one-time payment intent
```

### Stripe Connect (for chef payouts)

- Use **Express accounts** for chefs
- All payments go through ChefHub's Stripe account
- Transfer to chef after ChefHub fee using `transfer_data` or manual transfers
- Webhooks needed: `payment_intent.succeeded`, `invoice.paid`, `customer.subscription.deleted`

---

## Key API Routes

```
POST /api/stripe/create-subscription       → ChefHub Premium or channel sub
POST /api/stripe/create-payment-intent     → tips, unlocks, bookings, tickets
POST /api/stripe/create-connect-account    → chef onboarding
POST /api/webhooks/stripe                  → all Stripe events
POST /api/webhooks/mux                     → stream start/end, asset ready
POST /api/mux/create-stream                → chef starts a live session
POST /api/bookings/create                  → new booking request
POST /api/bookings/[id]/confirm            → chef confirms booking
POST /api/checkr/initiate                  → start chef background check
POST /api/noonlight/session                → start safety session for booking
GET  /api/chef/[slug]/access               → check viewer's access level
```

---

## Mux Integration

- Chefs stream via OBS or similar to a Mux live stream RTMP endpoint
- On stream end, Mux creates a VOD asset automatically
- Use Mux Player (`@mux/mux-player-react`) for all video playback
- `mux_playback_id` stored on the `videos` table after asset is ready
- Mux webhook `video.asset.ready` → update video record, set published_at

---

## Component Conventions

- Server components by default — add `'use client'` only when needed (event handlers, hooks)
- Payment modal is a single shared component: `<PaymentModal mode="subscribe|tip|unlock|book|order|ticket" />`
- All monetary values stored and passed as **cents (integers)**. Display layer converts: `(cents / 100).toFixed(2)`
- Never store card details — all payment handled by Stripe Elements
- Loading states: use Suspense + skeleton components, not spinners
- Error boundaries on all payment flows

---

## Environment Variables

```bash
# Supabase
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=

# Stripe
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=
STRIPE_SECRET_KEY=
STRIPE_WEBHOOK_SECRET=

# Mux
MUX_TOKEN_ID=
MUX_TOKEN_SECRET=
NEXT_PUBLIC_MUX_ENV_KEY=

# Checkr
CHECKR_API_KEY=

# Noonlight
NOONLIGHT_API_KEY=

# Resend
RESEND_API_KEY=

# App
NEXT_PUBLIC_APP_URL=https://chefhub.com
```

---

## Code Style Rules

- TypeScript strict mode — no `any`
- Use Zod for all API request validation
- Use React Hook Form for all forms
- Prefer `async/await` over `.then()`
- All database queries go through `lib/supabase/` — no direct Supabase calls in components
- All Stripe calls go through `lib/stripe/` — never import Stripe directly in components
- Money amounts: always in cents in the DB and API; convert to dollars only in the UI layer
- Dates: always store as UTC; convert to local time in UI only
- Slugs: auto-generated from chef display name, must be unique
- Image uploads: Supabase Storage, return public URL

---

## MVP Build Order

Build in this sequence. Each phase is independently deployable.

**Phase 1 — Foundation**
1. Next.js scaffold + Tailwind config with design tokens
2. Supabase schema migration + RLS policies
3. Auth flows (sign up, sign in, role assignment)
4. Public chef profile page (read-only)
5. Watch/browse page with static data

**Phase 2 — Video**
6. Mux integration (live stream player + VOD player)
7. Chef studio (go-live button, stream key display)
8. Video upload + VOD library

**Phase 3 — Monetization**
9. Stripe Connect onboarding for chefs
10. ChefHub Premium subscription
11. Chef channel subscriptions
12. Tips
13. Craft tier content unlocks (one-time payments)

**Phase 4 — Bookings & Events**
14. In-home booking flow (request, confirm, deposit)
15. Noonlight safety integration
16. Popup creation + ticket sales
17. Cook-along kit orders (DoorDash/Instacart referral)

**Phase 5 — Trust & Operations**
18. Checkr background check integration
19. Review system
20. Admin dashboard
21. Chef earnings dashboard

---

## Reference UI

The prototype lives at `/prototype/chefhub_app.html` — a single-file HTML/CSS/JS mock of all three
main pages (Homepage, Watch, Chef Profile). Use it as the visual reference for all UI work.
Do not copy its CSS directly — re-implement using Tailwind with the design tokens above.

---

*Last updated: March 2026*
