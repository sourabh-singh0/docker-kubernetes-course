'use strict';
{
const { dev, crate, bar, slab, zone, list, code, term, go, back, drop, all, seq, put, wait, say, type, out, ok, bad, busy, clear } = Kit;
const chip = (id, label, sub, paint = 'white') => crate(id, label, sub, paint, { cls: 'chip wide' });

lesson({
  id: 'why-docker', part: 1, title: 'Why Docker exists', sum: 'The "it works on my computer" problem.',
  h: 'The problem that Docker solves',
  lead: 'An app that works on one computer often breaks on another. Docker packs the app together with everything it needs, so it runs the same everywhere.',
  scene: {
    alt: 'An app works on a laptop and crashes on a server that has another version of Node.js. Then the app is packed into an image, and the same image runs on the laptop, the server and the cloud.',
    wide: 'lap img srv | lap img cloud / 1fr 1fr 1fr', tall: 'lap srv | img img | cloud cloud',
    nodes: [
      slab('lap', 'Your laptop', '', 'app1 | n1 | l1', 'app1 | n1 | l1', [crate('app1', 'shop app', '', 'yellow', { cls: 'wide' }), chip('n1', 'Node.js 24'), chip('l1', 'image library')], { gapy: '10px' }),
      zone('img', 'Image', 'shop:1.0', 'ia | in | il', 'ia in il', [crate('ia', 'shop app', '', 'yellow', { cls: 'wide' }), chip('in', 'Node.js 24'), chip('il', 'image library')], { gapy: '10px' }),
      slab('srv', 'Server', '', 'app2 | n2 | l2', 'app2 | n2 | l2', [crate('app2', 'shop app', '', 'yellow', { cls: 'wide' }), chip('n2', 'Node.js 18'), chip('l2', 'library missing')], { gapy: '10px' }),
      slab('cloud', 'Cloud', '', 'app3', 'app3', [crate('app3', 'shop app', '', 'yellow', { cls: 'wide' })])
    ],
    wires: ['lap~img', 'img-srv', 'img-cloud'],
    init: { img: { hide: true }, cloud: { hide: true }, app2: { hide: true }, l2: { hide: true } },
    steps: [
      { t: 'It works on your laptop', d: 'Your shop app runs fine on your laptop. It needs Node.js 24, the program that runs JavaScript, and a library for pictures. Your laptop has both.',
        play: [put({ app1: ok('works') }), put({ n1: { on: true }, l1: { on: true } }, 900)] },
      { t: 'It breaks on the server', d: 'You copy the code to a server. But this server has Node.js 18, and the picture library is missing. The app crashes. The code is the same. The <b>environment</b> around it is different.',
        play: [go('lap srv', 'copy the code'), put({ app2: { hide: false } }), put({ l2: { hide: false } }), put({ app2: bad('crashed'), n2: { on: true }, l2: { on: true } }), say('app2', 'I need Node.js 24!')] },
      { t: 'Pack the app with its environment', d: 'Docker puts the app, the right Node.js and the library into one package. This package is called an <b>image</b>.',
        set: { img: { hide: false }, ia: { hide: true }, in: { hide: true }, il: { hide: true } }, play: [put({ ia: { hide: false } }, 600), put({ in: { hide: false } }, 600), put({ il: { hide: false } }, 600), put({ img: { on: true } })] },
      { t: 'Run the same package anywhere', d: 'When you start an image, you get a <b>container</b>. It is the same on your laptop, on the server and in the cloud. It does not matter which Node.js the server has, because the container brings its own.',
        set: { cloud: { hide: false }, app3: { hide: true }, app2: { hide: true, st: null }, n2: { hide: true }, l2: { hide: true } },
        play: [all(go('img srv', 'shop:1.0'), go('img cloud', 'shop:1.0')), put({ app2: { hide: false, label: 'container shop', sub: 'Node.js 24 inside', ...ok('works') }, app3: { hide: false, label: 'container shop', sub: 'Node.js 24 inside', ...ok('works') } })] },
      { t: 'Why it is called a container', d: 'Before shipping containers, workers loaded every box and barrel by hand. Then all goods went into steel boxes of one standard size, and every crane and ship in the world could handle them. Docker does the same for software: an image is a standard box, and every computer with Docker knows how to handle it.',
        set: { ia: { hide: true }, in: { hide: true }, il: { hide: true }, img: { label: 'Any image', sub: '' } }, play: [put({ srv: { on: true }, cloud: { on: true }, lap: { on: true } })] }
    ]
  },
  remember: ['Apps break on other computers because the environment is different, not because the code is different.', 'An image is a package: your app and everything it needs.', 'A container is made from an image. You can start it, stop it and start it again.', 'To run your image, a computer needs only Docker. Node.js and the libraries are already inside.'],
  words: [['Environment', 'Everything around your code: versions, libraries, settings.'], ['Image', 'A package with your app and everything it needs to run.'], ['Container', 'A copy of an image that you can start and stop. It is separated from the rest of the computer.'], ['Docker', 'The tool that builds images and runs containers.']],
  notes: [{ t: 'One thing an image cannot hide', d: 'The type of processor matters. An image built on a new Mac (ARM) does not always run on a normal cloud server (AMD64). Docker can build for both. For now, just know that this exists.' }],
  quiz: [
    { q: 'The same code works on your laptop and crashes on the server. What is the most likely reason?', a: ['The server has other versions or missing libraries', 'The server is too far away from your laptop', 'The code changes a little every time you copy it', 'A server can only run code that was written on it'], why: 'The code did not change. What changed is the environment around it. This is exactly the problem that images solve.' },
    { q: 'What goes into an image?', many: ['Your app', 'The right version of Node.js', 'The libraries that the app needs'], not: ['The orders your customers made today'], why: 'An image holds everything the app needs to start. Data that changes every day does not belong there. You will learn where it goes in the lesson about volumes.' },
    { q: 'What is the difference between an image and a container?', a: ['A container is started from an image', 'An image is started from a container', 'They are two words for the same thing', 'An image is only for pictures'], why: 'The image is the package on the shelf. When you start it, you get a container.' },
    { q: 'The server has Node.js 18. Your container has Node.js 24 inside. Which one does your app use?', a: ['Node.js 24, from the container', 'Node.js 18, from the server', 'Both at the same time', 'The newest one on the internet'], why: 'The app sees only what is inside its container. The server does not even need Node.js.' }
  ]
});

lesson({
  id: 'containers-vs-vms', part: 1, title: 'Containers and virtual machines', sum: 'What a container is, and what it is not.',
  h: 'Containers and virtual machines',
  lead: 'Both let you run many separate systems on one computer. The difference is how much each one has to bring along.',
  scene: {
    alt: 'Left: two virtual machines, each with a full operating system. Right: three containers that share one Linux kernel.',
    wide: 'v c | cmp cmp', tall: 'v | c | cmp',
    nodes: [
      slab('v', 'Virtual machines', '', 'va vb | oa ob | hyp hyp | hwa hwa', 'va vb | oa ob | hyp hyp | hwa hwa', [
        crate('va', 'App A', '', 'yellow', { cls: 'wide' }), crate('vb', 'App B', '', 'aqua', { cls: 'wide' }), chip('oa', 'Full Linux', 'gigabytes', 'orange'), chip('ob', 'Full Linux', 'gigabytes', 'orange'),
        bar('hyp', 'Hypervisor', '', { cls: 'nic' }), chip('hwa', 'Computer', '', 'grey')], { gapy: '9px' }),
      slab('c', 'Containers', '', 'ca cb cc | eng eng eng | kern kern kern | hwb hwb hwb', 'ca cb cc | eng eng eng | kern kern kern | hwb hwb hwb', [
        crate('ca', 'App A', '', 'yellow', { cls: 'wide' }), crate('cb', 'App B', '', 'aqua', { cls: 'wide' }), crate('cc', 'App C', '', 'pink', { cls: 'wide' }),
        bar('eng', 'Docker', '', { cls: 'nic' }), chip('kern', 'One Linux kernel for all', 'shared', 'orange'), chip('hwb', 'Computer', '', 'grey')], { gapy: '9px' }),
      list('cmp', 'Usual numbers', [['Virtual machine', 'gigabytes, starts in about a minute'], ['Container', 'megabytes, starts in about a second']])
    ],
    init: { cmp: { hide: true }, va: { hide: true }, vb: { hide: true }, oa: { hide: true }, ob: { hide: true }, ca: { hide: true }, cb: { hide: true }, cc: { hide: true }, kern: { sub: '' } },
    steps: [
      { t: 'Two ways to share one computer', d: 'You want to run several apps on one big computer, and they must not disturb each other. There are two ways to do it: virtual machines and containers.',
        play: [put({ v: { on: true } }, 900), put({ c: { on: true } }, 700)] },
      { t: 'A virtual machine brings a whole system', d: 'A <b>virtual machine</b>, or VM, behaves like a complete computer. Each VM has its own full operating system. This keeps the VMs very well apart, but it is heavy.',
        set: { c: { dim: true } }, play: [put({ oa: { hide: false }, ob: { hide: false } }, 900), put({ va: { hide: false }, vb: { hide: false } })] },
      { t: 'A container brings only the app', d: 'Containers share the <b>kernel</b>. That is the core of the operating system, the part that talks to the hardware. Each container brings only its app and the files around it, so it is small and starts fast.',
        set: { c: { dim: false }, v: { dim: true }, cmp: { hide: false } }, play: [put({ kern: { on: true } }, 800), put({ ca: { hide: false } }, 260), put({ cb: { hide: false } }, 260), put({ cc: { hide: false } }, 500), put({ cmp: { on: true } })] },
      { t: 'How are containers kept apart?', d: 'Linux has two tools for this. <b>Namespaces</b> decide what a container can see: only its own files, its own programs and its own network. <b>cgroups</b> decide how much it can use, for example 1 GB of memory.',
        play: [say('ca', 'I see only my own files'), wait(900), say('cc', 'I may use 1 GB of memory')] },
      { t: 'On a Mac or on Windows', d: 'Linux containers need a Linux kernel, and a Mac does not have one. So Docker Desktop starts one small Linux VM in the background, and all your containers live in there. You do not see it, but it explains some surprises later.',
        play: [put({ hwb: { label: 'Your Mac', on: true } }, 800), put({ kern: { label: 'Linux kernel in one small VM', sub: 'started by Docker Desktop', on: true } })] },
      { t: 'Which one should you use?', d: 'Use containers for your apps: they are small and fast. Use a VM when you need another operating system, or a stronger wall between strangers. Many companies use both, with containers running inside VMs.',
        set: { v: { dim: false }, hwb: { label: 'Computer' }, kern: { label: 'One Linux kernel for all', sub: 'shared' } }, play: [put({ v: { on: true } }, 800), put({ c: { on: true } })] }
    ]
  },
  remember: ['A VM brings its own full operating system. A container shares the kernel of the host.', 'That is why containers are small and start in about a second.', 'Namespaces limit what a container can see. cgroups limit how much it can use.', 'On a Mac and on Windows, containers run inside a small hidden Linux VM.'],
  words: [['Virtual machine', 'A complete computer made in software, with its own operating system.'], ['Kernel', 'The core of an operating system. It talks to the hardware and starts programs.'], ['Host', 'The computer that runs the containers.'], ['Namespace (Linux)', 'Limits what a container can see.'], ['cgroup', 'Limits how much CPU and memory a container can use.']],
  quiz: [
    { q: 'What do all containers on one host share?', a: ['The kernel', 'Their files', 'Their IP address', 'Their app'], why: 'Each container has its own files, network and programs. Only the kernel, the core of the operating system, is shared.' },
    { q: 'Why does a container start much faster than a virtual machine?', a: ['It does not have to start an operating system', 'It uses a much faster network than a VM', 'It has no files, so there is nothing to load', 'It always runs on a newer and better computer'], why: 'A VM starts a full operating system first. A container is only a program that starts on a kernel that is already running.' },
    { q: 'One container uses too much memory. Which Linux tool can set a limit?', a: ['cgroups', 'Namespaces', 'DNS', 'The hypervisor'], why: 'cgroups control how much. Namespaces control what a container can see.' },
    { q: 'You use Docker Desktop on a Mac. Where do your Linux containers really run?', a: ['In a small Linux VM on your Mac', 'Directly on macOS, without a VM', 'On a computer of Docker in the cloud', 'In a tab of your browser'], why: 'Linux containers need a Linux kernel. Docker Desktop brings one in a small VM. This is why you cannot reach container addresses directly from a Mac.' }
  ]
});

lesson({
  id: 'images', part: 1, title: 'Images and containers', sum: 'One image, many containers.',
  h: 'Images and containers',
  lead: 'An image is like a recipe, and a container is like the meal. You can cook the same recipe many times.',
  scene: {
    alt: 'Docker downloads an image from Docker Hub. Three containers start from the same image, and each has its own small layer for changes.',
    wide: 'hub host | term host / 1fr 1.7fr', tall: 'term | hub | host', gapy: '26px',
    nodes: [
      dev('hub', 'cloud', 'Docker Hub', 'a registry'),
      term('term', 6),
      slab('host', 'Your computer', '', 'img img img | c1 c2 c3', 'img img img | c1 c2 c3', [
        crate('img', 'image nginx:alpine', 'read-only', 'white', { cls: 'wide' }),
        crate('c1', 'web1', 'container', 'yellow'), crate('c2', 'web2', 'container', 'yellow'), crate('c3', 'web3', 'container', 'yellow')], { gapy: '40px' })
    ],
    wires: ['hub-host', 'img~c1', 'img~c2', 'img~c3'],
    init: { img: { hide: true }, c1: { hide: true }, c2: { hide: true }, c3: { hide: true } },
    steps: [
      { t: 'An image does nothing by itself', d: 'An <b>image</b> is a package of files that nobody can change. Inside are a program, everything it needs, and the command that starts it. <code>nginx</code>, for example, is an image with a web server.',
        play: [put({ img: { hide: false, on: true } }), say('img', 'I am only a template')] },
      { t: 'Images come from a registry', d: 'A <b>registry</b> is a shop for images. Docker Hub is the biggest one. <code>docker pull</code> downloads an image. In <code>nginx:alpine</code>, nginx is the name and <code>alpine</code> is the <b>tag</b>, which picks the version.',
        set: { img: { hide: true }, term: { lines: [] } }, play: [type('term', 'docker pull nginx:alpine'), back('hub host', 'nginx:alpine'), put({ img: { hide: false } }), out('term', 'Status: Downloaded newer image for nginx:alpine')] },
      { t: 'Run it and you get a container', d: '<code>docker run</code> makes a <b>container</b> from the image and starts it. Now a program is really running. If the image is not on your computer yet, Docker downloads it first.',
        set: { term: { lines: [] } }, play: [type('term', 'docker run -d --name web1 nginx:alpine'), put({ c1: { hide: false, ...ok('running') } })] },
      { t: 'One image, many containers', d: 'Run it again, and you get another container. All of them read the same image files, so a second container needs almost no extra space on your disk.',
        play: [type('term', 'docker run -d --name web2 nginx:alpine'), put({ c2: { hide: false, ...ok('running') } }), type('term', 'docker run -d --name web3 nginx:alpine'), put({ c3: { hide: false, ...ok('running') } })] },
      { t: 'Each container has its own thin layer', d: 'What happens when web1 changes a file? The image cannot change. So the new file goes into a thin <b>writable layer</b> that belongs only to web1. The other containers do not see it.',
        play: [say('c1', 'I write hello.txt'), put({ c1: { sub: '+ hello.txt', on: true } }), wait(500), say('c2', 'I see no hello.txt')] },
      { t: 'Remove a container, keep the image', d: 'When you remove web1, its thin layer is gone too, with <code>hello.txt</code> in it. The image stays, ready for the next container. Keep this in mind: data inside a container does not live long.',
        set: { term: { lines: [] } }, play: [type('term', 'docker rm -f web1'), put({ c1: { hide: true } }), put({ img: { on: true } }), say('img', 'I am still here')] }
    ]
  },
  remember: ['An image is read-only. It is the template for containers.', 'You can start as many containers from one image as you like.', 'Changes go into a thin layer that belongs to one container only.', 'When the container is removed, that layer is removed too.'],
  words: [['Registry', 'A server that stores images, for example Docker Hub.'], ['Tag', 'The part after the colon, for example <code>alpine</code> in nginx:alpine. It picks a version.'], ['Writable layer', 'The thin layer of a container that holds its own changes.'], ['alpine', 'A very small Linux. Images with this tag are small too.']],
  doit: { text: 'You need Docker on your computer. If you do not have it, follow the <a href="https://docs.docker.com/get-started/get-docker/" target="_blank" rel="noopener">installation page of Docker</a>. On a Mac or on Windows, start Docker Desktop first. Then open a terminal. On Windows, use PowerShell.', steps: [
    { p: 'Download an image and look at your list of images:', cmd: 'docker pull nginx:alpine\ndocker images nginx' },
    { p: 'Start two containers from it:', cmd: 'docker run -d --name web1 nginx:alpine\ndocker run -d --name web2 nginx:alpine\ndocker ps', see: '<code>docker ps</code> shows both containers. Look at the IMAGE column: it is the same for both.' },
    { p: 'Change a file in web1, and look for it in web2:', cmd: 'docker exec web1 touch /hello.txt\ndocker exec web1 ls /hello.txt\ndocker exec web2 ls /hello.txt', see: 'web1 finds the file. web2 answers <code>No such file or directory</code>.' },
    { p: 'Clean up:', cmd: 'docker rm -f web1 web2' }] },
  notes: [{ t: 'Common mistake: trusting the tag "latest"', d: 'Without a tag, Docker uses <code>:latest</code>. The name sounds like "the newest version", but it is only a normal tag that can point to a different image tomorrow. For real projects, write an exact version, for example <code>postgres:18.7</code>.' }, { t: 'If a Docker command does not work', d: ['<code>Cannot connect to the Docker daemon</code>: Docker is not running. Start Docker Desktop, or the Docker service on Linux.', '<code>permission denied</code> on Linux: write <code>sudo</code> in front of <code>docker</code>.', '<code>curl</code> gives a strange answer on Windows: write <code>curl.exe</code>.'] }],
  quiz: [
    { q: 'You start 5 containers from one image. How many copies of the image files are on your disk?', a: ['One. All containers read the same files', 'Five, one for each container', 'None. The image is in memory only', 'Ten'], why: 'The image is read-only, so sharing it is safe. Each container adds only its own thin writable layer.' },
    { q: 'What does <code>alpine</code> mean in <code>nginx:alpine</code>?', a: ['It is the tag. It picks one version of the image', 'It is the name that the container will get', 'It is the port where the app listens', 'It is the registry where the image is stored'], why: 'The name comes before the colon and the tag after it. Here the tag stands for a version built on the small Alpine Linux.' },
    { q: 'You create a file in a container, and then you remove the container. What happens to the file?', a: ['It is gone, together with the writable layer', 'It becomes a new layer of the image', 'It stays in your account on Docker Hub', 'It waits for the next container with this image'], why: 'The file was in the writable layer of that container. When the container is removed, its layer is removed too.' },
    { q: 'Put these in the right order for a brand new computer.', order: ['You type <code>docker run nginx:alpine</code>', 'Docker sees that the image is missing', 'Docker downloads the image from the registry', 'Docker creates and starts the container'], why: '<code>docker run</code> downloads a missing image by itself. After that it creates the container and starts it.' }
  ]
});

lesson({
  id: 'dockerfile', part: 1, title: 'Write a Dockerfile', sum: 'Build an image of your own app.',
  h: 'Build your own image with a Dockerfile',
  lead: 'A Dockerfile is a short text file, a recipe in seven lines. Docker reads it from top to bottom and builds an image, layer by layer.',
  scene: {
    alt: 'A Dockerfile on the left. Each line adds a layer to the image on the right. When only the code changes, the first layers come from the cache.',
    wide: 'file img / 1.25fr 1fr', tall: 'file | img',
    nodes: [
      code('file', 'Dockerfile', `
FROM node:24-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev
COPY . .
EXPOSE 3000
CMD ["node", "server.js"]`),
      zone('img', 'Image', 'shop-api:1.0', 'l6 | l5 | l4 | l3 | l2 | l1', 'l6 | l5 | l4 | l3 | l2 | l1', [
        chip('l6', 'Settings', 'port 3000, start command', 'white'), chip('l5', 'Your code', 'server.js', 'yellow'), chip('l4', 'Installed libraries', 'node_modules', 'aqua'), chip('l3', 'List of libraries', 'package.json', 'aqua'), chip('l2', 'Folder /app', '', 'white'), chip('l1', 'Linux and Node.js 24', 'node:24-alpine', 'orange')], { gapy: '7px' })
    ],
    init: { l1: { hide: true }, l2: { hide: true }, l3: { hide: true }, l4: { hide: true }, l5: { hide: true }, l6: { hide: true }, file: { upto: 0 } },
    steps: [
      { t: 'Start from an existing image', d: '<code>FROM</code> chooses the base. You do not start from zero: <code>node:24-alpine</code> already has a small Linux and Node.js 24 inside.',
        set: { file: { upto: 1, hl: 1 } }, play: [wait(300), put({ l1: { hide: false } })] },
      { t: 'Choose a folder', d: '<code>WORKDIR</code> creates a folder in the image and goes into it. All the lines after it work in this folder.',
        set: { file: { upto: 2, hl: 2 } }, play: [wait(300), put({ l2: { hide: false } })] },
      { t: 'Install the libraries', d: '<code>COPY</code> copies files from your computer into the image. First only the list of libraries. Then <code>RUN</code> starts a command while the image is being built. Here it downloads the libraries, and this is the slow part.',
        set: { file: { upto: 4, hl: '3-4' } }, play: [put({ l3: { hide: false } }), put({ l4: { hide: false, ...busy('installing...') } }, 1500), put({ l4: ok('30 seconds') })] },
      { t: 'Copy your code', d: 'Now the rest of your project is copied in. The first dot means "everything in this folder on my computer". The second dot means "into the current folder in the image".',
        set: { file: { upto: 5, hl: 5 }, l4: clear }, play: [wait(300), put({ l5: { hide: false } })] },
      { t: 'Say how to start it', d: '<code>CMD</code> is the command that runs when a container starts. <code>EXPOSE</code> is only a note for people and tools: "this app uses port 3000". It does not open the port. You open ports with <code>-p</code>, later.',
        set: { file: { upto: 7, hl: '6-7' } }, play: [wait(300), put({ l6: { hide: false } })] },
      { t: 'Build again: Docker uses its cache', d: 'You change one line in <code>server.js</code> and build again. Docker compares each step with the last build. The steps before your code did not change, so Docker takes them from the <b>cache</b>. The build needs one second, not thirty.',
        set: { file: { hl: [] } }, play: [put({ l1: ok('cache') }, 260), put({ l2: ok('cache') }, 260), put({ l3: ok('cache') }, 260), put({ l4: ok('cache') }, 700), put({ l5: { ...busy('new'), on: true } }, 500), put({ l6: { ...busy('new') } }), say('l5', 'Only I changed')] },
      { t: 'The order matters', d: 'When one step changes, all the steps after it run again. So put things that rarely change at the start of the file, and your own code near the end. That is why we copied <code>package.json</code> first.',
        set: { l1: clear, l2: clear, l3: clear, l4: clear, l5: clear, l6: clear }, play: [put({ file: { hl: 3 }, l3: { ...busy('changed'), on: true } }, 900), put({ l4: busy('again') }, 350), put({ l5: busy('again') }, 350), put({ l6: busy('again') })] }
    ]
  },
  lab: 'cache',
  remember: ['A Dockerfile is a recipe. <code>docker build</code> turns it into an image.', '<code>RUN</code> works while the image is built. <code>CMD</code> works when a container starts.', 'Each step is a layer, and layers that did not change come from the cache.', 'Copy the list of libraries first and your code later. Then most builds are fast.'],
  words: [['Dockerfile', 'A text file with the steps to build an image.'], ['Layer', 'The result of one step. An image is a stack of layers.'], ['Build cache', 'Layers from earlier builds that Docker can use again.'], ['Base image', 'The image after FROM, where your own image starts.'], ['.dockerignore', 'A list of files that must not be copied into the image, for example node_modules or passwords.']],
  doit: { text: 'You build a tiny app and put it into an image. You need Node.js on your computer for the first step only.', steps: [
    { p: 'Make a new project with one library. If Windows blocks <code>npm</code>, write <code>npm.cmd</code>:', cmd: 'mkdir shop-api\ncd shop-api\nnpm init -y\nnpm install express' },
    { p: 'Create these three files in the folder <code>shop-api</code>. The file <code>Dockerfile</code> has no ending, so it must not be called <code>Dockerfile.txt</code>:', file: 'server.js', text: `const express = require('express');
const app = express();
app.get('/', (req, res) => res.send('Hello from the shop API\\n'));
app.listen(3000, () => console.log('Listening on port 3000'));` },
    { file: 'Dockerfile', text: `FROM node:24-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev
COPY . .
EXPOSE 3000
CMD ["node", "server.js"]` },
    { file: '.dockerignore', text: 'node_modules\n.git\n.env' },
    { p: 'Build the image. Do not forget the dot at the end: it means "use this folder".', cmd: 'docker build -t shop-api:1.0 .' },
    { p: 'Run it and open it:', cmd: 'docker run -d --name api -p 3000:3000 shop-api:1.0\ncurl http://localhost:3000', see: 'You see <code>Hello from the shop API</code>. If curl shows an error, the app was still starting. Wait a second and try again.' },
    { p: 'Change the text in server.js and build again. Watch the word CACHED in the output:', cmd: 'docker build -t shop-api:1.1 .' },
    { p: 'The container still uses the old image. Replace it, and you see your new text:', cmd: 'docker rm -f api\ndocker run -d --name api -p 3000:3000 shop-api:1.1\ncurl http://localhost:3000' },
    { p: 'Clean up:', cmd: 'docker rm -f api' }] },
  quiz: [
    { q: 'You change one line in <code>server.js</code> and build again with the Dockerfile from this lesson. Which steps run again?', a: ['Only <code>COPY . .</code> and the steps after it', 'Only <code>RUN npm ci --omit=dev</code>', 'All steps, from <code>FROM</code> to <code>CMD</code>', 'No steps, everything comes from the cache'], why: 'The first four steps have the same input as before, so they come from the cache. The changed code affects <code>COPY . .</code> and everything after it.' },
    { q: 'When does <code>RUN npm ci</code> run?', a: ['While the image is being built', 'Every time a container starts', 'When you push the image to a registry', 'Only when there is an error'], why: 'RUN belongs to the build. Its result is saved in the image. The command that runs when a container starts is CMD.' },
    { q: 'Your Dockerfile has <code>EXPOSE 3000</code>. Can you now open <code>localhost:3000</code> in your browser?', a: ['No, you also need <code>-p 3000:3000</code> at <code>docker run</code>', 'Yes, EXPOSE opens the port on your computer', 'Yes, but only when you use Docker on Linux', 'No, a container can never use port 3000'], why: 'EXPOSE is only a note. The door to the outside is opened by <code>-p</code>.' },
    { q: 'Put the lines in the best order for fast builds.', order: ['<code>FROM node:24-alpine</code>', '<code>COPY package*.json ./</code>', '<code>RUN npm ci</code>', '<code>COPY . .</code>'], why: 'Things that rarely change go first. If your code came before npm ci, every small change would install all libraries again.' }
  ]
});

lesson({
  id: 'container-life', part: 1, title: 'The life of a container', sum: 'Start, look inside, stop, remove.',
  h: 'Start, look inside, stop, remove',
  lead: 'With seven commands you can control any container. Watch the terminal on one side and the container on the other.',
  scene: {
    alt: 'A terminal with Docker commands. The container next to it changes its state: running, stopped, removed.',
    wide: 'term host / 1.5fr 1fr', tall: 'term | host',
    nodes: [
      term('term', 9),
      slab('host', 'Your computer', '', 'web | state', 'web state', [
        crate('web', 'web', 'nginx', 'yellow'),
        list('state', 'State', [['running'], ['stopped'], ['removed']], { cls: 'wide' })], { gapy: '26px' })
    ],
    init: { web: { hide: true } },
    steps: [
      { t: 'Start: docker run', d: '<code>-d</code> means "run in the background", so you get your terminal back. <code>--name web</code> gives the container a name that you can remember. Docker prints its long ID.',
        play: [type('term', 'docker run -d --name web nginx:alpine'), put({ web: { hide: false }, state: { mark: 0 } }), out('term', '7c1f0e2b9a4d...')] },
      { t: 'What is running: docker ps', d: '<code>docker ps</code> shows all containers that are running now. The real list has some more columns, for example the ports.',
        play: [type('term', 'docker ps'), out('term', 'NAMES  IMAGE         STATUS'), out('term', 'web    nginx:alpine  Up 8 seconds'), put({ web: { on: true } })] },
      { t: 'What does it say: docker logs', d: 'Programs in containers print messages. <code>docker logs</code> shows them. When something does not work, this is the first place to look. Add <code>-f</code> to follow new messages.',
        set: { term: { lines: [] } }, play: [type('term', 'docker logs web'), out('term', '[notice] 1#1: start worker processes'), out('term', '[notice] 1#1: start worker process 30'), say('web', 'I am ready')] },
      { t: 'Go inside: docker exec', d: '<code>docker exec -it web sh</code> opens a shell inside the container. You see its files, not yours. Type <code>exit</code> to leave. The container keeps running.',
        set: { term: { lines: [] } }, play: [type('term', 'docker exec -it web sh'), out('term', '/ # ls /usr/share/nginx/html'), out('term', '50x.html  index.html'), out('term', '/ # exit')] },
      { t: 'Stop: docker stop', d: 'Docker asks the main program to finish its work. If it does not stop in time (normally 10 seconds), Docker ends it by force. A stopped container still exists, with its files.',
        set: { term: { lines: [] } }, play: [type('term', 'docker stop web'), say('web', 'Finishing my work...'), wait(600), put({ web: { off: true, say: '', sub: 'stopped' }, state: { mark: 1 } }), out('term', 'web')] },
      { t: 'It stops when its program ends', d: 'A container lives exactly as long as its main program. If the program ends or crashes, the container stops. <code>docker ps</code> does not show stopped containers. <code>docker ps -a</code> shows all of them.',
        set: { term: { lines: [] } }, play: [type('term', 'docker ps'), out('term', 'NAMES  IMAGE         STATUS'), type('term', 'docker ps -a'), out('term', 'NAMES  IMAGE         STATUS'), out('term', 'web    nginx:alpine  Exited (0) 5 seconds ago')] },
      { t: 'Start again, or remove', d: '<code>docker start web</code> starts the same container again. <code>docker rm web</code> removes it, together with its writable layer. <code>docker rm -f</code> ends a running container by force and removes it in one step.',
        set: { term: { lines: [] } }, play: [type('term', 'docker start web'), put({ web: { off: false, sub: 'nginx' }, state: { mark: 0 } }), wait(500), type('term', 'docker rm -f web'), put({ web: { hide: true }, state: { mark: 2 } })] }
    ]
  },
  remember: ['A container lives as long as its main program.', '<code>docker ps</code> shows running containers. Add <code>-a</code> to see the stopped ones too.', 'Something is wrong? First <code>docker ps -a</code>, then <code>docker logs</code>.', 'A stopped container still has its files. A removed container has nothing.'],
  words: [['Detached (-d)', 'The container runs in the background.'], ['Logs', 'The messages that a program prints while it runs.'], ['Main program', 'The one program that the container was started for. When it ends, the container stops.'], ['Exit code', 'The number a program leaves when it ends. 0 means fine. Other numbers usually mean a problem. 137 means that the program was ended by force.']],
  tables: [{ title: 'The commands you need every day', head: ['Command', 'What it does'], rows: [['<code>docker run</code>', 'Create a container from an image and start it'], ['<code>docker ps -a</code>', 'List all containers, also the stopped ones'], ['<code>docker logs web</code>', 'Show what the program printed'], ['<code>docker exec -it web sh</code>', 'Open a shell inside'], ['<code>docker stop web</code>', 'Stop it politely'], ['<code>docker start web</code>', 'Start it again'], ['<code>docker rm -f web</code>', 'End it by force and remove it']] }],
  doit: { steps: [
    { p: 'Go through a full life:', cmd: 'docker run -d --name web nginx:alpine\ndocker ps\ndocker logs web\ndocker stop web\ndocker ps -a\ndocker rm web' },
    { p: 'Now see a container that ends by itself. Its main program only prints one line:', cmd: 'docker run --name hello alpine echo "Hi from a container"\ndocker ps -a', see: 'The container <code>hello</code> has the status <code>Exited (0)</code>. Nothing is broken: its program was finished.' },
    { p: 'Clean up:', cmd: 'docker rm hello' }] },
  quiz: [
    { q: 'You start a container and it stops after one second. What does this usually mean?', a: ['Its main program ended or crashed', 'Containers always stop after one second', 'The image was too small', 'You forgot to open a port'], why: 'A container lives as long as its main program. Look at <code>docker logs</code> to see why the program ended.' },
    { q: '<code>docker ps</code> does not show your container. How do you find out if it still exists?', a: ['<code>docker ps -a</code>', '<code>docker images</code>', '<code>docker pull</code>', '<code>docker build</code>'], why: 'Without -a you see only running containers. With -a you also see the stopped ones, and their exit codes.' },
    { q: 'Your app does not work. Which command do you use first to see its error messages?', a: ['<code>docker logs</code>', '<code>docker rm</code>', '<code>docker run</code>', '<code>docker stop</code>'], why: 'Most programs print the reason for a problem. <code>docker logs</code> shows it, even when the container has already stopped.' },
    { q: 'Put the life of a container in order.', order: ['<code>docker run</code>', '<code>docker exec</code>', '<code>docker stop</code>', '<code>docker rm</code>'], why: 'Start it, go inside while it is running, stop it, and remove it. <code>docker exec</code> works only in a running container.' }
  ]
});

lesson({
  id: 'volumes', part: 1, title: 'Volumes', sum: 'Keep your data when a container is gone.',
  h: 'Volumes: data that stays',
  lead: 'Containers come and go. Your customers\' orders must not. A volume keeps data outside of the container.',
  scene: {
    alt: 'A database container saves orders, and they are lost when the container is replaced. With a volume, a new container finds the old orders.',
    wide: 'host | term', tall: 'host | term', gapy: '18px',
    nodes: [
      slab('host', 'Your computer', '', 'db vol / 1.6fr 1fr', 'db | vol', [
        zone('db', 'Container', 'db', 'pg lay', 'pg lay', [crate('pg', 'PostgreSQL', 'database', 'pink'), crate('lay', 'its own data', 'empty', 'white', { cls: 'chip' })]),
        dev('vol', 'disk', 'Volume pgdata', 'empty')], { gapx: '64px' }),
      term('term', 4)
    ],
    wires: ['pg-lay', 'db-vol'],
    init: { vol: { hide: true } },
    steps: [
      { t: 'The data belongs to one container', d: 'A database runs in a container. Three customers order something, and the database saves the orders. We did not give it a volume, so the orders belong to this one container.',
        play: [type('term', 'docker run -d --name db -e POSTGRES_PASSWORD=secret postgres:18'), go('pg lay', 'order 1'), put({ lay: { sub: '1 order' } }, 150), go('pg lay', 'order 2'), put({ lay: { sub: '2 orders' } }, 150), go('pg lay', 'order 3'), put({ lay: { sub: '3 orders' } })] },
      { t: 'Replace the container, lose the data', d: 'You want to update the database, so you remove the old container and start a new one. The new container starts empty. It knows nothing about the old orders.',
        set: { term: { lines: [] } }, play: [type('term', 'docker stop db'), type('term', 'docker rm db'), put({ db: { hide: true } }, 700), type('term', 'docker run -d --name db ... postgres:18'), put({ db: { hide: false }, lay: { sub: 'empty' } }), say('pg', 'Which orders?')] },
      { t: 'Start it with a volume', d: 'Now we do it right. We remove the empty container and start a new one with a <b>volume</b>: a folder that Docker keeps outside of all containers. <code>-v pgdata:/var/lib/postgresql</code> means: show the volume <code>pgdata</code> in this folder of the container. PostgreSQL saves its data there.',
        set: { term: { lines: [] } }, play: [type('term', 'docker rm -f db'), put({ db: { hide: true } }, 500), type('term', 'docker run -d --name db -e POSTGRES_PASSWORD=secret -v pgdata:/var/lib/postgresql postgres:18'), put({ db: { hide: false } }), put({ vol: { hide: false, on: true } })] },
      { t: 'Now the data goes into the volume', d: 'The database writes as before. It does not know that the folder is a volume. But the orders are now outside of the container.',
        play: [go('pg db vol', 'order 1'), put({ vol: { sub: '1 order' } }, 150), go('pg db vol', 'order 2'), put({ vol: { sub: '2 orders' } }, 150), go('pg db vol', 'order 3'), put({ vol: { sub: '3 orders' } })] },
      { t: 'Replace the container, keep the data', d: 'Stop and remove the container, and start a new one with the same <code>-v</code> option and the same main version, here 18. The new container finds all three orders.',
        set: { term: { lines: [] } }, play: [type('term', 'docker stop db'), type('term', 'docker rm db'), put({ db: { hide: true }, vol: { on: true } }, 700), type('term', 'docker run -d --name db ... -v pgdata:/var/lib/postgresql postgres:18'), put({ db: { hide: false } }), back('vol db', '3 orders'), put({ pg: ok('3 orders found') })] },
      { t: 'A bind mount shows your own folder', d: 'While you write code, you can show a folder of your own computer inside the container: <code>-v "$(pwd):/app"</code>. This is called a <b>bind mount</b>. You save a file, and the container sees it at once. Only the program must start again to use it.',
        set: { pg: { st: null, label: 'your app', sub: 'reads /app' }, db: { sub: 'api' }, vol: { label: 'Your folder', sub: 'server.js' }, lay: { sub: 'empty' }, term: { lines: [] } }, play: [type('term', 'docker run -v "$(pwd):/app" shop-api:1.0'), put({ vol: { sub: 'server.js, changed', on: true } }), back('vol db', 'new server.js')] }
    ]
  },
  remember: ['Data in the writable layer disappears with the container.', 'A volume lives outside of the container and stays when the container is removed.', 'Use a volume for data: databases, uploads. Use a bind mount for code while you develop.', 'Two parts: <code>name:/folder</code>. Before the colon is the volume, after it is the folder inside the container.'],
  words: [['Volume', 'A folder that Docker manages. It stays when containers are removed.'], ['Bind mount', 'A folder of your own computer that is shown inside a container.'], ['Mount', 'To show a folder or disk at a certain place, here inside the container.']],
  doit: { text: 'You save one word in a volume, remove the container, and read the word with a new container.', steps: [
    { p: 'Write a file into a volume. The option <code>--rm</code> removes the container when it is finished:', cmd: 'docker run --rm -v notes:/data alpine sh -c "echo hello > /data/note.txt"' },
    { p: 'That container is gone. Now a completely new one reads the file:', cmd: 'docker run --rm -v notes:/data alpine cat /data/note.txt', see: 'You see <code>hello</code>. The data lived longer than the container.' },
    { p: 'See your volumes and remove this one. Careful: removing a volume deletes the data in it.', cmd: 'docker volume ls\ndocker volume rm notes' }] },
  notes: [{ t: 'Common mistake: no volume at all', d: 'If you forget <code>-v</code>, PostgreSQL saves its data in a volume with a long random name. A new container does not use this volume, so your data looks lost. <code>docker volume ls</code> shows it. Give your volume a name, and you always find it again.' }, { t: 'Common mistake: the wrong folder', d: 'A volume helps only if it is in the folder where the program saves its data. For PostgreSQL this folder changed: use <code>/var/lib/postgresql</code> for version 18 and newer, and <code>/var/lib/postgresql/data</code> for version 17 and older. Many tutorials on the internet still show the old one. Always check the page of the image on Docker Hub.' }, { t: 'A new main version of the database', d: 'PostgreSQL 19 cannot use the files of version 18 directly. For such a big step you usually export the data and import it again. A small step, for example from 18.6 to 18.7, works without this.' }],
  quiz: [
    { q: 'You start a database container without <code>-v</code>. Later you remove it and start a new one. What is in the new database?', a: ['Nothing, it starts empty', 'All the old data', 'Only the data of today', 'The data that Docker Hub has saved'], why: 'The old data belonged to the old container, and a new container does not use it. A volume with a name keeps the data for the next container.' },
    { q: 'What does <code>-v pgdata:/var/lib/postgresql</code> mean?', a: ['The container sees the volume pgdata in the folder /var/lib/postgresql', 'The container is copied to a folder on your computer called pgdata', 'The container opens a port called pgdata for the database', 'The folder /var/lib/postgresql is deleted when the container stops'], why: 'The part before the colon is the volume. The part after the colon is the place inside the container.' },
    { q: 'You are writing code and want to see each change in the container at once. What do you use?', a: ['A bind mount of your project folder', 'A new image for each small change', 'A named volume with a copy of your code', 'A second container with the same image'], why: 'A bind mount shows your real folder inside the container. When you save a file, the container sees the new version.' },
    { q: 'Which of these should be in a volume?', many: ['The files of a database', 'Pictures that customers upload'], not: ['The Node.js program', 'The Dockerfile'], why: 'A volume is for data that is created while the app runs and must not be lost. The program itself belongs in the image.' }
  ]
});
}
