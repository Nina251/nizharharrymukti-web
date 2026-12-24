/* Certificates, built from js/certificates-data.js:
   - home page (#certFeatured): the 3 featured certificates + a link to the full page
   - certificates.html (#certPage): every certificate with its description, a category filter and an image viewer
   Cards tilt toward the cursor with a moving glare (mouse only, off for reduced motion). */
(() => {
  const data = window.CERTIFICATES || [];
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const icon = n => `<svg class="ic" aria-hidden="true"><use href="#i-${n}"/></svg>`;
  const fine = matchMedia('(pointer:fine)').matches;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const paras = d => (Array.isArray(d) ? d : [d]).filter(Boolean);

  /* The certificate itself: the real image when there is one, otherwise a generated certificate design */
  const face = (c, key) => {
    const inner = c.image
      ? `<img class="cert-bg" src="${esc(c.image)}" alt="" aria-hidden="true" loading="lazy"><img class="cert-img" src="${esc(c.image)}" alt="Certificate: ${esc(c.title)}, issued by ${esc(c.issuer)}" loading="lazy">`
      : `<div class="cf" aria-hidden="true">
          <span class="cf-frame"></span>
          <span class="cf-kicker">Certificate of achievement</span>
          <span class="cf-title">${esc(c.title)}</span>
          <span class="cf-to">Awarded to <b>Nizhar Harry Mukti</b></span>
          <span class="cf-foot"><span>${esc(c.issuer)}</span><span>${esc(c.issued)}</span></span>
          <span class="cf-seal">
            <svg class="cf-ring" viewBox="0 0 100 100"><defs><path id="ring-${key}" d="M50 50m-38 0a38 38 0 1 1 76 0a38 38 0 1 1-76 0"/></defs>
              <text><textPath href="#ring-${key}" textLength="232" lengthAdjust="spacingAndGlyphs">VERIFIED ✦ ACHIEVEMENT ✦ VERIFIED ✦ ACHIEVEMENT ✦</textPath></text></svg>
            <span class="cf-core">${icon('award')}</span>
          </span>
        </div>`;
    return `<div class="cert-tilt"><div class="cert-face${c.image ? ' has-img' : ''}">${inner}<span class="cert-glare" aria-hidden="true"></span></div></div>`;
  };

  /* Tilt: the card leans toward the pointer and a glare follows it */
  const tilt = (hoverEl) => {
    const el = hoverEl.querySelector('.cert-tilt');
    if (!el || !fine || reduce) return;
    hoverEl.addEventListener('pointermove', e => {
      const r = el.getBoundingClientRect();
      const x = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
      const y = Math.min(1, Math.max(0, (e.clientY - r.top) / r.height));
      el.style.setProperty('--rx', ((0.5 - y) * 12).toFixed(2) + 'deg');
      el.style.setProperty('--ry', ((x - 0.5) * 16).toFixed(2) + 'deg');
      el.style.setProperty('--mx', (x * 100).toFixed(1) + '%');
      el.style.setProperty('--my', (y * 100).toFixed(1) + '%');
      el.classList.add('is-tilting');
    });
    hoverEl.addEventListener('pointerleave', () => {
      el.classList.remove('is-tilting');
      el.style.setProperty('--rx', '0deg'); el.style.setProperty('--ry', '0deg');
    });
  };

  /* ---------- Home page: 3 featured certificates ---------- */
  const featured = document.getElementById('certFeatured');
  if (featured) {
    const pick = data.filter(c => c.featured).slice(0, 3);
    data.forEach(c => { if (pick.length < 3 && !pick.includes(c)) pick.push(c); });
    const all = document.getElementById('certAllLink');
    if (all && data.length) all.innerHTML = `View all ${data.length} certificates ${icon('arrow-up-right')}`;
    featured.classList.add('stagger');
    featured.innerHTML = pick.length ? pick.map((c, i) => `
      <a class="cert-card reveal" style="--i:${i}" href="certificates.html#${encodeURIComponent(c.id)}">
        ${face(c, 'home-' + i)}
        <div class="cert-meta">
          <span class="cert-cat">${icon('badge-check')}${esc(c.category)}</span>
          <h3>${esc(c.title)}</h3>
          <span class="org">${esc(c.issuer)} · ${esc(c.issued)}</span>
        </div>
      </a>`).join('') : '<p class="cert-empty">Certificates are on their way.</p>';
    featured.querySelectorAll('.cert-card').forEach(tilt);
  }

  /* ---------- certificates.html: the full collection ---------- */
  const page = document.getElementById('certPage');
  if (!page) return;
  const back = `<a class="xp-back" href="index.html#certificates">${icon('arrow-left')}Back to home</a>`;
  if (!data.length) {
    page.innerHTML = `${back}<header class="cl-head"><span class="overline">Certificates</span><h1>Certificates are on their way.</h1></header>`;
    return;
  }
  const cats = [...new Set(data.map(c => c.category).filter(Boolean))];
  const issuers = new Set(data.map(c => c.issuer)).size;
  const years = data.map(c => Number((String(c.issued).match(/\d{4}/) || [])[0])).filter(Boolean);
  const span = years.length ? (Math.min(...years) === Math.max(...years) ? `${Math.max(...years)}` : `${Math.min(...years)} — ${Math.max(...years)}`) : '';
  const pad = n => String(n).padStart(2, '0');

  page.innerHTML = `${back}
    <header class="cl-head">
      <span class="overline">Certificates</span>
      <h1>Every badge, every lesson.</h1>
      <p class="cl-lead">The courses, programs and competitions I have completed, and what each one taught me.</p>
      <div class="xp-facts">
        <span class="xp-fact">${icon('award')}${data.length} certificate${data.length > 1 ? 's' : ''}</span>
        <span class="xp-fact">${icon('briefcase')}${issuers} issuer${issuers > 1 ? 's' : ''}</span>
        ${span ? `<span class="xp-fact">${icon('calendar')}${span}</span>` : ''}
      </div>
    </header>
    ${cats.length > 1 ? `<div class="cl-filter" role="group" aria-label="Filter certificates by category">
      <button type="button" data-cat="" aria-pressed="true">All <span>${data.length}</span></button>
      ${cats.map(k => `<button type="button" data-cat="${esc(k)}" aria-pressed="false">${esc(k)} <span>${data.filter(c => c.category === k).length}</span></button>`).join('')}
    </div>` : ''}
    <p class="sr-only" id="clStatus" aria-live="polite"></p>
    <ol class="cl-list">
      ${data.map((c, i) => `
      <li class="cl-item reveal" id="${esc(c.id)}" data-cat="${esc(c.category)}">
        <div class="cl-visual">
          ${c.image ? `<button class="cl-zoom" type="button" data-zoom="${i}" aria-label="View the ${esc(c.title)} certificate full size">${face(c, 'p' + i)}</button>` : face(c, 'p' + i)}
        </div>
        <div class="cl-body">
          <span class="cl-no">${pad(i + 1)} / ${pad(data.length)}${c.category ? ' · ' + esc(c.category) : ''}</span>
          <h2>${esc(c.title)}</h2>
          <span class="cl-org">${esc(c.issuer)}</span>
          <div class="cl-facts">
            ${c.issued ? `<span class="xp-fact">${icon('calendar')}Issued ${esc(c.issued)}</span>` : ''}
            ${c.validUntil ? `<span class="xp-fact">${icon('calendar')}Valid until ${esc(c.validUntil)}</span>` : ''}
            ${c.credentialId ? `<span class="xp-fact">${icon('badge-check')}ID ${esc(c.credentialId)}</span>` : ''}
          </div>
          ${paras(c.description).map(p => `<p>${esc(p)}</p>`).join('')}
          ${(c.skills || []).length ? `<div class="tags">${c.skills.map(s => `<span class="tag">${esc(s)}</span>`).join('')}</div>` : ''}
          ${c.image || c.url ? `<div class="cl-actions">
            ${c.image ? `<button class="btn btn-ghost" type="button" data-zoom="${i}">${icon('award')}View certificate${(c.pages || []).length ? ` (${c.pages.length + 1} pages)` : ''}</button>` : ''}
            ${c.url ? `<a class="btn btn-ghost" href="${esc(c.url)}" target="_blank" rel="noopener">Verify credential ${icon('external-link')}</a>` : ''}
          </div>` : ''}
        </div>
      </li>`).join('')}
    </ol>`;

  page.querySelectorAll('.cl-visual').forEach(tilt);

  /* Category filter: cards fade out / in instead of jumping */
  const items = [...page.querySelectorAll('.cl-item')];
  const status = document.getElementById('clStatus');
  page.querySelectorAll('.cl-filter button').forEach(b => b.addEventListener('click', () => {
    page.querySelectorAll('.cl-filter button').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    const cat = b.dataset.cat;
    let shown = 0;
    items.forEach(el => {
      const show = !cat || el.dataset.cat === cat;
      if (show) shown++;
      clearTimeout(el._t);
      if (reduce) { el.hidden = !show; return; }
      if (show) {
        if (el.hidden) { el.classList.add('is-out'); el.hidden = false; void el.offsetWidth; }
        el.classList.add('in'); el.classList.remove('is-out');
      } else {
        el.classList.add('is-out');
        el._t = setTimeout(() => { el.hidden = true; }, 280);
      }
    });
    status.textContent = `Showing ${shown} certificate${shown === 1 ? '' : 's'}${cat ? ' in ' + cat : ''}.`;
  }));

  /* Opened from a home card (certificates.html#id): bring that certificate into view and highlight it */
  const target = location.hash && document.getElementById(decodeURIComponent(location.hash.slice(1)));
  if (target) {
    target.classList.add('in');
    requestAnimationFrame(() => {
      target.scrollIntoView({ block: 'start', behavior: reduce ? 'auto' : 'smooth' });
      target.classList.add('is-target');
      setTimeout(() => target.classList.remove('is-target'), 3400);
    });
  }

  /* Image viewer: shows one certificate; certificates with extra pages can be swiped / arrowed through */
  if (!data.some(c => c.image)) return;
  const lb = document.createElement('div');
  lb.className = 'lb'; lb.setAttribute('role', 'dialog'); lb.setAttribute('aria-modal', 'true'); lb.setAttribute('aria-label', 'Certificate viewer');
  lb.innerHTML = `<div class="lb-top"><span class="lb-count"></span><button class="lb-btn lb-close" type="button" aria-label="Close">${icon('x')}</button></div>
    <div class="lb-stage"><button class="lb-btn lb-prev" type="button" aria-label="Previous page">${icon('chevron-left')}</button>
      <img alt=""><button class="lb-btn lb-next" type="button" aria-label="Next page">${icon('chevron-right')}</button></div>
    <p class="lb-cap" aria-live="polite"></p>`;
  document.body.appendChild(lb);
  const img = lb.querySelector('img'), cap = lb.querySelector('.lb-cap'), cnt = lb.querySelector('.lb-count');
  let cur = 0, pages = [], cert = null, opener = null, single = true;
  const show = n => {
    cur = (n + pages.length) % pages.length;
    img.src = pages[cur]; img.alt = `Certificate: ${cert.title}${single ? '' : `, page ${cur + 1}`}`;
    cap.textContent = `${cert.title} · ${cert.issuer}`;
    cnt.textContent = single ? '' : `Page ${cur + 1} / ${pages.length}`;
  };
  const open = i => {
    opener = document.activeElement; cert = data[i];
    pages = [cert.image, ...(cert.pages || [])]; single = pages.length < 2;
    lb.querySelectorAll('.lb-prev,.lb-next').forEach(b => { b.hidden = single; });
    show(0); lb.classList.add('open'); document.body.style.overflow = 'hidden'; lb.querySelector('.lb-close').focus(); };
  const close = () => { lb.classList.remove('open'); document.body.style.overflow = ''; opener && opener.focus(); };
  page.querySelectorAll('[data-zoom]').forEach(b => b.addEventListener('click', () => open(Number(b.dataset.zoom))));
  lb.querySelector('.lb-close').addEventListener('click', close);
  lb.querySelector('.lb-prev').addEventListener('click', () => show(cur - 1));
  lb.querySelector('.lb-next').addEventListener('click', () => show(cur + 1));
  lb.addEventListener('click', e => { if (e.target === lb || e.target.classList.contains('lb-stage')) close(); });
  let sx = null;
  lb.addEventListener('touchstart', e => { sx = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', e => { if (sx == null || single) return; const dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 50) show(cur + (dx < 0 ? 1 : -1)); sx = null; });
  addEventListener('keydown', e => {
    if (!lb.classList.contains('open')) return;
    if (e.key === 'Escape') close();
    else if (e.key === 'ArrowLeft' && !single) show(cur - 1);
    else if (e.key === 'ArrowRight' && !single) show(cur + 1);
    else if (e.key === 'Tab') {
      const f = [...lb.querySelectorAll('button')].filter(b => !b.hidden), a = f[0], z = f[f.length - 1];
      if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); }
      else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
    }
  });
})();
