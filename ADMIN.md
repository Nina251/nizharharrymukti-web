# Dashboard Admin Portofolio

Dashboard punya link sendiri: **`https://nizharharrymukti-admin.vercel.app`**, terpisah dari
website utama. Kodenya ada di folder `dashboard/` di repo yang sama. Dashboard dipakai untuk
menambah, mengedit dan menghapus **Experience, Sertifikat, Project dan Skills** tanpa menyentuh kode.

Cara kerjanya: saat kamu klik **Simpan & publikasikan**, dashboard menyimpan data dan foto
ke repo GitHub sebagai satu commit. Vercel melihat commit itu dan memperbarui website dalam
± 1 menit. Setiap perubahan tercatat di riwayat GitHub, jadi kesalahan selalu bisa dibatalkan.

---

## Pengaturan sekali di awal

### 1. Buat project Vercel untuk dashboard

1. Vercel → **Add New… → Project** → pilih repo **nizharharrymukti-web** lagi (repo yang sama).
2. **Project Name:** `nizharharrymukti-admin`.
3. **Root Directory:** klik *Edit* → pilih folder **`dashboard`**.
4. **Framework Preset:** *Other*. Biarkan Build Command dan Output Directory kosong.
5. Jangan klik Deploy dulu. Buka bagian **Environment Variables** dan isi sesuai langkah 2–4 di bawah, lalu klik **Deploy**.

### 2. Buat username dan password

Di terminal, di folder project:

```
node dashboard/scripts/admin-setup.mjs
```

Ketik username dan password (minimal 12 karakter). Password tidak tampil di layar dan tidak
disimpan. Skrip mencetak tiga nilai: `ADMIN_USERNAME`, `ADMIN_PASSWORD_HASH`, `SESSION_SECRET`.

### 3. Buat token GitHub (khusus repo ini)

1. Buka GitHub → **Settings → Developer settings → Personal access tokens → Fine-grained tokens → Generate new token**.
2. **Token name:** `portfolio-dashboard`. **Expiration:** pilih sesuai keinginan (misalnya 1 tahun).
3. **Repository access:** *Only select repositories* → pilih **nizharharrymukti-web** saja.
4. **Permissions → Repository permissions → Contents:** *Read and write*. Biarkan yang lain *No access*.
5. Klik **Generate token**, salin nilainya (diawali `github_pat_`).

### 4. Masukkan ke Vercel

Di project **nizharharrymukti-admin** (bukan project website utama), bagian **Environment Variables**, tambahkan:

| Name | Value |
|---|---|
| `ADMIN_USERNAME` | dari langkah 2 |
| `ADMIN_PASSWORD_HASH` | dari langkah 2 |
| `SESSION_SECRET` | dari langkah 2 |
| `GITHUB_TOKEN` | token dari langkah 3 |
| `GITHUB_REPO` | `Nina251/nizharharrymukti-web` |
| `GITHUB_BRANCH` | `main` |

Kalau nilainya ditambahkan setelah deploy pertama, buka tab **Deployments → ⋯ → Redeploy**
supaya nilainya terbaca.

Website utama tidak perlu diubah apa pun. Setiap kali kamu menyimpan dari dashboard, project
website utama otomatis ter-deploy ulang. Project dashboard hanya ter-deploy ulang kalau isi
folder `dashboard/` berubah.

---

## Pemakaian sehari-hari

- **Tambah:** pilih tab, klik **+ Tambah**, isi form, unggah foto, lalu **Simpan & publikasikan**.
- **Foto** otomatis dikecilkan dan diubah ke WebP di browser. Experience: pilih satu sebagai *Sampul*.
- **Beranda:** Sertifikat dan Project maksimal 3 yang ditandai tampil di halaman utama.
- **Urutan otomatis:** Experience dari yang masih berjalan/selesai paling baru; Sertifikat dari tanggal terbit terbaru; Project baru di paling atas.
- **Hapus:** data beserta fotonya ikut terhapus. Bisa dipulihkan dari riwayat commit GitHub.
- **Video demo project** tidak diunggah lewat dashboard (terlalu besar); video yang sudah ada tetap dipertahankan saat project diedit.

## Keamanan

- Password disimpan sebagai hash *scrypt*, bukan teks asli.
- Sesi login memakai cookie *HttpOnly + Secure + SameSite=Strict*, berlaku 8 jam.
- Login yang salah diperlambat, dan 5 kali gagal dari alamat yang sama dikunci 15 menit.
- Token GitHub hanya ada di Vercel, tidak pernah dikirim ke browser, dan hanya bisa menulis ke repo ini.
- Dashboard ada di domain sendiri dan tidak diindeks mesin pencari. Website utama tidak lagi punya `/admin` atau `/api`.

**Ganti password:** jalankan lagi `node dashboard/scripts/admin-setup.mjs`, ganti `ADMIN_PASSWORD_HASH`
(dan `SESSION_SECRET` supaya semua sesi lama keluar) di project nizharharrymukti-admin, lalu Redeploy.

## Uji di komputer sendiri (opsional)

Dari folder `dashboard`: `node scripts/dev-server.mjs <file-env> [port]` menjalankan dashboard di
`/`, website di `/site/`, dan API secara lokal. Dengan
`LOCAL_REPO_DIR` di file env, penyimpanan ditulis ke folder itu, bukan ke GitHub.
