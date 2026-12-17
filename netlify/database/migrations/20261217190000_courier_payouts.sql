-- תשלומים מלירון משלוחים לשליחים (השליח מאשר שקיבל)
CREATE TABLE IF NOT EXISTS courier_payouts (
  item_key TEXT PRIMARY KEY,
  pos INT NOT NULL DEFAULT 0,
  item JSONB NOT NULL,
  name TEXT, phone TEXT,
  created_at TIMESTAMPTZ,
  archived_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS courier_payouts_active_idx ON courier_payouts (pos) WHERE archived_at IS NULL;
