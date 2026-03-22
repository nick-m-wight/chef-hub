-- Dev-only seed: create a guest profile so the DevPanel can operate
-- without a real auth session in development.
-- This row is safe to keep in production — it has no auth.users entry,
-- no stripe data, no personal info. RLS prevents any public access to it.

INSERT INTO profiles (id, role, username, display_name, quest_opted_in)
VALUES ('00000000-0000-0000-0000-000000000099', 'viewer', 'dev-guest', 'Dev Guest', true)
ON CONFLICT (id) DO NOTHING;
