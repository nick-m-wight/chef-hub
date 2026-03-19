-- Seed dev users for local development (DEV_BYPASS_AUTH=true)
-- Run once in Supabase dashboard → SQL Editor
--
-- Dev Chef  → 00000000-0000-0000-0000-000000000001  (role: chef)
-- Dev Viewer → 00000000-0000-0000-0000-000000000002  (role: viewer)
-- To test a booking end-to-end: switch to "viewer", book /chef/dev-chef,
-- then switch to "chef" to see and confirm it in /studio/bookings.

-- 1. Auth user (required for FK from profiles → auth.users)
INSERT INTO auth.users (
  id, email, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data,
  created_at, updated_at, aud, role
) VALUES (
  '00000000-0000-0000-0000-000000000001',
  'dev@chefhub.local',
  now(),
  '{"provider":"email","providers":["email"]}',
  '{}',
  now(), now(), 'authenticated', 'authenticated'
) ON CONFLICT (id) DO NOTHING;

-- 2. Profile
INSERT INTO profiles (id, role, username, display_name, bio, created_at)
VALUES (
  '00000000-0000-0000-0000-000000000001',
  'chef',
  'devchef',
  'Dev Chef',
  'Local dev account for testing ChefHub as a chef.',
  now()
) ON CONFLICT (id) DO NOTHING;

-- Dev Viewer auth user + profile
INSERT INTO auth.users (
  id, email, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data,
  created_at, updated_at, aud, role
) VALUES (
  '00000000-0000-0000-0000-000000000002',
  'devviewer@chefhub.local',
  now(),
  '{"provider":"email","providers":["email"]}',
  '{}',
  now(), now(), 'authenticated', 'authenticated'
) ON CONFLICT (id) DO NOTHING;

INSERT INTO profiles (id, role, username, display_name, created_at)
VALUES (
  '00000000-0000-0000-0000-000000000002',
  'viewer',
  'devviewer',
  'Dev Viewer',
  now()
) ON CONFLICT (id) DO NOTHING;

-- 3. Chef record
INSERT INTO chefs (
  id, slug, tagline, cuisines, location,
  base_rate, is_verified, is_approved,
  background_check_status, servsafe_verified,
  rating, total_reviews, follower_count, created_at
) VALUES (
  '00000000-0000-0000-0000-000000000001',
  'dev-chef',
  'Cooking up great code',
  ARRAY['American', 'Italian'],
  'Minneapolis, MN',
  25000,       -- $250/hr base rate
  true,
  true,        -- is_approved = true so requireChef() passes
  'clear',
  true,
  4.9,
  7,
  120,
  now()
) ON CONFLICT (id) DO NOTHING;
