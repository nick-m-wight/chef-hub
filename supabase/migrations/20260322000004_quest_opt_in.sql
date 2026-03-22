-- Add quest opt-in preference to profiles.
-- null  = never asked (show splash on first /quest visit)
-- true  = opted in  (show quest world + quest nav link)
-- false = opted out (redirect to dashboard, hide quest nav)

ALTER TABLE profiles
  ADD COLUMN IF NOT EXISTS quest_opted_in boolean DEFAULT null;
