-- Seed data for ChefHub development
-- Note: This assumes you have test auth users created first

-- Insert sample profiles (replace UUIDs with actual auth user IDs)
-- Format: INSERT INTO profiles (id, role, username, display_name, bio)
-- VALUES ('your-auth-user-id', 'chef', 'username', 'Display Name', 'Bio text');

-- Example chef profiles (only seeding the 3 users you've created in Supabase Auth)
INSERT INTO profiles (id, role, username, display_name, bio) VALUES
('9050ad81-6a93-4b8d-a6ea-beee3c603226', 'chef', 'marco-rossi', 'Marco Rossi', 'Authentic Italian cuisine from the heart of Tuscany. 15 years of experience.'),
('61b06045-2db2-4a17-baa0-d249763791c7', 'chef', 'yuki-tanaka', 'Yuki Tanaka', 'Traditional Japanese kaiseki and modern fusion. Tokyo-trained.'),
('32c5af0a-4575-469f-88d2-b85698e11c51', 'chef', 'maria-garcia', 'Maria Garcia', 'Mexican street food elevated. Oaxacan family recipes passed down for generations.');

-- Insert chef details (only for the 3 chefs above)
INSERT INTO chefs (id, slug, tagline, cuisines, location, base_rate, is_verified, is_approved, rating, total_reviews, follower_count) VALUES
('9050ad81-6a93-4b8d-a6ea-beee3c603226', 'marco-rossi', 'Tuscan soul in every dish', ARRAY['Italian', 'Mediterranean'], 'San Francisco, CA', 28000, TRUE, TRUE, 4.9, 127, 12500),
('61b06045-2db2-4a17-baa0-d249763791c7', 'yuki-tanaka', 'Precision meets artistry', ARRAY['Japanese'], 'Los Angeles, CA', 32000, TRUE, TRUE, 4.95, 89, 18300),
('32c5af0a-4575-469f-88d2-b85698e11c51', 'maria-garcia', 'Abuela''s recipes, modern presentation', ARRAY['Mexican', 'Latin American'], 'Austin, TX', 25000, TRUE, TRUE, 4.85, 156, 9800);

-- Insert sample videos (only for the 3 chefs we have)
INSERT INTO videos (chef_id, title, description, cuisine, tier, price_cents, view_count, is_live, published_at) VALUES
-- Marco Rossi videos
('9050ad81-6a93-4b8d-a6ea-beee3c603226', 'Perfect Handmade Pasta from Scratch', 'Learn the art of making fresh pasta dough and shaping traditional Italian pasta.', 'Italian', 'free', NULL, 45230, FALSE, NOW() - INTERVAL '7 days'),
('9050ad81-6a93-4b8d-a6ea-beee3c603226', 'Tuscan Ribollita: The Ultimate Comfort Soup', 'A hearty Tuscan bread soup that warms the soul. Family recipe included.', 'Italian', 'signature', 1200, 8920, FALSE, NOW() - INTERVAL '3 days'),
('9050ad81-6a93-4b8d-a6ea-beee3c603226', 'LIVE: Sunday Supper - Making Lasagna', 'Join me for a live cooking session as I prepare my famous lasagna.', 'Italian', 'free', NULL, 3240, TRUE, NOW()),

-- Yuki Tanaka videos
('61b06045-2db2-4a17-baa0-d249763791c7', 'Introduction to Sushi Rolling', 'Master the basics of sushi preparation and rolling techniques.', 'Japanese', 'free', NULL, 62100, FALSE, NOW() - INTERVAL '14 days'),
('61b06045-2db2-4a17-baa0-d249763791c7', 'Advanced Sashimi Knife Skills', 'Professional knife techniques for perfect sashimi cuts.', 'Japanese', 'feature', 2500, 12400, FALSE, NOW() - INTERVAL '5 days'),
('61b06045-2db2-4a17-baa0-d249763791c7', 'Ramen from Scratch: 3-Day Process', 'The complete guide to making authentic tonkotsu ramen at home.', 'Japanese', 'reserved', 3500, 6780, FALSE, NOW() - INTERVAL '1 day'),

-- Maria Garcia videos
('32c5af0a-4575-469f-88d2-b85698e11c51', 'Street Tacos: Authentic Al Pastor', 'Learn to make tacos al pastor just like in Mexico City.', 'Mexican', 'free', NULL, 38900, FALSE, NOW() - INTERVAL '10 days'),
('32c5af0a-4575-469f-88d2-b85698e11c51', 'Mole Negro: The King of Moles', 'A complex, rich mole sauce with 30+ ingredients. Worth every minute.', 'Mexican', 'tasting', 1800, 7650, FALSE, NOW() - INTERVAL '4 days'),
('32c5af0a-4575-469f-88d2-b85698e11c51', 'LIVE: Taco Tuesday Fiesta', 'Live taco making session - request your favorite fillings!', 'Mexican', 'free', NULL, 2150, TRUE, NOW());

-- Note: To use this seed data:
-- 1. First create auth users in Supabase Auth dashboard or via API
-- 2. Replace the UUIDs above with the actual auth user IDs
-- 3. Run this SQL in the Supabase SQL Editor
