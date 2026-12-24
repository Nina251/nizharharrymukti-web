/* ============================================================
   Membuat nilai login dashboard untuk Vercel.
   Jalankan di terminal (di folder project):
       node dashboard/scripts/admin-setup.mjs
   Ketik username dan password; password tidak tampil di layar
   dan tidak disimpan di mana pun. Skrip mencetak 3 baris yang
   kamu salin ke Vercel → Settings → Environment Variables.
   ============================================================ */
import crypto from 'node:crypto';
import readline from 'node:readline';
import { hashPassword } from '../api/_lib.js';

function ask(question, hidden = false) {
  return new Promise(resolve => {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: true });
    if (hidden) {
      rl._writeToOutput = s => { if (s.includes(question)) rl.output.write(s); else if (s !== '\r\n' && s !== '\n') rl.output.write('*'); };
    }
    rl.question(question, answer => { rl.close(); if (hidden) process.stdout.write('\n'); resolve(answer); });
  });
}

const username = (await ask('Username: ')).trim();
if (!/^[A-Za-z0-9._-]{3,40}$/.test(username)) { console.error('Username 3–40 karakter: huruf, angka, titik, - atau _.'); process.exit(1); }

const password = await ask('Password (min. 12 karakter): ', true);
if (password.length < 12) { console.error('Password terlalu pendek, minimal 12 karakter.'); process.exit(1); }
const again = await ask('Ulangi password: ', true);
if (again !== password) { console.error('Password tidak sama.'); process.exit(1); }

console.log('\nSalin tiga nilai ini ke Vercel → Settings → Environment Variables:\n');
console.log('ADMIN_USERNAME      = ' + username);
console.log('ADMIN_PASSWORD_HASH = ' + hashPassword(password));
console.log('SESSION_SECRET      = ' + crypto.randomBytes(48).toString('base64url'));
console.log('\nPassword aslinya tidak ikut tercetak. Simpan password di tempat aman (misalnya password manager).');
