import { send, sameOrigin, verifyPassword, safeEqual, setSession, envVal, isValidHash } from './_lib.js';

/* Best-effort brute-force guard. Memory is per server instance, so it
   slows guessing down rather than being a hard limit; every failure is
   also delayed. */
const attempts = new Map();
const MAX = 5, LOCK_MS = 15 * 60e3;
const wait = ms => new Promise(r => setTimeout(r, ms));

export default async function handler(req, res) {
  if (req.method !== 'POST') return send(res, 405, { error: 'Method not allowed' });
  if (!sameOrigin(req)) return send(res, 403, { error: 'Forbidden' });

  const ip = String(req.headers['x-forwarded-for'] || req.socket?.remoteAddress || '?').split(',')[0].trim();
  const a = attempts.get(ip);
  if (a && a.until > Date.now()) {
    return send(res, 429, { error: 'Terlalu banyak percobaan. Coba lagi dalam 15 menit.' });
  }

  const ADMIN_USERNAME = envVal('ADMIN_USERNAME'), ADMIN_PASSWORD_HASH = envVal('ADMIN_PASSWORD_HASH');
  if (!ADMIN_USERNAME || !ADMIN_PASSWORD_HASH) return send(res, 500, { error: 'Login belum diatur di server (lihat ADMIN.md).' });
  if (!isValidHash(ADMIN_PASSWORD_HASH)) return send(res, 500, { error: 'ADMIN_PASSWORD_HASH di Vercel tidak lengkap atau rusak. Jalankan ulang skrip setup dan tempel ulang nilainya.' });

  const { username = '', password = '' } = req.body || {};
  const okUser = safeEqual(String(username).trim(), ADMIN_USERNAME);
  const okPass = verifyPassword(String(password).slice(0, 200), ADMIN_PASSWORD_HASH);

  if (!(okUser && okPass)) {
    const n = (a && a.until <= Date.now() ? 0 : a?.count || 0) + 1;
    attempts.set(ip, { count: n, until: n >= MAX ? Date.now() + LOCK_MS : 0 });
    await wait(900);
    return send(res, 401, { error: 'Username atau password salah.' });
  }

  attempts.delete(ip);
  setSession(res, ADMIN_USERNAME);
  return send(res, 200, { user: ADMIN_USERNAME });
}
