'use strict';
{
const { dev, crate, bar, slab, zone, list, code, term, go, back, drop, all, seq, put, wait, say, type, out, ok, bad, busy, clear } = Kit;

lesson({
  id: 'bridge', part: 2, title: 'The bridge network', sum: 'How a container gets an address and a connection.',
  h: 'The bridge: a small network inside your computer',
  lead: 'Remember the switch from the first lesson? Docker builds one in software and plugs every container into it.',
  scene: {
    alt: 'A host with a bridge called docker0. Two containers are connected to it with virtual cables. Traffic to the internet leaves through the network card of the host.',
    wide: 'host net / 3.2fr 1fr', tall: 'host | net',
    nodes: [
      slab('host', 'Your computer', 'the Docker host', 'a b | br br | nic nic', 'a b | br br | nic nic', [
        crate('a', 'web', '172.17.0.2', 'yellow'), crate('b', 'db', '172.17.0.3', 'pink'),
        bar('br', 'Bridge docker0', '172.17.0.1'), bar('nic', 'Network card', '192.168.1.10', { cls: 'nic' })], { gapy: '38px' }),
      dev('net', 'globe', 'Internet')
    ],
    wires: ['a-br:veth', 'b-br:veth', 'br-nic', 'nic-net'],
    init: { a: { hide: true }, b: { hide: true }, br: { hide: true } },
    steps: [
      { t: 'Docker creates a virtual switch', d: 'When Docker starts, it creates a switch in software. It is called a <b>bridge</b>, and its name is <code>docker0</code>. It has its own network, usually <code>172.17.0.0/16</code>. The bridge itself has the first address.',
        play: [put({ br: { hide: false, on: true } })] },
      { t: 'A container gets its own network', d: 'Each container gets a private network space, a <b>network namespace</b>. It has its own network card, its own IP address and its own set of ports. Docker gives it the next free address.',
        play: [put({ a: { hide: false, on: true }, 'a-br': { hide: true } }), say('a', 'I am 172.17.0.2')] },
      { t: 'A virtual cable connects it', d: 'Now Docker connects the container to the bridge with a <b>veth pair</b>. Think of a cable with two plugs. One plug is in the container, the other is in the bridge.',
        play: [put({ 'a-br': { hide: false, on: true } }, 1100), put({ b: { hide: false } }), put({ 'b-br': { on: true } })] },
      { t: 'Containers on one bridge can talk', d: 'web sends a packet to <code>172.17.0.3</code>. Both are on the same network, so the bridge passes it on, like a normal switch.',
        play: [go('a br b', '172.17.0.3:5432'), back('b br a', 'reply')] },
      { t: 'The localhost trap', d: 'The program in web tries <code>localhost:5432</code>. But inside a container, localhost means the container itself, and there is no database in web. The result: connection refused. Use the address of the other container, or better its name. Names come in two lessons.',
        play: [say('a', 'localhost:5432?'), wait(700), put({ a: bad('connection refused') })] },
      { t: 'The way out to the internet', d: 'For every address outside, the container uses the bridge as its default gateway. When the packet leaves, your computer replaces the container address with its own. This is <b>NAT</b>, the same trick as in your router at home.',
        set: { a: clear }, play: [go('a br nic', 'from 172.17.0.2'), go('nic net', 'from 192.168.1.10'), back('net nic br a', 'reply')] }
    ]
  },
  remember: ['The bridge is a virtual switch. Every container on it gets its own IP address.', 'A veth pair is the virtual cable between a container and the bridge.', 'Inside a container, <code>localhost</code> normally means this container, not the host and not another container.', 'Outgoing traffic works right away, because the host does NAT.'],
  words: [['Bridge', 'A switch made in software. Docker connects containers to it.'], ['docker0', 'The default bridge that Docker creates by itself.'], ['veth pair', 'A virtual cable with two ends.'], ['Network namespace', 'A private network space: own network card, own address, own ports.']],
  doit: { steps: [
    { p: 'Start two containers and ask Docker for the address of the first one:', cmd: `docker run -d --name web nginx:alpine
docker run -d --name web2 nginx:alpine
docker inspect -f '{{.NetworkSettings.Networks.bridge.IPAddress}}' web`, see: 'You see an address such as <code>172.17.0.2</code>. Yours may be different.' },
    { p: 'Open the page of web from inside web2. Put in the address that you just saw:', cmd: 'docker exec web2 wget -qO- http://172.17.0.2', see: 'You see the HTML of the nginx welcome page.' },
    { p: 'See the whole network, with all its containers:', cmd: 'docker network inspect bridge' },
    { p: 'Clean up:', cmd: 'docker rm -f web web2' }] },
  notes: [{ t: 'On a Mac or on Windows', d: 'You cannot open <code>172.17.0.2</code> in the browser of your Mac. The bridge is inside the small hidden Linux VM, and your Mac has no road to it. This is normal. The next lesson shows the right way: publish a port.' }],
  quiz: [
    { q: 'What is <code>docker0</code>?', a: ['A virtual switch that connects containers', 'The first container that Docker starts', 'An empty image from Docker Hub', 'The address of the router in your home'], why: 'docker0 is the default bridge. It does in software what a real switch does with cables.' },
    { q: 'A program in the container <code>web</code> connects to <code>localhost:5432</code>. The database runs in the container <code>db</code>. What happens?', a: ['Connection refused, because localhost is the container web itself', 'It works, because both containers are on the same computer', 'It works, because Docker sends the request to db automatically', 'It reaches a database on your laptop, if there is one'], why: 'Each container has its own localhost. In web, nobody listens on port 5432.' },
    { q: 'A container downloads a file from the internet. Which source address does the internet see?', a: ['The address of your network', 'The address of the container, 172.17.0.2', 'The address 127.0.0.1', 'The address of Docker Hub'], why: 'The host replaces the private container address with its own (NAT). If you are at home, your router does it once more.' },
    { q: 'Put the start of a container in order.', order: ['Docker creates a network namespace for the container', 'Docker connects it to the bridge and gives it an address', 'The main program starts', 'The program sends its first packet'], why: 'First its own space, then the connection, then the program.' }
  ]
});

lesson({
  id: 'publish-ports', part: 2, title: 'Publish a port', sum: 'What -p 8080:80 really does.',
  h: 'Publish a port: open a door to a container',
  lead: 'A container on the bridge can reach the world, but the world cannot reach the container. The option -p opens a door.',
  scene: {
    alt: 'A browser cannot reach a container until a port is published. Then a request to port 8080 of the host goes to port 80 of the container.',
    wide: 'user host | other host / 1fr 2.7fr', tall: 'user other | host host',
    nodes: [
      dev('user', 'laptop', 'Your browser'),
      dev('other', 'people', 'Other computers', 'in your network'),
      slab('host', 'Your computer', '192.168.1.10', 'd1 web | d2 web2 | cmd cmd / 1fr 1.1fr', 'd1 d2 | web web2 | cmd cmd', [
        bar('d1', 'door', '8080', { cls: 'nic' }), crate('web', 'web', '172.17.0.2:80', 'yellow'),
        bar('d2', 'door', '8081', { cls: 'nic' }), crate('web2', 'web2', '172.17.0.3:80', 'aqua'), term('cmd', 3)], { gapx: '54px' })
    ],
    wires: ['user-d1', 'd1-web', 'user-d2', 'd2-web2', 'other-d1'],
    init: { d1: { hide: true }, d2: { hide: true }, web2: { hide: true }, other: { hide: true } },
    steps: [
      { t: 'Without -p, nobody outside gets in', d: 'The container runs a web server on port 80. But <code>172.17.0.2</code> is a private address on the bridge. Your browser asks your computer on port 8080, and nobody is listening there.',
        play: [type('cmd', 'docker run -d --name web nginx:alpine'), drop('user host', 'localhost:8080'), say('user', 'Connection refused')] },
      { t: 'Open a door with -p', d: 'A container that already exists cannot get a new door. So we remove it and start it again with <code>-p 8080:80</code>. Read it from outside to inside: port <b>8080</b> of your computer leads to port <b>80</b> of the container.',
        set: { cmd: { lines: [] } }, play: [type('cmd', 'docker rm -f web'), put({ web: { hide: true } }, 500), type('cmd', 'docker run -d --name web -p 8080:80 nginx:alpine'), put({ web: { hide: false } }), put({ d1: { hide: false, on: true } })] },
      { t: 'Follow one request', d: 'Your browser opens <code>localhost:8080</code>. Docker has a forwarding rule for this door, so the packet goes on to <code>172.17.0.2:80</code>. You know this already: it is port forwarding, as in your router.',
        play: [go('user d1', 'localhost:8080'), go('d1 web', '172.17.0.2:80'), back('web d1 user', 'the web page')] },
      { t: 'Two containers, both on port 80', d: 'Each container has its own set of ports, so both can use port 80 inside. But a port of your computer can be used only once. So the second container gets the door 8081.',
        set: { cmd: { lines: [] } }, play: [type('cmd', 'docker run -d --name web2 -p 8081:80 nginx:alpine'), put({ web2: { hide: false }, d2: { hide: false } }), go('user d2', 'localhost:8081'), go('d2 web2', '172.17.0.3:80')] },
      { t: 'If the door is taken', d: 'Try to use 8080 a second time, and Docker says no: <b>port is already allocated</b>. Choose another number on the left side. The right side stays the same, because it is the port of the app.',
        set: { cmd: { lines: [] } }, play: [type('cmd', 'docker run -p 8080:80 nginx:alpine'), out('cmd', 'Error: port is already allocated'), put({ d1: { on: true } })] },
      { t: 'Who can use the door?', d: '<code>-p 8080:80</code> opens the door for everyone who can reach your computer, for example other people in your Wi-Fi. If only you need it, write <code>-p 127.0.0.1:8080:80</code>. This is a good habit for databases.',
        set: { d2: { hide: true }, web2: { hide: true }, other: { hide: false }, cmd: { lines: [] } }, play: [go('other d1 web', '192.168.1.10:8080'), type('cmd', 'docker run -p 127.0.0.1:8080:80 nginx:alpine'), put({ d1: { sub: 'only for me' }, 'other-d1': { cut: true } }), drop('other d1', '192.168.1.10:8080')] }
    ]
  },
  lab: 'publish',
  remember: ['<code>-p 8080:80</code> means outside:inside. Your computer first, the container second.', 'The right number must be the port where the app in the container is listening.', 'The left number must be free on your computer.', 'Containers in the same network do not need <code>-p</code> to talk to each other. It is only for traffic from outside.'],
  words: [['Publish a port', 'Forward a port of the host to a port of a container.'], ['Host port', 'The left number in -p. You type it in the browser.'], ['Container port', 'The right number in -p. The app inside listens on it.'], ['Port is already allocated', 'Another container is using this host port. If it is another program, the message is different, for example <code>address already in use</code>.']],
  doit: { steps: [
    { p: 'Start a web server with a door and open it:', cmd: 'docker run -d --name web -p 8080:80 nginx:alpine\ncurl -I http://localhost:8080', see: 'The first line is <code>HTTP/1.1 200 OK</code>. You can also open <code>http://localhost:8080</code> in your browser. If you see an error, wait a second and try again. If port 8080 is taken on your computer, use another number, such as 8090.' },
    { p: 'See which doors a container has:', cmd: 'docker port web', see: '<code>80/tcp -> 0.0.0.0:8080</code>. The address <code>0.0.0.0</code> means "on all my network addresses". A second line with <code>[::]</code> says the same for IPv6, the newer kind of IP address.' },
    { p: 'Clean up:', cmd: 'docker rm -f web' }] },
  notes: [{ t: 'Common mistake: the app listens only on localhost', d: 'You published the port, the container is running, and still nothing works. Often the app inside listens on <code>127.0.0.1</code>. That is the localhost of the container, so nothing from outside can reach it. Tell the app to listen on <code>0.0.0.0</code>, which means "on all addresses".' }, { t: 'Careful on a Linux server', d: 'A published port is open even when the firewall <code>ufw</code> blocks it, because Docker writes its own rules in front of it. So publish only what the world may see, and use <code>127.0.0.1:</code> for the rest.' }],
  quiz: [
    { q: 'You run <code>docker run -p 5001:3000 shop-api:1.0</code>. Which address do you open in your browser?', a: ['<code>localhost:5001</code>', '<code>localhost:3000</code>', '<code>172.17.0.2:5001</code>', '<code>localhost:80</code>'], why: 'The left number is the door on your computer. The app inside listens on 3000, but you do not type this number.' },
    { q: 'Your app listens on port 3000 inside the container. Port 3000 on your computer is taken. What do you do?', a: ['Use <code>-p 3001:3000</code>', 'Use <code>-p 3000:3001</code>', 'Change the app to port 80', 'Remove -p'], why: 'Only the left side must change, because only the port on your computer is taken. The app still listens on 3000.' },
    { q: 'The container <code>api</code> and the container <code>db</code> are in the same network. Does db need <code>-p 5432:5432</code> so that api can reach it?', a: ['No, -p is only for traffic from outside', 'Yes, every connection needs -p', 'Yes, but only for databases', 'Only when both use the same port'], why: 'Inside a network, containers reach each other directly. A database without -p is safer, because nobody outside can reach it.' },
    { q: 'You use <code>-p 127.0.0.1:5432:5432</code>. Who can connect?', a: ['Only programs on your own computer', 'Every device in your Wi-Fi', 'Everyone on the internet who knows the port', 'Nobody, not even you'], why: 'The door is open only on the address 127.0.0.1, and that address never leaves your computer.' }
  ]
});

lesson({
  id: 'container-names', part: 2, title: 'Networks and names', sum: 'Let containers find each other by name.',
  h: 'Your own network, with names',
  lead: 'Container addresses change. Names do not. In a network that you create yourself, containers can find each other by name.',
  scene: {
    alt: 'The api container asks the DNS server of Docker for the name db and gets an address. When db is replaced, the name gives the new address.',
    wide: 'host | cmd', tall: 'host | cmd', gapy: '18px',
    nodes: [
      slab('host', 'Your computer', '', 'api dns db | net net net', 'api dns db | net net net', [
        crate('api', 'api', '172.17.0.2', 'aqua'), dev('dns', 'book', 'Docker DNS', '127.0.0.11'), crate('db', 'db', '172.17.0.3', 'pink'),
        bar('net', 'bridge', 'the default network')], { gapy: '44px' }),
      term('cmd', 3)
    ],
    wires: ['api-net', 'db-net', 'api~dns'],
    init: { dns: { hide: true } },
    steps: [
      { t: 'Addresses change', d: 'api talks to the database at <code>172.17.0.3</code>. One day the database container is replaced, and now it has <code>172.17.0.5</code>. api still uses the old address, and nobody lives there any more.',
        play: [go('api net db', '172.17.0.3:5432'), put({ db: { hide: true } }, 900), put({ db: { hide: false, sub: '172.17.0.5', on: true } }), drop('api net', '172.17.0.3:5432'), say('api', 'Where is my database?')] },
      { t: 'Create your own network', d: '<code>docker network create shop-net</code> makes a new bridge. It has something that the default bridge does not have: containers in it can look up each other by <b>name</b>.',
        set: { api: { hide: true }, db: { hide: true }, cmd: { lines: [] } }, play: [type('cmd', 'docker network create shop-net'), put({ net: { label: 'shop-net', sub: '172.18.0.0/16', on: true }, dns: { hide: false } })] },
      { t: 'Start containers in it', d: 'Add <code>--network shop-net</code> when you start a container. The name that you give with <code>--name</code> is also its name in the network.',
        set: { api: { sub: '172.18.0.3' }, db: { sub: '172.18.0.2' }, cmd: { lines: [] } }, play: [type('cmd', 'docker run -d --name db --network shop-net ...'), put({ db: { hide: false } }), type('cmd', 'docker run -d --name api --network shop-net ...'), put({ api: { hide: false } })] },
      { t: 'Ask for a name', d: 'Docker runs a small <b>DNS server</b> for the networks that you create. Containers in such a network reach it at <code>127.0.0.11</code>. api asks: who is db? And Docker knows.',
        play: [go('api dns', 'db?'), back('dns api', '172.18.0.2')] },
      { t: 'Connect', d: 'Now api connects to the address. In your code you only write <code>db:5432</code>. The lookup happens by itself.',
        play: [go('api net db', 'db:5432'), back('db net api', 'your data')] },
      { t: 'Replace the database', d: 'The new database container gets another address, but it has the same name. api looks up the name again and gets the new address. Nothing in api has to change.',
        play: [put({ db: { hide: true } }, 900), put({ db: { hide: false, sub: '172.18.0.7', on: true } }), go('api dns', 'db?'), back('dns api', '172.18.0.7'), go('api net db', 'db:5432')] }
    ]
  },
  remember: ['Create your own network for each app. The default bridge has no name lookup.', 'The name of a container is its address in the network: <code>db:5432</code>.', 'Never write container IP addresses into your code or settings.', 'A container can be replaced at any time, and the others still find it.'],
  words: [['User-defined network', 'A network that you create yourself with docker network create.'], ['Docker DNS', 'The small DNS server inside Docker. It knows the names of the containers.'], ['127.0.0.11', 'The address of Docker DNS for containers in your own networks.']],
  doit: { steps: [
    { p: 'Create a network and start a web server in it. No <code>-p</code> this time:', cmd: 'docker network create shop-net\ndocker run -d --name web --network shop-net nginx:alpine' },
    { p: 'Start a second container in the same network and open web by its name:', cmd: 'docker run --rm --network shop-net alpine wget -qO- http://web', see: 'You see the HTML of the welcome page. The name <code>web</code> was enough.' },
    { p: 'Now try the same from the default network:', cmd: 'docker run --rm alpine wget -qO- http://web', see: '<code>bad address \'web\'</code>. The default bridge does not know any names.' },
    { p: 'Clean up:', cmd: 'docker rm -f web\ndocker network rm shop-net' }] },
  quiz: [
    { q: 'Two containers are on the default <code>bridge</code>. One tries to reach the other by its name. What happens?', a: ['It fails, because the default bridge has no name lookup', 'It works, because Docker knows the name of every container', 'It works, but only when both containers have a published port', 'It fails, because containers cannot talk to each other'], why: 'Name lookup works only in networks that you create yourself. That is the main reason to create your own network.' },
    { q: 'How should the api container write the address of the database container <code>db</code>?', a: ['<code>db:5432</code>', '<code>localhost:5432</code>', '<code>172.18.0.2:5432</code>', '<code>127.0.0.11:5432</code>'], why: 'localhost would be api itself. An IP address can change. 127.0.0.11 is the DNS server. The name db is always right.' },
    { q: 'The container db is replaced and gets a new IP address. What must you change in api?', a: ['Nothing', 'The IP address in the code', 'The image of api', 'The name of the network'], why: 'api uses the name. The next lookup returns the new address.' },
    { q: 'Put the steps in order when api connects to <code>db:5432</code>.', order: ['api asks 127.0.0.11 for the name db', 'Docker DNS answers with an IP address', 'api sends a packet to this IP address', 'The bridge passes the packet to db'], why: 'It is the same order as on the internet: first DNS, then the connection.' }
  ]
});

lesson({
  id: 'network-isolation', part: 2, title: 'Keep containers apart', sum: 'Two networks, so the website cannot touch the database.',
  h: 'Keep containers apart with two networks',
  lead: 'Not every container should reach every other one. Networks are also walls.',
  scene: {
    alt: 'The web and api containers share the network front. The api and db containers share the network back. Web cannot reach db.',
    wide: 'host', tall: 'host',
    nodes: [
      slab('host', 'Your computer', '', 'front front . | web api db | . back back', 'front front . | web api db | . back back', [
        bar('front', 'network front', ''), crate('web', 'web', 'website', 'yellow'), crate('api', 'api', 'program', 'aqua'), crate('db', 'db', 'database', 'pink'), bar('back', 'network back', '', { cls: 'svc' })], { gapy: '46px' })
    ],
    wires: ['web-front', 'api-front', 'api-back', 'db-back', 'web-back'],
    init: { front: { hide: true }, back: { label: 'network shop-net' } },
    steps: [
      { t: 'One big network is risky', d: 'web, api and db share one network. The website is open to the internet, so it is the first thing that attackers try. If they get into web, they can talk to the database directly.',
        set: { 'web-back': { hide: false } }, play: [put({ web: bad('attacked') }), go('web back db', 'show all customers'), say('db', 'Here you are...')] },
      { t: 'Make two networks', d: 'Now we create two networks: <code>front</code> for everything near the customers, and <code>back</code> for the data.',
        set: { web: clear, back: { label: 'network back' }, 'web-back': { hide: true }, 'api-back': { hide: true }, 'db-back': { hide: true } }, play: [put({ front: { hide: false, on: true }, 'web-front': { hide: true }, 'api-front': { hide: true } }, 900), put({ back: { on: true } })] },
      { t: 'Connect only what is needed', d: 'web goes into <code>front</code>. db goes into <code>back</code>. api needs both, so it is connected to both. A container can be in many networks at the same time.',
        play: [put({ 'web-front': { hide: false, on: true } }, 800), put({ 'db-back': { hide: false, on: true } }, 800), put({ 'api-front': { hide: false, on: true }, 'api-back': { hide: false, on: true }, api: { on: true } })] },
      { t: 'The normal way still works', d: 'A customer looks at a product. web asks api over <code>front</code>, and api asks db over <code>back</code>. Everything works as before.',
        play: [go('web front api', 'product 7?'), go('api back db', 'product 7?'), back('db back api', 'price: 20'), back('api front web', 'price: 20')] },
      { t: 'The short way is closed', d: 'web tries to reach the database directly. They share no network, so web cannot even find the name <code>db</code>. An attacker in web cannot go straight to the database any more.',
        play: [say('web', 'Who is db?'), wait(700), put({ web: bad('name not found') })] }
    ]
  },
  lab: 'walls',
  remember: ['Containers can talk directly only when they share a network. Careful: a port that you publish with <code>-p</code> is open for all of them.', 'A container can be in more than one network.', 'Give each container only the networks it needs.', 'Kubernetes has the same idea. There it is called a NetworkPolicy.'],
  words: [['Isolation', 'Keeping things apart, so a problem in one place cannot spread.'], ['Least privilege', 'Give each part only the access it really needs, and nothing more.']],
  doit: { steps: [
    { p: 'Build the two networks and three containers. We use nginx for all three, because here we only test the connections:', cmd: `docker network create front
docker network create back
docker run -d --name web --network front nginx:alpine
docker run -d --name db --network back nginx:alpine
docker run -d --name api --network front nginx:alpine
docker network connect back api`, see: 'The last command connects api to its second network.' },
    { p: 'Test the connections. The first two work, the third one fails:', cmd: `docker exec web wget -qO- -T 3 http://api
docker exec api wget -qO- -T 3 http://db
docker exec web wget -qO- -T 3 http://db`, see: 'The last line answers <code>bad address \'db\'</code>.' },
    { p: 'Clean up:', cmd: 'docker rm -f web api db\ndocker network rm front back' }] },
  quiz: [
    { q: 'web is in the network <code>front</code>, and db is in the network <code>back</code>. Can web reach db?', a: ['No, they share no network', 'Yes, both are on the same computer', 'Yes, but slowly', 'Only by its IP address'], why: 'Docker blocks traffic between its networks. The computer is the same, but the walls are real.' },
    { q: 'How does api reach both web and db?', a: ['It is connected to both networks', 'It uses localhost for both of them', 'It publishes a port for each of them', 'It runs two times, once in each network'], why: 'A container can be connected to several networks. It gets one address in each of them.' },
    { q: 'Why should the database not be in the same network as the website?', a: ['If someone breaks into the website, the database is still protected', 'If many containers share a network, the database gets much slower', 'If two containers share a network, Docker deletes the older one', 'If they share a network, the website uses the wrong port'], why: 'The website is open to the whole internet, so it is attacked first. A wall between them limits the damage.' },
    { q: 'Which command connects a running container to one more network?', a: ['<code>docker network connect back api</code>', '<code>docker run -p back api</code>', '<code>docker exec api back</code>', '<code>docker network create api</code>'], why: 'First the network, then the container. The container does not have to stop for this.' }
  ]
});

lesson({
  id: 'network-types', part: 2, title: 'Types of networks', sum: 'bridge, host, none, overlay, macvlan: when to use which.',
  h: 'Five types of networks, and when to use them',
  lead: 'Docker calls them drivers. You will use bridge almost every time. But it is good to know these four others when you see them.',
  scene: {
    alt: 'Two computers on one office network. The connection of the containers changes with each driver.',
    wide: 'h1 h2 | lan lan', tall: 'h1 h2 | lan lan', gapy: '40px',
    nodes: [
      slab('h1', 'Computer 1', '', 'c1 | br1 | nic1', 'c1 | br1 | nic1', [crate('c1', 'container', '172.17.0.2', 'yellow'), bar('br1', 'bridge', ''), bar('nic1', 'network card', '192.168.1.10', { cls: 'nic' })], { gapy: '34px' }),
      slab('h2', 'Computer 2', '', 'c2 | br2 | nic2', 'c2 | br2 | nic2', [crate('c2', 'container', '10.0.1.3', 'aqua'), bar('br2', 'overlay', ''), bar('nic2', 'network card', '192.168.1.11', { cls: 'nic' })], { gapy: '34px' }),
      bar('lan', 'Office network', '192.168.1.0/24', { cls: 'svc' })
    ],
    wires: ['c1-br1', 'br1-nic1', 'c1-nic1', 'nic1-lan', 'c2-br2', 'br2-nic2', 'nic2-lan', 'br1~br2'],
    init: { c2: { hide: true }, br2: { hide: true }, 'c1-nic1': { hide: true }, 'br1-br2': { hide: true } },
    steps: [
      { t: 'bridge: the normal choice', d: 'The container has a private address behind the bridge. You open single doors with <code>-p</code>. Use it for almost everything on one computer: your own apps, websites, databases.',
        play: [put({ br1: { on: true } }, 500), go('c1 br1 nic1 lan', '')] },
      { t: 'host: no network wall', d: 'With <code>--network host</code> the container uses the network of the computer directly. It has no address of its own, and <code>-p</code> does nothing. Use it when a program needs very many ports, or when it must watch the network of the computer.',
        set: { br1: { hide: true }, 'c1-nic1': { hide: false, on: true }, c1: { sub: 'same as computer 1' } }, play: [go('c1 nic1 lan', ''), say('c1', 'I am 192.168.1.10')] },
      { t: 'none: no network', d: 'With <code>--network none</code> the container has only its own localhost. Nothing goes in and nothing goes out. Use it for work that must stay private, for example converting a secret file.',
        set: { 'c1-nic1': { hide: true }, c1: { sub: 'no address' } }, play: [say('c1', 'It is very quiet here')] },
      { t: 'overlay: one network over many computers', d: 'An <b>overlay</b> network connects containers on different computers, as if they were on the same switch. The packets travel inside other packets between the computers. Docker Swarm uses it, and many Kubernetes networks work in a similar way.',
        set: { br1: { hide: false, label: 'overlay' }, c1: { sub: '10.0.1.2' }, c2: { hide: false }, br2: { hide: false }, 'br1-br2': { hide: false, on: true } }, play: [go('c1 br1 br2 c2', '10.0.1.3'), back('c2 br2 br1 c1', 'reply')] },
      { t: 'macvlan: a real place in the office', d: 'With <b>macvlan</b> the container gets its own address in the real office network, like a normal computer. Use it for old programs that must be directly in the network.',
        set: { br1: { hide: true }, 'br1-br2': { hide: true }, c2: { hide: true }, br2: { hide: true }, 'c1-nic1': { hide: false, on: true }, c1: { sub: '192.168.1.50' } }, play: [say('c1', 'I look like a real computer'), go('c1 nic1 lan', 'from 192.168.1.50')] }
    ]
  },
  remember: ['Start with your own bridge network. Change it only if you have a clear reason.', '<code>host</code> removes the network wall between the container and the computer.', '<code>none</code> removes the network.', '<code>overlay</code> connects several computers. <code>macvlan</code> gives a container a place in your real network.'],
  words: [['Driver', 'The type of a Docker network. It decides how containers are connected.'], ['Overlay', 'A virtual network on top of the real one. It connects several computers.'], ['Macvlan', 'A driver that gives a container its own address in your real network.']],
  tables: [{ title: 'Choose a network type', head: ['Your situation', 'Use', 'Why'], rows: [
    ['A website, an API and a database on one computer', '<code>bridge</code>, one that you created', 'Names work, and only published ports are open'],
    ['A tool that watches the network traffic of the computer', '<code>host</code>', 'It must see the real network card'],
    ['A job with secret data that never needs a network', '<code>none</code>', 'Nothing can leak out'],
    ['Containers on several computers, with Docker Swarm', '<code>overlay</code>', 'One network over all computers'],
    ['An old program that needs its own address in the office', '<code>macvlan</code>', 'It looks like a normal computer']] }],
  doit: { steps: [
    { p: 'See which networks you have, and their drivers:', cmd: 'docker network ls', see: 'Three are always there: <code>bridge</code>, <code>host</code> and <code>none</code>. The driver of <code>none</code> is called <code>null</code>.' },
    { p: 'Start a container without a network and look at its network cards:', cmd: 'docker run --rm --network none alpine ip addr', see: 'You see <code>lo</code>, which is localhost. There is no network card with an address like 172.17.0.2. If there are other lines that say <code>DOWN</code>, they are not in use.' }] },
  notes: [{ t: 'With Docker Desktop', d: 'On a Mac or on Windows, "the computer" is the hidden Linux VM. So <code>--network host</code> is not the same as on a Linux server. Docker Desktop has a setting that makes it work for most cases. <code>macvlan</code> works only on a Linux computer, not with Docker Desktop. For learning, use bridge.' }],
  quiz: [
    { q: 'You run a website, an API and a database on one computer. Which network do you choose?', a: ['A bridge network that you created', 'The host network, for all three', 'The network none, because it is safe', 'A macvlan network with three addresses'], why: 'Your own bridge gives you names, private addresses, and only the doors that you open with -p.' },
    { q: 'You start a container with <code>--network host -p 8080:80</code>. What does <code>-p</code> do?', a: ['Nothing. The app uses the ports of the computer directly', 'It opens the door 8080 on the computer, like always', 'It creates a new bridge network with the port 8080', 'It stops the container, because the two do not fit'], why: 'With host there is no network wall, so there is no door to open. An app on port 80 is simply on port 80 of the computer.' },
    { q: 'Containers on three different computers must talk as if they were in one network. Which type fits?', a: ['overlay', 'bridge', 'none', 'host'], why: 'A bridge ends at the edge of one computer. An overlay reaches over several computers.' },
    { q: 'A job encrypts secret files and never needs a network. What is the safest choice?', a: ['none', 'host', 'overlay', 'The default bridge'], why: 'Without a network, nothing can be sent out, even if the program has a bug or is attacked.' }
  ]
});

lesson({
  id: 'compose', part: 2, title: 'Docker Compose', sum: 'Start a whole app with one command.',
  h: 'Docker Compose: the whole app in one file',
  lead: 'Networks, volumes, ports, names: that is a lot to type. Compose lets you write it down once and start everything together.',
  scene: {
    alt: 'A compose file describes three services. One command creates the network, the volume and the containers.',
    wide: 'file host | file cmd / 1fr 1.02fr', tall: 'cmd | host | file', gapy: '18px',
    nodes: [
      code('file', 'compose.yaml', `
services:
  web:
    image: nginx:alpine
    ports:
      - "8080:80"
  api:
    build: ./api
    environment:
      DB_HOST: db
    depends_on:
      - db
  db:
    image: postgres:18
    environment:
      POSTGRES_PASSWORD: secret
    volumes:
      - pgdata:/var/lib/postgresql
volumes:
  pgdata:`),
      slab('host', 'Your computer', '', 'net net | . vol / 1.6fr 1fr', 'net net | . vol', [
        zone('net', 'Network', 'shop_default', 'web api db', 'web api db', [crate('web', 'web', 'door 8080', 'yellow'), crate('api', 'api', '', 'aqua'), crate('db', 'db', '', 'pink')]),
        dev('vol', 'disk', 'pgdata', 'volume')], { gapy: '30px' }),
      term('cmd', 4)
    ],
    wires: ['db-vol'],
    init: { net: { hide: true }, web: { hide: true }, api: { hide: true }, db: { hide: true }, vol: { hide: true } },
    steps: [
      { t: 'Too much to type', d: 'To start the shop you need a network, a volume and three long <code>docker run</code> commands. You must remember every option, and so must everyone in your team.',
        play: [type('cmd', 'docker network create shop-net'), type('cmd', 'docker run -d --name db --network shop-net -v pgdata:/var/lib/postgresql ...'), type('cmd', 'docker run ...')] },
      { t: 'Write it down once', d: 'The file <code>compose.yaml</code> describes the app. Each entry under <code>services</code> is one container. You already know every word in it: image, ports, environment, volumes.',
        set: { cmd: { lines: [] } }, play: [put({ file: { hl: '2-5' } }, 1000), put({ file: { hl: '6-11' } }, 1000), put({ file: { hl: '12-17' } }, 1000), put({ file: { hl: '18-19' } })] },
      { t: 'One command', d: '<code>docker compose up -d</code> reads the file. First it creates a network for this app. You did not even ask for it. The name comes from your folder, here <code>shop</code>.',
        set: { file: { hl: [] } }, play: [type('cmd', 'docker compose up -d'), put({ net: { hide: false, on: true } }), put({ vol: { hide: false } })] },
      { t: 'The containers start', d: '<code>depends_on</code> says that api needs db, so db starts before api. web has no such line, so it does not wait for anybody.',
        set: { file: { hl: '10-11' } }, play: [put({ db: { hide: false, on: true }, web: { hide: false, on: true } }, 900), put({ api: { hide: false, on: true } })] },
      { t: 'Names just work', d: 'The name of a service is also its name in the network. api finds the database as <code>db</code>, and web finds the api as <code>api</code>.',
        set: { file: { hl: '8-9' } }, play: [go('web api', 'http://api:3000'), go('api db', 'db:5432'), back('db api', 'data'), back('api web', 'answer')] },
      { t: 'And one command to stop', d: '<code>docker compose down</code> removes the containers and the network. The volume stays, so your data is safe. Only <code>down -v</code> deletes the volumes too, so be careful with it.',
        set: { file: { hl: [] }, cmd: { lines: [] } }, play: [type('cmd', 'docker compose down'), put({ web: { hide: true }, api: { hide: true }, db: { hide: true } }, 600), put({ net: { hide: true } }), put({ vol: { on: true } }), say('vol', 'The data is still here')] }
    ]
  },
  remember: ['Compose describes a whole app in one file. Save this file together with your code.', 'You get a network with names automatically.', '<code>docker compose up -d</code> starts everything. <code>docker compose down</code> removes it, but keeps the volumes.', 'Compose works on one computer. For many computers you need something bigger, and that is Kubernetes.'],
  words: [['Compose', 'The Docker tool that starts many containers from one file.'], ['Service (Compose)', 'One entry in the file, usually one container.'], ['YAML', 'A text format for settings. Spaces at the start of a line show what belongs together.'], ['depends_on', 'Start another service first.']],
  doit: { steps: [
    { p: 'Make a folder called <code>shop</code> with this file in it:', file: 'compose.yaml', text: `services:
  web:
    image: nginx:alpine
    ports:
      - "8080:80"
  db:
    image: postgres:18
    environment:
      POSTGRES_PASSWORD: secret
    volumes:
      - pgdata:/var/lib/postgresql
volumes:
  pgdata:` },
    { p: 'In this folder, start everything and look at it:', cmd: 'docker compose up -d\ndocker compose ps\ndocker compose logs db' },
    { p: 'Test the name lookup from web to db:', cmd: 'docker compose exec web ping -c 2 db', see: 'The first line shows the address that Docker DNS found for <code>db</code>.' },
    { p: 'Clean up. With <code>-v</code> the test data is deleted too:', cmd: 'docker compose down -v' },
    { p: 'The images of the Docker lessons are still on your disk. If you do not need them any more, delete them:', cmd: 'docker rmi nginx:alpine alpine postgres:18 shop-api:1.0 shop-api:1.1', see: '<code>No such image</code> only means that you never had this one.' }] },
  notes: [{ t: 'Common mistake: "started" is not "ready"', d: '<code>depends_on</code> waits until the database container has started, not until the database can answer. That can take some seconds more. So your app should try again when the first connection fails. You can also add a <code>healthcheck</code> to db and let api wait for <code>condition: service_healthy</code>.' }],
  quiz: [
    { q: 'Your compose file has the services <code>web</code>, <code>api</code> and <code>db</code>. Which address does api use for the database?', a: ['<code>db:5432</code>', '<code>localhost:5432</code>', '<code>compose:5432</code>', '<code>web:5432</code>'], why: 'Compose creates a network for your app, and each service name works as a DNS name in it.' },
    { q: 'You run <code>docker compose down</code>. What is still there after it?', a: ['The volumes', 'The containers', 'The network', 'Everything'], why: 'down removes containers and networks. Volumes hold your data, so Compose keeps them unless you add -v.' },
    { q: 'In the example, the service <code>db</code> has no <code>ports</code>. Can api still use the database?', a: ['Yes, inside the network you do not need published ports', 'No, a service without ports cannot be reached by anyone', 'No, api must first open the port of the database itself', 'Yes, but only after a restart of both containers'], why: 'Published ports are doors for the outside. api and db are inside the same network.' },
    { q: 'When is Compose no longer enough?', a: ['When the app must run on many computers', 'When the app has more than two containers', 'When the app uses a database with a volume', 'When the app needs its own network'], why: 'Compose starts containers on one computer. If that computer breaks, everything is gone. This is where Kubernetes begins.' }
  ]
});
}
