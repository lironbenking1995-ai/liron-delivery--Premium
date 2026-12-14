-- אישורי תשלום שלקוחות מצרפים אחרי ששילמו (רשימה + קבצי התמונות)
CREATE TABLE IF NOT EXISTS pay_proofs (
  item_key TEXT PRIMARY KEY,
  pos INT NOT NULL DEFAULT 0,
  item JSONB NOT NULL,
  name TEXT, phone TEXT,
  created_at TIMESTAMPTZ,
  archived_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS pay_proofs_active_idx ON pay_proofs (pos) WHERE archived_at IS NULL;

CREATE TABLE IF NOT EXISTS payment_files (
  id TEXT PRIMARY KEY,
  data JSONB NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
