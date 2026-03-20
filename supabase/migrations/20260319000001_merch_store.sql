-- Merch store tables, RLS, and auto-featured function
-- Run: supabase db push  (or paste into Supabase SQL Editor)

-- ── merch ─────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS merch (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  chef_id         UUID REFERENCES chefs NOT NULL,
  fulfillment     TEXT CHECK (fulfillment IN ('printful','external')) NOT NULL,
  product_type    TEXT,
  title           TEXT NOT NULL,
  description     TEXT,
  price_cents     INTEGER NOT NULL,
  external_url    TEXT,
  image_urls      TEXT[],
  tags            TEXT[],
  variants        JSONB,
  tag_label       TEXT,
  is_featured     BOOLEAN NOT NULL DEFAULT FALSE,
  sales_count     INTEGER NOT NULL DEFAULT 0,
  published_at    TIMESTAMPTZ,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Safely add new columns to existing installations
ALTER TABLE merch ADD COLUMN IF NOT EXISTS tag_label    TEXT;
ALTER TABLE merch ADD COLUMN IF NOT EXISTS is_featured  BOOLEAN NOT NULL DEFAULT FALSE;
ALTER TABLE merch ADD COLUMN IF NOT EXISTS sales_count  INTEGER NOT NULL DEFAULT 0;

ALTER TABLE merch ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Published merch is public"  ON merch;
DROP POLICY IF EXISTS "Chefs view own merch"        ON merch;
DROP POLICY IF EXISTS "Chefs insert own merch"      ON merch;
DROP POLICY IF EXISTS "Chefs update own merch"      ON merch;
DROP POLICY IF EXISTS "Chefs delete own merch"      ON merch;

CREATE POLICY "Published merch is public"
  ON merch FOR SELECT
  USING (published_at IS NOT NULL);

CREATE POLICY "Chefs view own merch"
  ON merch FOR SELECT
  USING (chef_id = auth.uid());

CREATE POLICY "Chefs insert own merch"
  ON merch FOR INSERT
  WITH CHECK (chef_id = auth.uid());

CREATE POLICY "Chefs update own merch"
  ON merch FOR UPDATE
  USING (chef_id = auth.uid());

CREATE POLICY "Chefs delete own merch"
  ON merch FOR DELETE
  USING (chef_id = auth.uid());

CREATE INDEX IF NOT EXISTS idx_merch_chef        ON merch(chef_id);
CREATE INDEX IF NOT EXISTS idx_merch_published   ON merch(published_at DESC) WHERE published_at IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_merch_featured    ON merch(chef_id, is_featured) WHERE is_featured = TRUE;
CREATE INDEX IF NOT EXISTS idx_merch_sales       ON merch(chef_id, sales_count DESC);
CREATE INDEX IF NOT EXISTS idx_merch_fresh       ON merch(published_at DESC) WHERE published_at IS NOT NULL;

-- ── partner_listings ──────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS partner_listings (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  imported_by UUID REFERENCES profiles NOT NULL,
  title       TEXT NOT NULL,
  description TEXT,
  brand       TEXT NOT NULL,
  brand_slug  TEXT NOT NULL,
  category    TEXT CHECK (category IN ('apparel','cookware','knives','pantry','books','appliances','tools','other')) NOT NULL,
  price_cents INTEGER NOT NULL,
  image_url   TEXT,
  product_url TEXT NOT NULL,
  tags        TEXT[],
  is_featured BOOLEAN NOT NULL DEFAULT FALSE,
  tag_label   TEXT,
  status      TEXT CHECK (status IN ('pending_review','active','archived')) NOT NULL DEFAULT 'pending_review',
  click_count INTEGER NOT NULL DEFAULT 0,
  imported_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  reviewed_by UUID REFERENCES profiles,
  reviewed_at TIMESTAMPTZ
);

ALTER TABLE partner_listings ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Active partner listings are public" ON partner_listings;
DROP POLICY IF EXISTS "Chefs and admins can import"        ON partner_listings;
DROP POLICY IF EXISTS "Admins manage all partner listings" ON partner_listings;

CREATE POLICY "Active partner listings are public"
  ON partner_listings FOR SELECT
  USING (status = 'active');

CREATE POLICY "Chefs and admins can import"
  ON partner_listings FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND role IN ('chef','admin')
    )
  );

CREATE POLICY "Admins manage all partner listings"
  ON partner_listings FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

CREATE INDEX IF NOT EXISTS idx_partner_listings_status   ON partner_listings(status) WHERE status = 'active';
CREATE INDEX IF NOT EXISTS idx_partner_listings_brand    ON partner_listings(brand_slug);
CREATE INDEX IF NOT EXISTS idx_partner_listings_importer ON partner_listings(imported_by);

-- ── partner_clicks ────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS partner_clicks (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  listing_id UUID REFERENCES partner_listings NOT NULL,
  viewer_id  UUID REFERENCES profiles,
  session_id TEXT,
  clicked_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE partner_clicks ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Anyone can log a click" ON partner_clicks;
DROP POLICY IF EXISTS "Admins can read clicks"  ON partner_clicks;

CREATE POLICY "Anyone can log a click"
  ON partner_clicks FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Admins can read clicks"
  ON partner_clicks FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

CREATE INDEX IF NOT EXISTS idx_partner_clicks_listing ON partner_clicks(listing_id);
CREATE INDEX IF NOT EXISTS idx_partner_clicks_time    ON partner_clicks(clicked_at DESC);

-- ── increment_merch_sales() ──────────────────────────────────────────────────
-- Called by the Stripe webhook after a merch purchase succeeds.
-- Increments sales_count then refreshes the featured flag for that chef.

CREATE OR REPLACE FUNCTION increment_merch_sales(item_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  UPDATE merch SET sales_count = sales_count + 1 WHERE id = item_id;
  -- Re-run featured selection for the chef who owns this item
  UPDATE merch m
  SET is_featured = FALSE
  FROM merch src
  WHERE src.id = item_id AND m.chef_id = src.chef_id AND m.published_at IS NOT NULL;

  UPDATE merch
  SET is_featured = TRUE
  WHERE id = (
    SELECT DISTINCT ON (chef_id) id
    FROM merch m2
    WHERE m2.chef_id = (SELECT chef_id FROM merch WHERE id = item_id)
      AND m2.published_at IS NOT NULL
    ORDER BY
      m2.chef_id,
      (
        m2.sales_count
        + CASE WHEN m2.published_at > NOW() - INTERVAL '14 days' THEN 10 ELSE 0 END
      ) DESC,
      m2.published_at DESC
    LIMIT 1
  );
END;
$$;

-- ── refresh_merch_featured() ──────────────────────────────────────────────────
-- Scores each published merch item per chef:
--   score = sales_count + 10 (if published within last 14 days)
-- Sets is_featured = TRUE on the top-scoring item per chef.
-- Called automatically on purchase/click events.
-- Can also be scheduled via pg_cron: SELECT cron.schedule('0 3 * * *', 'SELECT refresh_merch_featured()');

CREATE OR REPLACE FUNCTION refresh_merch_featured()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  -- Reset all featured flags on published items
  UPDATE merch SET is_featured = FALSE WHERE published_at IS NOT NULL;

  -- Flag the top-scoring item per chef
  UPDATE merch
  SET is_featured = TRUE
  WHERE id IN (
    SELECT DISTINCT ON (chef_id) id
    FROM merch
    WHERE published_at IS NOT NULL
    ORDER BY
      chef_id,
      (
        sales_count
        + CASE WHEN published_at > NOW() - INTERVAL '14 days' THEN 10 ELSE 0 END
      ) DESC,
      published_at DESC
  );
END;
$$;
