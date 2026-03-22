-- ============================================================
-- Character Art System — Apron + Seasonal equipment slots
-- New item categories: apron, seasonal
-- New equipment columns: apron_item_id, seasonal_item_id
-- Seasonal items: earnable via quests; purchasable premium variants
-- ============================================================

-- Extend category constraint to include new types
ALTER TABLE items DROP CONSTRAINT IF EXISTS items_category_check;
ALTER TABLE items ADD CONSTRAINT items_category_check
  CHECK (category IN ('knife','cookware','tool','appliance','apron','seasonal'));

-- Purchasable flag for seasonal premium variants (Stripe flow — future)
ALTER TABLE items
  ADD COLUMN IF NOT EXISTS is_purchasable     boolean  DEFAULT false,
  ADD COLUMN IF NOT EXISTS purchase_price_cents integer;

-- New equipment slots
ALTER TABLE player_equipment
  ADD COLUMN IF NOT EXISTS apron_item_id    uuid REFERENCES items,
  ADD COLUMN IF NOT EXISTS seasonal_item_id uuid REFERENCES items;

-- ============================================================
-- Seed: Aprons (level-gated, early unlock)
-- ============================================================
INSERT INTO items (slug, name, description, category, rarity, unlock_technique, unlock_xp_level, unlock_quest_streak, css_value, icon, sort_order) VALUES

('apron-basic',
 'Canvas Apron',
 'Simple and clean. The first thing a real cook puts on.',
 'apron', 'common',
 'Kitchen readiness — every completed quest builds the habit',
 3, NULL,
 'bg-sky/10 border-sky/25 text-sky', '🥼', 10),

('apron-chef',
 'Chef''s Cross-Back Apron',
 'Double bib, cross-back straps, deep pockets. The real thing.',
 'apron', 'uncommon',
 'Station ownership — you own your station',
 10, NULL,
 'bg-sky/15 border-sky/35 text-sky', '🥼', 20),

('apron-master',
 'Black Waxed Canvas Apron',
 'Worn by the obsessed. The kitchen equivalent of a black belt.',
 'apron', 'rare',
 'Craft identity — the mark of someone who never stops learning',
 20, NULL,
 'bg-sky/20 border-sky/40 text-sky', '🥼', 30),

-- ============================================================
-- Seed: Seasonal items — Spring 2026
-- Base versions: earnable via seasonal quest completions
-- is_purchasable=true marks premium cosmetic variants (Stripe — future)
-- ============================================================
('seasonal-spring-2026-fairy-whisk',
 'Fairy Whisk',
 'Forged from morning dew and first blossoms. Meringues peak without effort.',
 'seasonal', 'rare',
 'Spring magic — your whipped creams achieve impossible peaks',
 NULL, NULL,
 'bg-green/15 border-green/35 text-green', '✨', 10),

('seasonal-spring-2026-bloom-ladle',
 'Bloom Ladle',
 'Carved from a single cherry branch. Every soup served becomes an occasion.',
 'seasonal', 'uncommon',
 'Spring renewal — broths carry a sweetness no recipe explains',
 NULL, NULL,
 'bg-green/10 border-green/25 text-green', '🌸', 20),

-- Summer 2026
('seasonal-summer-2026-ember-tongs',
 'Ember Tongs',
 'Forged in a midsummer bonfire. Proteins caramelize before the pan is even hot.',
 'seasonal', 'rare',
 'Summer fire — the Maillard reaction bends to your will',
 NULL, NULL,
 'bg-amber/20 border-amber/40 text-amber', '🔥', 10),

('seasonal-summer-2026-solar-mortar',
 'Solar Mortar',
 'Stone kissed by the solstice sun. Spice pastes ground here carry warmth for days.',
 'seasonal', 'uncommon',
 'Summer heat — spice pastes achieve impossible depth',
 NULL, NULL,
 'bg-amber/15 border-amber/35 text-amber', '☀️', 20),

-- Fall 2026
('seasonal-fall-2026-harvest-cleaver',
 'Harvest Cleaver',
 'Heavy as autumn itself. Root vegetables yield without resistance.',
 'seasonal', 'rare',
 'Fall harvest — every root veg prep becomes ceremony',
 NULL, NULL,
 'bg-red/20 border-red/40 text-red', '🍂', 10),

('seasonal-fall-2026-ancestor-spoon',
 'Ancestor''s Spoon',
 'Passed through generations. Stews stirred with this carry the memory of every cook before you.',
 'seasonal', 'legendary',
 'Fall memory — slow-cooked dishes reach an impossible richness',
 NULL, NULL,
 'bg-gold/10 border-gold/30 text-gold', '🍵', 20),

-- Winter 2026
('seasonal-winter-2026-frost-pin',
 'Frost Rolling Pin',
 'Carved from glacial oak. Pastry dough rolls perfectly thin, every time.',
 'seasonal', 'rare',
 'Winter precision — laminated doughs achieve crystalline layers',
 NULL, NULL,
 'bg-sky/20 border-sky/40 text-sky', '❄️', 10),

('seasonal-winter-2026-crystal-therm',
 'Crystal Thermometer',
 'Reads temperature before the probe even touches the food.',
 'seasonal', 'legendary',
 'Winter mastery — you know doneness before you even check',
 NULL, NULL,
 'bg-gold/15 border-gold/35 text-gold', '🔮', 20)

ON CONFLICT (slug) DO NOTHING;
