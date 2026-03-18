# ChefHub — Next Session Instructions
## Build this next — reads alongside CLAUDE.md

This file is a session-specific task list. CLAUDE.md is the source of truth for all architecture,
schema, security rules, and conventions. Read CLAUDE.md first, then execute these tasks in order.

---

## Summary of what changed last session

1. **Merch fee corrected to 15%** — was 30%, now 15%. Chef keeps 85%. Use `Math.round(price_cents * 0.85)` in all Stripe `transfer_data.amount` for merch. Do NOT use 30% anywhere.
2. **Merch store designed** — new `/shop` public route. Full spec in research folder.
3. **Partner listing import** — lives in Studio → Merch only. Never on public `/shop`.
4. **Business Control Panel designed** — new `/admin/controls` route. UI only, no DB persistence yet. Full interactive reference in research folder.
5. **New DB tables** — `partner_listings`, `partner_clicks`. Two new columns on `merch`.

---

## Task 1 — Database migrations

Run in Supabase SQL editor before writing any application code.

```sql
-- Add to merch table
ALTER TABLE merch ADD COLUMN IF NOT EXISTS tag_label text;
ALTER TABLE merch ADD COLUMN IF NOT EXISTS is_featured boolean NOT NULL DEFAULT false;

-- Partner listings (curated external brand products — imported via Studio, not public store)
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

-- RLS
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

---

## Task 2 — Update `types/database.ts`

Add `partner_listings` and `partner_clicks` tables to the Database type.
Add `tag_label: string | null` and `is_featured: boolean` to the `merch` Row type.

---

## Task 3 — Public merch store `/shop`

Visual reference: `C:\Users\wight\Desktop\mcp\chefhub\files\research\chefhub_merch_store.html`
Full spec: `C:\Users\wight\Desktop\mcp\chefhub\files\research\merch_store_spec.md`

### New files:
- `app/api/shop/route.ts` — GET merged product list (merch + partner_listings)
- `app/api/shop/click/[id]/route.ts` — POST click tracking (anon ok)
- `components/shop/product-card.tsx` — unified card for chef merch + partner listings
- `components/shop/shop-filter-bar.tsx` — source + category + sort filters
- `components/shop/cart-drawer.tsx` — slide-in cart, chef merch only, Stripe 85/15 split
- `components/shop/click-tracker.tsx` — fires click POST on external link clicks
- `app/(public)/shop/page.tsx` — viewer-facing store (NO import UI on this page)
- `app/(public)/shop/loading.tsx` — skeleton grid

### Product card action logic:
- Chef POD merch (fulfillment='printful', no external_url) → `+` add to cart → Stripe
- Chef external merch (external_url set) → `↗` open URL, log click
- Partner listing → `↗` open product_url, log click to partner_clicks

### Stripe transfer for merch checkout:
```typescript
transfer_data: {
  destination: chef.stripe_account_id,
  amount: Math.round(price_cents * 0.85),  // chef keeps 85%
}
```

### SSRF protection — validate partner listing URLs server-side:
```typescript
const ALLOWED_DOMAINS = [
  'amazon.com','amazon.co.uk','amazon.ca','shopify.com','myshopify.com',
  'etsy.com','williams-sonoma.com','madeincookware.com','hedleyandbennett.com',
  'allclad.com','staub-online.com','wusthof.com','global-knife.com',
  'brightlandolive.com','diasporaco.com','burlapandbarrel.com','instantpot.com',
]
// Also block private IPs: 10.x, 172.16-31.x, 192.168.x, 127.0.0.1, 169.254.x
```

### Add `/shop` to public header nav (after "About").

---

## Task 4 — Update Studio Merch page

### New files:
- `components/studio/import-listing.tsx` — modal with URL tab + CSV tab
- `app/api/studio/import-listing/url/route.ts` — POST, requires role IN ('chef','admin')
- `app/api/studio/import-listing/csv/route.ts` — POST, requires role = 'admin'

### Update `app/(chef)/studio/merch/page.tsx`:
Add "Import a partner listing" button to page header.
Add second section below existing merch grid: partner listings imported by this chef,
with status badges (pending_review = amber, active = green, archived = grey).

---

## Task 5 — Business Control Panel `/admin/controls`

Visual reference: `C:\Users\wight\Desktop\mcp\chefhub\files\research\chefhub_control_panel.html`
Open this file in a browser to see the exact design. Re-implement using Tailwind + app tokens.

### New files:
- `app/(admin)/layout.tsx` — calls `await requireRole('admin')`, renders children
- `app/(admin)/dashboard/page.tsx` — stub: "Admin dashboard coming soon"
- `app/(admin)/controls/page.tsx` — renders `<BusinessControlPanel />`
- `components/admin/business-control-panel.tsx` — full client component

### BusinessControlPanel is a 'use client' component with 7 sidebar sections:

1. **Fee Schedule** — fee inputs for merch (15%), tips (12%), channel subs (30%), bookings (15-20%), classes (8-12%), popup tickets (6-8%), kit fee ($5.99), kit royalty ($0.90), delivery referral ranges. Each shows derived math (e.g. "Chef keeps 85% of $40 = $32.54").

2. **Pricing** — Premium subscription prices ($9/$13), chef channel sub range ($5-$9), Restream add-on tiers ($49/$69/$129), Restream wholesale cost ($199 — shows break-even calc), smart scale retail ($129) + landed cost ($75 — shows margin), booking floor ($150), popup floor ($25), max tip ($500).

3. **Payouts** — standard hold period (7 days), booking hold (3 days), post-event buffer (3 days), minimum payout ($50), MFA required above ($500).

4. **Challenge** — weight floor (80 lbs), max weekly loss flag (3 lbs), top % review (1%), days active before eligible (30), min recipes posted (3), passive liveness cost ($0.20), active liveness cost ($0.35).

5. **Onboarding** — toggles for: background check, identity verify, food safety cert, liability insurance COI, Stripe Connect required. COI minimums: per-occurrence ($1M), aggregate ($2M). COI reminder (60 days).

6. **Feature Flags** — live features: streaming, VOD, shop, bookings, popups. Beta: Transformation Challenge (off), smart scale sales (off), Restream add-on (off), cook-along kits (off), partner imports (off), AI recipe parsing (on). Change log at bottom.

7. **Projections** — interactive sliders: chefs (20-500), viewers (500-50000), channel sub % (10-50), tip % (0-30), booking % (5-30). Two Chart.js charts (grouped bar + stacked bar). Year cards × 5. Sensitivity grid × 6. Impact note vs base model.

### Projections base data (from ChefHub_Financials_Final.xlsx — do not change):
```typescript
const BASE_CHEFS   = [80, 300, 750, 1500, 3000]
const BASE_VIEWERS = [5000, 25000, 80000, 200000, 450000]
// See chefhub_control_panel.html for full BASE object
```

### Save behavior (UI only for now):
Track dirty state → show "Unsaved changes" badge → "Save changes" button clears dirty + shows toast.
No database writes yet. Backend persistence comes in a future session.

### Access: `requireRole('admin')` in layout.tsx redirects anyone who isn't role='admin'.
Do NOT add admin controls link to public header or studio sidebar.

---

## Task 6 — Fix About page

`app/(public)/about/page.tsx` chef earnings grid needs updating:
- Remove duplicate tip entry
- Add "Merch 85%" to the grid
- Updated array:
```typescript
[
  { label: "Tips", pct: "88%" },
  { label: "Channel subs", pct: "70%" },
  { label: "Merch", pct: "85%" },
  { label: "Bookings", pct: "80–85%" },
  { label: "Popup tickets", pct: "92–94%" },
  { label: "Classes", pct: "88–92%" },
]
```

---

## Build order

1. DB migrations → 2. types/database.ts → 3. /api/shop routes → 4. shop components →
5. /shop page + loading → 6. header nav update → 7. import-listing modal →
8. import API routes → 9. studio/merch update → 10. admin layout + dashboard stub →
11. business-control-panel component → 12. /admin/controls page → 13. about page fix

---

## DO NOT
- Use 30% for merch — it is 15%
- Add import UI to the public /shop page
- Expose pending_review or archived partner listings via /api/shop
- Fetch URLs not on the SSRF allowlist without server-side validation
- Wire control panel save to any database yet
- Show admin routes in public nav or studio sidebar

---

*Delete this file after the session tasks are complete.*
