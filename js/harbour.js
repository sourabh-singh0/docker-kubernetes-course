'use strict';
/* The picture on the first page: a port where every lesson is a container.
   Lessons still to do wait on the quay. Finished lessons are loaded on the ship. */
function harbour(lessons, done) {
  const W = 62, H = 27, ROWS = 6, COLS = Math.ceil(lessons.length / ROWS);
  const box = (x, y, paint, extra = '') =>
    `<g ${extra}><rect x="${x}" y="${y}" width="${W}" height="${H}" rx="2" fill="var(--${paint})"/><rect x="${x}" y="${y}" width="${W}" height="${H}" rx="2" fill="url(#ribs)"/><path d="M${x} ${y + 1.5}h${W}" stroke="#fff" stroke-opacity=".5" stroke-width="3"/><path d="M${x} ${y + H - 2}h${W}" stroke="#0c2630" stroke-opacity=".28" stroke-width="4"/></g>`;
  const slot = (i, left, bottom) => [left + (i % COLS) * (W + 3), bottom - (Math.floor(i / COLS) + 1) * H];
  const next = lessons.find(l => !done(l));
  let quay = '', deck = '', q = 0, d = 0;
  for (const l of lessons) {
    if (l === next) continue; // this one hangs on the crane
    const paint = PARTS[l.part].paint;
    if (done(l)) { const [x, y] = slot(d++, 934, 424); deck += box(x, y, paint); }
    else { const [x, y] = slot(q++, 22, 470); quay += `<a href="#${l.id}" tabindex="-1"><title>${l.title}</title>${box(x, y, paint)}</a>`; }
  }
  for (let i = d; i < lessons.length; i++) {
    const [x, y] = slot(i, 934, 424);
    deck += `<rect x="${x + 2}" y="${y + 2}" width="${W - 4}" height="${H - 4}" rx="2" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="1.5" stroke-dasharray="4 4"/>`;
  }
  const windows = (x, y, n, m) => Array.from({ length: n * m }, (_, i) => `<rect x="${x + (i % n) * 15}" y="${y + Math.floor(i / n) * 22}" width="9" height="11" rx="1" fill="var(--glass)"/>`).join('');
  return `
<svg class="port" viewBox="0 0 1440 600" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
  <defs>
    <pattern id="ribs" width="8" height="8" patternUnits="userSpaceOnUse"><path d="M1 0v8" stroke="#0c2630" stroke-opacity=".2" stroke-width="1.7"/><path d="M2.6 0v8" stroke="#fff" stroke-opacity=".3" stroke-width="1.2"/></pattern>
    <linearGradient id="water" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--w1)"/><stop offset="1" stop-color="var(--w2)"/></linearGradient>
    <linearGradient id="hull" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#17455a"/><stop offset="1" stop-color="#0c2630"/></linearGradient>
  </defs>
  <style>.port{--w1:light-dark(#3aa3bd,#0b4a5e);--w2:light-dark(#00627d,#002a37);--hill:light-dark(#7dc3cf,#0a3645);--hill2:light-dark(#a6dbe0,#0c4153);--sun:light-dark(#ffe28a,#f6f1d6);--glass:light-dark(#0c2630,#ffd866);--pier:light-dark(#e7ece6,#33525c);--pier2:light-dark(#b4c3c3,#1b3640);--pier3:light-dark(#95a9ab,#142b34)}</style>
  <circle cx="1130" cy="246" r="82" fill="var(--sun)"/>
  <path d="M380 402c90-62 190-74 300-40 70-50 190-62 280-14 110-44 260-40 480 20v40H380z" fill="var(--hill2)"/>
  <path d="M0 404c120-34 260-40 420-8 150-46 330-34 470 2 160-40 340-32 550 6v20H0z" fill="var(--hill)"/>
  <rect y="404" width="1440" height="196" fill="url(#water)"/>
  <g stroke="#fff" stroke-linecap="round" stroke-width="3" stroke-opacity=".34"><path d="M790 446h46M884 566h84M1010 584h140M800 520h34M1230 572h96M812 584h40M770 478h30"/></g>
  <g class="tug"><path d="M812 447h72l-9 21h-56z" fill="var(--red)"/><path d="M828 447v-18h26v18z" fill="#fff"/><path d="M833 433h7v7h-7zM843 433h7v7h-7z" fill="var(--glass)"/><path d="M859 447v-24h9v24z" fill="#0c2630"/></g>
  <!-- ship -->
  <path d="M1384 424V262h56v162z" fill="#fff"/><path d="M1384 262h16v162h-16z" fill="#0c2630" fill-opacity=".12"/><path d="M1370 262h70v-16h-70z" fill="var(--red)"/>${windows(1398, 282, 3, 6)}
  <path d="M1408 246v-44M1396 214h24" stroke="#0c2630" stroke-width="5"/>
  ${deck}
  <path d="M874 392c22 0 30 32 52 32h514v132H934c-34-34-52-92-60-164z" fill="url(#hull)"/>
  <path d="M912 508h528v48H934c-9-14-16-30-22-48z" fill="var(--red)"/>
  <path d="M874 392c22 0 30 32 52 32h514v7H924c-20 0-30-22-49-27z" fill="#fff" fill-opacity=".85"/>
  <circle cx="918" cy="456" r="6" fill="#0c2630"/><path d="M918 456v30" stroke="#0c2630" stroke-width="5"/>
  <path d="M890 556h550v8H902z" fill="#fff" fill-opacity=".35"/>
  <!-- quay -->
  <path d="M0 470h772v130H0z" fill="var(--pier2)"/><path d="M0 470h772v20H0z" fill="var(--pier)"/><path d="M700 490h72v110h-72z" fill="var(--pier3)"/>
  <g fill="#0c2630"><circle cx="736" cy="520" r="13"/><circle cx="736" cy="566" r="13"/></g><g fill="var(--pier3)"><circle cx="736" cy="520" r="5"/><circle cx="736" cy="566" r="5"/></g>
  <path d="M0 490h700" stroke="var(--yellow)" stroke-width="7" stroke-dasharray="26 18"/>
  ${quay}
  <!-- crane -->
  <g stroke="#0c2630" stroke-width="3" fill="none"><path d="M640 104 486 214M640 104l250 112M640 104l452 114"/></g>
  <g fill="var(--red)"><path d="M596 222h16v248h-16zM704 222h16v248h-16zM596 330h124v13H596zM462 212h656v16H462z"/><path d="M632 100h16l24 114h-16l-16-78-16 78h-16z"/></g>
  <path d="m612 343 92 127M704 343l-92 127" stroke="var(--red)" stroke-width="8"/>
  <path d="M462 226h656M604 222v248M712 222v248" stroke="#0c2630" stroke-opacity=".28" stroke-width="5"/>
  <path d="M494 182h84v32h-84z" fill="#fff"/><path d="M494 182h18v32h-18z" fill="#0c2630" fill-opacity=".14"/><path d="M520 190h14v12h-14zM544 190h14v12h-14z" fill="var(--glass)"/>
  <path d="M590 462h28v8h-28zM698 462h28v8h-28z" fill="#0c2630"/>
  <g class="trolley"><path d="M668 226h50v13h-50z" fill="#0c2630"/><path d="M682 239h24v16h-24z" fill="#fff"/><path d="M684 243h20v7h-20z" fill="var(--glass)"/>
    <g class="hoist"><path d="M676 120v206M710 120v206" stroke="#0c2630" stroke-width="2.5"/><path d="M660 324h66v7h-66z" fill="#0c2630"/>${next ? box(662, 331, PARTS[next.part].paint) : ''}</g></g>
  <path d="M668 226h50v13h-50z" fill="none"/>
  <g fill="none" stroke="var(--ink)" stroke-width="3" stroke-linecap="round" stroke-opacity=".7"><path d="M1016 96q9-10 17 0q9-10 17 0M1074 128q7-8 13 0q7-8 13 0M944 142q6-7 11 0q6-7 11 0"/></g>
</svg>`;
}
