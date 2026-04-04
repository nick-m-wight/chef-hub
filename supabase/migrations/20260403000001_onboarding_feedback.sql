-- Viewer onboarding: track completion + cuisine preferences
ALTER TABLE profiles
  ADD COLUMN IF NOT EXISTS onboarding_complete BOOLEAN NOT NULL DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS preferred_cuisines TEXT[] DEFAULT '{}';

-- Existing viewers are already onboarded
UPDATE profiles SET onboarding_complete = TRUE WHERE role = 'viewer';
-- Chefs and admins don't go through viewer onboarding
UPDATE profiles SET onboarding_complete = TRUE WHERE role IN ('chef', 'admin');

-- Feedback table
CREATE TABLE IF NOT EXISTS feedback (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
  user_role TEXT,
  type TEXT NOT NULL CHECK (type IN ('bug', 'feature', 'general', 'praise')),
  subject TEXT NOT NULL,
  body TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'reviewed', 'resolved')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE feedback ENABLE ROW LEVEL SECURITY;

-- Anyone (including anonymous) can submit
CREATE POLICY "Anyone can submit feedback"
  ON feedback FOR INSERT
  WITH CHECK (true);

-- Users can view their own submissions
CREATE POLICY "Users view own feedback"
  ON feedback FOR SELECT
  USING (user_id = auth.uid());

-- Service role can read/update all (for admin panel)
CREATE INDEX IF NOT EXISTS feedback_created_at_idx ON feedback (created_at DESC);
CREATE INDEX IF NOT EXISTS feedback_status_idx ON feedback (status);
