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

---

## Build order

1. Task 1 — Run partner listing DB migrations in Supabase
2. Task 2 — `/shop` public merch store
3. Task 3 — Studio merch import
4. Task 4 — Admin control panel (UI only)
5. Task 5 — About page earnings fix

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
