// תשלום ב-HYP (יעד שריג לשעבר) עם סכום שמולא מראש וחתום.
// POST {orderId}  → כתובת דף תשלום של HYP עם הסכום של ההזמנה (הלקוח לא יכול לשנות אותו).
// GET ?a=verify&<הפרמטרים ש-HYP מחזירה לדף האישור> → בודק מול HYP שהתשלום אמיתי ומסמן את ההזמנה כשולמה.
// צריך ב-Netlify: HYP_KEY (מפתח API) ו-HYP_PASSP (סיסמת API). HYP_MASOF לא חובה (ברירת מחדל: המסוף של לירון).
// בלי המפתחות האלה הפונקציה מחזירה fallback, והאתר עובר לקישור התשלום הקבוע (הלקוח מזין את הסכום בעצמו).
import { getStore } from './lib/datastore.mjs';

const P = 'https://pay.hyp.co.il/p/';
const MASOF = () => process.env.HYP_MASOF || '5604214327';
const READY = () => !!(process.env.HYP_KEY && process.env.HYP_PASSP);
const SITE = 'https://www.liron-delivery.com';
const json = (code, body) => new Response(JSON.stringify(body), { status: code, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });
const ID_RE = /^L[A-Z0-9]{6,14}$/;
const store = () => getStore({ name: 'liron-orders', consistency: 'strong' });
const enc = encodeURIComponent;

function sameOrigin(req) {
  const o = req.headers.get('origin') || '', r = req.headers.get('referer') || '';
  const ok = u => /^https:\/\/(www\.)?liron-delivery\.com(\/|$)/.test(u) || /^https:\/\/[a-z0-9-]+--liron-delivery\.netlify\.app(\/|$)/.test(u);
  return o ? ok(o) : r ? ok(r) : false;
}

// הסכום לתשלום נלקח רק מההזמנה השמורה בשרת
function dueOf(o) {
  const p = o && o.price;
  if (!p || p.byCustomer || !(Number(p.total) > 0)) return null;
  return Math.round(Number(p.total) * 100) / 100;
}

async function sign(o, amount) {
  const c = o.customer || {};
  const q = [
    ['action', 'APISign'], ['What', 'SIGN'], ['Sign', 'True'],
    ['Masof', MASOF()], ['KEY', process.env.HYP_KEY], ['PassP', process.env.HYP_PASSP],
    ['Amount', amount.toFixed(2)], ['Coin', '1'], ['Order', o.id],
    ['Info', 'משלוח ' + o.id + ' · לירון מהיר לי והפצה'], ['PageLang', 'HEB'], ['UTF8', 'True'], ['UTF8out', 'True'],
    ['ClientName', String(c.name || '').slice(0, 40)], ['cell', String(c.phone || '').replace(/\D/g, '').slice(0, 12)],
    ['Tash', '1'], ['sendemail', 'False']
  ].map(([k, v]) => k + '=' + enc(v)).join('&');
  const r = await fetch(P + '?' + q);
  const txt = (await r.text()).trim();
  if (!/(^|&)signature=/.test(txt) || !/(^|&)action=pay(&|$)/.test(txt)) {
    console.error('[hyp] sign failed', txt.slice(0, 200).replace(/KEY=[^&]*|PassP=[^&]*/g, ''));
    return null;
  }
  return P + '?' + txt;
}

async function verify(qs) {
  const r = await fetch(P + '?action=APISign&What=VERIFY&Masof=' + enc(MASOF()) + '&KEY=' + enc(process.env.HYP_KEY) + '&PassP=' + enc(process.env.HYP_PASSP) + '&' + qs);
  const txt = (await r.text()).trim();
  return /(^|&)CCode=0(&|$)/.test(txt);
}

async function markPaid(s, o, p) {
  const amount = Number(p.get('Amount')), due = dueOf(o);
  if (o.pay && o.pay.paid) return o;
  if (due != null && !(amount >= due - 0.01)) {
    o.pay = { method: 'link', paid: false, deal: p.get('Id'), amount, underpaid: true };
    console.warn('[security] HYP underpaid', o.id, amount, due);
  } else {
    o.pay = { method: 'link', paid: true, deal: p.get('Id'), acode: p.get('ACode') || null, amount };
  }
  o.history = o.history || [];
  o.history.push({ s: o.status, at: Date.now(), by: 'hyp', byName: (o.pay.paid ? 'תשלום HYP ' : 'תשלום חלקי HYP ') + amount + '₪' });
  await s.setJSON('o:' + o.id, o);
  await notify(s, o, due).catch(e => console.error('notify', e));
  return o;
}

async function notify(s, o, due) {
  let c = {}; try { c = (await s.get('wa-cfg', { type: 'json' })) || {}; } catch {}
  const key = process.env.CALLMEBOT_KEY || c.key; if (!key) return;
  const to = String(c.to || process.env.WHATSAPP_TO || '0525068475').replace(/\D/g, '').replace(/^972/, '0');
  const head = o.pay.paid ? '✅ תשלום HYP התקבל' : '⚠️ שולם פחות מהמחיר ב-HYP (' + o.pay.amount + '₪ במקום ' + due + '₪)';
  const text = [head, 'מספר הזמנה: ' + o.id, 'מזמין: ' + (o.customer && o.customer.name) + ' · ' + (o.customer && o.customer.phone), '💳 ' + o.pay.amount + '₪ · עסקה ' + (o.pay.deal || ''), SITE + '/app.html#/devorder/' + o.id].join('\n');
  await fetch('https://api.callmebot.com/whatsapp.php?phone=972' + to.slice(1) + '&text=' + enc(text) + '&apikey=' + enc(key));
}

export default async (req) => {
  const url = new URL(req.url);
  const s = store();

  // חזרה מדף התשלום: אימות מול HYP
  if (req.method === 'GET' && url.searchParams.get('a') === 'verify') {
    if (!READY()) return json(200, { ok: false, fallback: true });
    const raw = url.search.replace(/^\?/, '').split('&').filter(x => !/^a=/.test(x)).join('&');
    const p = new URLSearchParams(raw);
    const id = p.get('Order') || '';
    if (!ID_RE.test(id) || !p.get('Id')) return json(400, { ok: false });
    for (const k of ['Order', 'Amount', 'CCode', 'Id']) if (p.getAll(k).length > 1) return json(400, { ok: false });
    if (p.get('CCode') !== '0') return json(200, { ok: false, ref: id });
    try {
      if (!(await verify(raw))) return json(200, { ok: false, ref: id });
      const o = await s.get('o:' + id, { type: 'json' });
      if (!o) return json(404, { ok: false });
      const m = await markPaid(s, o, p);
      const ok = !!(m && m.pay && m.pay.paid);
      const track = ok && m.token ? SITE + '/app.html#/track/' + m.id + '.' + m.token : null;
      return json(200, { ok, amount: Number(p.get('Amount')), ref: id, deal: p.get('Id'), orderId: m.id, token: track ? m.token : null, track });
    } catch (e) { console.error('[hyp] verify', e); return json(502, { ok: false }); }
  }

  // יצירת דף תשלום עם הסכום של ההזמנה
  if (req.method === 'POST') {
    if (!sameOrigin(req)) return json(403, { error: 'בקשה לא מורשית' });
    let b = {}; try { b = await req.json(); } catch {}
    const id = String(b.orderId || '');
    if (!ID_RE.test(id)) return json(400, { error: 'מספר הזמנה לא תקין' });
    if (!READY()) return json(200, { fallback: true });
    try {
      const o = await s.get('o:' + id, { type: 'json' });
      if (!o) return json(404, { error: 'ההזמנה לא נמצאה' });
      if (o.pay && o.pay.paid) return json(409, { error: 'ההזמנה הזו כבר שולמה' });
      if (o.status === 'cancelled') return json(409, { error: 'ההזמנה בוטלה' });
      const amount = dueOf(o);
      if (amount == null) return json(200, { fallback: true });
      const u = await sign(o, amount);
      if (!u) return json(200, { fallback: true });
      return json(200, { url: u, amount });
    } catch (e) { console.error('[hyp] create', e); return json(200, { fallback: true }); }
  }
  return json(405, { error: 'Method not allowed' });
};
