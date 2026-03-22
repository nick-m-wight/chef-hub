-- ============================================================
-- Character Items System — Cooking Equipment
-- items: catalog of XP-unlockable real kitchen tools
-- player_inventory: which items a viewer has unlocked (append-only)
-- player_equipment: 4-slot active kit per viewer
--   slots: knife · cookware · tool · appliance
-- ============================================================

CREATE TABLE items (
  id                  uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug                text UNIQUE NOT NULL,
  name                text NOT NULL,
  description         text NOT NULL,
  category            text NOT NULL CHECK (category IN ('knife','cookware','tool','appliance')),
  rarity              text NOT NULL CHECK (rarity IN ('common','uncommon','rare','legendary')),
  unlock_technique    text NOT NULL,   -- human-readable: what cooking this unlocks
  unlock_xp_level     integer,
  unlock_quest_streak integer,
  css_value           text NOT NULL,   -- slot accent class in character preview
  icon                text,
  sort_order          integer DEFAULT 0,
  created_at          timestamptz DEFAULT now()
);

CREATE TABLE player_inventory (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  viewer_id   uuid REFERENCES profiles NOT NULL,
  item_id     uuid REFERENCES items NOT NULL,
  unlocked_at timestamptz DEFAULT now(),
  UNIQUE (viewer_id, item_id)
);

CREATE TABLE player_equipment (
  viewer_id           uuid PRIMARY KEY REFERENCES profiles NOT NULL,
  knife_item_id       uuid REFERENCES items,
  cookware_item_id    uuid REFERENCES items,
  tool_item_id        uuid REFERENCES items,
  appliance_item_id   uuid REFERENCES items,
  updated_at          timestamptz DEFAULT now()
);

-- RLS
ALTER TABLE items ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Items public read" ON items FOR SELECT USING (true);

ALTER TABLE player_inventory ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Viewer reads own inventory" ON player_inventory
  FOR SELECT USING (viewer_id = auth.uid());
CREATE POLICY "Viewer inserts own inventory" ON player_inventory
  FOR INSERT WITH CHECK (viewer_id = auth.uid());

ALTER TABLE player_equipment ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Viewer reads own equipment" ON player_equipment
  FOR SELECT USING (viewer_id = auth.uid());
CREATE POLICY "Viewer upserts own equipment" ON player_equipment
  FOR ALL USING (viewer_id = auth.uid()) WITH CHECK (viewer_id = auth.uid());

-- ============================================================
-- Seed 20 items — Knives (5)
-- ============================================================

INSERT INTO items (slug, name, description, category, rarity, unlock_technique, unlock_xp_level, unlock_quest_streak, css_value, icon, sort_order) VALUES

-- KNIVES
('knife-paring',
 'Paring Knife',
 'Your first knife. Peeling, trimming, scoring — the foundation of every prep station.',
 'knife', 'common',
 'Basic prep: peeling, trimming, segmenting citrus',
 1, NULL,
 'bg-red/10 border-red/25 text-red',
 '🔪', 10),

('knife-chefs',
 'Chef''s Knife 8-inch',
 'The workhorse of the kitchen. Once you have this, you can cook almost anything.',
 'knife', 'common',
 'Dicing, mincing, chiffonade, breaking down poultry',
 5, NULL,
 'bg-red/10 border-red/25 text-red',
 '🔪', 20),

('knife-santoku',
 'Santoku 7"',
 'Japanese all-purpose blade. Unlocks precision knife skills and Asian technique quests.',
 'knife', 'uncommon',
 'Julienne, brunoise, katsuramuki thin-sheet cuts',
 12, NULL,
 'bg-red/15 border-red/35 text-red',
 '🗡️', 30),

('knife-boning',
 'Boning Knife',
 'Flexible blade that gets into the joint. Required for breaking down whole animals.',
 'knife', 'uncommon',
 'Butchery: whole chicken, rack of ribs, fish fillets',
 NULL, 7,
 'bg-red/15 border-red/35 text-red',
 '🔪', 40),

('knife-gyuto',
 'Gyuto 270mm',
 'A professional single-bevel gyuto. The blade of a chef who has earned it.',
 'knife', 'rare',
 'Advanced proteins, paper-thin sashimi, precision fabrication',
 25, NULL,
 'bg-red/20 border-red/40 text-red',
 '⚔️', 50),

-- COOKWARE
('cookware-nonstick',
 'Nonstick Pan 10"',
 'The tutorial pan. Eggs, fish, delicate proteins — low-stick cooking for beginners.',
 'cookware', 'common',
 'Scrambled eggs, pan sauces, fish skin-side down',
 1, NULL,
 'bg-amber/10 border-amber/25 text-amber',
 '🍳', 10),

('cookware-cast-iron',
 'Cast Iron Skillet 12"',
 'Gets screaming hot and stays there. Unlocks searing, stovetop-to-oven, and cornbread.',
 'cookware', 'common',
 'Hard sear, oven braise, cast iron cornbread, smash burgers',
 6, NULL,
 'bg-amber/10 border-amber/25 text-amber',
 '🍳', 20),

('cookware-wok',
 'Carbon Steel Wok 14"',
 'High heat, fast motion. The wok teaches you fire control like nothing else.',
 'cookware', 'uncommon',
 'Wok hei stir-fry, fried rice, tossed noodles, tempering spices',
 13, NULL,
 'bg-amber/15 border-amber/35 text-amber',
 '🥘', 30),

('cookware-sauteuse',
 'Copper Sauteuse',
 'Responds to heat instantly. The pan of the classical French kitchen.',
 'cookware', 'rare',
 'Reduction sauces, beurre blanc, caramel, precise emulsions',
 22, NULL,
 'bg-amber/20 border-amber/40 text-amber',
 '🫕', 40),

('cookware-dutch-oven',
 'Enameled Dutch Oven 7qt',
 'The slow-cook heavyweight. Braises, daubes, and no-knead bread start here.',
 'cookware', 'legendary',
 'Braised short ribs, coq au vin, sourdough, beef bourguignon',
 38, NULL,
 'bg-gold/10 border-gold/30 text-gold',
 '🫕', 50),

-- TOOLS
('tool-wooden-spoon',
 'Wooden Spoon',
 'Humble and irreplaceable. Stirring, tasting, deglazing — the chef''s right hand.',
 'tool', 'common',
 'Stirring risotto, deglazing fond, making roux',
 1, NULL,
 'bg-green/10 border-green/25 text-green',
 '🥄', 10),

('tool-scale',
 'Kitchen Scale',
 'Bakers know: weight beats volume every time. Precision starts here.',
 'tool', 'common',
 'Baking by weight, precise seasoning, portion control',
 4, NULL,
 'bg-green/10 border-green/25 text-green',
 '⚖️', 20),

('tool-thermometer',
 'Instant-Read Thermometer',
 'Stop guessing. Pull the right temperature, every time.',
 'tool', 'uncommon',
 'Perfect steak doneness, safe poultry, candy stages, bread internal temp',
 9, NULL,
 'bg-green/15 border-green/35 text-green',
 '🌡️', 30),

('tool-mortar',
 'Mortar & Pestle',
 'Ancient tech that no machine truly replaces. Hand-ground pastes unlock deep flavor.',
 'tool', 'uncommon',
 'Curry pastes, guacamole, gremolata, spice toasting and grinding',
 NULL, 5,
 'bg-green/15 border-green/35 text-green',
 '🪨', 40),

('tool-mandoline',
 'Mandoline Slicer',
 'Paper-thin cuts in seconds. Required for gratins, chips, and carpaccio.',
 'tool', 'rare',
 'Gratin dauphinois, potato chips, fennel salad, vegetable carpaccio',
 18, NULL,
 'bg-green/20 border-green/40 text-green',
 '🔧', 50),

-- APPLIANCES
('appliance-blender',
 'High-Speed Blender',
 'Smooth soups, emulsified dressings, and the cleanest purées you''ve ever tasted.',
 'appliance', 'common',
 'Velvety soups, vinaigrettes, nut butters, green smoothies',
 7, NULL,
 'bg-sky/10 border-sky/25 text-sky',
 '🫙', 10),

('appliance-food-processor',
 'Food Processor',
 'Doughs, slaws, and hummus. The processor does in seconds what takes hands minutes.',
 'appliance', 'uncommon',
 'Pie dough, tabbouleh, hummus, slaw, pesto at scale',
 11, NULL,
 'bg-sky/15 border-sky/35 text-sky',
 '⚙️', 20),

('appliance-stand-mixer',
 'Stand Mixer 5qt',
 'Meringues, enriched doughs, and buttercream that holds its peak — properly.',
 'appliance', 'rare',
 'Swiss meringue, brioche, pasta dough, Italian buttercream',
 24, NULL,
 'bg-sky/20 border-sky/40 text-sky',
 '🔩', 30),

('appliance-sous-vide',
 'Immersion Circulator',
 'Precision temperature cooking. Every protein, every time, exactly right.',
 'appliance', 'rare',
 'Sous vide steak, 63° egg, confit duck leg, pasteurized custard',
 32, NULL,
 'bg-sky/20 border-sky/40 text-sky',
 '💧', 40),

('appliance-blast-chiller',
 'Blast Chiller',
 'The pro kitchen secret. Rapid cooling locks texture, extends shelf life, enables plating speed.',
 'appliance', 'legendary',
 'Ice cream base, parfait layers, sauce mise en place, chocolate tempering',
 48, NULL,
 'bg-gold/10 border-gold/30 text-gold',
 '❄️', 50);
