// משימה מתוזמנת: מעבירה את המידע הישן מ-Netlify Blobs למסד הנתונים, בחלקים, עד שהכול הועבר.
// אחרי שההעברה הסתיימה היא בודקת רק דגל קטן ב-Blobs ולא מעירה את מסד הנתונים.
import { getStore as blobStore } from '@netlify/blobs';
import { migrateChunk } from './lib/datastore.mjs';

export default async () => {
  const b = blobStore({ name: 'liron-orders', consistency: 'strong' });
  try {
    if (await b.get('__db_migrated', { type: 'json' })) return new Response('done');
    const r = await migrateChunk(20000);
    if (r && r.ok && r.done) await b.setJSON('__db_migrated', { at: Date.now(), copied: r.copied, total: r.total });
    console.log('[db-sync]', JSON.stringify({ ok: r.ok, done: r.done, seen: r.seen, total: r.total, error: r.error }));
    return new Response('ok');
  } catch (e) { console.error('[db-sync]', e); return new Response('error', { status: 500 }); }
};

export const config = { schedule: '*/10 * * * *' };
