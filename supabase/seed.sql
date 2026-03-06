-- Seed data for ChefHub development
-- Note: This assumes you have test auth users created first

-- Insert sample profiles (replace UUIDs with actual auth user IDs)
-- Format: INSERT INTO profiles (id, role, username, display_name, bio)
-- VALUES ('your-auth-user-id', 'chef', 'username', 'Display Name', 'Bio text');

-- Example chef profiles (you'll need to create auth users first and replace these IDs)
INSERT INTO profiles (id, role, username, display_name, bio) VALUES
('11111111-1111-1111-1111-111111111111', 'chef', 'marco-rossi', 'Marco Rossi', 'Authentic Italian cuisine from the heart of Tuscany. 15 years of experience.'),
('22222222-2222-2222-2222-222222222222', 'chef', 'yuki-tanaka', 'Yuki Tanaka', 'Traditional Japanese kaiseki and modern fusion. Tokyo-trained.'),
('33333333-3333-3333-3333-333333333333', 'chef', 'maria-garcia', 'Maria Garcia', 'Mexican street food elevated. Oaxacan family recipes passed down for generations.'),
('44444444-4444-4444-4444-444444444444', 'chef', 'jean-pierre', 'Jean-Pierre Laurent', 'Classic French techniques with a modern twist. Michelin-star trained.'),
('55555555-5555-5555-5555-555555555555', 'chef', 'alex-chen', 'Alex Chen', 'Chinese regional cuisines, specializing in Sichuan and Cantonese.'),
('66666666-6666-6666-6666-666666666666', 'chef', 'priya-patel', 'Priya Patel', 'North and South Indian flavors. Vegetarian specialist.'),
('77777777-7777-7777-7777-777777777777', 'viewer', 'foodlover', 'Food Enthusiast', 'Love trying new cuisines and learning from the best!'),
('88888888-8888-8888-8888-888888888888', 'viewer', 'homecook', 'Home Cook', 'Always looking to improve my cooking skills');

-- Insert chef details
INSERT INTO chefs (id, slug, tagline, cuisines, location, base_rate, is_verified, is_approved, rating, total_reviews, follower_count) VALUES
('11111111-1111-1111-1111-111111111111', 'marco-rossi', 'Tuscan soul in every dish', ARRAY['Italian', 'Mediterranean'], 'San Francisco, CA', 28000, TRUE, TRUE, 4.9, 127, 12500),
('22222222-2222-2222-2222-222222222222', 'yuki-tanaka', 'Precision meets artistry', ARRAY['Japanese'], 'Los Angeles, CA', 32000, TRUE, TRUE, 4.95, 89, 18300),
('33333333-3333-3333-3333-333333333333', 'maria-garcia', 'Abuela''s recipes, modern presentation', ARRAY['Mexican', 'Latin American'], 'Austin, TX', 25000, TRUE, TRUE, 4.85, 156, 9800),
('44444444-4444-4444-4444-444444444444', 'jean-pierre', 'From Paris with flavor', ARRAY['French', 'European'], 'New York, NY', 35000, TRUE, TRUE, 4.92, 201, 22100),
('55555555-5555-5555-5555-555555555555', 'alex-chen', 'Fire, wok, and passion', ARRAY['Chinese', 'Asian Fusion'], 'Seattle, WA', 27000, TRUE, TRUE, 4.88, 143, 11200),
('66666666-6666-6666-6666-666666666666', 'priya-patel', 'Spice, love, and tradition', ARRAY['Indian', 'Vegetarian'], 'Chicago, IL', 24000, TRUE, TRUE, 4.91, 98, 8500);

-- Insert sample videos
INSERT INTO videos (chef_id, title, description, cuisine, tier, price_cents, view_count, is_live, published_at) VALUES
-- Marco Rossi videos
('11111111-1111-1111-1111-111111111111', 'Perfect Handmade Pasta from Scratch', 'Learn the art of making fresh pasta dough and shaping traditional Italian pasta.', 'Italian', 'free', NULL, 45230, FALSE, NOW() - INTERVAL '7 days'),
('11111111-1111-1111-1111-111111111111', 'Tuscan Ribollita: The Ultimate Comfort Soup', 'A hearty Tuscan bread soup that warms the soul. Family recipe included.', 'Italian', 'signature', 1200, 8920, FALSE, NOW() - INTERVAL '3 days'),
('11111111-1111-1111-1111-111111111111', 'LIVE: Sunday Supper - Making Lasagna', 'Join me for a live cooking session as I prepare my famous lasagna.', 'Italian', 'free', NULL, 3240, TRUE, NOW()),

-- Yuki Tanaka videos
('22222222-2222-2222-2222-222222222222', 'Introduction to Sushi Rolling', 'Master the basics of sushi preparation and rolling techniques.', 'Japanese', 'free', NULL, 62100, FALSE, NOW() - INTERVAL '14 days'),
('22222222-2222-2222-2222-222222222222', 'Advanced Sashimi Knife Skills', 'Professional knife techniques for perfect sashimi cuts.', 'Japanese', 'feature', 2500, 12400, FALSE, NOW() - INTERVAL '5 days'),
('22222222-2222-2222-2222-222222222222', 'Ramen from Scratch: 3-Day Process', 'The complete guide to making authentic tonkotsu ramen at home.', 'Japanese', 'reserved', 3500, 6780, FALSE, NOW() - INTERVAL '1 day'),

-- Maria Garcia videos
('33333333-3333-3333-3333-333333333333', 'Street Tacos: Authentic Al Pastor', 'Learn to make tacos al pastor just like in Mexico City.', 'Mexican', 'free', NULL, 38900, FALSE, NOW() - INTERVAL '10 days'),
('33333333-3333-3333-3333-333333333333', 'Mole Negro: The King of Moles', 'A complex, rich mole sauce with 30+ ingredients. Worth every minute.', 'Mexican', 'tasting', 1800, 7650, FALSE, NOW() - INTERVAL '4 days'),
('33333333-3333-3333-3333-333333333333', 'LIVE: Taco Tuesday Fiesta', 'Live taco making session - request your favorite fillings!', 'Mexican', 'free', NULL, 2150, TRUE, NOW()),

-- Jean-Pierre Laurent videos
('44444444-4444-4444-4444-444444444444', 'French Omelette Mastery', 'The technique behind the perfect French omelette.', 'French', 'free', NULL, 54200, FALSE, NOW() - INTERVAL '12 days'),
('44444444-4444-4444-4444-444444444444', 'Beef Bourguignon: A Classic Reimagined', 'Traditional French beef stew with my signature touches.', 'French', 'signature', 1500, 11230, FALSE, NOW() - INTERVAL '6 days'),
('44444444-4444-4444-4444-444444444444', 'Soufflé Secrets: Sweet and Savory', 'Unlock the mystery of the perfect soufflé.', 'French', 'feature', 2200, 9870, FALSE, NOW() - INTERVAL '2 days'),

-- Alex Chen videos
('55555555-5555-5555-5555-555555555555', 'Wok Techniques for Home Cooks', 'Master the wok with proper heat control and techniques.', 'Chinese', 'free', NULL, 41500, FALSE, NOW() - INTERVAL '9 days'),
('55555555-5555-5555-5555-555555555555', 'Authentic Kung Pao Chicken', 'The real recipe from Sichuan, properly balanced and fiery.', 'Chinese', 'signature', 1300, 10120, FALSE, NOW() - INTERVAL '5 days'),
('55555555-5555-5555-5555-555555555555', 'LIVE: Dumpling Folding Workshop', 'Learn 10 different dumpling folding techniques live!', 'Chinese', 'free', NULL, 1980, TRUE, NOW()),

-- Priya Patel videos
('66666666-6666-6666-6666-666666666666', 'Perfect Dal: Simple and Satisfying', 'A foundational Indian lentil dish that everyone should know.', 'Indian', 'free', NULL, 29800, FALSE, NOW() - INTERVAL '8 days'),
('66666666-6666-6666-6666-666666666666', 'Paneer from Scratch + 3 Dishes', 'Make your own paneer and use it in three delicious recipes.', 'Indian', 'tasting', 1600, 8340, FALSE, NOW() - INTERVAL '4 days'),
('66666666-6666-6666-6666-666666666666', 'Vegetarian Biryani: Layer by Layer', 'The complete guide to making aromatic vegetarian biryani.', 'Indian', 'signature', 1400, 9210, FALSE, NOW() - INTERVAL '1 day');

-- Insert sample follows
INSERT INTO follows (viewer_id, chef_id) VALUES
('77777777-7777-7777-7777-777777777777', '11111111-1111-1111-1111-111111111111'),
('77777777-7777-7777-7777-777777777777', '22222222-2222-2222-2222-222222222222'),
('77777777-7777-7777-7777-777777777777', '33333333-3333-3333-3333-333333333333'),
('88888888-8888-8888-8888-888888888888', '44444444-4444-4444-4444-444444444444'),
('88888888-8888-8888-8888-888888888888', '55555555-5555-5555-5555-555555555555');

-- Note: To use this seed data:
-- 1. First create auth users in Supabase Auth dashboard or via API
-- 2. Replace the UUIDs above with the actual auth user IDs
-- 3. Run this SQL in the Supabase SQL Editor
