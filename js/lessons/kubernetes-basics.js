'use strict';
{
const { dev, crate, pod, bar, slab, zone, list, code, term, go, back, drop, all, seq, put, wait, say, type, out, ok, bad, busy, clear } = Kit;

lesson({
  id: 'why-kubernetes', part: 3, title: 'Why Kubernetes?', sum: 'A manager that keeps your containers running.',
  h: 'Why Kubernetes: a manager for your containers',
  lead: 'Docker starts containers on one computer. Kubernetes keeps them running on many computers, day and night.',
  scene: {
    alt: 'A single server breaks and the shop is closed. With Kubernetes, copies of the website run on three nodes, and missing copies are started again.',
    wide: 'users users users | n1 n2 n3 | k8s k8s k8s', tall: 'users users users | n1 n2 n3 | k8s k8s k8s',
    nodes: [
      dev('users', 'people', 'Customers'),
      slab('n1', 'Server 1', '', 'p1 | p5', 'p1 | p5', [pod('p1', 'web', '', 'yellow'), pod('p5', 'web', '', 'yellow')]),
      slab('n2', 'Server 2', '', 'p2 | p4', 'p2 | p4', [pod('p2', 'web', '', 'yellow'), pod('p4', 'web', '', 'yellow')]),
      slab('n3', 'Server 3', '', 'p3 | p6', 'p3 | p6', [pod('p3', 'web', '', 'yellow'), pod('p6', 'web', '', 'yellow')]),
      bar('k8s', 'Kubernetes', '', { cls: 'svc' })
    ],
    wires: ['users-n1', 'users-n2', 'users-n3', 'k8s-n1', 'k8s-n2', 'k8s-n3'],
    init: { n2: { hide: true }, n3: { hide: true }, p4: { hide: true }, p5: { hide: true }, p6: { hide: true }, k8s: { hide: true } },
    steps: [
      { t: 'One computer is not enough', d: 'Your shop runs on one server. It works well. Then, at 3 o\'clock at night, this server breaks. The shop is closed until you wake up.',
        play: [go('users n1', 'buy shoes'), put({ n1: bad('broken') }, 700), drop('users n1', 'buy shoes'), say('users', 'The shop is closed!')] },
      { t: 'More computers, more work', d: 'So you add two servers and run a copy of the website on each. If one breaks, the others go on. But who starts the copies? Who checks them? Who replaces a broken one? For now, that is you.',
        set: { n1: clear, n2: { hide: false }, n3: { hide: false } }, play: [all(go('users n1', ''), go('users n2', ''), go('users n3', '')), say('n2', 'Who looks after us?')] },
      { t: 'You say what you want', d: 'Kubernetes is a manager for containers on many computers. You do not tell it every step. You only describe the result: "I want 3 copies of web." This is called the <b>desired state</b>.',
        set: { p1: { hide: true }, p2: { hide: true }, p3: { hide: true } }, play: [put({ k8s: { hide: false, on: true, sub: 'wanted: 3, running: 0' } }), say('k8s', '3 copies of web? I will do it.')] },
      { t: 'Kubernetes makes it true', d: 'It looks for computers with free space and starts the copies there. In Kubernetes each computer is called a <b>node</b>. All nodes together are a <b>cluster</b>.',
        set: { n1: { label: 'Node 1' }, n2: { label: 'Node 2' }, n3: { label: 'Node 3' } },
        play: [all(go('k8s n1', 'start'), go('k8s n2', 'start'), go('k8s n3', 'start')), put({ p1: { hide: false, on: true }, p2: { hide: false, on: true }, p3: { hide: false, on: true }, k8s: { sub: 'wanted: 3, running: 3' } })] },
      { t: 'It never stops checking', d: 'Kubernetes compares all the time: what is wanted, and what is running? If a copy crashes, the numbers are different, so it starts the copy again. This takes seconds, and nobody has to wake up.',
        play: [put({ p2: { ...bad('crashed') }, k8s: { sub: 'wanted: 3, running: 2' } }, 900), say('k8s', 'One is missing'), go('k8s n2', 'start'), put({ p2: { ...clear, on: true }, k8s: { sub: 'wanted: 3, running: 3' } })] },
      { t: 'Even a whole node can break', d: 'Node 1 dies. The other copies still answer the customers. Kubernetes waits about 5 minutes, because the node might come back. Then it starts the missing copy on another node.',
        play: [put({ n1: bad('broken'), k8s: { sub: 'wanted: 3, running: 2' } }, 700), go('users n3', 'buy shoes'), say('k8s', 'I wait 5 minutes'), wait(900), go('k8s n2', 'start'), put({ p4: { hide: false, on: true }, k8s: { sub: 'wanted: 3, running: 3', say: '' } })] }
    ]
  },
  remember: ['You describe the result that you want. Kubernetes does the steps.', 'It compares "wanted" and "running" all the time, and repairs the difference.', 'A node is one computer. A cluster is all the nodes together.', 'Your Docker images work in Kubernetes without any change.'],
  words: [['Kubernetes', 'A system that runs and repairs containers on many computers. Short form: K8s, because there are 8 letters between K and s.'], ['Cluster', 'All the computers that Kubernetes manages together.'], ['Node', 'One computer in the cluster.'], ['Desired state', 'What you want, for example 3 copies of web.']],
  tables: [{ title: 'Compose or Kubernetes?', head: ['Your situation', 'Use', 'Why'], rows: [
    ['One small website on one server', 'Compose', 'It is simple, and there is little to learn'],
    ['Developing on your laptop', 'Compose', 'One command starts everything'],
    ['The app must survive when a computer breaks', 'Kubernetes', 'It starts new copies on another node'],
    ['Many teams and many apps', 'Kubernetes', 'One system and the same rules for all of them']] }],
  notes: [{ t: 'Do you need Kubernetes?', d: 'Not always. Kubernetes solves big problems, but it also brings work: there is more to learn and more to look after. If one server with Compose is enough for you, that is a good choice.' }],
  quiz: [
    { q: 'What do you tell Kubernetes?', a: ['The result you want, for example "3 copies of web"', 'Every step, one after the other', 'The exact computer for every container', 'The time when it should check the containers'], why: 'You describe the desired state. Kubernetes finds the steps itself, and repeats them when something breaks.' },
    { q: 'You want 3 copies of web. At night, one of them crashes. What happens?', a: ['Kubernetes starts it again by itself', 'The shop is closed until the morning', 'Kubernetes waits for your command', 'The other two copies stop too'], why: 'Wanted is 3, running is 2. Kubernetes sees the difference and repairs it in seconds.' },
    { q: 'What is a node?', a: ['One computer in the cluster', 'One container in a Pod', 'One copy of your app in the cluster', 'One file with settings'], why: 'A node can be a real computer or a virtual machine. The containers run on the nodes.' },
    { q: 'Which of these are good reasons for Kubernetes?', many: ['The app must keep running when one computer breaks', 'You have many containers on many computers'], not: ['You have one small website on one server', 'You want to stop using containers'], why: 'For one small website, Compose is easier. Kubernetes runs containers, so it does not replace them.' }
  ]
});

lesson({
  id: 'inside-cluster', part: 3, title: 'Inside a cluster', sum: 'What happens after kubectl apply.',
  h: 'Inside a cluster: who does what',
  lead: 'A cluster is a small team. Every member has one clear job. Let us follow one order through the whole team.',
  scene: {
    alt: 'An order goes from a laptop to the API server, is saved in etcd, and passes the controllers and the scheduler. Then the kubelet on a worker node starts the container.',
    wide: 'cp cp | you n1 / 1fr 3.2fr', tall: 'cp cp | you n1 / 1fr 2.2fr', gapy: '44px',
    nodes: [
      slab('cp', 'Control plane', 'the brain', 'etcd ctrl sched | api api api', 'etcd ctrl sched | api api api', [
        dev('etcd', 'disk', 'etcd', 'memory'), dev('ctrl', 'gear', 'Controllers', 'watchers'), dev('sched', 'clip', 'Scheduler', 'planner'), bar('api', 'API server', 'front door')]),
      dev('you', 'laptop', 'You', 'kubectl'),
      slab('n1', 'Worker node', '', 'p rt kubelet', 'rt kubelet | p p', [
        pod('p', 'web', '10.244.1.5', 'yellow'), dev('rt', 'layers', 'containerd', 'runtime'), dev('kubelet', 'person', 'kubelet', 'helper')])
    ],
    wires: ['you-api', 'api-etcd', 'api-ctrl', 'api-sched', 'api-kubelet', 'kubelet-rt', 'rt-p'],
    init: { p: { hide: true } },
    steps: [
      { t: 'One brain, many hands', d: 'A cluster has two kinds of computers. The <b>control plane</b> is the brain: it decides. The <b>worker nodes</b> are the hands: they run your containers. We draw one worker, but usually there are more.',
        play: [put({ cp: { on: true } }, 1000), put({ cp: { on: false }, n1: { on: true } }, 800)] },
      { t: 'The API server is the front door', d: 'You type <code>kubectl apply</code>. <b>kubectl</b> is the tool on your laptop. It sends your order to the <b>API server</b>, which checks who you are and what you are allowed to do. Everything goes through this door.',
        play: [go('you api', 'I want 1 copy of web'), say('api', 'OK, you may do this')] },
      { t: 'etcd remembers', d: 'The API server saves your order in <b>etcd</b>, a small database. It is the memory of the cluster. This cluster runs in a data center, so you can even close your laptop now. The cluster knows what you want.',
        play: [go('api etcd', 'web: 1 copy'), put({ etcd: { on: true } })] },
      { t: 'Controllers see a difference', d: '<b>Controllers</b> compare all the time what is wanted and what is there. One of them sees: wanted 1, but there is no copy yet. So it asks for a new Pod. A <b>Pod</b> is a wrapper around your container, and the next lesson explains it.',
        play: [go('api ctrl', 'web: 1 copy'), say('ctrl', 'There is none'), back('ctrl api', 'create 1 Pod')] },
      { t: 'The scheduler chooses a node', d: 'The new Pod has no home yet. The <b>scheduler</b> looks for a node with enough free CPU and memory, and writes its choice down.',
        play: [go('api sched', 'Pod without a node'), back('sched api', 'use this worker')] },
      { t: 'The kubelet starts the container', d: 'On every node there is a helper, the <b>kubelet</b>. It sees that there is a Pod for its node. It asks the container runtime, here <b>containerd</b>, to download the image and start the container.',
        play: [go('api kubelet', 'a Pod for you'), go('kubelet rt', 'start web'), put({ p: { hide: false, on: true } })] },
      { t: 'It reports back', d: 'The kubelet reports that the Pod is running, and you can see it with <code>kubectl get pods</code>. From now on, the kubelet watches the container and starts it again if it crashes.',
        play: [back('kubelet api', 'web is running'), back('api you', 'Running')] }
    ]
  },
  remember: ['Everything goes through the API server.', 'etcd holds the desired state. If it is not in etcd, the cluster does not know about it.', 'Controllers see what is missing, the scheduler picks a node, the kubelet does the work.', 'kubectl is only the remote control. A cluster in a data center goes on working when your laptop is off.'],
  words: [['Control plane', 'The part of the cluster that decides: API server, etcd, scheduler and controllers.'], ['Worker node', 'A computer that runs your containers.'], ['kubectl', 'The command line tool that talks to the API server.'], ['etcd', 'The database that stores everything the cluster knows.'], ['Scheduler', 'Chooses a node for every new Pod.'], ['kubelet', 'The helper on every node. It starts and watches the containers.']],
  tables: [{ title: 'The team', head: ['Part', 'Where', 'Its job'], rows: [
    ['API server', 'Control plane', 'Takes every order and checks if it is allowed'],
    ['etcd', 'Control plane', 'Remembers everything'],
    ['Controller manager', 'Control plane', 'Runs the controllers, which repair differences'],
    ['Scheduler', 'Control plane', 'Finds a node for each new Pod'],
    ['kubelet', 'Every node', 'Starts and watches the containers of this node'],
    ['Container runtime', 'Every node', 'Really runs the containers, for example containerd'],
    ['kube-proxy', 'Every node', 'Makes Services work. You will meet them soon']] }],
  doit: { title: 'Make your own practice cluster', text: 'You need Docker, <code>kubectl</code> and a small tool called <code>kind</code>. kind builds a cluster out of Docker containers on your computer. If you do not have it, follow the <a href="https://kind.sigs.k8s.io/docs/user/quick-start/#installation" target="_blank" rel="noopener">kind installation page</a>.', steps: [
    { p: 'Create a cluster with the name <code>learn</code>. The first time takes some minutes:', cmd: 'kind create cluster --name learn', see: 'This cluster runs on your own computer. It stops when you turn the computer off, and it comes back when Docker runs again.' },
    { p: 'Check which cluster kubectl is talking to. Do this every time before you practise:', cmd: 'kubectl config current-context', see: 'It must say <code>kind-learn</code>. If you see another name, stop and type <code>kubectl config use-context kind-learn</code>.' },
    { p: 'Look at your node:', cmd: 'kubectl get nodes', see: 'There is only one, <code>learn-control-plane</code>. In this small cluster it is the brain and the hands at the same time. If the status is <code>NotReady</code>, wait some seconds and look again.' },
    { p: 'Look at the team that you just met:', cmd: 'kubectl get pods -n kube-system', see: 'Find <code>etcd</code>, <code>kube-apiserver</code>, <code>kube-scheduler</code> and <code>kube-controller-manager</code> in the list.' },
    { p: 'When you have finished the whole course, delete the practice cluster:', cmd: 'kind delete cluster --name learn' }] },
  notes: [
    { t: 'You also use Kubernetes at work?', d: 'Then be careful. The same kubectl talks to all your clusters, one at a time. <code>kubectl config get-contexts</code> shows the list, and the star marks the active one. Practise only in <code>kind-learn</code>. To go back to your other cluster, use <code>kubectl config use-context</code> with its name.' },
    { t: 'Where is Docker in this picture?', d: 'The nodes do not need Docker to run containers. They use a smaller runtime such as containerd or CRI-O. But you still build your images with Docker, and they work without any change.' }],
  quiz: [
    { q: 'You type <code>kubectl apply</code> for a new app. Put the steps in order.', order: ['The API server checks the order and saves it in etcd', 'A controller sees that a Pod is missing and creates it', 'The scheduler chooses a node', 'The kubelet on this node starts the container'], why: 'First the wish is saved. Then the Pod is created, gets a node, and is started there.' },
    { q: 'Where does the cluster remember what you want?', a: ['In etcd', 'On your laptop', 'In the kubelet', 'In the image'], why: 'etcd is the memory of the cluster. That is why companies make backups of it.' },
    { q: 'Your cluster runs in a data center. You turn off your laptop. What happens to the Pods?', a: ['Nothing, they go on running', 'They stop after some minutes', 'They become slower', 'They are deleted'], why: 'kubectl is only a remote control. The wish is saved in etcd, and the control plane goes on without you. Only your practice cluster stops, because it runs on the laptop itself.' },
    { q: 'Who starts the containers on a worker node?', a: ['The kubelet, together with the container runtime', 'The scheduler, right after it chose the node', 'etcd, as soon as the Pod is written down', 'kubectl, directly from your laptop'], why: 'The scheduler only chooses the node. The kubelet on that node does the real work.' }
  ]
});

lesson({
  id: 'pods', part: 3, title: 'Pods', sum: 'The smallest thing that Kubernetes can start.',
  h: 'Pods: a wrapper around your container',
  lead: 'Kubernetes does not start containers directly. It puts them into a Pod first. Here is why.',
  scene: {
    alt: 'A Pod with one IP address holds a web container and a helper container that share a folder. A second Pod holds a database.',
    wide: 'n1', tall: 'n1',
    nodes: [
      slab('n1', 'Node 1', '', 'pa pb / 1.9fr 1fr', 'pa | pb', [
        zone('pa', 'Pod web-x7k2', '10.244.1.5', 'web side | vol vol', 'web side | vol vol', [
          crate('web', 'web', 'nginx', 'yellow'), crate('side', 'log helper', 'sends logs', 'white'), dev('vol', 'disk', 'shared folder')], { cls: 'podbox', gapx: '64px' }),
        zone('pb', 'Pod db-m4p9', '10.244.1.6', 'db', 'db', [crate('db', 'db', 'postgres', 'pink')], { cls: 'podbox' })])
    ],
    wires: ['web-side', 'web-vol', 'side-vol'],
    init: { pa: { sub: '' }, side: { hide: true }, vol: { hide: true }, pb: { hide: true }, 'web-side': { hide: true } },
    steps: [
      { t: 'A Pod is a wrapper', d: 'Here is your web container. The rounded box around it is the <b>Pod</b>. It is the smallest thing that Kubernetes can start. Most Pods have exactly one container inside.',
        play: [put({ pa: { on: true } })] },
      { t: 'One Pod, one IP address', d: 'Every Pod gets its own IP address. The address belongs to the Pod, and all containers in the Pod use it together.',
        play: [put({ pa: { sub: '<mark>10.244.1.5</mark>' } }), say('pa', 'My address is 10.244.1.5')] },
      { t: 'Sometimes a helper moves in', d: 'web writes log files, and somebody must send them to a central place. A small helper container can do this in the same Pod. Such a helper is called a <b>sidecar</b>, like the small extra seat on a motorbike.',
        set: { pa: { sub: '10.244.1.5' } }, play: [put({ side: { hide: false, on: true } })] },
      { t: 'What containers in a Pod share', d: 'They share the network, so they reach each other with <code>localhost</code>. They can share a folder too. And they are always together on the same node: they start together, and they go together.',
        play: [put({ 'web-side': { hide: false } }, 300), go('web side', 'localhost'), put({ vol: { hide: false } }), go('web vol', 'access.log'), go('vol side', 'access.log')] },
      { t: 'Different apps, different Pods', d: 'Do not put web and db into one Pod. Tomorrow you want 5 copies of web, but not 5 databases. And a new version of web must not restart the database.',
        play: [put({ pb: { hide: false, on: true } })] },
      { t: 'Pods do not live forever', d: 'A Pod is never moved or repaired. If its node breaks, or if somebody deletes it, this Pod is gone. A new Pod can take its place. It has the same content, but <b>a new IP address</b>, and usually a new name too.',
        play: [put({ pa: { hide: true } }, 1100), put({ pa: { hide: false, on: true, label: 'Pod web-q3v8', sub: '10.244.1.9' } }), say('pa', 'I am new here')] }
    ]
  },
  remember: ['A Pod wraps one container, or a few containers that belong very closely together.', 'Every Pod has its own IP address. Containers in the same Pod use <code>localhost</code>.', 'One app, one Pod. Put web, api and db into separate Pods.', 'Pods come and go. A new Pod has a new address, and usually a new name too.'],
  words: [['Pod', 'The smallest thing Kubernetes can start: a wrapper around one or more containers.'], ['Sidecar', 'A helper container in the same Pod as the main app.'], ['10.244.0.0/16', 'A block of addresses that many clusters use for Pods.']],
  doit: { steps: [
    { p: 'Start one Pod and look at it. <code>-o wide</code> shows the IP address too:', cmd: 'kubectl run web --image=nginx:alpine\nkubectl get pods -o wide', see: '<code>ContainerCreating</code> means that the image is still on its way. Repeat the last command until the status is <code>Running</code>.' },
    { p: 'Go into the Pod and open the web page from inside:', cmd: 'kubectl exec web -- wget -qO- http://localhost', see: 'You see the HTML of the nginx welcome page.' },
    { p: 'Delete the Pod and look again:', cmd: 'kubectl delete pod web\nkubectl get pods', see: '<code>No resources found</code>. Nobody started a new Pod. A single Pod has no guard. Soon you will meet the guard: the Deployment.' }] },
  notes: [{ t: 'And if only the container crashes?', d: 'Then the kubelet starts the container again inside the same Pod. The Pod keeps its name and its IP address. You can see how often this happened in the column <code>RESTARTS</code>.' }],
  quiz: [
    { q: 'Two containers run in the same Pod. How does one reach the other?', a: ['With <code>localhost</code>', 'With the name of the node', 'With a published port', 'They cannot reach each other'], why: 'Containers in one Pod share the same network, so they share localhost too. They must use different ports.' },
    { q: 'Should <code>web</code> and <code>db</code> be in the same Pod?', a: ['No, you want to scale and update them separately', 'Yes, because web needs db to show the products', 'Yes, because one Pod is always better than two', 'No, because a Pod can hold only one container'], why: 'A Pod can hold more than one container, but only when they really belong together, like an app and its log helper.' },
    { q: 'The Pod <code>web-x7k2</code> of your website is replaced by a new one. What is different?', many: ['The name of the Pod', 'The IP address of the Pod'], not: ['The image', 'The port of the app'], why: 'The new Pod is made from the same description, so the image and the port are the same. Name and address are new. Databases are an exception: their Pods usually keep the name, and you will see later why.' },
    { q: 'What gets its own IP address?', a: ['Every Pod', 'Every container in a Pod', 'Every image', 'Every kubectl command'], why: 'The address belongs to the Pod. All containers inside share it.' }
  ]
});

lesson({
  id: 'yaml-and-kubectl', part: 3, title: 'YAML and kubectl', sum: 'Read any Kubernetes file, and the commands you use every day.',
  h: 'YAML files and kubectl commands',
  lead: 'You write down what you want in a file. Then you send the file to the cluster. All of Kubernetes works like this.',
  scene: {
    alt: 'A YAML file describes a Pod. The file is sent to the cluster and the Pod starts. A terminal shows the most useful commands.',
    wide: 'file cl | file cmd / 1fr 1.15fr', tall: 'cmd | cl | file', gapy: '20px',
    nodes: [
      code('file', 'web.yaml', `
apiVersion: v1
kind: Pod
metadata:
  name: web
  labels:
    app: web
spec:
  containers:
    - name: web
      image: nginx:alpine
      ports:
        - containerPort: 80`),
      slab('cl', 'Cluster', '', 'api p / 1.2fr 1fr', 'api p / 1.2fr 1fr', [bar('api', 'API server', ''), pod('p', 'web', '10.244.1.5', 'yellow')]),
      term('cmd', 5)
    ],
    wires: ['file-cl'],
    init: { p: { hide: true } },
    steps: [
      { t: 'Four parts, almost always the same', d: 'Almost every Kubernetes file has the same four parts: <code>apiVersion</code>, <code>kind</code>, <code>metadata</code> and <code>spec</code>. Learn these four, and you can read most files.',
        play: [put({ file: { hl: 1 } }, 700), put({ file: { hl: 2 } }, 700), put({ file: { hl: 3 } }, 700), put({ file: { hl: 7 } })] },
      { t: 'kind: what is it?', d: '<code>kind</code> says what you want to have: a Pod, a Deployment, a Service and so on. <code>apiVersion</code> says which version of the rules this kind uses. You copy it from the documentation.',
        set: { file: { hl: '1-2' } }, play: [] },
      { t: 'metadata: name and labels', d: 'The <code>name</code> is how you call it. <b>Labels</b> are small stickers, such as <code>app: web</code>. They look unimportant, but later other objects use them to find this Pod.',
        set: { file: { hl: '3-6' } }, play: [] },
      { t: 'spec: the details', d: '<code>spec</code> is your wish. Here: one container with the name web, made from the image <code>nginx:alpine</code>. The app inside listens on port 80.',
        set: { file: { hl: '7-12' } }, play: [] },
      { t: 'Send it to the cluster', d: '<code>kubectl apply -f web.yaml</code> sends the file to the API server. Later you can change the file and apply it again. Kubernetes compares, and changes only what is different.',
        set: { file: { hl: [] } }, play: [type('cmd', 'kubectl apply -f web.yaml'), go('file cl', 'web.yaml'), out('cmd', 'pod/web created'), put({ p: { hide: false, on: true } })] },
      { t: 'Ask what is going on', d: '<b>get</b>: is it running? <b>describe</b>: what happened to it? <b>logs</b>: what does the app say? These three commands answer most questions.',
        set: { cmd: { lines: [] } }, play: [type('cmd', 'kubectl get pods'), out('cmd', 'web   1/1   Running   0   20s'), type('cmd', 'kubectl describe pod web'), type('cmd', 'kubectl logs web')] }
    ]
  },
  remember: ['apiVersion, kind, metadata, spec: the four parts of a Kubernetes file.', '<code>kubectl apply -f</code> sends a file to the cluster. You can do it again and again.', 'If something is wrong: first <code>get</code>, then <code>describe</code>, then <code>logs</code>.', 'Save your YAML files in Git, together with your code.'],
  words: [['YAML', 'A text format for settings. The spaces at the start of a line show what belongs together.'], ['Manifest', 'Another word for a Kubernetes YAML file.'], ['Label', 'A small sticker on an object, such as app: web. Other objects can search for it.'], ['spec', 'The part of the file with your wish.']],
  tables: [{ title: 'The commands you need every day', head: ['Command', 'What it answers'], rows: [
    ['<code>kubectl get pods</code>', 'Which Pods are there, and are they running?'],
    ['<code>kubectl describe pod web</code>', 'What happened to this Pod? Read the Events at the end'],
    ['<code>kubectl logs web</code>', 'What did the app write?'],
    ['<code>kubectl exec -it web -- sh</code>', 'Let me look around inside the container'],
    ['<code>kubectl apply -f web.yaml</code>', 'Make the cluster look like this file'],
    ['<code>kubectl delete -f web.yaml</code>', 'Remove everything that is in this file'],
    ['<code>kubectl explain pod.spec</code>', 'Which words may I use here, and what do they mean?']] }],
  doit: { steps: [
    { p: 'Save this text as <code>web.yaml</code>:', file: 'web.yaml', text: `apiVersion: v1
kind: Pod
metadata:
  name: web
  labels:
    app: web
spec:
  containers:
    - name: web
      image: nginx:alpine
      ports:
        - containerPort: 80` },
    { p: 'Send it to your practice cluster and look at it. <code>kubectl wait</code> waits until the Pod is ready:', cmd: 'kubectl apply -f web.yaml\nkubectl wait --for=condition=Ready pod/web --timeout=2m\nkubectl get pods\nkubectl describe pod web\nkubectl logs web' },
    { p: 'Clean up:', cmd: 'kubectl delete -f web.yaml' }] },
  notes: [{ t: 'Can I change a Pod that is running?', d: 'You can change its image, but almost nothing else. For other changes you get the answer <code>Forbidden: pod updates may not change fields</code>. Then delete the Pod and apply the file again. In the next lesson you meet the Deployment, and it does this for you.' }, { t: 'Three YAML traps', d: ['Use spaces, never the Tab key. Two spaces for each level is the usual style.', 'A dash starts one entry of a list. <code>containers</code> is a list, so each container starts with a dash.', 'If a value looks like a number but must be text, put it in quotes, for example <code>"5432"</code>.'] }],
  quiz: [
    { q: 'Which four parts does almost every Kubernetes file have?', a: ['apiVersion, kind, metadata, spec', 'name, image, port, volume', 'build, ship, run, stop', 'get, describe, logs, apply'], why: 'apiVersion and kind say what it is, metadata says how it is called, and spec holds the details.' },
    { q: 'A Pod does not start. Which command shows what happened to it?', a: ['<code>kubectl describe pod web</code>', '<code>kubectl apply -f web.yaml</code>', '<code>kubectl delete pod web</code>', '<code>kubectl explain pod</code>'], why: 'At the end of describe there is a list of Events. Usually the reason is there, in plain words.' },
    { q: 'You want to read the messages that your app writes. What do you type?', a: ['<code>kubectl logs web</code>', '<code>kubectl get web</code>', '<code>kubectl spec web</code>', '<code>kubectl apply web</code>'], why: 'logs shows what the app writes to its output, exactly like docker logs.' },
    { q: 'What is a label such as <code>app: web</code> for?', a: ['Other objects can find the Pod with it', 'It tells Kubernetes which image to use', 'It is the password that opens the Pod', 'It is a comment that Kubernetes ignores'], why: 'Services, Deployments and many others find their Pods with labels. A small spelling mistake there is a very common problem.' }
  ]
});

lesson({
  id: 'deployments', part: 3, title: 'Deployments', sum: 'Keep the right number of Pods running.',
  h: 'Deployments: a guard for your Pods',
  lead: 'A Pod alone has nobody who looks after it. A Deployment does. This is the object you will use most.',
  scene: {
    alt: 'A Deployment creates a ReplicaSet, and the ReplicaSet keeps Pods running on three nodes. Missing Pods are replaced.',
    wide: 'dep dep dep | rs rs rs | n1 n2 n3', tall: 'dep dep dep | rs rs rs | n1 n2 n3',
    nodes: [
      bar('dep', 'Deployment web', 'replicas: 3', { cls: 'svc' }), bar('rs', 'ReplicaSet', 'running: 0'),
      slab('n1', 'Node 1', '', 'p1 | p4', 'p1 | p4', [pod('p1', 'web', 'a7k2', 'yellow'), pod('p4', 'web', 'd9w5', 'yellow')]),
      slab('n2', 'Node 2', '', 'p2 | p5', 'p2 | p5', [pod('p2', 'web', 'm4p9', 'yellow'), pod('p5', 'web', 'q3v8', 'yellow')]),
      slab('n3', 'Node 3', '', 'p3 | p6', 'p3 | p6', [pod('p3', 'web', 'z6t1', 'yellow'), pod('p6', 'web', '-', 'yellow')])
    ],
    wires: ['dep-rs', 'rs-n1', 'rs-n2', 'rs-n3'],
    init: { dep: { hide: true }, rs: { hide: true }, p1: { hide: true }, p3: { hide: true }, p4: { hide: true }, p5: { hide: true }, p6: { hide: true } },
    steps: [
      { t: 'A Pod alone has no guard', d: 'You start one Pod. Later its node breaks, or somebody deletes the Pod by mistake. The Pod is gone, and nobody starts a new one.',
        play: [put({ p2: { on: true } }, 900), put({ p2: bad('deleted') }, 900), put({ p2: { hide: true } })] },
      { t: 'A Deployment is the guard', d: 'A <b>Deployment</b> holds a template that says how a Pod should look, and the number of copies that you want. This number is called <b>replicas</b>.',
        set: { p2: clear }, play: [put({ dep: { hide: false, on: true } }), say('dep', '3 Pods like this, please')] },
      { t: 'It creates the Pods for you', d: 'The Deployment creates a <b>ReplicaSet</b>, and the ReplicaSet creates the Pods and counts them. You work only with the Deployment. The rest happens by itself.',
        play: [put({ rs: { hide: false, on: true } }, 300), go('dep rs', '3 copies'), all(go('rs n1', 'new Pod'), go('rs n2', 'new Pod'), go('rs n3', 'new Pod')), put({ p1: { hide: false }, p2: { hide: false }, p3: { hide: false }, rs: { sub: 'running: 3' } })] },
      { t: 'A Pod disappears', d: 'Somebody deletes a Pod. The ReplicaSet counts: 2 are running, but 3 are wanted. So it creates a new Pod right away, with a new name.',
        play: [put({ p2: { hide: true }, rs: { sub: 'running: 2' } }, 900), say('rs', 'One is missing'), go('rs n2', 'new Pod'), put({ p5: { hide: false, on: true }, rs: { sub: 'running: 3' } })] },
      { t: 'More copies with one command', d: 'Many customers today? <code>kubectl scale deployment web --replicas=4</code> changes the wanted number, and one more Pod starts. Kubernetes tries to spread the Pods over the nodes.',
        play: [put({ dep: { sub: 'replicas: 4', on: true } }), go('dep rs', '4 copies'), go('rs n1', 'new Pod'), put({ p4: { hide: false, on: true }, rs: { sub: 'running: 4' } })] },
      { t: 'A node breaks', d: 'Node 3 dies, together with its Pod. After about 5 minutes Kubernetes gives up on this node and creates a new Pod on another one. You did nothing at all.',
        play: [put({ n3: bad('broken'), rs: { sub: 'running: 3' } }, 900), say('rs', 'One is missing'), wait(900), go('rs n2', 'new Pod'), put({ p2: { hide: false, on: true, sub: 'k8r3' }, rs: { sub: 'running: 4' } })] }
    ]
  },
  lab: 'heal',
  remember: ['Use a Deployment for websites and APIs, never a Pod alone.', 'Deployment creates ReplicaSet, ReplicaSet creates Pods.', 'If you delete a Pod, a new one comes. To remove the app, delete the Deployment.', 'With 2 or more replicas on different nodes, your app survives when one node breaks.'],
  words: [['Deployment', 'Keeps a number of equal Pods running, and updates them.'], ['Replica', 'One copy of your Pod.'], ['ReplicaSet', 'The counter behind a Deployment. It creates and removes Pods.'], ['Template', 'The part of the Deployment that says how each Pod should look.']],
  doit: { steps: [
    { p: 'Save this as <code>web.yaml</code>. Do you see the Pod inside? Everything under <code>template</code> is the Pod that you know from the last lesson. <code>selector</code> says which Pods belong to this Deployment, so it must be the same label as in the template:', file: 'web.yaml', text: `apiVersion: apps/v1
kind: Deployment
metadata:
  name: web
spec:
  replicas: 3
  selector:
    matchLabels:
      app: web
  template:
    metadata:
      labels:
        app: web
    spec:
      containers:
        - name: web
          image: nginx:alpine
          ports:
            - containerPort: 80` },
    { p: 'Apply it and look at the three Pods:', cmd: 'kubectl apply -f web.yaml\nkubectl get pods' },
    { p: 'Delete one Pod. Take a name from your own list:', cmd: 'kubectl delete pod PUT-A-POD-NAME-HERE\nkubectl get pods', see: 'There are three Pods again, and one of them is only some seconds old.' },
    { p: 'Change the number of copies:', cmd: 'kubectl scale deployment web --replicas=5\nkubectl get pods' },
    { p: 'Clean up:', cmd: 'kubectl delete -f web.yaml' }] },
  quiz: [
    { q: 'A Deployment has 3 replicas. You delete one Pod. What happens?', a: ['A new Pod is created, with a new name', 'Two Pods are left', 'All Pods are deleted', 'The same Pod comes back with the same address'], why: 'The ReplicaSet counts 2, but 3 are wanted. So it creates a new Pod. It is a new one, not the old one.' },
    { q: 'You want to remove the website completely. What do you delete?', a: ['The Deployment', 'The Pods, one after the other', 'The node', 'The image'], why: 'If you delete only the Pods, the guard creates new ones. Delete the Deployment, and its Pods go with it.' },
    { q: 'Put it in order: who creates what?', order: ['You apply the Deployment', 'The Deployment creates a ReplicaSet', 'The ReplicaSet creates the Pods', 'The kubelet starts the containers'], why: 'Each level looks after the next one. You only touch the first.' },
    { q: 'You have one replica, and its node breaks. What do your customers see?', a: ['The app is down for some minutes, until a new Pod runs', 'Nothing changes, because there is always a second copy', 'The app is down until you create the Deployment again', 'The app gets slower, but it always answers'], why: 'Kubernetes does start a new Pod, but it waits about 5 minutes for the lost node. With 2 or more replicas on different nodes, the others answer in the meantime.' }
  ]
});

lesson({
  id: 'pod-network', part: 3, title: 'How Pods talk', sum: 'Every Pod can reach every other Pod, on any node.',
  h: 'How Pods talk to each other',
  lead: 'Docker had one bridge on one computer. A cluster has many computers. How does a packet find a Pod on another node?',
  scene: {
    alt: 'Two nodes with Pods. A packet travels from a Pod on node 1, over the network between the nodes, to a Pod on node 2.',
    wide: 'n1 n2 | net net / 1.35fr 1fr', tall: 'n1 | net | n2', gapy: '40px',
    nodes: [
      slab('n1', 'Node 1', '192.168.1.11', 'a b | br1 br1', 'a b | br1 br1', [
        pod('a', 'web', '10.244.1.5', 'yellow'), pod('b', 'api', '10.244.1.6', 'aqua'), bar('br1', 'virtual switch', '')], { gapy: '36px' }),
      slab('n2', 'Node 2', '192.168.1.12', 'c | br2', 'br2 | c', [pod('c', 'db', '10.244.2.7', 'pink'), bar('br2', 'virtual switch', '')], { gapy: '36px' }),
      bar('net', 'Network between the nodes', '', { cls: 'nic' })
    ],
    wires: ['a-br1', 'b-br1', 'c-br2', 'br1-net', 'br2-net'],
    init: { a: { sub: '' }, b: { sub: '' }, c: { sub: '' }, n1: { sub: '' }, n2: { sub: '' } },
    steps: [
      { t: 'Every node has a block of addresses', d: 'Node 1 has the block <code>10.244.1.0/24</code>, so its Pods get addresses like <code>10.244.1.5</code>. Node 2 has <code>10.244.2.0/24</code>. No two Pods in the cluster have the same address.',
        play: [put({ n1: { sub: 'Pods: 10.244.1.0/24', on: true }, a: { sub: '10.244.1.5' }, b: { sub: '10.244.1.6' } }, 1000), put({ n2: { sub: 'Pods: 10.244.2.0/24', on: true }, c: { sub: '10.244.2.7' } })] },
      { t: 'On the same node', d: 'web talks to api. Both are on node 1, so this works like in Docker: a virtual switch on the node connects them.',
        play: [go('a br1 b', '10.244.1.6'), back('b br1 a', 'reply')] },
      { t: 'On another node', d: 'api talks to db on node 2. It simply uses the address of the Pod, <code>10.244.2.7</code>. The packet crosses the real network between the computers, and node 2 brings it to the Pod.',
        play: [go('b br1 net br2 c', '10.244.2.7'), back('c br2 net br1 b', 'reply')] },
      { t: 'No doors, no translation', d: 'With Docker on two computers you would have to publish ports. Kubernetes has a simpler rule: <b>every Pod can reach every other Pod directly</b>, with its real address. db sees exactly who is calling.',
        play: [go('b br1 net br2 c', 'from 10.244.1.6'), say('c', 'Hello 10.244.1.6')] },
      { t: 'Who builds this network?', d: 'Kubernetes gives this job to a <b>network plugin</b>. All plugins follow a standard called <b>CNI</b>. Well-known ones are Calico, Cilium and Flannel. The plugin tells each node where the other blocks are.',
        play: [put({ br1: { sub: '10.244.2.x: go to node 2', on: true }, br2: { sub: '10.244.1.x: go to node 1', on: true } })] },
      { t: 'One problem is left', d: 'db is replaced and gets a new address. api still calls the old one, and nobody answers. We had this problem with Docker too, and names were the answer. In Kubernetes the answer is called a <b>Service</b>. It is the next lesson.',
        play: [put({ c: { hide: true } }, 900), put({ c: { hide: false, on: true, sub: '10.244.2.9' } }), drop('b br1 net br2', '10.244.2.7'), say('b', 'Where is my database?')] }
    ]
  },
  remember: ['Every Pod has an address that is unique in the whole cluster.', 'Every Pod can reach every other Pod, on every node, without publishing ports.', 'A network plugin (CNI) builds this network.', 'Pod addresses change, so never write them into your settings.'],
  words: [['CNI', 'The standard for network plugins in Kubernetes: Container Network Interface.'], ['Network plugin', 'The software that connects the Pods of all nodes, for example Calico or Cilium.'], ['Pod network', 'The network where all the Pods live. It reaches over all nodes.']],
  tables: [{ title: 'Docker and Kubernetes side by side', head: ['Question', 'Docker', 'Kubernetes'], rows: [
    ['Who gets an address?', 'Every container', 'Every Pod'],
    ['How far does the network reach?', 'One computer (bridge)', 'All nodes'],
    ['Talking to another computer', 'Publish a port', 'Use the Pod address directly'],
    ['Finding each other by name', 'Your own network and Docker DNS', 'A Service and the cluster DNS']] }],
  doit: { steps: [
    { p: 'Start two Pods and read their addresses:', cmd: 'kubectl run web --image=nginx:alpine\nkubectl run box --image=nginx:alpine\nkubectl wait --for=condition=Ready pod/web pod/box --timeout=2m\nkubectl get pods -o wide', see: 'The column IP shows two addresses that start with <code>10.244.0</code>. Both Pods are on your one node.' },
    { p: 'Call web from box. Put in the IP address of web from your list:', cmd: 'kubectl exec box -- wget -qO- http://PUT-THE-IP-OF-WEB-HERE', see: 'You see the welcome page. You did not publish any port.' },
    { p: 'Clean up:', cmd: 'kubectl delete pod web box' }] },
  quiz: [
    { q: 'A Pod on node 1 calls a Pod on node 2. Which address does it use?', a: ['The IP address of the other Pod', 'The IP address of node 2 and a published port', '<code>localhost</code>', 'The address of the API server'], why: 'Pod addresses work in the whole cluster. The network plugin takes care of the way between the nodes.' },
    { q: 'Two Pods on the same node both listen on port 80. Is this a problem?', a: ['No, each Pod has its own IP address and its own ports', 'Yes, the second Pod cannot start until the first one ends', 'Yes, one of them must change to another port, like 8080', 'No, because the node gives every message to both Pods'], why: '10.244.1.5:80 and 10.244.1.6:80 are two different doors, because the addresses are different.' },
    { q: 'Who builds the network between the Pods?', a: ['A network plugin, such as Calico or Cilium', 'The scheduler, when it chooses a node', 'Docker Compose, with a file for each node', 'kubectl, each time you create a Pod'], why: 'Kubernetes only sets the rules. A plugin that follows the CNI standard does the work.' },
    { q: 'Why should you not write a Pod address into the settings of your app?', a: ['When the Pod is replaced, the new one has another address', 'A Pod address is secret, and nobody else may read it', 'A Pod address works only for Pods on the same node', 'A Pod gets its address only when a customer comes'], why: 'Pods come and go. You need something that stays, and that is a Service.' }
  ]
});

lesson({
  id: 'services', part: 3, title: 'Services', sum: 'One name that always works, for Pods that change.',
  h: 'Services: one name that stays',
  lead: 'Pods come and go, and their addresses change. A Service gives them one name and one address that stay.',
  scene: {
    alt: 'The api Pod asks DNS for the name web, gets the address of a Service, and the Service passes the request on to one of three web Pods.',
    wide: 'dns . w1 | api svc w2 | eps eps w3 / 1fr 1.25fr 1fr',
    tall: 'dns dns dns api api api | svc svc svc svc svc svc | w1 w1 w2 w2 w3 w3 | eps eps eps eps eps eps',
    nodes: [
      dev('dns', 'book', 'Cluster DNS'), pod('api', 'api', '10.244.1.6', 'aqua'),
      bar('svc', 'Service web', '10.96.0.20', { cls: 'svc' }),
      pod('w1', 'web', '10.244.1.5', 'yellow'), pod('w2', 'web', '10.244.2.8', 'yellow'), pod('w3', 'web', '10.244.3.4', 'yellow'),
      list('eps', 'Addresses behind web', [['10.244.1.5', 'ready'], ['10.244.2.8', 'ready'], ['10.244.3.4', 'ready']])
    ],
    wires: ['api~dns', 'api-svc', 'svc-w1', 'svc-w2', 'svc-w3'],
    init: { dns: { hide: true }, svc: { hide: true }, eps: { hide: true } },
    steps: [
      { t: 'Which address should api use?', d: 'Three Pods run the website. One is replaced and has a new address. Tomorrow there may be five. api cannot follow all these changes.',
        play: [say('api', 'Which one do I call?'), wait(500), put({ w2: { hide: true } }, 900), put({ w2: { hide: false, on: true, sub: '10.244.2.9' } })] },
      { t: 'A Service is one fixed address', d: 'A <b>Service</b> stands in front of the Pods. It has one name, <code>web</code>, and one IP address, the <b>ClusterIP</b>. Both stay the same as long as the Service exists.',
        play: [put({ svc: { hide: false, on: true } }), say('svc', 'Call me. I know them all.')] },
      { t: 'Labels connect them', d: 'How does the Service know its Pods? By their stickers, the labels. The Service has a <b>selector</b>: <code>app: web</code>. Every Pod with this label belongs to it.',
        play: [put({ svc: { sub: 'selector app: web', on: true } }, 900), put({ w1: { sub: 'app: web', on: true }, w2: { sub: 'app: web', on: true }, w3: { sub: 'app: web', on: true } })] },
      { t: 'A list that updates itself', d: 'Kubernetes keeps a list of all matching Pods, and notes for each one if it is ready. The list is called an <b>EndpointSlice</b>. When a Pod goes away or a new one comes, the list changes by itself.',
        set: { svc: { sub: '10.96.0.20' }, w1: { sub: '10.244.1.5' }, w2: { sub: '10.244.2.9' }, w3: { sub: '10.244.3.4' }, eps: { hide: false, rows: [['10.244.1.5', 'ready'], ['10.244.2.9', 'ready'], ['10.244.3.4', 'ready']] } },
        play: [put({ w3: { hide: true }, eps: { rows: [['10.244.1.5', 'ready'], ['10.244.2.9', 'ready']] } }, 1100), put({ w3: { hide: false, on: true, sub: '10.244.3.7' }, eps: { rows: [['10.244.1.5', 'ready'], ['10.244.2.9', 'ready'], ['10.244.3.7', 'ready']], mark: 2 } })] },
      { t: 'Follow one request', d: 'api only knows the name <code>web</code>. It asks the <b>cluster DNS</b> and gets the address of the Service. Then it sends the request there, and one of the Pods gets it.',
        set: { dns: { hide: false }, eps: { mark: [] } }, play: [go('api dns', 'web?'), back('dns api', '10.96.0.20'), go('api svc', '10.96.0.20:80'), put({ eps: { mark: 1 } }, 300), go('svc w2', '10.244.2.9:80'), back('w2 svc api', 'the web page')] },
      { t: 'The work is shared', d: 'The next request may go to another Pod, so the Service is also a small load balancer. And if a Pod is replaced, api does not even notice.',
        play: [put({ eps: { mark: 0 } }, 200), go('api svc w1', 'GET /'), put({ eps: { mark: 2 } }, 200), go('api svc w3', 'GET /'), put({ eps: { mark: 1 } }, 200), go('api svc w2', 'GET /')] }
    ]
  },
  lab: 'labels',
  remember: ['Never call a Pod directly. Call its Service.', 'The Service finds its Pods by labels. If the labels do not match, the Service is empty.', 'Inside the cluster, the name of the Service is enough: <code>http://web</code>.', 'Only Pods that are ready get requests.'],
  words: [['Service', 'One fixed name and address for a group of Pods.'], ['ClusterIP', 'The address of a Service. It works only inside the cluster.'], ['Selector', 'The labels that a Service looks for.'], ['EndpointSlice', 'The list of Pod addresses behind a Service.'], ['Cluster DNS', 'The DNS server in the cluster. It knows the names of all Services.']],
  tables: [{ title: 'The names of a Service', text: 'The Service <code>web</code> is in the namespace <code>shop</code>. A namespace is like a folder, and one of the scenarios explains it.', head: ['Who is calling?', 'Name to use'], rows: [
    ['A Pod in the same namespace', '<code>web</code>'], ['A Pod in another namespace', '<code>web.shop</code>'], ['The full name', '<code>web.shop.svc.cluster.local</code>']] }],
  doit: { steps: [
    { p: 'Create a Deployment with 3 Pods, and save this Service as <code>service.yaml</code>:', cmd: 'kubectl create deployment web --image=nginx:alpine --replicas=3', file: 'service.yaml', text: `apiVersion: v1
kind: Service
metadata:
  name: web
spec:
  selector:
    app: web
  ports:
    - port: 80
      targetPort: 80` },
    { p: 'Apply it, then look at the Service and its list of Pods:', cmd: 'kubectl apply -f service.yaml\nkubectl wait --for=condition=Available deployment/web --timeout=2m\nkubectl get service web\nkubectl get endpointslices -l kubernetes.io/service-name=web', see: 'The column ENDPOINTS shows the addresses of your three Pods.' },
    { p: 'Call the Service by its name, from another Pod:', cmd: 'kubectl run box --rm -it --restart=Never --image=alpine -- wget -qO- http://web', see: 'You see the welcome page. The name <code>web</code> was enough.' },
    { p: 'Clean up:', cmd: 'kubectl delete service web\nkubectl delete deployment web' }] },
  notes: [
    { t: 'port and targetPort', d: '<code>port</code> is the door of the Service. <code>targetPort</code> is the door of the container. They can be different. For example, your api listens on 3000, but the Service offers it on port 80: <code>port: 80</code> and <code>targetPort: 3000</code>.' },
    { t: 'A Service is not a program', d: 'No process is running at <code>10.96.0.20</code>. On every node, <b>kube-proxy</b> writes forwarding rules into the Linux network. The rules replace the Service address with the address of one Pod. That is why <code>ping</code> to a Service usually gets no answer. Test with <code>wget</code> or <code>curl</code>.' }],
  quiz: [
    { q: 'How does a Service know which Pods belong to it?', a: ['It looks for Pods with matching labels', 'You write the IP addresses into the Service', 'It takes all Pods on the same node', 'It takes all Pods with the same image'], why: 'The selector of the Service and the labels of the Pods must match. Then the list updates itself.' },
    { q: 'Your Pods are running, but every request to the Service gets "connection refused". The list of addresses is empty. What is the most likely reason?', a: ['The selector does not match the labels of the Pods', 'The cluster has more nodes than the Service needs', 'The image of the Pods is too big for the Service', 'The Service has no password, so nobody can use it'], why: 'No matching label means no address in the list, so there is nobody who can answer. Compare the selector and the labels letter by letter.' },
    { q: 'api and web are in the same namespace. Which address should api use?', a: ['<code>http://web</code>', '<code>http://localhost</code>', '<code>http://10.244.1.5</code>', '<code>http://node-1</code>'], why: 'The cluster DNS knows the name of every Service. A Pod address can change, and localhost is api itself.' },
    { q: 'Put the way of one request in order.', order: ['api asks the cluster DNS for the name web', 'DNS answers with the ClusterIP of the Service', 'api sends the request to this address', 'The request reaches one of the ready Pods'], why: 'First the name, then the fixed address, then one of the changing Pods.' }
  ]
});

lesson({
  id: 'traffic-in', part: 3, title: 'Traffic from outside', sum: 'Four ways into the cluster, and when to use each.',
  h: 'How traffic gets into the cluster',
  lead: 'A normal Service works only inside the cluster. Your customers are outside. There are several doors, and each has its purpose.',
  scene: {
    alt: 'Requests from a browser reach the Service in four ways: a tunnel, a door on every node, a cloud load balancer and a Gateway.',
    wide: 'you cl | lb cl / 1fr 3.4fr', tall: 'you lb | cl cl',
    nodes: [
      dev('you', 'laptop', 'Browser'), dev('lb', 'cloud', 'Cloud load balancer', '203.0.113.50'),
      slab('cl', 'Cluster', '', 'door svc p1 | gw svc2 p2', 'door gw | svc svc2 | p1 p2', [
        bar('door', 'door 30080', 'on every node', { cls: 'nic' }), bar('gw', 'Gateway', 'reads the path'),
        bar('svc', 'Service web', '', { cls: 'svc' }), bar('svc2', 'Service api', '', { cls: 'svc' }),
        pod('p1', 'web', '', 'yellow'), pod('p2', 'api', '', 'aqua')], { gapx: '44px', gapy: '64px' })
    ],
    wires: ['you-door', 'you-lb', 'lb-door', 'lb-gw', 'door-svc', 'svc-p1', 'svc2-p2', 'gw-svc', 'gw-svc2'],
    init: { lb: { hide: true }, door: { hide: true }, gw: { hide: true }, svc2: { hide: true }, 'lb-gw': { hide: true } },
    steps: [
      { t: 'ClusterIP: only inside', d: 'This is the normal type of a Service. Other Pods can call it by its name. Your browser cannot, because the address <code>10.96.0.20</code> does not exist outside. For a database this is exactly right.',
        play: [go('p2 svc p1', 'http://web'), drop('you cl', '10.96.0.20'), say('you', 'I cannot find this address')] },
      { t: 'port-forward: a private tunnel', d: 'You only want to look at something quickly? <code>kubectl port-forward service/web 8080:80</code> opens a tunnel from your laptop, through the API server, into the cluster. It works only for you, and only as long as the command is running.',
        play: [go('you svc p1', 'localhost:8080'), back('p1 svc you', 'the web page')] },
      { t: 'NodePort: a door on every node', d: 'The type <b>NodePort</b> opens the same port on every node, a number from 30000 to 32767. Now everyone who can reach a node can reach your app. It is simple, but the number is ugly and customers do not like it.',
        play: [put({ door: { hide: false, on: true } }), go('you door svc p1', '192.168.1.11:30080'), back('p1 svc door you', 'the web page')] },
      { t: 'LoadBalancer: a public address', d: 'The type <b>LoadBalancer</b> asks your cloud (AWS, Azure, Google and so on) for a load balancer with a public address. It shares the requests between the nodes. This is the usual way in a cloud.',
        set: { 'you-door': { hide: true } }, play: [put({ lb: { hide: false, on: true } }), go('you lb door svc p1', '203.0.113.50'), back('p1 svc door lb you', 'the web page')] },
      { t: 'Gateway: one entrance for many apps', d: 'Ten apps with ten load balancers are expensive. A <b>Gateway</b> is one entrance for all of them. It understands HTTP, so it can read the path: <code>/</code> goes to web, and <code>/api</code> goes to api.',
        set: { door: { hide: true }, 'lb-gw': { hide: false } }, play: [put({ gw: { hide: false, on: true }, svc2: { hide: false } }), go('you lb gw svc p1', 'shop.example/'), go('you lb gw svc2 p2', 'shop.example/api')] }
    ]
  },
  remember: ['ClusterIP is the normal type, and it works only inside the cluster.', 'port-forward is for you, for tests.', 'LoadBalancer gives one app a public address. It needs a cloud, or an extra program that does this job.', 'A Gateway is one entrance for many apps. It chooses by name and path. Somebody must install it first.'],
  words: [['NodePort', 'A Service type that opens the same port, 30000 to 32767, on every node.'], ['LoadBalancer', 'A Service type that gets a public address from the cloud.'], ['port-forward', 'A private tunnel from your laptop into the cluster.'], ['Gateway', 'One entrance for many web apps. It sends each request to the right Service.'], ['Ingress', 'The older way to do the job of a Gateway.']],
  tables: [{ title: 'Which door do I use?', head: ['Your situation', 'Use', 'Why'], rows: [
    ['A database for your own apps', '<code>ClusterIP</code>', 'Nobody outside should reach it'],
    ['A quick look from your laptop', '<code>kubectl port-forward</code>', 'Nothing in the cluster changes'],
    ['A test cluster in the office, without a cloud', '<code>NodePort</code>', 'It needs no cloud'],
    ['One app in the cloud, or one that does not speak HTTP', '<code>LoadBalancer</code>', 'A public address with one line of YAML'],
    ['Many websites and APIs', 'Gateway', 'One address, and all certificates in one place']] }],
  doit: { steps: [
    { p: 'Create an app and a Service. <code>expose</code> is a short way to make a Service:', cmd: 'kubectl create deployment web --image=nginx:alpine\nkubectl expose deployment web --port=80\nkubectl wait --for=condition=Available deployment/web --timeout=2m\nkubectl get service web', see: 'TYPE is <code>ClusterIP</code>, and EXTERNAL-IP is <code>&lt;none&gt;</code>.' },
    { p: 'Open a tunnel:', cmd: 'kubectl port-forward service/web 8080:80', see: 'Open <code>http://localhost:8080</code> in your browser. Press Ctrl and C to close the tunnel.' },
    { p: 'Clean up:', cmd: 'kubectl delete service web\nkubectl delete deployment web' }] },
  notes: [
    { t: 'EXTERNAL-IP stays &lt;pending&gt;', d: 'Your practice cluster has no cloud that could make a load balancer. So a Service of the type LoadBalancer waits forever, and shows <code>&lt;pending&gt;</code>. This is normal. With Docker Desktop, your browser cannot reach a NodePort of this cluster either. Use port-forward for your tests.' },
    { t: 'Ingress or Gateway?', d: 'You will see <b>Ingress</b> in many older articles. It does the same job and still works, but it gets no new features. For new projects, the Kubernetes project recommends the Gateway API. The scenario "Many apps, one address" shows both.' }],
  quiz: [
    { q: 'Which Service type is right for a database that only your own Pods use?', a: ['ClusterIP', 'NodePort', 'LoadBalancer', 'A public Gateway'], why: 'ClusterIP works only inside the cluster. A database should never have a door to the internet.' },
    { q: 'You want to look at a Service from your laptop for two minutes. What do you use?', a: ['<code>kubectl port-forward</code>', 'A new LoadBalancer', 'A new Gateway', 'A second cluster'], why: 'The tunnel is only for you, and it is gone when you stop the command. Nothing in the cluster changes.' },
    { q: 'You have eight web apps in a cloud cluster. What is the best entrance?', a: ['One Gateway that chooses by name and path', 'Eight load balancers, one for each app', 'Eight NodePorts with eight different numbers', 'Eight tunnels with kubectl port-forward'], why: 'Eight load balancers work too, but you pay for each one and you must look after eight addresses.' },
    { q: 'On your practice cluster, EXTERNAL-IP shows <code>&lt;pending&gt;</code> for hours. Why?', a: ['There is no cloud that can create a load balancer', 'The image is wrong, so the load balancer cannot start', 'The Pods have no labels, so there is no address', 'A new load balancer always needs one full day'], why: 'A cluster on your laptop cannot order a load balancer. The Service still works inside the cluster, and with port-forward.' }
  ]
});

lesson({
  id: 'config-and-secrets', part: 3, title: 'Settings and passwords', sum: 'ConfigMaps and Secrets keep settings out of the image.',
  h: 'ConfigMaps and Secrets: settings and passwords',
  lead: 'The same image runs in your test shop and in the real shop. Only the settings are different. Where do they live?',
  scene: {
    alt: 'Settings from a ConfigMap and a password from a Secret are given to a Pod as environment variables.',
    wide: 'cm pa | sec pa | cmd cmd / 1fr 1.1fr', tall: 'cm sec | pa pa | cmd cmd', gapy: '22px',
    nodes: [
      list('cm', 'ConfigMap web-config', [['SALE', '10%'], ['DB_HOST', 'db']]),
      list('sec', 'Secret db-login', [['DB_PASSWORD', '••••••']]),
      zone('pa', 'Pod web', '', 'app | env', 'app env / 1fr 1.6fr', [crate('app', 'web', 'shop:1.4', 'yellow'), list('env', 'What the app sees', [], { n: 3 })], { cls: 'podbox', gapy: '16px' }),
      term('cmd', 2)
    ],
    wires: ['cm-pa', 'sec-pa'],
    init: { cm: { dim: true }, sec: { dim: true }, 'cm-pa': { hide: true }, 'sec-pa': { hide: true } },
    steps: [
      { t: 'Settings inside the image are a trap', d: 'Your image <code>shop:1.4</code> contains the text "sale 10%". For another number you must build a new image. And the test shop needs a different image than the real shop. That is too much work.',
        play: [put({ env: { rows: [['SALE', '10%'], ['from', 'the image']] } }), say('app', 'My settings are baked in')] },
      { t: 'ConfigMap: settings outside', d: 'A <b>ConfigMap</b> is a small list of names and values in the cluster. The image stays the same everywhere. Only the ConfigMap is different in the test shop and in the real shop.',
        set: { env: { rows: [] } }, play: [put({ cm: { dim: false, on: true } })] },
      { t: 'The Pod reads it at the start', d: 'When the container starts, Kubernetes gives it the values. They can arrive as <b>environment variables</b> or as files in a folder. The app reads them like any other setting.',
        set: { 'cm-pa': { hide: false } }, play: [go('cm pa', 'SALE, DB_HOST'), put({ env: { rows: [['SALE', '10%'], ['DB_HOST', 'db']], on: true } })] },
      { t: 'You change a value', d: 'Now SALE is 20% in the ConfigMap. But the running app still sees 10%, because environment variables are read only once, at the start. Restart the Pods, and they read the new value.',
        play: [put({ cm: { rows: [['SALE', '20%'], ['DB_HOST', 'db']], mark: 0 } }, 1200), say('env', 'Still 10%'), wait(700), type('cmd', 'kubectl rollout restart deployment web'), go('cm pa', 'SALE, DB_HOST'), put({ env: { rows: [['SALE', '20%'], ['DB_HOST', 'db']], mark: 0, say: '' } })] },
      { t: 'Secret: for passwords', d: 'A <b>Secret</b> works the same way, but it is made for passwords and keys. Because it is a separate kind, you can decide who may read Secrets and who may not.',
        set: { cm: { mark: [] }, env: { mark: [] }, 'sec-pa': { hide: false }, cmd: { lines: [] } }, play: [put({ sec: { dim: false, on: true } }), go('sec pa', 'DB_PASSWORD'), put({ env: { rows: [['SALE', '20%'], ['DB_HOST', 'db'], ['DB_PASSWORD', '••••••']], mark: 2 } })] },
      { t: 'A Secret is not a safe', d: 'If you look at a Secret, you see something like <code>c2VjcmV0</code>. This is not encrypted. It is only another way to write the text, called <b>base64</b>, and everybody can turn it back in one second.',
        set: { env: { mark: [] } }, play: [put({ sec: { rows: [['DB_PASSWORD', 'c2VjcmV0']], mark: 0 } }), type('cmd', 'echo c2VjcmV0 | base64 -d'), out('cmd', 'secret')] }
    ]
  },
  remember: ['Build one image, and use it everywhere. Settings come from outside.', 'ConfigMap for normal settings, Secret for passwords and keys.', 'After a change, restart the Pods: <code>kubectl rollout restart deployment web</code>.', 'Base64 is not encryption. Protect Secrets with access rules, and never put them into Git.'],
  words: [['ConfigMap', 'A list of settings in the cluster.'], ['Secret', 'Like a ConfigMap, but for passwords and keys.'], ['Environment variable', 'A named value that a program can read when it starts.'], ['base64', 'A way to write any data with simple letters. It protects nothing.']],
  doit: { steps: [
    { p: 'Save this as <code>settings.yaml</code>. It holds a ConfigMap, a Secret and a Pod. A line with three dashes starts the next object:', file: 'settings.yaml', text: `apiVersion: v1
kind: ConfigMap
metadata:
  name: web-config
data:
  SALE: "10%"
---
apiVersion: v1
kind: Secret
metadata:
  name: db-login
stringData:
  DB_PASSWORD: secret
---
apiVersion: v1
kind: Pod
metadata:
  name: web
spec:
  containers:
    - name: web
      image: nginx:alpine
      envFrom:
        - configMapRef:
            name: web-config
        - secretRef:
            name: db-login` },
    { p: 'Apply it, and look at the values inside the container:', cmd: 'kubectl apply -f settings.yaml\nkubectl wait --for=condition=Ready pod/web --timeout=2m\nkubectl exec web -- env', see: 'Find <code>SALE=10%</code> and <code>DB_PASSWORD=secret</code> in the list.' },
    { p: 'Change <code>10%</code> to <code>20%</code> in the file, save it, and apply it again:', cmd: 'kubectl apply -f settings.yaml\nkubectl exec web -- env', see: 'The Pod still says <code>SALE=10%</code>, because it read the value only once.' },
    { p: 'This Pod has no Deployment, so <code>kubectl rollout restart</code> does not work here. Replace the Pod yourself:', cmd: 'kubectl delete pod web\nkubectl apply -f settings.yaml\nkubectl wait --for=condition=Ready pod/web --timeout=2m\nkubectl exec web -- env', see: 'Now you see <code>SALE=20%</code>.' },
    { p: 'See how the Secret is stored:', cmd: 'kubectl get secret db-login -o yaml', see: 'Under <code>data</code> the password is <code>c2VjcmV0</code>. That is base64, not encryption. Further down you even see it as normal text, because <code>kubectl apply</code> keeps a copy of your file there.' },
    { p: 'Clean up:', cmd: 'kubectl delete -f settings.yaml' }] },
  notes: [{ t: 'Where is the spec?', d: 'A ConfigMap and a Secret have no <code>spec</code>, only a list of values. In a Secret, <code>stringData</code> lets you write normal text, and Kubernetes turns it into base64 for you.' }, { t: 'How to protect Secrets better', d: ['Give the right to read Secrets to as few people and programs as possible. This is done with RBAC, which comes in a later scenario.', 'By default, Secrets are saved in etcd without encryption. Ask the people who run your cluster to turn it on.', 'Many companies keep passwords in a separate vault and copy them into the cluster with a tool.'] }],
  quiz: [
    { q: 'Why do we keep settings out of the image?', a: ['So the same image can run in the test shop and the real shop', 'So the image starts faster, because it has fewer files', 'Because Kubernetes deletes all settings that it finds in an image', 'Because an image can hold only programs, and no text'], why: 'You test exactly the image that your customers will get. Only the settings are different.' },
    { q: 'You changed a ConfigMap. The Pods read it as environment variables, and they still use the old value. What do you do?', a: ['Restart the Pods', 'Wait one hour', 'Build a new image', 'Delete the cluster'], why: 'Environment variables are read once, when the container starts. <code>kubectl rollout restart</code> replaces the Pods one after the other.' },
    { q: 'In a Secret you see the value <code>c2VjcmV0</code>. Is the password safe now?', a: ['No, this is base64, and everybody can turn it back', 'Yes, it is encrypted, and only the app has the key', 'Yes, nobody except the Pod can read a Secret', 'No, because every customer of the shop can see it'], why: 'Base64 needs no password to turn it back. Everybody who may read the Secret has your password.' },
    { q: 'What is good advice for Secrets?', many: ['Give read access to as few people as possible', 'Turn on encryption for etcd'], not: ['Save them in Git, so that the team can find them', 'Copy them into the image'], why: 'Git and images are copied to many places, and old versions stay there. A password does not belong in either of them.' }
  ]
});

lesson({
  id: 'storage', part: 3, title: 'Storage', sum: 'Data that survives when a Pod is replaced.',
  h: 'Storage: data that survives the Pod',
  lead: 'You know Docker volumes. A cluster has many nodes, so a new Pod on another node must find its data again.',
  scene: {
    alt: 'A database Pod uses a claim. The claim is connected to a volume. When a new Pod starts on another node, the same volume is connected there.',
    wide: 'n1 n2 | pvc pvc | sc pv', tall: 'n1 n2 | pvc pvc | sc pv', gapy: '40px',
    nodes: [
      slab('n1', 'Node 1', '', 'db', 'db', [pod('db', 'db', 'postgres', 'pink')]),
      slab('n2', 'Node 2', '', 'db2', 'db2', [pod('db2', 'db', 'postgres', 'pink')]),
      bar('pvc', 'Claim db-data', '10 GB', { cls: 'svc' }),
      dev('sc', 'gear', 'StorageClass', 'makes disks'), dev('pv', 'disk', 'Volume (PV)', '10 GB')
    ],
    wires: ['db-pvc', 'db2-pvc', 'pvc-pv', 'sc-pv'],
    init: { db2: { hide: true }, pvc: { hide: true }, sc: { hide: true }, pv: { hide: true } },
    steps: [
      { t: 'Without a volume, data is lost', d: 'The database writes its files into the container. Then the Pod is replaced, and the new one starts empty. All orders are gone.',
        play: [put({ db: { sub: '500 orders', on: true } }, 1000), put({ db: { hide: true } }, 700), put({ db: { hide: false, on: true, sub: '0 orders' } }), say('db', 'Which orders?')] },
      { t: 'Ask for storage with a claim', d: 'A <b>PersistentVolumeClaim</b>, short PVC, is an order form: "I need 10 GB that stay." You do not say which disk. That is not your problem.',
        set: { db: { sub: 'postgres' }, 'db-pvc': { hide: true } }, play: [put({ pvc: { hide: false, on: true } }), say('pvc', 'I need 10 GB')] },
      { t: 'The cluster gets a disk', d: 'A <b>StorageClass</b> knows how to make disks in this cluster. In a cloud, it orders a cloud disk. The result is a <b>PersistentVolume</b>, short PV: the real storage. Now the claim and the volume belong together.',
        play: [put({ sc: { hide: false, on: true } }), go('pvc sc', '10 GB, please'), put({ pv: { hide: false, on: true } }), put({ pvc: { sub: '10 GB, bound' } })] },
      { t: 'The Pod uses the claim', d: 'In the YAML of the Pod you write the name of the claim and a folder. The disk appears in this folder. Everything that the database writes there lands on the volume.',
        play: [put({ 'db-pvc': { hide: false, on: true } }), go('db pvc pv', 'order 1'), go('db pvc pv', 'order 2'), put({ pv: { sub: '2 orders' } })] },
      { t: 'A new Pod, the same data', d: 'Node 1 breaks and is removed from the cluster. A new Pod starts on node 2, with the same claim. Our volume is a cloud disk, so it can be connected to node 2. All orders are still there.',
        play: [put({ n1: bad('broken'), 'db-pvc': { hide: true } }, 900), put({ db2: { hide: false, on: true } }), back('pv pvc db2', '2 orders'), say('db2', 'All orders are here')] },
      { t: 'Know the limits', d: 'Most disks can be used by only one node at a time. And if you delete the claim, the disk is usually deleted too, with all the data. A volume protects you from a broken Pod. It is <b>not a backup</b>.',
        play: [say('pvc', 'Delete me, and the data is gone'), put({ pvc: { on: true } })] }
    ]
  },
  remember: ['Everything that must survive belongs on a volume, not in the container.', 'You ask with a claim (PVC). The cluster delivers a volume (PV).', 'A cloud disk can be connected to another node, so a new Pod finds its data there. A disk inside one node, as in your practice cluster, stays on that node.', 'Deleting the claim usually deletes the data. Make real backups.'],
  words: [['PersistentVolumeClaim (PVC)', 'Your order for storage: how much, and how you want to use it.'], ['PersistentVolume (PV)', 'The real storage behind a claim.'], ['StorageClass', 'Says how new disks are made in this cluster.'], ['ReadWriteOnce', 'The volume can be used by one node at a time.']],
  tables: [{ title: 'How may the volume be used?', head: ['Access mode', 'Meaning', 'Example'], rows: [
    ['<code>ReadWriteOnce</code>', 'Read and write, from one node at a time', 'A database on a cloud disk'],
    ['<code>ReadOnlyMany</code>', 'Many nodes can read, nobody writes', 'Product photos that never change'],
    ['<code>ReadWriteMany</code>', 'Many nodes can read and write. It needs network storage, such as NFS', 'Uploads that several Pods share']] }],
  doit: { steps: [
    { p: 'Save this as <code>storage.yaml</code>. It holds a claim, and a Pod that uses it:', file: 'storage.yaml', text: `apiVersion: v1
kind: PersistentVolumeClaim
metadata:
  name: notes
spec:
  accessModes: ["ReadWriteOnce"]
  resources:
    requests:
      storage: 1Gi
---
apiVersion: v1
kind: Pod
metadata:
  name: box
spec:
  containers:
    - name: box
      image: nginx:alpine
      volumeMounts:
        - name: notes
          mountPath: /data
  volumes:
    - name: notes
      persistentVolumeClaim:
        claimName: notes` },
    { p: 'Apply it, and write a file on the volume:', cmd: `kubectl apply -f storage.yaml
kubectl wait --for=condition=Ready pod/box --timeout=2m
kubectl exec box -- sh -c 'echo hello > /data/note.txt'` },
    { p: 'Delete the Pod, create it again, and read the file:', cmd: `kubectl delete pod box
kubectl apply -f storage.yaml
kubectl wait --for=condition=Ready pod/box --timeout=2m
kubectl exec box -- cat /data/note.txt`, see: '<code>hello</code>. The Pod is new, but the data is the same.' },
    { p: 'Clean up. This deletes the claim and the data:', cmd: 'kubectl delete -f storage.yaml' }] },
  quiz: [
    { q: 'Put the way to storage in order.', order: ['You create a claim for 10 GB', 'The StorageClass creates a volume', 'The claim and the volume are bound together', 'The app in the Pod writes into the folder'], why: 'You only write the claim. The cluster finds or creates the real storage.' },
    { q: 'The database Pod is replaced, and the new one starts on another node. Its files are on a cloud disk. What happens to the data?', a: ['It is still there, because the disk is connected to the new node', 'It is lost, because a new Pod always starts with an empty folder', 'It stays on the first node, and the new Pod cannot read it any more', 'Half of it is lost, because the old Pod was stopped too early'], why: 'The new Pod uses the same claim, so it gets the same disk. A disk that is built into one node could not do this.' },
    { q: 'You delete the PersistentVolumeClaim. What usually happens?', a: ['The disk and its data are deleted too', 'Nothing', 'Kubernetes makes a backup first', 'The Pod gets a bigger disk'], why: 'For disks that the cluster created by itself, this is the default. So check twice before you delete a claim.' },
    { q: 'A website only shows pages, and saves nothing itself. Does it need a claim?', a: ['No, everything it needs is in the image', 'Yes, every Pod needs one', 'Yes, but only in the cloud', 'Only if it has more than 3 replicas'], why: 'Apps without their own data are called stateless. They are the easiest to run, because you can replace any Pod at any time.' }
  ]
});
}
