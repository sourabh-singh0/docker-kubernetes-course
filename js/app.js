'use strict';
/* Pages, quizzes and progress. */
{
  const main = document.getElementById('main'), menu = document.getElementById('menu');
  const KEY = 'learn-docker-kubernetes-1';
  let S = { done: {}, quiz: {}, last: '' };
  try { S = { ...S, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { /* no storage: progress lasts until the page closes */ }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { /* same */ } };
  const byId = Object.fromEntries(LESSONS.map(l => [l.id, l]));
  const isDone = l => !!S.done[l.id];
  const can = (paint, cls = '') => `<i class="can p-${paint} ${cls}"></i>`;
  const live = []; // drawings and labs on the current page, to stop when it changes

  /* ----- small pieces ----- */
  const block = (name, text) => `
    <div class="cmd"><header><span>${name}</span><button type="button" data-copy>Copy</button></header><pre>${esc(text.replace(/^\n|\n\s*$/g, ''))}</pre></div>`;
  const table = t => `
    <section><h2>${t.title}</h2>${t.text ? `<p style="margin-bottom:14px;max-width:74ch">${t.text}</p>` : ''}
      <table class="stack"><thead><tr>${t.head.map(h => `<th>${h}</th>`).join('')}</tr></thead>
      <tbody>${t.rows.map(r => `<tr>${r.map((c, i) => (i ? `<td data-l="${t.head[i]}">${c}</td>` : `<th scope="row">${c}</th>`)).join('')}</tr>`).join('')}</tbody></table></section>`;
  const points = (list, cls, paint) => `<ul class="points ${cls} p-${paint}">${list.map(p => `<li>${p}</li>`).join('')}</ul>`;

  /* ----- one lesson ----- */
  function lessonPage(L) {
    const i = LESSONS.indexOf(L), P = PARTS[L.part], mates = LESSONS.filter(l => l.part === L.part);
    const prev = LESSONS[i - 1], next = LESSONS[i + 1];
    main.innerHTML = `
    <section class="band watch">
      <div class="intro"><div class="where">${can(P.paint)}<span>${P.title}, lesson ${mates.indexOf(L) + 1} of ${mates.length}</span></div>
      <h1 tabindex="-1">${L.h}</h1><p>${L.lead}</p></div>
      <div class="player"></div>
    </section>
    <section class="band"><div class="read">
      ${L.lab ? '<section class="lab"></section>' : ''}
      <div class="pair">
        <section><h2>What to remember</h2>${points(L.remember, '', P.paint)}</section>
        <section><h2>New words</h2><dl class="words">${L.words.map(([t, d]) => `<div><dt>${t}</dt><dd>${d}</dd></div>`).join('')}</dl></section>
      </div>
      ${L.when ? `<div class="pair"><section><h2>Use it when</h2>${points(L.when.use, '', P.paint)}</section><section><h2>Do not use it when</h2>${points(L.when.skip, 'no', P.paint)}</section></div>` : ''}
      ${(L.tables || []).map(table).join('')}
      ${L.doit ? `<section><h2>${L.doit.title || 'Try it on your computer'}</h2>${L.doit.text ? `<p style="margin-bottom:18px;max-width:74ch">${L.doit.text}</p>` : ''}
        <ol class="do">${L.doit.steps.map(s => `<li>${s.p ? `<p>${s.p}</p>` : ''}${s.file ? block(s.file, s.text) : ''}${s.cmd ? block('Terminal', s.cmd) : ''}${s.see ? `<p class="see">${s.see}</p>` : ''}</li>`).join('')}</ol></section>` : ''}
      ${(L.notes || []).map(n => `<aside class="note"><h3>${n.t}</h3>${[].concat(n.d).map(p => `<p>${p}</p>`).join('')}</aside>`).join('')}
    </div></section>
    <section class="band quiz"></section>
    <nav class="band turn" aria-label="Previous and next lesson"><div>
      ${prev ? `<a href="#${prev.id}"><span>Previous lesson</span><b>${prev.title}</b></a>` : '<a href="#start"><span>Back to</span><b>All lessons</b></a>'}
      ${next ? `<a class="on" href="#${next.id}"><span>Next lesson</span><b>${next.title}</b></a>` : '<a class="on" href="#start"><span>Back to</span><b>All lessons</b></a>'}
    </div></nav>`;
    const step = HOT?.id === L.id ? HOT.step : 0;
    HOT = null;
    const player = new Player(main.querySelector('.player'), L.scene, step);
    live.push(player);
    current = { id: L.id, player };
    if (L.lab) { const lab = LABS[L.lab](main.querySelector('.lab')); if (lab) live.push(lab); }
    quiz(main.querySelector('.quiz'), L, next);
    S.last = L.id;
    save();
  }

  /* ----- quiz ----- */
  const hash = s => [...s].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0, 2166136261);
  const shuffle = (n, seed) => {
    const a = Array.from({ length: n }, (_, i) => i);
    for (let i = n - 1; i > 0; i--) {
      seed = (Math.imul(seed ^ (seed >>> 15), 2246822519) + 374761393) >>> 0;
      const j = ((seed ^ (seed >>> 13)) >>> 0) % (i + 1);
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  const kindOf = q => (q.a ? 'one' : q.order ? 'order' : 'many');
  const isRight = (q, p) => {
    if (q.a) return p[0] === 0;
    if (q.order) return p.every((v, i) => v === i);
    return p.length === q.many.length && p.every(v => v < q.many.length);
  };

  function quiz(root, L, next) {
    const st = S.quiz[L.id] ||= { t: 0, a: [] };
    const pass = Math.ceil(L.quiz.length * 0.75);
    root.innerHTML = `
      <div><h2>Quiz: ${L.title.toLowerCase().startsWith('quiz') ? L.title : 'check what you learned'}</h2><p>${L.quiz.length} questions. ${pass} right answers finish the lesson.</p></div>
      <div class="cards">${L.quiz.map((_, i) => `<div class="q" role="group" aria-labelledby="q${i}"></div>`).join('')}</div>
      <div class="end" role="status"></div>`;
    const cards = [...root.querySelectorAll('.q')], end = root.querySelector('.end');

    const draw = i => {
      const q = L.quiz[i], kind = kindOf(q), s = st.a[i] ||= { p: [], d: false };
      const items = q.a || q.order || [...q.many, ...q.not];
      let order = shuffle(items.length, hash(L.id + i) + st.t * 7919);
      if (kind === 'order' && order.every((v, k) => v === k)) order.reverse();
      if (kind === 'order' && s.d) order = items.map((_, k) => k); // show the right order at the end
      const right = s.d && isRight(q, s.p);
      const opt = k => {
        const at = s.p.indexOf(k), good = kind === 'one' ? k === 0 : kind === 'many' ? k < q.many.length : at === k;
        let cls = '', mark = '', note = '';
        if (kind === 'order') mark = s.d ? k + 1 : at >= 0 ? at + 1 : '';
        else if (!s.d && at >= 0) mark = '✓';
        if (s.d) {
          if (good) { cls = 'yes'; if (kind !== 'order') mark = '✓'; if (kind === 'many' && at < 0) note = 'You missed this'; else if (kind === 'one' && at < 0) note = 'Right answer'; }
          else if (at >= 0) { cls = 'no'; if (kind !== 'order') { mark = '×'; note = 'Your answer'; } else note = `You said ${at + 1}`; }
        }
        return `<button type="button" class="opt ${kind} ${cls}" data-k="${k}" ${s.d ? 'disabled' : `aria-pressed="${at >= 0}"`}><i aria-hidden="true">${mark}</i><span>${items[k]}</span>${note ? `<em>${note}</em>` : ''}</button>`;
      };
      const hint = { one: '', many: 'Choose every right answer.', order: 'Tap them in the right order.' }[kind];
      cards[i].innerHTML = `
        <h3 id="q${i}">${q.q}</h3>${hint ? `<p>${hint}</p>` : ''}
        <div class="opts">${order.map(opt).join('')}</div>
        ${kind !== 'one' && !s.d ? `<button type="button" class="btn" data-check ${s.p.length && (kind === 'many' || s.p.length === items.length) ? '' : 'disabled'}>Check answer</button>` : ''}
        ${s.d ? `<p class="why ${right ? '' : 'no'}" tabindex="-1"><b>${right ? 'Right.' : 'Not quite.'}</b>${q.why}</p>` : ''}`;
    };

    const finish = () => {
      const all = L.quiz.every((_, i) => st.a[i]?.d);
      if (!all) { end.innerHTML = `<p>${L.quiz.filter((_, i) => st.a[i]?.d).length} of ${L.quiz.length} answered</p>`; return; }
      const right = L.quiz.filter((q, i) => isRight(q, st.a[i].p)).length, passed = right >= pass;
      if (passed && right > (S.done[L.id] || 0)) S.done[L.id] = right;
      end.innerHTML = `<p>${right} of ${L.quiz.length} right. ${passed ? (right === L.quiz.length ? 'Perfect. Lesson finished.' : 'Lesson finished.') : `You need ${pass} to finish. Watch the animation again, then try once more.`}</p>
        <button type="button" class="btn ${passed ? '' : 'main'}" data-again>Try the quiz again</button>
        ${passed ? `<a class="btn main" href="#${next ? next.id : 'start'}">${next ? 'Next lesson' : 'Back to all lessons'}</a>` : ''}`;
      bar();
    };

    root.onclick = e => {
      if (e.target.closest('[data-again]')) {
        st.t++; st.a = []; save();
        cards.forEach((_, i) => draw(i)); finish();
        root.scrollIntoView({ behavior: calm.matches ? 'auto' : 'smooth' });
        return;
      }
      const b = e.target.closest('[data-k],[data-check]');
      if (!b) return;
      const i = cards.indexOf(b.closest('.q')), q = L.quiz[i], s = st.a[i], kind = kindOf(q);
      if (b.dataset.k) {
        const k = +b.dataset.k, at = s.p.indexOf(k);
        if (kind === 'one') { s.p = [k]; s.d = true; } else if (at >= 0) s.p.splice(at, 1); else s.p.push(k);
      } else s.d = true;
      save(); draw(i); finish(); save();
      (s.d ? cards[i].querySelector('.why') : cards[i].querySelector(`[data-k="${b.dataset.k}"]`))?.focus({ preventScroll: true });
    };
    cards.forEach((_, i) => draw(i));
    finish();
  }

  /* ----- first page ----- */
  function homePage() {
    const n = LESSONS.filter(isDone).length;
    const next = LESSONS.find(l => !isDone(l)), all = !next;
    main.innerHTML = `
    <section class="band hero"><div>
      <h1 tabindex="-1">Learn Docker and Kubernetes, starting from how computers talk</h1>
      <p>${all ? `You finished all ${LESSONS.length} lessons, and the ship is full. Come back whenever you want to look something up.`
        : `${LESSONS.length} short lessons in simple English. Every lesson has an animation that you control step by step, and ends with a quiz. Pass a quiz and its container is loaded onto the ship.`}</p>
      <div class="btns"><a class="btn main" href="#${all ? 'words' : next.id}">${all ? 'Look up a word' : n ? `Continue: ${next.title}` : 'Start the first lesson'}</a></div></div>
      ${harbour(LESSONS, isDone)}
    </section>
    ${PARTS.map((P, p) => {
      const list = LESSONS.filter(l => l.part === p);
      return `<section class="band part"><div>
        <div><i class="can big p-${P.paint}"></i><h2>${P.title}</h2><p>${P.text}</p><p>${list.filter(isDone).length} of ${list.length} lessons finished</p></div>
        <ul class="index">${list.map(l => `<li><a href="#${l.id}">${can(P.paint, isDone(l) ? '' : 'todo')}<b>${l.title}</b><span>${l.sum}</span>${isDone(l) ? `<em>Quiz ${S.done[l.id]}/${l.quiz.length}</em>` : ''}</a></li>`).join('')}</ul>
      </div></section>`;
    }).join('')}`;
  }

  /* ----- all the words ----- */
  function wordsPage() {
    const all = LESSONS.flatMap(l => l.words.map(([t, d]) => ({ t, d, l }))).sort((a, b) => a.t.localeCompare(b.t, 'en', { sensitivity: 'base' }));
    main.innerHTML = `<section class="band"><h1 tabindex="-1">All the words</h1>
      <p style="margin-top:10px">Every new word in the course, with a link to the lesson that explains it.</p>
      <input class="find" id="find" type="search" placeholder="Search, for example: port" aria-label="Search the words" autocomplete="off">
      <dl class="gloss"></dl></section>`;
    const list = main.querySelector('.gloss'), find = main.querySelector('#find');
    const show = () => {
      const f = find.value.trim().toLowerCase();
      const hits = all.filter(w => `${w.t} ${w.d}`.toLowerCase().includes(f));
      list.innerHTML = hits.map(w => `<div><dt>${w.t}</dt><dd>${w.d} <a href="#${w.l.id}">${w.l.title}</a></dd></div>`).join('') || '<div><dd>No word matches. Try a shorter search.</dd></div>';
    };
    find.oninput = show;
    show();
  }

  /* ----- frame around the pages ----- */
  let current = null, HOT = null;
  function bar() {
    const n = LESSONS.filter(isDone).length;
    const p = document.querySelector('.prog');
    p.style.setProperty('--p', `${100 * n / LESSONS.length}%`);
    p.lastElementChild.innerHTML = `${n} of ${LESSONS.length}<span class="long"> finished</span>`;
    menu.querySelector('div').innerHTML = PARTS.map((P, i) => `<section><h3>${can(P.paint)}${P.title}</h3><ul>${LESSONS.filter(l => l.part === i).map(l =>
      `<li><a href="#${l.id}" ${current?.id === l.id ? 'aria-current="page"' : ''}>${l.title}<em>${isDone(l) ? `${S.done[l.id]}/${l.quiz.length}` : ''}</em></a></li>`).join('')}</ul></section>`).join('');
  }
  function show() {
    live.splice(0).forEach(x => x.destroy());
    current = null;
    if (menu.open) menu.close();
    const id = location.hash.slice(1), L = byId[id];
    if (L) lessonPage(L); else if (id === 'words') wordsPage(); else homePage();
    document.title = L ? `${L.title} | Learn Docker and Kubernetes` : 'Learn Docker and Kubernetes';
    bar();
    scrollTo(0, 0);
    if (show.moved) main.querySelector('h1')?.focus({ preventScroll: true });
    show.moved = true;
  }

  document.addEventListener('click', async e => {
    const c = e.target.closest('[data-copy]');
    if (!c) return;
    try { await navigator.clipboard.writeText(c.closest('.cmd').querySelector('pre').textContent); c.textContent = 'Copied'; }
    catch { getSelection().selectAllChildren(c.closest('.cmd').querySelector('pre')); c.textContent = 'Selected'; }
    setTimeout(() => { c.textContent = 'Copy'; }, 1800);
  });
  document.getElementById('open').onclick = () => { menu.showModal(); menu.querySelector('[aria-current]')?.scrollIntoView({ block: 'center' }); };
  menu.onclick = e => { if (e.target === menu || e.target.closest('[data-close],a')) menu.close(); };
  addEventListener('hashchange', show);

  // when a new version of the page arrives, come back to the same step
  const hot = window.claude?.hot;
  hot?.snapshot?.(() => (current ? { id: current.id, step: current.player.i } : {}));
  if (hot?.ready) hot.ready(d => { HOT = d; show(); }); else { HOT = hot?.data; show(); }
}
