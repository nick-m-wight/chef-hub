-- Quest system tables
-- Run in Supabase SQL editor

-- Daily quests — admin-managed, server-authoritative source of truth for XP values
CREATE TABLE IF NOT EXISTS daily_quests (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  quest_key       text NOT NULL,
  title           text NOT NULL,
  description     text NOT NULL,
  xp_reward       integer NOT NULL CHECK (xp_reward > 0 AND xp_reward <= 500),
  platform_points integer NOT NULL DEFAULT 0 CHECK (platform_points >= 0),
  quest_date      date NOT NULL,
  is_active       boolean NOT NULL DEFAULT true,
  created_at      timestamptz NOT NULL DEFAULT now(),
  UNIQUE(quest_key, quest_date)
);

-- Quest progress — one row per viewer per quest per day
-- No INSERT RLS policy — server API writes via service role key only
CREATE TABLE IF NOT EXISTS quest_progress (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  viewer_id       uuid REFERENCES profiles(id) NOT NULL,
  quest_type      text CHECK (quest_type IN ('daily_platform', 'chef_channel')) NOT NULL,
  quest_key       text NOT NULL,
  quest_date      date NOT NULL DEFAULT CURRENT_DATE,
  chef_id         uuid REFERENCES profiles(id),
  completed_at    timestamptz NOT NULL DEFAULT now(),
  xp_earned       integer NOT NULL DEFAULT 0 CHECK (xp_earned >= 0 AND xp_earned <= 1000),
  created_at      timestamptz NOT NULL DEFAULT now(),
  UNIQUE(viewer_id, quest_key, quest_date)
);

-- XP ledger — append-only audit trail, server-written only
-- No INSERT RLS policy — server API writes via service role key only
CREATE TABLE IF NOT EXISTS xp_ledger (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  viewer_id       uuid REFERENCES profiles(id) NOT NULL,
  xp_type         text CHECK (xp_type IN ('platform', 'chef_channel')) NOT NULL,
  chef_id         uuid REFERENCES profiles(id),
  amount          integer NOT NULL CHECK (amount > 0 AND amount <= 1000),
  source          text NOT NULL,
  created_at      timestamptz NOT NULL DEFAULT now()
);

-- Indexes
CREATE INDEX IF NOT EXISTS quest_progress_viewer_idx    ON quest_progress(viewer_id);
CREATE INDEX IF NOT EXISTS quest_progress_date_idx      ON quest_progress(quest_date);
CREATE INDEX IF NOT EXISTS xp_ledger_viewer_idx         ON xp_ledger(viewer_id);
CREATE INDEX IF NOT EXISTS xp_ledger_chef_idx           ON xp_ledger(chef_id) WHERE chef_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS daily_quests_date_idx        ON daily_quests(quest_date);
CREATE INDEX IF NOT EXISTS daily_quests_active_date_idx ON daily_quests(quest_date, is_active);

-- RLS
ALTER TABLE daily_quests   ENABLE ROW LEVEL SECURITY;
ALTER TABLE quest_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE xp_ledger      ENABLE ROW LEVEL SECURITY;

-- daily_quests: anyone can read active quests for today; admins manage all
CREATE POLICY "Daily quests readable by all" ON daily_quests
  FOR SELECT USING (is_active = true AND quest_date = CURRENT_DATE);

CREATE POLICY "Admins manage daily quests" ON daily_quests
  FOR ALL USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
  );

-- quest_progress: viewers read own only; no client INSERT (service role only)
CREATE POLICY "Viewers read own quest progress" ON quest_progress
  FOR SELECT USING (viewer_id = auth.uid());

-- xp_ledger: viewers read own only; no client INSERT (service role only)
CREATE POLICY "Viewers read own XP ledger" ON xp_ledger
  FOR SELECT USING (viewer_id = auth.uid());

-- Seed today's daily quests so the UI has data on first load
INSERT INTO daily_quests (quest_key, title, description, xp_reward, platform_points, quest_date)
VALUES
  ('watch_stream',   'Fan the Flames',      'Watch a live stream for at least 5 minutes',  50, 10, CURRENT_DATE),
  ('tip_chef',       'Leave an Offering',   'Send a tip to a chef during a live stream',    75, 15, CURRENT_DATE),
  ('save_recipe',    'Gather Provisions',   'Save a recipe to your collection',             25,  5, CURRENT_DATE),
  ('follow_chef',    'Swear Allegiance',    'Follow a new chef',                            30,  5, CURRENT_DATE),
  ('book_chef',      'Summon the Chef',     'Request an in-home cooking session',          150, 30, CURRENT_DATE),
  ('share_watch',    'Spread the Fire',     'Share a live stream with a friend',            40,  8, CURRENT_DATE)
ON CONFLICT (quest_key, quest_date) DO NOTHING;
