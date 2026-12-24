import { send, sameOrigin, clearSession } from './_lib.js';

export default function handler(req, res) {
  if (req.method !== 'POST') return send(res, 405, { error: 'Method not allowed' });
  if (!sameOrigin(req)) return send(res, 403, { error: 'Forbidden' });
  clearSession(res);
  return send(res, 200, { ok: true });
}
