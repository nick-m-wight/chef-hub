-- Simplify feedback: drop reviewed status, merge general+praise into other

-- Drop old constraints first, then migrate data, then add new constraints
ALTER TABLE feedback DROP CONSTRAINT IF EXISTS feedback_status_check;
ALTER TABLE feedback DROP CONSTRAINT IF EXISTS feedback_type_check;

UPDATE feedback SET status = 'open' WHERE status = 'reviewed';
UPDATE feedback SET type = 'other' WHERE type IN ('general', 'praise');

ALTER TABLE feedback
  ADD CONSTRAINT feedback_status_check CHECK (status IN ('open', 'resolved')),
  ADD CONSTRAINT feedback_type_check CHECK (type IN ('bug', 'feature', 'other'));
