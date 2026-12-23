// מנוע התרגום של האתר: מתרגם טקסטים מעברית לשפה שנבחרה בעזרת מודל שפה (Netlify AI Gateway),
// ושומר כל תרגום במסד הנתונים כך שכל משפט מתורגם רק פעם אחת לכל שפה.
import { createHash } from 'node:crypto';
import { trGetMany, trPutMany, getStore } from './datastore.mjs';

export const LANGS = {
  en: 'English', ar: 'Arabic', ru: 'Russian', am: 'Amharic', fr: 'French', es: 'Spanish', de: 'German', it: 'Italian', pt: 'Portuguese', uk: 'Ukrainian', yi: 'Yiddish', ro: 'Romanian', pl: 'Polish', tr: 'Turkish', fa: 'Persian (Farsi)',
  'zh-CN': 'Chinese (Simplified)', 'zh-TW': 'Chinese (Traditional)', ja: 'Japanese', ko: 'Korean', hi: 'Hindi', th: 'Thai', vi: 'Vietnamese', id: 'Indonesian', ms: 'Malay', tl: 'Filipino (Tagalog)', nl: 'Dutch', sv: 'Swedish', no: 'Norwegian (Bokmål)', da: 'Danish', fi: 'Finnish', is: 'Icelandic', el: 'Greek',
  cs: 'Czech', sk: 'Slovak', hu: 'Hungarian', bg: 'Bulgarian', sr: 'Serbian (Cyrillic)', hr: 'Croatian', bs: 'Bosnian', sl: 'Slovenian', mk: 'Macedonian', sq: 'Albanian', lt: 'Lithuanian', lv: 'Latvian', et: 'Estonian', be: 'Belarusian', ka: 'Georgian', hy: 'Armenian', az: 'Azerbaijani', kk: 'Kazakh', uz: 'Uzbek (Latin)', ky: 'Kyrgyz', tg: 'Tajik', tk: 'Turkmen', mn: 'Mongolian (Cyrillic)',
  ur: 'Urdu', ps: 'Pashto', ku: 'Kurdish (Kurmanji, Latin script)', ckb: 'Central Kurdish (Sorani)', ug: 'Uyghur', sd: 'Sindhi', bn: 'Bengali', pa: 'Punjabi (Gurmukhi)', gu: 'Gujarati', mr: 'Marathi', ne: 'Nepali', si: 'Sinhala', ta: 'Tamil', te: 'Telugu', kn: 'Kannada', ml: 'Malayalam', or: 'Odia', as: 'Assamese', my: 'Burmese', km: 'Khmer', lo: 'Lao',
  jw: 'Javanese', su: 'Sundanese', ceb: 'Cebuano', haw: 'Hawaiian', mi: 'Maori', sm: 'Samoan', sw: 'Swahili', ha: 'Hausa', yo: 'Yoruba', ig: 'Igbo', zu: 'Zulu', xh: 'Xhosa', af: 'Afrikaans', so: 'Somali', ti: 'Tigrinya', om: 'Oromo', rw: 'Kinyarwanda', mg: 'Malagasy', ny: 'Chichewa', sn: 'Shona', st: 'Sesotho', ln: 'Lingala', lg: 'Luganda', ak: 'Akan (Twi)', ee: 'Ewe',
  ga: 'Irish', cy: 'Welsh', gd: 'Scottish Gaelic', eu: 'Basque', ca: 'Catalan', gl: 'Galician', co: 'Corsican', lb: 'Luxembourgish', fy: 'West Frisian', mt: 'Maltese', eo: 'Esperanto', la: 'Latin', ht: 'Haitian Creole', qu: 'Quechua', ay: 'Aymara', gn: 'Guarani', hmn: 'Hmong', tt: 'Tatar', ba: 'Bashkir', cv: 'Chuvash', sa: 'Sanskrit',
  bho: 'Bhojpuri', mai: 'Maithili', doi: 'Dogri', gom: 'Konkani', dv: 'Dhivehi', bm: 'Bambara', kri: 'Krio', ilo: 'Ilocano', lus: 'Mizo', 'mni-Mtei': 'Meitei (Manipuri, Meitei Mayek script)', nso: 'Sepedi', ts: 'Tsonga'
};

const MODELS = (process.env.TRANSLATE_MODELS || 'claude-haiku-5-5,claude-sonnet-5-5').split(',').map(s => s.trim()).filter(Boolean);
const DAY_CHAR_CAP = Number(process.env.TRANSLATE_DAILY_CHARS || 1500000);  // הגבלת עלות: כמה תווים חדשים מותר לתרגם ביום

export const hashOf = (lang, s) => createHash('sha1').update(lang + '\n' + s).digest('hex');

let clientP = null;
async function client() {
  if (!clientP) clientP = import('@anthropic-ai/sdk').then(m => new (m.default || m.Anthropic)());
  return clientP;
}

function sys(langName) {
  return `You translate user-interface text of an Israeli courier (delivery) company's website from Hebrew into ${langName}.
Rules:
- You receive a JSON array of strings. Reply with ONLY a JSON array of the same length and order, each item the ${langName} translation of the matching input. No comments, no code fences.
- Translate naturally and briefly, as a native website would phrase it. Keep the meaning exact; never add or drop information.
- The business name "לירון מהיר לי והפצה" is "Liron Mahir Li Express & Distribution" (in non-Latin scripts you may transliterate it). "מהיום למחר" means "same-day to next-day".
- Keep unchanged: numbers, prices, the ₪ sign, phone numbers, emails, URLs, codes (like VIP120), emoji, and punctuation such as · ← → •.
- Israeli city and neighborhood names: use the common ${langName} name if one exists, otherwise transliterate.
- If an item is not Hebrew or cannot be translated, return it unchanged.`;
}

async function callModel(langName, items) {
  const c = await client(); let lastErr;
  for (const model of MODELS) {
    try {
      const r = await c.messages.create({ model, max_tokens: 8000, system: sys(langName), messages: [{ role: 'user', content: JSON.stringify(items) }] });
      const t = (r.content || []).map(x => x.text || '').join('').trim().replace(/^```(?:json)?\s*|\s*```$/g, '');
      const a = JSON.parse(t.slice(t.indexOf('['), t.lastIndexOf(']') + 1));
      if (Array.isArray(a) && a.length === items.length) return a.map((x, i) => typeof x === 'string' && x.trim() ? x : items[i]);
      lastErr = new Error('length mismatch ' + (Array.isArray(a) ? a.length : typeof a) + '/' + items.length);
    } catch (e) { lastErr = e; if (!/model|not[_ ]found|404|invalid_request/i.test(String(e && e.message))) break; }
  }
  throw lastErr;
}

async function useBudget(chars) {
  const s = getStore({ name: 'liron-orders', consistency: 'strong' });
  const day = new Date().toISOString().slice(0, 10);
  const cur = (await s.get('tr-day', { type: 'json' })) || {};
  const used = cur.d === day ? cur.n || 0 : 0;
  if (used + chars > DAY_CHAR_CAP) return false;
  await s.setJSON('tr-day', { d: day, n: used + chars });
  return true;
}

// מתרגם רשימת טקסטים. מחזיר מערך באותו אורך (null לטקסט שלא תורגם)
export async function translateTexts(lang, texts) {
  const langName = LANGS[lang]; if (!langName) throw new Error('bad lang');
  const hs = texts.map(t => hashOf(lang, t));
  const cached = await trGetMany(lang, [...new Set(hs)]);
  const missing = []; const seen = new Set();
  texts.forEach((t, i) => { if (!cached.has(hs[i]) && !seen.has(hs[i])) { seen.add(hs[i]); missing.push(i); } });
  let budgetOk = true;
  if (missing.length) {
    const chars = missing.reduce((n, i) => n + texts[i].length, 0);
    budgetOk = await useBudget(chars);
    if (budgetOk) {
      // חלוקה לקבוצות קטנות ותרגום במקביל
      const groups = []; let g = [], n = 0;
      for (const i of missing) { if (g.length && (g.length >= 40 || n + texts[i].length > 4500)) { groups.push(g); g = []; n = 0; } g.push(i); n += texts[i].length; }
      if (g.length) groups.push(g);
      const rows = [];
      await Promise.all(groups.map(async grp => {
        try {
          const out = await callModel(langName, grp.map(i => texts[i]));
          grp.forEach((i, k) => { cached.set(hs[i], out[k]); rows.push({ h: hs[i], s: texts[i], o: out[k] }); });
        } catch (e) { console.error('[translate]', lang, e && e.message); }
      }));
      try { await trPutMany(lang, rows); } catch (e) { console.error('[translate] save', e && e.message); }
    }
  }
  return { out: hs.map(h => cached.has(h) ? cached.get(h) : null), budgetOk };
}
