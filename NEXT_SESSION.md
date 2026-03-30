# ChefHub — Next Session Instructions
## Build this next — reads alongside CLAUDE.md

This file is a session-specific task list. CLAUDE.md is the source of truth for all architecture,
schema, security rules, and conventions. Read CLAUDE.md first, then execute these tasks in order.

---

## What's been built (do not rebuild)

### Quest World — COMPLETE ✅
- `/quest` — fullscreen 3-column RPG layout: Guild Hall / World Map / Quest Log
- `/quest/character` — Equipment Rack with 4-tab item grid (Knives/Cookware/Tools/Appliances)
- 20 XP-unlockable cooking items seeded in DB (common → legendary)
- Real cooking skill quests replace passive quests (dice onion, sear protein, build pan sauce, etc.)
- Chef-tagged quests drive `chef_engagement_events` → `chef_visibility_scores`
- Guild Hall shows followed chefs sorted by viewer engagement, trending bar from visibility score
- Player HUD strip shows equipped item icons
- XP toasts on quest completion
- `GameNav` shared site nav — Kitchen link, active state per page
- DB: `items`, `player_inventory`, `player_equipment`, `chef_engagement_events`, `chef_visibility_scores`
- DB: `quest_progress`, `xp_ledger`, `daily_quests` (with `quest_type`, `chef_id`, `technique_item_slug`)
- All API routes: `/api/quest/complete`, `/api/quest/daily`, `/api/quest/progress`,
  `/api/quest/equipment`, `/api/quest/inventory`, `/api/quest/items`, `/api/quest/unlock-check`

### Merch Store — COMPLETE ✅
- `/shop` public page with product grid, filter bar, cart drawer
- `partner_listings` and `partner_clicks` tables (pending DB migration — see Task 1 below)
- Studio merch import modal (`import-listing.tsx`)

---

## ⚠️ CORE PRINCIPLE — Security first, always

Quest XP is server-validated. Never trust client for XP amounts.
RLS on every table. Service role key in API routes only, never client-side.
15% merch fee — use `Math.round(price_cents * 0.85)` in all Stripe transfer_data.

---

## Remaining Tasks

### Task 1 — Partner listing DB migrations (run in Supabase SQL editor)

These tables have NOT been migrated yet:

```sql
ALTER TABLE merch ADD COLUMN IF NOT EXISTS tag_label text;
ALTER TABLE merch ADD COLUMN IF NOT EXISTS is_featured boolean NOT NULL DEFAULT false;

CREATE TABLE IF NOT EXISTS partner_listings (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  imported_by     uuid REFERENCES profiles(id) NOT NULL,
  title           text NOT NULL,
  description     text,
  brand           text NOT NULL,
  brand_slug      text NOT NULL,
  category        text CHECK (category IN ('apparel','cookware','knives','pantry','books','appliances','tools','other')) NOT NULL,
  price_cents     integer NOT NULL CHECK (price_cents > 0),
  image_url       text,
  product_url     text NOT NULL,
  tags            text[],
  is_featured     boolean NOT NULL DEFAULT false,
  tag_label       text,
  status          text CHECK (status IN ('pending_review','active','archived')) NOT NULL DEFAULT 'pending_review',
  click_count     integer NOT NULL DEFAULT 0,
  imported_at     timestamptz NOT NULL DEFAULT now(),
  reviewed_by     uuid REFERENCES profiles(id),
  reviewed_at     timestamptz
);

CREATE TABLE IF NOT EXISTS partner_clicks (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  listing_id  uuid REFERENCES partner_listings(id) NOT NULL,
  viewer_id   uuid REFERENCES profiles(id),
  session_id  text,
  clicked_at  timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE partner_listings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Active listings public" ON partner_listings FOR SELECT USING (status = 'active');
CREATE POLICY "Admins manage all" ON partner_listings FOR ALL USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'));
CREATE POLICY "Chefs can import" ON partner_listings FOR INSERT WITH CHECK (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('chef', 'admin')));

ALTER TABLE partner_clicks ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can log click" ON partner_clicks FOR INSERT WITH CHECK (true);
CREATE POLICY "Admins read clicks" ON partner_clicks FOR SELECT USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'));
```

### Task 2 — Public merch store `/shop`

Visual reference: `C:\Users\wight\Desktop\mcp\chefhub\files\research\chefhub_merch_store.html`

Files needed:
- `app/api/shop/route.ts` — GET paginated merged product list (chef merch + active partner listings)
- `app/api/shop/click/[id]/route.ts` — POST click tracking (anon ok)
- `components/shop/product-card.tsx` — unified card for chef merch + partner listings
- `components/shop/shop-filter-bar.tsx` — source + category + sort filters
- `components/shop/cart-drawer.tsx` — chef merch only, Stripe 85/15 split
- `app/(public)/shop/page.tsx` — viewer-facing only, no import UI
- `app/(public)/shop/loading.tsx`

SSRF allowlist (server-side only): amazon.com, shopify.com, myshopify.com, etsy.com,
williams-sonoma.com, madeincookware.com, hedleyandbennett.com, allclad.com, staub-online.com,
wusthof.com, global-knife.com, brightlandolive.com, diasporaco.com, burlapandbarrel.com, instantpot.com.
Block private IPs: 10.x, 172.16–31.x, 192.168.x, 127.0.0.1, 169.254.x.

### Task 3 — Studio Merch import

- `components/studio/import-listing.tsx` — URL + CSV import modal (Studio only, never public)
- `app/api/studio/import-listing/url/route.ts` — chef/admin only
- `app/api/studio/import-listing/csv/route.ts` — admin only
- Update `app/(chef)/studio/merch/page.tsx` — add import button + partner listings section

### Task 4 — Business Control Panel `/admin/controls`

Visual reference: `C:\Users\wight\Desktop\mcp\chefhub\files\research\chefhub_control_panel.html`

UI only for now — no DB persistence yet.
Base projections: BASE_CHEFS=[80,300,750,1500,3000], BASE_VIEWERS=[5000,25000,80000,200000,450000]

### Task 5 — Fix About page earnings grid

```typescript
[
  { label: "Tips",          pct: "88%" },
  { label: "Channel subs",  pct: "70%" },
  { label: "Merch",         pct: "85%" },
  { label: "Bookings",      pct: "80–85%" },
  { label: "Popup tickets", pct: "92–94%" },
  { label: "Classes",       pct: "88–92%" },
]
```

### Task 6 — Chef Recruitment Pipeline (feature/chef-onboarding-pipeline)

⚠️ Build on a fresh branch off main AFTER Tasks 1–5 are merged:
```bash
git checkout main
git merge dev
git push origin main
git checkout -b feature/chef-onboarding-pipeline
```

Add these to `.env.local` and `.env.example` before starting:
```
BLAND_AI_API_KEY=
ANTHROPIC_API_KEY=
```

#### 6a — DB migration (run in Supabase SQL editor first)

```sql
CREATE TABLE IF NOT EXISTS chef_applications (
  id                    uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  -- Identity
  full_name             text NOT NULL,
  email                 text NOT NULL,
  location              text NOT NULL,
  cuisine_types         text[] NOT NULL,
  -- Services the applicant wants to offer
  offers_streaming      boolean NOT NULL DEFAULT false,
  offers_in_home        boolean NOT NULL DEFAULT false,
  offers_popup          boolean NOT NULL DEFAULT false,
  -- Social handles (from form)
  instagram_handle      text,
  tiktok_handle         text,
  youtube_handle        text,
  -- OAuth tokens (from social connect step — server-side only, never expose to client)
  instagram_access_token  text,
  tiktok_access_token     text,
  youtube_access_token    text,
  -- Social stats snapshot (populated by Claude scoring step)
  social_stats          jsonb,
  -- AI fit score (0–100, generated by Claude API)
  fit_score             integer CHECK (fit_score >= 0 AND fit_score <= 100),
  fit_score_breakdown   jsonb,  -- { content_quality, engagement_rate, niche_fit, consistency }
  -- Bland.ai qualification call
  bland_call_id         text,
  bland_call_status     text CHECK (bland_call_status IN ('pending','completed','no_answer','failed')),
  bland_call_transcript text,
  bland_call_outcome    text CHECK (bland_call_outcome IN ('qualified','unqualified','needs_review')),
  -- Checkr background check
  checkr_candidate_id   text,
  checkr_report_id      text,
  checkr_status         text CHECK (checkr_status IN ('pending','clear','consider','suspended','dispute')),
  -- Pipeline stage
  stage                 text CHECK (stage IN (
    'discovered',   -- sourced via PhantomBuster / outbound
    'applied',      -- submitted application form
    'scored',       -- Claude fit score generated
    'called',       -- Bland.ai call completed
    'checked',      -- Checkr report returned
    'approved',     -- founder approved → inserted into chefs table
    'declined'      -- declined at any stage
  )) NOT NULL DEFAULT 'applied',
  decline_reason        text,
  -- Founder approval (your irreducible step)
  reviewed_by           uuid REFERENCES profiles(id),
  reviewed_at           timestamptz,
  -- Timestamps
  created_at            timestamptz NOT NULL DEFAULT now(),
  updated_at            timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE chef_applications ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins manage all" ON chef_applications FOR ALL USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'));
-- No public read — applications are internal only
```

#### 6b — Public chef application form

- `app/(public)/apply/page.tsx` — 3-step form: Basic Info → Connect Socials → Services Offered
- `app/(public)/apply/loading.tsx`
- `components/apply/step-basic-info.tsx` — name, email, location, cuisine types
- `components/apply/step-social-connect.tsx` — OAuth buttons for Instagram, TikTok, YouTube
- `components/apply/step-services.tsx` — checkbox: Streaming / In-Home / Popup
- `app/api/apply/route.ts` — POST: validates with Zod, inserts `chef_applications` row at stage `applied`, triggers Claude scoring (fire-and-forget)

#### 6c — Claude API scoring

- `app/api/admin/recruitment/score/[id]/route.ts` — admin only, POST
  - Reads social_stats from `chef_applications`
  - Calls Anthropic API (claude-sonnet-4-6) with scoring prompt
  - Prompt evaluates: content quality, engagement rate, niche fit, posting consistency
  - Returns JSON: `{ total: number, breakdown: { content_quality, engagement_rate, niche_fit, consistency } }`
  - Writes fit_score + fit_score_breakdown, advances stage to `scored`
  - Zod-validate all input/output

#### 6d — Bland.ai qualification call

- `app/api/admin/recruitment/call/[id]/route.ts` — admin only, POST
  - Only callable if stage is `scored` and fit_score >= 60
  - POSTs to Bland.ai API to trigger outbound call
  - Writes bland_call_id, sets bland_call_status to `pending`, advances stage to `called`
- `app/api/webhooks/bland/route.ts` — POST, no auth (verify via BLAND_AI_WEBHOOK_SECRET header)
  - On call completion: writes bland_call_transcript, bland_call_outcome, bland_call_status
  - If outcome is `qualified` → triggers Checkr automatically

#### 6e — Checkr background check

- `app/api/admin/recruitment/checkr/[id]/route.ts` — admin only, POST (manual trigger fallback)
  - Only callable if bland_call_outcome is `qualified`
  - Creates Checkr candidate + report via API
  - Writes checkr_candidate_id, checkr_report_id, sets checkr_status to `pending`
- `app/api/webhooks/checkr/route.ts` — POST, verify signature (same pattern as Stripe/Mux webhooks)
  - On report complete: writes checkr_status, advances stage to `checked`

#### 6f — Admin recruitment dashboard

- `app/(admin)/admin/recruitment/page.tsx` — pipeline list view
  - Columns: name, location, cuisines, fit score, stage, call outcome, background status, applied date
  - Filter by stage
  - Links to detail page
  - Admin only (check `role = 'admin'` server-side)
- `app/(admin)/admin/recruitment/[id]/page.tsx` — applicant detail
  - Social stats snapshot + fit score breakdown
  - Bland.ai call transcript
  - Checkr status
  - Action buttons: Trigger Score / Trigger Call / Trigger Checkr / Approve / Decline
  - Approve action: inserts row into `chefs` table with `is_approved = false`, sets stage to `approved`
    — chef then appears in existing `/admin/chefs` for your final review and activation
- `app/api/admin/recruitment/approve/[id]/route.ts` — admin only, POST
  - Verifies stage is `checked` and checkr_status is `clear`
  - Inserts into `chefs` (id, slug, location, cuisines, is_approved=false, background_check_status='clear')
  - Sets application stage to `approved`
- `app/api/admin/recruitment/decline/[id]/route.ts` — admin only, POST
  - Accepts `{ reason: string }`, sets stage to `declined`, writes decline_reason

#### File summary

```
app/
  (public)/apply/
    page.tsx
    loading.tsx
  (admin)/admin/recruitment/
    page.tsx
    [id]/page.tsx
  api/
    apply/route.ts
    admin/recruitment/
      score/[id]/route.ts
      call/[id]/route.ts
      checkr/[id]/route.ts
      approve/[id]/route.ts
      decline/[id]/route.ts
    webhooks/
      bland/route.ts
      checkr/route.ts
components/
  apply/
    step-basic-info.tsx
    step-social-connect.tsx
    step-services.tsx
supabase/migrations/
  20260327000001_chef_applications.sql
```

#### DO NOT (Task 6 specific)

- Do not expose `instagram_access_token`, `tiktok_access_token`, `youtube_access_token` to client code ever
- Do not allow score/call/checkr/approve/decline routes to be called by non-admin roles
- Do not auto-set `is_approved = true` on insert into `chefs` — founder reviews in `/admin/chefs` first
- Do not trigger Bland.ai call if fit_score < 60
- Do not trigger Checkr unless bland_call_outcome is `qualified`
- Do not add recruitment links to public nav or chef studio sidebar

---

## Build order

1. Task 1 — Run partner listing DB migrations in Supabase
2. Task 2 — `/shop` public merch store
3. Task 3 — Studio merch import
4. Task 4 — Admin control panel (UI only)
5. Task 5 — About page earnings fix
6. Task 6 — Chef recruitment pipeline (on feature/chef-onboarding-pipeline branch)

---

## Brand naming (do not rename code)

- Code stays as **ChefHub** until finalized
- **Chef's Quest** — BLOCKED (iOS trademark conflict, NextGen Reality Pty. Ltd., since 2016)
- **Provision** = confirmed section name for Recipes
- **The Gathering Fire** = confirmed homepage name

---

## DO NOT

- Trust client for XP amounts — always validate server-side
- Skip RLS on any quest or XP table
- Use service role key in client-side code
- Use 30% for merch — it is **15%**
- Use "Chef's Quest" as any name — trademark conflict
- Rename ChefHub in code until brand name is finalized
- Add import UI to public `/shop`
- Expose pending/archived partner listings via `/api/shop`
- Fetch URLs outside SSRF allowlist without server-side validation
- Implement in-game currency without legal review
- Wire control panel to database yet
- Show admin routes in public nav or studio sidebar
