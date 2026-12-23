// שכבת הנתונים של לירון מהיר לי והפצה.
// כל הפונקציות קוראות ל-getStore() כמו קודם, אבל הנתונים נשמרים עכשיו במסד נתונים (Netlify Database, Postgres)
// בטבלאות מסודרות: הזמנות, לקוחות, בנק משלוחים, שליחים, מנהלים, ביקורות, מוצרים, לידים, קופונים, ביטולים ועוד.
// בתקופת המעבר: כל כתיבה נשמרת גם ב-Netlify Blobs כגיבוי, ומידע ישן שעוד לא הועבר נקרא מ-Blobs ומועבר אוטומטית.
// אם מסד הנתונים לא זמין (למשל בפיתוח מקומי בלי מסד) הכול ממשיך לעבוד על Blobs בדיוק כמו קודם.
import { getStore as blobStore } from '@netlify/blobs';
import { createHash } from 'node:crypto';

const BLOB_NAME = 'liron-orders';
const LIST_TABLES = {
  payouts: 'courier_payouts',
  couriers: 'couriers', managers: 'managers', reviews: 'reviews', products: 'products', leads: 'leads',
  coupons: 'coupons', cancels: 'cancel_requests', bankReqs: 'bank_requests', 'coupon-seeds': 'coupon_seeds', payProofs: 'pay_proofs'
};
const ROW_TABLES = { 'o:': 'orders', 'cust:': 'customers', 'bank:': 'bank_accounts', 'pimg:': 'product_images', 'ppimg:': 'payment_files' };
const LOOKUP_EXACT = new Set(['idx', 'custIdx', 'bankIdx', 'custSeq']);
const LOOKUP_PREFIX = ['custPh:', 'repPh:', 'custOrd:'];
const SETTINGS = new Set(['wa-cfg', 'slots-cfg', 'ord-cfg', 'courier-cfg', 'bankCfg', 'env-cour-off', 'env-cour-code', 'apk-cred', 'mkt']);
const TEMP_EXACT = new Set(['presence', 'health', 'courier']);
const TEMP_PREFIX = ['pp:', 'ocr:', 'otp:', 'sess:', 'as:', 'apk-tok:', 'loc:', 'slotc:', 'rl:', 'rc:', 'rcu:', 'cd:', 'cg:', 'cm:', 'bb:', 'bq:', 'cc:', 'cx:', 'ld:', 'mk:', 'rr:', 'rv:', 'us:', 'ra:', 'rai:'];
const TEMP_DEFAULT_MS = 30 * 864e5;        // מידע זמני בלי תוקף מוגדר נשמר 30 יום
const ARCHIVE_KEEP_DAYS = 2555;            // פריטים שירדו מרשימה נשמרים בארכיון 7 שנים (כמו רשומות חשבונאיות)
const LEADS_KEEP_DAYS = 365;               // פניות שלא הבשילו לעסקה נמחקות אחרי שנה (לפי מדיניות הפרטיות)

export function route(key) {
  for (const p in ROW_TABLES) if (key.startsWith(p)) return { kind: 'row', table: ROW_TABLES[p], id: key.slice(p.length) };
  if (Object.prototype.hasOwnProperty.call(LIST_TABLES, key)) return { kind: 'list', table: LIST_TABLES[key] };
  if (LOOKUP_EXACT.has(key) || LOOKUP_PREFIX.some(p => key.startsWith(p))) return { kind: 'kv', table: 'lookups' };
  if (SETTINGS.has(key)) return { kind: 'kv', table: 'settings' };
  if (TEMP_EXACT.has(key) || TEMP_PREFIX.some(p => key.startsWith(p))) return { kind: 'kv', table: 'temp_data', temp: true };
  return { kind: 'kv', table: 'kv' };
}

const ts = v => { if (v == null || v === '') return null; const n = typeof v === 'number' ? v : (/^\d+$/.test(String(v)) ? +v : Date.parse(v)); return Number.isFinite(n) && n > 0 ? new Date(n).toISOString() : null; };
const num = v => { if (v == null || v === '') return null; const n = Number(v); return Number.isFinite(n) ? n : null; };
const txt = (v, n = 200) => v == null || v === '' ? null : String(v).slice(0, n);

// עמודות שמוצאות מכל רשומה כדי שאפשר יהיה לחפש, למיין ולהפיק דוחות
const COLS = {
  orders: o => [txt(o.status, 40), txt(o.kind, 40), txt(o.customer && o.customer.phone, 30), txt(o.customer && o.customer.name, 120), txt(o.custId, 40),
    txt(o.assignedTo, 60), txt(o.courierName, 120), num(o.price && o.price.total), !!(o.pay && o.pay.paid), txt(o.pay && o.pay.method, 30),
    txt(o.from && o.from.city, 80), txt(o.to && o.to.city, 80), txt(o.src, 40), ts(o.createdAt)],
  customers: c => [txt(c.phone, 30), txt(c.name, 120), txt(c.email, 160), txt(c.city || (c.address && c.address.city), 80), ts(c.createdAt)],
  bank_accounts: b => [num(b.balance), txt(b.plan && b.plan.type, 20), !!(b.plan && b.plan.active), txt(b.name, 120), ts(b.created || b.createdAt)],
  product_images: () => [],
  payment_files: () => []
};
const COLNAMES = {
  orders: ['status', 'kind', 'customer_phone', 'customer_name', 'customer_id', 'courier_id', 'courier_name', 'total', 'paid', 'pay_method', 'from_city', 'to_city', 'source', 'created_at'],
  customers: ['phone', 'name', 'email', 'city', 'created_at'],
  bank_accounts: ['balance', 'plan_type', 'plan_active', 'name', 'created_at'],
  product_images: [],
  payment_files: []
};
const PK = { orders: 'id', customers: 'id', bank_accounts: 'phone', product_images: 'id', payment_files: 'id' };

function itemKey(it, used, i) {
  let k = it !== null && typeof it === 'object' ? (it.id != null ? 'id:' + it.id : it.code != null ? 'code:' + it.code : 'h:' + createHash('sha1').update(JSON.stringify(it)).digest('hex').slice(0, 24)) : 'v:' + String(it);
  if (used.has(k)) k += '#' + i; used.add(k); return k;
}
function itemCols(it) {
  if (it === null || typeof it !== 'object') return [null, null, null];
  return [txt(it.name || it.title || it.code, 160), txt(it.phone || it.ph, 30), ts(it.at || it.createdAt || it.created || it.ts || it.t)];
}

let dbPromise = null, migratedCache = null, lastClean = 0;
async function getDb() {
  if (dbPromise) return dbPromise;
  dbPromise = (async () => {
    if (process.env.DB_DISABLE === '1') return null;
    try {
      const m = await import('@netlify/database');
      const db = m.getDatabase();
      await db.pool.query('SELECT 1 FROM orders LIMIT 1');
      return db;
    } catch (e) {
      const msg = String(e && e.message || e);
      console.warn('[datastore] מסד הנתונים לא זמין, עובדים עם Blobs:', msg);
      // אם המסד פשוט לא מוגדר – נשארים על Blobs. תקלה זמנית – מנסים שוב בבקשה הבאה
      if (!/not been configured|Cannot find (module|package)|ERR_MODULE_NOT_FOUND/i.test(msg)) setTimeout(() => { dbPromise = null; }, 0);
      return null;
    }
  })();
  return dbPromise;
}

async function q(db, text, params) {
  try { return await db.pool.query(text, params); }
  catch (e) { await new Promise(r => setTimeout(r, 120)); return db.pool.query(text, params); }
}

async function isMigrated(db) {
  if (migratedCache && migratedCache.at > Date.now() - 60e3) return migratedCache.v;
  const r = await q(db, "SELECT data FROM settings WHERE key = '__migration'");
  const v = !!(r.rows[0] && r.rows[0].data && r.rows[0].data.done);
  migratedCache = { v, at: Date.now() }; return v;
}

async function maybeClean(db) {
  if (Date.now() - lastClean < 6 * 3600e3 || Math.random() > 0.05) return;
  lastClean = Date.now();
  try {
    await db.pool.query("DELETE FROM temp_data WHERE expires_at < now() - interval '1 day'");
    for (const t of Object.values(LIST_TABLES)) await db.pool.query(`DELETE FROM ${t} WHERE archived_at IS NOT NULL AND archived_at < now() - interval '${ARCHIVE_KEEP_DAYS} days'`);
    await db.pool.query(`DELETE FROM leads WHERE COALESCE(created_at, updated_at) < now() - interval '${LEADS_KEEP_DAYS} days'`);
  } catch (e) { console.warn('[datastore] cleanup', e && e.message); }
}

export async function pgGet(db, key) {
  const r = route(key);
  if (r.kind === 'row') { const x = await q(db, `SELECT data FROM ${r.table} WHERE ${PK[r.table]} = $1`, [r.id]); return x.rows[0] ? x.rows[0].data : undefined; }
  if (r.kind === 'list') {
    const has = await q(db, `SELECT 1 FROM list_state WHERE name = $1`, [key]);
    if (!has.rows[0]) return undefined;
    const x = await q(db, `SELECT item FROM ${r.table} WHERE archived_at IS NULL ORDER BY pos`);
    return x.rows.map(z => z.item);
  }
  const x = await q(db, `SELECT data FROM ${r.table} WHERE key = $1`, [key]);
  return x.rows[0] ? x.rows[0].data : undefined;
}

export async function pgSet(db, key, val, opts = {}) {
  const r = route(key), onlyNew = !!opts.onlyIfMissing;
  if (r.kind === 'row') {
    const names = COLNAMES[r.table], vals = COLS[r.table](val || {}), pk = PK[r.table];
    const cols = [pk, 'data', ...names], ph = cols.map((_, i) => '$' + (i + 1) + (i === 1 ? '::jsonb' : ''));
    const upd = ['data', ...names].map(c => `${c} = EXCLUDED.${c}`).concat('updated_at = now()').join(', ');
    await q(db, `INSERT INTO ${r.table} (${cols.join(', ')}) VALUES (${ph.join(', ')}) ON CONFLICT (${pk}) DO ${onlyNew ? 'NOTHING' : 'UPDATE SET ' + upd}`, [r.id, JSON.stringify(val), ...vals]);
    return;
  }
  if (r.kind === 'list') {
    const arr = Array.isArray(val) ? val : [];
    const client = await db.pool.connect();
    try {
      await client.query('BEGIN');
      if (onlyNew) { const h = await client.query('SELECT 1 FROM list_state WHERE name = $1', [key]); if (h.rows[0]) { await client.query('ROLLBACK'); return; } }
      const used = new Set(), rows = arr.map((it, i) => { const [name, phone, created] = itemCols(it); return { k: itemKey(it, used, i), pos: i, item: it, name, phone, created }; });
      await client.query(`UPDATE ${r.table} SET archived_at = now() WHERE archived_at IS NULL AND NOT (item_key = ANY($1::text[]))`, [rows.map(x => x.k)]);
      if (rows.length) await client.query(
        `INSERT INTO ${r.table} (item_key, pos, item, name, phone, created_at, archived_at, updated_at)
         SELECT x->>'k', (x->>'pos')::int, x->'item', x->>'name', x->>'phone', (x->>'created')::timestamptz, NULL, now() FROM jsonb_array_elements($1::jsonb) AS x
         ON CONFLICT (item_key) DO UPDATE SET pos = EXCLUDED.pos, item = EXCLUDED.item, name = EXCLUDED.name, phone = EXCLUDED.phone,
           created_at = COALESCE(${r.table}.created_at, EXCLUDED.created_at), archived_at = NULL, updated_at = now()`, [JSON.stringify(rows)]);
      await client.query(`INSERT INTO list_state (name, items, updated_at) VALUES ($1, $2, now()) ON CONFLICT (name) DO UPDATE SET items = EXCLUDED.items, updated_at = now()`, [key, rows.length]);
      await client.query('COMMIT');
    } catch (e) { try { await client.query('ROLLBACK'); } catch (x) { } throw e; }
    finally { client.release(); }
    return;
  }
  if (r.temp) {
    const exp = val && typeof val === 'object' ? (num(val.exp) || num(val.until) || num(val.expires)) : null;
    const e = new Date(Math.max(exp || 0, Date.now() + (exp ? 0 : TEMP_DEFAULT_MS))).toISOString();
    await q(db, `INSERT INTO temp_data (key, data, expires_at, updated_at) VALUES ($1, $2::jsonb, $3, now()) ON CONFLICT (key) DO ${onlyNew ? 'NOTHING' : 'UPDATE SET data = EXCLUDED.data, expires_at = EXCLUDED.expires_at, updated_at = now()'}`, [key, JSON.stringify(val), e]);
    return;
  }
  await q(db, `INSERT INTO ${r.table} (key, data, updated_at) VALUES ($1, $2::jsonb, now()) ON CONFLICT (key) DO ${onlyNew ? 'NOTHING' : 'UPDATE SET data = EXCLUDED.data, updated_at = now()'}`, [key, JSON.stringify(val)]);
}

export async function pgDelete(db, key) {
  const r = route(key);
  if (r.kind === 'row') return void await q(db, `DELETE FROM ${r.table} WHERE ${PK[r.table]} = $1`, [r.id]);
  if (r.kind === 'list') { await q(db, `UPDATE ${r.table} SET archived_at = now() WHERE archived_at IS NULL`); await q(db, `DELETE FROM list_state WHERE name = $1`, [key]); return; }
  await q(db, `DELETE FROM ${r.table} WHERE key = $1`, [key]);
}

const mirrorOn = () => process.env.DB_BLOB_MIRROR !== '0';

export function getStore(opts) {
  const blobs = blobStore(opts || { name: BLOB_NAME, consistency: 'strong' });
  return {
    async get(key, o) {
      const db = await getDb();
      if (!db) return blobs.get(key, o);
      maybeClean(db);
      let v = await pgGet(db, key);
      if (v === undefined && !(await isMigrated(db))) {
        // מידע ישן שעוד לא הועבר: נקרא מהגיבוי ומועבר למסד הנתונים
        const b = await blobs.get(key, { type: 'json' });
        if (b != null) { await pgSet(db, key, b, { onlyIfMissing: true }); v = await pgGet(db, key); if (v === undefined) v = b; }
      }
      if (v === undefined || v === null) return null;
      return o && o.type === 'json' ? v : JSON.stringify(v);
    },
    async setJSON(key, val) {
      const db = await getDb();
      if (!db) return blobs.setJSON(key, val);
      await Promise.all([pgSet(db, key, val), mirrorOn() ? blobs.setJSON(key, val).catch(e => console.warn('[datastore] mirror', key, e && e.message)) : null]);
    },
    async set(key, val) { let v = val; try { v = JSON.parse(val); } catch (e) { } return this.setJSON(key, v); },
    async delete(key) {
      const db = await getDb();
      if (!db) return blobs.delete(key);
      // מוחקים גם מהגיבוי, אחרת המידע היה חוזר בקריאה הבאה
      await Promise.all([pgDelete(db, key), blobs.delete(key).catch(e => console.warn('[datastore] mirror del', key, e && e.message))]);
    }
  };
}

// העברה של כל המידע הקיים מ-Blobs למסד הנתונים, בחלקים (לא דורס מידע חדש יותר שכבר במסד)
export async function migrateChunk(budgetMs = 8000) {
  const db = await getDb(); if (!db) return { ok: false, error: 'no-db' };
  const t0 = Date.now(), blobs = blobStore({ name: BLOB_NAME, consistency: 'strong' });
  const st = ((await q(db, "SELECT data FROM settings WHERE key = '__migration'")).rows[0] || {}).data || { done: false, copied: 0, seen: 0, skipped: 0, started: Date.now() };
  if (st.done) return { ok: true, ...st };
  const { blobs: all } = await blobs.list();
  const keys = all.map(b => b.key).filter(k => !k.startsWith('pimg-raw:')).sort();
  let i = st.cursor ? keys.findIndex(k => k > st.cursor) : 0; if (i < 0) i = keys.length;
  for (; i < keys.length && Date.now() - t0 < budgetMs; i++) {
    const k = keys[i];
    try {
      const v = await blobs.get(k, { type: 'json' });
      if (v != null) { await pgSet(db, k, v, { onlyIfMissing: true }); st.copied++; } else st.skipped++;
    } catch (e) { st.skipped++; st.lastError = String(e && e.message || e).slice(0, 200); }
    st.seen++; st.cursor = k;
  }
  st.total = keys.length; st.done = i >= keys.length; if (st.done) st.finished = Date.now();
  await q(db, "INSERT INTO settings (key, data, updated_at) VALUES ('__migration', $1::jsonb, now()) ON CONFLICT (key) DO UPDATE SET data = EXCLUDED.data, updated_at = now()", [JSON.stringify(st)]);
  migratedCache = null;
  return { ok: true, ...st };
}

// סיכום מצב מסד הנתונים למסך הניהול
export async function dbStats() {
  const db = await getDb(); if (!db) return { enabled: false };
  const tables = ['orders', 'customers', 'bank_accounts', 'product_images', 'payment_files', ...Object.values(LIST_TABLES), 'lookups', 'settings', 'temp_data', 'kv'];
  const counts = {};
  for (const t of tables) {
    const lt = Object.values(LIST_TABLES).includes(t);
    const r = await q(db, lt ? `SELECT count(*) FILTER (WHERE archived_at IS NULL)::int AS n, count(*) FILTER (WHERE archived_at IS NOT NULL)::int AS a FROM ${t}` : `SELECT count(*)::int AS n FROM ${t}`);
    counts[t] = lt ? { active: r.rows[0].n, archived: r.rows[0].a } : r.rows[0].n;
  }
  const mig = ((await q(db, "SELECT data FROM settings WHERE key = '__migration'")).rows[0] || {}).data || { done: false };
  const ord = (await q(db, `SELECT count(*)::int AS n, coalesce(sum(total) FILTER (WHERE paid), 0)::float AS paid_sum,
      count(*) FILTER (WHERE created_at > now() - interval '30 days')::int AS last30,
      count(*) FILTER (WHERE status = 'done' OR status = 'delivered')::int AS delivered FROM orders`)).rows[0];
  return { enabled: true, counts, migration: { done: !!mig.done, copied: mig.copied || 0, seen: mig.seen || 0, total: mig.total || null }, orders: ord, mirror: mirrorOn() };
}

const CSV_DEF = {
  orders: { sql: 'SELECT id, created_at, status, kind, customer_name, customer_phone, customer_id, from_city, to_city, total, paid, pay_method, courier_name, source FROM orders ORDER BY created_at DESC NULLS LAST', head: ['מספר', 'נוצר', 'סטטוס', 'סוג', 'שם', 'טלפון', 'כרטיס', 'מעיר', 'לעיר', 'סכום', 'שולם', 'אמצעי תשלום', 'שליח', 'מקור'] },
  customers: { sql: 'SELECT id, created_at, name, phone, email, city FROM customers ORDER BY created_at DESC NULLS LAST', head: ['כרטיס', 'נוצר', 'שם', 'טלפון', 'אימייל', 'עיר'] },
  bank: { sql: 'SELECT phone, name, balance, plan_type, plan_active, updated_at FROM bank_accounts ORDER BY updated_at DESC', head: ['טלפון', 'שם', 'יתרה', 'סוג', 'הוראת קבע פעילה', 'עודכן'] },
  leads: { sql: 'SELECT created_at, name, phone, item, archived_at FROM leads ORDER BY created_at DESC NULLS LAST', head: ['נוצר', 'שם', 'טלפון', 'פרטים', 'בארכיון מאז'] },
  reviews: { sql: 'SELECT created_at, name, phone, item, archived_at FROM reviews ORDER BY created_at DESC NULLS LAST', head: ['נוצר', 'שם', 'טלפון', 'פרטים', 'בארכיון מאז'] }
};
export async function dbCsv(which) {
  const db = await getDb(); const d = CSV_DEF[which]; if (!db || !d) return null;
  const r = await q(db, d.sql);
  const cell = v => { if (v == null) return ''; if (v instanceof Date) v = v.toISOString().replace('T', ' ').slice(0, 16); else if (typeof v === 'object') v = JSON.stringify(v); else if (typeof v === 'boolean') v = v ? 'כן' : 'לא'; v = String(v); if (/^[=+\-@]/.test(v)) v = "'" + v; return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };
  return '﻿' + [d.head.join(','), ...r.rows.map(row => Object.values(row).map(cell).join(','))].join('\n');
}

// ---------- מטמון תרגומים ----------
export async function trGetMany(lang, hashes) {
  const db = await getDb(); const m = new Map(); if (!db || !hashes.length) return m;
  const r = await q(db, 'SELECT h, out FROM translations WHERE lang = $1 AND h = ANY($2::text[])', [lang, hashes]);
  for (const x of r.rows) m.set(x.h, x.out); return m;
}
export async function trPutMany(lang, rows) {
  const db = await getDb(); if (!db || !rows.length) return;
  await q(db, `INSERT INTO translations (lang, h, src, out) SELECT $1, x->>'h', x->>'s', x->>'o' FROM jsonb_array_elements($2::jsonb) AS x ON CONFLICT (lang, h) DO NOTHING`, [lang, JSON.stringify(rows)]);
}
export async function dbAvailable() { return !!(await getDb()); }

// ---------- שאילתת הזמנות לפי שליח וטווח זמן (לחישוב הכנסות) ----------
export async function ordersFor(courierId, fromMs, toMs) {
  const db = await getDb(); if (!db) return null;
  const r = await q(db, `SELECT data FROM orders WHERE (courier_id = $1 OR ($1 = 'main' AND courier_id IS NULL)) AND status = 'delivered' AND created_at >= $2 AND created_at < $3 ORDER BY created_at DESC LIMIT 2000`,
    [courierId, new Date(fromMs - 20 * 864e5).toISOString(), new Date(toMs).toISOString()]);
  return r.rows.map(x => x.data);
}
export async function ordersDelivered(fromMs, toMs) {
  const db = await getDb(); if (!db) return null;
  const r = await q(db, `SELECT data FROM orders WHERE status = 'delivered' AND created_at >= $1 AND created_at < $2 ORDER BY created_at DESC LIMIT 5000`, [new Date(fromMs - 20 * 864e5).toISOString(), new Date(toMs).toISOString()]);
  return r.rows.map(x => x.data);
}
