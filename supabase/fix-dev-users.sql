DELETE FROM chefs WHERE slug = 'dev-chef';

INSERT INTO chefs (id, slug, tagline, cuisines, location, base_rate, is_verified, is_approved, background_check_status, servsafe_verified, rating, total_reviews, follower_count, created_at) VALUES ('00000000-0000-0000-0000-000000000001', 'dev-chef', 'Cooking up great code', ARRAY['American','Italian'], 'Minneapolis, MN', 25000, true, true, 'clear', true, 4.9, 7, 120, now());
