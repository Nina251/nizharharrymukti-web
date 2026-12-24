/* Renders the Skills cards from js/skills-data.js */
(() => {
  const box = document.getElementById('skillGroups');
  if (!box || !window.SKILLS) return;
  const NS = 'http://www.w3.org/2000/svg';
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };

  const icon = (ic, color) => {
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('class', 'logo-ic');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('aria-hidden', 'true');
    if (/^#[0-9A-Fa-f]{6}$/.test(color || '')) svg.style.color = color;
    if (ic && ic.stroke) {
      svg.setAttribute('fill', 'none'); svg.setAttribute('stroke', 'currentColor');
      svg.setAttribute('stroke-width', '2'); svg.setAttribute('stroke-linecap', 'round'); svg.setAttribute('stroke-linejoin', 'round');
    } else svg.setAttribute('fill', 'currentColor');
    for (const d of (ic && ic.paths) || []) { const p = document.createElementNS(NS, 'path'); p.setAttribute('d', d); svg.appendChild(p); }
    return svg;
  };

  window.SKILLS.forEach((g, i) => {
    const card = el('div', 'skill-group card reveal'); card.style.setProperty('--i', i);
    const h = el('h3', null, g.title + ' ');
    h.appendChild(el('small', null, String((g.chips || []).length).padStart(2, '0')));
    card.append(h, el('p', null, g.description || ''));
    const ul = el('ul', 'chips'); ul.setAttribute('role', 'list');
    for (const c of g.chips || []) { const li = el('li', 'chip'); li.append(icon(c.icon, c.color), document.createTextNode(c.label)); ul.appendChild(li); }
    card.appendChild(ul);
    box.appendChild(card);
  });
})();
