/* Projects, built from js/projects-data.js:
   - home page (#projectsFeatured): 3 featured projects + a link to the full page
   - projects.html (#projectsPage): every project with its full story, links and demo video
   GitHub language / stars / last update are read live from the public GitHub API
   (cached for the visit); the stored values are shown when GitHub cannot be reached.
   Projects without a live site have a demo video that opens in a player when the card is clicked. */
(() => {
  const data = window.PROJECTS || [];
  const GH = window.GITHUB_USER || '';
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const icon = n => `<svg class="ic" aria-hidden="true"><use href="#i-${n}"/></svg>`;
  const repoUrl = p => p.repo ? `https://github.com/${GH}/${p.repo}` : '';

  /* Cover: a browser window with the web screenshot, a phone with the app screenshot, or both */
  const cover = p => {
    const web = p.cover ? `<div class="pv-web"><div class="pv-bar"><i></i><i></i><i></i>${p.liveUrl ? `<span>${esc(p.liveUrl.replace(/^https?:\/\//, ''))}</span>` : ''}</div><img src="${esc(p.cover)}" alt="" loading="lazy"></div>` : '';
    const phone = p.coverPhone ? `<div class="pv-phone"><img src="${esc(p.coverPhone)}" alt="" loading="lazy"></div>` : '';
    const phone2 = p.coverPhone2 ? `<div class="pv-phone pv-phone-2"><img src="${esc(p.coverPhone2)}" alt="" loading="lazy"></div>` : '';
    const kind = web && phone ? 'pv-both' : web ? 'pv-only-web' : 'pv-only-phone';
    const play = p.video ? `<span class="pv-play">${icon('play')}<b>Watch demo</b><small>${esc(p.videoLength || '')}</small></span>` : '';
    return `<div class="thumb pv ${kind} ${esc(p.tone || 't1')}" aria-hidden="true">${web}${phone2}${phone}${play}</div>`;
  };

  const links = (p, i) => `
    ${p.liveUrl ? `<a href="${esc(p.liveUrl)}" target="_blank" rel="noopener">Live Demo ${icon('arrow-up-right')}</a>` : ''}
    ${p.video ? `<button type="button" class="pj-video-btn" data-video="${i}">${icon('play')}Watch demo</button>` : ''}
    ${p.repo ? `<a href="${repoUrl(p)}" target="_blank" rel="noopener">${icon('github')} Source Code</a>` : ''}`;

  const meta = p => `<span class="pj-gh" data-repo="${esc(p.repo || '')}">
      <span class="pj-lang"><i style="background:${esc(p.langColor || 'var(--teal)')}"></i><b>${esc(p.language || '')}</b></span>
      <span class="pj-upd"></span>
    </span>`;

  /* ---------- Video player (shared by both pages) ---------- */
  let vm, vmVideo, vmTitle, vmText, opener;
  const buildPlayer = () => {
    vm = document.createElement('div');
    vm.className = 'vm'; vm.setAttribute('role', 'dialog'); vm.setAttribute('aria-modal', 'true'); vm.setAttribute('aria-labelledby', 'vmTitle');
    vm.innerHTML = `<div class="vm-box">
        <div class="vm-head"><div><span class="vm-kicker">Project demo</span><h3 id="vmTitle"></h3></div>
          <button class="lb-btn vm-close" type="button" aria-label="Close video">${icon('x')}</button></div>
        <video class="vm-video" controls playsinline preload="none"></video>
        <p class="vm-text"></p>
      </div>`;
    document.body.appendChild(vm);
    vmVideo = vm.querySelector('video'); vmTitle = vm.querySelector('h3'); vmText = vm.querySelector('.vm-text');
    const close = () => { vm.classList.remove('open'); vmVideo.pause(); document.body.style.overflow = ''; opener && opener.focus(); };
    vm.querySelector('.vm-close').addEventListener('click', close);
    vm.addEventListener('click', e => { if (e.target === vm) close(); });
    addEventListener('keydown', e => {
      if (!vm.classList.contains('open')) return;
      if (e.key === 'Escape') close();
      if (e.key === 'Tab') {
        const f = [vm.querySelector('.vm-close'), vmVideo], a = f[0], z = f[1];
        if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); }
        else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
      }
    });
  };
  const play = i => {
    const p = data[i]; if (!p || !p.video) return;
    if (!vm) buildPlayer();
    opener = document.activeElement;
    vmTitle.textContent = p.title;
    vmText.textContent = p.videoCaption || '';
    vmVideo.poster = p.videoPoster || p.cover || p.coverPhone || '';
    if (vmVideo.getAttribute('src') !== p.video) vmVideo.src = p.video;
    vm.classList.add('open'); document.body.style.overflow = 'hidden';
    vm.querySelector('.vm-close').focus();
    vmVideo.currentTime = 0;
    vmVideo.play().catch(() => {});
  };
  const wire = root => {
    root.querySelectorAll('[data-video]').forEach(b => b.addEventListener('click', e => { e.preventDefault(); play(Number(b.dataset.video)); }));
  };

  /* ---------- Live GitHub details ---------- */
  const ago = iso => {
    const d = (Date.now() - new Date(iso)) / 864e5;
    if (d < 1) return 'today'; if (d < 2) return 'yesterday'; if (d < 30) return `${Math.floor(d)} days ago`;
    const m = Math.floor(d / 30); return m < 12 ? `${m} month${m > 1 ? 's' : ''} ago` : `${Math.floor(m / 12)} year${m >= 24 ? 's' : ''} ago`;
  };
  const fillGitHub = async () => {
    const spots = [...document.querySelectorAll('.pj-gh[data-repo]')].filter(s => s.dataset.repo);
    if (!spots.length || !GH) return;
    let repos;
    try {
      const cached = sessionStorage.getItem('gh-repos');
      repos = cached ? JSON.parse(cached) : null;
      if (!repos) {
        const r = await fetch(`https://api.github.com/users/${GH}/repos?per_page=100&sort=updated`, { headers: { Accept: 'application/vnd.github+json' } });
        if (!r.ok) throw new Error(r.status);
        repos = (await r.json()).map(x => ({ name: x.name, language: x.language, stars: x.stargazers_count, pushed: x.pushed_at }));
        sessionStorage.setItem('gh-repos', JSON.stringify(repos));
      }
    } catch { return; }   // keep the stored values
    spots.forEach(s => {
      const r = repos.find(x => x.name.toLowerCase() === s.dataset.repo.toLowerCase()); if (!r) return;
      s.querySelector('.pj-upd').textContent = `Updated ${ago(r.pushed)}`;
      if (r.stars) s.insertAdjacentHTML('beforeend', `<span class="pj-star">${icon('star')}${r.stars}</span>`);
    });
  };

  /* ---------- Home page: 3 featured projects ---------- */
  const featured = document.getElementById('projectsFeatured');
  if (featured) {
    const pick = data.filter(p => p.featured).slice(0, 3);
    data.forEach(p => { if (pick.length < 3 && !pick.includes(p)) pick.push(p); });
    const all = document.getElementById('projectsAllLink');
    if (all && data.length) all.innerHTML = `View all ${data.length} projects ${icon('arrow-up-right')}`;
    featured.innerHTML = pick.map((p, n) => {
      const i = data.indexOf(p);
      return `
      <article class="project card reveal" style="--i:${n}" data-project>
        ${p.video ? `<button type="button" class="pj-cover-btn" data-video="${i}" aria-label="Play the ${esc(p.title)} demo video">${cover(p)}</button>`
                  : p.liveUrl ? `<a class="pj-cover-btn" href="${esc(p.liveUrl)}" target="_blank" rel="noopener" aria-label="Open ${esc(p.title)} live">${cover(p)}</a>` : cover(p)}
        <div class="project-body">
          <span class="pj-kicker">${esc(p.kind)} · ${esc(p.context)}</span>
          <h3>${esc(p.title)}</h3>
          <p>${esc(p.summary)}</p>
          <div class="tags">${(p.stack || []).slice(0, 4).map(t => `<span class="tag">${esc(t)}</span>`).join('')}</div>
          ${meta(p)}
          <div class="project-links">${links(p, i)}</div>
        </div>
      </article>`;
    }).join('');
    // the 4th+ projects still count for the "Projects shipped" stat
    data.slice(0).filter(p => !pick.includes(p)).forEach(() => featured.insertAdjacentHTML('beforeend', '<span hidden data-project></span>'));
    wire(featured);
  }

  /* ---------- projects.html: every project ---------- */
  const page = document.getElementById('projectsPage');
  if (page) {
    const pad = n => String(n).padStart(2, '0');
    const stackAll = new Set(data.flatMap(p => p.stack || [])).size;
    page.innerHTML = `<a class="xp-back" href="index.html#projects">${icon('arrow-left')}Back to home</a>
      <header class="cl-head">
        <span class="overline">Projects</span>
        <h1>Missions completed, up close.</h1>
        <p class="cl-lead">Every project I have built, what it does, how it works and where you can try it.</p>
        <div class="xp-facts">
          <span class="xp-fact">${icon('rocket')}${data.length} projects</span>
          <span class="xp-fact">${icon('sparkles')}${stackAll} technologies</span>
          ${GH ? `<a class="xp-fact pj-fact-link" href="https://github.com/${GH}" target="_blank" rel="noopener">${icon('github')}github.com/${GH}</a>` : ''}
        </div>
      </header>
      <ol class="pj-list">
        ${data.map((p, i) => `
        <li class="pj-item reveal" id="${esc(p.id)}">
          <div class="pj-visual">
            ${p.video ? `<button type="button" class="pj-cover-btn" data-video="${i}" aria-label="Play the ${esc(p.title)} demo video">${cover(p)}</button>`
                      : p.liveUrl ? `<a class="pj-cover-btn" href="${esc(p.liveUrl)}" target="_blank" rel="noopener" aria-label="Open ${esc(p.title)} live">${cover(p)}</a>` : cover(p)}
          </div>
          <div class="pj-body">
            <span class="cl-no">${pad(i + 1)} / ${pad(data.length)} · ${esc(p.kind)}</span>
            <h2>${esc(p.title)}</h2>
            <span class="cl-org">${esc(p.context)} · ${esc(p.role)}</span>
            ${meta(p)}
            ${(p.description || []).map(t => `<p>${esc(t)}</p>`).join('')}
            ${(p.features || []).length ? `<ul class="pj-features">${p.features.map(f => `<li>${esc(f)}</li>`).join('')}</ul>` : ''}
            <div class="tags">${(p.stack || []).map(t => `<span class="tag">${esc(t)}</span>`).join('')}</div>
            ${p.liveUrl ? `<p class="pj-try">Try it yourself: <a href="${esc(p.liveUrl)}" target="_blank" rel="noopener">${esc(p.liveUrl.replace(/^https?:\/\//, ''))}</a></p>` : ''}
            <div class="cl-actions">
              ${p.liveUrl ? `<a class="btn btn-primary" href="${esc(p.liveUrl)}" target="_blank" rel="noopener">Open live demo ${icon('arrow-up-right')}</a>` : ''}
              ${p.video ? `<button class="btn btn-primary" type="button" data-video="${i}">${icon('play')}Watch demo (${esc(p.videoLength || '')})</button>` : ''}
              ${p.repo ? `<a class="btn btn-ghost" href="${repoUrl(p)}" target="_blank" rel="noopener">${icon('github')}Source code</a>` : ''}
            </div>
          </div>
        </li>`).join('')}
      </ol>`;
    wire(page);
    const target = location.hash && document.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (target) { target.classList.add('in'); requestAnimationFrame(() => target.scrollIntoView({ block: 'start' })); }
  }

  fillGitHub();
})();
