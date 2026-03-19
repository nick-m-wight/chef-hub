-- Seed dev users for local development (DEV_BYPASS_AUTH=true)
-- Run once in Supabase dashboard → SQL Editor
--
-- Dev Chef   → 00000000-0000-4000-8000-000000000001  (role: chef)
-- Dev Viewer → 00000000-0000-4000-8000-000000000002  (role: viewer)
-- To test a booking end-to-end: switch DEV_ROLE to "viewer", book /chef/dev-chef,
-- then switch to "chef" to see and confirm it in /studio/bookings.
--
-- If you already ran the old seed (with 00000000-0000-0000-... IDs), run the
-- UPDATE block at the bottom first to migrate the existing rows.

-- ── Fresh install ────────────────────────────────────────────────────────────

INSERT INTO auth.users (
  id, email, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data,
  created_at, updated_at, aud, role
) VALUES (
  '00000000-0000-4000-8000-000000000001',
  'devchef@chefhub.local',
  now(),
  '{"provider":"email","providers":["email"]}',
  '{}',
  now(), now(), 'authenticated', 'authenticated'
) ON CONFLICT (id) DO NOTHING;

INSERT INTO auth.users (
  id, email, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data,
  created_at, updated_at, aud, role
) VALUES (
  '00000000-0000-4000-8000-000000000002',
  'devviewer@chefhub.local',
  now(),
  '{"provider":"email","providers":["email"]}',
  '{}',
  now(), now(), 'authenticated', 'authenticated'
) ON CONFLICT (id) DO NOTHING;

INSERT INTO profiles (id, role, username, display_name, bio, created_at)
VALUES (
  '00000000-0000-4000-8000-000000000001',
  'chef', 'devchef', 'Dev Chef',
  'Local dev account for testing ChefHub as a chef.', now()
) ON CONFLICT (id) DO NOTHING;

INSERT INTO profiles (id, role, username, display_name, created_at)
VALUES (
  '00000000-0000-4000-8000-000000000002',
  'viewer', 'devviewer', 'Dev Viewer', now()
) ON CONFLICT (id) DO NOTHING;

INSERT INTO chefs (
  id, slug, tagline, cuisines, location,
  base_rate, is_verified, is_approved,
  background_check_status, servsafe_verified,
  rating, total_reviews, follower_count, created_at
) VALUES (
  '00000000-0000-4000-8000-000000000001',
  'dev-chef', 'Cooking up great code',
  ARRAY['American', 'Italian'], 'Minneapolis, MN',
  25000, true, true, 'clear', true, 4.9, 7, 120, now()
) ON CONFLICT (id) DO NOTHING;

-- ── Already ran the old seed? Run these UPDATEs instead ─────────────────────

-- UPDATE auth.users SET id = '00000000-0000-4000-8000-000000000001' WHERE id = '00000000-0000-0000-0000-000000000001';
-- UPDATE auth.users SET id = '00000000-0000-4000-8000-000000000002' WHERE id = '00000000-0000-0000-0000-000000000002';
-- UPDATE profiles   SET id = '00000000-0000-4000-8000-000000000001' WHERE id = '00000000-0000-0000-0000-000000000001';
-- UPDATE profiles   SET id = '00000000-0000-4000-8000-000000000002' WHERE id = '00000000-0000-0000-0000-000000000002';
-- UPDATE chefs      SET id = '00000000-0000-4000-8000-000000000001' WHERE id = '00000000-0000-0000-0000-000000000001';
