// יוצר דף תשלום מאובטח בקארדקום (LowProfile) ומחזיר קישור אליו.
// הפרטים הסודיים נקראים ממשתני סביבה ב-Netlify ולא מופיעים בקוד או בדף:
//   CARDCOM_TERMINAL  – מספר המסוף
//   CARDCOM_API_NAME  – שם ה-API
// המחיר מחושב כאן מחדש לפי הערים, כך שאי אפשר לשנות אותו מהדפדפן.

import { getStore } from './lib/datastore.mjs';

const CITIES = {
  'אשקלון': 0, 'ברכיה': 5, 'בת הדר': 6, 'גיאה': 6, 'הודיה': 7, 'מבקיעים': 7, 'זיקים': 8, 'באר גנים': 8, 'ניצן': 8,
  'תלמי יפה': 9, 'ניצנים': 10, 'כרמיה': 10, 'משען': 10, 'ניר ישראל': 12, 'כוכב מיכאל': 12, 'שדה עוזיה': 15, 'אמונים': 16,
  'באר טוביה': 18, 'ניר גלים': 18, 'אשדוד': 20, 'עזריקם': 21, 'שתולים': 22, 'חצב': 22, 'ניר בנים': 23, 'קריית מלאכי': 24, 'קריית גת': 26,
  'בני דרום': 25, 'גן יבנה': 25, 'גבעת וושינגטון': 28, 'קבוצת יבנה': 30, 'גן הדרום': 30, 'ביצרון': 31, 'כנות': 33,
  'בני עי"ש': 34, 'יבנה': 35, 'גדרה': 35,
  'בית גמליאל': 37, 'כפר הנגיד': 38, 'קריית עקרון': 38, 'מזכרת בתיה': 38, 'גאליה': 39, 'רחובות': 42, 'כפר אביב': 40,
  'פלמחים': 42, 'עיינות': 42, 'בית חנן': 43, 'נס ציונה': 43, 'נטעים': 44, 'גן שורק': 44, 'בית עובד': 44, 'כפר אהרון': 44,
  'ראשון לציון': 48, 'באר יעקב': 47,
  'רמלה': 50, 'לוד': 53, 'גני הדר': 45, 'כרמי יוסף': 46, 'יד רמב"ם': 47, 'פדיה': 48, 'נען': 47, 'רמות מאיר': 45,
  'נצר סירני': 48, 'צפריה': 52, 'גינתון': 54, 'בן שמן': 55, 'כפר דניאל': 55, 'גמזו': 55, 'מצליח': 52, 'יציץ': 50,
  'סתריה': 49, 'כפר בן נון': 49
};
// אזור רמלה-לוד והמושבים: מחיר האזור + תוספת שהלקוח בוחר, בכפולות של 10
const RL = new Set(['רמלה', 'לוד', 'גני הדר', 'כרמי יוסף', 'יד רמב"ם', 'פדיה', 'נען', 'רמות מאיר', 'נצר סירני', 'צפריה',
  'גינתון', 'בן שמן', 'כפר דניאל', 'גמזו', 'מצליח', 'יציץ', 'סתריה', 'כפר בן נון']);
const EXTRA_STEP = 10, EXTRA_MAX = 100;
const ALIAS = { 'קרית עקרון': 'קריית עקרון', 'ראשל"צ': 'ראשון לציון', 'ראשלצ': 'ראשון לציון', 'נס-ציונה': 'נס ציונה', 'יד רמבם': 'יד רמב"ם', 'קרית מלאכי': 'קריית מלאכי', 'קרית גת': 'קריית גת', 'בני עיש': 'בני עי"ש', 'אשקלון העיר': 'אשקלון' };
// אותו מחירון כמו בשרת האפליקציה (app-api.js). המחירים כוללים מע"מ
const TIERS = [[20, 100], [30, 141.6], [40, 177], [50, 177]]; // כולל מע"מ: 20–30 ק"מ 120₪+מע"מ, 30–50 ק"מ 150₪+מע"מ
const RL_BASE = 212.4; // 180₪ + מע"מ 18%; // מחיר בסיס לאזור רמלה-לוד, לפני התוספת (כולל מע"מ)
const LOCAL_CITY = 'אשקלון', LOCAL_UNIT = 50; // משלוח בתוך אשקלון: 50₪ לחבילה כולל מע"מ
function rushFor(kind, local, far, rl) {
  kind = String(kind || '').trim();
  if (kind === 'מהיום למחר') return 0;
  if (kind === 'מהיום להיום') return local ? 0 : 20;
  if (kind === 'ספיישל / שליחות מיידית' || kind === 'שליחות מיידית') return local ? 20 : (!rl && far <= 40) ? 70 : 80;
  return undefined;
}
const API = 'https://secure.cardcom.solutions/api/v11/LowProfile/Create';
const MAX_AMOUNT = 10000;      // סכום מקסימלי לחיוב באתר (₪)
const MAX_PAYMENTS = 24;       // מספר תשלומים מקסימלי
const VAT_RATE = 18;             // אחוז מע"מ. כל המחירים בטבלאות הם לפני מע"מ, והלקוח משלם כולל מע"מ
const r2 = n => Math.round(Number(n) * 100) / 100;
function withVat(net) { const vat = r2(net * VAT_RATE / 100); return { net: r2(net), vatRate: VAT_RATE, vat, total: r2(net + vat) }; }


function norm(v) {
  return String(v || '').replace(/[-–־]/g, ' ').replace(/[״"׳']/g, m => (m === "'" || m === '׳') ? '' : '"').replace(/\s+/g, ' ').trim();
}
function canon(raw) {
  const key = ALIAS[norm(raw)] || norm(raw);
  if (key in CITIES) return key;
  const plain = key.replace(/"/g, '');
  for (const c in CITIES) if (c.replace(/"/g, '') === plain) return c;
  return null;
}
function km(raw) { const c = canon(raw); return c === null ? null : CITIES[c]; }
function isRL(raw) { const c = canon(raw); return c !== null && RL.has(c); }
function price(o) {
  const a = km(o.fromCity), b = km(o.toCity);
  if (a === null || b === null) return null;
  const far = Math.max(a, b);
  const rl = isRL(o.fromCity) || isRL(o.toCity);
  const local = canon(o.fromCity) === LOCAL_CITY && canon(o.toCity) === LOCAL_CITY;
  const rush = rushFor(o.kind, local, far, rl);
  if (rush === undefined || o.size === 'גדולה') return null;
  const unit = local ? LOCAL_UNIT : rl ? RL_BASE : (TIERS.find(t => far <= t[0]) || [])[1];
  if (!unit) return null;
  const qty = Math.min(100, Math.max(1, parseInt(o.qty, 10) || 1));
  let extra = 0;
  if (rl) {
    extra = Number(o.extra);
    if (!(extra >= EXTRA_STEP && extra <= EXTRA_MAX && extra % EXTRA_STEP === 0)) return { needExtra: true };
  }
  const total = r2(unit * qty + extra * (1 + VAT_RATE / 100) + rush), net = r2(total / (1 + VAT_RATE / 100));
  return { unit, qty, extra, rush, net, vatRate: VAT_RATE, vat: r2(total - net), total };
}

const json = (code, body) => new Response(JSON.stringify(body), { status: code, headers: { 'content-type': 'application/json; charset=utf-8' } });

export default async (req) => {
  if (req.method !== 'POST') return json(405, { error: 'POST only' });
  const terminal = Number(process.env.CARDCOM_TERMINAL);
  const apiName = process.env.CARDCOM_API_NAME;
  if (!terminal || !apiName) return json(500, { error: 'התשלום באשראי עוד לא הוגדר באתר.' });

  // רק מהאתר עצמו (הגנת CSRF)
  const url = new URL(req.url), origin = req.headers.get('origin');
  if (origin) { let h = ''; try { h = new URL(origin).host; } catch {} if (h !== url.host && !/(^|\.)liron-delivery\.com$/.test(h)) return json(403, { error: 'בקשה ממקור לא מורשה' }); }
  let o;
  try { o = await req.json(); } catch { return json(400, { error: 'בקשה לא תקינה' }); }
  if (!o || typeof o !== 'object') return json(400, { error: 'בקשה לא תקינה' });
  // אם יש הזמנה שמורה, מחייבים לפי המחיר שנשמר בה בשרת ולא לפי מה שהדפדפן שולח.
  let saved = null;
  if (/^L[A-Z0-9]{6,14}$/.test(String(o.orderId || ''))) {
    try { saved = await getStore({ name: 'liron-orders', consistency: 'strong' }).get('o:' + o.orderId, { type: 'json' }); } catch (e) { console.error('order load', e); }
    if (saved && saved.pay && saved.pay.paid) return json(409, { error: 'ההזמנה הזאת כבר שולמה.' });
    if (saved) o = { ...o, fromCity: saved.from.city, toCity: saved.to.city, qty: saved.pkg.qty, size: saved.pkg.size, kind: saved.pkg.kind, extra: saved.extra };
  }
  // מחיר קבוע מחושב בשרת. אם המחיר בתיאום, הלקוח מזין את הסכום שסוכם (עד 10,000 ₪).
  let p = saved && (saved.vip || saved.kind === 'SHOP') ? null : price(o), agreed = false;
  // לקוח עם תמחור אישי: מחייבים בדיוק את המחיר המוסכם שנשמר בהזמנה בשרת
  // הזמנה שמורה עם מחיר שהשרת חישב בזמן ההזמנה: מחייבים בדיוק את הסכום הזה (כך התשלום תמיד תואם למחיר שהלקוח ראה)
  if (saved && saved.price && !saved.price.byCustomer && Number(saved.price.total) > 0) p = { total: Number(saved.price.total), net: saved.price.net, vat: saved.price.vat };
  if (saved && saved.vip && !p) return json(400, { error: 'לא נמצא מחיר להזמנת ה-VIP. נסו שוב או כתבו לנו בוואטסאפ.' });
  if (saved && saved.kind === 'SHOP' && !(saved.price && saved.price.server)) return json(400, { error: 'לא נמצא מחיר להזמנה מהחנות.' });
  if (p && p.needExtra) return json(400, { error: 'בחרו תוספת לאזור רמלה-לוד (בכפולות של 10 ₪).' });
  if (!p) {
    const a = Math.round(Number(o.agreed) * 100) / 100;
    if (!(a >= 1 && a <= MAX_AMOUNT)) return json(400, { error: 'הזינו את הסכום שתואם איתנו, בין 1 ל-10,000 ₪.' });
    p = { total: a };
    agreed = true;
  }
  if (p.total > MAX_AMOUNT) return json(400, { error: 'הסכום המקסימלי לתשלום באתר הוא 10,000 ₪.' });

  const site = process.env.URL || new URL(req.url).origin;
  const ref = saved ? saved.id : 'P' + Date.now().toString(36).toUpperCase();
  console.log('pay link', ref, p.total, agreed ? 'agreed-by-customer' : 'fixed');
  const desc = saved && saved.kind === 'SHOP' ? `הזמנה מהחנות · ${(saved.pkg && saved.pkg.mix || '').slice(0, 90)} · לירון מהיר לי והפצה` : `${saved && saved.vip ? 'משלוח VIP · ' : ''}${saved && saved.price && saved.price.custom ? 'מחיר מוסכם · ' : ''}${agreed ? 'סכום מתואם · ' : ''}משלוח ${o.size || ''} · ${norm(o.fromCity)} ← ${norm(o.toCity)} · כולל מע"מ ${VAT_RATE}%`.slice(0, 200);

  const body = {
    TerminalNumber: terminal,
    ApiName: apiName,
    Operation: 'ChargeOnly',
    ReturnValue: ref,
    Amount: p.total,
    ProductName: desc,
    ISOCoinId: 1,
    Language: 'he',
    SuccessRedirectUrl: `${site}/thanks.html?ref=${ref}${o.back === 'app' ? '&back=app' : ''}`,
    FailedRedirectUrl: o.back === 'shop' ? `${site}/shop.html?pay=failed` : o.back === 'vip' ? `${site}/index.html?pay=failed#vip` : o.back === 'app' ? `${site}/app.html?pay=failed#/card` : o.back === 'order' ? `${site}/order.html?pay=failed` : `${site}/index.html?pay=failed#order`,
    WebHookUrl: `${site}/.netlify/functions/verify`,
    AdvancedDefinition: {
      MinNumOfPayments: 1,
      MaxNumOfPayments: MAX_PAYMENTS
    },
    UIDefinition: {
      CardOwnerNameValue: String(o.name || '').slice(0, 50),
      CardOwnerPhoneValue: String(o.phone || '').replace(/[^\d+]/g, '').slice(0, 15)
    }
  };

  try {
    const r = await fetch(API, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
    const data = await r.json();
    if (data.ResponseCode !== 0 || !data.Url) {
      console.error('Cardcom error', data.ResponseCode, data.Description);
      return json(502, { error: 'לא הצלחנו לפתוח דף תשלום. נסו שוב או שלמו ב-bit.' });
    }
    return json(200, { url: data.Url, amount: p.total, net: p.net ?? null, vat: p.vat ?? null, vatRate: VAT_RATE, ref, agreed });
  } catch (e) {
    console.error(e);
    return json(502, { error: 'חברת הסליקה לא זמינה כרגע. נסו שוב בעוד רגע.' });
  }
};
