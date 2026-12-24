/* Server uji lokal: menyajikan dashboard di / , website di /site/, dan /api seperti di Vercel.
   Pemakaian (dari folder dashboard): node scripts/dev-server.mjs <file-env> [port]
   <folder-env> berisi file .env (ADMIN_*, SESSION_SECRET, LOCAL_REPO_DIR).
   Dengan LOCAL_REPO_DIR, penyimpanan menulis ke folder itu, bukan ke GitHub. */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const envFile = process.argv[2];
for (const line of fs.readFileSync(envFile, 'utf8').split(/\r?\n/)) {
  const m = line.match(/^([A-Z_]+)=(.*)$/); if (m) process.env[m[1]] = m[2];
}
const root = process.env.LOCAL_REPO_DIR;
const port = +(process.argv[3] || 5600);
const types = { '.html': 'text/html; charset=utf-8', '.js': 'application/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.png': 'image/png', '.webm': 'video/webm', '.json': 'application/json', '.svg': 'image/svg+xml' };

http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  if (url.pathname.startsWith('/api/')) {
    const name = url.pathname.slice(5).replace(/[^a-z]/g, '');
    const file = path.join(here, '..', 'api', name + '.js');
    if (!name || name.startsWith('_') || !fs.existsSync(file)) { res.statusCode = 404; return res.end('{}'); }
    const chunks = []; for await (const c of req) chunks.push(c);
    const raw = Buffer.concat(chunks).toString();
    if (raw.length > 4.5 * 1024 * 1024) { res.statusCode = 413; return res.end('{"error":"Request terlalu besar"}'); }
    try { req.body = raw ? JSON.parse(raw) : {}; } catch { req.body = {}; }
    req.query = Object.fromEntries(url.searchParams);
    const mod = await import(pathToFileURL(file).href);
    try { await mod.default(req, res); } catch (e) { console.error(e); res.statusCode = 500; res.end('{"error":"server"}'); }
    return;
  }
  let p = decodeURIComponent(url.pathname);
  if (p.endsWith('/')) p += 'index.html';
  const base = p.startsWith('/site/') ? root : path.join(here, '..');
  if (p.startsWith('/site/')) p = p.slice(5);
  const f = path.join(base, p);
  if (!f.startsWith(path.resolve(base)) || p.startsWith('/api/') || p.startsWith('/scripts/') || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.statusCode = 404; return res.end('Not found'); }
  res.setHeader('Content-Type', types[path.extname(f)] || 'application/octet-stream');
  res.setHeader('Cache-Control', 'no-store');
  fs.createReadStream(f).pipe(res);
}).listen(port, () => console.log(`dev server http://localhost:${port}  (repo: ${root})`));
