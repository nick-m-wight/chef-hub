-- ============================================================
-- Quest Engagement: chef-tagged quests, real cooking skills,
-- engagement events that drive chef visibility ranking.
-- ============================================================

-- Add chef attribution + technique link to daily_quests
ALTER TABLE daily_quests
  ADD COLUMN IF NOT EXISTS chef_id           uuid REFERENCES chefs(id),
  ADD COLUMN IF NOT EXISTS technique_item_slug text,   -- links to items.slug
  ADD COLUMN IF NOT EXISTS quest_type        text NOT NULL DEFAULT 'platform_skill'
    CHECK (quest_type IN ('tutorial', 'platform_skill', 'chef_skill'));

CREATE INDEX IF NOT EXISTS daily_quests_chef_idx ON daily_quests(chef_id) WHERE chef_id IS NOT NULL;

-- Chef engagement events — append-only, service-role written only
-- One row per meaningful real-world action that benefits a chef's visibility.
CREATE TABLE IF NOT EXISTS chef_engagement_events (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  chef_id         uuid REFERENCES chefs(id) NOT NULL,
  viewer_id       uuid REFERENCES profiles(id) NOT NULL,
  event_type      text NOT NULL CHECK (event_type IN (
    'quest_completed',    -- viewer completed a chef-tagged quest
    'skill_practiced',    -- viewer practiced a technique from chef's content
    'recipe_cooked',      -- viewer cooked a chef's recipe ("Cook This" fired)
    'kit_ordered'         -- viewer ordered ingredient kit for chef's recipe
  )),
  quest_id        uuid REFERENCES daily_quests(id),
  item_slug       text,            -- equipment item used (e.g. 'knife-santoku')
  points          integer NOT NULL DEFAULT 1,
  created_at      timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS chef_engagement_chef_idx    ON chef_engagement_events(chef_id);
CREATE INDEX IF NOT EXISTS chef_engagement_viewer_idx  ON chef_engagement_events(viewer_id);
CREATE INDEX IF NOT EXISTS chef_engagement_created_idx ON chef_engagement_events(created_at);

-- RLS: append-only for everyone (server-side writes via service role);
-- admins and the chef themselves can read their events.
ALTER TABLE chef_engagement_events ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Service role writes engagement" ON chef_engagement_events
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Chefs read own engagement" ON chef_engagement_events
  FOR SELECT USING (
    chef_id IN (SELECT id FROM chefs WHERE id = auth.uid())
    OR EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
  );

-- ============================================================
-- Chef visibility scores — materialized per-chef aggregate.
-- Updated whenever engagement events are written (or by cron).
-- Drives ordering on /watch and /chef browse pages.
-- ============================================================

CREATE TABLE IF NOT EXISTS chef_visibility_scores (
  chef_id                 uuid PRIMARY KEY REFERENCES chefs(id),
  engagement_score        integer DEFAULT 0,    -- rolling weighted score
  quest_completions_30d   integer DEFAULT 0,    -- unique viewer quest completions in 30 days
  unique_learners_30d     integer DEFAULT 0,    -- distinct viewers who engaged
  skills_taught_30d       integer DEFAULT 0,    -- distinct technique_item_slugs practiced
  last_updated            timestamptz DEFAULT now()
);

ALTER TABLE chef_visibility_scores ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Visibility scores public read" ON chef_visibility_scores
  FOR SELECT USING (true);
CREATE POLICY "Service role manages scores" ON chef_visibility_scores
  FOR ALL USING (true);

-- ============================================================
-- Replace passive seed quests with real cooking skill quests.
-- ============================================================

-- Remove old passive quests
DELETE FROM daily_quests WHERE quest_key IN (
  'watch_stream', 'tip_chef', 'save_recipe',
  'follow_chef', 'book_chef', 'share_watch'
) AND quest_date = CURRENT_DATE;

-- Re-seed with real cooking skill quests
INSERT INTO daily_quests (
  quest_key, title, description, xp_reward, platform_points,
  quest_date, quest_type, technique_item_slug
)
VALUES
  ('knife_dice',
   'Perfect Your Dice',
   'Dice a full onion into uniform ¼" cubes. No chunks. No tears (well, maybe tears).',
   50, 10, CURRENT_DATE, 'platform_skill', 'knife-chefs'),

  ('mise_en_place',
   'Set Your Mise',
   'Prep every ingredient before you turn on a single burner. Full mise en place.',
   40, 8, CURRENT_DATE, 'platform_skill', 'tool-wooden-spoon'),

  ('sear_protein',
   'Get the Crust',
   'Sear a protein in a hot dry pan until it releases naturally. No lifting early.',
   60, 12, CURRENT_DATE, 'platform_skill', 'cookware-cast-iron'),

  ('season_layers',
   'Season at Every Stage',
   'Cook a dish and season intentionally at each step — not just at the end.',
   45, 9, CURRENT_DATE, 'tutorial', NULL),

  ('temp_check',
   'Trust the Thermometer',
   'Pull a protein at the right internal temp. No guessing. No cutting it open.',
   50, 10, CURRENT_DATE, 'platform_skill', 'tool-thermometer'),

  ('sauce_deglaze',
   'Build a Pan Sauce',
   'Deglaze the fond left in your pan into an actual sauce. Waste nothing.',
   65, 13, CURRENT_DATE, 'platform_skill', 'cookware-cast-iron')

ON CONFLICT (quest_key, quest_date) DO NOTHING;
