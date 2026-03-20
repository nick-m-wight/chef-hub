-- Transformation Challenge — personal weight loss tracker
-- Tables: user_health_profiles, food_logs, weigh_ins
-- Functions: calc_points(), calc_daily_budget()

-- ── user_health_profiles ──────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS user_health_profiles (
  viewer_id               UUID PRIMARY KEY REFERENCES profiles,
  current_weight_lbs      NUMERIC(6,2) NOT NULL,
  goal_weight_lbs         NUMERIC(6,2),
  height_inches           INTEGER,
  birth_year              INTEGER,
  sex                     TEXT CHECK (sex IN ('male','female','other')),
  activity_level          TEXT CHECK (activity_level IN ('sedentary','light','moderate','active','very_active')) DEFAULT 'moderate',
  daily_points_budget     INTEGER NOT NULL,
  is_challenge_participant BOOLEAN NOT NULL DEFAULT FALSE,
  created_at              TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at              TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE user_health_profiles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Viewers manage own health profile" ON user_health_profiles;
CREATE POLICY "Viewers manage own health profile"
  ON user_health_profiles FOR ALL
  USING (viewer_id = auth.uid())
  WITH CHECK (viewer_id = auth.uid());

-- Challenge participant count is public (aggregate only — no personal data)
DROP POLICY IF EXISTS "Public can count participants" ON user_health_profiles;
CREATE POLICY "Public can count participants"
  ON user_health_profiles FOR SELECT
  USING (is_challenge_participant = TRUE);

-- ── food_logs ─────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS food_logs (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  viewer_id   UUID REFERENCES profiles NOT NULL,
  logged_date DATE NOT NULL DEFAULT CURRENT_DATE,
  meal_type   TEXT CHECK (meal_type IN ('breakfast','lunch','dinner','snack')) DEFAULT 'snack',
  -- source: one of these two
  recipe_id   UUID REFERENCES recipes,
  food_name   TEXT,
  usda_fdc_id TEXT,
  servings    NUMERIC(4,2) NOT NULL DEFAULT 1,
  -- macros copied at log time (immutable — recipe edits don't change history)
  calories    INTEGER,
  protein_g   NUMERIC(5,1),
  fat_g       NUMERIC(5,1),
  sat_fat_g   NUMERIC(5,1),
  sugar_g     NUMERIC(5,1),
  fiber_g     NUMERIC(5,1),
  points      INTEGER NOT NULL,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE food_logs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Viewers manage own food logs" ON food_logs;
CREATE POLICY "Viewers manage own food logs"
  ON food_logs FOR ALL
  USING (viewer_id = auth.uid())
  WITH CHECK (viewer_id = auth.uid());

CREATE INDEX IF NOT EXISTS idx_food_logs_viewer_date ON food_logs(viewer_id, logged_date DESC);

-- ── weigh_ins ─────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS weigh_ins (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  viewer_id   UUID REFERENCES profiles NOT NULL,
  weight_lbs  NUMERIC(6,2) NOT NULL,
  notes       TEXT,
  logged_date DATE NOT NULL DEFAULT CURRENT_DATE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE weigh_ins ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Viewers manage own weigh-ins" ON weigh_ins;
CREATE POLICY "Viewers manage own weigh-ins"
  ON weigh_ins FOR ALL
  USING (viewer_id = auth.uid())
  WITH CHECK (viewer_id = auth.uid());

CREATE INDEX IF NOT EXISTS idx_weigh_ins_viewer_date ON weigh_ins(viewer_id, logged_date DESC);

-- ── recipe nutrition columns ──────────────────────────────────────────────────
ALTER TABLE recipes ADD COLUMN IF NOT EXISTS calories_per_serving  INTEGER;
ALTER TABLE recipes ADD COLUMN IF NOT EXISTS protein_g_per_serving NUMERIC(5,1);
ALTER TABLE recipes ADD COLUMN IF NOT EXISTS fat_g_per_serving     NUMERIC(5,1);
ALTER TABLE recipes ADD COLUMN IF NOT EXISTS sat_fat_g_per_serving NUMERIC(5,1);
ALTER TABLE recipes ADD COLUMN IF NOT EXISTS sugar_g_per_serving   NUMERIC(5,1);
ALTER TABLE recipes ADD COLUMN IF NOT EXISTS fiber_g_per_serving   NUMERIC(5,1);
ALTER TABLE recipes ADD COLUMN IF NOT EXISTS points_per_serving    INTEGER;

-- ── calc_points() ─────────────────────────────────────────────────────────────
-- WW-style formula: rewards protein, penalises sugar + saturated fat
-- All inputs are per serving (scaled by caller before passing in)
CREATE OR REPLACE FUNCTION calc_points(
  p_calories  INTEGER,
  p_sat_fat_g NUMERIC,
  p_sugar_g   NUMERIC,
  p_protein_g NUMERIC
) RETURNS INTEGER
LANGUAGE sql IMMUTABLE PARALLEL SAFE
AS $$
  SELECT GREATEST(0,
    ROUND(
      p_calories::NUMERIC / 33
      + p_sat_fat_g / 9
      + p_sugar_g / 3.6
      - p_protein_g / 10.9
    )::INTEGER
  )
$$;

-- ── calc_daily_budget() ───────────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION calc_daily_budget(
  p_weight_lbs    NUMERIC,
  p_activity      TEXT,
  p_sex           TEXT
) RETURNS INTEGER
LANGUAGE sql IMMUTABLE PARALLEL SAFE
AS $$
  SELECT GREATEST(26,
    FLOOR(p_weight_lbs / 10)::INTEGER
    + CASE p_activity
        WHEN 'sedentary'   THEN 0
        WHEN 'light'       THEN 2
        WHEN 'moderate'    THEN 4
        WHEN 'active'      THEN 6
        WHEN 'very_active' THEN 8
        ELSE 0
      END
    + CASE p_sex
        WHEN 'male'   THEN 6
        WHEN 'female' THEN 0
        ELSE 3
      END
  )
$$;
