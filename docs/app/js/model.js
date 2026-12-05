// Electrical model of the simulator: devices, terminals, wires, the installation check and the
// instrument readings (multimeter, voltage tester). Missions 1–5 follow the desktop app
// (sim_model.rs, sim_missions.rs); missions 6–8, the board devices, faults and instruments are web-first.

// top: terminal indices drawn above the device (all others below)
// contacts: how the device's state joins its terminals
export const KIND = {
  Panel: { size: [130, 96], terms: ['L', 'N', 'PE'], name: 'Tabela me siguresë automatike', catalog: 'mcb', ref: 'Q' },
  Supply: { size: [190, 58], terms: ['L', 'N', 'PE'], gap: 34, name: 'Hyrja nga njehsori (TN-S)', catalog: 'mainswitch', ref: 'X' },
  Main: { size: [74, 96], terms: ['L', 'N', 'L', 'N'], top: [0, 1], gap: 30, name: 'Çelësi kryesor 2-polar 40 A', catalog: 'mainswitch', ref: 'Q' },
  RCD: { size: [74, 96], terms: ['L', 'N', 'L', 'N'], top: [0, 1], gap: 30, name: 'FID 40 A / 30 mA, tipi A', catalog: 'rcd', ref: 'Q' },
  MCB: { size: [42, 96], terms: ['1', '2'], top: [0], name: 'Siguresë automatike (MCB)', catalog: 'mcb', ref: 'Q' },
  BarN: { size: [176, 28], terms: ['N', 'N', 'N', 'N', 'N'], gap: 32, name: 'Shina e neutralit (N)', catalog: null, ref: 'X' },
  BarPE: { size: [176, 28], terms: ['PE', 'PE', 'PE', 'PE', 'PE'], gap: 32, name: 'Shina e tokës (PE)', catalog: null, ref: 'X' },
  JBox: { size: [150, 54], terms: ['1', '2', '3', '4', '5'], gap: 28, name: 'Kutia shpërndarëse me lidhëse WAGO', catalog: 'jbox', ref: 'X' },
  Switch: { size: [62, 62], terms: ['L', '1'], name: 'Çelës i thjeshtë', catalog: 'wallswitch', ref: 'S' },
  Switch2: { size: [62, 62], terms: ['L', '1', '2'], name: 'Çelës alternativ (korridori)', catalog: 'wallswitch', ref: 'S' },
  Lamp: { size: [70, 62], terms: ['L', 'N', 'PE'], name: 'Ndriçues metalik (Klasa I) me llambë LED E27', catalog: 'ledbulb', ref: 'E' },
  Socket: { size: [70, 62], terms: ['L', 'N', 'PE'], name: 'Prizë Schuko', catalog: 'schuko', ref: 'X' },
};

export const COLOR_NAME = { L: 'kafe (L – faza)', N: 'blu (N – neutrali)', PE: 'verdhë-jeshile (PE – toka)' };

export const isTop = (c, t) => !!(KIND[c.kind].top && KIND[c.kind].top.includes(t));

export function termPos(c, t) {
  const k = KIND[c.kind];
  const top = isTop(c, t);
  const row = k.terms.map((_, i) => i).filter((i) => isTop(c, i) === top);
  const n = row.length, idx = row.indexOf(t);
  const gap = k.gap || 26;
  const x0 = c.x - (gap * (n - 1)) / 2;
  return [x0 + gap * idx, top ? c.y - k.size[1] / 2 - 14 : c.y + k.size[1] / 2 + 14];
}

// IEC 81346-style designations (-Q1, -E1, …) for the schematic view
export function designations(comps) {
  const count = {};
  return comps.map((c) => {
    const r = KIND[c.kind].ref;
    count[r] = (count[r] || 0) + 1;
    return `-${r}${count[r]}`;
  });
}

// ---------------------------------------------------------------- nets (union-find)
// state(i) gives each switching device's position: true = closed (Switch2: position 2),
// 'both' = Switch2 joined to both travellers (used only for the colour check).

class Nets {
  constructor(comps, wires, state, opts = {}) {
    this.base = [];
    let n = 0;
    for (const c of comps) {
      this.base.push(n);
      n += KIND[c.kind].terms.length;
    }
    this.p = Array.from({ length: Math.max(n, 1) }, (_, i) => i);
    for (const w of wires) if (!w.broken) this.union(this.base[w.a.c] + w.a.t, this.base[w.b.c] + w.b.t);
    comps.forEach((c, i) => {
      const b = this.base[i];
      const s = opts.open === i ? false : state(i);
      if (c.kind === 'Switch' || c.kind === 'MCB') { if (s) this.union(b, b + 1); }
      else if (c.kind === 'Switch2') {
        if (s === 'both') { this.union(b, b + 1); this.union(b, b + 2); }
        else this.union(b, s ? b + 2 : b + 1);
      } else if (c.kind === 'Main' || c.kind === 'RCD') {
        if (s) { this.union(b, b + 2); this.union(b + 1, b + 3); }
      } else if (c.kind === 'BarN' || c.kind === 'BarPE') {
        for (let k = 1; k < 5; k++) this.union(b, b + k); // a busbar is one conductor
      }
    });
    const p = Math.max(0, comps.findIndex((c) => c.kind === 'Panel' || c.kind === 'Supply'));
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

export function nets(comps, wires, state, opts) {
  return new Nets(comps, wires, state, opts);
}
export function liveNets(comps, wires) {
  return new Nets(comps, wires, (i) => comps[i].closed);
}
// all protective and switching devices closed (Switch2 in position 2)
const allOn = () => true;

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
export const hasSupply = (comps) => comps.some((c) => c.kind === 'Supply');
const isLoad = (c) => c.kind === 'Lamp' || c.kind === 'Socket';

// ---------------------------------------------------------------- residual current (FID)
// Returns null or the reason the RCD trips with the devices in their present state.
// panelRcd: the room panel has a built-in 30 mA RCD (mission 8).
export function rcdTrip(comps, wires, srcLive, panelRcd) {
  if (!srcLive) return null;
  const n = liveNets(comps, wires);
  // loads that draw current: lit lamps, and sockets with the simulator's test plug in (their L is live and
  // their N terminal returns to the neutral or, wrongly, to earth)
  const lit = comps.map((c, i) => (c.kind === 'Lamp' && lampLit(n, i))
    || (c.kind === 'Socket' && n.term(i, 0) === n.srcNet(0) && n.term(i, 0) !== n.term(i, 1)
      && (n.term(i, 1) === n.srcNet(1) || n.term(i, 1) === n.srcNet(2))));
  const leakLive = comps.some((c, i) => c.fault === 'leak' && n.term(i, 0) === n.srcNet(0));
  const r = comps.findIndex((c) => c.kind === 'RCD');
  if (panelRcd) {
    if (leakLive) return 'leak';
    if (n.srcNet(1) === n.srcNet(2) && lit.some(Boolean)) return 'npe';
    return null;
  }
  if (r < 0 || !comps[r].closed) return null;
  const n0 = nets(comps, wires, (i) => comps[i].closed, { open: r });
  const lout = n0.term(r, 2), nout = n0.term(r, 3);
  let anyVia = false;
  for (let k = 0; k < comps.length; k++) {
    if (!lit[k]) continue;
    const lVia = n0.term(k, 0) === lout, nVia = n0.term(k, 1) === nout;
    if (lVia !== nVia) return comps[k].kind === 'Socket' ? 'socket' : 'imbalance';
    if (nVia) anyVia = true;
  }
  if (anyVia && nout === n0.srcNet(2)) return 'npe';
  for (let k = 0; k < comps.length; k++) if (comps[k].fault === 'leak' && n0.term(k, 0) === lout && n.term(k, 0) === n.srcNet(0)) return 'leak';
  return null;
}

export const RCD_REASON = {
  imbalance: 'FID-i u hodh: rryma që shkon nëpër fazë nuk kthehet e gjitha nëpër neutralin e FID-it. Neutrali i këtij qarku është lidhur para FID-it (ose në një FID tjetër).',
  npe: 'FID-i u hodh: neutrali dhe toka janë bashkuar pas FID-it, kështu një pjesë e rrymës kthehet nëpër PE.',
  leak: 'FID-i u hodh: rrjedhje në tokë – rrymë ikën nga faza në trupin metalik (PE) të një pajisjeje.',
  socket: 'FID-i u hodh sapo priza mori ngarkesën e provës: faza e prizës kalon nëpër FID, por neutrali i saj kthehet para FID-it (ose në tokë). FID-i e sheh këtë si rrymë që ikën. Lidhe N-në e prizës te shina N pas FID-it.',
};

// ---------------------------------------------------------------- instruments
// Potential of every net: 'L' (230 V), 'N', 'E' (earth), or null (not connected). A floating terminal
// that is joined to a defined net only through a lamp takes that potential (the meter is high-impedance).
function potentials(comps, n, srcLive) {
  const pot = new Map();
  if (!srcLive) return pot;
  pot.set(n.srcNet(0), 'L');
  if (!pot.has(n.srcNet(1))) pot.set(n.srcNet(1), 'N');
  if (!pot.has(n.srcNet(2))) pot.set(n.srcNet(2), 'E');
  for (let pass = 0; pass < comps.length + 1; pass++) {
    let changed = false;
    comps.forEach((c, i) => {
      if (c.kind !== 'Lamp') return;
      const a = n.term(i, 0), b = n.term(i, 1);
      if (pot.has(a) && !pot.has(b)) { pot.set(b, pot.get(a)); changed = true; }
      else if (pot.has(b) && !pot.has(a)) { pot.set(a, pot.get(b)); changed = true; }
    });
    if (!changed) break;
  }
  return pot;
}

const POT_NAME = { L: 'fazë', N: 'neutral', E: 'tokë' };
const POT_GEN = { N: 'neutralit', E: 'tokës' };

export function measureVoltage(comps, wires, srcLive, ta, tb) {
  const n = liveNets(comps, wires);
  const pot = potentials(comps, n, srcLive);
  const pa = pot.get(n.term(ta.c, ta.t)) || null, pb = pot.get(n.term(tb.c, tb.t)) || null;
  if (!pa || !pb) return { v: 0, text: '0 V~', note: 'Njëra pikë nuk lidhet me rrjetin (qark i hapur ose përçues i këputur).' };
  if (pa === pb) return { v: 0, text: '0 V~', note: `Të dyja pikat janë në të njëjtin potencial (${POT_NAME[pa]}).` };
  if (pa === 'L' || pb === 'L') return { v: 230, text: '230 V~', note: `Mes fazës dhe ${POT_GEN[pa === 'L' ? pb : pa]} ka tension të plotë.` };
  return { v: 0, text: '≈ 0 V~', note: 'Mes neutralit dhe tokës ka afër 0 V (ato bashkohen te transformatori).' };
}

// potential of one terminal: 'L', 'N', 'E' or null when it is not connected to an energised source
export function potentialAt(comps, wires, srcLive, t) {
  const n = liveNets(comps, wires);
  return potentials(comps, n, srcLive).get(n.term(t.c, t.t)) || null;
}

export function tester(comps, wires, srcLive, t) {
  const n = liveNets(comps, wires);
  return potentials(comps, n, srcLive).get(n.term(t.c, t.t)) === 'L';
}

// continuity / resistance with the supply off: same conductor ≈ 0,2 Ω, through an insulation fault
// ≈ 8 kΩ, otherwise open (OL). An LED lamp's electronic driver reads as open on an ohmmeter.
export function measureResistance(comps, wires, ta, tb) {
  const n = liveNets(comps, wires);
  const a = n.term(ta.c, ta.t), b = n.term(tb.c, tb.t);
  if (a === b) return { r: 0.2, text: '0,2 Ω', beep: true, note: 'Vazhdueshmëri: të dyja pikat janë në të njëjtin përçues.' };
  const edges = [];
  comps.forEach((c, i) => {
    if (c.fault === 'leak') edges.push([n.term(i, 0), n.term(i, 2), 8000]);
  });
  const dist = new Map([[a, 0]]);
  const todo = [a];
  while (todo.length) {
    todo.sort((x, y) => dist.get(x) - dist.get(y));
    const u = todo.shift();
    for (const [p, q, r] of edges) {
      for (const [from, to] of [[p, q], [q, p]]) {
        if (from !== u) continue;
        const d = dist.get(u) + r;
        if (!dist.has(to) || d < dist.get(to)) { dist.set(to, d); todo.push(to); }
      }
    }
  }
  if (!dist.has(b)) return { r: Infinity, text: 'OL', beep: false, note: 'Qark i hapur: nuk ka lidhje mes këtyre pikave.' };
  const r = dist.get(b);
  const kohm = (r / 1000).toFixed(1).replace('.', ',');
  return { r, text: `${kohm} kΩ`, beep: false, note: 'Duhej OL (izolim i plotë). Disa kΩ mes fazës dhe tokës do të thotë izolim i dëmtuar – rrjedhje në tokë!' };
}

// ---------------------------------------------------------------- the check

export function check(comps, wires, goals, opts = {}) {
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
      const n = nets(comps, wires, allOn);
      const l = g.lamp;
      if (lampLit(n, l)) {
        ok(`${lbl(l)} ndizet.`);
        if (n.term(l, 1) === n.srcNet(0)) warn(`${lbl(l)}: faza dhe neutrali janë ndërruar te llamba. Faza duhet te terminali L (kontakti në qendër të bishtit).`);
      } else err(`${lbl(l)} nuk ndizet: i duhet faza (L) te terminali L dhe neutrali (N) te terminali N.`);
    } else if (g.type === 'LampSwitched') {
      const { lamp: l, sw: s } = g;
      // 'on': only this switch closed (other plain switches open); 'off': this switch open, the rest closed
      const on = nets(comps, wires, (i) => (comps[i].kind === 'Switch' ? i === s : true));
      const off = nets(comps, wires, (i) => (comps[i].kind === 'Switch' ? i !== s : true));
      const litOn = lampLit(on, l), litOff = lampLit(off, l);
      if (litOn && !litOff) {
        const sl = off.srcNet(0);
        const liveWhenOff = off.term(l, 0) === sl || off.term(l, 1) === sl;
        if (liveWhenOff) err(`${lbl(l)}: çelësi ndërpret NEUTRALIN. Kur drita fiket, llamba ka ende fazë – rrezik për këdo që e ndërron. Çelësi duhet të ndërpresë fazën.`);
        else ok(`${lbl(l)} ndizet dhe fiket me ${lbl(s)}, dhe çelësi ndërpret fazën.`);
        if (on.term(l, 1) === on.srcNet(0)) warn(`${lbl(l)}: faza dhe neutrali janë ndërruar te llamba.`);
      } else if (litOn && litOff) err(`${lbl(l)} ndizet, por nuk kalon nga ${lbl(s)} – çelësi nuk e kontrollon.`);
      else err(`${lbl(l)} nuk ndizet as kur ${lbl(s)} është i ndezur.`);
    } else if (g.type === 'LampTwoWay') {
      const { lamp: l, a, b } = g;
      const lit = (pa, pb) => lampLit(nets(comps, wires, (i) => (i === a ? pa : i === b ? pb : true)), l);
      const combos = [[false, false], [false, true], [true, false], [true, true]];
      const states = combos.map(([pa, pb]) => lit(pa, pb));
      const toggles = combos.every(([pa, pb]) => lit(pa, pb) !== lit(!pa, pb) && lit(pa, pb) !== lit(pa, !pb));
      if (!states.some(Boolean)) err(`${lbl(l)} nuk ndizet në asnjë pozicion të çelësave.`);
      else if (!toggles) err(`${lbl(l)}: të dy çelësat duhet ta ndezin dhe ta fikin dritën nga çdo pozicion. Kontrollo korrierët: terminalet 1 dhe 2 të ${lbl(a)} lidhen me 1 dhe 2 të ${lbl(b)}, faza hyn te L i njërit, dhe nga L i tjetrit faza shkon te llamba.`);
      else {
        let liveOff = false;
        combos.forEach(([pa, pb], k) => {
          if (states[k]) return;
          const n = nets(comps, wires, (i) => (i === a ? pa : i === b ? pb : true));
          if (n.term(l, 0) === n.srcNet(0) || n.term(l, 1) === n.srcNet(0)) liveOff = true;
        });
        if (liveOff) err(`${lbl(l)}: kur drita është fikur, llamba ka ende fazë – çelësat alternativë duhet të ndërpresin FAZËN, jo neutralin.`);
        else ok(`${lbl(l)} ndizet dhe fiket nga të dy çelësat, nga çdo pozicion.`);
      }
    } else if (g.type === 'SocketOk') {
      const n = nets(comps, wires, allOn);
      if (lampLit(n, g.socket)) ok(`${lbl(g.socket)} ka 230 V.`);
      else err(`${lbl(g.socket)} nuk ka rrymë: i duhen L dhe N.`);
    } else if (g.type === 'Via') {
      const { load, dev } = g;
      const on = nets(comps, wires, allOn);
      const off = nets(comps, wires, allOn, { open: dev });
      if (!lampLit(on, load)) continue; // reported by LampOn / SocketOk
      if (lampLit(off, load)) err(`${lbl(load)} nuk kalon nga ${lbl(dev)}. ${g.why || ''}`.trim());
      else ok(`${lbl(load)} mbrohet nga ${lbl(dev)}.`);
    } else if (g.type === 'RcdOk') {
      const r = comps.findIndex((c) => c.kind === 'RCD');
      const n0 = nets(comps, wires, allOn, { open: r });
      const lout = n0.term(r, 2), nout = n0.term(r, 3);
      let bad = false;
      comps.forEach((c, k) => {
        if (!isLoad(c)) return;
        const lVia = n0.term(k, 0) === lout, nVia = n0.term(k, 1) === nout;
        if (lVia !== nVia) { bad = true; err(`${lbl(k)}: ${lVia ? 'faza kalon nga FID-i, por neutrali jo' : 'neutrali kalon nga FID-i, por faza jo'}. FID-i do të hidhej sapo ndizet ngarkesa. Faza DHE neutrali i çdo qarku duhet të kalojnë nga i njëjti FID.`); }
        else if (!lVia) { bad = true; err(`${lbl(k)} nuk mbrohet nga FID-i 30 mA.`); }
      });
      if (nout === n0.srcNet(2)) { bad = true; err('Neutrali pas FID-it është bashkuar me tokën (PE). FID-i do të hidhej sapo ndizet ngarkesa.'); }
      if (!bad) ok('FID-i mbron të gjitha qarqet dhe faza e neutrali kalojnë bashkë nëpër të.');
    } else if (g.type === 'NoFault') {
      if (comps.some((c) => c.fault)) err('FID-i hidhet kur ndizet drita: diku ka rrjedhje në tokë. Me siguresën poshtë, mat me multimetër (Ω) mes L dhe PE te pajisjet, dhe ndërro atë që ka rrjedhje.');
      else ok('Nuk ka rrjedhje në tokë.');
    }
  }

  const n = nets(comps, wires, allOn);
  comps.forEach((c, i) => {
    if (isLoad(c)) {
      if (hasPe(n, i)) ok(`${lbl(i)} ka tokë (PE).`);
      else err(`${lbl(i)} nuk ka tokë (PE). Nëse prishet izolimi, trupi metalik merr 230 V.`);
    }
  });

  // colour check: two-way switches joined to both travellers, so travellers count as phase conductors
  const cn = nets(comps, wires, (i) => (comps[i].kind === 'Switch2' ? 'both' : true));
  let badColor = 0, dangling = 0;
  const sl = cn.srcNet(0), sn = cn.srcNet(1), spe = cn.srcNet(2);
  const live = wires.filter((w) => !w.broken);
  for (const w of live) {
    const net = cn.find(cn.node(w.a));
    const expected = net === sl ? 'L' : net === sn ? 'N' : net === spe ? 'PE' : null;
    if (expected === null) dangling++;
    else if (expected !== w.color) badColor++;
  }
  if (badColor > 0) warn(`${badColor === 1 ? '1 përçues ka' : `${badColor} përçues kanë`} ngjyrë të gabuar. Rregulli: faza kafe, neutrali blu, toka verdhë-jeshile. Ngjyrat e gabuara mashtrojnë elektricistin e ardhshëm.`);
  else if (live.length) ok('Ngjyrat e përçuesve janë të sakta.');
  if (dangling > 0) warn(`${dangling} përçues nuk lidhen me tabelën (tela të tepërt ose të harruar).`);

  const passed = errors === 0;
  const stars = passed ? 3 - Math.min(warnKinds, 2) : 0;
  const order = { err: 0, warn: 1, ok: 2 };
  items.sort((a, b) => order[a.sev] - order[b.sev]);
  return { items, passed, stars };
}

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

const CLOSED_AT_START = { MCB: true, RCD: true };
const c = (kind, x, y, label, extra = {}) => ({ kind, x, y, label, closed: !!CLOSED_AT_START[kind], ...extra });
const w = (a, b, color, extra = {}) => ({ a: { c: a[0], t: a[1] }, b: { c: b[0], t: b[1] }, color, ...extra });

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
      'Ngre siguresën dhe lëre çelësin FIKUR. Me "Fazometër" prek terminalin L të llambës: nëse ndizet, llamba ka fazë edhe kur drita është fikur – çelësi është në neutral.',
      'Me "Multimetër" mat te priza L–PE: 230 V do të thoshte që toka është në rregull. Çfarë mat?',
      'Ule siguresën para se të prekësh diçka! Me multimetër (tani mat Ω) kontrollo cilët përçues janë të lidhur.',
      'Me mjetin "Fshi" hiq përçuesit e gabuar, lidhi saktë dhe kliko "Kontrollo".',
    ],
    tip: 'Elektricisti i mirë nuk u beson ngjyrave – e kontrollon çdo lidhje me instrument.',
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
  {
    title: '6. Tabela elektrike',
    brief: 'Lidh tabelën e një banese: hyrja → çelësi kryesor → FID 30 mA → B10 për ndriçimin dhe B16 për prizat. Neutrali i qarqeve merret nga shina N pas FID-it, toka nga shina PE e ndarë.',
    steps: [
      'Hyrja L dhe N → sipër çelësit kryesor (L me L, N me N). Hyrja PE → shina PE.',
      'Poshtë çelësit kryesor (L, N) → sipër FID-it (L, N).',
      'Poshtë FID-it: L → terminali 1 (sipër) i B10 dhe i B16. N → shina N.',
      'B10 poshtë (2) → L e ndriçimit. B16 poshtë (2) → L e prizave.',
      'Shina N → N e ndriçimit dhe të prizave. Shina PE → PE e të dyjave.',
      'Ndiz çelësin kryesor dhe kontrollo. Provo edhe: kliko B10 ose B16 për ta ulur.',
    ],
    tip: 'Rregulli i FID-it: faza DHE neutrali i një qarku duhet të kalojnë nga i njëjti FID. Nëse neutrali merret para FID-it ose bashkohet me tokën, FID-i hidhet sapo ndizet drita.',
    breaker: '',
    scene: 'board',
    comps: [
      c('Supply', 170, 70, 'Hyrja nga njehsori'),
      c('Main', 120, 330, 'Çelësi kryesor'),
      c('RCD', 280, 330, 'FID 30 mA'),
      c('MCB', 450, 330, 'B10 – drita', { rating: 'B10' }),
      c('MCB', 600, 330, 'B16 – prizat', { rating: 'B16' }),
      c('BarN', 800, 210, 'Shina N'),
      c('BarPE', 800, 420, 'Shina PE'),
      c('Lamp', 420, 548, 'Ndriçimi'),
      c('Socket', 680, 548, 'Qarku i prizave'),
    ],
    wires: [],
    goals: [
      { type: 'LampOn', lamp: 7 }, { type: 'SocketOk', socket: 8 },
      { type: 'Via', load: 7, dev: 3, why: 'Qarku i ndriçimit mbrohet me B10 (kabllo 1,5 mm²).' },
      { type: 'Via', load: 8, dev: 4, why: 'Qarku i prizave mbrohet me B16 (kabllo 2,5 mm²).' },
      { type: 'Via', load: 7, dev: 1, why: 'Çelësi kryesor duhet të ndërpresë gjithë banesën.' },
      { type: 'RcdOk' },
    ],
  },  {
    title: '7. Korridori me dy çelësa',
    brief: 'Drita e korridorit ndizet dhe fiket nga dy vende: në fillim dhe në fund të korridorit. Për këtë duhen dy çelësa alternativë dhe dy përçues korrierë mes tyre.',
    steps: [
      'Tabela → kutia: L, N, PE në tri WAGO.',
      'WAGO e fazës → terminali L (i përbashkët) i Çelësit A.',
      'Korrierët: 1 i A → 1 i B, dhe 2 i A → 2 i B (përçues fazë, kafe).',
      'Terminali L i Çelësit B → një WAGO e lirë → L e ndriçuesit.',
      'N dhe PE nga kutia te ndriçuesi. Provo të gjitha pozicionet e çelësave, pastaj kontrollo.',
    ],
    tip: 'Çelësi alternativ ka tre terminale: L (i përbashkët) dhe dy korrierë, 1 dhe 2. Në instalimet e reja korrierët shpesh janë të zinj ose gri – janë faza.',
    breaker: 'B10',
    comps: [
      c('Panel', 130, 200, 'Tabela'), c('JBox', 520, 100, 'Kutia'),
      c('Switch2', 190, 500, 'Çelësi A'), c('Switch2', 850, 500, 'Çelësi B'),
      c('Lamp', 520, 330, 'Ndriçuesi i korridorit'),
    ],
    wires: [],
    goals: [{ type: 'LampTwoWay', lamp: 4, a: 2, b: 3 }],
  },
  {
    title: '8. Diagnostikim defektesh',
    brief: 'Klienti thotë: "Sa ndez dritën e parë, bie FID-i. E drita e dytë nuk ndizet fare." Instalimi duket i rregullt. Ka dy defekte të fshehura: një rrjedhje në tokë dhe një neutral i këputur. Gjeji me instrumente.',
    steps: [
      'Ngre siguresën dhe ndiz Çelësin 1: FID-i hidhet – rrjedhje në tokë!',
      'Ule siguresën dhe fik të dy çelësat. Me multimetër (Ω) mat L–PE te secili ndriçues: OL = në rregull, disa kΩ = izolim i dëmtuar. Kalo mbi ndriçuesin me defekt dhe ndërroje.',
      'Ngre siguresën dhe ndiz Çelësin 2. Te Ndriçuesi 2 mat L–N, L–PE dhe N–PE, dhe prek N me fazometër.',
      'Nëse L–N = 0 V por N–PE = 230 V, neutrali është i këputur dhe merr fazë nëpër llambë. Ule siguresën, fshi përçuesin N të atij ndriçuesi dhe vendos një të ri.',
      'Kontrollo instalimin.',
    ],
    tip: 'Neutrali i këputur është i rrezikshëm: llamba nuk ndizet, por terminali N ka 230 V. Gjithmonë mat para se të prekësh.',
    breaker: 'B16 + FID 30 mA',
    panelRcd: true,
    comps: [
      c('Panel', 140, 200, 'Tabela'), c('JBox', 520, 100, 'Kutia'),
      c('Switch', 170, 500, 'Çelësi 1'), c('Switch', 450, 520, 'Çelësi 2'),
      c('Lamp', 380, 310, 'Ndriçuesi 1', { fault: 'leak' }), c('Lamp', 700, 310, 'Ndriçuesi 2'),
      c('Socket', 870, 500, 'Priza'),
    ],
    wires: [
      w([0, 0], [1, 0], 'L'), w([0, 1], [1, 1], 'N'), w([0, 2], [1, 2], 'PE'),
      w([1, 0], [2, 0], 'L'), w([1, 0], [3, 0], 'L'), w([2, 1], [1, 3], 'L'), w([3, 1], [1, 4], 'L'),
      w([1, 3], [4, 0], 'L'), w([1, 4], [5, 0], 'L'),
      w([1, 1], [4, 1], 'N'), w([1, 1], [5, 1], 'N', { broken: true }),
      w([1, 2], [4, 2], 'PE'), w([1, 2], [5, 2], 'PE'),
      w([1, 0], [6, 0], 'L'), w([1, 1], [6, 1], 'N'), w([1, 2], [6, 2], 'PE'),
    ],
    goals: [{ type: 'LampSwitched', lamp: 4, sw: 2 }, { type: 'LampSwitched', lamp: 5, sw: 3 }, { type: 'SocketOk', socket: 6 }, { type: 'NoFault' }],
  },
];

// which roadmap phase each mission belongs to (0-based)
export const MISSION_PHASE = [0, 0, 0, 0, 0, 3, 5, 9];
