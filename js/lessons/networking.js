'use strict';
{
const { dev, crate, bar, slab, zone, list, code, go, back, drop, lose, all, seq, put, wait, say, ok, bad, busy, clear } = Kit;

lesson({
  id: 'packets', part: 0, title: 'How computers talk', sum: 'Messages, packets, switches and routers.',
  h: 'How two computers talk to each other',
  lead: 'Every website, app and container does the same thing: it sends messages over a network. Let us follow one message from start to end.',
  scene: {
    alt: 'A laptop asks a server for a photo. The photo travels back as three packets through a router and a switch.',
    wide: 'server router sw laptop | label label got got / 1fr 1fr 1fr 1fr',
    tall: 'server label | router label | sw got | laptop got / 1fr 1.3fr',
    nodes: [
      dev('server', 'server', 'Server', 'has cat.jpg'),
      dev('router', 'router', 'Router'),
      dev('sw', 'switch', 'Switch'),
      dev('laptop', 'laptop', 'Your laptop'),
      list('label', 'Label on the packet', [['From', 'server'], ['To', 'laptop'], ['Part', '2 of 3']]),
      list('got', 'Parts that arrived', [['part 1', '...'], ['part 2', '...'], ['part 3', '...']])
    ],
    wires: ['server-router', 'router-sw', 'sw-laptop'],
    init: { label: { hide: true }, got: { hide: true } },
    steps: [
      { t: 'Two computers and a connection', d: 'A <b>network</b> is two or more computers that can send data to each other, by cable or by Wi-Fi. Here your laptop asks a server for a photo.',
        play: [say('laptop', 'Please send me cat.jpg'), go('laptop sw router server', 'cat.jpg?'), say('server', 'I have it')] },
      { t: 'The photo is cut into packets', d: 'The photo is too big to send in one piece. The server cuts it into small pieces called <b>packets</b>. One packet usually carries about 1,500 bytes, so a real photo needs hundreds of them. We use three.',
        play: [put({ server: { sub: 'cat.jpg in 3 parts', on: true } }), say('server', 'part 1, part 2, part 3')] },
      { t: 'Each packet gets a label', d: 'A packet is like a parcel. Its label says where it comes from, where it goes, and which part it is.',
        set: { label: { hide: false, on: true } }, play: [wait(600), put({ label: { mark: [0] } }, 900), put({ label: { mark: [1] } }, 900), put({ label: { mark: [2] } }, 900)] },
      { t: 'Devices pass it along', d: 'A <b>switch</b> connects the devices inside one network. A <b>router</b> connects one network to another. Each device reads the label and passes the packet on.',
        set: { label: { hide: false, mark: [] }, got: { hide: false } },
        play: [back('server router sw laptop', 'part 1'), put({ got: { rows: [['part 1', 'arrived'], ['part 2', '...'], ['part 3', '...']], mark: [0] } })] },
      { t: 'A lost packet is sent again', d: 'Networks are not perfect, and packets can get lost. The laptop sees that part 2 is missing, so the server sends it again. The set of rules that does this checking is called <b>TCP</b>.',
        play: [lose('server router sw', 'part 2', { kind: 'res' }), back('server router sw laptop', 'part 3'),
          put({ got: { rows: [['part 1', 'arrived'], ['part 2', 'missing'], ['part 3', 'arrived']], mark: [1] } }), say('laptop', 'Part 2 is missing'),
          go('laptop sw router server', 'part 2 again?'), back('server router sw laptop', 'part 2'),
          put({ got: { rows: [['part 1', 'arrived'], ['part 2', 'arrived'], ['part 3', 'arrived']], mark: [] } })] },
      { t: 'The photo is complete', d: 'Your laptop puts the parts back in the right order and shows the photo. For you it took a moment. For the network it was a lot of small, careful work.',
        play: [put({ laptop: { on: true, sub: 'cat.jpg' } }), say('laptop', 'All 3 parts are here')] }
    ]
  },
  remember: ['Data travels in small packets, and every packet carries a "from" and a "to".', 'A switch connects devices inside one network. A router connects different networks.', 'TCP checks that everything arrives, in the right order, and asks again for what is missing.', 'Docker and Kubernetes build switches and routers in software. The ideas stay exactly the same.'],
  words: [['Network', 'Two or more computers that can send data to each other.'], ['Packet', 'A small piece of data with a label that says where it comes from and where it goes.'], ['Switch', 'Connects devices inside one network.'], ['Router', 'Connects one network to another.'], ['TCP', 'Rules that make sure all the data arrives, in the right order.']],
  notes: [{ t: 'TCP has a faster cousin: UDP', d: 'TCP checks every packet. <b>UDP</b> just sends and does not check. A video call uses UDP, because an old picture that arrives late is useless. Websites and databases mostly use TCP.' }],
  quiz: [
    { q: 'Why is a big file cut into packets?', a: ['Only a lost piece must be sent again, not the whole file', 'Nobody on the way can read the file when it is in pieces', 'A router can keep only one file at the same time', 'The pieces together are much smaller than the file'], why: 'Cutting does not hide or shrink the data. It makes sending practical: if one small packet is lost, only that packet is sent again.' },
    { q: 'Which device connects two different networks?', a: ['A router', 'A switch', 'A packet', 'A cable'], why: 'A switch works inside one network. A router has one foot in each network and passes packets between them.' },
    { q: 'What is written on the label of a packet?', many: ['Where it comes from', 'Where it goes'], not: ['The password of the user', 'The name of every router on the way'], why: 'The label holds the sender and the receiver. The path is not written down. Each router decides only the next stop.' },
    { q: 'Put the trip of a packet in order.', order: ['The server cuts the file into packets', 'The router passes the packet to your network', 'The switch passes the packet to your laptop', 'Your laptop puts the packets back together'], why: 'Cut, route between networks, switch inside the network, then put together again.' }
  ]
});

lesson({
  id: 'ip-addresses', part: 0, title: 'IP addresses', sum: 'How a packet knows which computer to go to.',
  h: 'IP addresses: which computer?',
  lead: 'A parcel needs a street and a house number. A packet needs an IP address.',
  scene: {
    alt: 'A home network with a laptop, a printer and a router, and a second network with a server. A packet to the printer goes directly. A packet to the server goes through the router.',
    wide: 'home router shop / 2.4fr 1fr 1.5fr', tall: 'home | router | shop',
    nodes: [
      zone('home', 'Home network', '192.168.1.0/24', 'laptop hsw | printer hsw / 1fr 1fr', 'laptop hsw printer', [
        dev('laptop', 'laptop', 'Laptop', '192.168.1.10'), dev('hsw', 'switch', 'Switch'), dev('printer', 'printer', 'Printer', '192.168.1.20')]),
      dev('router', 'router', 'Router', '192.168.1.1'),
      zone('shop', 'Shop network', '10.0.5.0/24', 'server', 'server', [dev('server', 'server', 'Server', '10.0.5.20')])
    ],
    wires: ['laptop-hsw', 'printer-hsw', 'hsw-router', 'router-server'],
    init: { laptop: { sub: '' }, printer: { sub: '' }, server: { sub: '' }, router: { sub: '' }, home: { sub: '' }, shop: { sub: '' } },
    steps: [
      { t: 'Every device gets an address', d: 'An <b>IP address</b> is four numbers with dots between them. Each number is from 0 to 255. The laptop is <code>192.168.1.10</code> and the printer is <code>192.168.1.20</code>.',
        play: [put({ laptop: { sub: '192.168.1.10', on: true } }, 700), put({ printer: { sub: '192.168.1.20', on: true } }, 700), put({ router: { sub: '192.168.1.1', on: true } }, 700), put({ server: { sub: '10.0.5.20', on: true } }, 700)] },
      { t: 'The first part names the network', d: 'Think of a street and a house number. In this home, <code>192.168.1</code> is the street, and the last number is the house. All devices on the same street start with the same numbers.',
        play: [put({ laptop: { sub: '<mark>192.168.1</mark>.10' }, printer: { sub: '<mark>192.168.1</mark>.20' }, router: { sub: '<mark>192.168.1</mark>.1' } }, 900), put({ server: { sub: '<mark>10.0.5</mark>.20' } })] },
      { t: '/24 says how long the street name is', d: '<code>192.168.1.0/24</code> means: the first 24 bits are the network. That is the first three numbers, because each number is 8 bits. The last number is free for devices, so there are 256 addresses. Such a block is called a <b>subnet</b>.',
        set: { laptop: { sub: '192.168.1.10' }, printer: { sub: '192.168.1.20' }, router: { sub: '192.168.1.1' }, server: { sub: '10.0.5.20' } },
        play: [put({ home: { sub: '192.168.1.0/24', on: true } }, 900), put({ shop: { sub: '10.0.5.0/24', on: true } })] },
      { t: 'Same network: send it directly', d: 'The laptop wants to print. The printer address starts with <code>192.168.1</code> too, so it is on the same street. The switch brings the packet straight there.',
        play: [say('laptop', 'Same network'), go('laptop hsw printer', 'to 192.168.1.20'), put({ printer: ok('prints') })] },
      { t: 'Another network: give it to the router', d: '<code>10.0.5.20</code> is on a different street. The laptop does not know the way, so it gives the packet to its <b>default gateway</b>. That is the router, at <code>192.168.1.1</code>.',
        set: { printer: clear }, play: [say('laptop', 'Not my network'), go('laptop hsw router', 'to 10.0.5.20'), go('router server', 'to 10.0.5.20'), back('server router hsw laptop', 'reply')] },
      { t: 'Private addresses', d: 'Addresses that start with <code>10.</code>, with <code>192.168.</code>, or with <code>172.16.</code> to <code>172.31.</code> are <b>private</b>. Everybody may use them inside their own network, and they do not work on the public internet. Docker and Kubernetes use them all the time.',
        play: [put({ home: { on: true, label: 'Home network (private)' }, shop: { on: true, label: 'Shop network (private)' } })] }
    ]
  },
  lab: 'subnet',
  remember: ['An IP address says which computer. It has a network part and a device part.', 'The number after the slash says how many bits belong to the network. A bigger number means a smaller network.', 'Same network: send directly. Another network: send to the default gateway, which is a router.', 'Private addresses can be reused by everyone, so they do not work on the public internet.'],
  words: [['IP address', 'The number of a computer in a network, for example 192.168.1.10.'], ['Subnet', 'A block of addresses that belong together, for example 192.168.1.0/24.'], ['/24 (CIDR)', 'How many of the 32 bits are the network part.'], ['Default gateway', 'The router that gets every packet for another network.'], ['Private address', 'An address for private networks. It does not work on the public internet.']],
  tables: [{ title: 'Networks you will meet later', head: ['Where', 'Usual addresses', 'What gets one'], rows: [['Your home', '<code>192.168.1.0/24</code>', 'Laptops, phones, printers'], ['Docker', '<code>172.17.0.0/16</code>', 'Containers'], ['Kubernetes', 'often <code>10.244.0.0/16</code>', 'Pods, which hold containers']] }],
  quiz: [
    { q: 'A container has the address <code>172.17.0.3/16</code>. Which address is on the same network?', a: ['<code>172.17.42.9</code>', '<code>172.18.0.3</code>', '<code>192.168.0.3</code>', '<code>10.17.0.3</code>'], why: '/16 means the first two numbers are the network. So every address that starts with 172.17 is a neighbour.' },
    { q: 'How many addresses are in a /24 subnet?', a: ['256', '24', '65,536', '1,024'], why: '24 of the 32 bits are fixed. The other 8 bits are free, and 8 bits give 2 × 2 × 2 × 2 × 2 × 2 × 2 × 2 = 256 combinations.' },
    { q: 'Your laptop is <code>192.168.1.10/24</code>. It wants to reach <code>8.8.8.8</code>. Where does it send the packet first?', a: ['To the default gateway', 'Directly to 8.8.8.8', 'To every device at home', 'To the printer'], why: '8.8.8.8 is not on the home network. Every packet for another network goes to the default gateway, and the router finds the way from there.' },
    { q: 'Which of these are private addresses?', many: ['<code>10.4.0.7</code>', '<code>192.168.50.2</code>', '<code>172.17.0.2</code>'], not: ['<code>8.8.8.8</code>'], why: 'The private blocks are 10.x, 192.168.x and 172.16.x to 172.31.x. Docker containers usually live in 172.17.x. The address 8.8.8.8 is a public server.' }
  ]
});

lesson({
  id: 'ports', part: 0, title: 'Ports', sum: 'Which program on the computer gets the message.',
  h: 'Ports: which program?',
  lead: 'The IP address brings a message to the right computer. But one computer runs many programs. A port picks the right one.',
  scene: {
    alt: 'One server with three programs. Each program listens on its own port. Messages to a port reach that program, and a message to an empty port is refused.',
    wide: 'laptop server / 1fr 2.6fr', tall: 'laptop | server',
    nodes: [
      dev('laptop', 'laptop', 'Your laptop', '192.168.1.10'),
      slab('server', 'One server', '203.0.113.10', 'web | ssh | db | empty', 'web ssh | db empty', [
        crate('web', 'website', 'port 80', 'yellow', { cls: 'wide' }), crate('ssh', 'remote login', 'port 22', 'white', { cls: 'wide' }), crate('db', 'database', 'port 5432', 'pink', { cls: 'wide' }), crate('empty', 'nobody here', 'port 9999', 'grey', { cls: 'wide' })], { gapy: '14px' })
    ],
    wires: ['laptop-server'],
    init: { web: { sub: '' }, ssh: { sub: '' }, db: { sub: '' }, empty: { hide: true } },
    steps: [
      { t: 'One computer, many programs', d: 'This server runs a website, a login program and a database at the same time. They all share one IP address. So how does a message find the right program?',
        play: [go('laptop server', 'hello?'), say('server', 'For which program?')] },
      { t: 'Each program listens on a port', d: 'A <b>port</b> is a number from 0 to 65535. A program tells the computer: "Give me everything that arrives on port 80." We say the program is <b>listening</b> on port 80.',
        play: [put({ web: { sub: 'port 80', on: true } }, 700), put({ ssh: { sub: 'port 22', on: true } }, 700), put({ db: { sub: 'port 5432', on: true } }, 700)] },
      { t: 'Address and port together', d: 'We write both with a colon: <code>203.0.113.10:80</code>. The address finds the building. The port finds the door.',
        play: [go('laptop web', '203.0.113.10:80'), back('web laptop', 'the web page')] },
      { t: 'Another port, another program', d: 'Same address, different port. Now the message reaches the database, and the website never sees it.',
        play: [go('laptop db', '203.0.113.10:5432'), back('db laptop', 'your data')] },
      { t: 'No program: connection refused', d: 'Nobody is listening on port 9999, so the server answers: <b>connection refused</b>. Remember these words. With containers you will see them often, and they always mean the same: nobody is listening on this port.',
        set: { empty: { hide: false, on: true } }, play: [drop('laptop empty', '203.0.113.10:9999'), say('laptop', 'Connection refused')] },
      { t: 'One port, one program', d: 'A second program cannot take port 80 while the website is using it. It gets the error <b>address already in use</b>.',
        set: { empty: { hide: false, label: 'second website', sub: 'wants port 80' } }, play: [wait(400), put({ empty: bad('address already in use') })] },
      { t: 'localhost means "me"', d: '<code>localhost</code>, also written <code>127.0.0.1</code>, is a special address. It never leaves the machine. On your laptop it means your laptop. Inside a container it means that container. This surprises every beginner, so keep it in mind.',
        set: { empty: { hide: true, st: null } }, play: [say('laptop', 'localhost is me, the laptop'), wait(900), say('server', 'localhost is me, the server')] }
    ]
  },
  remember: ['The IP address picks the computer. The port picks the program.', '"Connection refused" means nobody is listening on that port.', 'On one computer, one port can belong to only one program at a time.', '<code>localhost</code> always means "this same machine", or "this same container".'],
  words: [['Port', 'A number from 0 to 65535 that picks one program on a computer.'], ['Listening', 'A program is waiting for messages on a port.'], ['Connection refused', 'The computer was reached, but no program listens on that port.'], ['localhost', 'The machine itself. Its address is 127.0.0.1.']],
  tables: [{ title: 'Ports that are good to know', head: ['Port', 'Used by', 'Where you meet it'], rows: [['22', 'SSH', 'Remote login to a server'], ['53', 'DNS', 'Looking up names'], ['80', 'HTTP', 'Websites without encryption'], ['443', 'HTTPS', 'Websites with encryption'], ['3306', 'MySQL', 'Database'], ['5432', 'PostgreSQL', 'Database, used in this course'], ['6379', 'Redis', 'Cache']] }],
  quiz: [
    { q: 'You open <code>203.0.113.10:5432</code>. What does the 5432 choose?', a: ['The program on that computer', 'The computer', 'The router', 'The speed of the connection'], why: 'The address in front of the colon chooses the computer. The number after the colon, the port, chooses the program.' },
    { q: 'You get "connection refused". What is the most likely reason?', a: ['No program is listening on that port', 'Your password for the server is wrong', 'The computer is off or does not exist', 'The internet connection is too slow'], why: 'The computer answered, so it exists and you can reach it. It said no because no program is behind that door.' },
    { q: 'Inside a container, a program connects to <code>localhost:5432</code>. Where does it go?', a: ['To port 5432 of the same container', 'To port 5432 of your laptop', 'To the container with the database', 'To port 5432 of the router'], why: 'localhost always means "me". For a program in a container, "me" is that container. If the database runs in another container, this fails.' },
    { q: 'A website already uses port 80. You start a second program on port 80 on the same computer. What happens?', a: ['The second program gets an error', 'Both programs get every message', 'The first program stops and loses the port', 'The second program moves to port 81'], why: 'A port belongs to one program at a time. The error says "address already in use". Choose another port for the second program, for example 8080.' }
  ]
});

lesson({
  id: 'dns', part: 0, title: 'DNS', sum: 'How a name like example.com becomes an address.',
  h: 'DNS: names instead of numbers',
  lead: 'You type a name, but packets need an IP address. DNS is the service that turns one into the other.',
  scene: {
    alt: 'A laptop asks a DNS resolver for the address of shop.example.com. The resolver asks three name servers and returns the address. Then the laptop opens the website.',
    wide: 'laptop resolver root | laptop resolver com | cache web auth / 1.25fr 1fr 1fr', tall: 'root com auth | . resolver . | laptop . web | cache cache cache',
    nodes: [
      dev('laptop', 'laptop', 'Your laptop'),
      dev('resolver', 'book', 'DNS resolver'),
      dev('root', 'server', 'Root servers', 'know .com'),
      dev('com', 'server', '.com servers', 'know example.com'),
      dev('auth', 'server', 'example.com', 'name server'),
      list('cache', 'Saved answers', [['nothing yet']], { n: 2 }),
      dev('web', 'globe', 'The website', '203.0.113.10')
    ],
    wires: ['laptop-resolver', 'laptop-web', 'resolver-root', 'resolver-com', 'resolver-auth'],
    init: { root: { dim: true }, com: { dim: true }, auth: { dim: true }, web: { dim: true } },
    steps: [
      { t: 'People like names', d: 'You type <code>shop.example.com</code>. Your laptop cannot send a packet to a name. First it needs the IP address. <b>DNS</b> works like the contact list in your phone: you look for a name and get a number.',
        play: [say('laptop', 'What is the address of shop.example.com?')] },
      { t: 'Ask the resolver', d: 'Your laptop asks a <b>DNS resolver</b>. Your internet provider or your company runs one for you.',
        play: [go('laptop resolver', 'shop.example.com?')] },
      { t: 'The resolver asks around', d: 'If the resolver does not know the answer, it asks step by step. The root servers know who runs <code>.com</code>. The .com servers know who runs <code>example.com</code>. And that name server knows the address.',
        play: [put({ root: { dim: false } }, 200), go('resolver root', '.com?'), back('root resolver', 'ask .com servers'), put({ com: { dim: false } }, 200), go('resolver com', 'example.com?'), back('com resolver', 'ask its server'), put({ auth: { dim: false } }, 200), go('resolver auth', 'shop?'), back('auth resolver', '203.0.113.10')] },
      { t: 'The answer comes back', d: 'The answer is called an <b>A record</b>. It says: this name has this address. Your laptop saves it.',
        play: [back('resolver laptop', '203.0.113.10'), put({ cache: { rows: [['shop.example.com'], ['203.0.113.10']], mark: [0, 1] } })] },
      { t: 'Now the real request starts', d: 'DNS is finished. It never carries the web page. Your laptop now sends its request to the address, on port 443 or 80.',
        set: { web: { dim: false }, cache: { mark: [] } }, play: [go('laptop web', '203.0.113.10:443'), back('web laptop', 'the web page')] },
      { t: 'Saved for later', d: 'The laptop keeps the answer for some time. This time is called the <b>TTL</b>, time to live. The next visit needs no questions at all.',
        set: { root: { dim: true }, com: { dim: true }, auth: { dim: true }, resolver: { dim: true } }, play: [put({ cache: { on: true } }), say('laptop', 'I still know it'), go('laptop web', '203.0.113.10:443')] },
      { t: 'Containers use it too', d: 'Docker and Kubernetes each run a small DNS server of their own. That is how one container finds another with a simple name like <code>db</code>. You will see it soon.',
        set: { resolver: { dim: false, label: 'Docker DNS', on: true }, laptop: { label: 'container web', sub: '' }, web: { label: 'container db', sub: '172.18.0.3' }, cache: { hide: true } }, play: [go('laptop resolver', 'db?'), back('resolver laptop', '172.18.0.3'), go('laptop web', '172.18.0.3:5432')] }
    ]
  },
  remember: ['DNS turns a name into an IP address. It never carries the web page.', 'The lookup happens first. The real request comes after it.', 'Answers are saved for some time, so a change of address is not seen everywhere at once.', 'Names are better than addresses, because the address can change while the name stays.'],
  words: [['DNS', 'The service that turns names into IP addresses.'], ['Resolver', 'The DNS server that your computer asks. It finds the answer for you.'], ['A record', 'A DNS entry that says: this name has this IPv4 address.'], ['TTL', 'Time to live. How long an answer may be saved.']],
  doit: { steps: [
    { p: 'Open a terminal and ask DNS for an address. This works on a Mac, on Windows and on most Linux computers:', cmd: 'nslookup example.com', see: 'The first lines show which resolver answered. The lines after that show the addresses of the name.' }] },
  quiz: [
    { q: 'What does DNS do?', a: ['It turns a name into an IP address', 'It sends the web page to your browser', 'It encrypts your messages', 'It gives your laptop its own address'], why: 'DNS only answers the question "what is the address of this name?". The page itself comes later, directly from the web server.' },
    { q: 'Put the steps in order when you open <code>shop.example.com</code> for the first time.', order: ['Your laptop asks the DNS resolver', 'The resolver asks the name servers', 'Your laptop gets the IP address', 'Your laptop sends the web request'], why: 'The name must become an address first. Only then can the web request start.' },
    { q: 'You moved your website to a new IP address. Some visitors still reach the old one for an hour. Why?', a: ['Their DNS answer is saved, and its TTL is not over yet', 'A DNS server can change a name only once a day', 'The new server needs an hour before it can answer', 'Their router has the wrong password for the new server'], why: 'Laptops and resolvers save DNS answers. Until the TTL is over, they use the old answer and do not ask again.' },
    { q: 'Why is it better for a program to use the name <code>db</code> than the address <code>172.18.0.3</code>?', a: ['The address can change, but the name stays the same', 'A name is encrypted, and an address is not', 'A name makes the network faster than an address', 'Programs can only work with names, not with addresses'], why: 'A replaced container often gets a new address. If your program uses the name, it asks DNS again and finds the new address by itself.' }
  ]
});

lesson({
  id: 'http', part: 0, title: 'A full web request', sum: 'Handshake, request, response and status codes.',
  h: 'One full web request, from click to page',
  lead: 'You know addresses, ports and names. Now we put them together and open a web page, step by step.',
  scene: {
    alt: 'A browser and a server. First a handshake with three messages, then a request, work in the database, and a response with a status code.',
    wide: 'browser web db | msg msg msg', gapx: '30px',
    nodes: [
      dev('browser', 'laptop', 'Your browser'),
      dev('web', 'server', 'Web server', 'port 80'),
      dev('db', 'disk', 'Database'),
      list('msg', 'What they say', [], { n: 3 })
    ],
    wires: ['browser-web', 'web-db'],
    init: { db: { hide: true } },
    steps: [
      { t: 'First, a handshake', d: 'Before any data moves, both sides check that they can hear each other. This is the <b>TCP handshake</b>. It has three short messages: SYN ("Can we talk?"), SYN-ACK ("Yes, can you hear me?") and ACK ("Yes").',
        play: [go('browser web', 'SYN'), put({ msg: { rows: [['SYN', 'Can we talk?']] } }, 300), back('web browser', 'SYN-ACK'), put({ msg: { rows: [['SYN', 'Can we talk?'], ['SYN-ACK', 'Yes, can you hear me?']] } }, 300), go('browser web', 'ACK'), put({ msg: { rows: [['SYN', 'Can we talk?'], ['SYN-ACK', 'Yes, can you hear me?'], ['ACK', 'Yes']] } })] },
      { t: 'The browser sends a request', d: 'Browsers and servers speak <b>HTTP</b>. The request says what the browser wants. <code>GET</code> means "give me", and <code>/products</code> is the page.',
        set: { msg: { label: 'Request', rows: [['GET /products HTTP/1.1'], ['Host: shop.example']] } }, play: [go('browser web', 'GET /products'), say('web', 'Got it')] },
      { t: 'The server does its work', d: 'A program on the server reads the request. Often it needs data, so it asks a database. That is one more connection, to another address and another port.',
        set: { db: { hide: false }, msg: { label: 'Question to the database', rows: [['SELECT * FROM products']] } }, play: [go('web db', 'all products?'), back('db web', '24 products'), put({ msg: { rows: [['SELECT * FROM products', '24 rows']] } }, 200), say('web', 'I build the page')] },
      { t: 'The server sends a response', d: 'The response starts with a <b>status code</b>. <code>200 OK</code> means everything went well. After it comes the page itself.',
        set: { msg: { label: 'Response', rows: [['HTTP/1.1 200 OK'], ['Content-Type: text/html'], ['&lt;h1&gt;Our products&lt;/h1&gt;']] } }, play: [put({ msg: { mark: 0 } }), back('web browser', '200 OK + page'), put({ browser: { on: true, sub: '/products' } })] },
      { t: 'Codes tell you who has the problem', d: 'Codes that start with 4 mean the request was wrong, for example <code>404 Not Found</code>. Codes that start with 5 mean the server has a problem, for example <code>500</code> or <code>503</code>.',
        set: { browser: { sub: '' }, msg: { label: 'Who has the problem?', mark: [], rows: [] } }, play: [go('browser web', 'GET /prodcuts'), back('web browser', '404 Not Found'), put({ msg: { rows: [['404 Not Found', 'the request is wrong']] } }), put({ db: bad('down') }), go('browser web', 'GET /products'), back('web browser', '500'), put({ msg: { rows: [['404 Not Found', 'the request is wrong'], ['500 Internal Server Error', 'the server is broken']] } })] },
      { t: 'HTTPS adds a lock', d: 'With <b>HTTPS</b>, both sides first agree on secret keys. This part is called <b>TLS</b>. After that, everything is encrypted. The routers on the way still pass the packets on, but they cannot read them.',
        set: { db: clear, web: { sub: 'port 443' }, msg: { label: 'With HTTPS', rows: [['You send', 'GET /account'], ['Others see', 'x7#kQ9!z']] } }, play: [go('browser web', 'secret keys?'), back('web browser', 'secret keys!'), go('browser web', 'x7#kQ9!z'), back('web browser', 'p2$Vw&amp;8m')] }
    ]
  },
  remember: ['The usual order is: DNS, TCP handshake, TLS for HTTPS, then request and response.', 'A request has a method (GET, POST) and a path (/products).', 'Status 2xx is good, 3xx means "look somewhere else", 4xx is a problem in the request, 5xx is a problem in the server.', 'Behind one click there are often more requests, from one server to the next. In Docker and Kubernetes these run between containers.'],
  words: [['HTTP', 'The language of browsers and web servers: a request, then a response.'], ['TCP handshake', 'Three short messages that open a connection.'], ['Status code', 'A number at the start of each response, for example 200 or 404.'], ['HTTPS', 'HTTP with encryption. It uses port 443.'], ['TLS', 'The part of HTTPS that agrees on secret keys and encrypts the data.']],
  doit: { steps: [
    { p: 'Look at a real response. The option <code>-I</code> shows only the first part, without the page. On Windows, write <code>curl.exe</code> where you see <code>curl</code>:', cmd: 'curl -I https://example.com', see: 'The first line shows the status code, for example <code>HTTP/2 200</code>.' },
    { p: 'Now ask for a page that does not exist:', cmd: 'curl -I https://example.com/no-such-page', see: 'This time the first line shows <code>404</code>.' }] },
  quiz: [
    { q: 'Put these in the right order.', order: ['DNS finds the IP address', 'The TCP handshake opens the connection', 'The browser sends <code>GET /products</code>', 'The server answers <code>200 OK</code>'], why: 'First the address, then the connection, then the request, and the response comes last.' },
    { q: 'You see <code>503 Service Unavailable</code>. Where do you look first?', a: ['At the server and the programs behind it', 'At the address that you typed in the browser', 'At the Wi-Fi and the cable of your laptop', 'At your DNS settings'], why: 'All codes that start with 5 say: the server got your request but could not do the work. Your request was fine.' },
    { q: 'What does HTTPS add to HTTP?', a: ['Encryption, so nobody on the way can read the data', 'Speed, because the data takes a shorter way', 'Space, so a page can have more pictures', 'A second IP address, in case the first one breaks'], why: 'HTTPS is HTTP inside an encrypted connection. The meaning of the requests and responses stays the same.' },
    { q: 'The web server asks the database for data. What is the database connection?', a: ['A separate connection, with its own address and port', 'The same connection that the browser uses', 'A DNS lookup that returns the data of the customer', 'A handshake that never sends any data'], why: 'The browser never talks to the database. The server opens its own connection to it. When both run in containers, this is traffic from container to container.' }
  ]
});

lesson({
  id: 'nat-firewall', part: 0, title: 'NAT and firewalls', sum: 'How private machines reach the internet, and how doors are opened.',
  h: 'NAT, firewalls and open doors',
  lead: 'Your laptop has a private address that does not work on the internet. Still, you can open any website. The trick is called NAT, and Docker uses the same one.',
  scene: {
    alt: 'A laptop with a private address reaches a website through a router. The router replaces the address and remembers it in a table. Unknown visitors are stopped until a rule opens a port.',
    wide: 'home router site | home table stranger / 1.3fr 1.3fr 1fr', tall: 'site stranger | router router | home home | table table',
    nodes: [
      zone('home', 'Your home', 'private', 'laptop | pi', 'laptop pi', [dev('laptop', 'laptop', 'Laptop', '192.168.1.10'), dev('pi', 'server', 'Home server', '192.168.1.20:80')]),
      dev('router', 'router', 'Router', 'public: 203.0.113.7'),
      list('table', 'Table in the router', [['empty', '']], { n: 2 }),
      dev('site', 'globe', 'Website', '198.51.100.20'),
      dev('stranger', 'stranger', 'Unknown visitor')
    ],
    wires: ['laptop-router', 'router-site', 'pi-router', 'router-stranger'],
    init: { stranger: { hide: true } },
    steps: [
      { t: 'Private addresses stop here', d: 'Millions of homes use the address <code>192.168.1.10</code>. So the internet cannot send a reply to it. But your router also has one <b>public</b> address: <code>203.0.113.7</code>. Nobody else in the world has it.',
        play: [put({ laptop: { on: true } }, 900), put({ router: { on: true } }, 700)] },
      { t: 'The router swaps the address', d: 'When your packet leaves, the router replaces the private address with its own public one. This swap is called <b>NAT</b>, network address translation.',
        play: [go('laptop router', 'from 192.168.1.10'), go('router site', 'from 203.0.113.7')] },
      { t: 'It writes down who asked', d: 'The router serves many devices, so it keeps a table. It gives this connection its own port number, here 50001, and remembers who is behind it.',
        play: [put({ table: { rows: [['port 50001', '192.168.1.10']], mark: [0], on: true } })] },
      { t: 'The reply finds the way back', d: 'The website replies to the public address and port 50001. The router looks in its table, swaps the address back, and gives the packet to your laptop.',
        set: { table: { mark: [0] } }, play: [back('site router', 'to 203.0.113.7:50001'), back('router laptop', 'to 192.168.1.10')] },
      { t: 'Unknown visitors are stopped', d: 'Someone else sends a packet to your public address. There is no line for it in the table, so the router throws it away. A <b>firewall</b> works the same way: only traffic that a rule allows gets through.',
        set: { stranger: { hide: false }, table: { mark: [] } }, play: [drop('stranger router', 'let me in'), say('router', 'No rule for you')] },
      { t: 'Port forwarding opens one door', d: 'You can add a rule yourself: everything that arrives on port 8080 goes to the home server, port 80. This is <b>port forwarding</b>. Now people outside can reach that one program, and nothing else.',
        set: { stranger: { label: 'Visitor' } }, play: [put({ table: { rows: [['port 50001', '192.168.1.10'], ['port 8080', '192.168.1.20:80']], mark: [1] } }, 900), go('stranger router', '203.0.113.7:8080'), go('router pi', '192.168.1.20:80'), back('pi router stranger', 'hello, visitor')] },
      { t: 'Docker does exactly this', d: 'Later you will type <code>docker run -p 8080:80</code>. Then your own computer plays the part of this router, and the container plays the part of the home server. Same table, same rule.',
        set: { router: { label: 'Your computer', sub: 'port 8080' }, pi: { label: 'Container', sub: '172.17.0.2:80' }, home: { label: 'Docker network' }, laptop: { hide: true }, table: { label: 'Rule from -p 8080:80', rows: [['port 8080', '172.17.0.2:80']], mark: [0] }, site: { hide: true } }, play: [go('stranger router', ':8080'), go('router pi', '172.17.0.2:80')] }
    ]
  },
  remember: ['NAT swaps the private address for the public one on the way out, and back again on the way in.', 'Traffic from inside to outside works without any setup.', 'Traffic from outside to inside needs a rule: port forwarding.', 'A firewall blocks everything that no rule allows.'],
  words: [['Public address', 'An address that works on the whole internet.'], ['NAT', 'Swapping the address on a packet at the border between two networks.'], ['Firewall', 'A guard that lets traffic through only when a rule allows it.'], ['Port forwarding', 'A rule that sends everything on one port to one machine inside.']],
  quiz: [
    { q: 'Why does the router replace your private address?', a: ['The internet cannot send a reply to a private address', 'Private addresses are too long for the internet', 'A website is faster when it sees another address', 'The router wants to hide the website from you'], why: 'Millions of networks reuse the same private addresses. A reply needs an address that exists only once, so the router puts its public address on the packet.' },
    { q: 'How does the router know that a reply is for your laptop and not for your phone?', a: ['It wrote the connection down in its table', 'The website knows your laptop', 'It sends the reply to every device', 'It guesses'], why: 'Every connection gets its own line in the NAT table. The port number in the reply points to the right line.' },
    { q: 'You run a small website on a computer at home. Friends outside cannot open it. What is missing?', a: ['A port forwarding rule in the router', 'A second copy of the website', 'A laptop that is faster than the router', 'A private address for the computer'], why: 'Traffic that starts outside has no line in the table. Port forwarding adds a permanent line for it.' },
    { q: 'What is <code>docker run -p 8080:80</code> most like?', a: ['Port forwarding in a router', 'A DNS lookup', 'A TCP handshake', 'A new IP address for your laptop'], why: 'Your computer forwards everything that arrives on its port 8080 to port 80 of the container. It is the same idea with a different router.' }
  ]
});

lesson({
  id: 'load-balancer', part: 0, title: 'Load balancers', sum: 'One address in front of many servers.',
  h: 'Load balancers: one address, many servers',
  lead: 'One server can break, and one server can be too slow. The answer to both is more servers. But then who decides where each visitor goes?',
  scene: {
    alt: 'Customers send requests to a load balancer. It shares them between three servers, and stops using a server that fails its health check.',
    wide: 'users lb s1 | users lb s2 | users lb s3 / 1fr 1fr 1fr', tall: 'users users users | lb lb lb | s1 s2 s3',
    nodes: [
      dev('users', 'people', 'Customers'),
      dev('lb', 'shield', 'Load balancer', 'shop.example.com'),
      dev('s1', 'server', 'Server 1', '10.0.0.11'), dev('s2', 'server', 'Server 2', '10.0.0.12'), dev('s3', 'server', 'Server 3', '10.0.0.13')
    ],
    wires: ['users-lb', 'lb-s1', 'lb-s2', 'lb-s3', 'users-s2'],
    init: { lb: { hide: true }, s1: { hide: true }, s3: { hide: true }, s2: { label: 'Only server' } },
    steps: [
      { t: 'One server gets too busy', d: 'All customers use the same server. On a normal day this is fine. On a busy day the server cannot answer everyone, and some people see an error.',
        play: [all(go('users s2', ''), seq(wait(250), go('users s2', '')), seq(wait(500), go('users s2', '')), seq(wait(750), go('users s2', ''))), put({ s2: bad('too busy') }), drop('users s2', 'GET /'), say('users', '503 Service Unavailable')] },
      { t: 'Add more servers', d: 'Two more servers run a copy of the same website. But now there are three addresses. Which one should a customer type?',
        set: { s1: { hide: false }, s3: { hide: false }, s2: { label: 'Server 2', st: null }, 'users-s2': { hide: true } }, play: [say('users', 'Which one do I use?')] },
      { t: 'Put a load balancer in front', d: 'A <b>load balancer</b> has one address that never changes. Customers know only this address. The load balancer passes each request on to one of the servers.',
        set: { lb: { hide: false, on: true } }, play: [go('users lb s1', 'GET /'), back('s1 lb users', '200 OK')] },
      { t: 'It shares the work', d: 'The simplest way to share is called <b>round robin</b>: server 1, server 2, server 3, and then server 1 again.',
        play: [go('users lb s1', 'first'), go('users lb s2', 'second'), go('users lb s3', 'third'), go('users lb s1', 'fourth')] },
      { t: 'Health checks find broken servers', d: 'Every few seconds the load balancer asks each server: "Are you OK?" This is a <b>health check</b>. Server 2 does not answer, so it gets no more customers.',
        play: [all(go('lb s1', 'OK?'), go('lb s2', 'OK?'), go('lb s3', 'OK?')), all(back('s1 lb', 'yes'), back('s3 lb', 'yes'), put({ s2: bad('no answer') })), put({ 'lb-s2': { cut: true } })] },
      { t: 'The customers notice nothing', d: 'All requests now go to servers 1 and 3. When server 2 answers again, it comes back into the group.',
        play: [go('users lb s1', 'GET /'), go('users lb s3', 'GET /'), put({ s2: ok('healthy again'), 'lb-s2': { cut: false } }), go('users lb s2', 'GET /')] },
      { t: 'You will see this again', d: 'Kubernetes has a load balancer built in. It is called a <b>Service</b>: one fixed address in front of many copies of your app, with checks that take broken copies out.',
        set: { s2: clear, lb: { label: 'Service', sub: 'web', on: true }, s1: { label: 'Copy 1', sub: '' }, s2: { label: 'Copy 2', sub: '', st: null }, s3: { label: 'Copy 3', sub: '' } }, play: [go('users lb s1', ''), go('users lb s2', ''), go('users lb s3', '')] }
    ]
  },
  lab: 'balancer',
  remember: ['A load balancer gives many servers one fixed address.', 'It shares the requests, so no server gets too busy.', 'Health checks take a broken server out, and bring it back when it works again.', 'You can add, remove or replace servers, and the customers do not notice.'],
  words: [['Load balancer', 'A program or device that passes each request to one of many servers.'], ['Round robin', 'Taking turns: first, second, third, and then the first again.'], ['Health check', 'A small question, asked again and again, to see if a server still works.'], ['Replica', 'One of several equal copies of the same program.']],
  quiz: [
    { q: 'What is the main job of a load balancer?', a: ['To pass each request to one of several servers', 'To turn the name of a website into an address', 'To store the pictures and pages of the website', 'To encrypt the hard disk of every server'], why: 'It stands in front of the servers and decides, for each request, which server gets it.' },
    { q: 'Server 2 is broken. A customer sends a request at the moment when the load balancer already knows this. What happens?', a: ['The request goes to a healthy server', 'The request waits until server 2 is repaired', 'The customer must type another address', 'The load balancer stops completely'], why: 'After a failed health check, the load balancer leaves server 2 out. The other servers do the work.' },
    { q: 'Which problems can a load balancer help with?', many: ['One server has too much work', 'One of the servers breaks', 'You want to replace servers one after another'], not: ['The program has a bug on every server'], why: 'It can move work away from a busy or broken server. But if every copy has the same bug, there is no good server left to choose.' },
    { q: 'Why should customers know only the address of the load balancer?', a: ['Servers can come and go, and the address stays the same', 'The servers behind it do not have an address', 'Its address is shorter and easier to remember', 'A browser can remember only one address at a time'], why: 'This is the big idea behind Kubernetes Services too: a fixed address in front, and changing copies behind it.' }
  ]
});
}
