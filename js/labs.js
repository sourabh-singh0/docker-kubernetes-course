'use strict';
/* Small experiments under the animation. LABS.name(root) fills an empty box.
   It may return { destroy() }, which runs when the reader leaves the page.   */
{
const { dev, crate, pod, bar, slab, list, tank, go, back, drop, all, seq, put, wait, say, ok, bad, busy, clear } = Kit;

/* title, text, a drawing (if there is one), a box for buttons, and one line that says what happened */
function open(root, title, text, scene) {
  root.innerHTML = `<h2>${title}</h2><p>${text}</p>${scene ? '<div class="stage"></div>' : ''}<div class="box"></div><div class="said" role="status"></div>`;
  const said = root.querySelector('.said');
  const stage = scene && new Stage(root.querySelector('.stage'), { steps: [], ...scene });
  const timers = new Set();
  return {
    stage, box: root.querySelector('.box'),
    tell(html, good) { said.innerHTML = html; said.classList.toggle('good', !!good); },
    async play(...items) { // stops what is running. true when it came to the end
      stage.stop();
      try { await stage.play(items); return true; } catch (e) { if (e === STOP) return false; throw e; }
    },
    later(ms, f) { const t = setTimeout(() => { timers.delete(t); f(); }, ms); timers.add(t); return t; },
    forget() { timers.forEach(clearTimeout); timers.clear(); },
    destroy() { this.forget(); stage?.destroy(); }
  };
}
const btn = (key, text, o = {}) => `<button type="button" class="btn ${o.main ? 'main' : ''}" data-b="${key}" ${o.on === undefined ? '' : `aria-pressed="${o.on}"`} ${o.off ? 'disabled' : ''}>${text}</button>`;
const onButton = (box, f) => { box.addEventListener('click', e => { const b = e.target.closest('[data-b]'); if (b) f(b.dataset.b, b); }); };
/* draw again without losing the keyboard focus */
const redraw = (box, html) => {
  const key = box.contains(document.activeElement) && document.activeElement.dataset.b;
  box.innerHTML = html;
  if (key) box.querySelector(`[data-b="${key}"]`)?.focus();
};
const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

/* ---------- IP addresses: how big is a network? ---------- */
LABS.subnet = root => {
  const L = open(root, 'Try it: how big is the network?', 'Move the slider to change the number after the slash. The yellow bits are the network. The white bits are free for devices.');
  const ME = '192.168.1.10', OTHERS = ['192.168.1.77', '192.168.1.200', '192.168.2.5', '192.168.77.1', '10.0.5.20'];
  const num = ip => ip.split('.').reduce((n, p) => n * 256 + +p, 0);
  const text = n => [24, 16, 8, 0].map(s => Math.floor(n / 2 ** s) % 256).join('.');
  L.box.innerHTML = `
    <div class="bits" aria-hidden="true">${ME.split('.').map(p => `<div><b>${p}</b><span>${'<i></i>'.repeat(8)}</span></div>`).join('')}</div>
    <div class="tools"><label><code class="big"></code><input type="range" min="16" max="30" value="24" aria-label="Number after the slash"></label></div>
    <ul class="checks"></ul>`;
  const slider = L.box.querySelector('input'), bits = [...L.box.querySelectorAll('.bits i')];
  const show = () => {
    const p = +slider.value, size = 2 ** (32 - p), net = Math.floor(num(ME) / size) * size;
    L.box.querySelector('.big').textContent = `${ME}/${p}`;
    bits.forEach((b, i) => b.classList.toggle('net', i < p));
    L.box.querySelector('.checks').innerHTML = OTHERS.map(ip => {
      const same = num(ip) >= net && num(ip) < net + size;
      return `<li class="${same ? 'yes' : ''}"><code>${ip}</code><span>${same ? 'Same network. Send it directly' : 'Another network. Give it to the router'}</span></li>`;
    }).join('');
    L.tell(`The network is <code>${text(net)}/${p}</code>. It goes from <code>${text(net)}</code> to <code>${text(net + size - 1)}</code>, so it has <b>${size.toLocaleString('en')} addresses</b>.`);
  };
  slider.oninput = show;
  show();
};

/* ---------- Load balancers: break the servers ---------- */
LABS.balancer = root => {
  const L = open(root, 'Try it: break the servers', 'Break one or two servers, turn the health checks off and on, and send customers. How many of them get an answer?', {
    alt: 'Customers, a load balancer and three servers',
    wide: 'users lb s1 | users lb s2 | users lb s3', tall: 'users users users | lb lb lb | s1 s2 s3',
    nodes: [dev('users', 'people', 'Customers'), dev('lb', 'shield', 'Load balancer'), dev('s1', 'server', 'Server 1'), dev('s2', 'server', 'Server 2'), dev('s3', 'server', 'Server 3')],
    wires: ['users-lb', 'lb-s1', 'lb-s2', 'lb-s3']
  });
  const broken = [false, false, false];
  let checks = true;
  const show = () => {
    broken.forEach((b, i) => L.stage.set({ [`s${i + 1}`]: b ? bad('broken') : clear, [`lb-s${i + 1}`]: { cut: b && checks } }));
    redraw(L.box, `<div class="tools">${broken.map((b, i) => btn(i, `${b ? 'Repair' : 'Break'} server ${i + 1}`, { on: b })).join('')}${btn('checks', `Health checks are ${checks ? 'on' : 'off'}`, { on: checks })}${btn('send', 'Send 9 customers', { main: true })}</div>`);
  };
  onButton(L.box, async key => {
    if (key !== 'send') {
      L.stage.stop();
      if (key === 'checks') checks = !checks; else broken[key] = !broken[key];
      show();
      return L.tell(checks ? 'The load balancer asks every server if it is OK. It uses only the good ones.' : 'Without health checks, the load balancer does not know which servers are broken.');
    }
    const pool = [0, 1, 2].filter(i => !(checks && broken[i]));
    const plan = Array.from({ length: 9 }, (_, i) => (pool.length ? pool[i % pool.length] : -1));
    const lost = plan.filter(s => s < 0 || broken[s]).length;
    L.tell('9 customers are on their way...');
    const done = await L.play(all(...plan.map((s, i) => seq(wait(1 + i * 240), s < 0 ? drop('users lb', '') : broken[s] ? drop(`users lb s${s + 1}`, '') : go(`users lb s${s + 1}`, '')))));
    if (!done) return;
    if (!lost) L.tell(broken.some(Boolean) ? 'All 9 customers got an answer, although not every server works. This is what health checks are for.' : 'All 9 customers got an answer. Now break a server.', true);
    else if (broken.every(Boolean)) L.tell('Nobody got an answer. A load balancer cannot help when every server is broken.');
    else L.tell(`${plural(lost, 'customer')} got no answer. The load balancer still sends people to a broken server. Turn the health checks on.`);
  });
  show();
  L.tell('All three servers work.');
  return L;
};

/* ---------- Dockerfile: what is built again? ---------- */
LABS.cache = root => {
  const L = open(root, 'Try it: what is built again?', 'Choose what you changed since the last build. Then try the same change with the other order of the lines.');
  const CHANGES = { none: 'Nothing', code: 'My code', lib: 'A new library', base: 'The base image' };
  const LINES = {
    good: [['FROM node:24-alpine', 3, 'base'], ['WORKDIR /app', 0, ''], ['COPY package*.json ./', 0, 'lib'], ['RUN npm ci --omit=dev', 30, ''], ['COPY . .', 1, 'code lib'], ['CMD ["node", "server.js"]', 0, '']],
    bad: [['FROM node:24-alpine', 3, 'base'], ['WORKDIR /app', 0, ''], ['COPY . .', 1, 'code lib'], ['RUN npm ci --omit=dev', 30, ''], ['CMD ["node", "server.js"]', 0, '']]
  };
  let change = 'code', order = 'good';
  const show = () => {
    const lines = LINES[order], from = lines.findIndex(l => l[2].split(' ').includes(change));
    const again = i => from >= 0 && i >= from;
    const sec = lines.reduce((s, l, i) => s + (again(i) ? l[1] : 0), 0);
    redraw(L.box, `
      <div class="tools" role="group" aria-label="What did you change?"><b>What did you change?</b>${Object.entries(CHANGES).map(([k, t]) => btn(k, t, { on: k === change })).join('')}</div>
      <div class="tools" role="group" aria-label="Order of the lines"><b>Order of the lines</b>${btn('good', 'Libraries first', { on: order === 'good' })}${btn('bad', 'Code first', { on: order === 'bad' })}</div>
      <ol class="build">${lines.map((l, i) => `<li class="${again(i) ? 'new' : ''}"><code>${esc(l[0])}</code><span>${again(i) ? (l[1] ? `built again, ${l[1]} s` : 'built again') : 'from the cache'}</span></li>`).join('')}</ol>`);
    if (from < 0) L.tell('Nothing changed, so every step comes from the cache. The build takes less than a second.', true);
    else L.tell(`The build takes about <b>${plural(sec, 'second')}</b>. ${change === 'code' ? (order === 'good' ? 'Only the last steps are built again. The slow step stays in the cache.' : 'Your code comes before the slow step, so every small change installs all libraries again. This is the mistake that you want to avoid.') : change === 'lib' ? 'A new library must be installed. This is slow, but you do it rarely.' : 'Everything stands on the base image, so everything is built again.'}`, change === 'code' && order === 'good');
  };
  onButton(L.box, key => { if (CHANGES[key]) change = key; else order = key; show(); });
  show();
};

/* ---------- Publish a port: repair the command ---------- */
LABS.publish = root => {
  const L = open(root, 'Try it: open the right door', 'The app in the container listens on port <b>3000</b>. You want to open it at <code>localhost:5001</code>. Port 8080 on your computer is already used by another container.', {
    alt: 'A browser, a door on your computer, and a container',
    wide: 'you door app', tall: 'you | door | app', gapx: '34px',
    nodes: [dev('you', 'laptop', 'Browser', 'localhost:5001'), bar('door', 'closed', '', { cls: 'nic' }), crate('app', 'shop-api', 'port 3000', 'aqua')],
    wires: ['you-door', 'door-app'], init: { door: { off: true }, 'door-app': { hide: true } }
  });
  L.box.innerHTML = `<form class="tools"><code>docker run -p</code><input type="number" min="1" max="65535" value="8080" required aria-label="Port on your computer"><span>:</span><input type="number" min="1" max="65535" value="80" required aria-label="Port in the container"><code>shop-api:1.0</code><button class="btn main">Run</button></form>`;
  const [left, right] = L.box.querySelectorAll('input');
  L.box.firstChild.onsubmit = async e => {
    e.preventDefault();
    const out = +left.value, inside = +right.value;
    L.stage.stop();
    L.stage.set({ door: { off: true, label: 'closed', ...clear }, app: { say: '', ...clear }, you: { say: '' }, 'door-app': { hide: true } });
    if (out === 8080) { L.stage.set({ door: bad('taken') }); return L.tell('<b>Error: port is already allocated.</b> Another container uses the door 8080. Choose a different number on the left.'); }
    L.stage.set({ door: { off: false, label: `door ${out}` }, 'door-app': { hide: false } });
    if (inside !== 3000) {
      L.tell('The container starts. But does it answer?');
      if (await L.play(go('you door', `localhost:${out}`), drop('door app', `port ${inside}`))) L.tell(`The door ${out} is open, but behind it nobody is listening on port ${inside}. The app listens on 3000, so change the number on the <b>right</b>.`);
      return;
    }
    if (!await L.play(go('you door', `localhost:${out}`), go('door app', 'port 3000'), back('app door you', 'Hello from the shop'))) return;
    if (out === 5001) L.tell('It works. <code>-p 5001:3000</code> means: the door 5001 on your computer leads to port 3000 in the container.', true);
    else L.tell(`The app answers at <code>localhost:${out}</code>. That works too, but you wanted <code>localhost:5001</code>. Change the number on the <b>left</b>.`);
  };
  L.tell('Press Run and see what happens. Then change the numbers until it works.');
  return L;
};

/* ---------- Two networks: build the walls ---------- */
LABS.walls = root => {
  const L = open(root, 'Try it: build the walls yourself', 'At the moment all three containers are in the network front. Connect and disconnect them until all three goals are green.', {
    alt: 'Three containers and two networks', wide: 'front front front | web api db | back back back', tall: 'front front front | web api db | back back back', gapy: '40px',
    nodes: [bar('front', 'network front', ''), crate('web', 'web', '', 'yellow'), crate('api', 'api', '', 'aqua'), crate('db', 'db', '', 'pink'), bar('back', 'network back', '', { cls: 'svc' })],
    wires: ['web-front', 'api-front', 'db-front', 'web-back', 'api-back', 'db-back']
  });
  const BOX = ['web', 'api', 'db'], NET = ['front', 'back'];
  const inside = { web: { front: true, back: false }, api: { front: true, back: false }, db: { front: true, back: false } };
  const shared = (a, b) => NET.find(n => inside[a][n] && inside[b][n]);
  const goals = () => [['web can reach api', !!shared('web', 'api')], ['api can reach db', !!shared('api', 'db')], ['web cannot reach db', !shared('web', 'db')]];
  const show = () => {
    for (const c of BOX) for (const n of NET) L.stage.set({ [`${c}-${n}`]: { hide: !inside[c][n] } });
    redraw(L.box, `
      <div class="grid3">${BOX.map(c => `<div role="group" aria-label="${c}"><b>${c}</b>${NET.map(n => btn(`${c} ${n}`, n, { on: inside[c][n] })).join('')}</div>`).join('')}</div>
      <ul class="checks">${goals().map(([t, good]) => `<li class="${good ? 'yes' : ''}"><b>${good ? '✓' : '×'}</b><span>${t}</span></li>`).join('')}</ul>`);
  };
  const call = (a, b) => {
    const n = shared(a, b), own = NET.find(x => inside[a][x]);
    return n ? go(`${a} ${n} ${b}`, '') : own ? drop(`${a} ${own}`, '') : wait(200);
  };
  onButton(L.box, key => {
    const [c, n] = key.split(' ');
    inside[c][n] = !inside[c][n];
    show();
    const g = goals();
    if (g.every(x => x[1])) L.tell('All three goals are green. web and api share one network, api and db share the other. An attacker in web cannot go straight to the database.', true);
    else if (!g[2][1]) L.tell(`web and db are both in the network ${shared('web', 'db')}. So web can reach the database.`);
    else L.tell(`Not yet: ${!g[0][1] ? 'web and api need a network that they share.' : 'api and db need a network that they share.'}`);
    L.play(call('web', 'api'), call('api', 'db'), call('web', 'db'));
  });
  show();
  L.tell('web and db are both in the network front. So web can reach the database.');
  return L;
};

/* ---------- Deployments: try to break it ---------- */
LABS.heal = root => {
  const slot = (n, i) => `p${n}${i}`;
  const L = open(root, 'Try it: can you break this Deployment?', 'Delete Pods, change the number of replicas, or break a node. Watch how the ReplicaSet reacts. You can also tap a Pod to delete it.', {
    alt: 'A Deployment and three nodes with Pods', wide: 'dep dep dep | n1 n2 n3', tall: 'dep dep dep | n1 n2 n3',
    nodes: [bar('dep', 'Deployment web', '', { cls: 'svc' }), ...[1, 2, 3].map(n => slab(`n${n}`, `Node ${n}`, '', [1, 2, 3].map(i => slot(n, i)).join(' '), [1, 2, 3].map(i => slot(n, i)).join(' | '), [1, 2, 3].map(i => pod(slot(n, i), 'web', '', 'yellow', { cls: 'slim' })), { gapx: '8px', gapy: '10px' }))],
    wires: ['dep-n1', 'dep-n2', 'dep-n3'], init: Object.fromEntries([1, 2, 3].flatMap(n => [1, 2, 3].map(i => [slot(n, i), { hide: true }])))
  });
  const LETTERS = 'bcdfghjklmnpqrstvwxz2456789', used = new Set(); // Kubernetes makes Pod names from the same letters
  const newName = () => {
    let name;
    do name = Array.from({ length: 4 }, () => LETTERS[Math.floor(Math.random() * LETTERS.length)]).join(''); while (used.has(name));
    used.add(name);
    return name;
  };
  let want = 3, down = false, pods = [], next, patience;           // two clocks: the next look, and the wait for node 2
  const good = () => pods.filter(p => !p.lost);                    // the ReplicaSet counts these
  const alive = () => good().filter(p => !(down && p.n === 2));    // these really run
  const add = () => { // the node with the fewest Pods gets the next one
    const nodes = [1, 2, 3].filter(n => !(down && n === 2)).map(n => ({ n, free: [1, 2, 3].filter(i => !pods.some(p => p.n === n && p.i === i)) })).filter(x => x.free.length).sort((a, b) => b.free.length - a.free.length);
    if (nodes[0]) pods.push({ n: nodes[0].n, i: nodes[0].free[0], name: newName(), born: true });
  };
  const paint = () => {
    const set = { dep: { sub: `replicas: ${want}, running: ${alive().length}` }, n2: down ? bad('broken') : clear };
    for (const n of [1, 2, 3]) for (const i of [1, 2, 3]) {
      const p = pods.find(x => x.n === n && x.i === i);
      set[slot(n, i)] = p ? { hide: false, sub: p.name, on: !!p.born } : { hide: true, on: false };
    }
    L.stage.set(set);
    pods.forEach(p => { p.born = false; });
    redraw(L.box, `<div class="tools">${btn('less', 'Fewer replicas', { off: want === 0 })}${btn('more', 'More replicas', { off: want === 6 })}${btn('kill', 'Delete a Pod', { off: !alive().length })}${btn('node', down ? 'Repair node 2' : 'Break node 2', { on: down })}</div>`);
  };
  const look = ms => { clearTimeout(next); next = L.later(ms, repair); };
  const repair = () => {
    const have = good().length, run = alive().length;
    if (have === want) {
      if (run < want) L.tell(`Wanted: ${want}, running: ${run}. ${want - run === 1 ? 'The missing Pod is' : 'The missing Pods are'} on node 2, and Kubernetes still waits for this node.`);
      else L.tell(want ? `Wanted: ${want}, running: ${want}. Everything is fine.` : 'You want 0 Pods, so nothing is running. The Deployment is still there.', true);
      return paint();
    }
    if (have < want) { add(); L.tell(`Wanted: ${want}, running: ${run}. The ReplicaSet creates a new Pod.`); }
    else { // a Pod that does not answer goes first
      pods.splice(pods.indexOf(good().find(p => !alive().includes(p)) || good().pop()), 1);
      L.tell(`Wanted: ${want}, but there are ${have} Pods. That is too many, so the ReplicaSet removes one.`);
    }
    paint();
    look(900);
  };
  const react = () => { paint(); look(1100); };
  const kill = p => { if (!p) return; pods.splice(pods.indexOf(p), 1); L.tell(`You deleted the Pod ${p.name}.`); react(); };
  onButton(L.box, key => {
    if (key === 'less') want--;
    if (key === 'more') want++;
    if (key === 'kill') return kill(alive()[used.size % alive().length]);
    if (key === 'node') {
      down = !down;
      clearTimeout(patience);
      if (down) {
        L.tell('Node 2 does not answer. Kubernetes waits about 5 minutes, because the node might come back. Here we wait 5 seconds.');
        patience = L.later(5000, () => { pods.forEach(p => { if (p.n === 2) p.lost = true; }); repair(); });
        return paint();
      }
      L.tell(pods.some(p => p.lost) ? 'Node 2 is back. New Pods may run there again. The Pods on the other nodes do not move back.' : 'Node 2 is back in time, so its Pods simply go on.');
      pods = good();
      paint();
      return look(2600);
    }
    react();
  });
  root.querySelector('.stage').addEventListener('click', e => {
    const id = e.target.closest('.pod')?.dataset.id;
    if (id) kill(alive().find(p => slot(p.n, p.i) === id));
  });
  for (let i = 0; i < want; i++) add();
  pods.forEach(p => { p.born = false; });
  paint();
  L.tell('Wanted: 3, running: 3. Everything is fine.');
  return L;
};

/* ---------- Services: labels must match ---------- */
LABS.labels = root => {
  const L = open(root, 'Try it: which Pods get the requests?', 'Choose the selector of the Service, then send requests. Look at the labels of the Pods letter by letter.', {
    alt: 'A Service and four Pods with labels', wide: 'api svc p1 | api svc p2 | api svc p3 | api svc p4 / 1fr 1.4fr 1fr', tall: 'api svc | p1 p2 | p3 p4 / 1fr 1.3fr', gapy: '18px',
    nodes: [pod('api', 'client', '', 'white'), bar('svc', 'Service', '', { cls: 'svc' }), pod('p1', 'Pod 1', '', 'yellow'), pod('p2', 'Pod 2', '', 'yellow'), pod('p3', 'Pod 3', '', 'aqua'), pod('p4', 'Pod 4', '', 'yellow')],
    wires: ['api-svc', 'svc-p1', 'svc-p2', 'svc-p3', 'svc-p4']
  });
  const label = ['app: web', 'app: web', 'app: api', 'app: wep'];
  let sel = 'app: web', turn = 0;
  const hits = () => label.flatMap((l, i) => (l === sel ? [i + 1] : []));
  const show = () => {
    L.stage.stop();
    L.stage.set({ svc: { sub: `selector ${sel}` }, api: { say: '' }, ...Object.fromEntries(label.flatMap((l, i) => [[`p${i + 1}`, { sub: l, off: l !== sel }], [`svc-p${i + 1}`, { hide: l !== sel }]])) });
    redraw(L.box, `<div class="tools" role="group" aria-label="Selector"><b>Selector</b>${['app: web', 'app: api', 'app: shop'].map(s => btn(s, s, { on: s === sel })).join('')}</div>
      <div class="tools">${btn('fix', label[3] === 'app: wep' ? 'Correct the label of Pod 4' : 'Label of Pod 4 is correct', { off: label[3] !== 'app: wep' })}${btn('send', 'Send 4 requests', { main: true })}</div>`);
    const h = hits();
    L.tell(h.length ? `The selector <code>${sel}</code> finds ${plural(h.length, 'Pod')}: ${h.map(i => `Pod ${i}`).join(', ')}.${sel === 'app: web' && label[3] === 'app: wep' ? ' Pod 4 should be there too. Can you see why it is not?' : ''}` : `No Pod has the label <code>${sel}</code>. The list of addresses is empty.`, h.length === 3);
  };
  onButton(L.box, async key => {
    if (key === 'fix') { label[3] = 'app: web'; return show(); }
    if (key !== 'send') { sel = key; return show(); }
    const h = hits();
    if (!h.length) {
      await L.play(drop('api svc', 'GET /'), say('api', 'Connection refused'));
      return L.tell('Connection refused. The Service exists, but there is no Pod behind it. If you see this in real life, compare the selector and the labels first.');
    }
    await L.play(all(...[0, 1, 2, 3].map(i => seq(wait(1 + i * 420), go(`api svc p${h[turn++ % h.length]}`, '')))));
  });
  show();
  return L;
};

/* ---------- Autoscaler: move the customers ---------- */
LABS.scale = root => {
  const ids = Array.from({ length: 10 }, (_, i) => `p${i + 1}`);
  const L = open(root, 'Try it: play sale day', 'Move the slider to change the number of customers. One Pod is at 100% CPU with 100 customers per second. Target: 50%. Minimum: 2 Pods. Maximum: 10 Pods.', {
    alt: 'Up to ten web Pods', wide: `${ids.slice(0, 5).join(' ')} | ${ids.slice(5).join(' ')}`, tall: `${ids.slice(0, 5).join(' ')} | ${ids.slice(5).join(' ')}`, gapx: '10px', gapy: '18px',
    nodes: ids.map(id => pod(id, 'web', '', 'yellow', { cls: 'slim' }))
  });
  L.box.innerHTML = '<div class="tools"><label><span></span><input type="range" min="0" max="1200" step="20" value="100" aria-label="Customers per second"></label></div><p class="sum"></p>';
  const slider = L.box.querySelector('input'), name = L.box.querySelector('span'), sum = L.box.querySelector('.sum');
  let n = 2;
  const load = () => slider.value / n;       // the work for each Pod
  const cpu = () => Math.min(load(), 100);   // what a Pod can show: never more than 100%
  const near = () => Math.abs(cpu() / 50 - 1) <= 0.1;   // so close to the target that the autoscaler does nothing
  const plan = () => (near() ? n : clamp(Math.ceil(n * cpu() / 50 - 1e-9), 2, 10));
  const paint = born => {
    const c = Math.round(cpu());
    name.textContent = `${slider.value} customers per second`;
    L.stage.set(Object.fromEntries(ids.map((id, i) => [id, i < n ? { hide: false, sub: `${c}%`, on: i >= born, ...(load() >= 100 ? bad('slow') : clear) } : { hide: true, on: false, ...clear }])));
    const raw = n * cpu() / 50;
    sum.innerHTML = `${n} Pods × ${c}% ÷ 50% = ${+raw.toFixed(1)}. ${near() && Math.abs(raw - n) > 0.05 ? `The CPU is within 10% of the target, so it stays at <b>${n} Pods</b>.` : `The autoscaler wants <b>${plan()} Pods</b>.`}`;
  };
  const check = () => {
    L.forget();
    const next = plan();
    if (next === n) {
      if (load() >= 100) L.tell('10 Pods is your maximum, and they are all busy. Now you can raise the maximum, or make the app faster.');
      else if (cpu() > 55) L.tell('10 Pods is your maximum. They are busier than you want, but nobody has to wait.');
      else L.tell(n === 2 && cpu() < 45 ? 'There is little to do, but 2 Pods is your minimum. So it stays at 2.' : 'The CPU is close to the target. Nothing to do.', true);
      return;
    }
    L.tell(next > n ? `Too much work for ${n} Pods. At the next check, after at most 15 seconds, the autoscaler adds Pods.` : 'The Pods have too little to do. The autoscaler waits 5 minutes before it removes Pods. Here we wait 4 seconds.');
    L.later(next > n ? 1500 : 4000, () => { const old = n; n = next; paint(old); check(); });
  };
  slider.oninput = () => { paint(99); check(); };
  paint(99);
  L.tell('Two Pods are enough for 100 customers per second. Start the sale: move the slider to the right.');
  return L;
};

/* ---------- Requests: fill the nodes ---------- */
LABS.fill = root => {
  const L = open(root, 'Try it: fill the nodes', 'Add Pods and watch where the scheduler puts them. Challenge: make a Pod wait, although the two nodes <b>together</b> have enough free memory for it.', {
    alt: 'Nodes with memory, and a list of waiting Pods', wide: 'n1 n2 n3 | wait wait wait', tall: 'n1 | n2 | n3 | wait', gapy: '16px',
    nodes: [tank('n1', 'Node 1', []), tank('n2', 'Node 2', []), tank('n3', 'Node 3', []), list('wait', 'Waiting (Pending)', [['nobody', '']], { n: 1 })],
    init: { n3: { hide: true } }
  });
  const PAINT = ['yellow', 'aqua', 'pink', 'orange', 'blue'];
  let pods = [], nodes = 2, made = 0, won = false;
  const free = n => 4 - pods.filter(p => p.n === n).reduce((s, p) => s + p.gb, 0);
  const place = p => { // the node with the most free memory, if the Pod fits there
    const best = Array.from({ length: nodes }, (_, i) => i + 1).sort((a, b) => free(b) - free(a))[0];
    p.n = free(best) >= p.gb ? best : 0;
    return p.n;
  };
  const show = () => {
    const waiting = pods.filter(p => !p.n);
    L.stage.set({ ...Object.fromEntries([1, 2, 3].map(n => [`n${n}`, { hide: n > nodes, parts: pods.filter(p => p.n === n).map(p => [p.name, p.gb, p.paint]) }])), wait: { rows: waiting.length ? waiting.map(p => [`Pod ${p.name}`, `${p.gb} GB`]) : [['nobody', '']], mark: waiting.map((_, i) => i) } });
    redraw(L.box, `<div class="tools">${[1, 2, 3].map(gb => btn(gb, `Add a Pod with ${gb} GB`)).join('')}${btn('undo', 'Remove the last Pod', { off: !pods.length })}${btn('node', 'Add a node', { off: nodes === 3 })}${btn('new', 'Start again')}</div>`);
  };
  onButton(L.box, key => {
    if (+key) {
      const p = { name: String.fromCharCode(65 + made % 26), gb: +key, paint: PAINT[made++ % 5] };
      const all = Array.from({ length: nodes }, (_, i) => free(i + 1)), sum = all.reduce((a, b) => a + b, 0);
      if (pods.length >= 12) return L.tell('That is enough. Remove a Pod, or start again.');
      if (place(p)) L.tell(`Pod ${p.name} books ${p.gb} GB on node ${p.n}. This node had the most free memory.`);
      else if (sum >= p.gb) { won = true; L.tell(`You did it. Together ${sum} GB are free, but no single node has ${p.gb} GB. Pod ${p.name} is Pending, because a Pod cannot be cut in two.`, true); }
      else L.tell(`Pod ${p.name} needs ${p.gb} GB, but only ${sum} GB are free in the whole cluster. It is Pending until there is space.`);
      pods.push(p);
    } else {
      const gone = key === 'undo' && pods.pop();
      if (key === 'node') nodes = 3;
      if (key === 'new') { pods = []; nodes = 2; made = 0; }
      const moved = pods.filter(p => !p.n && place(p)).map(p => `Pod ${p.name}`);
      L.tell(moved.length ? `Now there is space. ${moved.join(' and ')} can start.` : key === 'node' ? 'The new node is empty and ready.' : key === 'new' ? 'Two empty nodes with 4 GB each.' : gone.n ? `The ${gone.gb} GB of Pod ${gone.name} are free again.` : `Pod ${gone.name} had no place yet, so it had booked nothing.`);
    }
    show();
  });
  show();
  L.tell('Two empty nodes with 4 GB each.');
  return L;
};

/* ---------- CronJob: read a schedule ---------- */
LABS.cron = root => {
  const L = open(root, 'Try it: read a schedule', 'A schedule has five fields. A star means "every". Choose an example, or type your own numbers.');
  const FIELDS = [['Minute', 0, 59], ['Hour', 0, 23], ['Day of month', 1, 31], ['Month', 1, 12], ['Weekday', 0, 6]];
  const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const EX = [['Every night at 2', '0 2 * * *'], ['Every 15 minutes', '*/15 * * * *'], ['Working days at 8:30', '30 8 * * 1-5'], ['First day of the month', '0 0 1 * *'], ['Sunday evening', '0 23 * * 0']];
  L.box.innerHTML = `<div class="tools">${EX.map(([t, v]) => btn(v, t)).join('')}</div>
    <div class="cron">${FIELDS.map(([t], i) => `<label>${t}<input type="text" autocomplete="off" spellcheck="false" maxlength="14" data-i="${i}"><small></small></label>`).join('')}</div>`;
  const inputs = [...L.box.querySelectorAll('input')], notes = [...L.box.querySelectorAll('.cron small')];
  const read = (text, lo, hi) => { // "*", "*/5", "3", "1-5", "1,15" become a set of numbers. null when it makes no sense
    const set = new Set();
    for (const part of text.trim().split(',')) {
      const m = part.match(/^(?:(\*)|(\d+)(?:-(\d+))?)(?:\/(\d+))?$/);
      if (!m) return null;
      const from = m[1] ? lo : +m[2], to = m[1] ? hi : m[3] ? +m[3] : m[4] ? hi : from, by = m[4] ? +m[4] : 1;
      if (from < lo || to > hi || from > to || !by) return null;
      for (let v = from; v <= to; v += by) set.add(v);
    }
    return set;
  };
  const explain = (i, text) => {
    const t = text.trim(), [name, lo, hi] = FIELDS[i], set = read(t, lo, hi);
    if (!set) return `here only numbers: ${lo} to ${hi}, or *`;
    if (/^\*(\/1)?$/.test(t)) return ['every minute', 'every hour', 'every day', 'every month', 'every weekday'][i];
    if (/^\*\/\d+$/.test(t)) return `every ${t.slice(2)} ${['minutes', 'hours', 'days', 'months', 'weekdays'][i]}`;
    if (i === 4 && !t.includes('/')) return t.replace(/\d+/g, d => DAYS[d].slice(0, 3)).replace(/-/g, ' to ').replace(/,/g, ', ');
    return `only ${name.toLowerCase()} ${t}`;
  };
  const next = sets => {
    const found = [], star = i => /^\*(\/1)?$/.test(inputs[i].value.trim()), now = new Date();
    const list = i => [...sets[i]].sort((a, b) => a - b);
    for (let d = 0; d < 1500 && found.length < 3; d++) {
      const day = new Date(now.getFullYear(), now.getMonth(), now.getDate() + d);
      if (!sets[3].has(day.getMonth() + 1)) continue;
      const a = sets[2].has(day.getDate()), b = sets[4].has(day.getDay());
      if (star(2) || star(4) ? !(a && b) : !(a || b)) continue; // when both days are set, one of them is enough
      for (const h of list(1)) for (const m of list(0)) {
        const t = new Date(day.getFullYear(), day.getMonth(), day.getDate(), h, m);
        if (t > now && found.length < 3) found.push(t);
      }
    }
    return found;
  };
  const show = () => {
    const sets = FIELDS.map(([, lo, hi], i) => read(inputs[i].value, lo, hi));
    inputs.forEach((x, i) => { notes[i].textContent = explain(i, x.value); x.setAttribute('aria-invalid', !sets[i]); });
    const line = inputs.map(x => x.value.trim()).join(' ');
    L.box.querySelectorAll('[data-b]').forEach(b => b.setAttribute('aria-pressed', b.dataset.b === line));
    if (sets.some(s => !s)) return L.tell('One field is not correct yet. Look at the text under it.');
    const runs = next(sets);
    const say = d => d.toLocaleString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', ...(d.getFullYear() === new Date().getFullYear() ? {} : { year: 'numeric' }) });
    L.tell(`<code>schedule: "${esc(line)}"</code> ${runs.length ? `The next runs: ${runs.map(say).join('; ')}.` : 'This day does not exist, so the job never runs.'}`, !!runs.length);
  };
  const fill = v => { v.split(' ').forEach((x, i) => { inputs[i].value = x; }); show(); };
  onButton(L.box, fill);
  L.box.addEventListener('input', show);
  fill(EX[0][1]);
};

/* ---------- Troubleshooting: repair six Pods ---------- */
LABS.doctor = root => {
  const L = open(root, 'Try it: repair six broken Pods', 'Choose a patient. Ask questions with the three commands. Then choose the repair.');
  const CASES = [
    { get: 'web     0/1   ImagePullBackOff   0', describe: 'Events:\n  Failed to pull image "shpo:1.5": not found', logs: 'Error: container "web" is waiting to start:\ntrying and failing to pull image', svc: 'Selector:   app=web\nEndpoints:  (empty)',
      fix: ['Correct the image name', 'Give the Pod more memory', 'Change the selector of the Service'], why: 'The Events show the name <code>shpo</code>. It should be <code>shop</code>.' },
    { get: 'api     0/1   CrashLoopBackOff   6', describe: 'Last State:  Terminated\n  Reason:    Error\n  Exit Code: 1', logs: 'Starting api 1.5\nError: cannot find host "dbb"', svc: 'Selector:   app=api\nEndpoints:  (empty)',
      fix: ['Correct DB_HOST in the ConfigMap', 'Add more nodes', 'Remove the readiness probe'], why: 'The logs tell you: the app looks for <code>dbb</code>, but the Service is called <code>db</code>.' },
    { get: 'search  0/1   Pending            0', describe: 'Requests:\n  memory: 640Gi\nEvents:\n  0/3 nodes are available: 3 Insufficient memory.', logs: '(nothing, the container has not started)', svc: 'Selector:   app=search\nEndpoints:  (empty)',
      fix: ['Lower the memory request', 'Correct the image name', 'Restart the Pod'], why: 'Somebody wrote <code>640Gi</code> and wanted <code>640Mi</code>. No node is that big.' },
    { get: 'cart    0/1   Running            0', describe: 'Events:\n  Readiness probe failed:\n  Get "http://10.244.1.9:8080/ready": connection refused', logs: 'cart is listening on port 3000', svc: 'Selector:   app=cart\nEndpoints:  (empty)',
      fix: ['Change the port of the probe to 3000', 'Raise the memory limit', 'Delete the Service'], why: 'The app listens on 3000, but the probe asks on 8080. So the Pod is never ready.' },
    { get: 'pay     1/1   Running            0', describe: 'Labels:  app=pay\nReady:   True\nEvents:  <none>', logs: 'pay is listening on port 3000', svc: 'Selector:   app=payment\nEndpoints:  (empty)',
      fix: ['Change the selector to app: pay', 'Correct the image name', 'Add a startup probe'], why: 'The Pod is fine. But the Service looks for <code>app=payment</code>, and the Pod has <code>app=pay</code>.' },
    { get: 'photos  0/1   CrashLoopBackOff   4', describe: 'Limits:\n  memory: 32Mi\nLast State:  Terminated\n  Reason:    OOMKilled\n  Exit Code: 137', logs: 'Loading 5000 photos...', svc: 'Selector:   app=photos\nEndpoints:  (empty)',
      fix: ['Raise the memory limit', 'Change the port of the Service', 'Correct DB_HOST in the ConfigMap'], why: '<code>OOMKilled</code> means that the container used more memory than its limit. 32Mi is not enough for this app.' }
  ];
  const ASK = { describe: 'kubectl describe pod', logs: 'kubectl logs', svc: 'kubectl describe service' };
  const done = CASES.map(() => false);
  let now = 0, seen = [], tries = [];
  const show = () => {
    const c = CASES[now], name = c.get.split(' ')[0], order = [0, 1, 2].map(i => (i + now) % 3);
    redraw(L.box, `
      <div class="tools" role="group" aria-label="Patients">${CASES.map((x, i) => btn(`case ${i}`, `${done[i] ? '✓ ' : ''}${x.get.split(' ')[0]}`, { on: i === now })).join('')}</div>
      <div class="shell"><div class="c">kubectl get pods</div><div class="tab">NAME    READY STATUS             RESTARTS\n${esc(c.get)}</div>${seen.map(k => `<div class="c">${ASK[k]} ${name}</div><div>${esc(c[k])}</div>`).join('')}</div>
      <div class="tools" role="group" aria-label="Commands">${Object.keys(ASK).map(k => btn(`ask ${k}`, { describe: 'describe the Pod', logs: 'logs', svc: 'describe the Service' }[k], { off: seen.includes(k) })).join('')}</div>
      <div class="tools" role="group" aria-label="Repair"><b>Repair:</b>${order.map(i => btn(`fix ${i}`, c.fix[i], { off: done[now] || tries.includes(i) })).join('')}</div>`);
  };
  const intro = () => L.tell(done[now] ? CASES[now].why : 'Look at the status first. Which command will tell you more?', done[now]);
  onButton(L.box, key => {
    const [what, v] = key.split(' ');
    if (what === 'case') { now = +v; seen = []; tries = []; show(); return intro(); }
    if (what === 'ask') { seen.push(v); show(); return; }
    if (+v === 0) {
      done[now] = true;
      const n = done.filter(Boolean).length;
      L.tell(`${CASES[now].why} <b>${n === 6 ? 'All six are repaired. You can do this at work now.' : `${n} of 6 repaired.`}</b>`, true);
    } else {
      tries.push(+v);
      L.tell(seen.length ? 'This does not help here. Read the output again: what does it complain about?' : 'Do not guess. Ask a question with one of the commands first.');
    }
    show();
  });
  show();
  intro();
};

/* ---------- Last lesson: which tool do I need? ---------- */
LABS.helper = root => {
  const L = open(root, 'Try it: which tool do I need?', 'Answer two or three questions. Use this helper later too, when you plan your own app.');
  const TREE = {
    start: ['What do you want to do?', { run: 'Run a program', net: 'Connect things', save: 'Save something', well: 'Keep the app healthy', apart: 'Keep things apart' }],
    run: ['Does the program ever finish?', { forever: 'No, it must run all the time', ends: 'Yes, the work ends' }],
    forever: ['What kind of program is it?', { dep: 'All copies are equal, for example a website or an API', sts: 'Each copy has its own data, for example a database', ds: 'A helper that must run once on every node' }],
    ends: ['When should it run?', { job: 'Once', cron: 'Again and again, at fixed times' }],
    net: ['Who is calling?', { svc: 'Another Pod in the cluster', inet: 'Customers from the internet', pf: 'Only me, for a test' }],
    inet: ['What is behind the door?', { gw: 'One or more websites or APIs', lb: 'One app that does not speak HTTP' }],
    save: ['What do you want to save?', { cm: 'Normal settings', sec: 'Passwords and keys', pvc: 'Files that must survive' }],
    well: ['What is the problem?', { hpa: 'Sometimes many customers, sometimes few', live: 'The app freezes', ready: 'Customers reach a Pod before it is ready', lim: 'One app takes all the memory', roll: 'A new version must not close the shop' }],
    apart: ['What do you want to keep apart?', { ns: 'The apps of different teams', np: 'Network traffic', rbac: 'Who may do what', quota: 'How much each team may use' }]
  };
  const TOOL = {
    dep: ['Deployment', 'It keeps a number of equal Pods running and updates them step by step.', 'deployments'], sts: ['StatefulSet', 'Every Pod gets a fixed name and its own disk.', 'run-a-database'], ds: ['DaemonSet', 'Every node gets exactly one Pod.', 'one-per-node'],
    job: ['Job', 'It runs a Pod until the work is done.', 'nightly-backup'], cron: ['CronJob', 'It starts a Job at fixed times.', 'nightly-backup'],
    svc: ['Service', 'One name and one address for Pods that come and go.', 'services'], pf: ['kubectl port-forward', 'A private tunnel for you. Nothing changes in the cluster.', 'traffic-in'], gw: ['Gateway and HTTPRoute', 'One public address for many apps, chosen by name and path.', 'one-address'], lb: ['Service of the type LoadBalancer', 'The cloud gives this one app a public address.', 'traffic-in'],
    cm: ['ConfigMap', 'Settings outside of the image.', 'config-and-secrets'], sec: ['Secret', 'Like a ConfigMap, but made for passwords and keys. So you can let fewer people read it.', 'config-and-secrets'], pvc: ['PersistentVolumeClaim', 'A disk that stays when the Pod is replaced.', 'storage'],
    hpa: ['HorizontalPodAutoscaler', 'It adds and removes Pods when the work changes.', 'sale-day'], live: ['Liveness probe', 'No answer means: restart the container.', 'frozen-app'], ready: ['Readiness probe', 'Not ready means: send no customers there.', 'frozen-app'], lim: ['Requests and limits', 'A request books a place. A limit is a wall.', 'greedy-app'], roll: ['Rolling update of a Deployment', 'A new Pod must be ready before an old one stops.', 'new-version'],
    ns: ['Namespace', 'A folder for the objects of one team.', 'two-teams'], np: ['NetworkPolicy', 'It says who may talk to which Pods.', 'protect-the-database'], rbac: ['RBAC: Role and RoleBinding', 'It says who may do what in a namespace.', 'two-teams'], quota: ['ResourceQuota', 'The most that one namespace may book.', 'two-teams']
  };
  let path = [];
  const show = () => {
    const at = path[path.length - 1] || 'start', q = TREE[at];
    const trail = path.map((k, i) => TREE[path[i - 1] || 'start'][1][k]);
    redraw(L.box, `${trail.length ? `<p class="trail">${trail.join(', then: ')}</p>` : ''}
      ${q ? `<h3>${q[0]}</h3><div class="tools">${Object.entries(q[1]).map(([k, t]) => btn(k, t)).join('')}</div>` : ''}
      ${path.length ? `<div class="tools">${btn('<', 'One step back')}${btn('<<', 'Start again', { main: !q })}</div>` : ''}`);
    if (q) return L.tell(path.length ? 'One more question.' : 'Start with the first question.');
    const [name, why, id] = TOOL[at];
    L.tell(`<b>${name}</b>. ${why} <a href="#${id}">Open the lesson</a>`, true);
  };
  onButton(L.box, key => { if (key === '<') path.pop(); else if (key === '<<') path = []; else path.push(key); show(); });
  show();
};
}
