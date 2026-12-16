// נקודת קצה לתרגום טקסטים של האתר: POST {lang, texts:[...]} → {out:[...]}
import { createHash } from 'node:crypto';
import { getStore } from './lib/datastore.mjs';
import { translateTexts, LANGS } from './lib/translate.mjs';

const ORIGINS = ['https://www.liron-delivery.com', 'https://liron-delivery.com'];
const H = { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' };
const json = (st, o) => new Response(JSON.stringify(o), { status: st, headers: H });

export default async (req, context) => {
  if (req.method !== 'POST') return json(405, { error: 'POST only' });
  const origin = req.headers.get('origin') || '';
  if (origin && !ORIGINS.includes(origin) && !/^https:\/\/[a-z0-9-]+--liron-delivery\.netlify\.app$/.test(origin)) return json(403, { error: 'forbidden' });
  const len = Number(req.headers.get('content-length') || 0); if (len > 60000) return json(413, { error: 'too large' });
  let b; try { b = await req.json(); } catch (e) { return json(400, { error: 'bad json' }); }
  const lang = String(b && b.lang || ''); if (!LANGS[lang]) return json(400, { error: 'bad lang' });
  const texts = Array.isArray(b.texts) ? b.texts.filter(t => typeof t === 'string').map(t => t.slice(0, 1500)) : [];
  if (!texts.length || texts.length > 80) return json(400, { error: 'bad texts' });
  if (texts.reduce((n, t) => n + t.length, 0) > 20000) return json(413, { error: 'too much text' });
  // הגבלת בקשות לכל כתובת IP
  const ip = (context && context.ip) || req.headers.get('x-nf-client-connection-ip') || '0';
  const s = getStore({ name: 'liron-orders', consistency: 'strong' });
  const k = 'rl:tr:' + createHash('sha256').update(ip + '|tr').digest('hex').slice(0, 24);
  const r = (await s.get(k, { type: 'json' })) || { n: 0, t: Date.now() };
  if (Date.now() - r.t > 3600e3) { r.n = 0; r.t = Date.now(); }
  if (r.n >= 600) return json(429, { error: 'rate limited' });
  r.n++; r.exp = r.t + 3600e3; await s.setJSON(k, r);
  try {
    const { out, budgetOk } = await translateTexts(lang, texts);
    return json(200, { out, budgetOk });
  } catch (e) { console.error('[translate]', e); return json(500, { error: 'translate failed' }); }
};
