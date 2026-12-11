-- מסד הנתונים של לירון משלוחים: טבלאות בסיס
-- כל טבלה שומרת את הרשומה המלאה (data) ועמודות נפרדות לחיפוש, מיון ודוחות.

-- הזמנות
CREATE TABLE IF NOT EXISTS orders (
  id TEXT PRIMARY KEY,
  data JSONB NOT NULL,
  status TEXT, kind TEXT,
  customer_phone TEXT, customer_name TEXT, customer_id TEXT,
  courier_id TEXT, courier_name TEXT,
  total NUMERIC(12,2), paid BOOLEAN NOT NULL DEFAULT false, pay_method TEXT,
  from_city TEXT, to_city TEXT, source TEXT,
  created_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS orders_created_idx ON orders (created_at DESC);
CREATE INDEX IF NOT EXISTS orders_status_idx ON orders (status);
CREATE INDEX IF NOT EXISTS orders_phone_idx ON orders (customer_phone);
CREATE INDEX IF NOT EXISTS orders_customer_idx ON orders (customer_id);
CREATE INDEX IF NOT EXISTS orders_courier_idx ON orders (courier_id);

-- לקוחות (כרטיסי לקוח)
CREATE TABLE IF NOT EXISTS customers (
  id TEXT PRIMARY KEY,
  data JSONB NOT NULL,
  phone TEXT, name TEXT, email TEXT, city TEXT,
  created_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS customers_phone_idx ON customers (phone);
CREATE INDEX IF NOT EXISTS customers_created_idx ON customers (created_at DESC);

-- בנק משלוחים: חשבון לכל מספר טלפון
CREATE TABLE IF NOT EXISTS bank_accounts (
  phone TEXT PRIMARY KEY,
  data JSONB NOT NULL,
  balance NUMERIC(12,2), plan_type TEXT, plan_active BOOLEAN NOT NULL DEFAULT false, name TEXT,
  created_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- תמונות מוצרים בחנות
CREATE TABLE IF NOT EXISTS product_images (
  id TEXT PRIMARY KEY,
  data JSONB NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- שליחים. פריט שיורד מהרשימה עובר לארכיון (archived_at) ולא נמחק מיד
CREATE TABLE IF NOT EXISTS couriers (
  item_key TEXT PRIMARY KEY,
  pos INT NOT NULL DEFAULT 0,
  item JSONB NOT NULL,
  name TEXT, phone TEXT,
  created_at TIMESTAMPTZ,
  archived_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS couriers_active_idx ON couriers (pos) WHERE archived_at IS NULL;

-- מנהלים. פריט שיורד מהרשימה עובר לארכיון (archived_at) ולא נמחק מיד
CREATE TABLE IF NOT EXISTS managers (
  item_key TEXT PRIMARY KEY,
  pos INT NOT NULL DEFAULT 0,
  item JSONB NOT NULL,
  name TEXT, phone TEXT,
  created_at TIMESTAMPTZ,
  archived_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS managers_active_idx ON managers (pos) WHERE archived_at IS NULL;

-- ביקורות. פריט שיורד מהרשימה עובר לארכיון (archived_at) ולא נמחק מיד
CREATE TABLE IF NOT EXISTS reviews (
  item_key TEXT PRIMARY KEY,
  pos INT NOT NULL DEFAULT 0,
  item JSONB NOT NULL,
  name TEXT, phone TEXT,
  created_at TIMESTAMPTZ,
  archived_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS reviews_active_idx ON reviews (pos) WHERE archived_at IS NULL;

-- מוצרים בחנות. פריט שיורד מהרשימה עובר לארכיון (archived_at) ולא נמחק מיד
CREATE TABLE IF NOT EXISTS products (
  item_key TEXT PRIMARY KEY,
  pos INT NOT NULL DEFAULT 0,
  item JSONB NOT NULL,
  name TEXT, phone TEXT,
  created_at TIMESTAMPTZ,
  archived_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS products_active_idx ON products (pos) WHERE archived_at IS NULL;

-- לידים (השאירו פרטים). פריט שיורד מהרשימה עובר לארכיון (archived_at) ולא נמחק מיד
CREATE TABLE IF NOT EXISTS leads (
  item_key TEXT PRIMARY KEY,
  pos INT NOT NULL DEFAULT 0,
  item JSONB NOT NULL,
  name TEXT, phone TEXT,
  created_at TIMESTAMPTZ,
  archived_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS leads_active_idx ON leads (pos) WHERE archived_at IS NULL;

-- קופונים. פריט שיורד מהרשימה עובר לארכיון (archived_at) ולא נמחק מיד
CREATE TABLE IF NOT EXISTS coupons (
  item_key TEXT PRIMARY KEY,
  pos INT NOT NULL DEFAULT 0,
  item JSONB NOT NULL,
  name TEXT, phone TEXT,
  created_at TIMESTAMPTZ,
  archived_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS coupons_active_idx ON coupons (pos) WHERE archived_at IS NULL;

-- בקשות ביטול. פריט שיורד מהרשימה עובר לארכיון (archived_at) ולא נמחק מיד
CREATE TABLE IF NOT EXISTS cancel_requests (
  item_key TEXT PRIMARY KEY,
  pos INT NOT NULL DEFAULT 0,
  item JSONB NOT NULL,
  name TEXT, phone TEXT,
  created_at TIMESTAMPTZ,
  archived_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS cancel_requests_active_idx ON cancel_requests (pos) WHERE archived_at IS NULL;

-- בקשות לבנק משלוחים. פריט שיורד מהרשימה עובר לארכיון (archived_at) ולא נמחק מיד
CREATE TABLE IF NOT EXISTS bank_requests (
  item_key TEXT PRIMARY KEY,
  pos INT NOT NULL DEFAULT 0,
  item JSONB NOT NULL,
  name TEXT, phone TEXT,
  created_at TIMESTAMPTZ,
  archived_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS bank_requests_active_idx ON bank_requests (pos) WHERE archived_at IS NULL;

-- קופונים שנזרעו אוטומטית. פריט שיורד מהרשימה עובר לארכיון (archived_at) ולא נמחק מיד
CREATE TABLE IF NOT EXISTS coupon_seeds (
  item_key TEXT PRIMARY KEY,
  pos INT NOT NULL DEFAULT 0,
  item JSONB NOT NULL,
  name TEXT, phone TEXT,
  created_at TIMESTAMPTZ,
  archived_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS coupon_seeds_active_idx ON coupon_seeds (pos) WHERE archived_at IS NULL;

-- מצב כל רשימה (כדי להבדיל בין רשימה ריקה לרשימה שעוד לא הועברה)
CREATE TABLE IF NOT EXISTS list_state (
  name TEXT PRIMARY KEY,
  items INT NOT NULL DEFAULT 0,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- אינדקסים ומפתחות חיפוש (טלפון ← כרטיס, רשימות הזמנות וכו')
CREATE TABLE IF NOT EXISTS lookups (
  key TEXT PRIMARY KEY,
  data JSONB NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- הגדרות האתר והניהול
CREATE TABLE IF NOT EXISTS settings (
  key TEXT PRIMARY KEY,
  data JSONB NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- מידע זמני: קודי אימות, התחברויות, מיקום חי, הגבלות ניסיונות. נמחק אוטומטית אחרי התוקף
CREATE TABLE IF NOT EXISTS temp_data (
  key TEXT PRIMARY KEY,
  data JSONB NOT NULL,
  expires_at TIMESTAMPTZ NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS temp_data_expires_idx ON temp_data (expires_at);

-- כל מידע אחר
CREATE TABLE IF NOT EXISTS kv (
  key TEXT PRIMARY KEY,
  data JSONB NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
