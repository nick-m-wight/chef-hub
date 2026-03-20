-- Merch seed data for ChefHub development
-- Run after seed.sql and after the merch_store migration
-- Finish with: SELECT refresh_merch_featured();

-- ── Marco Rossi ───────────────────────────────────────────────────────────────
INSERT INTO merch (chef_id, fulfillment, product_type, title, description, price_cents, image_urls, tags, sales_count, tag_label, published_at) VALUES

-- Bestseller (high sales_count → will win community shop slot)
(
  '9050ad81-6a93-4b8d-a6ea-beee3c603226',
  'printful', 'apron',
  'Marco Rossi Signature Apron',
  'Heavy-duty canvas apron with the Rossi crest embroidered in gold. The same one Marco wears on stream.',
  4900,
  ARRAY['https://images.unsplash.com/photo-1588286840104-8957b019727f?w=600&q=80'],
  ARRAY['apron', 'kitchen', 'gift'],
  142, 'Bestseller',
  NOW() - INTERVAL '45 days'
),

-- Mid seller
(
  '9050ad81-6a93-4b8d-a6ea-beee3c603226',
  'printful', 'mug',
  'Buongiorno Coffee Mug',
  'Start every morning the Italian way. 15oz ceramic mug with Marco''s handwritten "Buongiorno" script.',
  2400,
  ARRAY['https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?w=600&q=80'],
  ARRAY['mug', 'kitchen', 'gift'],
  67, NULL,
  NOW() - INTERVAL '30 days'
),

-- Fresh drop (published within 14 days → gets +10 boost)
(
  '9050ad81-6a93-4b8d-a6ea-beee3c603226',
  'external', NULL,
  'Tuscany at Home — Marco''s Cookbook',
  '120 authentic Tuscan recipes with technique breakdowns and wine pairings. Signed copies available.',
  3800,
  ARRAY['https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=600&q=80'],
  ARRAY['cookbook', 'italian', 'gift'],
  8, 'New',
  NOW() - INTERVAL '5 days'
),

-- Draft (not published — won't appear in shop)
(
  '9050ad81-6a93-4b8d-a6ea-beee3c603226',
  'printful', 't-shirt',
  'ChefHub x Marco Collab Tee',
  'Upcoming limited drop.',
  3200,
  NULL,
  ARRAY['apparel'],
  0, NULL,
  NULL
);

-- ── Yuki Tanaka ───────────────────────────────────────────────────────────────
INSERT INTO merch (chef_id, fulfillment, product_type, title, description, price_cents, image_urls, tags, sales_count, tag_label, published_at) VALUES

-- Bestseller
(
  '61b06045-2db2-4a17-baa0-d249763791c7',
  'external', NULL,
  'Yuki''s Knife Roll — 8-Pocket Canvas',
  'The exact knife roll Yuki uses. Full-grain canvas, waxed cotton lining, brass snaps. Fits up to 10 knives.',
  12800,
  ARRAY['https://images.unsplash.com/photo-1593642632559-0c6d3fc62b89?w=600&q=80'],
  ARRAY['knives', 'tools', 'gift'],
  98, 'As seen on stream',
  NOW() - INTERVAL '60 days'
),

-- Mid seller
(
  '61b06045-2db2-4a17-baa0-d249763791c7',
  'printful', 'apron',
  'Precision Kitchen Apron',
  'Clean, minimal design. "Precision" embroidered in Japanese characters across the chest.',
  4200,
  ARRAY['https://images.unsplash.com/photo-1585771724684-38269d6639fd?w=600&q=80'],
  ARRAY['apron', 'kitchen'],
  44, NULL,
  NOW() - INTERVAL '25 days'
),

-- Fresh drop
(
  '61b06045-2db2-4a17-baa0-d249763791c7',
  'printful', 'mug',
  'Matcha Hour Ceramic Mug',
  'Matte black 12oz mug with gold Kanji for "matcha." Microwave and dishwasher safe.',
  2200,
  ARRAY['https://images.unsplash.com/photo-1572119865084-43c285814d63?w=600&q=80'],
  ARRAY['mug', 'kitchen', 'gift'],
  3, 'New',
  NOW() - INTERVAL '3 days'
);

-- ── Maria Garcia ──────────────────────────────────────────────────────────────
INSERT INTO merch (chef_id, fulfillment, product_type, title, description, price_cents, image_urls, tags, sales_count, tag_label, published_at) VALUES

-- Bestseller
(
  '32c5af0a-4575-469f-88d2-b85698e11c51',
  'printful', 'apron',
  'Abuela''s Kitchen Apron',
  'Vibrant embroidered apron inspired by Oaxacan textile patterns. One size fits all.',
  4500,
  ARRAY['https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=600&q=80'],
  ARRAY['apron', 'kitchen', 'gift'],
  211, 'Bestseller',
  NOW() - INTERVAL '90 days'
),

-- Mid seller
(
  '32c5af0a-4575-469f-88d2-b85698e11c51',
  'external', NULL,
  'Tortilla Press — Cast Iron 8"',
  'The press Maria uses every stream. Pre-seasoned cast iron, makes perfect rounds every time.',
  3600,
  ARRAY['https://images.unsplash.com/photo-1565299585323-38d6b0865b47?w=600&q=80'],
  ARRAY['cookware', 'tools', 'mexican'],
  79, NULL,
  NOW() - INTERVAL '50 days'
),

-- Fresh drop
(
  '32c5af0a-4575-469f-88d2-b85698e11c51',
  'printful', 'mug',
  'Café de Olla Mug',
  '15oz mug with the traditional clay pot illustration. Because good coffee is non-negotiable.',
  2100,
  ARRAY['https://images.unsplash.com/photo-1544787219-7f47ccb76574?w=600&q=80'],
  ARRAY['mug', 'kitchen', 'gift'],
  12, 'New',
  NOW() - INTERVAL '8 days'
),

-- Extra listing to fill the grid
(
  '32c5af0a-4575-469f-88d2-b85698e11c51',
  'external', NULL,
  'Oaxaca on a Plate — Maria''s Cookbook',
  'Street food, moles, and celebration dishes from three generations of Garcia women.',
  3500,
  ARRAY['https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=600&q=80'],
  ARRAY['cookbook', 'mexican', 'gift'],
  55, NULL,
  NOW() - INTERVAL '20 days'
);

-- ── Initialize featured flags ─────────────────────────────────────────────────
-- Run this after inserting to set is_featured on the top item per chef
SELECT refresh_merch_featured();
