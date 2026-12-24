import { send, getSession, SECTIONS, readFile, parse } from './_lib.js';

/* GET /api/content?section=experience|certificates|projects|skills
   Reads the latest data straight from the repository, so the dashboard
   shows saved changes even before Vercel finishes redeploying. */
export default async function handler(req, res) {
  if (req.method !== 'GET') return send(res, 405, { error: 'Method not allowed' });
  if (!getSession(req)) return send(res, 401, { error: 'Belum login' });
  const section = String(req.query?.section || new URL(req.url, 'http://x').searchParams.get('section') || '');
  if (!SECTIONS[section]) return send(res, 400, { error: 'Bagian tidak dikenal' });
  try {
    const items = parse(section, await readFile(SECTIONS[section].file));
    return send(res, 200, { items });
  } catch (e) {
    return send(res, 502, { error: 'Gagal membaca data: ' + e.message });
  }
}
