window.PacketData = {
  palette: {
    navy: '#26547c',
    coral: '#ef476f',
    gold: '#ffd166',
    mint: '#06d6a0',
    snow: '#fcfcfc',
    ink: '#17344d',
    road: '#d8e2eb'
  },

  terms: {
    header: {
      title: 'Header',
      body: 'Control details attached to the front of data, like the address and stamp on an envelope.'
    },
    mtu: {
      title: 'MTU (Maximum Transmission Unit)',
      body: 'The largest packet a network link carries at once, typically 1,500 bytes on Ethernet.'
    },
    mss: {
      title: 'MSS (Maximum Segment Size)',
      body: 'The file data inside one packet after subtracting IP and TCP headers (usually 1,460 bytes).'
    },
    tcp: {
      title: 'TCP (Transmission Control Protocol)',
      body: 'Reliable delivery: numbers every piece, detects missing chunks, and puts them in order.'
    },
    udp: {
      title: 'UDP (User Datagram Protocol)',
      body: 'Fast delivery with no greeting and no resends, used for live video calls and games.'
    },
    ttl: {
      title: 'TTL (Time To Live)',
      body: 'A hop counter reduced by 1 at every router. At 0, the packet is dropped so it cannot loop forever.'
    },
    wdm: {
      title: 'WDM (Wavelength-Division Multiplexing)',
      body: 'Sending multiple colors of infrared light through one glass fibre at the same time.'
    }
  },

  layers: {
    application: {
      tag: 'Layer 1 · Application',
      title: 'Application Layer',
      job: 'Your app creates the photo bytes and passes them down.',
      analogy: 'Writing the letter and placing the photograph inside.'
    },
    transport: {
      tag: 'Layer 2 · Transport (TCP)',
      title: 'Transport Layer',
      job: 'Splits the file into ~1,460-byte pieces, numbers each piece, and tracks missing chunks.',
      analogy: 'Numbering the pages (“Page 37 of 2,055”) and naming the recipient’s apartment.'
    },
    network: {
      tag: 'Layer 3 · Network (IP)',
      title: 'Network Layer',
      job: 'Adds global source and destination IP addresses so routers know where to send the packet.',
      analogy: 'Writing the street address on the outer envelope.'
    },
    link: {
      tag: 'Layer 4 · Link (Ethernet / Wi-Fi)',
      title: 'Link Layer',
      job: 'Delivers the packet to the next device on your local network, such as your router.',
      analogy: 'Handing the envelope to the local courier with a depot sticker.'
    },
    physical: {
      tag: 'Layer 5 · Physical',
      title: 'Physical Layer',
      job: 'Turns ones and zeros into laser pulses, electrical signals, or radio waves.',
      analogy: 'The delivery truck, plane, or cable carrying the mail.'
    }
  },

  packetParts: {
    'eth-hdr': {
      title: 'Ethernet Header (14 bytes) — Local Courier Label',
      fields: [
        { name: 'Destination MAC', desc: 'Hardware address of the very next device, usually your router.', analogy: 'Next local depot sticker.' },
        { name: 'Source MAC', desc: 'Your laptop network card address.', analogy: 'Sender at the local counter.' },
        { name: 'EtherType', desc: 'Identifies the format inside (IPv4 or IPv6).', analogy: 'Address format note.' }
      ]
    },
    'ip-hdr': {
      title: 'IP Header (20 bytes) — Global Address Label',
      fields: [
        { name: 'Source & Destination IP', desc: 'Global return and delivery addresses across the internet.', analogy: 'Final street address that stays fixed.' },
        { name: 'TTL (Time To Live)', desc: 'Hop countdown reduced by 1 at each router; dropped at 0.', analogy: 'Expiration timer for lost mail.' },
        { name: 'Protocol (6 = TCP)', desc: 'States whether TCP or UDP is inside.', analogy: 'Registered mail vs postcard stamp.' }
      ]
    },
    'tcp-hdr': {
      title: 'TCP Header (20 bytes) — Order & Delivery Label',
      fields: [
        { name: 'Source & Dest Port', desc: 'Identifies which app sent and receives the data (such as port 443 for web).', analogy: 'Department and apartment number.' },
        { name: 'Sequence & ACK Numbers', desc: 'Marks the byte position in the file and confirms received pieces.', analogy: 'Page number and signed receipt.' },
        { name: 'Flags & Window Size', desc: 'Control signals (SYN, ACK, FIN) and receiver speed limit.', analogy: 'Stamps plus how much room is left on the desk.' }
      ]
    },
    payload: {
      title: 'Data Payload (up to 1,460 bytes) — Slice of Biscuit',
      fields: [
        { name: 'Raw JPEG Bytes', desc: 'Up to 1,460 bytes of Biscuit’s photo. Routers never inspect this section.', analogy: 'One piece of the photograph inside.' }
      ]
    },
    'eth-trl': {
      title: 'Ethernet FCS Trailer (4 bytes) — Error Check',
      fields: [
        { name: 'Frame Check Sequence (CRC-32)', desc: 'Math fingerprint at the end. If interference flips a bit, the frame is dropped.', analogy: 'Barcode check at the receiving dock.' }
      ]
    }
  },

  handshakeScripts: {
    tcp: [
      { side: 'left', flag: 'SYN', text: '“I want to send a file. My starting number is 1000.”' },
      { side: 'right', flag: 'SYN-ACK', text: '“Received. Mine is 5000; send 1001 next.”' },
      { side: 'left', flag: 'ACK', text: '“Confirmed. Send 5001 next. Starting transfer.”' },
      { side: 'left', flag: 'DATA', text: 'Sending Packet #1…' }
    ],
    udp: [
      { side: 'left', flag: 'UDP', text: 'No greeting. Sending live packet #1 right away.' },
      { side: 'left', flag: 'UDP', text: 'Sending packet #2. Lost packets are not resent.' },
      { side: 'right', flag: 'NOTE', text: 'Lower delay for live calls and games.' }
    ]
  },

  routerHops: [
    { icon: '💻', name: 'Your Laptop', mac: 'AA:11 → BB:44' },
    { icon: '📶', name: 'Home Router', mac: 'BB:44 → CC:77' },
    { icon: '🏢', name: 'Local ISP', mac: 'CC:77 → DD:99' },
    { icon: '🌊', name: 'Coastal Cable', mac: 'DD:99 → EE:12' },
    { icon: '🗼', name: 'Overseas Core', mac: 'EE:12 → FF:34' },
    { icon: '🖥️', name: 'Friend’s Laptop', mac: 'Delivered' }
  ],

  quiz: [
    {
      q: '1. What is the usual data payload (MSS) per packet on Ethernet?',
      options: ['100 bytes', 'About 1,460 bytes', '10,000 bytes'],
      answer: 1,
      explain: '1,500-byte MTU minus 20 B IP and 20 B TCP equals 1,460 bytes of data.'
    },
    {
      q: '2. Which address changes at every router hop?',
      options: ['IP address', 'MAC address', 'Port number'],
      answer: 1,
      explain: 'The IP address stays fixed; the local MAC address changes at every hop.'
    },
    {
      q: '3. What happens to a packet whose TTL reaches 0?',
      options: ['It speeds up', 'It is discarded', 'It turns into UDP'],
      answer: 1,
      explain: 'Routers drop it so lost packets do not loop forever.'
    },
    {
      q: '4. Why does light stay inside a glass fibre-optic cable?',
      options: ['Total internal reflection', 'Magnets', 'Gravity'],
      answer: 0,
      explain: 'Light hitting the core-cladding boundary at a shallow angle bounces back inside.'
    },
    {
      q: '5. How does the receiver know the right order to rebuild Biscuit?',
      options: ['Packet colors', 'TCP sequence numbers', 'Cable length'],
      answer: 1,
      explain: 'TCP sequence numbers mark the exact position of each piece.'
    }
  ]
};
