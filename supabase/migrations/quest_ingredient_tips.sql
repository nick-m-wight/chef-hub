-- Add ingredient knowledge columns to daily_quests
ALTER TABLE daily_quests
  ADD COLUMN IF NOT EXISTS ingredient_name text,
  ADD COLUMN IF NOT EXISTS ingredient_tip  text;

-- Update today's seed quests with ingredient knowledge
UPDATE daily_quests SET
  ingredient_name = 'Shallots',
  ingredient_tip  = 'Milder and sweeter than onions, shallots caramelize faster and add depth to sauces without overpowering. Raw: vinaigrettes and mignonette. Cooked: French classics like beurre blanc.'
WHERE quest_key = 'watch_stream' AND quest_date = CURRENT_DATE;

UPDATE daily_quests SET
  ingredient_name = 'Miso Paste',
  ingredient_tip  = 'Fermented soybean paste with deep umami. White (shiro) miso is mild and sweet — great for dressings and light soups. Red (aka) miso is bold and salty — ideal for braises and marinades.'
WHERE quest_key = 'tip_chef' AND quest_date = CURRENT_DATE;

UPDATE daily_quests SET
  ingredient_name = 'Kosher Salt',
  ingredient_tip  = 'Larger, flakier crystals than table salt — easier to pinch and control. Dissolves more slowly, so it seasons more evenly. Season meat 45+ minutes before cooking or right before for best results.'
WHERE quest_key = 'save_recipe' AND quest_date = CURRENT_DATE;

UPDATE daily_quests SET
  ingredient_name = 'Garlic',
  ingredient_tip  = 'Raw garlic is sharp and pungent. Roasted garlic becomes sweet and nutty. Sliced thin cooks faster than minced. Crushing a clove before mincing releases more allicin — the compound behind its flavor.'
WHERE quest_key = 'follow_chef' AND quest_date = CURRENT_DATE;

UPDATE daily_quests SET
  ingredient_name = 'Butter',
  ingredient_tip  = 'European-style butter (82%+ fat) browns faster and adds richer flavor. Brown butter (beurre noisette) adds nutty, toasty depth to anything from pasta to desserts. Always add cold butter last to finish a sauce.'
WHERE quest_key = 'book_chef' AND quest_date = CURRENT_DATE;

UPDATE daily_quests SET
  ingredient_name = 'Lemon',
  ingredient_tip  = 'Acid brightens every dish — add a squeeze at the end of cooking to lift flavors. Zest carries oils that are more aromatic than juice. Rolling a lemon on the counter before cutting releases more juice.'
WHERE quest_key = 'share_watch' AND quest_date = CURRENT_DATE;
