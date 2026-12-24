/* ============================================================
   Shared code for the admin dashboard API (Vercel Serverless).
   Files whose name starts with "_" are not exposed as routes.

   Environment variables (set in Vercel → Project → Settings →
   Environment Variables; see ADMIN.md):
     ADMIN_USERNAME       login name
     ADMIN_PASSWORD_HASH  output of `node dashboard/scripts/admin-setup.mjs`
     SESSION_SECRET       long random string (same script prints one)
     GITHUB_TOKEN         fine-grained token, Contents: read & write,
                          only for this repository
     GITHUB_REPO          owner/name, e.g. Nina251/nizharharrymukti-web
     GITHUB_BRANCH        default "main"
   Local testing only:
     LOCAL_REPO_DIR       read/write files on disk instead of GitHub
   ============================================================ */
import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';

/* ---------- Sections the dashboard may edit ---------- */
export const SECTIONS = {
  experience: {
    file: 'js/journey-data.js', global: 'JOURNEY', assetDir: 'assets/journey/',
    header: `/* ===================================================================
   DATA "MY JOURNEY SO FAR" (bagian Experience)
   -------------------------------------------------------------------
   File ini dikelola lewat dashboard admin (/admin). Kartu di halaman
   utama dan halaman detail (experience.html?id=...) dibuat otomatis
   dari data ini. Urutan = dari yang terbaru (diatur otomatis oleh
   dashboard berdasarkan periode).
   =================================================================== */`
  },
  certificates: {
    file: 'js/certificates-data.js', global: 'CERTIFICATES', assetDir: 'assets/certificates/',
    header: `/* ============================================================
   DATA SERTIFIKAT
   ------------------------------------------------------------
   File ini dikelola lewat dashboard admin (/admin).
   - featured: true → tampil di halaman utama (maksimal 3).
   - Urutan = dari yang terbaru (diatur otomatis oleh dashboard).
   ============================================================ */`
  },
  projects: {
    file: 'js/projects-data.js', global: 'PROJECTS', assetDir: 'assets/projects/',
    header: `/* Data proyek. File ini dikelola lewat dashboard admin (/admin).
   - featured: true → tampil di beranda (maks. 3)
   - liveUrl → tombol "Live Demo"; video → tombol "Watch demo"
   - repo → nama repo di github.com/<GITHUB_USER>/ */
window.GITHUB_USER = 'Nina251';`
  },
  skills: {
    file: 'js/skills-data.js', global: 'SKILLS', assetDir: null,
    header: `/* ============================================================
   DATA SKILLS
   ------------------------------------------------------------
   File ini dikelola lewat dashboard admin (/admin).
   Satu grup = satu kartu. icon.paths = path SVG 24×24;
   icon.stroke = true untuk ikon garis, false untuk logo.
   ============================================================ */`
  }
};

/* ---------- Data file (de)serialisation ---------- */
export function serialize(section, items) {
  const s = SECTIONS[section];
  return `${s.header}\nwindow.${s.global} = ${JSON.stringify(items, null, 2)};\n`;
}

export function parse(section, text) {
  const s = SECTIONS[section];
  const m = text.match(new RegExp(`window\\.${s.global}\\s*=\\s*(\\[[\\s\\S]*\\]);\\s*$`));
  if (!m) throw new Error(`Cannot read ${s.file}`);
  return JSON.parse(m[1]);
}

/* Every asset path referenced anywhere inside an item list. */
export function assetRefs(items, dir) {
  const out = new Set();
  if (!dir) return out;
  const walk = v => {
    if (typeof v === 'string') { if (v.startsWith(dir)) out.add(v); }
    else if (Array.isArray(v)) v.forEach(walk);
    else if (v && typeof v === 'object') Object.values(v).forEach(walk);
  };
  walk(items);
  return out;
}

export const SAFE_ASSET = /^assets\/(journey|certificates|projects)\/[a-z0-9][a-z0-9\-/]*\.(webp|jpg|jpeg|png|webm)$/;

/* ---------- Small HTTP helpers ---------- */
export function send(res, status, body) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(body));
}

const isLocal = () => !!process.env.LOCAL_REPO_DIR;

/* POST requests must come from this site (CSRF guard on top of SameSite). */
export function sameOrigin(req) {
  if (req.headers['x-admin'] !== '1') return false;
  const origin = req.headers.origin;
  if (!origin) return true;
  try { return new URL(origin).host === req.headers.host; } catch { return false; }
}

/* ---------- Passwords (scrypt) ---------- */
export function hashPassword(password, salt = crypto.randomBytes(16)) {
  const key = crypto.scryptSync(password, salt, 64, { N: 16384, r: 8, p: 1 });
  // Pemisah ':' (bukan '$') supaya tidak dianggap variabel saat ditempel ke Vercel.
  return `scrypt:${salt.toString('base64')}:${key.toString('base64')}`;
}

// Nilai env dirapikan: spasi di ujung dan tanda kutip pembungkus dibuang.
export function envVal(name) {
  let v = String(process.env[name] ?? '').trim();
  if (v.length >= 2 && /^(['"]).*\1$/.test(v)) v = v.slice(1, -1).trim();
  return v;
}

export function isValidHash(stored) {
  const [alg, saltB64, keyB64] = String(stored || '').split(/[:$]/);
  return alg === 'scrypt' && !!saltB64 && !!keyB64 && Buffer.from(keyB64, 'base64').length === 64;
}

export function verifyPassword(password, stored) {
  if (!isValidHash(stored)) return false;
  const [, saltB64, keyB64] = String(stored).split(/[:$]/);
  const expected = Buffer.from(keyB64, 'base64');
  const key = crypto.scryptSync(String(password), Buffer.from(saltB64, 'base64'), expected.length, { N: 16384, r: 8, p: 1 });
  return crypto.timingSafeEqual(key, expected);
}

export function safeEqual(a, b) {
  const x = crypto.createHash('sha256').update(String(a)).digest();
  const y = crypto.createHash('sha256').update(String(b)).digest();
  return crypto.timingSafeEqual(x, y);
}

/* ---------- Session cookie (HMAC-signed) ---------- */
const COOKIE = 'nh_admin';
const SESSION_HOURS = 8;

function secret() {
  const s = envVal('SESSION_SECRET');
  if (!s || s.length < 32) throw new Error('SESSION_SECRET is missing or too short');
  return s;
}
const sign = data => crypto.createHmac('sha256', secret()).update(data).digest('base64url');

export function setSession(res, user) {
  const payload = Buffer.from(JSON.stringify({ u: user, exp: Date.now() + SESSION_HOURS * 3600e3 })).toString('base64url');
  const value = `${payload}.${sign(payload)}`;
  res.setHeader('Set-Cookie', `${COOKIE}=${value}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${SESSION_HOURS * 3600}${isLocal() ? '' : '; Secure'}`);
}

export function clearSession(res) {
  res.setHeader('Set-Cookie', `${COOKIE}=; Path=/; HttpOnly; SameSite=Strict; Max-Age=0${isLocal() ? '' : '; Secure'}`);
}

export function getSession(req) {
  const raw = (req.headers.cookie || '').split(/;\s*/).find(c => c.startsWith(COOKIE + '='));
  if (!raw) return null;
  const [payload, mac] = raw.slice(COOKIE.length + 1).split('.');
  if (!payload || !mac) return null;
  let good;
  try { good = safeEqual(sign(payload), mac); } catch { return null; }
  if (!good) return null;
  try {
    const data = JSON.parse(Buffer.from(payload, 'base64url').toString());
    if (data.exp < Date.now() || data.u !== process.env.ADMIN_USERNAME) return null;
    return data;
  } catch { return null; }
}

/* ---------- Repository access (GitHub, or disk when testing) ---------- */
const REPO = () => process.env.GITHUB_REPO || 'Nina251/nizharharrymukti-web';
const BRANCH = () => process.env.GITHUB_BRANCH || 'main';

async function gh(pathname, init = {}) {
  const token = process.env.GITHUB_TOKEN;
  if (!token) throw new Error('GITHUB_TOKEN is not set');
  const r = await fetch(`https://api.github.com/repos/${REPO()}${pathname}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
      'User-Agent': 'portfolio-admin',
      ...(init.body ? { 'Content-Type': 'application/json' } : {})
    }
  });
  const json = await r.json().catch(() => ({}));
  if (!r.ok) {
    const err = new Error(`GitHub ${r.status}: ${json.message || 'request failed'}`);
    err.status = r.status;
    throw err;
  }
  return json;
}

export async function readFile(file) {
  if (isLocal()) return fs.readFile(path.join(process.env.LOCAL_REPO_DIR, file), 'utf8');
  const j = await gh(`/contents/${file}?ref=${encodeURIComponent(BRANCH())}`);
  return Buffer.from(j.content, 'base64').toString('utf8');
}

/* Write text files, binary uploads and deletions as ONE commit. */
export async function commit({ message, text = {}, binary = {}, remove = [] }) {
  if (isLocal()) {
    const root = process.env.LOCAL_REPO_DIR;
    for (const [f, c] of Object.entries(text)) await fs.writeFile(path.join(root, f), c, 'utf8');
    for (const [f, b64] of Object.entries(binary)) {
      await fs.mkdir(path.dirname(path.join(root, f)), { recursive: true });
      await fs.writeFile(path.join(root, f), Buffer.from(b64, 'base64'));
    }
    for (const f of remove) await fs.rm(path.join(root, f), { force: true });
    return { sha: 'local' };
  }

  for (let attempt = 0; attempt < 3; attempt++) {
    const ref = await gh(`/git/ref/heads/${BRANCH()}`);
    const parent = await gh(`/git/commits/${ref.object.sha}`);
    const tree = [];
    for (const [f, c] of Object.entries(text)) tree.push({ path: f, mode: '100644', type: 'blob', content: c });
    for (const [f, b64] of Object.entries(binary)) {
      const blob = await gh('/git/blobs', { method: 'POST', body: JSON.stringify({ content: b64, encoding: 'base64' }) });
      tree.push({ path: f, mode: '100644', type: 'blob', sha: blob.sha });
    }
    for (const f of remove) tree.push({ path: f, mode: '100644', type: 'blob', sha: null });
    const newTree = await gh('/git/trees', { method: 'POST', body: JSON.stringify({ base_tree: parent.tree.sha, tree }) });
    const c = await gh('/git/commits', { method: 'POST', body: JSON.stringify({ message, tree: newTree.sha, parents: [parent.sha] }) });
    try {
      await gh(`/git/refs/heads/${BRANCH()}`, { method: 'PATCH', body: JSON.stringify({ sha: c.sha, force: false }) });
      return { sha: c.sha };
    } catch (e) {
      if (e.status !== 422 || attempt === 2) throw e; // 422 = branch moved meanwhile, retry
    }
  }
}

/* Deleting a file that no longer exists makes the tree call fail, so
   drop paths that are not in the repo. */
export async function existing(paths) {
  if (!paths.length) return [];
  if (isLocal()) {
    const out = [];
    for (const p of paths) { try { await fs.access(path.join(process.env.LOCAL_REPO_DIR, p)); out.push(p); } catch {} }
    return out;
  }
  const ref = await gh(`/git/ref/heads/${BRANCH()}`);
  const t = await gh(`/git/trees/${ref.object.sha}?recursive=1`);
  const have = new Set(t.tree.map(x => x.path));
  return paths.filter(p => have.has(p));
}
