'use strict';
{
const { dev, crate, pod, bar, slab, zone, list, tank, code, term, go, back, drop, all, seq, put, wait, say, type, out, ok, bad, busy, clear } = Kit;

lesson({
  id: 'sale-day', part: 4, title: 'Sale day', sum: 'More customers, more Pods: the HorizontalPodAutoscaler.',
  h: 'Sale day: more Pods when more customers come',
  lead: 'At 9 o\'clock your big sale starts, and suddenly there are three times as many customers. At night the shop is almost empty. Who changes the number of Pods?',
  scene: {
    alt: 'More customers arrive, the CPU of the web Pods goes up, and the autoscaler adds Pods. When the customers leave, it removes Pods again.',
    wide: 'users svc dep | hpa hpa dep / 0.9fr 1.1fr 2fr', tall: 'users svc | dep dep | hpa hpa',
    nodes: [
      dev('users', 'people', 'Customers', '100 per second'), bar('svc', 'Service web', '', { cls: 'svc' }),
      zone('dep', 'Deployment web', '2 Pods', 'p1 p2 | p3 p4 | p5 p6', 'p1 p2 p3 | p4 p5 p6', [
        pod('p1', 'web', 'CPU 50%', 'yellow'), pod('p2', 'web', 'CPU 50%', 'yellow'), pod('p3', 'web', '', 'yellow'),
        pod('p4', 'web', '', 'yellow'), pod('p5', 'web', '', 'yellow'), pod('p6', 'web', '', 'yellow')], { gapy: '18px' }),
      bar('hpa', 'Autoscaler (HPA)', 'target: CPU 50%')
    ],
    wires: ['users-svc', 'svc-dep', 'hpa-dep'],
    init: { p3: { hide: true }, p4: { hide: true }, p5: { hide: true }, p6: { hide: true }, hpa: { hide: true } },
    steps: [
      { t: 'A normal day', d: 'Two Pods are enough. 100 customers per second arrive, and each Pod uses half of its CPU. The rest is a reserve.',
        play: [all(go('users svc dep', ''), seq(wait(250), go('users svc dep', '')))] },
      { t: 'The sale starts', d: 'Now 200 customers per second arrive. Both Pods are at 100%. The pages become slow, and some customers give up and leave.',
        play: [put({ users: { sub: '200 per second', on: true } }), all(go('users svc dep', ''), seq(wait(150), go('users svc dep', '')), seq(wait(300), go('users svc dep', ''))), put({ p1: { sub: 'CPU 100%', ...bad('slow') }, p2: { sub: 'CPU 100%', ...bad('slow') } }), drop('users svc', 'too slow')] },
      { t: 'The autoscaler measures', d: 'You add a <b>HorizontalPodAutoscaler</b>, short HPA. You give it a target: the Pods should use 50% of the CPU that you reserved for them. Every 15 seconds it looks at the Pods and compares.',
        play: [put({ hpa: { hide: false, on: true } }), back('dep hpa', 'CPU is 100%'), say('hpa', 'That is too much')] },
      { t: 'It calculates and adds Pods', d: 'The calculation is easy: 2 Pods × 100% ÷ 50% = <b>4 Pods</b>. The HPA changes the number in the Deployment. Now the work is shared by four, and each Pod is at 50% again.',
        play: [go('hpa dep', '4 Pods'), put({ p3: { hide: false, on: true, sub: 'CPU 50%' }, p4: { hide: false, on: true, sub: 'CPU 50%' }, p1: { sub: 'CPU 50%', ...clear }, p2: { sub: 'CPU 50%', ...clear }, dep: { sub: '4 Pods' } })] },
      { t: 'Even more customers', d: '300 per second. The four Pods are at 75%. The HPA calculates again: 4 × 75 ÷ 50 = <b>6 Pods</b>. You set a maximum, so it can never grow without an end.',
        play: [put({ users: { sub: '300 per second' }, p1: { sub: 'CPU 75%' }, p2: { sub: 'CPU 75%' }, p3: { sub: 'CPU 75%' }, p4: { sub: 'CPU 75%' } }, 900), go('hpa dep', '6 Pods'), put({ p5: { hide: false, on: true, sub: 'CPU 50%' }, p6: { hide: false, on: true, sub: 'CPU 50%' }, p1: { sub: 'CPU 50%' }, p2: { sub: 'CPU 50%' }, p3: { sub: 'CPU 50%' }, p4: { sub: 'CPU 50%' }, dep: { sub: '6 Pods' } })] },
      { t: 'At night it goes down again', d: 'The customers sleep. The HPA waits about 5 minutes, because they might come back. Then it removes Pods, but never below your minimum of 2. Now other apps can use this CPU and memory.',
        play: [put({ users: { sub: '100 per second' }, p1: { sub: 'CPU 16%' }, p2: { sub: 'CPU 16%' }, p3: { sub: 'CPU 16%' }, p4: { sub: 'CPU 16%' }, p5: { sub: 'CPU 16%' }, p6: { sub: 'CPU 16%' } }), say('hpa', 'I wait 5 minutes'), wait(1000), go('hpa dep', '2 Pods'), put({ p3: { hide: true }, p4: { hide: true }, p5: { hide: true }, p6: { hide: true }, p1: { sub: 'CPU 50%' }, p2: { sub: 'CPU 50%' }, dep: { sub: '2 Pods' }, hpa: { say: '' } })] }
    ]
  },
  lab: 'scale',
  remember: ['The HPA changes the number of Pods for you, between your minimum and your maximum.', 'New number = Pods × measured CPU ÷ target CPU, rounded up.', 'It goes up fast and down slowly.', 'It reacts, it does not look into the future. If you know when the sale starts, raise the minimum before.'],
  words: [['HorizontalPodAutoscaler (HPA)', 'Changes the number of Pods when the work changes.'], ['Metrics server', 'A small helper that measures the CPU and memory of all Pods. The HPA needs it.'], ['Cluster autoscaler', 'Adds nodes when Pods find no free place, and removes nodes that are almost empty. So in a cloud you pay less at night.']],
  when: { use: ['The number of customers goes up and down', 'The app runs well with many equal copies', 'CPU goes up when there is more work'], skip: ['The app keeps its data inside the Pod, like a database', 'The slow part is somewhere else. If the database is slow, more web Pods make it worse', 'The Pods have no CPU request. Then the HPA has nothing to calculate a percentage of'] },
  doit: { text: 'This HPA looks after the Deployment <code>web</code>. The Deployment must have a CPU request, which the scenario "One app eats everything" explains.', steps: [
    { p: 'Save this as <code>hpa.yaml</code>:', file: 'hpa.yaml', text: `apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: web
spec:
  scaleTargetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: web
  minReplicas: 2
  maxReplicas: 10
  metrics:
    - type: Resource
      resource:
        name: cpu
        target:
          type: Utilization
          averageUtilization: 50` },
    { p: 'Create the Deployment, give it a CPU request, and apply the file:', cmd: 'kubectl create deployment web --image=nginx:alpine --replicas=2\nkubectl set resources deployment web --requests=cpu=100m\nkubectl apply -f hpa.yaml' },
    { p: 'Look at what the HPA is doing:', cmd: 'kubectl get hpa web', see: 'The column TARGETS shows the measured value and your target. At first the value is <code>&lt;unknown&gt;</code>. If it stays like this, the metrics server is missing, or the Pods have no CPU request. A new kind cluster has no metrics server, but many cloud clusters do.' },
    { p: 'Clean up:', cmd: 'kubectl delete -f hpa.yaml\nkubectl delete deployment web' }] },
  quiz: [
    { q: '4 Pods run at 90% CPU. The target is 60%. How many Pods does the HPA want?', a: ['6', '4', '5', '9'], why: '4 × 90 ÷ 60 = 6. With 6 Pods, each one has 60% to do.' },
    { q: 'What does an HPA for CPU need?', many: ['The metrics server in the cluster', 'A CPU request in the Pods'], not: ['A StatefulSet', 'A public address'], why: 'The metrics server measures. The request is the 100% that the HPA compares with.' },
    { q: 'The sale is over, and the CPU is at 10%. What does the HPA do?', a: ['It waits about 5 minutes, then removes Pods down to the minimum', 'It removes all Pods at once, and the shop closes for the night', 'It does nothing, because you must remove the Pods by hand', 'It deletes the Deployment and creates a smaller one'], why: 'Going down slowly is on purpose. Otherwise the number would jump up and down all the time.' },
    { q: 'The shop is slow. The web Pods are at 10% CPU, but the database is at 100%. Does an HPA for web help?', a: ['No, the database is the slow part', 'Yes, more Pods always help', 'Yes, if the maximum is high enough', 'Yes, the HPA scales the database too'], why: 'More web Pods would send even more questions to the database. First find the slow part, then scale it.' }
  ]
});

lesson({
  id: 'new-version', part: 4, title: 'A new version', sum: 'Update without downtime, and go back when it fails.',
  h: 'A new version, without closing the shop',
  lead: 'Version 1.5 of your website is finished. Customers are buying right now. How do you change the version without closing the shop?',
  scene: {
    alt: 'New Pods with version 1.5 start one after the other while old Pods with version 1.4 stop. Customers are served all the time.',
    wide: 'users users | svc svc | old new', tall: 'users users | svc svc | old new',
    nodes: [
      dev('users', 'people', 'Customers'), bar('svc', 'Service web', '', { cls: 'svc' }),
      zone('old', 'ReplicaSet', '1.4', 'o1 o2 o3', 'o1 | o2 | o3', [pod('o1', 'web', '1.4', 'yellow'), pod('o2', 'web', '1.4', 'yellow'), pod('o3', 'web', '1.4', 'yellow')]),
      zone('new', 'ReplicaSet', '1.5', 'a1 a2 a3', 'a1 | a2 | a3', [pod('a1', 'web', '1.5', 'aqua'), pod('a2', 'web', '1.5', 'aqua'), pod('a3', 'web', '1.5', 'aqua')])
    ],
    wires: ['users-svc', 'svc-old', 'svc-new'],
    init: { new: { hide: true }, a1: { hide: true }, a2: { hide: true }, a3: { hide: true } },
    steps: [
      { t: 'The bad way: stop, then start', d: 'You stop version 1.4 and start version 1.5. Between these two moments nobody answers. If the new version does not start, the shop stays closed.',
        play: [put({ o1: { hide: true }, o2: { hide: true }, o3: { hide: true } }), drop('users svc', 'buy shoes'), say('users', 'Is the shop closed?')] },
      { t: 'Rolling update: a second team', d: 'You only change the image in the Deployment, from <code>shop:1.4</code> to <code>shop:1.5</code>. The Deployment creates a second ReplicaSet for the new version. The old Pods go on working.',
        set: { o1: { hide: false }, o2: { hide: false }, o3: { hide: false } }, play: [put({ new: { hide: false, on: true } }), go('users svc old', 'buy shoes')] },
      { t: 'First one new Pod', d: 'One new Pod starts. Kubernetes waits until this Pod says "I am ready". Only then does it stop one old Pod. So there are always enough Pods for the customers.',
        play: [put({ a1: { hide: false, ...busy('starting') } }, 1200), put({ a1: ok('ready') }, 700), go('users svc new', 'buy shoes'), put({ o1: { hide: true } })] },
      { t: 'Then the next, and the next', d: 'The same again: a new one, wait, stop an old one. For a short time both versions run together, and customers can get either of them. Your app must be ready for this.',
        set: { a1: clear }, play: [put({ a2: { hide: false, ...busy('starting') } }, 800), put({ a2: clear, o2: { hide: true } }, 700), put({ a3: { hide: false, ...busy('starting') } }, 800), put({ a3: clear, o3: { hide: true } }, 500), go('users svc new', 'buy shoes')] },
      { t: 'What if the new version is broken?', d: 'Next week comes 1.6, and it has a bug. The first new Pod never becomes ready. So the update stops right there. The good Pods with 1.5 stay, and customers notice nothing.',
        set: { old: { sub: '1.5' }, new: { sub: '1.6' }, o1: { hide: false, sub: '1.5', paint: 'aqua' }, o2: { hide: false, sub: '1.5', paint: 'aqua' }, o3: { hide: false, sub: '1.5', paint: 'aqua' }, a1: { hide: true, sub: '1.6', paint: 'pink' }, a2: { hide: true }, a3: { hide: true } },
        play: [put({ a1: { hide: false, ...busy('starting') } }, 1000), put({ a1: bad('not ready') }), go('users svc old', 'buy shoes'), say('old', 'We are still here')] },
      { t: 'Go back with one command', d: '<code>kubectl rollout undo deployment web</code> brings back the version before. Kubernetes keeps the old ReplicaSets, so going back is quick.',
        play: [put({ a1: { hide: true, ...clear } }, 700), put({ new: { hide: true } }), go('users svc old', 'buy shoes')] }
    ]
  },
  remember: ['Change the image in the Deployment, and the rolling update happens by itself.', 'A new Pod must be ready before an old one stops. A readiness probe makes this a real test.', 'If the new version does not get ready, the old one stays.', '<code>kubectl rollout undo</code> brings you back.'],
  words: [['Rolling update', 'Replacing old Pods with new ones, step by step.'], ['Rollout', 'One update of a Deployment, from the old version to the new one.'], ['Rollback', 'Going back to the version before.'], ['Downtime', 'The time when your app does not answer.']],
  when: { use: ['Almost every update of a website or an API'], skip: ['Old and new version cannot run at the same time. Then use the strategy <code>Recreate</code>, and plan a short break', 'You want to show the new version to only a few customers first. This is called a canary release. For this you put a second, small Deployment behind the same Service, or you use a Gateway if you want an exact percentage'] },
  doit: { steps: [
    { p: 'Start version 1.28 of nginx with 3 Pods:', cmd: 'kubectl create deployment web --image=nginx:1.28-alpine --replicas=3\nkubectl rollout status deployment web' },
    { p: 'Update to 1.29, and watch the rollout. The container is called <code>nginx</code>, so we write <code>nginx=</code> and the new image:', cmd: 'kubectl set image deployment web nginx=nginx:1.29-alpine\nkubectl rollout status deployment web' },
    { p: 'Now a version that does not exist:', cmd: 'kubectl set image deployment web nginx=nginx:oops' },
    { p: 'Wait some seconds, then look:', cmd: 'kubectl get pods', see: 'One new Pod has a problem with its image. The three old Pods are still running.' },
    { p: 'Go back, and look again:', cmd: 'kubectl rollout undo deployment web\nkubectl get pods' },
    { p: 'Clean up:', cmd: 'kubectl delete deployment web' }] },
  notes: [{ t: 'How does Kubernetes know that a Pod is ready?', d: 'You must teach it with a <b>readiness probe</b>, and the next scenario shows how. Without a probe, a Pod counts as ready as soon as its container runs. Then a broken version can replace the good one, and your customers notice it.' }, { t: 'How many Pods at the same time?', d: 'Two settings decide this. <code>maxSurge</code> says how many extra Pods may exist, and <code>maxUnavailable</code> says how many may be missing. The normal value of both is 25%. With 3 Pods this means: one extra, none missing. This is exactly what you saw in the animation.' }],
  quiz: [
    { q: 'Put one step of a rolling update in order.', order: ['You change the image in the Deployment', 'The new ReplicaSet starts one new Pod', 'The new Pod becomes ready', 'One old Pod is stopped'], why: 'First the new one must be ready, then the old one may go. So there are always enough Pods.' },
    { q: 'The new version starts, but it never becomes ready. What do your customers see?', a: ['The old version, because its Pods stay until new ones are ready', 'An error page, because the old Pods are already gone', 'The new version, but it is much slower than the old one', 'An error page for one half, and the old version for the others'], why: 'No old Pod is stopped for a new one that is not ready. The update simply does not go on. For this, your Pods need a readiness probe.' },
    { q: 'Which command brings back the version before?', a: ['<code>kubectl rollout undo deployment web</code>', '<code>kubectl delete deployment web</code>', '<code>kubectl get deployment web</code>', '<code>kubectl scale deployment web --replicas=0</code>'], why: 'undo starts a rollout with the older version. This is much faster than building a new image.' },
    { q: 'During the update, both versions run for a short time. What does this mean for your app?', a: ['Both versions must be able to work with the same database', 'You need a second cluster for the time of the update', 'You need two Services, one for each version', 'Nothing, because customers only ever get the new version'], why: 'If version 1.5 deletes a column that version 1.4 still needs, the old Pods break in the middle of the update.' }
  ]
});

lesson({
  id: 'frozen-app', part: 4, title: 'The app is frozen', sum: 'Liveness, readiness and startup probes.',
  h: 'The app is frozen, but it looks fine',
  lead: 'The container is running, everything is green, but customers get no answer. Kubernetes cannot know that something is wrong. You have to teach it how to ask.',
  scene: {
    alt: 'The kubelet asks two Pods with probes. A frozen Pod is restarted. A Pod that is not ready gets no requests from the Service.',
    wide: 'users svc n1 / 0.8fr 1.1fr 2.2fr', tall: 'users svc | n1 n1',
    nodes: [
      dev('users', 'people', 'Customers'), bar('svc', 'Service api', '', { cls: 'svc' }),
      slab('n1', 'Node 1', '', 'p1 kub | p2 kub', 'p1 p2 | kub kub', [pod('p1', 'api', 'running', 'aqua'), pod('p2', 'api', 'running', 'aqua'), dev('kub', 'person', 'kubelet', 'asks the Pods')], { gapx: '74px', gapy: '46px' })
    ],
    wires: ['users-svc', 'svc-p1', 'svc-p2', 'kub-p1', 'kub-p2'],
    init: { 'kub-p1': { hide: true }, 'kub-p2': { hide: true } },
    steps: [
      { t: 'Running is not the same as working', d: 'The app in the second Pod hangs. The process still exists, so for Kubernetes everything is fine. But every second customer waits for an answer that never comes.',
        play: [go('users svc p1', 'order'), back('p1 svc users', 'thank you'), go('users svc p2', 'order'), say('p2', 'zzz...'), wait(600), say('users', 'Hello?')] },
      { t: 'Liveness probe: are you alive?', d: 'A <b>probe</b> is a small test that the kubelet repeats. The <b>liveness probe</b> calls an address of your app, for example <code>/healthz</code>. If there is no good answer three times in a row, the kubelet restarts the container.',
        set: { 'kub-p1': { hide: false }, 'kub-p2': { hide: false } }, play: [go('kub p1', '/healthz'), back('p1 kub', 'OK'), go('kub p2', '/healthz'), say('p2', 'zzz...'), go('kub p2', '/healthz'), go('kub p2', '/healthz'), put({ p2: { ...busy('restart'), say: '' } }, 1100), put({ p2: ok('works again') })] },
      { t: 'Readiness probe: can you work now?', d: 'A new Pod is alive, but it needs 20 seconds to load its data. The <b>readiness probe</b> asks for this. As long as the answer is no, the Service sends no customers there. The Pod is <b>not</b> restarted.',
        set: { p2: { ...clear } }, play: [put({ p2: busy('loading') }), go('kub p2', '/ready'), back('p2 kub', 'not yet'), put({ 'svc-p2': { cut: true } }), go('users svc p1', 'order'), wait(400), go('kub p2', '/ready'), back('p2 kub', 'yes'), put({ p2: ok('ready'), 'svc-p2': { cut: false } }), go('users svc p2', 'order')] },
      { t: 'Startup probe: I need time', d: 'An old app needs two minutes to start. The liveness probe would think that it is dead, and restart it again and again. The <b>startup probe</b> says: wait until the app has started, and only then begin with the other probes.',
        set: { p2: { ...clear } }, play: [put({ p2: busy('starting') }), go('kub p2', 'started?'), back('p2 kub', 'no'), say('kub', 'OK, I wait'), wait(900), go('kub p2', 'started?'), back('p2 kub', 'yes'), put({ p2: ok('started'), kub: { say: '' } })] },
      { t: 'A dangerous mistake', d: 'Your liveness probe also asks the database. The database is slow for one minute. Now <b>all</b> Pods fail the test and are restarted at the same time. A small problem has become a big one. A liveness probe should test only the app itself.',
        set: { p2: clear }, play: [say('p1', 'My database is slow'), put({ p1: bad('restart'), p2: bad('restart') }), drop('users svc', 'order'), say('users', 'Nothing works!')] }
    ]
  },
  remember: ['Liveness: no answer means restart the container.', 'Readiness: no answer means send no customers. No restart.', 'Startup: wait with the other probes until the app has started.', 'Start with a readiness probe. Add a liveness probe only if your app can really freeze.'],
  words: [['Probe', 'A small test that the kubelet repeats, for example every 10 seconds.'], ['Liveness probe', 'Is the app alive? If not, restart it.'], ['Readiness probe', 'Can the app work now? If not, send no requests.'], ['Startup probe', 'Has the app started? Until then, the other probes wait.']],
  when: { use: ['Readiness: for every app that gets requests', 'Liveness: for apps that can hang and need a restart', 'Startup: for apps that start slowly'], skip: ['Do not test other systems, such as the database, in a liveness probe', 'Do not make the test heavy. It runs every few seconds'] },
  tables: [{ title: 'Three questions, three reactions', head: ['Probe', 'The question', 'If the answer is no'], rows: [
    ['Startup', 'Have you started?', 'Wait. After too many tries, restart the container'],
    ['Readiness', 'Can you take customers now?', 'Send no requests to this Pod'],
    ['Liveness', 'Are you still alive?', 'Restart the container']] }],
  doit: { title: 'The YAML', steps: [
    { p: 'This part belongs to the container in your Deployment:', file: 'a part of api.yaml', text: `containers:
  - name: api
    image: shop-api:1.4
    ports:
      - containerPort: 3000
    startupProbe:
      httpGet:
        path: /healthz
        port: 3000
      periodSeconds: 5
      failureThreshold: 30
    readinessProbe:
      httpGet:
        path: /ready
        port: 3000
      periodSeconds: 5
    livenessProbe:
      httpGet:
        path: /healthz
        port: 3000
      periodSeconds: 10
      failureThreshold: 3`, see: 'The startup probe tries 30 times, every 5 seconds. So the app has up to 150 seconds to start.' },
    { p: 'See if a Pod is ready, and how often it was restarted:', cmd: 'kubectl get pods', see: '<code>Running</code> with <code>0/1</code> means that the readiness probe or the startup probe has not said yes. A growing number under RESTARTS means that the container stops again and again. <code>kubectl describe pod</code> shows the reason, for example <code>Liveness probe failed</code>.' }] },
  quiz: [
    { q: 'A Pod fails its readiness probe. What happens?', a: ['It gets no more requests, but it is not restarted', 'Its container is stopped and started again at once', 'The Pod is deleted, and a new one takes its place', 'It still gets requests, but fewer than the others'], why: 'Not ready only means "not now". The Service leaves the Pod out until the answer is yes again.' },
    { q: 'An app hangs once a week, and a restart always helps. Which probe do you need?', a: ['A liveness probe', 'A readiness probe', 'A startup probe', 'No probe'], why: 'Only the liveness probe (and a startup probe that gives up) restarts a container. Still, try to find the reason why it hangs.' },
    { q: 'An app needs 90 seconds to start, and the liveness probe kills it every time. What is the best solution?', a: ['Add a startup probe', 'Remove all probes', 'Add more replicas', 'Use a bigger node'], why: 'The startup probe gives the app time. After the start, the liveness probe works as before.' },
    { q: 'The liveness probe also checks the database. The database is down for two minutes. What happens?', a: ['All Pods are restarted, although the app itself is fine', 'Only the database is restarted, because it is broken', 'Nothing, because a probe only writes a message', 'Kubernetes repairs the database and then tells the app'], why: 'Every Pod asks the same database, so all of them fail together. Test only the app itself in a liveness probe.' }
  ]
});

lesson({
  id: 'greedy-app', part: 4, title: 'One app eats everything', sum: 'Requests and limits for memory and CPU.',
  h: 'One app eats all the memory',
  lead: 'web and api share a node. api has a bug and takes more and more memory. Suddenly web is dead too, and it did nothing wrong.',
  scene: {
    alt: 'Two nodes with 4 GB of memory. The memory is shared by Pods. A limit stops the api container before it takes the memory of its neighbours.',
    wide: 'new sched | n1 n2 | own cpu', tall: 'new sched | n1 n2 | own own | cpu cpu', gapy: '34px',
    nodes: [
      pod('new', 'api', 'request 1 GB', 'aqua'), dev('sched', 'clip', 'Scheduler'),
      tank('n1', 'Node 1', [['web', 1, 'yellow'], ['api', 1, 'aqua']], { size: 4 }), tank('n2', 'Node 2', [['db', 2, 'pink']], { size: 4 }),
      tank('own', 'Memory of api', [['used', .5, 'aqua']], { size: 2, sub: 'limit 2 GB' }), tank('cpu', 'CPU of api', [['used', .25, 'aqua']], { size: 1, unit: ' CPU', sub: 'limit 1 CPU' })
    ],
    wires: ['new-sched', 'sched-n1', 'sched-n2'],
    init: { new: { dim: true }, sched: { dim: true }, own: { dim: true }, cpu: { dim: true }, 'new-sched': { hide: true }, 'sched-n1': { hide: true }, 'sched-n2': { hide: true } },
    steps: [
      { t: 'A greedy neighbour', d: 'Node 1 has 4 GB of memory. api has a bug and takes more and more. When the memory is full, Linux stops programs to save the computer. It can hit web, which did nothing wrong.',
        play: [put({ n1: { parts: [['web', 1, 'yellow'], ['api', 2, 'aqua']] } }, 900), put({ n1: { parts: [['web', 1, 'yellow'], ['api', 3, 'aqua']] } }, 900), put({ n1: bad('memory full') }, 700), put({ n1: { parts: [['api', 3.6, 'aqua']] } }), say('n1', 'web was stopped')] },
      { t: 'Request: book a seat', d: 'A <b>request</b> is like a seat reservation in a train. The Pod says: "I need 1 GB." The scheduler looks for a node with enough free seats and books them.',
        set: { n1: { parts: [['web', 1, 'yellow'], ['shop', 2, 'orange']], ...clear }, new: { dim: false }, sched: { dim: false }, 'new-sched': { hide: false }, 'sched-n1': { hide: false }, 'sched-n2': { hide: false } },
        play: [go('new sched', '1 GB, please'), go('sched n2', 'here is space'), put({ n2: { parts: [['db', 2, 'pink'], ['api', 1, 'aqua']], on: true }, new: { hide: true } })] },
      { t: 'No free seats: Pending', d: 'Another Pod wants 2 GB. Node 1 has 1 GB free, and node 2 has 1 GB free. Together that would be enough, but a Pod cannot be cut in two. It waits, and its status is <b>Pending</b>.',
        set: { new: { hide: false, label: 'search', sub: 'request 2 GB', paint: 'blue' } }, play: [go('new sched', '2 GB, please'), say('sched', 'No node has 2 GB free'), put({ new: busy('Pending') })] },
      { t: 'Limit: the maximum', d: 'A <b>limit</b> is a wall. api normally uses 0.5 GB, but it may never use more than 2 GB. The wall protects its neighbours.',
        set: { new: { dim: true, ...clear }, sched: { dim: true }, 'new-sched': { hide: true }, 'sched-n1': { hide: true }, 'sched-n2': { hide: true } }, play: [put({ own: { dim: false, on: true } }, 800), put({ own: { parts: [['used', 1, 'aqua']] } })] },
      { t: 'Too much memory: stopped', d: 'The bug comes back, and api wants more than 2 GB. So Linux stops this container. You see the word <b>OOMKilled</b>, which means "out of memory". Then the container starts again, and the neighbours notice nothing.',
        play: [put({ own: { parts: [['used', 1.6, 'aqua']] } }, 700), put({ own: { parts: [['used', 2, 'aqua']], ...bad('OOMKilled') } }, 1300), put({ own: { parts: [['used', .5, 'aqua']], ...ok('started again') } })] },
      { t: 'Too much CPU: only slower', d: 'CPU is different. Nobody is stopped for using too much CPU. If the container wants more than its limit, it simply has to wait, so it gets <b>slower</b>.',
        set: { own: clear }, play: [put({ cpu: { dim: false, parts: [['used', .6, 'aqua']] } }, 600), put({ cpu: { parts: [['used', 1, 'aqua']], ...busy('slower') } })] }
    ]
  },
  lab: 'fill',
  remember: ['Request = the seat that you book. The scheduler uses only this number.', 'Limit = the wall that you cannot pass.', 'Over the memory limit: the container is stopped (OOMKilled). Over the CPU limit: it gets slower.', 'Give every Pod a memory request, a CPU request and a memory limit.'],
  words: [['Request', 'How much CPU and memory is reserved for a container.'], ['Limit', 'The most that a container may use.'], ['Pending', 'The Pod is waiting, usually because no node has enough free space.'], ['OOMKilled', 'The container used too much memory and was stopped.'], ['500m', 'Half of one CPU. 1000m is one whole CPU.'], ['256Mi', 'About 256 megabytes of memory.']],
  when: { use: ['Requests: always, for every container', 'Memory limits: almost always'], skip: ['Do not guess very big requests. They book space that nobody uses, and other Pods stay Pending', 'Think twice about CPU limits. Many teams leave them out, so that an app may use CPU that is free anyway'] },
  doit: { title: 'The YAML', steps: [
    { p: 'This part belongs to the container in your Deployment:', file: 'a part of api.yaml', text: `containers:
  - name: api
    image: shop-api:1.4
    resources:
      requests:
        cpu: 250m
        memory: 256Mi
      limits:
        memory: 512Mi` },
    { p: 'See how much is already booked on your nodes. Look for "Allocated resources" near the end:', cmd: 'kubectl describe nodes' },
    { p: 'Make a Pod that is much too big, and see why it waits:', file: 'big.yaml', text: `apiVersion: v1
kind: Pod
metadata:
  name: big
spec:
  containers:
    - name: big
      image: nginx:alpine
      resources:
        requests:
          memory: 9000Gi`, cmd: 'kubectl apply -f big.yaml\nkubectl get pod big\nkubectl describe pod big', see: 'The status is <code>Pending</code>, and the Events say <code>Insufficient memory</code>.' },
    { p: 'Clean up:', cmd: 'kubectl delete -f big.yaml' }] },
  quiz: [
    { q: 'A container uses more memory than its limit. What happens?', a: ['It is stopped (OOMKilled) and started again', 'It gets slower until it uses less memory', 'Nothing, because a limit is only advice', 'The whole node is stopped and started again'], why: 'A program can wait for CPU time, but it cannot wait for memory. So the container is stopped, and then the kubelet starts it again.' },
    { q: 'A container wants more CPU than its limit. What happens?', a: ['It gets slower', 'It is stopped', 'It moves to another node', 'The limit grows by itself'], why: 'CPU is time. The container simply waits for its next turn.' },
    { q: 'Two nodes have 2 GB free each. A new Pod requests 3 GB. What happens?', a: ['The Pod stays Pending', 'The Pod is cut in two', 'It runs with 2 GB', 'Kubernetes deletes other Pods with the same importance'], why: 'A Pod must fit on one node. It waits until there is enough free space, or until you add a node.' },
    { q: 'Which number does the scheduler use to find a node?', a: ['The request', 'The limit', 'The size of the image', 'The memory that is used right now'], why: 'Only the reservations count. A node can be fully booked, although its Pods use very little right now.' }
  ]
});

lesson({
  id: 'run-a-database', part: 4, title: 'Run a database', sum: 'StatefulSet: Pods with a fixed name and their own disk.',
  h: 'Run a database: Pods with a name and a disk',
  lead: 'Your shop needs a database with three copies. Each copy has its own data. Now it is important who is who.',
  scene: {
    alt: 'Three database Pods with the fixed names db-0, db-1 and db-2. Each has its own disk. When db-1 is replaced, it keeps its name and its disk.',
    wide: 'api dns . | p0 p1 p2 | v0 v1 v2', tall: 'api dns . | p0 p1 p2 | v0 v1 v2', gapy: '42px',
    nodes: [
      pod('api', 'api', '', 'aqua'), dev('dns', 'book', 'Cluster DNS'),
      pod('p0', 'db-0', 'main', 'pink'), pod('p1', 'db-1', 'copy', 'pink'), pod('p2', 'db-2', 'copy', 'pink'),
      dev('v0', 'disk', 'data-db-0'), dev('v1', 'disk', 'data-db-1'), dev('v2', 'disk', 'data-db-2')
    ],
    wires: ['api-p0', 'api~dns', 'p0-v0', 'p1-v1', 'p2-v2', 'p0-p1', 'p1-p2'],
    init: { dns: { hide: true }, p0: { label: 'db-x7k2', sub: '' }, p1: { label: 'db-m4p9', sub: '' }, p2: { label: 'db-q3v8', sub: '' }, v0: { hide: true }, v1: { hide: true }, v2: { hide: true }, 'p0-p1': { hide: true }, 'p1-p2': { hide: true }, 'api-p0': { hide: true } },
    steps: [
      { t: 'Why not a Deployment?', d: 'In a Deployment all Pods are equal. They have random names, and nobody is special. But in a database one copy is the <b>main</b> one: it takes all new data. The others follow. So api must know exactly which one is the main one.',
        play: [say('api', 'Which one is the main database?'), put({ p0: { on: true }, p1: { on: true }, p2: { on: true } })] },
      { t: 'Fixed names, one after the other', d: 'A <b>StatefulSet</b> gives its Pods fixed names with a number: db-0, db-1, db-2. It starts them in this order, and each one waits until the one before is ready.',
        set: { p0: { hide: true, label: 'db-0', sub: 'main' }, p1: { hide: true, label: 'db-1', sub: 'copy' }, p2: { hide: true, label: 'db-2', sub: 'copy' } },
        play: [put({ p0: { hide: false, on: true } }, 900), put({ p1: { hide: false, on: true } }, 900), put({ p2: { hide: false, on: true } })] },
      { t: 'Each Pod has its own disk', d: 'The StatefulSet also creates a claim for each Pod. The disk <code>data-db-1</code> belongs to db-1, and to nobody else.',
        play: [put({ v0: { hide: false, on: true } }, 600), put({ v1: { hide: false, on: true } }, 600), put({ v2: { hide: false, on: true } })] },
      { t: 'Same name, same disk', d: 'db-1 dies. The new Pod is called db-1 again, and it gets the same disk again. It can go on exactly where the old one stopped.',
        play: [put({ p1: { hide: true } }, 1000), put({ p1: { hide: false, on: true } }), back('v1 p1', 'my old data'), say('p1', 'I am db-1 again')] },
      { t: 'Call exactly one Pod', d: 'A normal Service would choose any Pod. Here api must write to db-0. A <b>headless Service</b> gives every Pod its own DNS name, for example <code>db-0.db</code>.',
        play: [put({ dns: { hide: false }, 'api-p0': { hide: false } }), go('api dns', 'db-0.db?'), back('dns api', '10.244.1.7'), go('api p0', 'write order 7'), go('p0 v0', 'order 7')] },
      { t: 'What it does not do', d: 'A StatefulSet does not copy the data from db-0 to the others, and it makes no backups. The database itself must do this, or an <b>operator</b>. An operator is a program that knows how to look after one kind of database.',
        play: [put({ 'p0-p1': { hide: false }, 'p1-p2': { hide: false } }), say('p0', 'Copying is my own job'), go('p0 p1', 'order 7'), go('p1 p2', 'order 7')] }
    ]
  },
  remember: ['StatefulSet = fixed names, fixed order, and one disk for each Pod.', 'A replaced Pod gets the same name and the same disk.', 'With a headless Service you can call one Pod: <code>db-0.db</code>.', 'Copying data and making backups is not the job of the StatefulSet.'],
  words: [['StatefulSet', 'Like a Deployment, but every Pod has a fixed name and its own disk.'], ['Stateless', 'An app without its own data. Any copy can do any work.'], ['Stateful', 'An app with its own data, such as a database.'], ['Headless Service', 'A Service without its own address. DNS gives you the addresses of the Pods directly.'], ['Operator', 'A program in the cluster that knows how to look after one special app.']],
  when: { use: ['Databases and message queues', 'Apps where each copy needs its own disk or its own name'], skip: ['Websites and APIs without their own data. Use a Deployment', 'You have no time to look after a database. Then a managed database from your cloud is often the better choice'] },
  doit: { steps: [
    { p: 'Save this as <code>db.yaml</code>. <code>clusterIP: None</code> makes the Service headless. The password is only for practice. In real life it belongs in a Secret:', file: 'db.yaml', text: `apiVersion: v1
kind: Service
metadata:
  name: db
spec:
  clusterIP: None
  selector:
    app: db
  ports:
    - port: 5432
---
apiVersion: apps/v1
kind: StatefulSet
metadata:
  name: db
spec:
  serviceName: db
  replicas: 2
  selector:
    matchLabels:
      app: db
  template:
    metadata:
      labels:
        app: db
    spec:
      containers:
        - name: postgres
          image: postgres:18
          env:
            - name: POSTGRES_PASSWORD
              value: practice
          ports:
            - containerPort: 5432
          volumeMounts:
            - name: data
              mountPath: /var/lib/postgresql
  volumeClaimTemplates:
    - metadata:
        name: data
      spec:
        accessModes: ["ReadWriteOnce"]
        resources:
          requests:
            storage: 1Gi` },
    { p: 'Apply it. Look at the names of the Pods and the claims:', cmd: 'kubectl apply -f db.yaml\nkubectl rollout status statefulset db\nkubectl get pods,pvc', see: 'You see db-0 and db-1, and the claims data-db-0 and data-db-1. These are two separate databases. Nobody copies data between them yet.' },
    { p: 'Delete one Pod. It comes back with the same name:', cmd: 'kubectl delete pod db-1\nkubectl get pods' },
    { p: 'Clean up. The claims stay on purpose, so delete them too:', cmd: 'kubectl delete -f db.yaml\nkubectl delete pvc data-db-0 data-db-1' }] },
  quiz: [
    { q: 'What does a StatefulSet give to each Pod?', many: ['A fixed name', 'Its own volume'], not: ['A copy of the data of the other Pods', 'A public address'], why: 'Name and disk stay the same, even when the Pod is replaced. Copying data is the job of the database.' },
    { q: 'The Pod <code>db-1</code> is deleted. What is the new Pod called?', a: ['<code>db-1</code>', '<code>db-3</code>', '<code>db-x7k2</code>', '<code>db-1-new</code>'], why: 'The name belongs to the place, not to one Pod. And the disk data-db-1 comes back with it.' },
    { q: 'The headless Service is called <code>db</code>. How does api reach exactly the first database Pod?', a: ['<code>db-0.db</code>', '<code>db</code>', '<code>localhost</code>', '<code>data-db-0</code>'], why: 'First the name of the Pod, then the name of the Service. The name db alone could give any of the Pods.' },
    { q: 'Your website has no data of its own. Should it be a StatefulSet?', a: ['No, a Deployment is simpler and fits better', 'Yes, it is safer', 'Yes, because it has more than one Pod', 'No, it should be a DaemonSet'], why: 'If any copy can do any work, the names are not important. Then use a Deployment.' }
  ]
});

lesson({
  id: 'one-per-node', part: 4, title: 'One on every node', sum: 'DaemonSet: logs and monitoring from each node.',
  h: 'One helper on every node',
  lead: 'Something is broken, and you want to read the logs of all Pods in one place. So you need a log collector on every node: not more, not less.',
  scene: {
    alt: 'A DaemonSet puts exactly one log collector on every node. When a new node joins the cluster, it gets one too.',
    wide: 'n1 n2 n3 | store store store', tall: 'n1 n2 n3 | store store store', gapy: '44px',
    nodes: [
      slab('n1', 'Node 1', '', 'a1 | l1', 'a1 | l1', [pod('a1', 'web', 'writes logs', 'yellow'), pod('l1', 'logs', '', 'white')]),
      slab('n2', 'Node 2', '', 'a2 | l2', 'a2 | l2', [pod('a2', 'api', 'writes logs', 'aqua'), pod('l2', 'logs', '', 'white')]),
      slab('n3', 'Node 3', 'new', 'a3 | l3', 'a3 | l3', [pod('a3', 'web', 'writes logs', 'yellow'), pod('l3', 'logs', '', 'white')]),
      bar('store', 'All logs in one place', '', { cls: 'svc' })
    ],
    wires: ['a1-l1', 'a2-l2', 'a3-l3', 'l1-store', 'l2-store', 'l3-store'],
    init: { n3: { hide: true }, a3: { hide: true }, l1: { hide: true }, l2: { hide: true }, l3: { hide: true }, store: { hide: true } },
    steps: [
      { t: 'The logs are on many nodes', d: 'Every node keeps the log files of its own containers. <code>kubectl logs</code> shows you one Pod after the other, and when a Pod is deleted, its logs are gone too. With 500 Pods nobody can search like this.',
        play: [say('a1', 'My logs are here'), wait(900), put({ a1: { say: '' } }, 100), say('a2', 'And mine are here')] },
      { t: 'A Deployment does not fit', d: 'You start a Deployment with 2 log collectors. But a Deployment looks only at the number, not at the place. Both can land on node 1, and then node 2 has none.',
        play: [put({ l1: { hide: false, on: true, label: 'logs ×2' } }), put({ n2: bad('no collector') })] },
      { t: 'DaemonSet: one on every node', d: 'A <b>DaemonSet</b> has no number of replicas. Its rule is simple: every node gets exactly one Pod.',
        set: { n2: clear, l1: { hide: true, label: 'logs' } }, play: [put({ l1: { hide: false, on: true }, l2: { hide: false, on: true } })] },
      { t: 'Each one looks after its node', d: 'The collector reads the log files of its own node and sends them to one central place. Now you can search in all logs at the same time.',
        play: [put({ store: { hide: false } }), all(seq(go('a1 l1', 'log'), go('l1 store', 'log')), seq(go('a2 l2', 'log'), go('l2 store', 'log'))), put({ store: { on: true } })] },
      { t: 'A new node comes', d: 'The shop grows, and you add node 3. The DaemonSet sees it and starts a collector there, without any work for you. If you remove a node, its collector goes too.',
        play: [put({ n3: { hide: false, on: true } }, 900), put({ l3: { hide: false, on: true } }), put({ a3: { hide: false } }), go('a3 l3', 'log'), go('l3 store', 'log')] }
    ]
  },
  remember: ['A DaemonSet runs one Pod on every node.', 'You do not set a number. The number of nodes decides.', 'New nodes get their Pod by themselves.', 'Your cluster already uses it, for example for kube-proxy and for the network plugin.'],
  words: [['DaemonSet', 'Runs exactly one copy of a Pod on every node.'], ['Daemon', 'An old word for a program that works quietly in the background.'], ['Monitoring', 'Measuring all the time if everything is well.']],
  when: { use: ['Log collectors', 'Monitoring helpers that measure each node', 'Network plugins and storage drivers'], skip: ['Normal apps such as websites. Use a Deployment', 'Work that ends. Use a Job'] },
  doit: { title: 'The YAML', steps: [
    { p: 'It looks like a Deployment, but there are no <code>replicas</code>. The folder <code>/var/log</code> of the node is mounted, so that the collector can read it:', file: 'logs.yaml', text: `apiVersion: apps/v1
kind: DaemonSet
metadata:
  name: log-collector
spec:
  selector:
    matchLabels:
      app: log-collector
  template:
    metadata:
      labels:
        app: log-collector
    spec:
      containers:
        - name: collector
          image: fluent/fluent-bit
          volumeMounts:
            - name: varlog
              mountPath: /var/log
              readOnly: true
      volumes:
        - name: varlog
          hostPath:
            path: /var/log`, see: 'This is only the frame. A real collector also needs its own settings: which files it should read, and where it should send them.' },
    { p: 'See which DaemonSets your cluster already has:', cmd: 'kubectl get daemonsets -A', see: 'In a kind cluster you see <code>kube-proxy</code> and the network plugin <code>kindnet</code>.' }] },
  notes: [{ t: 'Why does one node stay empty?', d: 'Some nodes have a <b>taint</b>. This is a sign that says "no normal Pods here". Control plane nodes often have one. A DaemonSet skips these nodes, unless you add a <b>toleration</b>, which means "I may go there anyway".' }],
  quiz: [
    { q: 'Your cluster has 5 nodes and a DaemonSet. You add a sixth node. What happens?', a: ['The new node gets its Pod by itself', 'Nothing until you change the number of replicas', 'A Pod moves from an old node to the new one', 'The DaemonSet stops'], why: 'The rule is "one on every node", so a new node simply gets one too.' },
    { q: 'Which programs fit a DaemonSet?', many: ['A log collector', 'A helper that measures each node'], not: ['The website of the shop', 'A backup that runs once at night'], why: 'The question is: do I need it once on every node? A website needs a number of copies, and a backup needs a clock.' },
    { q: 'Where do you write the number of replicas in a DaemonSet?', a: ['Nowhere, the number of nodes decides', 'Under <code>spec.replicas</code>, like always', 'In the Service in front of the Pods', 'In the image, as a setting'], why: 'One for each node: 3 nodes make 3 Pods, 50 nodes make 50 Pods.' },
    { q: 'Why is a Deployment with 5 replicas on 5 nodes not the same?', a: ['Two Pods can land on one node, and another node has none', 'A Deployment cannot read the logs of the other Pods', 'A Deployment allows at most 3 replicas on 5 nodes', 'It is the same, because every node always gets one Pod'], why: 'The scheduler tries to spread the Pods, but it does not promise it. A DaemonSet does.' }
  ]
});

lesson({
  id: 'nightly-backup', part: 4, title: 'Every night a backup', sum: 'Job and CronJob: work that ends.',
  h: 'Every night a backup: work that ends',
  lead: 'A website should run forever. A backup should run once, finish, and be quiet until tomorrow. For this kind of work there are Jobs.',
  scene: {
    alt: 'A CronJob starts a Job at two o\'clock in the night. The Job starts a Pod that reads the database and writes a backup.',
    wide: 'cron job po db | cron job po store / 0.8fr 1.1fr 1fr 0.9fr', tall: 'cron job | po po | db store',
    nodes: [
      dev('cron', 'clock', 'CronJob', '0 2 * * *'), bar('job', 'Job backup', '', { cls: 'svc' }), pod('po', 'backup', '', 'orange'),
      pod('db', 'db', '', 'pink'), dev('store', 'cloud', 'Backup store', 'empty')
    ],
    wires: ['cron-job', 'job-po', 'po-db', 'po-store'],
    init: { cron: { hide: true } },
    steps: [
      { t: 'A Deployment never stops', d: 'You run the backup as a Deployment. It finishes after 5 minutes. But the Deployment thinks: "My program has stopped, I must start it again." So the backup runs again and again, all day long.',
        set: { job: { label: 'Deployment backup' } }, play: [back('db po', 'data'), go('po store', 'backup'), put({ po: { sub: 'finished' } }, 700), say('job', 'Stopped? Start again!'), put({ po: { sub: 'started again', ...bad('again') } })] },
      { t: 'A Job runs until the work is done', d: 'A <b>Job</b> starts a Pod and waits until the program ends without an error. Then the Job is <b>Complete</b>. The Pod stays there, stopped, so that you can still read its logs.',
        set: { job: { label: 'Job backup' }, po: { sub: '', ...clear } }, play: [go('job po', 'start'), back('db po', 'data'), go('po store', 'backup.sql'), put({ po: { sub: 'Completed', ...ok('done') }, store: { sub: '1 backup' } }), say('job', 'Done. Good night.')] },
      { t: 'If it fails, it tries again', d: 'The network breaks in the middle, and the program ends with an error. The Job tries again, and waits a little longer each time. After 6 more tries it gives up and is marked as <b>Failed</b>.',
        set: { po: { sub: '', ...clear } }, play: [go('job po', 'start'), put({ po: bad('error') }, 900), say('job', 'I try again'), wait(300), put({ po: { ...busy('try 2'), on: true } }), back('db po', 'data'), go('po store', 'backup.sql'), put({ po: { sub: 'Completed', ...ok('done') }, store: { sub: '2 backups' }, job: { say: '' } })] },
      { t: 'A CronJob is a Job with a clock', d: 'You want a backup every night at 2 o\'clock. A <b>CronJob</b> starts a new Job at fixed times. The time is written as <code>0 2 * * *</code>. It looks strange, but the lab under this animation explains it.',
        set: { po: { hide: true, sub: '', ...clear }, job: { hide: true } }, play: [put({ cron: { hide: false, on: true } }), say('cron', 'Every night at 02:00')] },
      { t: 'Night after night', d: 'It is 2 o\'clock. The CronJob creates a Job, the Job creates a Pod, and the Pod makes the backup. Tomorrow the same happens again, with a new Job.',
        play: [put({ cron: { sub: 'Monday 02:00', on: true } }), put({ job: { hide: false, sub: 'Monday' } }), go('cron job', ''), put({ po: { hide: false } }), go('job po', ''), go('po store', 'backup.sql'), put({ po: { sub: 'Completed' }, store: { sub: '3 backups' } }, 900),
          put({ cron: { sub: 'Tuesday 02:00', on: true }, po: { hide: true } }), put({ job: { sub: 'Tuesday' } }), go('cron job', ''), put({ po: { hide: false, sub: '' } }), go('job po', ''), go('po store', 'backup.sql'), put({ po: { sub: 'Completed' }, store: { sub: '4 backups' } })] }
    ]
  },
  lab: 'cron',
  remember: ['Deployment: runs forever. Job: runs until it is done.', 'A CronJob starts a new Job at fixed times.', 'A Job tries again when the program ends with an error. So the same work can run twice, and your program must be ready for this.', 'A backup that you never tested is not a backup. Try to restore it.'],
  words: [['Job', 'Runs a Pod until its work is done.'], ['CronJob', 'Starts a Job at fixed times.'], ['Cron schedule', 'Five fields for the time: minute, hour, day, month, day of the week.'], ['Complete', 'The program ended without an error.']],
  when: { use: ['Job: one piece of work, for example making 10,000 pictures smaller or changing a database', 'CronJob: work at fixed times, for example backups, reports or cleaning up'], skip: ['Programs that must always answer, such as an API. Use a Deployment', 'Work that must start within a second. A CronJob can be some seconds late'] },
  doit: { steps: [
    { p: 'This CronJob runs every minute, so that you do not have to wait until 2 o\'clock:', file: 'backup.yaml', text: `apiVersion: batch/v1
kind: CronJob
metadata:
  name: backup
spec:
  schedule: "* * * * *"
  concurrencyPolicy: Forbid
  jobTemplate:
    spec:
      template:
        spec:
          restartPolicy: OnFailure
          containers:
            - name: backup
              image: alpine
              command: ["sh", "-c", "echo I make a backup; sleep 5; echo done"]` },
    { p: 'Apply it, wait one or two minutes, and look:', cmd: 'kubectl apply -f backup.yaml\nkubectl get cronjobs,jobs,pods', see: 'There is a new Job every minute, and its Pod is <code>Completed</code>.' },
    { p: 'Do not want to wait? Start the Job by hand and read what it wrote:', cmd: 'kubectl create job now --from=cronjob/backup\nkubectl wait --for=condition=Complete job/now --timeout=2m\nkubectl logs job/now' },
    { p: 'Clean up:', cmd: 'kubectl delete job now\nkubectl delete -f backup.yaml' }] },
  notes: [{ t: 'Two settings that save you trouble', d: ['<code>concurrencyPolicy: Forbid</code> means: if the last backup is still running, do not start a second one.', '<code>timeZone: "Europe/Berlin"</code> sets the time zone. Without it, the clock of the control plane counts, and this is often UTC.'] }],
  quiz: [
    { q: 'You want to make 10,000 old pictures smaller. After that, the work is finished. What do you use?', a: ['A Job', 'A Deployment', 'A CronJob', 'A DaemonSet'], why: 'The work has an end, and it does not repeat. This is a Job.' },
    { q: 'What does the schedule <code>0 2 * * *</code> mean?', a: ['Every day at 02:00', 'Every 2 minutes', 'Every second day', 'On the 2nd of every month'], why: 'Minute 0, hour 2, and every day, every month, every weekday.' },
    { q: 'Why is a Deployment wrong for a backup?', a: ['When the program has finished, the Deployment starts it again', 'When the night comes, the Deployment stops all of its Pods', 'When a Pod belongs to a Deployment, it cannot read a database', 'When the backup is big, the Deployment needs a Service'], why: 'A Deployment wants its Pods to run all the time. For a backup, "finished" is good news.' },
    { q: 'Sometimes a backup takes longer than a day. How do you stop two from running together?', a: ['<code>concurrencyPolicy: Forbid</code>', '<code>replicas: 1</code>', '<code>restartPolicy: Always</code>', 'You need a second cluster'], why: 'With Forbid, the CronJob skips a start as long as the last Job is still running.' }
  ]
});

lesson({
  id: 'one-address', part: 4, title: 'Many apps, one address', sum: 'Gateway API and Ingress.',
  h: 'Many apps behind one address',
  lead: 'Your shop has a website, an API and an admin page. Customers should type one simple name, and everything should use HTTPS.',
  scene: {
    alt: 'A Gateway reads the name and the path of each request and sends it to the right Service: web, api or admin.',
    wide: 'users gw s1 p1 | users gw s2 p2 | users gw s3 p3 / 0.8fr 1.6fr 1fr 0.8fr', tall: 'users users users | gw gw gw | s1 s2 s3 | p1 p2 p3', gapy: '34px',
    nodes: [
      dev('users', 'people', 'Customers'),
      list('gw', 'Gateway', [['shop.example/', 'web'], ['shop.example/api', 'api'], ['admin.shop.example', 'admin']]),
      bar('s1', 'Service web', '', { cls: 'svc' }), bar('s2', 'Service api', '', { cls: 'svc' }), bar('s3', 'Service admin', '', { cls: 'svc' }),
      pod('p1', 'web', '', 'yellow'), pod('p2', 'api', '', 'aqua'), pod('p3', 'admin', '', 'orange')
    ],
    wires: ['users-gw', 'gw-s1', 'gw-s2', 'gw-s3', 's1-p1', 's2-p2', 's3-p3', 'users-s1', 'users-s2', 'users-s3'],
    init: { gw: { hide: true, rows: [['', ''], ['', ''], ['', '']] }, s1: { sub: 'address 1' }, s2: { sub: 'address 2' }, s3: { sub: 'address 3' } },
    steps: [
      { t: 'Three apps, three addresses', d: 'Each Service has the type LoadBalancer. So you have three public addresses, three load balancers and three bills. And each app needs its own certificate for HTTPS.',
        play: [all(go('users s1', ''), go('users s2', ''), go('users s3', '')), say('users', 'Three addresses? Which one do I need?')] },
      { t: 'One entrance for all', d: 'A <b>Gateway</b> is one entrance with one public address. The Services go back to the normal type, ClusterIP. Nobody can reach them directly from outside any more.',
        set: { 'users-s1': { hide: true }, 'users-s2': { hide: true }, 'users-s3': { hide: true }, s1: { sub: '' }, s2: { sub: '' }, s3: { sub: '' } }, play: [put({ gw: { hide: false, on: true } }), go('users gw', 'shop.example')] },
      { t: 'It reads the path', d: 'You know from the HTTP lesson that a request has a path. The rules are written in an <b>HTTPRoute</b>: everything that starts with <code>/api</code> goes to api, and the rest goes to web.',
        set: { gw: { rows: [['shop.example/', 'web'], ['shop.example/api', 'api'], ['', '']] } }, play: [go('users gw', 'GET /shoes'), put({ gw: { mark: 0 } }, 300), go('gw s1 p1', 'GET /shoes'), go('users gw', 'GET /api/cart'), put({ gw: { mark: 1 } }, 300), go('gw s2 p2', 'GET /api/cart')] },
      { t: 'It reads the name', d: 'Another name can use the same address. Requests for <code>admin.shop.example</code> go to the admin page. The name is in the request too, in the line <code>Host</code>.',
        set: { gw: { rows: [['shop.example/', 'web'], ['shop.example/api', 'api'], ['admin.shop.example', 'admin']], mark: [] } }, play: [go('users gw', 'admin.shop.example'), put({ gw: { mark: 2 } }, 300), go('gw s3 p3', 'GET /')] },
      { t: 'HTTPS in one place', d: 'The certificate lives in the Gateway. It opens the encrypted request, reads it, and passes it on. Your apps do not have to care about certificates at all.',
        set: { gw: { mark: [] } }, play: [put({ gw: ok('certificate') }), go('users gw', 'https'), go('gw s1 p1', 'http')] },
      { t: 'Somebody must do the work', d: 'Gateway and HTTPRoute are only descriptions. A program must read them and move the traffic: the <b>controller</b>. Your cloud may already have one, or you install one, for example Envoy Gateway, Traefik or NGINX Gateway Fabric.',
        set: { gw: clear }, play: [say('gw', 'No controller, no traffic'), wait(500), go('users gw', 'GET /')] }
    ]
  },
  remember: ['One Gateway, one address, many apps.', 'An HTTPRoute holds the rules: which name and which path goes to which Service.', 'Certificates for HTTPS live in one place.', 'You need a controller, the program that does the work. A new cluster has none, and it does not even know the words Gateway and HTTPRoute.'],
  words: [['Gateway', 'The entrance: address, port and certificate.'], ['HTTPRoute', 'The rules: which request goes to which Service.'], ['GatewayClass', 'Says which controller looks after the Gateway.'], ['Controller', 'The program that does what the YAML describes.'], ['Ingress', 'The older object for the same job.']],
  when: { use: ['You have more than one website or API', 'You want HTTPS and certificates in one place', 'You want to choose by name or by path'], skip: ['Only Pods inside the cluster call the app, for example a database. Then a Service is enough', 'It is only for you. Use <code>kubectl port-forward</code>'] },
  tables: [{ title: 'Ingress or Gateway API?', text: 'Both do the same basic job. Ingress still works, and it is not removed, but it gets no new features.', head: ['Question', 'Ingress', 'Gateway API'], rows: [
    ['How old is it?', 'Older. You find it in many clusters', 'Newer. Recommended for new projects'],
    ['New features?', 'No, it is frozen', 'Yes'],
    ['Who writes what?', 'Everything is in one object', 'The cluster team writes the Gateway, the app team writes the HTTPRoute'],
    ['Can it share traffic, for example 90% and 10%?', 'Only with special settings of each controller', 'Yes, it is built in']] }],
  doit: { title: 'The YAML', text: 'You need a Gateway controller in your cluster before this works. In a new cluster, kubectl answers <code>no matches for kind "Gateway"</code>. The name under <code>gatewayClassName</code> comes from the documentation of your controller.', steps: [
    { file: 'gateway.yaml', text: `apiVersion: gateway.networking.k8s.io/v1
kind: Gateway
metadata:
  name: shop
spec:
  gatewayClassName: example
  listeners:
    - name: http
      protocol: HTTP
      port: 80
---
apiVersion: gateway.networking.k8s.io/v1
kind: HTTPRoute
metadata:
  name: shop
spec:
  parentRefs:
    - name: shop
  hostnames: ["shop.example"]
  rules:
    - matches:
        - path:
            type: PathPrefix
            value: /api
      backendRefs:
        - name: api
          port: 80
    - backendRefs:
        - name: web
          port: 80`, see: 'This example has only HTTP. For HTTPS you add a second listener with port 443 and your certificate.' }] },
  notes: [{ t: 'If you read about "Ingress NGINX"', d: 'This was the most popular Ingress controller for many years. The project was retired in March 2026 and gets no more security updates. If your cluster still uses it, plan to change. Do not mix it up with the controllers of the company behind NGINX. They have similar names and are still maintained.' }],
  quiz: [
    { q: 'How does the Gateway know which app should get a request?', a: ['It reads the name and the path in the HTTP request', 'It takes the app that uses the least CPU at the moment', 'It looks at the IP address of the customer', 'It sends the request to all apps, and one answers'], why: 'HTTP requests carry the name of the site and the path. The rules in the HTTPRoute compare both.' },
    { q: 'You applied a Gateway, but it never gets an address. What is the most likely reason?', a: ['No Gateway controller is installed', 'The Pods have too much memory', 'The website has no pictures', 'The cluster has more than one node'], why: 'Gateway and HTTPRoute are only descriptions. A controller must read them and do the work.' },
    { q: 'Where do you write that <code>/api</code> goes to the Service <code>api</code>?', a: ['In an HTTPRoute', 'In the image', 'In a ConfigMap', 'In the Deployment of web'], why: 'The Gateway is the door. The HTTPRoute is the sign that shows the way behind the door.' },
    { q: 'You start a new project. Ingress or Gateway API?', a: ['Gateway API, because Ingress gets no new features', 'Ingress, because Gateway API is not finished', 'Neither, every app needs its own load balancer', 'Both at the same time'], why: 'Ingress still works in old clusters, but new features come only to the Gateway API.' }
  ]
});

lesson({
  id: 'protect-the-database', part: 4, title: 'Protect the database', sum: 'NetworkPolicy: who may talk to whom.',
  h: 'Only the API may talk to the database',
  lead: 'In the Docker part you used two networks as walls. In Kubernetes all Pods are in one big network. So you need another kind of wall.',
  scene: {
    alt: 'Without a policy, the attacked web Pod can read the database. With a NetworkPolicy, only the api Pod can reach it.',
    wide: 'web z | api z / 1fr 1.7fr', tall: 'web api | z z', gapy: '54px',
    nodes: [
      pod('web', 'web', 'app: web', 'yellow'), pod('api', 'api', 'app: api', 'aqua'),
      zone('z', 'Database', '', 'np db', 'np | db', [dev('np', 'shield', 'NetworkPolicy', 'nobody'), pod('db', 'db', 'app: db', 'pink')], { gapx: '60px', gapy: '40px' })
    ],
    wires: ['web-db', 'api-db', 'web-np', 'api-np', 'np-db'],
    init: { np: { hide: true } },
    steps: [
      { t: 'At first all doors are open', d: 'This is the normal rule in a cluster: every Pod can talk to every Pod. For api this is good, because it needs the database. But web can reach the database too, and it does not need to.',
        play: [go('api db', 'product 7?'), back('db api', 'price: 20'), go('web db', 'hello?'), say('db', 'I answer everybody')] },
      { t: 'Why this is a risk', d: 'web is open to the internet, so it is attacked first. If somebody breaks in, they can go straight to the database and read everything.',
        play: [put({ web: bad('attacked') }), go('web db', 'show all customers'), back('db web', 'all customers')] },
      { t: 'A guard at the door', d: 'A <b>NetworkPolicy</b> chooses Pods by their labels, here <code>app: db</code>. From this moment, all incoming traffic that is not allowed is blocked. We have not allowed anything yet, so nobody gets in.',
        set: { 'web-db': { hide: true }, 'api-db': { hide: true }, web: clear }, play: [put({ np: { hide: false, on: true } }), drop('api np', 'product 7?'), drop('web np', 'hello?')] },
      { t: 'Allow only what is needed', d: 'Now one rule: Pods with the label <code>app: api</code> may come in on port 5432. The guard compares the labels, not the IP addresses. So it still works when Pods are replaced.',
        play: [put({ np: { sub: 'api, port 5432', on: true } }), go('api np db', 'product 7?'), back('db np api', 'price: 20')] },
      { t: 'web hears nothing', d: 'The packets of web are thrown away without an answer. web waits, and after some time it says <b>timeout</b>. Remember the difference. Connection refused: nobody is listening. Timeout: there is probably a wall.',
        play: [drop('web np', 'show all customers'), say('web', 'No answer... timeout')] },
      { t: 'Does your network plugin help?', d: 'Kubernetes only saves the rule. The network plugin must do the work. Calico and Cilium can do it. Some simple plugins cannot. Then the policy exists, but it does nothing, and <b>nobody warns you</b>. So always test it.',
        play: [say('np', 'Test me!'), go('api np db', 'test'), drop('web np', 'test')] }
    ]
  },
  remember: ['Without a policy, every Pod can reach every Pod.', 'When a policy for incoming traffic chooses a Pod, only the allowed traffic gets in. The Pod itself may still call others.', 'Policies work with labels, not with IP addresses.', 'Check that your network plugin supports policies, and test them.'],
  words: [['NetworkPolicy', 'Rules that say who may talk to which Pods.'], ['Ingress (in a policy)', 'Traffic that comes in to a Pod. It is the same word as the Ingress object, but another thing.'], ['Egress', 'Traffic that goes out of a Pod.'], ['Timeout', 'No answer came, so the program stopped waiting.']],
  when: { use: ['Databases and other things with important data', 'Clusters that several teams share', 'When rules or customers ask for it'], skip: ['Do not write a rule for outgoing traffic without allowing DNS (port 53). Otherwise no name works any more', 'It does not replace passwords. Use both'] },
  doit: { steps: [
    { p: 'Create three Pods and a Service for the database. We use nginx for all of them, because we only test the connections:', cmd: `kubectl run db --image=nginx:alpine --labels=app=db --port=80 --expose
kubectl run api --image=nginx:alpine --labels=app=api
kubectl run web --image=nginx:alpine --labels=app=web
kubectl wait --for=condition=Ready pod/db pod/api pod/web --timeout=2m` },
    { p: 'Without a policy, web can reach db:', cmd: 'kubectl exec web -- wget -qO- -T 3 http://db', see: 'You see the welcome page. This is what we want to stop.' },
    { p: 'Save this policy. Our test database is nginx, so we use port 80. For PostgreSQL it would be 5432:', file: 'policy.yaml', text: `apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: db-only-from-api
spec:
  podSelector:
    matchLabels:
      app: db
  policyTypes: ["Ingress"]
  ingress:
    - from:
        - podSelector:
            matchLabels:
              app: api
      ports:
        - port: 80` },
    { p: 'Apply it, and test again. api works, web does not:', cmd: `kubectl apply -f policy.yaml
kubectl exec api -- wget -qO- -T 3 http://db
kubectl exec web -- wget -qO- -T 3 http://db`, see: 'The last command ends with <code>download timed out</code>. This works in a new kind cluster. If web still gets an answer, your network plugin does not support policies. On Windows, an old version of WSL can be the reason too.' },
    { p: 'Clean up:', cmd: 'kubectl delete -f policy.yaml\nkubectl delete pod web api db\nkubectl delete service db' }] },
  quiz: [
    { q: 'There is no NetworkPolicy in the cluster. Which Pods can reach the database?', a: ['All Pods', 'Only Pods on the same node', 'Only api', 'No Pods'], why: 'Without a policy, the network is completely open inside the cluster.' },
    { q: 'web gets a <b>timeout</b>, not "connection refused". What does this tell you?', a: ['The packets are probably blocked somewhere', 'No program is listening on this port', 'The password of the database is wrong', 'The name of the database does not exist'], why: 'Refused means that somebody said no: nobody is listening. Timeout means silence, and silence often comes from a wall.' },
    { q: 'You applied a policy, but web can still reach db. What do you check?', many: ['Does the network plugin support policies?', 'Do the labels in the policy match the labels of the Pods?'], not: ['Does the node have enough memory?', 'Is the image new enough?'], why: 'A policy that chooses no Pod, or a plugin that ignores policies, gives no error message. That is why you must test it.' },
    { q: 'You wrote a policy for outgoing traffic, and now api cannot find <code>db</code> by name. Why?', a: ['The policy also blocks DNS', 'The Service was deleted', 'api needs a new image', 'Names work only with Ingress'], why: 'To find a name, api must ask the cluster DNS on port 53. This is outgoing traffic, so you must allow it.' }
  ]
});

lesson({
  id: 'two-teams', part: 4, title: 'Two teams, one cluster', sum: 'Namespaces, quotas and access rights.',
  h: 'Two teams share one cluster',
  lead: 'Team shop and team pay work in the same cluster. Both call their app "web". How do they stay out of each other\'s way?',
  scene: {
    alt: 'Two namespaces, shop and pay, each with its own web Pod and its own memory share. Each person may only change their own namespace.',
    wide: 'ana ben | a b', tall: 'ana ben | a b', gapy: '44px',
    nodes: [
      dev('ana', 'person', 'Ana', 'team shop'), dev('ben', 'person', 'Ben', 'team pay'),
      zone('a', 'Namespace', 'shop', 'x1 w1 | q1 q1', 'w1 | x1 | q1', [pod('w1', 'web', '', 'yellow'), pod('x1', 'api', '', 'yellow'), tank('q1', 'Quota', [['used', 4, 'yellow']], { size: 8 })]),
      zone('b', 'Namespace', 'pay', 'w2 x2 | q2 q2', 'w2 | x2 | q2', [pod('w2', 'web', '', 'aqua'), pod('x2', 'api', '', 'aqua'), tank('q2', 'Quota', [['used', 6, 'aqua']], { size: 8 })])
    ],
    wires: ['ana-a', 'ben-b', 'ben-a', 'w1-w2'],
    init: { b: { hide: true }, a: { sub: 'default' }, x1: { hide: true }, x2: { hide: true }, q1: { hide: true }, q2: { hide: true }, 'ben-a': { hide: true }, 'w1-w2': { hide: true } },
    steps: [
      { t: 'Two apps with the same name', d: 'Both teams work in the same place. Ana has a Deployment called <code>web</code>. Now Ben applies another Deployment, also called <code>web</code>. Kubernetes thinks that it is an update, and Ana\'s website is gone.',
        play: [go('ana a', 'web'), put({ w1: { on: true } }), put({ 'ben-a': { hide: false } }, 200), go('ben a', 'web'), put({ w1: { paint: 'aqua', on: true } }), say('ana', 'Where is my website?')] },
      { t: 'Namespaces are like folders', d: 'Two files can have the same name if they are in different folders. A <b>namespace</b> is such a folder. Now there is a web in <code>shop</code> and another web in <code>pay</code>.',
        set: { a: { sub: 'shop' }, w1: { paint: 'yellow' }, 'ben-a': { hide: true } }, play: [put({ b: { hide: false, on: true }, x1: { hide: false }, x2: { hide: false } }), all(go('ana a', '-n shop'), go('ben b', '-n pay'))] },
      { t: 'Everybody gets a fair share', d: 'Team pay starts a big test and takes all the memory of the cluster. A <b>ResourceQuota</b> stops this. Each namespace may book at most 8 GB, so every Pod must say how much it needs. When the quota is full, new Pods are refused.',
        play: [put({ q1: { hide: false }, q2: { hide: false, on: true } }), go('ben b', '+ 4 GB'), put({ q2: { parts: [['used', 8, 'aqua']], ...bad('full') } }), say('ben', 'My Pod was refused')] },
      { t: 'Who may do what', d: '<b>RBAC</b> means role based access control. A <b>Role</b> is a list of allowed actions in one namespace. A <b>RoleBinding</b> gives this list to a person or a program. Ana may change things in shop. Ben may not.',
        set: { q2: { parts: [['used', 6, 'aqua']], ...clear }, 'ben-a': { hide: false } }, play: [go('ana a', 'update web'), put({ a: ok('allowed') }, 700), drop('ben a', 'delete web'), say('ben', 'Forbidden')] },
      { t: 'It is not a network wall', d: 'Many people think that a namespace also separates the network. It does not. A Pod in shop can call <code>http://web.pay</code> without a problem. If you want a wall, you need a NetworkPolicy.',
        set: { a: clear, 'ben-a': { hide: true } }, play: [put({ 'w1-w2': { hide: false } }, 200), go('w1 w2', 'http://web.pay'), say('w2', 'Hello neighbour')] }
    ]
  },
  remember: ['A namespace is a folder for objects. Names must be unique only inside it.', 'ResourceQuota: how much a namespace may book.', 'RBAC: who may do what in which namespace.', 'A namespace is not a network wall. For that you need a NetworkPolicy.'],
  words: [['Namespace', 'A folder for objects in the cluster.'], ['ResourceQuota', 'The most that one namespace may use.'], ['RBAC', 'The access rules of Kubernetes: role based access control.'], ['Role', 'A list of allowed actions in one namespace.'], ['RoleBinding', 'Gives a Role to a person, a group or a program.'], ['ServiceAccount', 'The identity of a program in the cluster.']],
  when: { use: ['Several teams share one cluster', 'You want to keep a test shop and other apps apart', 'You want to delete a whole group of things at once'], skip: ['Two customers who must never see each other\'s data. Then separate clusters are safer', 'Do not put your apps in <code>default</code> or in <code>kube-system</code>'] },
  doit: { steps: [
    { p: 'Create a namespace with a small quota:', file: 'team.yaml', text: `apiVersion: v1
kind: Namespace
metadata:
  name: shop
---
apiVersion: v1
kind: ResourceQuota
metadata:
  name: fair-share
  namespace: shop
spec:
  hard:
    pods: "2"` , cmd: 'kubectl apply -f team.yaml' },
    { p: 'Try to start 3 Pods in it. <code>-n shop</code> means "in the namespace shop":', cmd: 'kubectl create deployment web --image=nginx:alpine --replicas=3 -n shop' },
    { p: 'Wait some seconds, then look:', cmd: 'kubectl get deployment web -n shop\nkubectl get events -n shop', see: 'Only 2 of 3 Pods are there. In the events you find <code>exceeded quota: fair-share</code>.' },
    { p: 'Ask Kubernetes what somebody may do. Ben is not a real user here, so Ben may do nothing:', cmd: 'kubectl auth can-i delete deployments -n shop --as=ben', see: 'The answer is <code>no</code>.' },
    { p: 'Clean up. This deletes the namespace and everything in it:', cmd: 'kubectl delete namespace shop' }] },
  notes: [{ t: 'A Role in YAML', d: 'This is what "Ana may change Deployments in shop" looks like: a Role with <code>apiGroups: ["apps"]</code>, <code>resources: ["deployments"]</code> and <code>verbs: ["get", "list", "watch", "create", "update", "patch", "delete"]</code>, and a RoleBinding that connects this Role with Ana. Give people only the rights that they need.' }],
  quiz: [
    { q: 'Can two teams both have a Deployment called <code>web</code> in the same cluster?', a: ['Yes, in different namespaces', 'No, names are unique in the whole cluster', 'Yes, always', 'Only if they use the same image'], why: 'It is like two files with the same name in two folders.' },
    { q: 'One team books all the memory of the cluster, and the other team cannot start Pods. What would have helped?', a: ['A ResourceQuota for each namespace', 'A NetworkPolicy between the two teams', 'A bigger image for the second team', 'A CronJob that runs every night'], why: 'A quota limits how much one namespace may book. So nobody can take everything.' },
    { q: 'You type <code>kubectl delete deployment web -n shop</code> and get "Forbidden". Why?', a: ['RBAC does not allow you to do this', 'The Deployment does not exist', 'The Pods are still busy', 'You need more memory'], why: 'The API server knows who you are, but no Role allows this action. Ask the people who run the cluster.' },
    { q: 'Does a namespace block network traffic from other namespaces?', a: ['No, you need a NetworkPolicy for this', 'Yes, a namespace is always a wall', 'Yes, but only if it has a quota', 'No, and there is no way to do this'], why: 'A namespace sorts objects and rights. The Pod network stays open until you write a policy.' }
  ]
});

lesson({
  id: 'something-is-broken', part: 4, title: 'Something is broken', sum: 'Find the problem step by step.',
  h: 'Something is broken: find it step by step',
  lead: 'It is Monday, and the shop does not answer. Do not guess. A Pod passes five stations, and its status tells you where it stopped.',
  scene: {
    alt: 'Five stations of a Pod: find a node, get the image, start the app, be ready, be found by the Service. Each step shows the error message of one station.',
    wide: 's1 s2 s3 s4 s5 | cmd cmd cmd cmd cmd', tall: 's1 s2 | s4 s3 | s5 s5 | cmd cmd', gapy: '40px',
    nodes: [
      crate('s1', 'Node', 'a free place', 'white'), crate('s2', 'Image', 'download it', 'white'), crate('s3', 'Start', 'run the app', 'white'), crate('s4', 'Ready', 'probe says yes', 'white'), crate('s5', 'Service', 'finds the Pod', 'white'),
      term('cmd', 5)
    ],
    wires: ['s1-s2', 's2-s3', 's3-s4', 's4-s5'],
    init: {},
    steps: [
      { t: 'The way of a healthy Pod', d: 'First the Pod needs a node. Then the image is downloaded. The app starts. The readiness probe says yes. And the Service sends requests to it. If the shop is broken, one of these stations has failed.',
        play: [put({ s1: { paint: 'aqua', on: true } }, 600), put({ s2: { paint: 'aqua', on: true } }, 600), put({ s3: { paint: 'aqua', on: true } }, 600), put({ s4: { paint: 'aqua', on: true } }, 600), put({ s5: { paint: 'aqua', on: true } }, 400), type('cmd', 'kubectl get pods'), out('cmd', 'NAME    READY   STATUS    RESTARTS'), out('cmd', 'web-1   1/1     Running   0')] },
      { t: 'Pending: no node', d: 'The Pod waits for a node. Usually no node has enough free memory or CPU, or the storage claim is not ready. <code>kubectl describe pod</code> tells you the reason at the end, under Events.',
        set: { s1: { paint: 'white', ...bad('Pending') }, s2: { paint: 'white', dim: true }, s3: { paint: 'white', dim: true }, s4: { paint: 'white', dim: true }, s5: { paint: 'white', dim: true }, cmd: { lines: [] } },
        play: [type('cmd', 'kubectl describe pod web-1'), out('cmd', 'Events:'), out('cmd', '0/3 nodes are available: 3 Insufficient memory.')] },
      { t: 'ImagePullBackOff: no image', d: 'The node cannot download the image. Very often it is a typing mistake in the name or in the tag. Or the registry is private, and the cluster has no login for it.',
        set: { s1: { paint: 'aqua', ...clear }, s2: { dim: false, ...bad('ImagePullBackOff') }, cmd: { lines: [] } },
        play: [type('cmd', 'kubectl describe pod web-1'), out('cmd', 'Events:'), out('cmd', 'Failed to pull image "shop:1.55": not found')] },
      { t: 'CrashLoopBackOff: it stops again', d: 'The app starts, then it stops with an error, and Kubernetes starts it again. The waiting time grows: 10 seconds, 20, 40, up to 5 minutes. Read what the app wrote before it stopped, with <code>--previous</code>.',
        set: { s2: { paint: 'aqua', ...clear }, s3: { dim: false, ...bad('CrashLoopBackOff') }, cmd: { lines: [] } },
        play: [type('cmd', 'kubectl logs web-1 --previous'), out('cmd', 'Starting shop 1.5'), out('cmd', 'Error: DB_HOST is not set')] },
      { t: 'Running, but 0/1 ready', d: 'The app is running, but the readiness probe says no. So the Service sends no customers. The probe may use a wrong path or port, or the app cannot reach something that it needs.',
        set: { s3: { paint: 'aqua', ...clear }, s4: { dim: false, ...bad('0/1') }, cmd: { lines: [] } },
        play: [type('cmd', 'kubectl describe pod web-1'), out('cmd', 'Events:'), out('cmd', 'Readiness probe failed: HTTP probe failed with statuscode: 503')] },
      { t: 'All green, but no answer', d: 'All Pods are fine, but the Service does not find them. Under <code>Endpoints</code> you see the addresses of all ready Pods, and here there are none. Compare the selector with the labels of the Pods, letter by letter. If there are addresses, check the <code>TargetPort</code>: it must be the port where the app listens.',
        set: { s4: { paint: 'aqua', ...clear }, s5: { dim: false, ...bad('no address') }, cmd: { lines: [] } },
        play: [type('cmd', 'kubectl describe service web'), out('cmd', 'Selector:    app=wep'), out('cmd', 'TargetPort:  3000/TCP'), out('cmd', 'Endpoints:')] }
    ]
  },
  lab: 'doctor',
  remember: ['Start with <code>get</code>. If the app started and stopped again, read the <code>logs</code>. In all other cases, <code>describe</code> tells you more.', 'The status tells you the station. The Events tell you the reason.', 'For a crash, read the logs of the last try: <code>--previous</code>.', 'Service does not answer? <code>kubectl describe service</code> shows the selector, the targetPort and the addresses.'],
  words: [['ImagePullBackOff', 'The image cannot be downloaded. Kubernetes waits before the next try.'], ['CrashLoopBackOff', 'The app starts and stops again and again. Kubernetes waits longer each time.'], ['Events', 'The diary of an object. You see it at the end of kubectl describe.'], ['BackOff', 'Waiting a little longer after each failed try.']],
  tables: [{ title: 'What do you see, and what do you do?', head: ['You see', 'It usually means', 'Do this first'], rows: [
    ['<code>Pending</code>', 'No node has space, or the storage is not ready', '<code>kubectl describe pod NAME</code>'],
    ['<code>ImagePullBackOff</code>', 'Wrong image name or tag, or no login', 'Check the image name, letter by letter'],
    ['<code>CrashLoopBackOff</code>', 'The app stops with an error', '<code>kubectl logs NAME --previous</code>'],
    ['<code>OOMKilled</code>', 'The app used more memory than its limit', 'Raise the limit, or find the memory bug'],
    ['<code>Running</code>, but <code>0/1</code>', 'The readiness probe says no', '<code>kubectl describe pod NAME</code>'],
    ['Connection refused', 'The Service has no ready Pods, or its <code>targetPort</code> is wrong', '<code>kubectl describe service NAME</code>'],
    ['Timeout', 'Something blocks the packets', 'Look for a NetworkPolicy']] }],
  doit: { steps: [
    { p: 'Make a broken app on purpose. This image does not exist:', cmd: 'kubectl create deployment broken --image=nginx:oops' },
    { p: 'Wait some seconds, then look:', cmd: 'kubectl get pods\nkubectl describe pod -l app=broken', see: 'Read the Events at the end. They tell you what is wrong.' },
    { p: 'Repair it:', cmd: 'kubectl set image deployment broken nginx=nginx:alpine\nkubectl get pods' },
    { p: 'Now an app that stops with an error:', cmd: 'kubectl create deployment crash --image=alpine -- sh -c "echo DB_HOST is missing; exit 1"' },
    { p: 'Wait about half a minute, then look:', cmd: 'kubectl get pods\nkubectl logs deployment/crash', see: 'After some tries, the status is <code>CrashLoopBackOff</code>, and the log tells you why.' },
    { p: 'Clean up:', cmd: 'kubectl delete deployment broken crash' }] },
  quiz: [
    { q: 'A Pod shows <code>CrashLoopBackOff</code>. What do you type first?', a: ['<code>kubectl logs NAME --previous</code>', '<code>kubectl delete node</code>', '<code>kubectl scale deployment web --replicas=10</code>', '<code>kubectl get nodes</code>'], why: 'The app started and then stopped. Its last words are in the logs of the previous try.' },
    { q: 'A Pod is <code>Pending</code>. Which reasons are possible?', many: ['No node has enough free memory', 'Its storage claim is not ready'], not: ['The app has a bug in its code', 'The Service has the wrong selector'], why: 'Pending means that the Pod has not started yet. So the code of the app and the Service cannot be the reason.' },
    { q: 'A Pod shows <code>ImagePullBackOff</code>. What do you check first?', a: ['The name and the tag of the image', 'The free memory of all the nodes', 'The path of the readiness probe', 'The labels and the selector of the Service'], why: 'Most of the time it is a small typing mistake, for example 1.55 and not 1.5.' },
    { q: 'All Pods are Running and ready. But the Service does not answer. Put the checks in a good order.', order: ['Look at the addresses behind the Service', 'There are none, so correct the selector or the labels', 'Now there are addresses, but still no answer, so check the targetPort', 'The port is right too, so look for a NetworkPolicy'], why: 'Go from the most common reason to the less common ones. When all Pods are ready, an empty list is almost always a problem with labels.' }
  ]
});

lesson({
  id: 'choose-the-right-tool', part: 4, title: 'Choose the right tool', sum: 'The whole shop in one picture, and the final quiz.',
  h: 'Choose the right tool',
  lead: 'You know all the pieces now. Let us build the whole shop once more, piece by piece, and say for each piece why we chose it.',
  scene: {
    alt: 'The complete shop: customers, Gateway, web, api, database with a disk, settings, autoscaler, backup job and log collectors.',
    wide: 'users gw web api cm | . . hpa db vol | ds ds ds cj . / 1fr 1fr 1fr 1.2fr 1fr', tall: 'users gw | hpa web | cm api | vol db | ds cj', gapx: '24px', gapy: '42px',
    nodes: [
      dev('users', 'people', 'Customers'), bar('gw', 'Gateway', ''), pod('web', 'web ×3', 'Deployment', 'yellow'), pod('api', 'api ×2', 'Deployment', 'aqua'), pod('db', 'db-0', 'StatefulSet', 'pink'),
      dev('hpa', 'gear', 'HPA', 'more Pods'), dev('cm', 'key', 'Settings', 'and Secret'), dev('vol', 'disk', 'data-db-0', 'own disk'),
      bar('ds', 'DaemonSet', 'logs from every node', { cls: 'nic' }), dev('cj', 'clock', 'CronJob', 'backup')
    ],
    wires: ['users-gw', 'gw-web', 'web-api', 'api-db', 'hpa-web', 'cm-api', 'db-vol', 'cj-db'],
    init: { gw: { hide: true }, users: { hide: true }, db: { hide: true }, hpa: { hide: true }, cm: { hide: true }, vol: { hide: true }, ds: { hide: true }, cj: { hide: true }, 'cj-db': { hide: true } },
    steps: [
      { t: 'web and api: Deployments', d: 'Both have no data of their own, and all copies are equal. So each one is a <b>Deployment</b>. Each has a <b>Service</b> in front, so web can simply call <code>http://api</code>.',
        play: [put({ web: { on: true }, api: { on: true } }), go('web api', 'http://api')] },
      { t: 'The database: a StatefulSet', d: 'It has its own data and needs a fixed name. So it is a <b>StatefulSet</b>, and it gets its own disk with a <b>claim</b>.',
        play: [put({ db: { hide: false, on: true } }), put({ vol: { hide: false, on: true } }), go('api db vol', 'order 1')] },
      { t: 'The door for customers: a Gateway', d: 'Customers come from outside, and there is more than one app. So we take one <b>Gateway</b> with one address. The certificate lives there too.',
        play: [put({ users: { hide: false }, gw: { hide: false, on: true } }), go('users gw web', 'shop.example'), go('web api db', 'products?')] },
      { t: 'Settings and passwords', d: 'The same images run in the test shop too. So the settings come from a <b>ConfigMap</b>, and the database password comes from a <b>Secret</b>.',
        play: [put({ cm: { hide: false, on: true } }), go('cm api', 'DB_PASSWORD')] },
      { t: 'Sale day: the autoscaler', d: 'Sometimes there are many customers, sometimes only a few. So a <b>HorizontalPodAutoscaler</b> changes the number of web Pods.',
        play: [put({ hpa: { hide: false, on: true } }), all(go('users gw web', ''), seq(wait(200), go('users gw web', '')), seq(wait(400), go('users gw web', ''))), go('hpa web', '6 Pods'), put({ web: { label: 'web ×6', on: true } })] },
      { t: 'A wall around the data', d: 'Only api needs the database. So a <b>NetworkPolicy</b> closes the door for everybody else.',
        play: [put({ db: { ...ok('only api'), on: true } }), go('api db', 'products?')] },
      { t: 'The quiet workers', d: 'Every night, a <b>CronJob</b> saves a backup. It must read the database, so the NetworkPolicy gets a second rule for it. On every node, a <b>DaemonSet</b> collects the logs. Now the shop is complete, and you know the reason for every part.',
        play: [put({ cj: { hide: false, on: true }, 'cj-db': { hide: false }, db: ok('api, backup') }), back('db cj', 'backup'), put({ ds: { hide: false, on: true } })] }
    ]
  },
  lab: 'helper',
  remember: ['Start with the question: does it run forever, or does it end?', 'Then: does each copy need its own data? Yes means StatefulSet. No means Deployment.', 'Add a tool only when you have the problem that it solves.', 'A Deployment and a Service are enough for a first app.'],
  words: [['Workload', 'An app that runs in the cluster, for example a Deployment, a StatefulSet or a Job.'], ['Managed service', 'Your cloud runs it for you, for example a database.']],
  tables: [{ title: 'All tools on one page', head: ['You need', 'Use', 'Look again'], rows: [
    ['A website or an API, always running', 'Deployment', '<a href="#deployments">Deployments</a>'],
    ['A database with its own data', 'StatefulSet', '<a href="#run-a-database">Run a database</a>'],
    ['A helper on every node', 'DaemonSet', '<a href="#one-per-node">One on every node</a>'],
    ['Work that ends, once or every night', 'Job or CronJob', '<a href="#nightly-backup">Every night a backup</a>'],
    ['One name for many Pods', 'Service', '<a href="#services">Services</a>'],
    ['Customers from the internet', 'Gateway', '<a href="#one-address">Many apps, one address</a>'],
    ['Settings and passwords', 'ConfigMap and Secret', '<a href="#config-and-secrets">Settings and passwords</a>'],
    ['Data that stays', 'PersistentVolumeClaim', '<a href="#storage">Storage</a>'],
    ['More Pods when it is busy', 'HorizontalPodAutoscaler', '<a href="#sale-day">Sale day</a>'],
    ['A restart when the app freezes', 'Liveness probe', '<a href="#frozen-app">The app is frozen</a>'],
    ['A fair share of memory', 'Requests and limits', '<a href="#greedy-app">One app eats everything</a>'],
    ['Who may talk to whom', 'NetworkPolicy', '<a href="#protect-the-database">Protect the database</a>'],
    ['Several teams in one cluster', 'Namespaces, quota, RBAC', '<a href="#two-teams">Two teams, one cluster</a>']] }],
  notes: [
    { t: 'What to do next', d: ['Take a small app of your own. Write a Dockerfile, start it with Compose, and then run it in your practice cluster with a Deployment and a Service. This one exercise repeats most of the course.', 'After that, look at <b>Helm</b> and <b>Kustomize</b>. They help you when you have many YAML files.'] },
    { t: 'Clean up your computer', d: 'If you made the practice cluster and you do not need it any more, delete it with <code>kind delete cluster --name learn</code>.' }],
  quiz: [
    { q: 'The website of the shop needs 3 equal copies. It has no data of its own. What do you use?', a: ['A Deployment', 'A StatefulSet', 'A DaemonSet', 'A Job'], why: 'Equal copies, no own data, always running: this is a Deployment.' },
    { q: 'You run a PostgreSQL database. Each copy needs its own disk and a fixed name. What do you use?', a: ['A StatefulSet', 'A Deployment', 'A CronJob', 'A ConfigMap'], why: 'Fixed name and own disk are exactly what a StatefulSet gives.' },
    { q: 'A program must measure the temperature of every node. What do you use?', a: ['A DaemonSet', 'A Deployment with many replicas', 'A Gateway', 'A StatefulSet'], why: 'One on every node, also on new nodes: this is a DaemonSet.' },
    { q: 'The boss wants a sales report every Monday at 6:00. What do you use?', a: ['A CronJob', 'A Deployment', 'A liveness probe', 'A Service'], why: 'The work ends, and it repeats at fixed times. The schedule is <code>0 6 * * 1</code>.' },
    { q: 'web must always find api, although the Pods of api come and go. What do you put in front of api?', a: ['A Service', 'A volume', 'A quota', 'A Job'], why: 'A Service has a name and an address that stay. It sends each request to a Pod that is ready.' },
    { q: 'shop.example, api.shop.example and admin.shop.example should share one public address. What do you use?', a: ['A Gateway with HTTPRoutes', 'Three load balancers', 'Three NodePorts', 'A headless Service'], why: 'The Gateway reads the name in each request and sends it to the right Service.' },
    { q: 'In the evening you have five times as many customers as in the morning. What do you use?', a: ['A HorizontalPodAutoscaler', 'A StatefulSet with a volume', 'A second namespace', 'A NetworkPolicy'], why: 'It adds Pods in the evening and removes them later.' },
    { q: 'Only api may talk to the database. What do you use?', a: ['A NetworkPolicy', 'A namespace', 'A ConfigMap', 'A startup probe'], why: 'A namespace is not a network wall. A NetworkPolicy chooses by labels who may come in.' },
    { q: 'Where does the password of the database belong?', a: ['In a Secret that only a few people may read', 'In the image, next to the code of the app', 'In Git, so that the whole team can find it', 'In a ConfigMap, together with the other settings'], why: 'And remember: a Secret is base64, not encrypted. So limit who can read it, and turn on encryption in etcd.' },
    { q: 'Once a week, api freezes. The process is still there, but it does not answer. What helps?', a: ['A liveness probe', 'More memory for the node', 'A LoadBalancer', 'A ResourceQuota'], why: 'The kubelet asks again and again. When there is no answer three times, it restarts the container.' },
    { q: 'What should every container in a shared cluster have?', many: ['A memory request', 'A memory limit'], not: ['A public address', 'Its own node'], why: 'The request books its place. The limit protects its neighbours.' },
    { q: 'You bring your own app to the world. Put the steps in order.', order: ['Write a Dockerfile and build the image', 'Push the image to a registry', 'Apply a Deployment and a Service for your app', 'Open it to the internet with a Gateway'], why: 'Image, registry, Pods with a stable name, and then the door to the world. This is the whole course in four steps.' }
  ]
});
}
