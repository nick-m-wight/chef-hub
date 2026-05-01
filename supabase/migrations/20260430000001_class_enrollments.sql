-- Track class ticket purchases / enrollments
CREATE TABLE class_enrollments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  class_id UUID NOT NULL REFERENCES classes(id) ON DELETE CASCADE,
  viewer_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  chef_id UUID NOT NULL REFERENCES chefs(id) ON DELETE CASCADE,
  stripe_payment_intent_id TEXT NOT NULL UNIQUE,
  amount_cents INTEGER NOT NULL,
  enrolled_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

CREATE INDEX idx_class_enrollments_class ON class_enrollments(class_id);
CREATE INDEX idx_class_enrollments_viewer ON class_enrollments(viewer_id);
-- One enrollment per viewer per class (prevent duplicate purchases)
CREATE UNIQUE INDEX idx_class_enrollments_unique ON class_enrollments(class_id, viewer_id);

ALTER TABLE class_enrollments ENABLE ROW LEVEL SECURITY;

-- Viewers can see their own enrollments
CREATE POLICY "viewer sees own enrollments"
  ON class_enrollments FOR SELECT
  USING (viewer_id = auth.uid());

-- Chefs can see enrollments for their classes
CREATE POLICY "chef sees class enrollments"
  ON class_enrollments FOR SELECT
  USING (chef_id = auth.uid());
