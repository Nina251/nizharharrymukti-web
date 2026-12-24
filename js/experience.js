/* Experience detail page: reads ?id= from the address and shows that entry of js/journey-data.js,
   with its story, highlights, a photo gallery and a lightbox. */
(() => {
  const root = document.getElementById('xp');
  const data = window.JOURNEY || [];
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const id = new URLSearchParams(location.search).get('id');
  const i = data.findIndex(x => x.id === id);
  const x = data[i];
  const back = `<a class="xp-back" href="index.html#experience"><svg class="ic"><use href="#i-arrow-left"/></svg>Back to my journey</a>`;

  if (!x) {
    root.innerHTML = `<div class="xp-missing">${back}<h1 class="xp-head" style="margin:28px auto 0">This mission could not be found.</h1>
      <p>The link may be outdated. Pick an experience from the journey list instead.</p></div>`;
    return;
  }
  document.title = `${x.title || x.role} — Nizhar Harry Mukti`;
  const photos = x.photos || [];
  const icon = n => `<svg class="ic"><use href="#i-${n}"/></svg>`;
  const prev = data[i - 1], next = data[i + 1];
  const pagerLink = (y, cls, label) => y ? `<a class="${cls}" href="experience.html?id=${encodeURIComponent(y.id)}">
      ${cls === 'prev' ? `<img src="${esc(y.cover)}" alt="">` : ''}<div><small>${label}</small><b>${esc(y.title || y.role)}</b></div>${cls === 'next' ? `<img src="${esc(y.cover)}" alt="">` : ''}</a>` : '';

  root.innerHTML = `
    ${back}
    <header class="xp-head reveal">
      <span class="overline">Experience ${String(i + 1).padStart(2, '0')} / ${String(data.length).padStart(2, '0')}</span>
      <h1>${esc(x.title || x.role)}</h1>
      <span class="xp-org">${x.title && x.role ? esc(x.role) + ' · ' : ''}${esc(x.org)}</span>
      <div class="xp-facts">
        <span class="xp-fact">${icon('calendar')}${esc(x.period)}</span>
        ${x.location ? `<span class="xp-fact">${icon('map-pin')}${esc(x.location)}</span>` : ''}
        ${x.type ? `<span class="xp-fact">${icon('briefcase')}${esc(x.type)}</span>` : ''}
        ${photos.length ? `<span class="xp-fact">${icon('camera')}${photos.length} photo${photos.length > 1 ? 's' : ''}</span>` : ''}
      </div>
    </header>
    <div class="xp-cover reveal"><img src="${esc(x.cover)}" alt="Cover photo: ${esc(x.title || x.role)}"></div>
    <div class="xp-body">
      <div class="xp-story reveal">${(x.story || [x.summary]).map(p => `<p>${esc(p)}</p>`).join('')}</div>
      ${(x.highlights || []).length ? `<aside class="xp-highlights card reveal"><h2>Mission log</h2><ul>${x.highlights.map(h => `<li>${esc(h)}</li>`).join('')}</ul></aside>` : ''}
    </div>
    ${photos.length ? `
    <div class="xp-gallery-head reveal">
      <div><span class="overline">Gallery</span><h2>Moments from the mission.</h2></div>
    </div>
    <div class="xp-gallery">
      ${photos.map((p, n) => `<button class="xp-shot reveal" type="button" data-n="${n}" aria-label="Open photo ${n + 1} of ${photos.length}${p.caption ? ': ' + esc(p.caption) : ''}">
        <span class="frame"><img src="${esc(p.src)}" alt="${esc(p.caption || `Photo ${n + 1} from ${x.title || x.role}`)}" loading="lazy"></span>
        ${p.caption ? `<small>${esc(p.caption)}</small>` : ''}</button>`).join('')}
    </div>` : ''}
    ${prev || next ? `<nav class="xp-pager" aria-label="Other experiences">${pagerLink(prev, 'prev', 'Previous')}${pagerLink(next, 'next', 'Next')}</nav>` : ''}`;

  /* ---------- Lightbox ---------- */
  if (!photos.length) return;
  const lb = document.createElement('div');
  lb.className = 'lb'; lb.setAttribute('role', 'dialog'); lb.setAttribute('aria-modal', 'true'); lb.setAttribute('aria-label', 'Photo viewer');
  lb.innerHTML = `<div class="lb-top"><span class="lb-count"></span><button class="lb-btn lb-close" type="button" aria-label="Close">${icon('x')}</button></div>
    <div class="lb-stage"><button class="lb-btn lb-prev" type="button" aria-label="Previous photo">${icon('chevron-left')}</button>
      <img alt=""><button class="lb-btn lb-next" type="button" aria-label="Next photo">${icon('chevron-right')}</button></div>
    <p class="lb-cap" aria-live="polite"></p>`;
  document.body.appendChild(lb);
  const img = lb.querySelector('img'), cap = lb.querySelector('.lb-cap'), cnt = lb.querySelector('.lb-count');
  let cur = 0, opener = null;
  const show = n => {
    cur = (n + photos.length) % photos.length;
    const p = photos[cur];
    img.src = p.src; img.alt = p.caption || `Photo ${cur + 1}`;
    cap.textContent = p.caption || ''; cnt.textContent = `${cur + 1} / ${photos.length}`;
  };
  const open = n => { opener = document.activeElement; show(n); lb.classList.add('open'); document.body.style.overflow = 'hidden'; lb.querySelector('.lb-close').focus(); };
  const close = () => { lb.classList.remove('open'); document.body.style.overflow = ''; opener && opener.focus(); };
  root.querySelectorAll('.xp-shot').forEach(b => b.addEventListener('click', () => open(+b.dataset.n)));
  lb.querySelector('.lb-close').addEventListener('click', close);
  lb.querySelector('.lb-prev').addEventListener('click', () => show(cur - 1));
  lb.querySelector('.lb-next').addEventListener('click', () => show(cur + 1));
  lb.addEventListener('click', e => { if (e.target === lb || e.target.classList.contains('lb-stage')) close(); });
  addEventListener('keydown', e => {
    if (!lb.classList.contains('open')) return;
    if (e.key === 'Escape') close();
    else if (e.key === 'ArrowLeft') show(cur - 1);
    else if (e.key === 'ArrowRight') show(cur + 1);
    else if (e.key === 'Tab') { // keep focus inside the viewer
      const f = [...lb.querySelectorAll('button')], a = f[0], z = f[f.length - 1];
      if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); }
      else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
    }
  });
  let sx = null; // swipe on touch screens
  lb.addEventListener('touchstart', e => { sx = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', e => { if (sx == null) return; const dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 50) show(cur + (dx < 0 ? 1 : -1)); sx = null; });
})();
