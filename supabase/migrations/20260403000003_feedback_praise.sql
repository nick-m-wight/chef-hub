-- Rename "other" type back to "praise"
ALTER TABLE feedback DROP CONSTRAINT IF EXISTS feedback_type_check;
UPDATE feedback SET type = 'praise' WHERE type = 'other';
ALTER TABLE feedback ADD CONSTRAINT feedback_type_check CHECK (type IN ('bug', 'feature', 'praise'));
