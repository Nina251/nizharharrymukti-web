(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Starfield that reacts to the cursor ---------- */
  const cv = document.getElementById('stars'), ctx = cv.getContext('2d');
  let W, H, stars = [], mx = -9999, my = -9999, pxT = 0, pyT = 0, px = 0, py = 0, shoot = null, raf;
  const COLORS = { w: '244,246,255', o: '255,179,107', t: '45,212,191' };
  const RADIUS = 130;
  function resize() {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    W = innerWidth; H = innerHeight;
    cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = Math.min(520, Math.round(W * H / 3800));
    stars = Array.from({ length: n }, () => {
      const z = Math.random() ** 1.6, r = Math.random();
      return { x: Math.random() * W, y: Math.random() * H, z, s: .35 + z * 1.5, a: .35 + Math.random() * .65,
        tw: Math.random() * 6.28, ts: .6 + Math.random() * 1.8, ox: 0, oy: 0, c: r < .1 ? 'o' : r < .18 ? 't' : 'w' };
    });
    if (reduce) draw(0);
  }
  function draw(t) {
    ctx.clearRect(0, 0, W, H);
    px += (pxT - px) * .05; py += (pyT - py) * .05;
    const sc = scrollY;
    const near = [];
    for (const s of stars) {
      let x = s.x + px * (8 + s.z * 34), y = s.y - sc * (.04 + s.z * .16) + py * (8 + s.z * 34);
      x = ((x % W) + W) % W; y = ((y % H) + H) % H;
      const dx = x - mx, dy = y - my, d = Math.hypot(dx, dy);
      if (d < RADIUS && !reduce) { const f = (1 - d / RADIUS) * 2.2; s.ox += dx / (d || 1) * f; s.oy += dy / (d || 1) * f; }
      s.ox *= .92; s.oy *= .92;
      x += s.ox; y += s.oy;
      const tw = reduce ? 1 : .65 + .35 * Math.sin(t * .001 * s.ts + s.tw);
      ctx.fillStyle = `rgba(${COLORS[s.c]},${s.a * tw})`;
      ctx.beginPath(); ctx.arc(x, y, s.s, 0, 6.283); ctx.fill();
      if (s.z > .55) { ctx.fillStyle = `rgba(${COLORS[s.c]},${.08 * tw})`; ctx.beginPath(); ctx.arc(x, y, s.s * 4, 0, 6.283); ctx.fill(); }
      if (d < RADIUS * 1.25 && near.length < 10) near.push([x, y, d]);
    }
    if (!reduce && mx > -1) {
      ctx.lineWidth = 1;
      for (let i = 0; i < near.length; i++) {
        const [x, y, d] = near[i];
        ctx.strokeStyle = `rgba(255,179,107,${.35 * (1 - d / (RADIUS * 1.25))})`;
        ctx.beginPath(); ctx.moveTo(mx, my); ctx.lineTo(x, y); ctx.stroke();
        const n = near[i + 1];
        if (n) { ctx.strokeStyle = `rgba(174,184,223,${.12 * (1 - d / (RADIUS * 1.25))})`; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(n[0], n[1]); ctx.stroke(); }
      }
    }
    if (!reduce) {
      if (!shoot && Math.random() < .004) shoot = { x: Math.random() * W * .8, y: Math.random() * H * .4, l: 0 };
      if (shoot) {
        shoot.l += 1;
        const len = 140, sx = shoot.x + shoot.l * 9, sy = shoot.y + shoot.l * 4;
        const g = ctx.createLinearGradient(sx, sy, sx - len, sy - len * .44);
        g.addColorStop(0, 'rgba(255,255,255,.9)'); g.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.strokeStyle = g; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx - len, sy - len * .44); ctx.stroke();
        if (shoot.l > 60) shoot = null;
      }
      raf = requestAnimationFrame(draw);
    }
  }
  addEventListener('resize', resize);
  addEventListener('pointermove', e => { mx = e.clientX; my = e.clientY; pxT = (e.clientX / W - .5); pyT = (e.clientY / H - .5); }, { passive: true });
  document.addEventListener('pointerleave', () => { mx = my = -9999; });
  if (!reduce && matchMedia('(pointer:coarse)').matches && window.DeviceOrientationEvent) {
    addEventListener('deviceorientation', e => { if (e.gamma != null) { pxT = e.gamma / 90; pyT = (e.beta - 45) / 90; } });
  }
  document.addEventListener('visibilitychange', () => { if (reduce) return; if (document.hidden) cancelAnimationFrame(raf); else raf = requestAnimationFrame(draw); });
  resize();
  if (!reduce) raf = requestAnimationFrame(draw);
  if (reduce) addEventListener('scroll', () => draw(0), { passive: true });

  /* ---------- Custom cursor ring ---------- */
  const cur = document.querySelector('.cursor');
  if (matchMedia('(pointer:fine)').matches && !reduce) {
    let cx = 0, cy = 0, tx = 0, ty = 0;
    addEventListener('pointermove', e => { tx = e.clientX; ty = e.clientY; cur.classList.add('is-on'); }, { passive: true });
    document.addEventListener('pointerleave', () => cur.classList.remove('is-on'));
    (function loop() { cx += (tx - cx) * .2; cy += (ty - cy) * .2; cur.style.transform = `translate(${cx}px,${cy}px)`; requestAnimationFrame(loop); })();
    document.addEventListener('pointerover', e => cur.classList.toggle('is-hover', !!e.target.closest('a,button,input,textarea')));
  }

  /* ---------- Navbar: scrolled state, active link, mobile menu ---------- */
  const wrap = document.getElementById('navWrap'), links = [...document.querySelectorAll('.nav-links a')];
  addEventListener('scroll', () => wrap.classList.toggle('scrolled', scrollY > 40), { passive: true });
  const secs = links.map(a => document.querySelector(a.getAttribute('href')));
  const io = new IntersectionObserver(entries => {
    entries.forEach(en => { if (en.isIntersecting) links.forEach(a => { const on = a.getAttribute('href') === '#' + en.target.id; a.classList.toggle('active', on); on ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'); }); });
  }, { rootMargin: '-45% 0px -50% 0px' });
  secs.forEach(s => s && io.observe(s));
  const btn = document.getElementById('menuBtn'), list = document.getElementById('navLinks');
  btn.addEventListener('click', () => { const open = list.classList.toggle('open'); btn.setAttribute('aria-expanded', open); btn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu'); });
  links.forEach(a => a.addEventListener('click', () => { list.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); }));
  addEventListener('keydown', e => { if (e.key === 'Escape' && list.classList.contains('open')) { list.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); btn.focus(); } });

  /* ---------- Reveal on scroll ---------- */
  if (!reduce) {
    const rv = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); rv.unobserve(e.target); } }), { threshold: .12 });
    document.querySelectorAll('.reveal').forEach(el => rv.observe(el));
  }
})();

/* Avatar: the head leans slightly toward the cursor */
(() => {
  const svg = document.querySelector('.avatar svg'), look = svg && svg.querySelector('.av-look');
  if (!look || !matchMedia('(pointer:fine)').matches || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  addEventListener('pointermove', e => {
    const r = svg.getBoundingClientRect();
    const dx = Math.max(-1, Math.min(1, (e.clientX - (r.left + r.width / 2)) / (innerWidth / 2)));
    const dy = Math.max(-1, Math.min(1, (e.clientY - (r.top + r.height * .43)) / (innerHeight / 2)));
    look.style.transform = `translate(${dx * 6}px, ${dy * 4}px)`;
  }, { passive: true });
})();

/* About stats that update themselves:
   - years of experience = current year - start year (2 in 2026, 3 in 2027, ...)
   - projects = how many [data-project] cards are on the page
   - certificates = how many entries js/certificates-data.js holds (data-count-list="CERTIFICATES")
   The numbers count up once when the stats scroll into view. */
(() => {
  const yearNow = new Date().getFullYear();
  document.querySelectorAll('[data-year]').forEach(el => { el.textContent = yearNow; });
  const stats = [...document.querySelectorAll('[data-years-since], [data-count], [data-count-list]')];
  if (!stats.length) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const items = stats.map(el => {
    const value = el.dataset.yearsSince
      ? Math.max(0, yearNow - Number(el.dataset.yearsSince))
      : el.dataset.countList
        ? (window[el.dataset.countList] || []).length
        : document.querySelectorAll(el.dataset.count).length;
    const suffix = el.dataset.suffix || '';
    el.textContent = value + suffix;           // correct number even before any animation
    return { el, value, suffix };
  });
  if (reduce || !('IntersectionObserver' in window)) return;
  const run = ({ el, value, suffix }) => {
    const start = performance.now(), dur = 1100;
    const step = now => {
      const p = Math.min(1, (now - start) / dur), eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(value * eased) + suffix;
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      io.unobserve(e.target);
      run(items.find(i => i.el === e.target));
    });
  }, { threshold: 0.6 });
  items.forEach(i => io.observe(i.el));
})();
