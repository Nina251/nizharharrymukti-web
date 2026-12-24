# Website Portofolio

Website portofolio satu halaman bertema luar angkasa: langit berbintang yang bereaksi terhadap kursor, bumi 3D yang berputar, dan section About, Projects, Experience, Education, Skills, serta Contact.

## Dashboard admin

Experience, Sertifikat, Project dan Skills dikelola lewat dashboard terpisah di **https://nizharharrymukti-admin.vercel.app** (kode di folder `dashboard/`). Panduan pengaturan dan pemakaian ada di [ADMIN.md](ADMIN.md).

## Cara menjalankan di VS Code

Halaman ini **harus dibuka lewat server lokal**. Kalau `index.html` dibuka langsung dengan klik dua kali, browser memblokir tekstur bumi dan yang muncul hanya planet cadangan biasa.

1. Buka folder ini di VS Code.
2. Pasang ekstensi **Live Server** (VS Code akan menawarkannya otomatis dari `.vscode/extensions.json`).
3. Klik kanan `index.html` lalu pilih **Open with Live Server**, atau klik **Go Live** di status bar.

Alternatif tanpa ekstensi, dari terminal di folder ini:

```powershell
python -m http.server 5500
```

lalu buka http://localhost:5500.

Bumi 3D memakai library Three.js dari CDN, jadi butuh koneksi internet.

## Struktur folder

```
index.html          Struktur dan isi semua section
css/style.css       Warna, font, tata letak, dan tampilan HP
js/main.js          Langit bintang interaktif, kursor, navbar, animasi muncul saat scroll
js/earth.js         Bumi 3D (Three.js): tekstur, awan, atmosfer, rotasi
js/journey-data.js  Data semua pengalaman (Experience): teks, sampul, foto galeri
js/journey.js       Membuat kartu journey di halaman utama
js/experience.js    Halaman detail pengalaman + galeri dan penampil foto
experience.html     Halaman detail (dibuka lewat experience.html?id=...)
js/certificates-data.js  Data sertifikat (yang featured: true tampil di beranda, maks. 3)
js/certificates.js       Kartu sertifikat di beranda + halaman semua sertifikat
certificates.html   Halaman semua sertifikat beserta penjelasannya
js/projects-data.js      Data proyek (featured: true tampil di beranda, maks. 3; liveUrl / video / repo)
js/projects.js           Kartu proyek di beranda + halaman semua proyek + pemutar video demo
js/contact.js            Formulir kontak → email lewat Web3Forms (isi WEB3FORMS_KEY di bagian atas file)
js/skills-data.js        Data kartu Skills (dikelola lewat dashboard)
js/skills.js             Menampilkan kartu Skills dari skills-data.js
dashboard/               Dashboard admin (project Vercel terpisah): tampilan, /api, dan scripts/
projects.html       Halaman semua proyek beserta penjelasan, demo dan source code
assets/projects/    Sampul (tangkapan layar asli) dan video demo proyek
assets/earth/       Tekstur bumi NASA Blue Marble (dari contoh three.js)
assets/avatar/      Potret kartun Anda untuk avatar astronot
```

## Yang perlu diganti dengan data Anda

Semua isi masih contoh. Cari dan ganti di `index.html`:

- `Your Name` dan inisial `YN` (navbar, hero, footer, judul halaman)
- Deskripsi di hero dan section About, beserta angka statistiknya
- Tiga kartu **Projects**: judul, deskripsi, tag, dan link `href="#"`
- **Experience**: semua diisi di `js/journey-data.js` (petunjuk ada di bagian atas file itu). Foto disimpan di `assets/journey/<nama-pengalaman>/`. Satu folder per pengalaman, `foto-1` dipakai sebagai sampul.
- **Education**: jabatan, instansi, tanggal, deskripsi
- **Skills**: tambah atau hapus chip logo sesuai kemampuan Anda
- **Contact**: link LinkedIn, Instagram, GitHub, dan alamat email

### Avatar 3D dan foto

- **Avatar astronot**: wajah di dalam helm adalah potret kartun dari foto Anda, di `assets/avatar/avatar-1.webp`. Untuk menggantinya, timpa file itu dengan gambar persegi berlatar transparan (wajah di tengah), atau ubah posisi dan ukurannya lewat atribut `x`, `y`, `width`, `height` pada tag `<image>` di dalam `<div class="avatar">`.
- **Foto About**: cari komentar `Ganti dengan foto Anda`, simpan foto di `assets/photo.jpg`, lalu ganti `<div class="portrait-ph">` dengan tag `<img>` di komentar itu (tambahkan `style="width:100%;height:100%;object-fit:cover"`).

### Form kontak

Form saat ini hanya menampilkan pesan terima kasih dan **belum mengirim email**. Untuk membuatnya berfungsi tanpa backend, bisa memakai layanan seperti Formspree atau Web3Forms: ganti atribut `onsubmit` pada `<form>` dengan `action` dan `method="POST"` sesuai petunjuk layanan tersebut.

## Mengubah warna

Semua warna ada di bagian atas `css/style.css`, di dalam `:root` (misalnya `--orange`, `--teal`, `--bg-space`). Ubah di satu tempat itu, dan seluruh halaman ikut berubah.

## Kredit

- Tekstur bumi: NASA Blue Marble (domain publik), versi dari contoh three.js
- Ikon: Lucide (ISC), logo teknologi: Simple Icons (CC0)
- Font: Sora, Plus Jakarta Sans, Space Grotesk (Google Fonts)

## Menambah proyek
Buka `js/projects-data.js` dan salin satu blok `{ ... }`. Simpan sampul di `assets/projects/`: `cover` untuk tangkapan layar web (16:10), `coverPhone` / `coverPhone2` untuk tangkapan layar aplikasi. Isi `liveUrl` bila proyek sudah online (muncul tombol Live Demo dan tautan di deskripsi), atau `video` (+ `videoPoster`, `videoLength`) untuk video demo yang diputar saat sampul diklik. `repo` cukup nama repo di GitHub; tanggal update dibaca langsung dari GitHub. Angka "Projects shipped" ikut bertambah otomatis.

## Menambah sertifikat
Buka `js/certificates-data.js` dan salin satu blok `{ ... }`. Gambar sertifikat disimpan di `assets/certificates/` lalu isi kolom `image`. Bila `image` dikosongkan, kartu memakai desain sertifikat bawaan. Tandai maksimal 3 sertifikat dengan `featured: true` untuk tampil di beranda. Angka "Certificates" di About ikut bertambah otomatis.
