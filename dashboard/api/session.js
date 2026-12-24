import { send, getSession } from './_lib.js';

export default function handler(req, res) {
  const s = getSession(req);
  return s ? send(res, 200, { user: s.u }) : send(res, 401, { error: 'Belum login' });
}
