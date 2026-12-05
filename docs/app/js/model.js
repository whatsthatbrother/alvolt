// Electrical model of the simulator room: components, terminals, wires and the installation check.
// Ported 1:1 from the desktop app (sim_model.rs, sim_missions.rs).

export const KIND = {
  Panel: { size: [130, 96], terms: ['L', 'N', 'PE'], name: 'Tabela me siguresë automatike', catalog: 'mcb' },
  JBox: { size: [150, 54], terms: ['1', '2', '3', '4', '5'], name: 'Kutia shpërndarëse me lidhëse WAGO', catalog: 'jbox' },
  Switch: { size: [62, 62], terms: ['L', '1'], name: 'Çelës i thjeshtë', catalog: 'wallswitch' },
  Lamp: { size: [70, 62], terms: ['L', 'N', 'PE'], name: 'Ndriçues metalik (Klasa I) me llambë LED E27', catalog: 'ledbulb' },
  Socket: { size: [70, 62], terms: ['L', 'N', 'PE'], name: 'Prizë Schuko', catalog: 'schuko' },
};

export const COLOR_NAME = { L: 'kafe (L – faza)', N: 'blu (N – neutrali)', PE: 'verdhë-jeshile (PE – toka)' };

export function termPos(c, t) {
  const k = KIND[c.kind];
  const n = k.terms.length;
  const gap = c.kind === 'JBox' ? 28 : 26;
  const x0 = c.x - (gap * (n - 1)) / 2;
  return [x0 + gap * t, c.y + k.size[1] / 2 + 14];
}

// ---------------------------------------------------------------- nets (union-find)

class Nets {
  constructor(comps, wires, closed) {
    this.base = [];
    let n = 0;
    for (const c of comps) {
      this.base.push(n);
      n += KIND[c.kind].terms.length;
    }
    this.p = Array.from({ length: Math.max(n, 1) }, (_, i) => i);
    for (const w of wires) this.union(this.base[w.a.c] + w.a.t, this.base[w.b.c] + w.b.t);
    comps.forEach((c, i) => {
      if (c.kind === 'Switch' && closed(i)) this.union(this.base[i], this.base[i] + 1);
    });
    const p = Math.max(0, comps.findIndex((c) => c.kind === 'Panel'));
    this.src = [this.base[p], this.base[p] + 1, this.base[p] + 2];
  }
  find(x) {
    let r = x;
    while (this.p[r] !== r) r = this.p[r];
    while (this.p[x] !== r) { const nx = this.p[x]; this.p[x] = r; x = nx; }
    return r;
  }
  union(a, b) {
    const ra = this.find(a), rb = this.find(b);
    if (ra !== rb) this.p[ra] = rb;
  }
  node(t) { return this.base[t.c] + t.t; }
  term(c, t) { return this.find(this.base[c] + t); }
  srcNet(k) { return this.find(this.src[k]); }
}

export function nets(comps, wires, closed) {
  return new Nets(comps, wires, closed);
}
export function liveNets(comps, wires) {
  return new Nets(comps, wires, (i) => comps[i].closed);
}

export function lampLit(n, c) {
  const l = n.term(c, 0), nn = n.term(c, 1), sl = n.srcNet(0), sn = n.srcNet(1);
  return l !== nn && ((l === sl && nn === sn) || (l === sn && nn === sl));
}
export function hasPe(n, c) {
  return n.term(c, 2) === n.srcNet(2);
}
export function isShort(n) {
  const l = n.srcNet(0), nn = n.srcNet(1), pe = n.srcNet(2);
  return l === nn || l === pe;
}

// ---------------------------------------------------------------- the check

export function check(comps, wires, goals) {
  const items = [];
  let errors = 0, warnKinds = 0;
  const lbl = (i) => comps[i].label;
  const err = (text) => { errors++; items.push({ sev: 'err', text }); };
  const warn = (text) => { warnKinds++; items.push({ sev: 'warn', text }); };
  const ok = (text) => items.push({ sev: 'ok', text });

  const allClosed = nets(comps, wires, () => true);
  const allOpen = nets(comps, wires, () => false);
  if (isShort(allClosed) || isShort(allOpen)) err('Qark i shkurtër: faza (L) është e lidhur drejtpërdrejt me neutralin ose me tokën. Siguresa do të hidhej menjëherë.');
  if (allClosed.srcNet(1) === allClosed.srcNet(2)) err('Neutrali (N) dhe toka (PE) janë bashkuar pas tabelës. Në sistemin TN-S ato ndahen në hyrje të shtëpisë dhe nuk bashkohen më: rryma e kthimit do të kalonte edhe nëpër tokë dhe trupat metalikë, dhe një FID (nëse ka) do të hidhej.');

  for (const g of goals) {
    if (g.type === 'LampOn') {
      const n = nets(comps, wires, () => true);
      const l = g.lamp;
      if (lampLit(n, l)) {
        ok(`${lbl(l)} ndizet.`);
        if (n.term(l, 1) === n.srcNet(0)) warn(`${lbl(l)}: faza dhe neutrali janë ndërruar te llamba. Faza duhet te terminali L (kontakti në qendër të bishtit).`);
      } else err(`${lbl(l)} nuk ndizet: i duhet faza (L) te terminali L dhe neutrali (N) te terminali N.`);
    } else if (g.type === 'LampSwitched') {
      const { lamp: l, sw: s } = g;
      const on = nets(comps, wires, (i) => i === s || comps[i].kind !== 'Switch');
      const off = nets(comps, wires, (i) => i !== s && comps[i].kind === 'Switch');
      const litOn = lampLit(on, l), litOff = lampLit(off, l);
      if (litOn && !litOff) {
        const sl = off.srcNet(0);
        const liveWhenOff = off.term(l, 0) === sl || off.term(l, 1) === sl;
        if (liveWhenOff) err(`${lbl(l)}: çelësi ndërpret NEUTRALIN. Kur drita fiket, llamba ka ende fazë – rrezik për këdo që e ndërron. Çelësi duhet të ndërpresë fazën.`);
        else ok(`${lbl(l)} ndizet dhe fiket me ${lbl(s)}, dhe çelësi ndërpret fazën.`);
        if (on.term(l, 1) === on.srcNet(0)) warn(`${lbl(l)}: faza dhe neutrali janë ndërruar te llamba.`);
      } else if (litOn && litOff) err(`${lbl(l)} ndizet, por nuk kalon nga ${lbl(s)} – çelësi nuk e kontrollon.`);
      else err(`${lbl(l)} nuk ndizet as kur ${lbl(s)} është i ndezur.`);
    } else if (g.type === 'SocketOk') {
      const n = nets(comps, wires, () => true);
      if (lampLit(n, g.socket)) ok(`${lbl(g.socket)} ka 230 V.`);
      else err(`${lbl(g.socket)} nuk ka rrymë: i duhen L dhe N.`);
    }
  }

  const n = nets(comps, wires, () => true);
  comps.forEach((c, i) => {
    if (c.kind === 'Lamp' || c.kind === 'Socket') {
      if (hasPe(n, i)) ok(`${lbl(i)} ka tokë (PE).`);  // lamps are metal Class I luminaires, sockets have earth contacts
      else err(`${lbl(i)} nuk ka tokë (PE). Nëse prishet izolimi, trupi metalik merr 230 V.`);
    }
  });

  let badColor = 0, dangling = 0;
  const sl = n.srcNet(0), sn = n.srcNet(1), spe = n.srcNet(2);
  for (const w of wires) {
    const net = n.find(n.node(w.a));
    const expected = net === sl ? 'L' : net === sn ? 'N' : net === spe ? 'PE' : null;
    if (expected === null) dangling++;
    else if (expected !== w.color) badColor++;
  }
  if (badColor > 0) warn(`${badColor} përçues kanë ngjyrë të gabuar. Rregulli: faza kafe, neutrali blu, toka verdhë-jeshile. Ngjyrat e gabuara mashtrojnë elektricistin e ardhshëm.`);
  else if (wires.length) ok('Ngjyrat e përçuesve janë të sakta.');
  if (dangling > 0) warn(`${dangling} përçues nuk lidhen me tabelën (tela të tepërt ose të harruar).`);

  const passed = errors === 0;
  const stars = passed ? 3 - Math.min(warnKinds, 2) : 0;
  const order = { err: 0, warn: 1, ok: 2 };
  items.sort((a, b) => order[a.sev] - order[b.sev]);
  return { items, passed, stars };
}

// ---------------------------------------------------------------- missions

export const ROADMAP = [
  ['Lidhja e parë', 'Tërhiq L, N dhe PE, ngre siguresën dhe testo'],
  ['Vendosja e elementeve', 'Priza, çelësa dhe drita: ku dhe në çfarë lartësie'],
  ['Kabllot', 'Lloji, seksioni, gjatësia dhe kostoja'],
  ['Tabela elektrike', 'Siguresat B10/B16, qarqet dhe etiketimi'],
  ['FID dhe mbrojtja', 'FID 30 mA, RCBO, SPD dhe defektet'],
  ['Çelësat e avancuar', 'Alternativ, kryqëzues, serik, rele'],
  ['Pajisjet dhe ngarkesa', 'Bojleri, lavatriçja, klima, mbingarkesa'],
  ['Shtëpia e plotë', 'Shumë dhoma, kuzhina dhe banjo'],
  ['Trefazorja', '400 V, furra dhe balancimi i fazave'],
  ['Defektet dhe provimi', 'Gjej defektet me multimetër – provimi final'],
];

const c = (kind, x, y, label) => ({ kind, x, y, label, closed: false });
const w = (a, b, color) => ({ a: { c: a[0], t: a[1] }, b: { c: b[0], t: b[1] }, color });

export const MISSIONS = [
  {
    title: '1. Llamba e parë',
    brief: 'Lidhe llambën direkt me tabelën, pa çelës. Kështu kupton bazën: faza shkon te llamba, neutrali kthehet, toka mbron.',
    steps: [
      'Zgjidh përçuesin KAFE (L) dhe lidh L të tabelës me L të llambës.',
      'Zgjidh BLU (N) dhe lidh N të tabelës me N të llambës.',
      'Zgjidh VERDHË-JESHILE (PE) dhe lidh PE me PE.',
      'Kliko "Ngre siguresën" – llamba duhet të ndizet.',
      'Kliko "Kontrollo instalimin".',
    ],
    tip: 'Kliko një terminal (rrethi i vogël), pastaj terminalin tjetër – përçuesi vizatohet vetë.',
    breaker: 'B10',
    comps: [c('Panel', 150, 300, 'Tabela'), c('Lamp', 600, 300, 'Llamba')],
    wires: [],
    goals: [{ type: 'LampOn', lamp: 1 }],
  },
  {
    title: '2. Shto çelësin',
    brief: 'Tani drita duhet të ndizet dhe të fiket me çelës. Përdor kutinë shpërndarëse (WAGO) afër tavanit, si në një instalim të vërtetë.',
    steps: [
      'Tabela → kutia: L në një WAGO, N në një tjetër, PE në një të tretë.',
      'Nga WAGO e fazës → terminali L i çelësit.',
      'Nga terminali 1 i çelësit → një WAGO e lirë (faza e kthyer) → L e llambës.',
      'N dhe PE nga kutia direkt te llamba.',
      'Ngre siguresën, kliko çelësin për ta ndezur/fikur, pastaj kontrollo.',
    ],
    tip: 'Rregulli i artë: çelësi ndërpret FAZËN. Neutrali nuk kalon kurrë nga çelësi.',
    breaker: 'B10',
    comps: [c('Panel', 140, 200, 'Tabela'), c('JBox', 520, 110, 'Kutia'), c('Switch', 200, 500, 'Çelësi'), c('Lamp', 560, 340, 'Llamba')],
    wires: [],
    goals: [{ type: 'LampSwitched', lamp: 3, sw: 2 }],
  },
  {
    title: '3. Prizat',
    brief: 'Lidh dy priza nga kutia shpërndarëse. Prizat nuk kanë çelës: kanë rrymë gjithmonë, dhe patjetër tokë.',
    steps: [
      'Tabela → kutia: L, N dhe PE në tri WAGO të ndryshme.',
      'Nga secila WAGO tërhiq përçuesin e vet te secila prizë (L→L, N→N, PE→PE).',
      'Ngre siguresën: dritat e testimit në priza duhet të jenë jeshile.',
      'Kontrollo instalimin.',
    ],
    tip: 'Prizat lidhen në paralel: secila merr 230 V të plota.',
    breaker: 'B16',
    comps: [c('Panel', 140, 200, 'Tabela'), c('JBox', 520, 110, 'Kutia'), c('Socket', 320, 500, 'Priza 1'), c('Socket', 760, 500, 'Priza 2')],
    wires: [],
    goals: [{ type: 'SocketOk', socket: 2 }, { type: 'SocketOk', socket: 3 }],
  },
  {
    title: '4. Dhoma e plotë',
    brief: 'Një dhomë e vërtetë: një çelës që ndez dy llamba, dhe tri priza. Gjithçka nga një kuti shpërndarëse.',
    steps: [
      'Tabela → kutia (L, N, PE).',
      'Faza → çelësi; nga çelësi faza e kthyer → WAGO → të dyja llambat.',
      'N dhe PE nga kutia te të dyja llambat.',
      'L, N dhe PE nga kutia te të tri prizat.',
      'Testo me siguresë lart, ndiz/fik çelësin, pastaj kontrollo.',
    ],
    tip: 'Në një shtëpi të vërtetë dritat dhe prizat janë në qarqe të ndara (B10 dhe B16). Këtë e bëjmë në fazën 4 – Tabela elektrike.',
    breaker: 'B16',
    comps: [
      c('Panel', 130, 170, 'Tabela'), c('JBox', 500, 95, 'Kutia'), c('Switch', 190, 500, 'Çelësi'),
      c('Lamp', 380, 300, 'Llamba 1'), c('Lamp', 700, 300, 'Llamba 2'),
      c('Socket', 430, 520, 'Priza 1'), c('Socket', 640, 520, 'Priza 2'), c('Socket', 860, 400, 'Priza 3'),
    ],
    wires: [],
    goals: [
      { type: 'LampSwitched', lamp: 3, sw: 2 }, { type: 'LampSwitched', lamp: 4, sw: 2 },
      { type: 'SocketOk', socket: 5 }, { type: 'SocketOk', socket: 6 }, { type: 'SocketOk', socket: 7 },
    ],
  },
  {
    title: '5. Gjej gabimet',
    brief: 'Dikush e ka instaluar këtë dhomë keq. Ka tre gabime të rrezikshme. Gjeji, fshiji përçuesit e gabuar dhe lidhi saktë.',
    steps: [
      'Fillimisht kliko "Kontrollo instalimin" për të parë çfarë nuk shkon.',
      'Ule siguresën para se të prekësh diçka!',
      'Me mjetin "Fshi" kliko mbi përçuesit e gabuar.',
      'Lidhi saktë dhe kontrollo sërish.',
    ],
    tip: 'Elektricisti i mirë nuk u beson ngjyrave – e kontrollon çdo lidhje.',
    breaker: 'B16',
    comps: [c('Panel', 140, 200, 'Tabela'), c('JBox', 520, 110, 'Kutia'), c('Switch', 200, 500, 'Çelësi'), c('Lamp', 520, 330, 'Llamba'), c('Socket', 800, 500, 'Priza')],
    wires: [
      w([0, 0], [1, 0], 'L'), w([0, 1], [1, 1], 'N'), w([0, 2], [1, 2], 'PE'),
      // fault 1: switch in the neutral
      w([1, 0], [3, 0], 'L'), w([3, 1], [2, 1], 'N'), w([2, 0], [1, 1], 'N'), w([1, 2], [3, 2], 'PE'),
      // faults 2 and 3: socket without earth, neutral in the wrong colour
      w([1, 0], [4, 0], 'L'), w([1, 1], [4, 1], 'L'),
    ],
    goals: [{ type: 'LampSwitched', lamp: 3, sw: 2 }, { type: 'SocketOk', socket: 4 }],
  },
];
