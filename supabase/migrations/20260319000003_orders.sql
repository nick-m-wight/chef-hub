-- Orders and order items for multi-chef cart checkout
-- Platform charge model: ChefHub collects full payment, distributes via Transfers per chef

CREATE TABLE orders (
  id                      uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  viewer_id               uuid REFERENCES profiles NOT NULL,
  status                  text CHECK (status IN ('pending', 'paid', 'fulfilled', 'canceled')) DEFAULT 'pending',
  total_cents             integer NOT NULL,
  stripe_payment_intent_id text UNIQUE,
  created_at              timestamptz DEFAULT now()
);

CREATE TABLE order_items (
  id                  uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id            uuid REFERENCES orders NOT NULL,
  merch_id            uuid REFERENCES merch NOT NULL,
  chef_id             uuid REFERENCES chefs NOT NULL,
  qty                 integer NOT NULL DEFAULT 1 CHECK (qty > 0),
  unit_price_cents    integer NOT NULL,
  stripe_transfer_id  text,
  created_at          timestamptz DEFAULT now()
);

-- RLS
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Viewers see own orders" ON orders
  FOR SELECT USING (viewer_id = auth.uid());

ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Viewers see own order items" ON order_items
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM orders WHERE id = order_id AND viewer_id = auth.uid())
  );
