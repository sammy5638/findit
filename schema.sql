-- ============================================================
-- FindIt – Supabase SQL Schema + Seed Data
-- Run this in the Supabase SQL editor for your project.
-- ============================================================

-- Enable UUID extension (usually already enabled)
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ─── STORES ──────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS stores (
  id           UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name         TEXT NOT NULL,
  slug         TEXT NOT NULL UNIQUE,
  address      TEXT,
  brand_colour TEXT,           -- hex colour e.g. #16a34a
  created_at   TIMESTAMPTZ DEFAULT NOW()
);

-- ─── AISLES ──────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS aisles (
  id           UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  store_id     UUID NOT NULL REFERENCES stores(id) ON DELETE CASCADE,
  aisle_number INTEGER NOT NULL,
  title        TEXT NOT NULL,
  description  TEXT,
  UNIQUE(store_id, aisle_number)
);

-- ─── ITEM MAPPINGS ───────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS item_mappings (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  store_id      UUID NOT NULL REFERENCES stores(id) ON DELETE CASCADE,
  item_name     TEXT NOT NULL,
  synonyms      TEXT[],         -- e.g. {'spaghetti', 'penne', 'linguine'}
  category      TEXT NOT NULL,
  aisle_id      UUID NOT NULL REFERENCES aisles(id) ON DELETE CASCADE,
  hint          TEXT,           -- e.g. 'middle of aisle, near sauces'
  related_items TEXT[]          -- e.g. {'olive oil', 'parmesan', 'tomato sauce'}
);

CREATE INDEX IF NOT EXISTS idx_item_mappings_store ON item_mappings(store_id);
CREATE INDEX IF NOT EXISTS idx_item_mappings_name  ON item_mappings(item_name);

-- ─── SEARCHES (analytics log) ────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS searches (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  store_id        UUID NOT NULL REFERENCES stores(id) ON DELETE CASCADE,
  query           TEXT NOT NULL,
  matched_item_id UUID REFERENCES item_mappings(id) ON DELETE SET NULL,
  source          TEXT,          -- 'entrance' | 'trolley' | 'aisle-end' | 'basket'
  created_at      TIMESTAMPTZ DEFAULT NOW(),
  was_successful  BOOLEAN DEFAULT FALSE
);

CREATE INDEX IF NOT EXISTS idx_searches_store      ON searches(store_id);
CREATE INDEX IF NOT EXISTS idx_searches_created_at ON searches(created_at);

-- ─── ROW LEVEL SECURITY ──────────────────────────────────────────────────────
-- Allow public read on stores, aisles, item_mappings (customers don't log in)
ALTER TABLE stores        ENABLE ROW LEVEL SECURITY;
ALTER TABLE aisles        ENABLE ROW LEVEL SECURITY;
ALTER TABLE item_mappings ENABLE ROW LEVEL SECURITY;
ALTER TABLE searches      ENABLE ROW LEVEL SECURITY;

-- Public can read stores/aisles/mappings
CREATE POLICY "public_read_stores"   ON stores        FOR SELECT USING (true);
CREATE POLICY "public_read_aisles"   ON aisles        FOR SELECT USING (true);
CREATE POLICY "public_read_mappings" ON item_mappings FOR SELECT USING (true);

-- Public can INSERT searches (logging)
CREATE POLICY "public_insert_searches" ON searches FOR INSERT WITH CHECK (true);

-- Admin can do everything (use service role key – bypasses RLS)
-- In production, add proper auth policies for admin writes.

-- ─── SEED DATA: Demo Supermarket ─────────────────────────────────────────────
DO $$
DECLARE
  store_id   UUID;
  aisle1_id  UUID;
  aisle2_id  UUID;
  aisle3_id  UUID;
  aisle4_id  UUID;
  aisle5_id  UUID;
  aisle6_id  UUID;
  aisle7_id  UUID;
  aisle8_id  UUID;
  aisle9_id  UUID;
  aisle10_id UUID;
BEGIN

-- Insert store
INSERT INTO stores (name, slug, address, brand_colour)
VALUES ('Demo Supermarket', 'demo-supermarket', '1 High Street, London EC1A 1BB', '#16a34a')
ON CONFLICT (slug) DO NOTHING
RETURNING id INTO store_id;

-- If store already exists, get its id
IF store_id IS NULL THEN
  SELECT id INTO store_id FROM stores WHERE slug = 'demo-supermarket';
END IF;

-- Insert aisles
INSERT INTO aisles (store_id, aisle_number, title, description) VALUES
  (store_id, 1,  'Fruit & Vegetables',      'Fresh produce, salads, herbs'),
  (store_id, 2,  'Bakery',                  'Bread, rolls, pastries, cakes'),
  (store_id, 3,  'Meat & Fish',             'Fresh and packaged meat, seafood'),
  (store_id, 4,  'Pasta, Rice & World Foods','Dried pasta, rice, noodles, world cuisine'),
  (store_id, 5,  'Sauces, Oils & Condiments','Pasta sauces, olive oil, vinegar, condiments'),
  (store_id, 6,  'Dairy & Eggs',            'Milk, cheese, yogurt, butter, eggs'),
  (store_id, 7,  'Frozen',                  'Frozen meals, vegetables, ice cream'),
  (store_id, 8,  'Cleaning & Household',    'Washing up liquid, detergents, bleach'),
  (store_id, 9,  'Toiletries',              'Toothpaste, shampoo, soap, deodorant'),
  (store_id, 10, 'Batteries, Stationery & Miscellaneous', 'Batteries, pens, light bulbs')
ON CONFLICT (store_id, aisle_number) DO NOTHING;

-- Get aisle IDs
SELECT id INTO aisle1_id  FROM aisles WHERE store_id = store_id AND aisle_number = 1;
-- Re-declare to avoid ambiguity
SELECT id INTO aisle1_id  FROM aisles WHERE store_id = (SELECT id FROM stores WHERE slug='demo-supermarket') AND aisle_number = 1;
SELECT id INTO aisle2_id  FROM aisles WHERE store_id = (SELECT id FROM stores WHERE slug='demo-supermarket') AND aisle_number = 2;
SELECT id INTO aisle3_id  FROM aisles WHERE store_id = (SELECT id FROM stores WHERE slug='demo-supermarket') AND aisle_number = 3;
SELECT id INTO aisle4_id  FROM aisles WHERE store_id = (SELECT id FROM stores WHERE slug='demo-supermarket') AND aisle_number = 4;
SELECT id INTO aisle5_id  FROM aisles WHERE store_id = (SELECT id FROM stores WHERE slug='demo-supermarket') AND aisle_number = 5;
SELECT id INTO aisle6_id  FROM aisles WHERE store_id = (SELECT id FROM stores WHERE slug='demo-supermarket') AND aisle_number = 6;
SELECT id INTO aisle7_id  FROM aisles WHERE store_id = (SELECT id FROM stores WHERE slug='demo-supermarket') AND aisle_number = 7;
SELECT id INTO aisle8_id  FROM aisles WHERE store_id = (SELECT id FROM stores WHERE slug='demo-supermarket') AND aisle_number = 8;
SELECT id INTO aisle9_id  FROM aisles WHERE store_id = (SELECT id FROM stores WHERE slug='demo-supermarket') AND aisle_number = 9;
SELECT id INTO aisle10_id FROM aisles WHERE store_id = (SELECT id FROM stores WHERE slug='demo-supermarket') AND aisle_number = 10;

-- ─── ITEM MAPPINGS ───────────────────────────────────────────────────────────

-- Aisle 1: Fruit & Vegetables
INSERT INTO item_mappings (store_id, item_name, synonyms, category, aisle_id, hint, related_items) VALUES
  (store_id, 'apples',   ARRAY['apple','granny smith','braeburn'], 'Fruit & Vegetables', aisle1_id, 'Start of aisle, left side', ARRAY['oranges','bananas']),
  (store_id, 'bananas',  ARRAY['banana'], 'Fruit & Vegetables', aisle1_id, 'Start of aisle, with other fruit', ARRAY['apples','yogurt']),
  (store_id, 'tomatoes', ARRAY['tomato','cherry tomatoes','plum tomatoes'], 'Fruit & Vegetables', aisle1_id, 'Middle of aisle', ARRAY['pasta','tomato sauce']),
  (store_id, 'potatoes', ARRAY['potato','new potatoes','sweet potato'], 'Fruit & Vegetables', aisle1_id, 'End of aisle, large bags', ARRAY['butter','cheese']),
  (store_id, 'onions',   ARRAY['onion','red onion','shallots'], 'Fruit & Vegetables', aisle1_id, 'Near potatoes', ARRAY['garlic','olive oil']),
  (store_id, 'garlic',   ARRAY['garlic bulb','garlic cloves'], 'Fruit & Vegetables', aisle1_id, 'Near onions', ARRAY['olive oil','pasta']),
  (store_id, 'lettuce',  ARRAY['salad','iceberg','rocket','spinach','salad leaves'], 'Fruit & Vegetables', aisle1_id, 'Chilled section, end of aisle', ARRAY['tomatoes']),
  (store_id, 'lemons',   ARRAY['lemon','lime','citrus'], 'Fruit & Vegetables', aisle1_id, 'With other citrus fruit', NULL);

-- Aisle 2: Bakery
INSERT INTO item_mappings (store_id, item_name, synonyms, category, aisle_id, hint, related_items) VALUES
  (store_id, 'bread',      ARRAY['loaf','sliced bread','white bread','brown bread','wholemeal'], 'Bakery', aisle2_id, 'Full aisle, multiple shelves', ARRAY['butter','jam']),
  (store_id, 'sourdough',  ARRAY['sourdough loaf','artisan bread'], 'Bakery', aisle2_id, 'Top shelf, fresh baked', ARRAY['butter','cheese']),
  (store_id, 'bread rolls', ARRAY['rolls','baps','buns','dinner rolls'], 'Bakery', aisle2_id, 'Middle shelf', ARRAY['butter','sandwich fillers']),
  (store_id, 'croissants', ARRAY['croissant','pastry'], 'Bakery', aisle2_id, 'Morning pastries, near front', NULL),
  (store_id, 'crumpets',   ARRAY['crumpet','muffins','english muffin'], 'Bakery', aisle2_id, 'Packaged bread section', ARRAY['butter','jam']);

-- Aisle 3: Meat & Fish
INSERT INTO item_mappings (store_id, item_name, synonyms, category, aisle_id, hint, related_items) VALUES
  (store_id, 'chicken',   ARRAY['chicken breast','chicken thighs','whole chicken','rotisserie'], 'Meat & Fish', aisle3_id, 'Chilled counter, left side', ARRAY['pasta','sauces']),
  (store_id, 'beef',      ARRAY['beef mince','mince','steak','ground beef'], 'Meat & Fish', aisle3_id, 'Chilled counter, centre', NULL),
  (store_id, 'salmon',    ARRAY['salmon fillet','smoked salmon','fish'], 'Meat & Fish', aisle3_id, 'Fish section, right side', ARRAY['lemons']),
  (store_id, 'bacon',     ARRAY['streaky bacon','back bacon','rashers'], 'Meat & Fish', aisle3_id, 'Packaged meats, near dairy', ARRAY['eggs','bread']);

-- Aisle 4: Pasta, Rice & World Foods
INSERT INTO item_mappings (store_id, item_name, synonyms, category, aisle_id, hint, related_items) VALUES
  (store_id, 'pasta',       ARRAY['spaghetti','penne','fusilli','rigatoni','linguine','tagliatelle'], 'Pasta & Rice', aisle4_id, 'Middle of aisle, eye level', ARRAY['tomato sauce','olive oil','parmesan']),
  (store_id, 'rice',        ARRAY['basmati rice','jasmine rice','long grain rice','white rice','brown rice'], 'Pasta & Rice', aisle4_id, 'Bottom shelf, large bags too', ARRAY['sauces','chicken']),
  (store_id, 'noodles',     ARRAY['egg noodles','rice noodles','udon','ramen'], 'World Foods', aisle4_id, 'World foods section, end of aisle', ARRAY['soy sauce']),
  (store_id, 'couscous',    ARRAY['cous cous'], 'Pasta & Rice', aisle4_id, 'Near rice and grains', NULL),
  (store_id, 'lentils',     ARRAY['red lentils','green lentils','pulses'], 'World Foods', aisle4_id, 'Dried goods, world foods section', NULL),
  (store_id, 'tinned tomatoes', ARRAY['canned tomatoes','chopped tomatoes'], 'World Foods', aisle4_id, 'World foods / tinned goods', ARRAY['pasta','olive oil']);

-- Aisle 5: Sauces, Oils & Condiments
INSERT INTO item_mappings (store_id, item_name, synonyms, category, aisle_id, hint, related_items) VALUES
  (store_id, 'tomato sauce',   ARRAY['pasta sauce','bolognese sauce','marinara','passata','arrabiata'], 'Sauces & Condiments', aisle5_id, 'Top shelves, large selection', ARRAY['pasta','parmesan','olive oil']),
  (store_id, 'olive oil',      ARRAY['extra virgin olive oil','EVOO','cooking oil','vegetable oil'], 'Sauces & Condiments', aisle5_id, 'Middle of aisle, near vinegars', ARRAY['pasta','garlic','tomato sauce']),
  (store_id, 'ketchup',        ARRAY['tomato ketchup','heinz','catsup'], 'Sauces & Condiments', aisle5_id, 'Near condiments, bottom shelf', NULL),
  (store_id, 'mayonnaise',     ARRAY['mayo','hellmans'], 'Sauces & Condiments', aisle5_id, 'Near ketchup and mustard', NULL),
  (store_id, 'soy sauce',      ARRAY['dark soy sauce','light soy sauce'], 'Sauces & Condiments', aisle5_id, 'World condiments section', ARRAY['noodles']),
  (store_id, 'stock cubes',    ARRAY['stock','chicken stock','beef stock','vegetable stock','bouillon'], 'Sauces & Condiments', aisle5_id, 'Baking/soups section', NULL),
  (store_id, 'vinegar',        ARRAY['white wine vinegar','balsamic vinegar','malt vinegar','apple cider vinegar'], 'Sauces & Condiments', aisle5_id, 'Near olive oil', NULL);

-- Aisle 6: Dairy & Eggs
INSERT INTO item_mappings (store_id, item_name, synonyms, category, aisle_id, hint, related_items) VALUES
  (store_id, 'milk',       ARRAY['semi skimmed milk','skimmed milk','full fat milk','whole milk','oat milk','almond milk','plant milk'], 'Dairy & Eggs', aisle6_id, 'Back of store, chilled section', ARRAY['cereal','butter']),
  (store_id, 'eggs',       ARRAY['free range eggs','medium eggs','large eggs','egg'], 'Dairy & Eggs', aisle6_id, 'Near milk and butter', ARRAY['bacon','bread','butter']),
  (store_id, 'butter',     ARRAY['salted butter','unsalted butter','margarine','spread'], 'Dairy & Eggs', aisle6_id, 'Chilled, near milk', ARRAY['bread','eggs']),
  (store_id, 'cheese',     ARRAY['cheddar','parmesan','mozzarella','brie','stilton','gouda','block cheese'], 'Dairy & Eggs', aisle6_id, 'Large cheese section, centre', ARRAY['pasta','crackers','wine']),
  (store_id, 'parmesan',   ARRAY['parmigiano','grana padano','hard cheese','pecorino'], 'Dairy & Eggs', aisle6_id, 'Specialty cheeses, right side', ARRAY['pasta','tomato sauce']),
  (store_id, 'yogurt',     ARRAY['greek yogurt','yoghurt','natural yogurt'], 'Dairy & Eggs', aisle6_id, 'Chilled, left side', ARRAY['granola','honey']),
  (store_id, 'cream',      ARRAY['double cream','single cream','sour cream','crème fraîche'], 'Dairy & Eggs', aisle6_id, 'Near butter and milk', NULL),
  (store_id, 'oat milk',   ARRAY['oatly','plant based milk','dairy free milk'], 'Dairy & Eggs', aisle6_id, 'Plant-based section, clearly labelled', NULL);

-- Aisle 7: Frozen
INSERT INTO item_mappings (store_id, item_name, synonyms, category, aisle_id, hint, related_items) VALUES
  (store_id, 'frozen peas',       ARRAY['peas','garden peas'], 'Frozen', aisle7_id, 'Frozen veg section', NULL),
  (store_id, 'ice cream',         ARRAY['gelato','sorbet'], 'Frozen', aisle7_id, 'End of frozen aisle', NULL),
  (store_id, 'frozen pizza',      ARRAY['pizza'], 'Frozen', aisle7_id, 'Centre, large chest freezers', NULL),
  (store_id, 'frozen chips',      ARRAY['oven chips','french fries','frozen fries','potato wedges'], 'Frozen', aisle7_id, 'Near frozen veg', NULL);

-- Aisle 8: Cleaning & Household
INSERT INTO item_mappings (store_id, item_name, synonyms, category, aisle_id, hint, related_items) VALUES
  (store_id, 'washing up liquid', ARRAY['dish soap','fairy','washing liquid','dishwashing liquid'], 'Cleaning', aisle8_id, 'Front of aisle, left', ARRAY['sponges','gloves']),
  (store_id, 'laundry detergent', ARRAY['washing powder','washing liquid','laundry powder','persil','ariel','bold'], 'Cleaning', aisle8_id, 'Large boxes, bottom shelf', ARRAY['fabric softener']),
  (store_id, 'toilet cleaner',    ARRAY['bleach','domestos','bathroom cleaner'], 'Cleaning', aisle8_id, 'End of cleaning aisle', NULL),
  (store_id, 'bin bags',          ARRAY['refuse sacks','rubbish bags','garbage bags','bin liners'], 'Household', aisle8_id, 'Household essentials, right side', NULL),
  (store_id, 'kitchen roll',      ARRAY['paper towels','kitchen paper'], 'Household', aisle8_id, 'Near toilet roll and tissues', ARRAY['toilet roll']),
  (store_id, 'sponges',           ARRAY['scourer','dish cloth','cleaning sponge'], 'Cleaning', aisle8_id, 'Near washing up liquid', NULL),
  (store_id, 'foil',              ARRAY['aluminium foil','tin foil','cling film','baking paper'], 'Household', aisle8_id, 'Baking/wrapping section', NULL);

-- Aisle 9: Toiletries
INSERT INTO item_mappings (store_id, item_name, synonyms, category, aisle_id, hint, related_items) VALUES
  (store_id, 'toothpaste',    ARRAY['dental care','colgate','oral-b','whitening toothpaste'], 'Toiletries', aisle9_id, 'Dental care section, eye level', ARRAY['toothbrush','mouthwash']),
  (store_id, 'toothbrush',    ARRAY['electric toothbrush','manual toothbrush'], 'Toiletries', aisle9_id, 'Next to toothpaste', ARRAY['toothpaste']),
  (store_id, 'shampoo',       ARRAY['conditioner','hair care','head and shoulders'], 'Toiletries', aisle9_id, 'Hair care, left side', ARRAY['conditioner']),
  (store_id, 'shower gel',    ARRAY['body wash','soap','hand soap'], 'Toiletries', aisle9_id, 'Bath section, centre', NULL),
  (store_id, 'deodorant',     ARRAY['antiperspirant','roll-on','spray deodorant'], 'Toiletries', aisle9_id, 'Personal care, right side', NULL),
  (store_id, 'toilet roll',   ARRAY['loo roll','toilet paper','bathroom tissue'], 'Toiletries', aisle9_id, 'Large packs, bottom shelf', ARRAY['kitchen roll']);

-- Aisle 10: Batteries, Stationery & Miscellaneous
INSERT INTO item_mappings (store_id, item_name, synonyms, category, aisle_id, hint, related_items) VALUES
  (store_id, 'batteries',    ARRAY['AA batteries','AAA batteries','C batteries','9V batteries','duracell','energizer'], 'Batteries & Electricals', aisle10_id, 'Near front of aisle, eye level', NULL),
  (store_id, 'light bulbs',  ARRAY['LED bulbs','bulb','lightbulb','halogen'], 'Batteries & Electricals', aisle10_id, 'Next to batteries', ARRAY['batteries']),
  (store_id, 'sellotape',    ARRAY['tape','sticky tape','scotch tape'], 'Stationery', aisle10_id, 'Stationery section, right', NULL),
  (store_id, 'pens',         ARRAY['biro','ballpoint pen','markers'], 'Stationery', aisle10_id, 'Stationery section', NULL),
  (store_id, 'envelopes',    ARRAY['envelope','letter'], 'Stationery', aisle10_id, 'Stationery section, bottom shelf', NULL);

END $$;
