-- Extend likes to support recipes
ALTER TABLE likes DROP CONSTRAINT likes_target_type_check;
ALTER TABLE likes ADD CONSTRAINT likes_target_type_check
  CHECK (target_type IN ('video', 'merch', 'recipe'));

-- Denormalised like count on recipes
ALTER TABLE recipes ADD COLUMN IF NOT EXISTS like_count INTEGER NOT NULL DEFAULT 0;

-- Update trigger to handle recipe type
CREATE OR REPLACE FUNCTION _likes_update_count() RETURNS TRIGGER
LANGUAGE plpgsql SECURITY DEFINER AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    IF NEW.target_type = 'video' THEN
      UPDATE videos SET like_count = like_count + 1 WHERE id = NEW.target_id;
    ELSIF NEW.target_type = 'merch' THEN
      UPDATE merch SET like_count = like_count + 1 WHERE id = NEW.target_id;
    ELSIF NEW.target_type = 'recipe' THEN
      UPDATE recipes SET like_count = like_count + 1 WHERE id = NEW.target_id;
    END IF;
  ELSIF TG_OP = 'DELETE' THEN
    IF OLD.target_type = 'video' THEN
      UPDATE videos SET like_count = GREATEST(like_count - 1, 0) WHERE id = OLD.target_id;
    ELSIF OLD.target_type = 'merch' THEN
      UPDATE merch SET like_count = GREATEST(like_count - 1, 0) WHERE id = OLD.target_id;
    ELSIF OLD.target_type = 'recipe' THEN
      UPDATE recipes SET like_count = GREATEST(like_count - 1, 0) WHERE id = OLD.target_id;
    END IF;
  END IF;
  RETURN NULL;
END;
$$;
