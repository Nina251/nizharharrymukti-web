/* ============================================================
   Admin dashboard — kelola Experience, Sertifikat, Project, Skills.
   Semua perubahan dikirim ke /api/save, yang menyimpannya sebagai
   satu commit di GitHub; Vercel lalu memperbarui website (±1 menit).
   ============================================================ */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const RAW = 'https://raw.githubusercontent.com/Nina251/nizharharrymukti-web/main/';
  // Dashboard berjalan di domain sendiri; foto yang sudah ada diambil dari website utama.
  const SITE = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) ? '/site/' : 'https://nizharharrymukti-web.vercel.app/';
  document.querySelectorAll('[data-site-link]').forEach(a => { a.href = SITE; });
  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
  const MAX_BODY = 4_000_000; // Vercel menerima maks. ±4,5 MB per permintaan

  const SECTION_INFO = {
    experience: { title: 'Experience', hint: 'Diurutkan otomatis dari periode terbaru. Semua experience tampil di halaman utama.' },
    certificates: { title: 'Sertifikat', hint: 'Diurutkan otomatis dari tanggal terbit terbaru. Maksimal 3 ditandai "Beranda".' },
    projects: { title: 'Project', hint: 'Project baru tampil paling atas. Maksimal 3 ditandai "Beranda".' },
    skills: { title: 'Skills', hint: 'Satu grup = satu kartu di bagian Skills.' }
  };

  const state = { section: 'experience', data: {}, user: null };
  const pending = new Map(); // tmpKey -> { b64, url }

  /* ---------------- API ---------------- */
  async function api(path, body) {
    const r = await fetch(path, {
      method: body ? 'POST' : 'GET',
      credentials: 'same-origin',
      headers: { 'X-Admin': '1', ...(body ? { 'Content-Type': 'application/json' } : {}) },
      body: body ? JSON.stringify(body) : undefined
    });
    const json = await r.json().catch(() => ({}));
    if (r.status === 401 && path !== '/api/login') { showLogin('Sesi kamu sudah habis. Silakan masuk lagi.'); throw new Error('Sesi habis'); }
    if (!r.ok) throw new Error(json.error || `Terjadi kesalahan (${r.status})`);
    return json;
  }

  /* ---------------- Toast ---------------- */
  let toastTimer;
  function toast(msg, error) {
    const t = $('#toast');
    t.textContent = msg; t.classList.toggle('error', !!error); t.hidden = false;
    clearTimeout(toastTimer); toastTimer = setTimeout(() => { t.hidden = true; }, error ? 7000 : 5000);
  }

  /* ---------------- Login ---------------- */
  function showLogin(msg) {
    $('#appView').hidden = true; $('#loginView').hidden = false;
    if ($('#editor').open) $('#editor').close();
    $('#loginError').textContent = msg || '';
    $('#loginForm').username.focus();
  }

  $('.pw-toggle').addEventListener('click', e => {
    const input = $('#loginForm').password, show = input.type === 'password';
    input.type = show ? 'text' : 'password';
    e.currentTarget.textContent = show ? 'Sembunyi' : 'Lihat';
    e.currentTarget.setAttribute('aria-pressed', String(show));
  });

  $('#loginForm').addEventListener('submit', async e => {
    e.preventDefault();
    const f = e.currentTarget, btn = f.querySelector('[type=submit]');
    if (!f.username.value.trim() || !f.password.value) { $('#loginError').textContent = 'Isi username dan password.'; return; }
    btn.disabled = true; btn.textContent = 'Memeriksa…'; $('#loginError').textContent = '';
    try {
      const r = await api('/api/login', { username: f.username.value.trim(), password: f.password.value });
      f.password.value = '';
      startApp(r.user);
    } catch (err) {
      $('#loginError').textContent = err.message;
      f.password.select();
    } finally { btn.disabled = false; btn.textContent = 'Masuk'; }
  });

  $('#logoutBtn').addEventListener('click', async () => {
    try { await api('/api/logout', {}); } catch {}
    state.data = {};
    showLogin('Kamu sudah keluar.');
  });

  function startApp(user) {
    state.user = user;
    $('#loginView').hidden = true; $('#appView').hidden = false;
    selectSection(state.section);
  }

  /* ---------------- Tabs + list ---------------- */
  $$('.tabs [role=tab]').forEach(b => b.addEventListener('click', () => selectSection(b.dataset.section)));

  async function selectSection(section) {
    state.section = section;
    $$('.tabs [role=tab]').forEach(b => b.setAttribute('aria-selected', String(b.dataset.section === section)));
    const panel = $('#panel');
    if (!state.data[section]) {
      panel.innerHTML = '<p class="loading">Memuat data…</p>';
      try { state.data[section] = (await api('/api/content?section=' + section)).items; }
      catch (err) { panel.innerHTML = `<p class="form-error">${esc(err.message)}</p>`; return; }
    }
    renderList();
  }

  const imgSrc = path => {
    if (!path) return '';
    if (pending.has(path)) return pending.get(path).url;
    return SITE + path;
  };
  // Gambar baru belum ada di website sampai Vercel selesai deploy: ambil dari GitHub.
  document.addEventListener('error', e => {
    const img = e.target;
    if (img.tagName === 'IMG' && img.dataset.path && !img.dataset.fallback) { img.dataset.fallback = '1'; img.src = RAW + img.dataset.path; }
  }, true);
  const img = (path, cls, alt = '') => path ? `<img class="${cls}" src="${esc(imgSrc(path))}" data-path="${esc(path)}" alt="${esc(alt)}" loading="lazy">` : `<span class="${cls} blank">—</span>`;

  function renderList() {
    const s = state.section, items = state.data[s], info = SECTION_INFO[s];
    const rows = items.map((x, i) => {
      let thumb, title, sub;
      if (s === 'experience') { thumb = x.cover; title = x.title; sub = `${x.role} · ${x.org} · ${x.period}`; }
      if (s === 'certificates') { thumb = x.image; title = x.title; sub = `${x.issuer} · ${x.issued}`; }
      if (s === 'projects') { thumb = x.cover || x.coverPhone; title = x.title; sub = `${x.kind || ''}${x.context ? ' · ' + x.context : ''}`; }
      if (s === 'skills') { thumb = null; title = x.title; sub = `${(x.chips || []).length} skill: ${(x.chips || []).map(c => c.label).join(', ')}`; }
      return `<li class="item">
        ${s === 'skills' ? `<span class="item-thumb blank">${String(i + 1).padStart(2, '0')}</span>` : img(thumb, 'item-thumb')}
        <div><h3>${esc(title)}${x.featured ? '<span class="badge">Beranda</span>' : ''}</h3><p>${esc(sub)}</p></div>
        <div class="item-actions">
          <button class="btn btn-ghost btn-sm" data-edit="${i}">Edit</button>
          <button class="btn btn-ghost btn-sm" data-del="${i}">Hapus</button>
        </div></li>`;
    }).join('');
    $('#panel').innerHTML = `
      <div class="panel-head">
        <div><h1>${info.title}</h1><p>${info.hint}</p></div>
        <button class="btn btn-primary" data-add>+ Tambah ${s === 'skills' ? 'grup' : info.title.toLowerCase()}</button>
      </div>
      ${items.length ? `<ul class="list">${rows}</ul>` : '<p class="empty">Belum ada data.</p>'}`;
    $('#panel [data-add]').addEventListener('click', () => openEditor(-1));
    $$('#panel [data-edit]').forEach(b => b.addEventListener('click', () => openEditor(+b.dataset.edit)));
    $$('#panel [data-del]').forEach(b => b.addEventListener('click', () => removeItem(+b.dataset.del)));
  }

  /* ---------------- Helpers: dates, ids, images ---------------- */
  const parseMonth = s => { const m = String(s || '').trim().match(/^([A-Za-z]{3})\w*\s+(\d{4})$/); if (!m) return null; const i = MONTHS.indexOf(m[1][0].toUpperCase() + m[1].slice(1, 3).toLowerCase()); return i < 0 ? null : { m: i, y: +m[2] }; };
  const fmtMonth = d => `${MONTHS[d.m]} ${d.y}`;
  const parsePeriod = p => {
    const [a, b] = String(p || '').split(/\s+[—–-]\s+/);
    const start = parseMonth(a);
    if (!b) return { start, end: start, present: false };
    if (/present|sekarang/i.test(b)) return { start, end: null, present: true };
    return { start, end: parseMonth(b), present: false };
  };
  const monthKey = d => d ? d.y * 12 + d.m : -1;
  const slug = s => String(s || '').toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60) || 'item';
  const rand = () => Math.random().toString(36).slice(2, 8);
  const uniqueId = (base, items, self) => { let id = slug(base), n = 2; while (items.some((x, i) => i !== self && x.id === id)) id = `${slug(base)}-${n++}`; return id; };
  const lines = v => String(v || '').split('\n').map(s => s.trim()).filter(Boolean);
  const paras = v => String(v || '').split(/\n\s*\n/).map(s => s.replace(/\s*\n\s*/g, ' ').trim()).filter(Boolean);
  const list = v => String(v || '').split(',').map(s => s.trim()).filter(Boolean);

  function monthYearInputs(name, d, required) {
    const y = new Date().getFullYear();
    return `<div class="row">
      <select name="${name}M" aria-label="Bulan" ${required ? 'required' : ''}><option value="">Bulan</option>${BULAN.map((b, i) => `<option value="${i}" ${d && d.m === i ? 'selected' : ''}>${b}</option>`).join('')}</select>
      <input name="${name}Y" type="number" min="1990" max="${y + 10}" placeholder="Tahun" value="${d ? d.y : ''}" aria-label="Tahun" ${required ? 'required' : ''}>
    </div>`;
  }
  const readMonth = (f, name) => { const m = f[name + 'M'].value, y = f[name + 'Y'].value; return m !== '' && /^\d{4}$/.test(y) ? { m: +m, y: +y } : null; };

  /* Kompres foto di browser → WebP, supaya website tetap ringan. */
  async function toWebp(file, max) {
    if (!/^image\//.test(file.type)) throw new Error(`${file.name} bukan gambar.`);
    const bmp = await createImageBitmap(file).catch(() => { throw new Error(`${file.name} tidak bisa dibaca.`); });
    const scale = Math.min(1, max / Math.max(bmp.width, bmp.height));
    const c = document.createElement('canvas');
    c.width = Math.round(bmp.width * scale); c.height = Math.round(bmp.height * scale);
    c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
    bmp.close?.();
    let q = 0.84, blob;
    do { blob = await new Promise(r => c.toBlob(r, 'image/webp', q)); q -= 0.1; } while (blob && blob.size > 1_500_000 && q > 0.4);
    if (!blob || blob.type !== 'image/webp') throw new Error('Browser ini tidak bisa membuat WebP. Coba pakai Chrome atau Edge.');
    const b64 = await new Promise(r => { const fr = new FileReader(); fr.onload = () => r(String(fr.result).split(',')[1]); fr.readAsDataURL(blob); });
    const key = 'tmp:' + rand() + rand();
    pending.set(key, { b64, url: URL.createObjectURL(blob) });
    return key;
  }
  function pickFiles(multiple, onFiles) {
    const inp = document.createElement('input');
    inp.type = 'file'; inp.accept = 'image/*'; inp.multiple = multiple;
    inp.addEventListener('change', () => inp.files.length && onFiles([...inp.files]));
    inp.click();
  }

  /* Ubah kunci sementara jadi path final dan kumpulkan unggahan. */
  function finalize(value, makePath, uploads) {
    if (typeof value === 'string' && value.startsWith('tmp:')) {
      const p = makePath();
      uploads.push({ path: p, data: pending.get(value).b64 });
      return p;
    }
    return value;
  }

  /* ---------------- Editor framework ---------------- */
  let current = null; // { index, item, collect }

  function openEditor(index) {
    const s = state.section, items = state.data[s];
    const item = index >= 0 ? structuredClone(items[index]) : {};
    $('#editorTitle').textContent = (index >= 0 ? 'Edit ' : 'Tambah ') + (s === 'skills' ? 'grup skill' : SECTION_INFO[s].title.toLowerCase());
    $('#editorError').textContent = '';
    const body = $('#editorBody');
    const collect = ({ experience: edExperience, certificates: edCertificate, projects: edProject, skills: edSkills })[s](body, item, index);
    current = { index, item, collect };
    $('#editor').showModal();
    body.scrollTop = 0;
    body.querySelector('input,textarea,select')?.focus();
  }

  function closeEditor() {
    if ($('#editor').open) $('#editor').close();
    for (const [, v] of pending) URL.revokeObjectURL(v.url);
    pending.clear(); current = null;
  }
  $$('#editor [data-close]').forEach(b => b.addEventListener('click', closeEditor));
  $('#editor').addEventListener('cancel', e => { e.preventDefault(); closeEditor(); });

  $('#editorForm').addEventListener('submit', async e => {
    e.preventDefault();
    if (!current) return;
    const s = state.section, items = state.data[s], btn = $('#saveBtn');
    let result;
    try { result = current.collect(); } catch (err) { $('#editorError').textContent = err.message; return; }
    const { item, uploads } = result;
    const next = items.slice();
    if (current.index >= 0) next[current.index] = item; else next.unshift(item);
    if (s === 'skills' && current.index < 0) { next.shift(); next.push(item); }

    // Batas "Beranda": maks. 3.
    if ((s === 'certificates' || s === 'projects') && next.filter(x => x.featured).length > 3) {
      $('#editorError').textContent = 'Sudah ada 3 yang tampil di Beranda. Lepas tanda "Beranda" di salah satu yang lain dulu.'; return;
    }
    sortSection(s, next);
    const size = uploads.reduce((n, u) => n + u.data.length, 0);
    if (size > MAX_BODY) { $('#editorError').textContent = `Foto baru terlalu besar sekaligus (${(size / 1e6).toFixed(1)} MB). Simpan sebagian foto dulu, lalu tambahkan sisanya.`; return; }

    btn.disabled = true; btn.textContent = 'Menyimpan…'; $('#editorError').textContent = '';
    try {
      await api('/api/save', { section: s, items: next, uploads, note: item.title || '' });
      // Simpan pratinjau foto baru sampai Vercel selesai deploy.
      for (const u of uploads) { const k = [...pending.entries()].find(([, v]) => v.b64 === u.data); if (k) { pending.set(u.path, k[1]); pending.delete(k[0]); } }
      state.data[s] = next;
      const keep = new Map([...pending].filter(([k]) => !k.startsWith('tmp:')));
      if ($('#editor').open) $('#editor').close();
      current = null; pending.clear(); keep.forEach((v, k) => pending.set(k, v));
      renderList();
      toast('Tersimpan ✓ Website akan diperbarui dalam ±1 menit.');
    } catch (err) {
      $('#editorError').textContent = err.message;
    } finally { btn.disabled = false; btn.textContent = 'Simpan & publikasikan'; }
  });

  function sortSection(s, arr) {
    if (s === 'experience') {
      // Yang masih berjalan paling atas, lalu tanggal selesai terbaru, lalu tanggal mulai terbaru.
      const endKey = p => p.present ? Infinity : monthKey(p.end || p.start);
      arr.sort((a, b) => {
        const pa = parsePeriod(a.period), pb = parsePeriod(b.period);
        return (endKey(pb) - endKey(pa)) || (monthKey(pb.start) - monthKey(pa.start));
      });
    }
    if (s === 'certificates') arr.sort((a, b) => monthKey(parseMonth(b.issued)) - monthKey(parseMonth(a.issued)));
  }

  /* ---------------- Delete ---------------- */
  function confirmBox(title, text) {
    return new Promise(res => {
      const d = $('#confirm');
      $('#confirmTitle').textContent = title; $('#confirmText').textContent = text;
      const done = v => { d.close(); d.querySelectorAll('button').forEach(b => b.onclick = null); res(v); };
      d.querySelector('[value=no]').onclick = () => done(false);
      d.querySelector('[value=yes]').onclick = () => done(true);
      d.oncancel = e => { e.preventDefault(); done(false); };
      d.showModal(); d.querySelector('[value=no]').focus();
    });
  }

  async function removeItem(i) {
    const s = state.section, x = state.data[s][i];
    const ok = await confirmBox(`Hapus "${x.title}"?`,
      s === 'skills' ? 'Grup ini beserta semua skill di dalamnya akan hilang dari website.'
        : 'Data ini dan semua fotonya akan dihapus dari website. Kalau salah hapus, masih bisa dipulihkan dari riwayat GitHub.');
    if (!ok) return;
    const next = state.data[s].filter((_, k) => k !== i);
    try {
      const r = await api('/api/save', { section: s, items: next, uploads: [], note: 'remove ' + (x.title || '') });
      state.data[s] = next; renderList();
      toast(`Terhapus ✓ ${r.removed ? r.removed + ' foto ikut dihapus. ' : ''}Website diperbarui dalam ±1 menit.`);
    } catch (err) { toast(err.message, true); }
  }

  /* ---------------- Photo grid (multi) ---------------- */
  function photoGrid(host, photos, { captions = true, cover = null, max = 30, label = 'foto' } = {}) {
    // photos: [{ src, caption }] ; cover: { value } (shared object) or null
    const render = () => {
      host.innerHTML = `<div class="photos">${photos.map((p, i) => `
        <div class="photo ${cover && cover.value === p.src ? 'is-cover' : ''}">
          ${p.src.startsWith('tmp:') ? '<span class="photo-new">Baru</span>' : ''}
          <img src="${esc(imgSrc(p.src))}" data-path="${p.src.startsWith('tmp:') ? '' : esc(p.src)}" alt="">
          ${captions ? `<input type="text" data-cap="${i}" value="${esc(p.caption || '')}" placeholder="Keterangan (opsional)" aria-label="Keterangan ${label} ${i + 1}" maxlength="200">` : ''}
          <div class="photo-tools">
            ${cover ? `<label><input type="radio" name="cover" data-cover="${i}" ${cover.value === p.src ? 'checked' : ''}> Sampul</label>` : '<span></span>'}
            <button type="button" data-rm="${i}">Hapus</button>
          </div>
        </div>`).join('')}
        ${photos.length < max ? `<button type="button" class="drop" data-addphoto>+ Tambah ${label}<br><small class="muted">otomatis dikecilkan &amp; diubah ke WebP</small></button>` : ''}
      </div>`;
      $$('[data-cap]', host).forEach(inp => inp.addEventListener('input', () => { photos[+inp.dataset.cap].caption = inp.value; }));
      $$('[data-cover]', host).forEach(r => r.addEventListener('change', () => { cover.value = photos[+r.dataset.cover].src; render(); }));
      $$('[data-rm]', host).forEach(b => b.addEventListener('click', () => {
        const [p] = photos.splice(+b.dataset.rm, 1);
        if (cover && cover.value === p.src) cover.value = photos[0]?.src || null;
        render();
      }));
      host.querySelector('[data-addphoto]')?.addEventListener('click', () => pickFiles(true, async files => {
        for (const f of files.slice(0, max - photos.length)) {
          try { const key = await toWebp(f, 1800); photos.push({ src: key, caption: '' }); if (cover && !cover.value) cover.value = key; }
          catch (err) { toast(err.message, true); }
        }
        render();
      }));
    };
    render();
  }

  /* ---------------- Single image slot ---------------- */
  function slot(host, holder, key, { label, max = 1800, optional = true }) {
    const render = () => {
      const v = holder[key];
      host.innerHTML = `<div class="slot">
        ${v ? `<img src="${esc(imgSrc(v))}" data-path="${v.startsWith('tmp:') ? '' : esc(v)}" alt="">` : '<span class="slot-empty">Belum ada</span>'}
        <div><div class="field-label">${esc(label)}</div>
          <div class="slot-actions">
            <button type="button" class="btn btn-ghost btn-sm" data-pick>${v ? 'Ganti gambar' : 'Pilih gambar'}</button>
            ${v && optional ? '<button type="button" class="btn btn-ghost btn-sm" data-clear>Hapus</button>' : ''}
          </div></div></div>`;
      host.querySelector('[data-pick]').addEventListener('click', () => pickFiles(false, async ([f]) => {
        try { holder[key] = await toWebp(f, max); render(); } catch (err) { toast(err.message, true); }
      }));
      host.querySelector('[data-clear]')?.addEventListener('click', () => { holder[key] = null; render(); });
    };
    render();
  }

  /* ---------------- Experience editor ---------------- */
  function edExperience(body, x, index) {
    const p = parsePeriod(x.period);
    const photos = (x.photos || []).map(ph => ({ src: ph.src, caption: ph.caption || '' }));
    const cover = { value: x.cover || photos[0]?.src || null };
    const types = [...new Set(state.data.experience.map(e => e.type).filter(Boolean).concat(['Volunteer', 'Organization', 'Committee', 'Internship', 'Work', 'Freelance']))];
    body.innerHTML = `
      <label class="field"><span class="req">Judul</span><input name="title" value="${esc(x.title)}" maxlength="120" placeholder="contoh: Volunteer LKMM Pra-TD 2025"></label>
      <div class="row">
        <label class="field"><span class="req">Peran / jabatan</span><input name="role" value="${esc(x.role)}" maxlength="80"></label>
        <label class="field"><span class="req">Organisasi</span><input name="org" value="${esc(x.org)}" maxlength="120"></label>
      </div>
      <div class="row">
        <label class="field"><span>Lokasi</span><input name="location" value="${esc(x.location)}" maxlength="120"></label>
        <label class="field"><span>Jenis</span><input name="type" list="typeList" value="${esc(x.type)}" maxlength="40"><datalist id="typeList">${types.map(t => `<option value="${esc(t)}">`).join('')}</datalist></label>
      </div>
      <fieldset><legend>Periode</legend>
        <div class="field"><span class="field-label req">Mulai</span>${monthYearInputs('start', p.start, true)}</div>
        <label class="check"><input type="checkbox" name="present" ${p.present ? 'checked' : ''}> Masih berjalan sampai sekarang</label>
        <div class="field" data-endwrap><span class="field-label">Selesai <small>(kosongkan bila hanya satu bulan)</small></span>${monthYearInputs('end', p.present || !x.period || (p.end && p.start && monthKey(p.end) === monthKey(p.start)) ? null : p.end, false)}</div>
      </fieldset>
      <label class="field"><span class="req">Ringkasan</span><textarea name="summary" maxlength="400" placeholder="1–2 kalimat untuk kartu di halaman utama">${esc(x.summary)}</textarea></label>
      <label class="field"><span>Cerita lengkap</span><textarea name="story" style="min-height:150px" placeholder="Pisahkan paragraf dengan satu baris kosong">${esc((x.story || []).join('\n\n'))}</textarea></label>
      <label class="field"><span>Poin penting</span><textarea name="highlights" placeholder="Satu poin per baris">${esc((x.highlights || []).join('\n'))}</textarea></label>
      <div class="field"><span class="field-label req">Foto</span><small>Pilih satu sebagai sampul. Foto lain tampil di galeri halaman detail.</small><div data-photos></div></div>`;
    const f = $('#editorForm');
    const syncEnd = () => { body.querySelector('[data-endwrap]').hidden = f.present.checked; };
    f.present.addEventListener('change', syncEnd); syncEnd();
    photoGrid(body.querySelector('[data-photos]'), photos, { cover, label: 'foto' });

    return () => {
      const v = n => f[n].value.trim();
      for (const [n, label] of [['title', 'Judul'], ['role', 'Peran'], ['org', 'Organisasi'], ['summary', 'Ringkasan']]) if (!v(n)) throw new Error(`${label} wajib diisi.`);
      const start = readMonth(f, 'start'); if (!start) throw new Error('Isi bulan dan tahun mulai.');
      const end = f.present.checked ? null : readMonth(f, 'end');
      if (end && monthKey(end) < monthKey(start)) throw new Error('Tanggal selesai tidak boleh sebelum tanggal mulai.');
      if (!photos.length) throw new Error('Tambahkan minimal satu foto.');
      const period = f.present.checked ? `${fmtMonth(start)} — Present` : end && monthKey(end) !== monthKey(start) ? `${fmtMonth(start)} — ${fmtMonth(end)}` : fmtMonth(start);
      const id = x.id || uniqueId(v('title'), state.data.experience, index);
      const uploads = [];
      const map = new Map();
      const finalPhotos = photos.map(ph => { const src = finalize(ph.src, () => `assets/journey/${id}/foto-${rand()}.webp`, uploads); map.set(ph.src, src); return { src, caption: ph.caption.trim() }; });
      const item = {
        ...x, id, title: v('title'), role: v('role'), org: v('org'), location: v('location'), period, type: v('type'),
        summary: v('summary'), story: paras(f.story.value), highlights: lines(f.highlights.value),
        cover: map.get(cover.value) || finalPhotos[0].src, photos: finalPhotos
      };
      return { item, uploads };
    };
  }

  /* ---------------- Certificate editor ---------------- */
  function edCertificate(body, x, index) {
    const holder = { image: x.image || null };
    const pages = (x.pages || []).map(src => ({ src }));
    const cats = [...new Set(state.data.certificates.map(c => c.category).filter(Boolean))];
    body.innerHTML = `
      <label class="field"><span class="req">Judul sertifikat</span><input name="title" value="${esc(x.title)}" maxlength="160"></label>
      <div class="row">
        <label class="field"><span class="req">Penerbit</span><input name="issuer" value="${esc(x.issuer)}" maxlength="120"></label>
        <label class="field"><span class="req">Kategori</span><input name="category" list="catList" value="${esc(x.category)}" maxlength="60"><datalist id="catList">${cats.map(c => `<option value="${esc(c)}">`).join('')}</datalist><small>Dipakai untuk filter di halaman sertifikat.</small></label>
      </div>
      <div class="row">
        <div class="field"><span class="field-label req">Tanggal terbit</span>${monthYearInputs('issued', parseMonth(x.issued), true)}</div>
        <div class="field"><span class="field-label">Berlaku sampai <small>(opsional)</small></span>${monthYearInputs('valid', parseMonth(x.validUntil), false)}</div>
      </div>
      <div class="row">
        <label class="field"><span>Credential ID</span><input name="credentialId" value="${esc(x.credentialId)}" maxlength="120"></label>
        <label class="field"><span>Link verifikasi</span><input name="url" type="url" value="${esc(x.url)}" placeholder="https://…" maxlength="400"></label>
      </div>
      <label class="check"><input type="checkbox" name="featured" ${x.featured ? 'checked' : ''}> Tampilkan di Beranda (maks. 3)</label>
      <label class="field"><span class="req">Deskripsi</span><textarea name="description" style="min-height:140px" placeholder="Pisahkan paragraf dengan satu baris kosong">${esc((x.description || []).join('\n\n'))}</textarea></label>
      <label class="field"><span>Skill yang dipelajari</span><input name="skills" value="${esc((x.skills || []).join(', '))}" placeholder="pisahkan dengan koma"></label>
      <div class="field" data-image></div>
      <div class="field"><span class="field-label">Halaman tambahan <small>(opsional, misalnya halaman kedua sertifikat)</small></span><div data-pages></div></div>`;
    const f = $('#editorForm');
    slot(body.querySelector('[data-image]'), holder, 'image', { label: 'Gambar sertifikat *', max: 2000, optional: false });
    photoGrid(body.querySelector('[data-pages]'), pages, { captions: false, label: 'halaman', max: 6 });

    return () => {
      const v = n => f[n].value.trim();
      for (const [n, label] of [['title', 'Judul'], ['issuer', 'Penerbit'], ['category', 'Kategori']]) if (!v(n)) throw new Error(`${label} wajib diisi.`);
      const issued = readMonth(f, 'issued'); if (!issued) throw new Error('Isi bulan dan tahun terbit.');
      const valid = readMonth(f, 'valid');
      if (!paras(f.description.value).length) throw new Error('Deskripsi wajib diisi.');
      if (!holder.image) throw new Error('Pilih gambar sertifikat.');
      if (v('url') && !/^https:\/\//.test(v('url'))) throw new Error('Link verifikasi harus diawali https://');
      const id = x.id || uniqueId(v('title'), state.data.certificates, index);
      const uploads = [];
      const image = finalize(holder.image, () => `assets/certificates/${id}-${rand()}.webp`, uploads);
      const pagePaths = pages.map(p => finalize(p.src, () => `assets/certificates/${id}-page-${rand()}.webp`, uploads));
      const item = {
        ...x, id, title: v('title'), issuer: v('issuer'), issued: fmtMonth(issued), category: v('category'),
        credentialId: v('credentialId'), url: v('url'), image, featured: f.featured.checked,
        description: paras(f.description.value), skills: list(f.skills.value)
      };
      if (valid) item.validUntil = fmtMonth(valid); else delete item.validUntil;
      if (pagePaths.length) item.pages = pagePaths; else delete item.pages;
      return { item, uploads };
    };
  }

  /* ---------------- Project editor ---------------- */
  function edProject(body, x, index) {
    const holder = { cover: x.cover || null, coverPhone: x.coverPhone || null, coverPhone2: x.coverPhone2 || null };
    const kinds = [...new Set(state.data.projects.map(p => p.kind).filter(Boolean).concat(['Web app', 'Mobile app', 'Web + Mobile', 'Data dashboard']))];
    body.innerHTML = `
      <div class="row">
        <label class="field"><span class="req">Nama project</span><input name="title" value="${esc(x.title)}" maxlength="80"></label>
        <label class="field"><span class="req">Jenis</span><input name="kind" list="kindList" value="${esc(x.kind)}" maxlength="40"><datalist id="kindList">${kinds.map(k => `<option value="${esc(k)}">`).join('')}</datalist></label>
      </div>
      <div class="row">
        <label class="field"><span>Konteks</span><input name="context" value="${esc(x.context)}" placeholder="contoh: Solo build, University project" maxlength="60"></label>
        <label class="field"><span>Peran</span><input name="role" value="${esc(x.role)}" placeholder="contoh: Fullstack developer" maxlength="60"></label>
      </div>
      <label class="check"><input type="checkbox" name="featured" ${x.featured ? 'checked' : ''}> Tampilkan di Beranda (maks. 3)</label>
      <label class="field"><span class="req">Ringkasan</span><textarea name="summary" maxlength="300" placeholder="1–2 kalimat untuk kartu">${esc(x.summary)}</textarea></label>
      <label class="field"><span>Deskripsi lengkap</span><textarea name="description" style="min-height:150px" placeholder="Pisahkan paragraf dengan satu baris kosong">${esc((x.description || []).join('\n\n'))}</textarea></label>
      <label class="field"><span>Fitur utama</span><textarea name="features" placeholder="Satu fitur per baris">${esc((x.features || []).join('\n'))}</textarea></label>
      <label class="field"><span>Teknologi</span><input name="stack" value="${esc((x.stack || []).join(', '))}" placeholder="pisahkan dengan koma, contoh: Laravel 13, MySQL"></label>
      <div class="row-3">
        <label class="field"><span>Bahasa utama</span><input name="language" value="${esc(x.language)}" maxlength="30"></label>
        <label class="field"><span>Warna bahasa</span><input name="langColor" type="color" value="${esc(/^#[0-9a-f]{6}$/i.test(x.langColor || '') ? x.langColor : '#FF8A3D')}"></label>
        <label class="field"><span>Nama repo GitHub</span><input name="repo" value="${esc(x.repo)}" placeholder="contoh: RujukKu" maxlength="100"></label>
      </div>
      <label class="field"><span>Link live demo</span><input name="liveUrl" type="url" value="${esc(x.liveUrl)}" placeholder="https://…vercel.app" maxlength="300"></label>
      <fieldset><legend>Tangkapan layar</legend>
        <div data-s="cover"></div><div data-s="coverPhone"></div><div data-s="coverPhone2"></div>
      </fieldset>
      ${x.video ? `<p class="note">Video demo (${esc(x.videoLength || '')}) terpasang dan tetap dipertahankan. Video dikelola lewat Claude.</p>` : ''}`;
    const f = $('#editorForm');
    slot(body.querySelector('[data-s=cover]'), holder, 'cover', { label: 'Layar web (landscape)' });
    slot(body.querySelector('[data-s=coverPhone]'), holder, 'coverPhone', { label: 'Layar HP 1 (portrait)', max: 1200 });
    slot(body.querySelector('[data-s=coverPhone2]'), holder, 'coverPhone2', { label: 'Layar HP 2 (portrait)', max: 1200 });

    return () => {
      const v = n => f[n].value.trim();
      for (const [n, label] of [['title', 'Nama project'], ['kind', 'Jenis'], ['summary', 'Ringkasan']]) if (!v(n)) throw new Error(`${label} wajib diisi.`);
      if (!holder.cover && !holder.coverPhone) throw new Error('Tambahkan minimal satu tangkapan layar (web atau HP).');
      if (v('liveUrl') && !/^https:\/\//.test(v('liveUrl'))) throw new Error('Link live demo harus diawali https://');
      if (v('repo') && !/^[A-Za-z0-9._-]+$/.test(v('repo'))) throw new Error('Nama repo hanya boleh huruf, angka, titik, - dan _.');
      const id = x.id || uniqueId(v('title'), state.data.projects, index);
      const uploads = [];
      const shot = k => holder[k] ? finalize(holder[k], () => `assets/projects/${id}-${k.toLowerCase()}-${rand()}.webp`, uploads) : null;
      const item = {
        ...x, id, title: v('title'), kind: v('kind'), context: v('context'), role: v('role'), featured: f.featured.checked,
        summary: v('summary'), description: paras(f.description.value), features: lines(f.features.value), stack: list(f.stack.value),
        language: v('language'), langColor: f.langColor.value.toUpperCase(), repo: v('repo'),
        tone: x.tone || ['t1', 't2', 't3'][state.data.projects.length % 3]
      };
      if (v('liveUrl')) item.liveUrl = v('liveUrl'); else delete item.liveUrl;
      for (const k of ['cover', 'coverPhone', 'coverPhone2']) { const p = shot(k); if (p) item[k] = p; else delete item[k]; }
      return { item, uploads };
    };
  }

  /* ---------------- Skills editor ---------------- */
  const LINE_ICONS = {
    Database: ['M3 5a9 3 0 1 0 18 0a9 3 0 1 0 -18 0', 'M3 5V19A9 3 0 0 0 21 19V5', 'M3 12A9 3 0 0 0 21 12'],
    API: ['M8 3H7a2 2 0 0 0-2 2v5a2 2 0 0 1-2 2 2 2 0 0 1 2 2v5c0 1.1.9 2 2 2h1', 'M16 21h1a2 2 0 0 0 2-2v-5c0-1.1.9-2 2-2a2 2 0 0 1-2-2V5a2 2 0 0 0-2-2h-1'],
    Keamanan: ['M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z', 'm9 12 2 2 4-4'],
    Grafik: ['M3 3v16a2 2 0 0 0 2 2h16', 'M18 17V9', 'M13 17V5', 'M8 17v-3'],
    Kode: ['m16 18 6-6-6-6', 'm8 6-6 6 6 6'],
    Terminal: ['m4 17 6-6-6-6', 'M12 19h8'],
    Cloud: ['M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z'],
    Web: ['M2 12a10 10 0 1 0 20 0a10 10 0 1 0 -20 0', 'M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20', 'M2 12h20'],
    HP: ['M7 2h10a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2z', 'M12 18h.01'],
    Server: ['M4 2h16a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2z', 'M4 14h16a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2z', 'M6 6h.01', 'M6 18h.01'],
    Desain: ['M12 22a10 10 0 1 1 10-10c0 2.8-2.2 4-4 4h-1.5a1.5 1.5 0 0 0-1 2.6 1.5 1.5 0 0 1-1 2.4Z', 'M7.5 10.5h.01', 'M12 7.5h.01', 'M16.5 10.5h.01'],
    Lapisan: ['m12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83Z', 'm22 17.65-9.17 4.16a2 2 0 0 1-1.66 0L2 17.65', 'm22 12.65-9.17 4.16a2 2 0 0 1-1.66 0L2 12.65']
  };
  const svgIcon = (ic, color) => `<svg viewBox="0 0 24 24" aria-hidden="true" style="color:${/^#[0-9A-Fa-f]{6}$/.test(color || '') ? color : '#FFFFFF'}" ${ic?.stroke ? 'fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"' : 'fill="currentColor"'}>${(ic?.paths || []).map(d => `<path d="${esc(d)}"/>`).join('')}</svg>`;

  async function simpleIcon(slugName) {
    const s = String(slugName).toLowerCase().replace(/[^a-z0-9]/g, '');
    if (!s) throw new Error('Isi nama ikon, contoh: docker');
    const r = await fetch(`https://cdn.jsdelivr.net/npm/simple-icons@16/icons/${s}.svg`);
    if (!r.ok) throw new Error(`Logo "${s}" tidak ditemukan di Simple Icons. Cek ejaannya di simpleicons.org.`);
    const doc = new DOMParser().parseFromString(await r.text(), 'image/svg+xml');
    const paths = [...doc.querySelectorAll('path')].map(p => p.getAttribute('d')).filter(Boolean);
    if (!paths.length) throw new Error('Logo tidak bisa dibaca.');
    return { stroke: false, paths };
  }

  function edSkills(body, g) {
    const chips = (g.chips || []).map(c => structuredClone(c));
    body.innerHTML = `
      <label class="field"><span class="req">Judul grup</span><input name="title" value="${esc(g.title)}" maxlength="40" placeholder="contoh: Languages"></label>
      <label class="field"><span>Deskripsi singkat</span><input name="description" value="${esc(g.description)}" maxlength="120"></label>
      <div class="field"><span class="field-label req">Skill</span><small>Klik ikon untuk menggantinya: logo resmi dari Simple Icons, atau ikon garis.</small>
        <div class="chips-edit" data-chips></div>
        <button type="button" class="btn btn-ghost btn-sm" data-addchip style="align-self:flex-start">+ Tambah skill</button>
      </div>`;
    const host = body.querySelector('[data-chips]');
    let openIcon = -1;
    const render = () => {
      host.innerHTML = chips.map((c, i) => `
        <div class="chip-row">
          <button type="button" class="icon-btn" data-icon="${i}" aria-label="Ganti ikon ${esc(c.label || '')}" aria-expanded="${openIcon === i}">${svgIcon(c.icon, c.color)}</button>
          <input data-label="${i}" value="${esc(c.label)}" placeholder="Nama skill" aria-label="Nama skill ${i + 1}" maxlength="40">
          <input type="color" data-color="${i}" value="${esc(/^#[0-9A-Fa-f]{6}$/.test(c.color || '') ? c.color : '#FFFFFF')}" aria-label="Warna ikon ${i + 1}">
          <button type="button" class="btn btn-ghost btn-sm" data-rmchip="${i}">Hapus</button>
          ${openIcon === i ? `<div class="icon-panel">
            <div class="field"><span class="field-label">Logo resmi (Simple Icons)</span>
              <div class="inline"><input data-slug placeholder="contoh: docker, react, postgresql" aria-label="Nama logo"><button type="button" class="btn btn-ghost btn-sm" data-fetch>Ambil logo</button></div>
              <small>Cari nama logonya di simpleicons.org.</small></div>
            <div class="field"><span class="field-label">Atau ikon garis</span>
              <div class="icon-pick">${Object.entries(LINE_ICONS).map(([n, paths]) => `<button type="button" data-line="${esc(n)}" title="${esc(n)}" aria-label="${esc(n)}" aria-pressed="${JSON.stringify(c.icon?.paths) === JSON.stringify(paths)}">${svgIcon({ stroke: true, paths }, c.color)}</button>`).join('')}</div></div>
          </div>` : ''}
        </div>`).join('') || '<p class="muted">Belum ada skill.</p>';
      $$('[data-label]', host).forEach(inp => inp.addEventListener('input', () => { chips[+inp.dataset.label].label = inp.value; }));
      $$('[data-color]', host).forEach(inp => inp.addEventListener('input', () => { chips[+inp.dataset.color].color = inp.value.toUpperCase(); const b = host.querySelector(`[data-icon="${inp.dataset.color}"] svg`); if (b) b.style.color = inp.value; }));
      $$('[data-rmchip]', host).forEach(b => b.addEventListener('click', () => { chips.splice(+b.dataset.rmchip, 1); openIcon = -1; render(); }));
      $$('[data-icon]', host).forEach(b => b.addEventListener('click', () => { openIcon = openIcon === +b.dataset.icon ? -1 : +b.dataset.icon; render(); }));
      const panel = host.querySelector('.icon-panel');
      if (panel) {
        const fetchLogo = async () => {
          const btn = panel.querySelector('[data-fetch]'); btn.disabled = true; btn.textContent = 'Mengambil…';
          try { chips[openIcon].icon = await simpleIcon(panel.querySelector('[data-slug]').value); openIcon = -1; render(); }
          catch (err) { toast(err.message, true); btn.disabled = false; btn.textContent = 'Ambil logo'; }
        };
        panel.querySelector('[data-fetch]').addEventListener('click', fetchLogo);
        panel.querySelector('[data-slug]').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); fetchLogo(); } });
        $$('[data-line]', panel).forEach(b => b.addEventListener('click', () => { chips[openIcon].icon = { stroke: true, paths: LINE_ICONS[b.dataset.line] }; openIcon = -1; render(); }));
        panel.querySelector('[data-slug]').focus();
      }
    };
    body.querySelector('[data-addchip]').addEventListener('click', () => {
      chips.push({ label: '', color: '#FFFFFF', icon: { stroke: true, paths: LINE_ICONS.Kode } });
      openIcon = chips.length - 1; render();
      host.querySelector(`[data-label="${chips.length - 1}"]`)?.focus();
    });
    render();
    const f = $('#editorForm');
    return () => {
      const title = f.title.value.trim();
      if (!title) throw new Error('Judul grup wajib diisi.');
      const clean = chips.map(c => ({ label: String(c.label || '').trim(), color: c.color || '#FFFFFF', icon: c.icon }));
      if (!clean.length) throw new Error('Tambahkan minimal satu skill.');
      if (clean.some(c => !c.label)) throw new Error('Setiap skill harus punya nama.');
      return { item: { title, description: f.description.value.trim(), chips: clean }, uploads: [] };
    };
  }

  /* ---------------- Boot ---------------- */
  fetch('/api/session', { credentials: 'same-origin', headers: { 'X-Admin': '1' } })
    .then(r => r.ok ? r.json() : Promise.reject())
    .then(r => startApp(r.user))
    .catch(() => showLogin());
})();
