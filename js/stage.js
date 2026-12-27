'use strict';
/* The animation engine. No library needed.
   Kit    - the words a lesson uses to describe a drawing and what happens in it
   Stage  - one drawing: it can change state and send parcels along its wires
   Player - a Stage with numbered steps and Back / Play / Next buttons          */

const el = (tag, cls = '', html) => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (html !== undefined) e.innerHTML = html;
  return e;
};
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const clamp = (v, lo, hi) => Math.min(Math.max(v, lo), Math.max(lo, hi));
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const STOP = Symbol('stop');
const SVGNS = 'http://www.w3.org/2000/svg';

/* ---------- pictures: white body, dark outline, one or two paints ---------- */
const A = 'fill="var(--aqua)"', Y = 'fill="var(--yellow)"', N = 'fill="none"';
const ICONS = {
  laptop: `<rect x="11" y="4" width="34" height="25" rx="3"/><rect x="15" y="8" width="26" height="17" ${A} stroke="none"/><path d="M5 33h46l-3 6H8z"/>`,
  phone: `<rect x="18" y="2" width="20" height="40" rx="4"/><rect x="21.5" y="8" width="13" height="25" ${A} stroke="none"/><path d="M26 37.5h4"/>`,
  printer: `<path d="M15 16V4h26v12"/><rect x="7" y="16" width="42" height="17" rx="3"/><path d="M15 27h26v13H15z"/><circle cx="42" cy="22" r="2" ${Y}/><path d="M20 32h16M20 36h10"/>`,
  server: `<rect x="10" y="3" width="36" height="11.5" rx="2"/><rect x="10" y="16.5" width="36" height="11.5" rx="2"/><rect x="10" y="30" width="36" height="11.5" rx="2"/><path d="M27 9h13M27 22h13M27 36h13"/><circle cx="17" cy="9" r="2.3" ${A}/><circle cx="17" cy="22" r="2.3" ${A}/><circle cx="17" cy="36" r="2.3" ${Y}/>`,
  router: `<path d="M16 22 11 5M40 22l5-17" stroke-width="5"/><path d="M16 22 11 5M40 22l5-17" stroke="#fff"/><rect x="5" y="22" width="46" height="16" rx="4"/><circle cx="14" cy="30" r="2.5" ${Y}/><circle cx="22" cy="30" r="2.5" ${A}/><path d="M31 30h13"/>`,
  switch: `<rect x="3" y="13" width="50" height="18" rx="3"/><path d="M10 19h6v6h-6zM20 19h6v6h-6zM30 19h6v6h-6z" ${A}/><circle cx="45" cy="22" r="2.5" ${Y}/>`,
  globe: `<circle cx="28" cy="22" r="19" ${A}/><path d="M9 22h38M28 3c-12 10-12 28 0 38M28 3c12 10 12 28 0 38M13 11h30M13 33h30" ${N}/>`,
  people: `<circle cx="38" cy="14" r="6.5" ${A}/><path d="M26 40c0-10 4-16 12-16s13 6 13 16z" ${A}/><circle cx="19" cy="12" r="7.5" ${Y}/><path d="M5 40c0-11 5-17 14-17s14 6 14 17z" ${Y}/>`,
  person: `<circle cx="28" cy="12" r="8" ${Y}/><path d="M12 41c0-12 6-18 16-18s16 6 16 18z" ${Y}/>`,
  stranger: `<circle cx="28" cy="13" r="8" fill="#ffb3a4"/><path d="M12 41c0-12 6-18 16-18s16 6 16 18z" fill="#ffb3a4"/><path d="m20 10 2-8h12l2 8z" fill="#5b7a86"/><path d="M14 10h28" stroke-width="6"/><path d="M14 10h28" stroke="#5b7a86" stroke-width="2.5"/>`,
  book: `<path d="M28 9C22 4 12 4 6 7v29c6-3 16-3 22 2 6-5 16-5 22-2V7c-6-3-16-3-22 2z"/><path d="M28 9v29M12 14h10M12 20h10M12 26h7M34 14h10M34 20h10M34 26h7" ${N}/>`,
  disk: `<path d="M10 10v24c0 4 8 7 18 7s18-3 18-7V10"/><path d="M10 22c0 4 8 7 18 7s18-3 18-7" ${N}/><ellipse cx="28" cy="10" rx="18" ry="7" fill="var(--pink)"/>`,
  gear: `<g ${N} stroke-linecap="butt"><circle cx="28" cy="22" r="17" stroke-width="9" stroke-dasharray="8.6 4.75"/><circle cx="28" cy="22" r="17" stroke="#fff" stroke-width="5" stroke-dasharray="4.6 8.75" stroke-dashoffset="-2"/></g><circle cx="28" cy="22" r="14"/><circle cx="28" cy="22" r="5" ${Y}/>`,
  clip: `<rect x="12" y="6" width="32" height="36" rx="3"/><rect x="20" y="2" width="16" height="8" rx="2" ${Y}/><path d="M18 18h20M18 25h20M18 32h12"/>`,
  shield: `<path d="M28 2 46 9v12c0 11-8 17-18 21C18 38 10 32 10 21V9z" ${A}/><path d="m20 21 6 6 11-12" ${N} stroke-width="3"/>`,
  cloud: `<path d="M16 38a10.5 10.5 0 0 1-1-21 14 14 0 0 1 27-3 12 12 0 0 1-1 24z"/>`,
  clock: `<circle cx="28" cy="22" r="19"/><path d="M28 10v12l9 5" ${N} stroke-width="3"/>`,
  file: `<path d="M13 2h20l11 11v29H13z"/><path d="M33 2v11h11" ${A}/><path d="M19 21h18M19 28h18M19 35h10"/>`,
  key: `<circle cx="16" cy="22" r="10" ${Y}/><circle cx="14" cy="22" r="2.5"/><path d="M26 22h24M43 22v9M35 22v7" ${N} stroke-width="7"/><path d="M26 22h24M43 22v9M35 22v7" ${N} stroke="var(--yellow)" stroke-width="3"/>`,
  photo: `<rect x="7" y="5" width="42" height="34" rx="3"/><path d="m11 35 11-14 8 9 5-6 10 11z" ${A}/><circle cx="38" cy="14" r="4" ${Y}/>`,
  layers: `<path d="m28 25 21 8-21 8-21-8z" ${A}/><path d="m28 14 21 8-21 8-21-8z" ${Y}/><path d="m28 3 21 8-21 8L7 11z"/>`
};
const SHAPE = {}; // the size of each drawn shape, measured once
const icon = name => `<svg viewBox="0 0 56 44" aria-hidden="true">${ICONS[name]}</svg>`;

/* ---------- the words lessons are written with ---------- */
const Kit = {
  // things in the drawing
  dev:   (id, pic, label, sub, o) => ({ k: 'dev', id, pic, label, sub, ...o }),
  crate: (id, label, sub, paint, o) => ({ k: 'crate', id, label, sub, paint: paint || 'yellow', ...o }),
  pod:   (id, label, sub, paint, o) => ({ k: 'pod', id, label, sub, paint: paint || 'yellow', ...o }),
  bar:   (id, label, sub, o) => ({ k: 'bar', id, label, sub, ...o }),
  slab:  (id, label, sub, wide, tall, kids, o) => ({ k: 'slab', id, label, sub, wide, tall, kids, ...o }),
  zone:  (id, label, sub, wide, tall, kids, o) => ({ k: 'zone', id, label, sub, wide, tall, kids, ...o }),
  list:  (id, label, rows, o) => ({ k: 'list', id, label, rows, ...o }),
  code:  (id, label, text, o) => ({ k: 'code', id, label, text: text.replace(/^\n|\n\s*$/g, ''), ...o }),
  term:  (id, n, o) => ({ k: 'term', id, n, ...o }),
  tank:  (id, label, parts, o) => ({ k: 'tank', id, label, parts, size: 4, ...o }), // memory or CPU, shared by [name, amount, paint]
  // things that happen
  go:    (path, label, o) => ({ go: path.split(' '), label, kind: 'req', ...o }),
  back:  (path, label, o) => ({ go: path.split(' '), label, kind: 'res', ...o }),
  drop:  (path, label, o) => ({ go: path.split(' '), label, kind: 'req', end: 'drop', ...o }),
  lose:  (path, label, o) => ({ go: path.split(' '), label, kind: 'req', end: 'lose', ...o }),
  all:   (...items) => ({ all: items }),
  seq:   (...items) => ({ seq: items }),
  put:   (set, ms) => ({ set, ms }),
  wait:  ms => ({ wait: ms }),
  say:   (id, text) => ({ set: { [id]: { say: text } }, ms: 700 }),
  type:  (id, text) => ({ type: id, text }),
  out:   (id, text) => ({ out: id, text }),
  // states
  ok:    t => ({ st: ['ok', t] }),
  bad:   t => ({ st: ['bad', t] }),
  busy:  t => ({ st: ['busy', t] }),
  clear: { st: null }
};

/* 'a b | c c / 2fr 1fr' becomes a CSS grid-template value */
const gridOf = str => {
  const [areas, cols] = str.split('/').map(s => s.trim());
  const rows = areas.split('|').map(r => r.trim().split(/\s+/));
  const fr = c => (/fr$/.test(c) ? `minmax(0,${c})` : c);
  const tracks = cols ? cols.split(/\s+/).map(fr) : rows[0].map(() => 'minmax(0,1fr)');
  return `${rows.map(r => `"${r.join(' ')}"`).join(' ')} / ${tracks.join(' ')}`;
};

/* ---------- state: what everything looks like after a number of steps ---------- */
const merge = (state, set) => {
  for (const id in set || {}) state[id] = { ...state[id], ...set[id] };
};
const foldItems = (state, items) => {
  for (const it of items || []) {
    if (it.set) merge(state, it.set);
    else if (it.all || it.seq) foldItems(state, it.all || it.seq);
    else if (it.type || it.out) {
      const id = it.type || it.out;
      const line = it.type ? { c: it.text } : { o: it.text };
      state[id] = { ...state[id], lines: [...(state[id]?.lines || []), line] };
    }
  }
};
const stateBefore = (scene, i) => {
  const state = {};
  merge(state, scene.init);
  for (const step of scene.steps.slice(0, i)) {
    merge(state, step.set);
    foldItems(state, step.play);
    for (const id in state) { delete state[id].on; delete state[id].say; } // these two last one step only
  }
  return state;
};

/* ---------- Stage ---------- */
class Stage {
  constructor(host, scene) {
    this.host = host;
    this.nodes = {};
    this.wires = [];
    this.bubbles = {};
    this.anims = new Set();
    this.run = 0;
    this.instant = false;
    this.grid = el('div', 'scene');
    this.layout(this.grid, scene);
    for (const n of scene.nodes) this.grid.append(this.make(n));
    this.svg = document.createElementNS(SVGNS, 'svg');
    this.svg.setAttribute('class', 'wires');
    this.over = el('div', 'over');
    this.clock = this.over.appendChild(el('i', 'clock'));
    host.append(this.grid, this.svg, this.over);
    for (const w of scene.wires || []) this.addWire(w);
    this.state = stateBefore({ ...scene, steps: [] }, 0);
    this.paint();
    this.ro = new ResizeObserver(() => this.draw());
    this.ro.observe(host);
    document.fonts?.ready?.then(() => this.draw());
  }

  destroy() { this.stop(); this.ro.disconnect(); }

  layout(node, { wide, tall, gapx, gapy }) {
    node.style.setProperty('--wide', gridOf(wide));
    node.style.setProperty('--tall', gridOf(tall || wide));
    if (gapx) node.style.setProperty('--gx', gapx);
    if (gapy) node.style.setProperty('--gy', gapy);
  }

  make(n) {
    const e = el('div', `n ${n.k}${n.paint ? ` p-${n.paint}` : ''}${n.cls ? ` ${n.cls}` : ''}`);
    e.style.gridArea = n.id;
    e.dataset.id = n.id;
    const rec = { n, e };
    if (n.k === 'dev') e.innerHTML = `<span class="ic">${icon(n.pic)}</span><b></b><small></small>`;
    if (n.k === 'crate' || n.k === 'bar') e.innerHTML = '<b></b><small></small>';
    if (n.k === 'pod') e.innerHTML = '<span class="can"><b></b></span><small></small>';
    if (n.k === 'slab' || n.k === 'zone') {
      e.innerHTML = '<header><b></b><small></small></header>';
      const kids = e.appendChild(el('div', 'kids'));
      this.layout(kids, n);
      for (const kid of n.kids || []) kids.append(this.make(kid));
    }
    if (n.k === 'list') { e.innerHTML = '<header><b></b></header><div class="rows"></div>'; e.style.setProperty('--n', n.n || n.rows.length); }
    if (n.k === 'code') {
      e.innerHTML = '<header><b></b></header><pre></pre>';
      e.lastChild.innerHTML = n.text.split('\n').map(l => `<span>${esc(l) || ' '}</span>`).join('');
    }
    if (n.k === 'term') { e.innerHTML = '<div class="lines"></div>'; e.style.setProperty('--n', n.n); }
    if (n.k === 'tank') e.innerHTML = '<header><b></b><small></small></header><div class="tk"></div>';
    // the parts of this node, not the parts of nodes inside it
    const top = e.firstChild?.tagName === 'HEADER' ? e.firstChild : e;
    rec.b = top.querySelector('b');
    rec.small = top.querySelector('small');
    this.nodes[n.id] = rec;
    return e;
  }

  addWire(spec) {
    const [, a, mark, b, label] = spec.match(/^(\w+)([-~])(\w+)(?::(.*))?$/);
    const g = document.createElementNS(SVGNS, 'g');
    g.innerHTML = '<path class="case"/><path class="core"/><text></text><path class="x"/>';
    this.svg.append(g);
    const [under, core, text, x] = g.children;
    text.textContent = label || '';
    this.wires.push({ key: `${a}-${b}`, a, b, dash: mark === '~', g, under, core, text, x });
  }

  /* ----- painting a state ----- */
  set(changes) { merge(this.state, changes); this.paint(); }

  paint() {
    for (const id in this.nodes) this.paintNode(this.nodes[id], this.state[id] || {});
    this.draw();
  }

  paintNode({ n, e, b, small }, s) {
    const html = (x, v) => { if (x && x.innerHTML !== v) x.innerHTML = v; };
    for (const c of ['hide', 'dim', 'on', 'off']) e.classList.toggle(c, !!s[c]);
    html(b, s.label ?? n.label ?? '');
    html(small, s.sub ?? n.sub ?? '');
    if (s.paint || n.paint) e.className = e.className.replace(/ p-\w+/, ` p-${s.paint || n.paint}`);
    // status tag
    let tag = [...e.children].find(c => c.matches('em.tag'));
    if (s.st) {
      if (!tag) tag = e.appendChild(el('em', 'tag'));
      tag.className = `tag ${s.st[0]}`;
      html(tag, s.st[1]);
    } else tag?.remove();
    e.classList.toggle('broken', s.st?.[0] === 'bad');
    if (n.k === 'list') {
      const rows = s.rows ?? n.rows, mark = [].concat(s.mark ?? []);
      html(e.children[1], rows.map((r, i) =>
        `<div class="row${mark.includes(i) ? ' mark' : ''}">${[].concat(r).map(c => `<span>${c}</span>`).join('')}</div>`).join(''));
    }
    if (n.k === 'code') {
      const on = new Set();
      for (const h of [].concat(s.hl ?? [])) {
        const [from, to] = String(h).split('-').map(Number);
        for (let i = from; i <= (to || from); i++) on.add(i);
      }
      [...e.querySelector('pre').children].forEach((l, i) => {
        l.classList.toggle('mark', on.has(i + 1));
        l.classList.toggle('later', s.upto !== undefined && i >= s.upto);
      });
    }
    if (n.k === 'tank') {
      const parts = s.parts ?? n.parts, box = e.children[1];
      parts.forEach(([name, size, paint], i) => { // keep the elements, so a changed width can glide
        const part = box.children[i] || box.appendChild(el('i', '', '<b></b><small></small>'));
        part.className = `p-${paint}`;
        part.style.width = `${100 * size / n.size}%`;
        html(part.firstChild, name);
        html(part.lastChild, `${+size.toFixed(2)}${n.unit ?? ' GB'}`);
      });
      while (box.children.length > parts.length) box.lastChild.remove();
      const free = n.size - parts.reduce((sum, p) => sum + p[1], 0);
      html(small, s.sub ?? n.sub ?? `${+free.toFixed(2)}${n.unit ?? ' GB'} free`);
    }
    if (n.k === 'term') {
      const box = e.firstChild;
      html(box, (s.lines || []).map(l => (l.c !== undefined ? `<div class="c">${esc(l.c)}</div>` : `<div>${esc(l.o)}</div>`)).join(''));
      box.scrollTop = box.scrollHeight;
    }
  }

  /* ----- geometry ----- */
  rect(e) {
    const r = { x: 0, y: 0, w: e.offsetWidth, h: e.offsetHeight };
    for (let p = e; p && p !== this.host; p = p.offsetParent) {
      r.x += p.offsetLeft; r.y += p.offsetTop;
      if (p !== e) { r.x += p.clientLeft; r.y += p.clientTop; }
    }
    return r;
  }

  box(id) {
    const { n, e } = this.nodes[id];
    const r = this.rect(e);
    if (n.k === 'dev') { // wires meet the drawn shape, not the text under it or the empty space around it
      const svg = e.querySelector('svg'), p = this.rect(e.firstChild), b = SHAPE[n.pic] ||= svg.getBBox();
      const k = Math.min(p.w / 56, p.h / 44), ox = p.x + (p.w - 56 * k) / 2, oy = p.y + (p.h - 44 * k) / 2;
      const top = oy + b.y * k;
      return { ...r, y: top, h: r.y + r.h - top, px: ox + b.x * k, pw: b.width * k, py: top + b.height * k / 2, y0: top + 6, y1: top + b.height * k - 6 };
    }
    return { ...r, px: r.x, pw: r.w, py: r.y + r.h / 2, y0: r.y + 6, y1: r.y + r.h - 6 };
  }

  route(from, to) {
    const a = this.box(from), b = this.box(to);
    const mid = r => r.x + r.w / 2;
    const dx = Math.max(b.x - a.x - a.w, a.x - b.x - b.w);   // empty space between them, sideways
    const dy = Math.max(b.y - a.y - a.h, a.y - b.y - b.h);   // and up or down
    const down = b.y > a.y, right = b.x > a.x;
    const ya = down ? a.y + a.h : a.y, yb = down ? b.y : b.y + b.h;
    const xa = right ? a.px + a.pw : a.px, xb = right ? b.px : b.px + b.pw;
    if (dy >= 0 && dx < 0) { // one above the other
      const lo = Math.max(a.x, b.x), hi = Math.min(a.x + a.w, b.x + b.w);
      if (hi - lo > 14) { const x = clamp(a.w < b.w ? mid(a) : mid(b), lo + 7, hi - 7); return [[x, ya], [x, yb]]; }
    }
    if (dx >= 0 && dy < 0) { // side by side: a straight line, at a height where both shapes are
      const lo = Math.max(a.y0, b.y0), hi = Math.min(a.y1, b.y1);
      if (hi >= lo) { const y = clamp(a.y1 - a.y0 < b.y1 - b.y0 ? a.py : b.py, lo, hi); return [[xa, y], [xb, y]]; }
    }
    const mx = (xa + xb) / 2, my = (ya + yb) / 2;
    const flat = [[xa, a.py], [mx, a.py], [mx, b.py], [xb, b.py]], steep = [[mid(a), ya], [mid(a), my], [mid(b), my], [mid(b), yb]];
    if (dx <= 0 || dy <= 0) return dx >= dy ? flat : steep;
    const f = this.inTheWay(flat, from, to), s = this.inTheWay(steep, from, to); // both ways are possible: take the free one
    return f === s ? (dx >= dy ? flat : steep) : f < s ? flat : steep;
  }

  /* how many other things does a line from one node to another run through? */
  inTheWay(path, from, to) {
    const A = this.nodes[from].e, B = this.nodes[to].e;
    return Object.keys(this.nodes).filter(id => {
      const e = this.nodes[id].e;
      if (e.contains(A) || e.contains(B) || A.contains(e) || B.contains(e) || this.hidden(id)) return false;
      const r = this.rect(e);
      return path.some(([x1, y1], i) => i && Math.max(path[i - 1][0], x1) > r.x + 3 && Math.min(path[i - 1][0], x1) < r.x + r.w - 3
        && Math.max(path[i - 1][1], y1) > r.y + 3 && Math.min(path[i - 1][1], y1) < r.y + r.h - 3);
    }).length;
  }

  hidden(id) { return !!this.nodes[id].e.closest('.hide'); }

  draw() {
    const W = this.host.clientWidth, H = this.host.clientHeight;
    if (!W || !H) return;
    this.svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    for (const w of this.wires) {
      const s = this.state[w.key] || {};
      const gone = s.hide || this.hidden(w.a) || this.hidden(w.b);
      const faint = this.state[w.a]?.dim || this.state[w.b]?.dim;
      w.g.setAttribute('class', `w${w.dash ? ' dash' : ''}${gone ? ' gone' : faint ? ' faint' : ''}${s.on ? ' on' : ''}${s.cut ? ' cut' : ''}`);
      const p = this.route(w.a, w.b), d = `M${p.map(q => q.join(' ')).join('L')}`;
      w.under.setAttribute('d', d);
      w.core.setAttribute('d', d);
      const i = p.length === 4 ? 1 : 0;
      const cx = (p[i][0] + p[i + 1][0]) / 2, cy = (p[i][1] + p[i + 1][1]) / 2;
      const flat = Math.abs(p[i][1] - p[i + 1][1]) < 2;
      w.text.setAttribute('x', flat ? cx : cx + 9);
      w.text.setAttribute('y', flat ? cy - 9 : cy + 5);
      w.text.setAttribute('text-anchor', flat ? 'middle' : 'start');
      w.x.setAttribute('d', s.cut ? `M${cx - 8} ${cy - 8}l16 16m0-16l-16 16` : '');
    }
    for (const id in this.nodes) {
      const text = this.state[id]?.say;
      let q = this.bubbles[id];
      if (!text) { q?.remove(); delete this.bubbles[id]; continue; }
      if (!q) q = this.bubbles[id] = this.over.appendChild(el('div', 'say'));
      if (q.innerHTML !== text) q.innerHTML = text;
      const { x, y, below, tail } = this.freeSpot(id, q, W, H);
      q.classList.toggle('below', below);
      q.style.left = `${x}px`;
      q.style.top = `${y}px`;
      q.style.setProperty('--tail', `${tail}px`);
    }
    for (const id in this.nodes) { // keep every status tag inside the drawing
      const tag = [...this.nodes[id].e.children].find(c => c.matches('em.tag'));
      if (!tag) continue;
      tag.style.marginRight = '';
      const r = this.rect(tag), out = r.x + r.w - (W - 2);
      if (out > 0 && this.nodes[id].n.k !== 'dev') tag.style.marginRight = `${out}px`;
    }
  }

  /* a speech bubble goes above its owner, or to the place next to it that hides the least */
  freeSpot(id, q, W, H) {
    const own = this.nodes[id].e, r = this.box(id), c = r.x + r.w / 2, w = q.offsetWidth, h = q.offsetHeight;
    const others = [];
    for (const k in this.nodes) {
      const { n, e } = this.nodes[k];
      if (k === id || this.hidden(k)) continue;
      const big = n.k === 'slab' || n.k === 'zone', head = e.firstChild;
      if (big) for (const t of head.children) { if (t.textContent) others.push(this.rect(t)); }
      else if (!own.contains(e)) others.push(this.rect(e));
      const tag = [...e.children].find(t => t.matches('em.tag'));
      if (tag) others.push(this.rect(tag));
    }
    for (const k in this.bubbles) if (k !== id) { const b = this.bubbles[k]; others.push({ x: b.offsetLeft, y: b.offsetTop, w: b.offsetWidth, h: b.offsetHeight }); }
    let best = null;
    [[0, 0.5], [0, 0.14], [0, 0.86], [1, 0.5], [1, 0.14], [1, 0.86]].forEach(([below, part], i) => {
      const x = clamp(c - w * part, 4, W - w - 4), y = below ? r.y + r.h + 10 : r.y - h - 10;
      const side = Math.max(0, x - c, c - x - w);
      let cost = i * 0.02 + (q.spot === i ? -0.1 : 0) + (y < 2 || y + h > H + 6 ? 9 : 0) + side / 20;
      for (const o of others) {
        const ox = Math.min(x + w, o.x + o.w) - Math.max(x, o.x), oy = Math.min(y + h, o.y + o.h) - Math.max(y, o.y);
        if (ox > 2 && oy > 2) cost += 0.3 + ox * oy / (w * h);
      }
      if (!best || cost < best.cost) best = { cost, x, y, below: !!below, i, tail: clamp(c - x, 14, w - 14) };
    });
    q.spot = best.i;
    return best;
  }

  /* ----- time: everything is a web animation, so it can be paused and cancelled ----- */
  anim(target, frames, ms, more) {
    if (this.instant) return Promise.resolve();
    const a = target.animate(frames, { duration: ms, fill: 'both', ...more });
    this.anims.add(a);
    if (this.paused) a.pause();
    return a.finished.then(() => { this.anims.delete(a); }, () => { this.anims.delete(a); throw STOP; });
  }
  sleep(ms) { return this.anim(this.clock, [{ opacity: 0 }, { opacity: 0 }], ms); }
  stop() {
    this.run++;
    this.paused = false;
    for (const a of [...this.anims]) a.cancel();
    this.anims.clear();
    this.over.querySelectorAll('.mv').forEach(m => m.remove());
  }
  pause() { this.paused = true; for (const a of this.anims) a.pause(); }
  resume() { this.paused = false; for (const a of this.anims) a.play(); }

  /* ----- playing what happens ----- */
  async play(items, run = this.run) {
    for (const it of items || []) {
      if (run !== this.run) throw STOP;
      if (it.all) await Promise.all(it.all.map(x => this.play([x], run)));
      else if (it.seq) await this.play(it.seq, run);
      else if (it.go) await this.send(it, run);
      else if (it.set) { this.set(it.set); await this.sleep(it.ms ?? 450); }
      else if (it.wait) await this.sleep(it.wait);
      else if (it.type) await this.typeLine(it, run);
      else if (it.out) { this.addLine(it.out, { o: it.text }); await this.sleep(500); }
    }
  }

  addLine(id, line) {
    this.state[id] = { ...this.state[id], lines: [...(this.state[id]?.lines || []), line] };
    this.paintNode(this.nodes[id], this.state[id]);
    return line;
  }

  async typeLine(it, run) {
    if (calm.matches || this.instant) { this.addLine(it.type, { c: it.text }); return this.sleep(500); }
    const line = this.addLine(it.type, { c: '' });
    for (let i = 0; i < it.text.length; i += 2) {
      line.c = it.text.slice(0, i + 2);
      this.paintNode(this.nodes[it.type], this.state[it.type]);
      await this.sleep(34);
      if (run !== this.run) throw STOP;
    }
    await this.sleep(300);
  }

  hit(id) {
    const { n, e } = this.nodes[id];
    if (calm.matches || n.k === 'slab' || n.k === 'zone') return;
    this.anim(e, [{ scale: 1 }, { scale: 1.07 }, { scale: 1 }], 340, { fill: 'none' }).catch(() => {});
  }
  shake(id) {
    if (calm.matches) return;
    this.anim(this.nodes[id].e, [0, -6, 6, -4, 4, 0].map(x => ({ translate: `${x}px 0` })), 420, { fill: 'none' }).catch(() => {});
  }

  async send(it, run) {
    const ids = it.go, end = ids.length - 1;
    const m = this.over.appendChild(el('div', `mv ${it.kind}${it.label ? '' : ' dot'}`, it.label || ''));
    const half = m.offsetWidth / 2 + 3, W = this.host.clientWidth;
    const at = ([x, y]) => `translate(${clamp(x, half, W - half)}px,${y}px) translate(-50%,-50%)`;
    let from = null;
    try {
      for (let i = 0; i < end; i++) {
        const last = i === end - 1;
        let pts = this.route(ids[i], ids[i + 1]);
        if (from) pts = [from, ...pts];
        if (last && it.end === 'lose') pts = this.cut(pts, it.at || 0.55);
        await this.glide(m, pts, at, !it.label);
        if (run !== this.run) throw STOP;
        from = pts[pts.length - 1];
        if (!(last && it.end)) this.hit(ids[i + 1]);
      }
      if (it.end) {
        m.classList.add('failed');
        if (it.end === 'drop') this.shake(ids[end]);
        await this.anim(m, calm.matches ? [{ opacity: 1 }, { opacity: 1 }]
          : [{ translate: '0 0', opacity: 1 }, { translate: '0 0', opacity: 1, offset: 0.45 }, { translate: '0 30px', opacity: 0 }], 1150);
      } else await this.anim(m, [{ opacity: 1 }, { opacity: 0 }], 160);
    } finally { m.remove(); }
  }

  glide(m, pts, at, quick) {
    const len = pts.map((p, i) => (i ? Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]) : 0));
    const total = len.reduce((a, b) => a + b, 0) || 1;
    if (calm.matches || this.instant) { // no movement: show the parcel half way
      m.style.transform = at(this.cut(pts, 0.5).pop());
      return this.sleep(900);
    }
    let sum = 0;
    const frames = pts.map((p, i) => ({ transform: at(p), offset: i === pts.length - 1 ? 1 : (sum += len[i]) / total }));
    return this.anim(m, frames, quick ? 260 + total * 1.5 : Math.min(460 + total * 2.4, 2100), { easing: 'ease-in-out' });
  }

  cut(pts, part) { // the first part of a path
    const out = [pts[0]];
    let left = part * pts.reduce((s, p, i) => (i ? s + Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]) : 0), 0);
    for (let i = 1; i < pts.length; i++) {
      const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], d = Math.hypot(x1 - x0, y1 - y0);
      if (d >= left) { const t = d ? left / d : 0; out.push([x0 + (x1 - x0) * t, y0 + (y1 - y0) * t]); return out; }
      out.push(pts[i]);
      left -= d;
    }
    return out;
  }
}

/* ---------- Player ---------- */
const GLYPH = {
  back: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M13 4 6 10l7 6z"/></svg>',
  next: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="m7 4 7 6-7 6z"/></svg>',
  play: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 3v14l12-7z"/></svg>',
  pause: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 3h4v14H5zM11 3h4v14h-4z"/></svg>',
  again: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 4a6 6 0 1 0 6 6h-2.2A3.8 3.8 0 1 1 10 6.2V9l5-4-5-4z"/></svg>'
};

class Player {
  constructor(root, scene, start = 0) {
    this.scene = scene;
    this.auto = false;
    root.innerHTML = `
      <ol class="steps" aria-live="polite">${scene.steps.map((s, i) => `
        <li><button type="button" data-i="${i}"><i>${i + 1}</i><b>${s.t}</b></button><p>${s.d}</p></li>`).join('')}
      </ol>
      <div class="stage" role="img" aria-label="${esc(scene.alt)}"></div>
      <div class="ctl">
        <button type="button" class="btn" data-do="back">${GLYPH.back}Back</button>
        <button type="button" class="btn" data-do="play"></button>
        <button type="button" class="btn icon" data-do="again" aria-label="Replay this step">${GLYPH.again}</button>
        <button type="button" class="btn main" data-do="next">Next${GLYPH.next}</button>
        <div class="seg" aria-hidden="true">${scene.steps.map((_, i) => `<i data-i="${i}"></i>`).join('')}</div>
      </div>`;
    this.root = root;
    this.items = [...root.querySelectorAll('.steps li')];
    this.segs = [...root.querySelectorAll('.seg i')];
    this.btn = Object.fromEntries([...root.querySelectorAll('[data-do]')].map(b => [b.dataset.do, b]));
    this.stage = new Stage(root.querySelector('.stage'), scene);
    root.addEventListener('click', e => {
      const t = e.target.closest('[data-i],[data-do]');
      if (!t) return;
      if (t.dataset.i) return this.pick(+t.dataset.i);
      ({ back: () => this.pick(this.i - 1), next: () => this.pick(this.i + 1), again: () => this.pick(this.i), play: () => this.toggle() })[t.dataset.do]();
    });
    root.addEventListener('keydown', e => {
      const by = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (!by) return;
      e.preventDefault();
      this.pick(this.i + by);
      if (e.target.closest('.steps')) this.items[this.i].firstChild.focus({ preventScroll: true }); // the old title may be hidden now
    });
    this.show(clamp(start, 0, scene.steps.length - 1));
  }

  destroy() { this.stage.destroy(); }
  pick(i) {
    if (i < 0 || i >= this.items.length) return;
    this.auto = false;
    this.show(i);
    // on a small screen the player is taller than the window: start again at the text, right under the top bar
    const r = this.root.getBoundingClientRect();
    if (matchMedia('(max-width:1039px)').matches && (r.top < 60 || r.bottom > innerHeight)) {
      this.root.querySelector('.steps').scrollIntoView({ block: 'start', behavior: calm.matches ? 'auto' : 'smooth' });
    }
  }

  toggle() {
    if (this.auto) { this.auto = false; this.stage.pause(); return this.label(); }
    this.auto = true;
    if (this.stage.paused) { this.stage.resume(); return this.label(); }
    const last = this.i === this.items.length - 1;
    if (this.playing && !last) return this.label(); // this step is still moving: go on from here
    this.show(last ? 0 : this.i + 1);
  }

  label() {
    this.btn.play.innerHTML = this.auto ? `${GLYPH.pause}Pause` : `${GLYPH.play}Play all`;
    this.btn.back.disabled = this.i === 0;
    this.btn.next.disabled = this.i === this.items.length - 1;
  }

  async show(i) {
    const { stage, scene } = this, step = scene.steps[i];
    stage.stop();
    this.i = i;
    this.playing = true;
    this.items.forEach((li, j) => { li.classList.toggle('now', j === i); li.firstChild.setAttribute('aria-current', j === i ? 'step' : 'false'); });
    this.segs.forEach((s, j) => { s.className = j < i ? 'past' : j === i ? 'now' : ''; });
    this.label();
    stage.state = stateBefore(scene, i);
    merge(stage.state, step.set);
    stage.paint();
    const run = stage.run, words = step.d.split(/\s+/).length, began = performance.now();
    try {
      await stage.sleep(350);
      await stage.play(step.play, run);
      if (run !== stage.run) return;
      if (this.auto && i < this.items.length - 1) {
        await stage.sleep(Math.max(1400, words * 290 - (performance.now() - began))); // time to finish reading
        if (run === stage.run && this.auto) this.show(i + 1);
        return;
      }
      this.playing = false;
      this.auto = false;
      this.label();
    } catch (e) { if (e !== STOP) throw e; }
  }
}
