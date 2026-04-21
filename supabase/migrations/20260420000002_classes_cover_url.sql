-- Add cover image to classes
ALTER TABLE classes ADD COLUMN IF NOT EXISTS cover_url TEXT;
