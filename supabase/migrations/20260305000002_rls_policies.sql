-- Enable RLS on all tables
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE chefs ENABLE ROW LEVEL SECURITY;
ALTER TABLE videos ENABLE ROW LEVEL SECURITY;
ALTER TABLE platform_subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE channel_subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE content_unlocks ENABLE ROW LEVEL SECURITY;
ALTER TABLE tips ENABLE ROW LEVEL SECURITY;
ALTER TABLE bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE popups ENABLE ROW LEVEL SECURITY;
ALTER TABLE popup_tickets ENABLE ROW LEVEL SECURITY;
ALTER TABLE kit_orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE follows ENABLE ROW LEVEL SECURITY;
ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;

-- Profiles policies
CREATE POLICY "Profiles are viewable by everyone"
  ON profiles FOR SELECT
  USING (TRUE);

CREATE POLICY "Users can insert their own profile"
  ON profiles FOR INSERT
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  USING (auth.uid() = id);

-- Chefs policies
CREATE POLICY "Approved chefs are viewable by everyone"
  ON chefs FOR SELECT
  USING (is_approved = TRUE OR auth.uid() = id);

CREATE POLICY "Users can insert their own chef profile"
  ON chefs FOR INSERT
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Chefs can update own profile"
  ON chefs FOR UPDATE
  USING (auth.uid() = id);

-- Videos policies
CREATE POLICY "Videos are viewable based on tier and access"
  ON videos FOR SELECT
  USING (
    -- Free videos are public
    tier = 'free' OR
    -- Video owner can see own videos
    chef_id IN (SELECT id FROM chefs WHERE id = auth.uid()) OR
    -- Platform subscribers can see all content
    auth.uid() IN (
      SELECT viewer_id FROM platform_subscriptions WHERE status = 'active'
    ) OR
    -- Channel subscribers can see chef's content
    (chef_id, auth.uid()) IN (
      SELECT chef_id, viewer_id FROM channel_subscriptions WHERE status = 'active'
    ) OR
    -- Users who unlocked this specific video
    (id, auth.uid()) IN (
      SELECT video_id, viewer_id FROM content_unlocks
    )
  );

CREATE POLICY "Chefs can insert their own videos"
  ON videos FOR INSERT
  WITH CHECK (chef_id IN (SELECT id FROM chefs WHERE id = auth.uid()));

CREATE POLICY "Chefs can update their own videos"
  ON videos FOR UPDATE
  USING (chef_id IN (SELECT id FROM chefs WHERE id = auth.uid()));

-- Platform subscriptions policies
CREATE POLICY "Viewers can see own subscriptions"
  ON platform_subscriptions FOR SELECT
  USING (auth.uid() = viewer_id);

CREATE POLICY "Viewers can insert own subscriptions"
  ON platform_subscriptions FOR INSERT
  WITH CHECK (auth.uid() = viewer_id);

-- Channel subscriptions policies
CREATE POLICY "Viewers and chefs can see relevant subscriptions"
  ON channel_subscriptions FOR SELECT
  USING (
    auth.uid() = viewer_id OR
    auth.uid() = chef_id
  );

CREATE POLICY "Viewers can insert own subscriptions"
  ON channel_subscriptions FOR INSERT
  WITH CHECK (auth.uid() = viewer_id);

-- Content unlocks policies
CREATE POLICY "Viewers can see own unlocks"
  ON content_unlocks FOR SELECT
  USING (auth.uid() = viewer_id);

CREATE POLICY "Viewers can insert own unlocks"
  ON content_unlocks FOR INSERT
  WITH CHECK (auth.uid() = viewer_id);

-- Tips policies
CREATE POLICY "Viewers and chefs can see relevant tips"
  ON tips FOR SELECT
  USING (
    auth.uid() = viewer_id OR
    auth.uid() = chef_id
  );

CREATE POLICY "Viewers can insert tips"
  ON tips FOR INSERT
  WITH CHECK (auth.uid() = viewer_id);

-- Bookings policies
CREATE POLICY "Viewers and chefs can see relevant bookings"
  ON bookings FOR SELECT
  USING (
    auth.uid() = viewer_id OR
    auth.uid() = chef_id
  );

CREATE POLICY "Viewers can insert bookings"
  ON bookings FOR INSERT
  WITH CHECK (auth.uid() = viewer_id);

CREATE POLICY "Chefs can update bookings for themselves"
  ON bookings FOR UPDATE
  USING (auth.uid() = chef_id);

-- Popups policies
CREATE POLICY "Popups are viewable by everyone"
  ON popups FOR SELECT
  USING (TRUE);

CREATE POLICY "Chefs can insert own popups"
  ON popups FOR INSERT
  WITH CHECK (auth.uid() = chef_id);

CREATE POLICY "Chefs can update own popups"
  ON popups FOR UPDATE
  USING (auth.uid() = chef_id);

-- Popup tickets policies
CREATE POLICY "Viewers can see own tickets"
  ON popup_tickets FOR SELECT
  USING (auth.uid() = viewer_id);

CREATE POLICY "Viewers can insert own tickets"
  ON popup_tickets FOR INSERT
  WITH CHECK (auth.uid() = viewer_id);

-- Kit orders policies
CREATE POLICY "Viewers can see own orders"
  ON kit_orders FOR SELECT
  USING (auth.uid() = viewer_id);

CREATE POLICY "Viewers can insert own orders"
  ON kit_orders FOR INSERT
  WITH CHECK (auth.uid() = viewer_id);

-- Follows policies
CREATE POLICY "Followers and chefs can see follows"
  ON follows FOR SELECT
  USING (
    auth.uid() = viewer_id OR
    auth.uid() = chef_id
  );

CREATE POLICY "Viewers can follow chefs"
  ON follows FOR INSERT
  WITH CHECK (auth.uid() = viewer_id);

CREATE POLICY "Viewers can unfollow"
  ON follows FOR DELETE
  USING (auth.uid() = viewer_id);

-- Reviews policies
CREATE POLICY "Reviews are viewable by everyone"
  ON reviews FOR SELECT
  USING (TRUE);

CREATE POLICY "Reviewers can insert own reviews"
  ON reviews FOR INSERT
  WITH CHECK (auth.uid() = reviewer_id);
