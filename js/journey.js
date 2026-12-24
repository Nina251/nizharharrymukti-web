/* Renders the "My journey so far" cards on the home page from js/journey-data.js */
(() => {
  const list = document.getElementById('journeyList');
  if (!list || !window.JOURNEY) return;
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  list.innerHTML = window.JOURNEY.map((x, i) => {
    const back = (x.photos || []).filter(p => p.src !== x.cover).slice(0, 2);
    const layer = (p, n) => `<span class="jr-layer l${n}" aria-hidden="true">${p ? `<img src="${esc(p.src)}" alt="" loading="lazy">` : ''}</span>`;
    const count = (x.photos || []).length;
    return `
    <li class="jr-item reveal">
      <div class="tl-rail" aria-hidden="true"><span class="tl-dot"></span><span class="tl-line"></span></div>
      <a class="jr-card" href="experience.html?id=${encodeURIComponent(x.id)}">
        <div class="jr-cover">
          ${layer(back[1], 3)}${layer(back[0], 2)}
          <span class="jr-layer l1"><img src="${esc(x.cover)}" alt="" loading="lazy"></span>
          <span class="jr-date">${esc(x.period)}</span>
          ${count ? `<span class="jr-count"><svg class="ic"><use href="#i-camera"/></svg>${count} photo${count > 1 ? 's' : ''}</span>` : ''}
        </div>
        <div class="jr-body">
          <span class="jr-type">${String(i + 1).padStart(2, '0')} · ${esc(x.type)}</span>
          <h3>${esc(x.title || x.role)}</h3>
          <span class="org">${x.title && x.role ? esc(x.role) + ' · ' : ''}${esc(x.org)}</span>
          <p>${esc(x.summary)}</p>
          <span class="jr-open">Open journey <svg class="ic"><use href="#i-arrow-right"/></svg></span>
        </div>
      </a>
    </li>`;
  }).join('');
})();
