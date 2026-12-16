// בדיקה זמנית: מוודאת שמנוע התרגום עובד בשרת (תוסר אחרי הבדיקה)
import { translateTexts } from './lib/translate.mjs';
export default async () => {
  try { const r = await translateTexts('en', ['הזמנת משלוח', 'לירון משלוחים מהיום למחר', 'שליחות מיידית בעיר 70₪']); console.log('[tr-selftest] ok', JSON.stringify(r)); }
  catch (e) { console.error('[tr-selftest] fail', e && (e.stack || e.message)); }
  return new Response('ok');
};
export const config = { schedule: '* * * * *' };
