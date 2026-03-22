-- Dev-only seed: create a guest profile so the DevPanel can operate
-- without a real auth session in development.
-- Must insert into auth.users first to satisfy the profiles FK.

INSERT INTO auth.users (
  id,
  aud,
  role,
  email,
  encrypted_password,
  email_confirmed_at,
  created_at,
  updated_at,
  raw_app_meta_data,
  raw_user_meta_data,
  is_super_admin
)
VALUES (
  '00000000-0000-0000-0000-000000000099',
  'authenticated',
  'authenticated',
  'devguest@chefhub.local',
  '',
  now(),
  now(),
  now(),
  '{"provider":"email","providers":["email"]}',
  '{}',
  false
)
ON CONFLICT (id) DO NOTHING;

INSERT INTO profiles (id, role, username, display_name, quest_opted_in)
VALUES ('00000000-0000-0000-0000-000000000099', 'viewer', 'dev-guest', 'Dev Guest', true)
ON CONFLICT (id) DO NOTHING;
