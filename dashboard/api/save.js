import {
  send, sameOrigin, getSession, SECTIONS, SAFE_ASSET,
  readFile, parse, serialize, assetRefs, commit, existing
} from './_lib.js';

/* POST /api/save
   body: { section, items, uploads: [{ path, data(base64) }], note }
   Replaces the whole list of one section, adds the uploaded images and
   deletes images that are no longer used, all in a single commit. */

const MAX_ITEMS = 200;
const MAX_UPLOAD = 3 * 1024 * 1024; // per image, decoded
const ID = /^[a-z0-9][a-z0-9-]{0,79}$/;
const SVG_D = /^[MmLlHhVvCcSsQqTtAaZz0-9.,\-\s]{1,6000}$/;
const COLOR = /^#[0-9A-Fa-f]{6}$/;

function cleanString(v, max = 4000) {
  return typeof v === 'string' ? v.slice(0, max) : v;
}

/* Recursively limit sizes and reject unsafe values. */
function sanitize(v, dir, depth = 0) {
  if (depth > 6) throw new Error('Data terlalu dalam');
  if (typeof v === 'string') {
    if (v.startsWith('assets/') && (!SAFE_ASSET.test(v) || v.includes('..'))) {
      throw new Error('Path file tidak valid: ' + v);
    }
    if (/^\s*javascript:/i.test(v)) throw new Error('Tautan tidak valid');
    return cleanString(v);
  }
  if (typeof v === 'number' || typeof v === 'boolean' || v === null) return v;
  if (Array.isArray(v)) return v.slice(0, 100).map(x => sanitize(x, dir, depth + 1));
  if (typeof v === 'object') {
    const out = {};
    for (const [k, x] of Object.entries(v).slice(0, 60)) {
      if (!/^[A-Za-z][A-Za-z0-9]{0,40}$/.test(k)) throw new Error('Nama kolom tidak valid: ' + k);
      out[k] = sanitize(x, dir, depth + 1);
    }
    return out;
  }
  throw new Error('Jenis data tidak didukung');
}

function validate(section, items) {
  if (!Array.isArray(items) || items.length > MAX_ITEMS) throw new Error('Daftar data tidak valid');
  const dir = SECTIONS[section].assetDir;
  const clean = items.map(x => sanitize(x, dir));

  if (section === 'skills') {
    for (const g of clean) {
      if (!g.title || !Array.isArray(g.chips)) throw new Error('Grup skill tidak lengkap');
      for (const c of g.chips) {
        if (!c.label) throw new Error('Nama skill kosong');
        if (c.color && !COLOR.test(c.color)) throw new Error('Warna tidak valid: ' + c.color);
        if (!c.icon || !Array.isArray(c.icon.paths) || !c.icon.paths.every(d => SVG_D.test(d))) {
          throw new Error('Ikon tidak valid untuk ' + c.label);
        }
      }
    }
    return clean;
  }

  const ids = new Set();
  for (const x of clean) {
    if (!ID.test(x.id || '')) throw new Error('ID tidak valid: ' + x.id);
    if (ids.has(x.id)) throw new Error('ID ganda: ' + x.id);
    ids.add(x.id);
    if (!x.title) throw new Error('Judul wajib diisi');
    for (const k of ['liveUrl', 'url']) {
      if (x[k] && !/^https:\/\/[^\s]+$/.test(x[k])) throw new Error('Tautan harus diawali https://');
    }
  }
  return clean;
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return send(res, 405, { error: 'Method not allowed' });
  if (!sameOrigin(req)) return send(res, 403, { error: 'Forbidden' });
  const session = getSession(req);
  if (!session) return send(res, 401, { error: 'Sesi habis, silakan login lagi.' });

  const { section, items, uploads = [], note = '' } = req.body || {};
  const cfg = SECTIONS[section];
  if (!cfg) return send(res, 400, { error: 'Bagian tidak dikenal' });

  let clean;
  try { clean = validate(section, items); } catch (e) { return send(res, 400, { error: e.message }); }

  const newRefs = assetRefs(clean, cfg.assetDir);
  const binary = {};
  for (const u of Array.isArray(uploads) ? uploads.slice(0, 30) : []) {
    const p = String(u?.path || '');
    if (!cfg.assetDir || !p.startsWith(cfg.assetDir) || !SAFE_ASSET.test(p) || !p.endsWith('.webp') || p.includes('..')) {
      return send(res, 400, { error: 'Path unggahan tidak valid: ' + p });
    }
    if (!newRefs.has(p)) continue; // uploaded but not used, skip
    const data = String(u.data || '');
    if (!/^[A-Za-z0-9+/=]+$/.test(data) || data.length * 0.75 > MAX_UPLOAD) {
      return send(res, 400, { error: 'Gambar terlalu besar atau rusak: ' + p });
    }
    const head = Buffer.from(data.slice(0, 24), 'base64');
    if (head.toString('ascii', 0, 4) !== 'RIFF' || head.toString('ascii', 8, 12) !== 'WEBP') {
      return send(res, 400, { error: 'File harus berupa gambar WebP: ' + p });
    }
    binary[p] = data;
  }

  try {
    const oldItems = parse(section, await readFile(cfg.file));
    const oldRefs = assetRefs(oldItems, cfg.assetDir);

    // Every referenced asset must exist already or be uploaded now.
    const missing = [...newRefs].filter(p => !oldRefs.has(p) && !binary[p]);
    const missingOnDisk = missing.length ? await existing(missing) : [];
    const reallyMissing = missing.filter(p => !missingOnDisk.includes(p));
    if (reallyMissing.length) return send(res, 400, { error: 'Gambar belum terunggah: ' + reallyMissing.join(', ') });

    const unused = [...oldRefs].filter(p => !newRefs.has(p));
    const remove = await existing(unused);

    const label = { experience: 'experience', certificates: 'certificates', projects: 'projects', skills: 'skills' }[section];
    const message = `Update ${label} from dashboard${note ? ': ' + String(note).slice(0, 80) : ''}`;
    const out = await commit({ message, text: { [cfg.file]: serialize(section, clean) }, binary, remove });
    return send(res, 200, { ok: true, commit: out.sha, added: Object.keys(binary).length, removed: remove.length });
  } catch (e) {
    return send(res, 502, { error: 'Gagal menyimpan: ' + e.message });
  }
}
