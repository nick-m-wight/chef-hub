-- Likes: one row per user per target (video or merch)
CREATE TABLE likes (
  user_id     UUID    NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  target_type TEXT    NOT NULL CHECK (target_type IN ('video', 'merch')),
  target_id   UUID    NOT NULL,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (user_id, target_type, target_id)
);

ALTER TABLE likes ENABLE ROW LEVEL SECURITY;

-- Any authenticated user can read likes (needed to count + check own like)
CREATE POLICY "likes_read" ON likes FOR SELECT USING (true);
CREATE POLICY "likes_insert" ON likes FOR INSERT WITH CHECK (user_id = auth.uid());
CREATE POLICY "likes_delete" ON likes FOR DELETE USING (user_id = auth.uid());

-- Denormalised count columns for fast display
ALTER TABLE videos ADD COLUMN IF NOT EXISTS like_count INTEGER NOT NULL DEFAULT 0;
ALTER TABLE merch  ADD COLUMN IF NOT EXISTS like_count INTEGER NOT NULL DEFAULT 0;

-- Maintain counts via trigger
CREATE OR REPLACE FUNCTION _likes_update_count() RETURNS TRIGGER
LANGUAGE plpgsql SECURITY DEFINER AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    IF NEW.target_type = 'video' THEN
      UPDATE videos SET like_count = like_count + 1 WHERE id = NEW.target_id;
    ELSIF NEW.target_type = 'merch' THEN
      UPDATE merch SET like_count = like_count + 1 WHERE id = NEW.target_id;
    END IF;
  ELSIF TG_OP = 'DELETE' THEN
    IF OLD.target_type = 'video' THEN
      UPDATE videos SET like_count = GREATEST(like_count - 1, 0) WHERE id = OLD.target_id;
    ELSIF OLD.target_type = 'merch' THEN
      UPDATE merch SET like_count = GREATEST(like_count - 1, 0) WHERE id = OLD.target_id;
    END IF;
  END IF;
  RETURN NULL;
END;
$$;

CREATE TRIGGER likes_count_trigger
  AFTER INSERT OR DELETE ON likes
  FOR EACH ROW EXECUTE FUNCTION _likes_update_count();
