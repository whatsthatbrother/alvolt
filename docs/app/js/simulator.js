// Simulatori: rooms and a distribution board where you pull the conductors, switch on, measure with
// instruments and check the work. Two views: physical and circuit diagram (IEC 60617).
import {
  KIND, COLOR_NAME, termPos, isTop, liveNets, lampLit, hasPe, isShort, check, rcdTrip, RCD_REASON,
  measureVoltage, measureResistance, tester, potentialAt, designations, hasSupply, MISSIONS, ROADMAP, MISSION_PHASE,
} from './model.js';
import { background as schBackground, symbol as schSymbol } from './schematic.js';
import { store, esc, icon, stars } from './util.js';
import { go } from './nav.js';

const W = 1000, H = 640;
const WIRE = { L: '#8b4a1e', N: '#2368d6', PE: '#2e9e4f' };
const PE_Y = '#f2c618';
const SWITCHING = ['Switch', 'Switch2', 'MCB', 'RCD', 'Main'];
const editors = {}; // mission index → editor state, kept for this visit
let viewMode = 'physical'; // or 'schematic'

const unlocked = (i) => i === 0 || store.data.stars[i - 1] > 0;

export function render(view, parts) {
  if (!parts.length) return home(view);
  const i = parseInt(parts[0], 10) - 1;
  if (!(i >= 0 && i < MISSIONS.length) || !unlocked(i)) {
    go('#/simulatori');
    return;
  }
  return mission(view, i);
}

// ---------------------------------------------------------------- home

function home(view) {
  const st = store.data.stars;
  const phases = [...new Set(MISSION_PHASE)];
  const groups = phases.map((p) => {
    const ms = MISSIONS.map((m, i) => ({ m, i })).filter(({ i }) => MISSION_PHASE[i] === p).map(({ m, i }) => {
      const open = unlocked(i);
      return `<a class="mission ${st[i] > 0 ? 'done' : ''} ${open ? '' : 'locked'}" ${open ? `href="#/simulatori/${i + 1}"` : 'aria-disabled="true"'}>
        <span class="mbody"><b>${esc(m.title)}</b><small>${esc(m.brief)}</small></span>
        <span class="mstat">${open ? stars(st[i]) : `${icon('lock')} E mbyllur`}</span></a>`;
    }).join('');
    return `<section class="block"><h2>Faza ${p + 1} – ${esc(ROADMAP[p][0])}</h2><div class="missions">${ms}</div></section>`;
  }).join('');
  const road = ROADMAP.map(([t, s], i) => {
    const n = MISSION_PHASE.filter((p) => p === i).length;
    return `<li class="${n ? 'now' : ''}"><span class="rn">${i + 1}</span><b>${esc(t)}</b><small>${esc(s)}</small>${n ? `<em>${n === 1 ? '1 mision' : `${n} misione`}</em>` : ''}</li>`;
  }).join('');
  view.innerHTML = `
    <header class="head">
      <h1>Simulatori</h1>
      <p class="lead">Dhoma dhe tabela në plan: tërheq vetë përçuesit L, N dhe PE, ndez rrymën, mat me multimetër e fazometër dhe e kontrollon punën si elektricist. Çdo mision i përfunduar hap tjetrin.</p>
    </header>
    ${groups}
    <section class="block">
      <h2>Plani: 10 faza deri te elektricisti</h2>
      <p class="muted">Fazat me misione janë të shënuara. Të tjerat vijnë në versionet e ardhshme.</p>
      <ol class="road">${road}</ol>
    </section>`;
}

// ---------------------------------------------------------------- mission editor

const copyWires = (ws) => ws.map((w) => ({ a: { ...w.a }, b: { ...w.b }, color: w.color, ...(w.broken ? { broken: true } : {}) }));

function freshEditor(i) {
  const m = MISSIONS[i];
  return {
    comps: m.comps.map((c) => ({ ...c })),
    wires: copyWires(m.wires),
    undo: [], color: 'L', tool: 'wire', pending: null, power: false, tripped: false, report: null,
    probe: [], reading: null, testMark: null, sel: null, mmode: 'R',
  };
}

function mission(view, i) {
  const m = MISSIONS[i];
  const ed = (editors[i] = editors[i] || freshEditor(i));
  const board = m.scene === 'board';
  const supply = hasSupply(m.comps);
  const kinds = [...new Set(m.comps.map((c) => c.kind))];
  const hasLamp = m.comps.some((c) => c.kind === 'Lamp');
  const canReplace = m.comps.some((c) => c.fault);
  const des = designations(m.comps);
  const phase = MISSION_PHASE[i] + 1;
  view.innerHTML = `
    <div class="edbar">
      <a class="crumb" href="#/simulatori">${icon('back')}Misionet</a>
      <span class="edtitle"><b>Faza ${phase}</b> ${esc(m.title)}</span>
      <div class="viewseg" role="group" aria-label="Pamja">
        <button data-view="physical">Pamja fizike</button><button data-view="schematic">Skema IEC 60617</button>
      </div>
    </div>
    <div class="editor">
      <div class="room" id="room">
        <div class="roomtop" id="roomtop"></div>
        <div class="toolbar" role="toolbar" aria-label="Veglat e instalimit">
          <div class="wirepick" id="wirepick" role="group" aria-label="Përçuesi">
            <button data-c="L" class="wl" title="Faza, kafe">L <small>faza</small></button>
            <button data-c="N" class="wn" title="Neutrali, blu">N <small>neutrali</small></button>
            <button data-c="PE" class="wpe" title="Toka, verdhë-jeshile">PE <small>toka</small></button>
          </div>
          <div class="tools">
            <button class="btn" data-t="del">${icon('scissors')}Fshi</button>
            <button class="btn" data-t="undo">${icon('undo')}Zhbëj</button>
            <button class="btn ghost" data-t="reset">${icon('reset')}Rifillo</button>
          </div>
          <div class="tools instr" role="group" aria-label="Instrumentet">
            <button class="btn" data-t="meter">${icon('meter')}Multimetër</button>
            <button class="btn" data-t="tester">${icon('tester')}Fazometër</button>
            <span class="mmode" role="group" aria-label="Funksioni i multimetrit"><button data-mm="V" title="Tension alternativ">V~</button><button data-mm="R" title="Rezistencë dhe vazhdueshmëri">Ω</button></span>
            <output class="lcd" id="lcd" aria-live="polite"></output>
          </div>
          <div class="acts">
            <button class="btn power" id="power"></button>
            <button class="btn primary" id="check">${icon('check')}Kontrollo</button>
          </div>
        </div>
        <div class="roomscroll"><svg id="svg" viewBox="0 0 ${W} ${H}" role="application" aria-label="${board ? 'Tabela elektrike' : 'Dhoma e instalimit'}"></svg></div>
        <div class="roomfoot" id="roomfoot" role="status" aria-live="polite"></div>
      </div>
      <aside class="edpanel">
        <div id="report"></div>
        <h1 class="mtitle">${esc(m.title)}</h1>
        <p class="muted">${esc(m.brief)}</p>
        <ol class="msteps">${m.steps.map((s) => `<li>${esc(s)}</li>`).join('')}</ol>
        <p class="note info">${icon('info')}<span>${esc(m.tip)}</span></p>
        <details class="classnote"><summary>Si përdoren instrumentet</summary>
          <p><b>Multimetri</b>: kliko dy terminale. Me rrymë mat tensionin (V~): 230 V mes fazës dhe neutralit ose tokës, 0 V mes dy pikave në të njëjtin potencial ose kur qarku është i hapur. Pa rrymë mat vazhdueshmërinë (Ω): rreth 0 Ω me bip = i njëjti përçues, OL = qark i hapur.</p>
          <p><b>Fazometri</b>: prek një terminal. Llamba e tij ndizet vetëm kur ai terminal ka fazë. Nuk të tregon nëse neutrali ose toka janë në rregull – për këtë duhet multimetri.</p></details>
        ${hasLamp ? `<details class="classnote"><summary>Pse ndriçuesi ka tokë (PE), kur llamba LED nuk ka?</summary>
          <p>Llamba LED E27 vetë është e Klasës II: plastikë dhe izolim i dyfishtë, pa kontakt toke. Por ajo vendoset në një <b>ndriçues</b>. Këtu ndriçuesi është metalik, pra i <b>Klasës I</b>: trupi i tij lidhet me PE, që nëse prishet izolimi, rryma të ikë nëpër tokë dhe siguresa ose FID-i të hidhet. Ndriçuesit e Klasës II (shenja ▣, dy katrorë njëri brenda tjetrit) nuk kanë terminal PE; atje përçuesi PE izolohet dhe lihet në kutinë e ndriçuesit.</p></details>` : ''}
        <h3>Pajisjet në këtë mision</h3>
        <div class="chips small">${kinds.filter((k) => KIND[k].catalog).map((k) => `<a class="chip" href="#/katalogu/${KIND[k].catalog}"><img src="../assets/katalog/${KIND[k].catalog}.jpg" alt="" loading="lazy">${esc(KIND[k].name)}</a>`).join('')}</div>
      </aside>
    </div>`;

  const svg = view.querySelector('#svg');
  const foot = view.querySelector('#roomfoot');
  let toastMsg = null;
  let hoverTerm = null, hoverWire = null, hoverComp = null, pointer = null, toastT = 0, touchMode = false;

  // the source is live: a room panel when its breaker is up, a board supply always
  const srcLive = () => (supply ? true : ed.power);
  const mainIdx = ed.comps.findIndex((c) => c.kind === 'Main');
  const syncMain = () => { if (mainIdx >= 0) ed.comps[mainIdx].closed = ed.power; };
  syncMain();

  const say = (msg, kind) => {
    toastMsg = { msg, kind };
    clearTimeout(toastT);
    toastT = setTimeout(() => { toastMsg = null; draw(); }, 6000);
    draw();
  };
  const edit = () => { ed.undo.push(copyWires(ed.wires)); ed.report = null; ed.reading = null; ed.probe = []; };

  // after every change of state: short circuit first, then residual current. Returns true if something tripped.
  const protect = () => {
    if (!srcLive()) return false;
    if (isShort(liveNets(ed.comps, ed.wires))) {
      ed.power = false;
      ed.tripped = true;
      syncMain();
      say(board ? 'Qark i shkurtër! Mbrojtja u hodh dhe çelësi kryesor u fik. Faza prek neutralin ose tokën.' : 'Qark i shkurtër! Siguresa u hodh. Faza prek neutralin ose tokën.', 'bad');
      return true;
    }
    const reason = rcdTrip(ed.comps, ed.wires, srcLive(), m.panelRcd);
    if (reason) {
      const r = ed.comps.findIndex((c) => c.kind === 'RCD');
      if (r >= 0) ed.comps[r].closed = false;
      else { ed.power = false; ed.tripped = true; }
      say(RCD_REASON[reason], 'bad');
      return true;
    }
    return false;
  };

  // ---------------------------------------------------- geometry
  const compRect = (c, grow = 0) => {
    const [w2, h2] = KIND[c.kind].size;
    return [c.x - w2 / 2 - grow, c.y - h2 / 2 - grow, w2 + 2 * grow, h2 + 2 * grow];
  };
  const inRect = (p, r) => p[0] >= r[0] && p[0] <= r[0] + r[2] && p[1] >= r[1] && p[1] <= r[1] + r[3];

  // orthogonal route: bottom terminals leave downwards, top terminals upwards, each colour in its own lane
  const route = (w) => {
    const ca = ed.comps[w.a.c], cb = ed.comps[w.b.c];
    let a = termPos(ca, w.a.t), b = termPos(cb, w.b.t);
    const ta = isTop(ca, w.a.t), tb = isTop(cb, w.b.t);
    let rb = compRect(cb);
    // each colour has its own lane; a small step per wire keeps parallel conductors of one colour apart
    const lane = { L: 30, N: 44, PE: 58 }[w.color] + (Math.max(0, ed.wires.indexOf(w)) % 3) * 4;
    if (!ta && !tb) { const y = Math.max(a[1], b[1]) + lane; return [a, [a[0], y], [b[0], y], b]; }
    if (ta && tb) { const y = Math.min(a[1], b[1]) - lane; return [a, [a[0], y], [b[0], y], b]; }
    if (ta) { [a, b] = [b, a]; rb = compRect(ca); } // a leaves downwards, b is entered from above
    const yA = a[1] + lane, yB = b[1] - lane;
    if (yA <= yB) return [a, [a[0], yB], [b[0], yB], b];
    const k = { L: 0, N: 1, PE: 2 }[w.color];
    const xs = a[0] < b[0] ? rb[0] - 12 - k * 7 : rb[0] + rb[2] + 12 + k * 7;
    return [a, [a[0], yA], [xs, yA], [xs, yB], [b[0], yB], b];
  };
  const pts = (p) => p.map((q) => q.join(',')).join(' ');
  const scale = () => { const m2 = svg.getScreenCTM(); return m2 ? m2.a : 1; };
  const toWorld = (e) => {
    const pt = svg.createSVGPoint();
    pt.x = e.clientX; pt.y = e.clientY;
    const m2 = svg.getScreenCTM();
    if (!m2) return null;
    const r = pt.matrixTransform(m2.inverse());
    return [r.x, r.y];
  };
  const segDist = (p, a, b) => {
    const abx = b[0] - a[0], aby = b[1] - a[1];
    const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * abx + (p[1] - a[1]) * aby) / Math.max(1e-3, abx * abx + aby * aby)));
    return Math.hypot(a[0] + abx * t - p[0], a[1] + aby * t - p[1]);
  };

  const findHover = (p) => {
    const s = scale();
    const prev = hoverComp;
    hoverTerm = null; hoverWire = null; hoverComp = null;
    if (!p) return;
    let best = (touchMode ? 26 : 15) / s;
    ed.comps.forEach((c, ci) => KIND[c.kind].terms.forEach((_, t) => {
      const q = termPos(c, t);
      const d = Math.hypot(q[0] - p[0], q[1] - p[1]);
      if (d < best) { best = d; hoverTerm = { c: ci, t }; }
    }));
    if (ed.tool === 'del') {
      let bw = (touchMode ? 16 : 9) / s;
      ed.wires.forEach((w, wi) => {
        const r = route(w);
        for (let k = 0; k < r.length - 1; k++) {
          const d = segDist(p, r[k], r[k + 1]);
          if (d < bw) { bw = d; hoverWire = wi; }
        }
      });
    }
    let ci = ed.comps.findIndex((c) => inRect(p, compRect(c, 4)));
    if (ci < 0 && hoverTerm) ci = hoverTerm.c; // a terminal belongs to its device
    // a replaceable luminaire stays "hovered" over wires and empty floor, so the pointer can travel down to
    // its footer button; another device under the pointer takes its place
    if (ci >= 0) hoverComp = ci;
    else if (canReplace && prev !== null && ed.comps[prev].kind === 'Lamp') hoverComp = prev;
  };

  // ---------------------------------------------------- physical drawing
  // breaker handle: red with I when on (up), green with 0 when off (down)
  const lever = (cx, y0, h0, on, w0 = 16) => {
    const lh = h0 * 0.36, ly = y0 + (on ? h0 * 0.14 : h0 * 0.5);
    return `<rect x="${cx - w0 / 2}" y="${ly}" width="${w0}" height="${lh}" rx="3" fill="${on ? '#cf3b2c' : '#1e8a4c'}"/>` +
      `<text x="${cx}" y="${ly + lh / 2 + 4}" class="t-lev" text-anchor="middle">${on ? 'I' : '0'}</text>`;
  };
  const drawComp = (c, lit, pe) => {
    const [x, y, w2, h2] = compRect(c);
    const cx = c.x, cy = c.y;
    let s = '';
    if (c.kind === 'Panel') {
      s += `<rect x="${x}" y="${y}" width="${w2}" height="${h2}" rx="8" fill="#f2f3f1" stroke="#7d868c" stroke-width="2"/>`;
      const bw = m.panelRcd ? w2 * 0.28 : w2 * 0.32, bh = h2 * 0.62, by = cy + 2 - bh / 2;
      const bxs = m.panelRcd ? [cx - bw * 0.62, cx + bw * 0.62] : [cx];
      bxs.forEach((bx, k) => {
        s += `<rect x="${bx - bw / 2}" y="${by}" width="${bw}" height="${bh}" rx="4" fill="#fff" stroke="#9aa2a7"/>`;
        s += lever(bx, by, bh, ed.power, bw * 0.5);
        if (k === 1) s += `<text x="${bx}" y="${by + bh + 13}" class="t-s" text-anchor="middle">FID</text>`;
      });
      s += `<text x="${bxs[0]}" y="${by + bh + 13}" class="t-s" text-anchor="middle">${ed.power ? 'lart (I)' : ed.tripped ? 'u hodh (0)' : 'poshtë (0)'}</text>`;
      s += m.panelRcd ? `<text x="${cx}" y="${y + 15}" class="t-s b" text-anchor="middle">${m.breaker}</text>`
        : `<text x="${x + 8}" y="${y + 17}" class="t-s">230 V</text><text x="${x + w2 - 8}" y="${y + 17}" class="t-s b" text-anchor="end">${m.breaker}</text>`;
    } else if (c.kind === 'Supply') {
      s += `<rect x="${x}" y="${y}" width="${w2}" height="${h2}" rx="8" fill="#5d6770" stroke="#3f474e" stroke-width="2"/>`;
      s += `<rect x="${x + 12}" y="${y + 12}" width="62" height="22" rx="3" fill="#cfd8c4"/><text x="${x + 43}" y="${y + 28}" class="t-m b" text-anchor="middle">0412,7</text>`;
      s += `<text x="${x + 86}" y="${y + 24}" class="t-s inv">Njehsori</text><text x="${x + 86}" y="${y + 40}" class="t-s inv">230 V · TN-S</text>`;
    } else if (c.kind === 'Main' || c.kind === 'RCD') {
      const on = c.kind === 'Main' ? ed.power : c.closed;
      s += `<rect x="${x}" y="${y}" width="${w2}" height="${h2}" rx="6" fill="#fff" stroke="#9aa2a7" stroke-width="1.5"/>`;
      s += `<rect x="${cx - 16}" y="${y + 22}" width="32" height="${h2 - 44}" rx="4" fill="#eef0ef" stroke="#c6cdd1"/>` + lever(cx, y + 22, h2 - 44, on, 22);
      if (c.kind === 'RCD') {
        s += `<rect x="${x + w2 - 20}" y="${y + 6}" width="13" height="13" rx="2" fill="#f5c542" stroke="#b58d15"/><text x="${x + w2 - 13.5}" y="${y + 16.5}" class="t-s b" text-anchor="middle">T</text>`;
        s += `<text x="${cx}" y="${y + h2 - 8}" class="t-s b" text-anchor="middle">30 mA</text>`;
      } else s += `<text x="${cx}" y="${y + h2 - 8}" class="t-s b" text-anchor="middle">40 A</text>`;
    } else if (c.kind === 'MCB') {
      s += `<rect x="${x}" y="${y}" width="${w2}" height="${h2}" rx="5" fill="#fff" stroke="#9aa2a7" stroke-width="1.5"/>`;
      s += `<rect x="${cx - 9}" y="${y + 22}" width="18" height="${h2 - 44}" rx="3" fill="#eef0ef" stroke="#c6cdd1"/>` + lever(cx, y + 22, h2 - 44, c.closed, 14);
      s += `<text x="${cx}" y="${y + h2 - 8}" class="t-s b" text-anchor="middle">${c.rating || ''}</text>`;
    } else if (c.kind === 'BarN' || c.kind === 'BarPE') {
      const fill = c.kind === 'BarN' ? '#b9d0f2' : '#cfe6b8';
      s += `<rect x="${x}" y="${y}" width="${w2}" height="${h2}" rx="4" fill="${fill}" stroke="#7d868c" stroke-width="1.5"/>`;
      s += `<rect x="${x + 6}" y="${cy - 4}" width="${w2 - 12}" height="8" rx="2" fill="#c9a25a" stroke="#8b6a2c"/>`;
    } else if (c.kind === 'JBox') {
      s += `<rect x="${x}" y="${y}" width="${w2}" height="${h2}" rx="10" fill="#dfe2e0" stroke="#8d969b" stroke-width="1.5"/>`;
      for (let k = 0; k < 5; k++) s += `<rect x="${x + 14 + k * 26}" y="${y + 12}" width="18" height="${h2 - 24}" rx="3" fill="#f39c3c" opacity=".9"/>`;
      s += `<text x="${cx}" y="${cy + 5}" class="t-m b" text-anchor="middle">WAGO</text>`;
    } else if (c.kind === 'Switch' || c.kind === 'Switch2') {
      s += `<rect x="${x}" y="${y}" width="${w2}" height="${h2}" rx="8" fill="#fff" stroke="#9aa2a7" stroke-width="1.5"/>`;
      const rw = w2 * 0.55, rh = h2 * 0.55, rx = cx - rw / 2, ry = cy - rh / 2;
      s += `<rect x="${rx}" y="${ry}" width="${rw}" height="${rh}" rx="4" fill="#eef0ef" stroke="#c6cdd1"/>`;
      s += `<rect x="${rx}" y="${c.closed ? ry : cy}" width="${rw}" height="${rh / 2}" rx="4" fill="#c9cfd2"/>`;
      if (c.kind === 'Switch2') s += `<text x="${cx}" y="${y + h2 - 4}" class="t-s" text-anchor="middle">${c.closed ? 'L→2' : 'L→1'}</text>`;
      else s += `<text x="${cx}" y="${y + h2 - 4}" class="t-s" text-anchor="middle">${c.closed ? 'I' : 'O'}</text>`;
    } else if (c.kind === 'Lamp') {
      const rad = h2 * 0.38;
      if (lit) s += `<circle cx="${cx}" cy="${cy}" r="${rad + 46}" fill="url(#lampglow)"/>`;
      s += `<circle cx="${cx}" cy="${cy}" r="${rad + 6}" fill="#b9c1c6" stroke="#6f787e" stroke-width="1.5"/>`;
      s += `<circle cx="${cx}" cy="${cy}" r="${rad}" fill="${lit ? '#ffe08a' : '#d9dcda'}" stroke="#2b3644" stroke-width="2"/>`;
      s += `<g transform="translate(${x + w2 - 4} ${y + 4})" stroke="#1e8a4c" stroke-width="1.8" stroke-linecap="round"><path d="M0 0v6M-6 6h12M-4 9h8M-2 12h4"/></g>`;
      const d = rad * 0.6;
      s += `<path d="M${cx - d} ${cy - d}L${cx + d} ${cy + d}M${cx + d} ${cy - d}L${cx - d} ${cy + d}" stroke="#2b3644" stroke-width="2"/>`;
    } else if (c.kind === 'Socket') {
      s += `<rect x="${x}" y="${y}" width="${w2}" height="${h2}" rx="8" fill="#fff" stroke="#9aa2a7" stroke-width="1.5"/>`;
      const sx = cx - 6, rad = h2 * 0.32;
      s += `<circle cx="${sx}" cy="${cy}" r="${rad}" fill="#eef0ef" stroke="#c6cdd1"/>`;
      s += `<circle cx="${sx - rad * 0.42}" cy="${cy}" r="${rad * 0.16}" fill="#2b2b2b"/><circle cx="${sx + rad * 0.42}" cy="${cy}" r="${rad * 0.16}" fill="#2b2b2b"/>`;
      const energized = srcLive();
      const led = !energized ? '#8a939e' : lit && pe ? '#1e8a4c' : lit ? '#f5a524' : '#cf3b2c';
      s += `<circle cx="${x + w2 - 9}" cy="${y + 10}" r="5" fill="${led}" class="${energized && lit && !pe ? 'blink' : ''}"/>`;
    }
    return s;
  };

  const roomBackground = () => {
    let s = `<defs><pattern id="tiles" width="80" height="80" patternUnits="userSpaceOnUse" x="20" y="20"><rect width="80" height="80" fill="#fbfbfa"/><path d="M80 0V80M0 80H80" stroke="#eceeec" stroke-width="2"/></pattern></defs>`;
    if (board) {
      s += `<rect x="0" y="0" width="1000" height="640" fill="#f6f7f6"/>`;
      s += `<rect x="40" y="150" width="680" height="330" rx="14" fill="#e7eaea" stroke="#9aa3a8" stroke-width="3"/>`;
      s += `<text x="56" y="172" class="t-s">Tabela e banesës</text>`;
      s += `<rect x="60" y="322" width="640" height="16" rx="2" fill="#c3c9cc" stroke="#9aa3a8"/>`;
      s += `<text x="700" y="470" class="t-s" text-anchor="end">shina DIN 35 mm</text>`;
      return s;
    }
    s += `<rect x="20" y="20" width="960" height="600" fill="url(#tiles)"/>`;
    s += `<rect x="20" y="20" width="960" height="600" fill="none" stroke="#9aa3a8" stroke-width="12"/>`;
    s += `<line x1="270" y1="620" x2="370" y2="620" stroke="#fbfbfa" stroke-width="14"/>`;
    s += `<path d="M270 620 V520 A100 100 0 0 1 370 620" fill="none" stroke="#b5bcc0" stroke-width="2"/>`;
    s += `<text x="320" y="602" class="t-s" text-anchor="middle">dera</text>`;
    s += `<line x1="700" y1="20" x2="860" y2="20" stroke="#9cc9e8" stroke-width="8"/><text x="780" y="44" class="t-s" text-anchor="middle">dritarja</text>`;
    return s;
  };

  const draw = () => {
    const sch = viewMode === 'schematic';
    const n = liveNets(ed.comps, ed.wires);
    const live = srcLive();
    const lit = ed.comps.map((c, i) => live && (c.kind === 'Lamp' || c.kind === 'Socket') && lampLit(n, i));
    const pe = ed.comps.map((c, i) => (c.kind === 'Lamp' || c.kind === 'Socket') && hasPe(n, i));
    const liveL = live ? n.srcNet(0) : null;
    let s = `<defs><radialGradient id="lampglow"><stop offset="0" stop-color="#ffd36b" stop-opacity=".9"/><stop offset=".5" stop-color="#ffd36b" stop-opacity=".28"/><stop offset="1" stop-color="#ffd36b" stop-opacity="0"/></radialGradient></defs>`;
    s += sch ? schBackground(m.scene) : roomBackground();
    // conductors
    ed.wires.forEach((w, wi) => {
      const r = route(w);
      const hl = hoverWire === wi;
      const ww = sch ? (hl ? 4.5 : 2.4) : hl ? 7.5 : 5;
      if (!sch) s += `<polyline points="${pts(r)}" fill="none" stroke="rgba(23,32,44,.28)" stroke-width="${ww + 2.5}" stroke-linejoin="round"/>`;
      s += `<polyline points="${pts(r)}" fill="none" stroke="${WIRE[w.color]}" stroke-width="${ww}" stroke-linejoin="round"/>`;
      if (w.color === 'PE') s += `<polyline points="${pts(r)}" fill="none" stroke="${PE_Y}" stroke-width="${ww}" stroke-dasharray="${sch ? '6 6' : '8 8'}" stroke-linejoin="round"/>`;
      if (hl) s += `<polyline points="${pts(r)}" fill="none" stroke="#cf3b2c" stroke-width="1.6" stroke-dasharray="4 3"/>`;
      if (!sch && liveL !== null && !w.broken && n.find(n.node(w.a)) === liveL) s += `<polyline class="flow" points="${pts(r)}" fill="none" stroke="#ffd36b" stroke-width="3.2" stroke-linecap="round" stroke-dasharray="0.1 24"/>`;
    });
    // devices and terminals
    ed.comps.forEach((c, ci) => {
      const rect = compRect(c);
      const [, y, , h2] = rect;
      const body = sch
        ? schSymbol(c, rect, { power: ed.power, lit: lit[ci], designation: des[ci], breaker: m.breaker, rcd: m.panelRcd })
        : drawComp(c, lit[ci], pe[ci]);
      const sel = ed.sel === ci ? `<rect x="${rect[0] - 6}" y="${rect[1] - 6}" width="${rect[2] + 12}" height="${rect[3] + 12}" rx="10" fill="none" stroke="#2368d6" stroke-width="2" stroke-dasharray="5 4"/>` : '';
      s += `<g class="comp ${SWITCHING.includes(c.kind) ? 'sw' : ''}">${body}${sel}</g>`;
      const labelY = KIND[c.kind].top ? y - 50 : y - 8;
      s += `<text x="${c.x}" y="${labelY}" class="t-l" text-anchor="middle">${esc(c.label)}</text>`;
      KIND[c.kind].terms.forEach((name, t) => {
        const [tx2, ty] = termPos(c, t);
        const top = isTop(c, t);
        const hot = (hoverTerm && hoverTerm.c === ci && hoverTerm.t === t) || (ed.pending && ed.pending.c === ci && ed.pending.t === t);
        const probe = ed.probe.findIndex((p) => p.c === ci && p.t === t);
        const fill = sch ? '#fff' : c.kind === 'JBox' ? '#e4e1da' : name === 'L' ? WIRE.L : name === 'N' ? WIRE.N : name === 'PE' ? WIRE.PE : '#e4e1da';
        if (!sch) s += `<line x1="${tx2}" y1="${top ? y : y + h2}" x2="${tx2}" y2="${ty}" stroke="#b5bcc0" stroke-width="1.5"/>`;
        s += `<circle cx="${tx2}" cy="${ty}" r="${hot ? 9.5 : sch ? 5 : 7}" fill="${fill}" stroke="${hot ? '#f5a524' : '#17202c'}" stroke-width="${hot ? 3 : sch ? 1.6 : 1.2}"/>`;
        s += `<text x="${tx2}" y="${top ? ty - 13 : ty + 24}" class="t-t" text-anchor="middle">${name}</text>`;
        if (probe >= 0) s += `<circle cx="${tx2}" cy="${ty}" r="13" fill="none" stroke="${probe === 0 ? '#cf3b2c' : '#17202c'}" stroke-width="3"/><text x="${tx2 + 15}" y="${ty - 10}" class="t-t">${probe === 0 ? '+' : 'COM'}</text>`;
        if (ed.testMark && ed.testMark.c === ci && ed.testMark.t === t) s += `<circle cx="${tx2}" cy="${ty}" r="15" fill="${ed.testMark.on ? 'rgba(245,165,36,.45)' : 'none'}" stroke="${ed.testMark.on ? '#d9890a' : '#8a939e'}" stroke-width="2.5"/>`;
      });
    });
    // wire being drawn
    if (ed.pending && pointer) {
      const a = termPos(ed.comps[ed.pending.c], ed.pending.t);
      s += `<line x1="${a[0]}" y1="${a[1]}" x2="${pointer[0]}" y2="${pointer[1]}" stroke="${WIRE[ed.color]}" stroke-width="5" stroke-linecap="round" opacity=".6" stroke-dasharray="${ed.color === 'PE' ? '10 6' : 'none'}"/>`;
    }
    svg.innerHTML = s;
    svg.classList.toggle('deltool', ed.tool === 'del');
    svg.classList.toggle('measuring', ed.tool === 'meter' || ed.tool === 'tester');

    // status line
    const hint = ed.tool === 'del' ? 'Mjeti: FSHI – kliko mbi një përçues për ta hequr'
      : ed.tool === 'meter' ? `Multimetri ${ed.mmode === 'V' ? '(V~)' : '(Ω, vetëm pa tension)'}: kliko ${ed.probe.length === 1 ? 'terminalin e dytë (COM)' : 'terminalin e parë (+)'}`
      : ed.tool === 'tester' ? 'Fazometri: kliko një terminal'
      : ed.pending ? 'Tani kliko terminalin e dytë (Esc ose klik i djathtë = anulo)'
      : `Mjeti: përçues ${COLOR_NAME[ed.color]} – kliko një terminal për të filluar`;
    const state = board ? (ed.power ? '● Çelësi kryesor: I' : '○ Çelësi kryesor: 0') : ed.power ? '● Nën tension' : '○ Pa tension';
    view.querySelector('#roomtop').innerHTML = `<span>${esc(hint)}</span><b class="${ed.power ? 'live' : ''}">${state}</b><small class="mobhint">Rrëshqite dhomën anash për ta parë të gjithë. Udhëzimet janë poshtë dhomës.</small>`;

    // footer: a message, or the device under the pointer / the selected one
    const shown = hoverComp !== null ? hoverComp : ed.sel;
    // mission 8: the replace button stays reachable while a message is shown
    const repBtn = shown !== null && shown !== undefined && canReplace && ed.comps[shown].kind === 'Lamp'
      ? `<button class="btn sm" data-act="replace" data-ci="${shown}">Ndërro ndriçuesin</button>` : '';
    if (toastMsg) {
      foot.className = `roomfoot msg ${toastMsg.kind}`;
      foot.innerHTML = `${icon(toastMsg.kind === 'ok' ? 'check' : toastMsg.kind === 'info' ? 'info' : 'warn')}<span>${esc(toastMsg.msg)}</span>${repBtn}`;
    } else if (shown !== null && shown !== undefined) {
      const c = ed.comps[shown], k = KIND[c.kind];
      foot.className = 'roomfoot dev';
      foot.innerHTML = `<span><b>${sch ? `${des[shown]} ` : ''}${esc(c.label)}</b> · ${esc(k.name)}</span>
        ${k.catalog ? `<a class="chip" href="#/katalogu/${k.catalog}">Shiko në Katalog</a><kbd>F1</kbd>` : ''}
        ${repBtn}`;
    } else {
      foot.className = 'roomfoot';
      foot.innerHTML = `<span>${touchMode ? 'Prek një pajisje për ta zgjedhur.' : "Kalo me miun mbi një pajisje (F1 = Katalogu). Kliko çelësat dhe siguresat për t'i ndezur ose fikur."}</span>`;
    }

    // toolbar state
    view.querySelectorAll('#wirepick button').forEach((b) => b.classList.toggle('on', ed.tool === 'wire' && ed.color === b.dataset.c));
    ['del', 'meter', 'tester'].forEach((t) => view.querySelector(`[data-t="${t}"]`).classList.toggle('on', ed.tool === t));
    view.querySelector('[data-t="undo"]').disabled = ed.undo.length === 0;
    view.querySelectorAll('[data-view]').forEach((b) => b.classList.toggle('on', b.dataset.view === viewMode));
    const lcd = view.querySelector('#lcd');
    // the display keeps its place in the toolbar (no layout shift); it is dimmed while no instrument is in use
    const instr = ed.tool === 'meter' || ed.tool === 'tester';
    lcd.className = `lcd ${instr ? '' : 'off'} ${instr && ed.reading && ed.reading.cls ? ed.reading.cls : ''}`;
    lcd.textContent = !instr ? '– – –' : ed.reading ? ed.reading.text : ed.tool === 'tester' ? '–' : ed.mmode === 'V' ? 'V~  – – –' : 'Ω  – – –';
    view.querySelectorAll('[data-mm]').forEach((b) => {
      b.classList.toggle('on', ed.tool === 'meter' && ed.mmode === b.dataset.mm);
      b.disabled = ed.tool !== 'meter';
    });
    const pw = view.querySelector('#power');
    pw.textContent = board ? (ed.power ? 'Fik çelësin kryesor' : 'Ndiz çelësin kryesor') : ed.power ? 'Ule siguresën' : 'Ngre siguresën';
    pw.classList.toggle('isup', ed.power);
    drawReport();
  };

  const drawReport = () => {
    const r = ed.report, box = view.querySelector('#report');
    if (!r) { box.innerHTML = ''; return; }
    const head = r.passed
      ? `<div class="note ok big">${stars(r.stars)}<span><b>Misioni u krye!</b>${r.stars < 3 ? ' Rregullo paralajmërimet për 3 yje.' : ''}</span></div>`
      : `<div class="note bad">${icon('cross')}<span><b>Instalimi ka gabime.</b> Rregulloji dhe kontrollo sërish.</span></div>`;
    box.innerHTML = head + `<ul class="findings">${r.items.map((f) => `<li class="${f.sev}">${icon(f.sev === 'err' ? 'cross' : f.sev === 'warn' ? 'warn' : 'check')}<span>${esc(f.text)}</span></li>`).join('')}</ul>
      ${r.passed && i + 1 < MISSIONS.length ? `<a class="btn primary wide" href="#/simulatori/${i + 2}">Misioni tjetër${icon('next')}</a>` : ''}`;
  };

  // ---------------------------------------------------- instruments
  const termName = (t) => `${ed.comps[t.c].label} ${KIND[ed.comps[t.c].kind].terms[t.t]}`;
  const measure = (t) => {
    if (ed.tool === 'tester') {
      const on = tester(ed.comps, ed.wires, srcLive(), t);
      ed.testMark = { ...t, on };
      ed.reading = { text: on ? '● ndizet' : '○ nuk ndizet', cls: on ? 'hot' : '' };
      say(on ? `Fazometri ndizet te ${termName(t)}: ky terminal ka fazë (230 V ndaj tokës).` : `Fazometri nuk ndizet te ${termName(t)}: nuk ka fazë. Kujdes: kjo nuk vërteton që neutrali ose toka janë në rregull.`, on ? 'warn' : 'info');
      return;
    }
    if (ed.probe.length !== 1) { ed.probe = [t]; ed.reading = null; return; }
    if (same(ed.probe[0], t)) return;
    ed.probe.push(t);
    const [a, b] = ed.probe;
    const live = srcLive();
    // terminals of the supply (before the main switch) are live whatever the main switch does
    const atSupply = [a, b].some((t) => ed.comps[t.c].kind === 'Supply');
    if (ed.mmode === 'V') {
      const r = live ? measureVoltage(ed.comps, ed.wires, live, a, b) : { v: 0, text: '0 V~', note: 'Instalimi është pa tension.' };
      ed.reading = { text: r.text, cls: r.v > 0 ? 'hot' : '' };
      const warnIn = atSupply && !ed.power && live ? ' Kujdes: hyrja para çelësit kryesor është gjithmonë nën tension!' : '';
      say(`${termName(a)} – ${termName(b)}: ${r.text}. ${r.note}${warnIn}`, r.v > 0 || warnIn ? 'warn' : 'info');
      return;
    }
    // ohmmeter: never on live parts (EN 50110: first isolate and verify that the circuit is dead)
    const pa = potentialAt(ed.comps, ed.wires, live, a), pb = potentialAt(ed.comps, ed.wires, live, b);
    if (pa === 'L' || pa === 'N' || pb === 'L' || pb === 'N') {
      ed.reading = { text: 'STOP', cls: 'danger' };
      say(atSupply
        ? 'RREZIK: Mos mat Ω/vazhdueshmëri nën tension 230 V~ te hyrja! Hyrja para çelësit kryesor është gjithmonë nën tension: këtu mat vetëm në V~.'
        : 'RREZIK: Mos mat Ω/vazhdueshmëri në një qark nën tension! Fik çelësin kryesor (ose ule siguresën), kontrollo në V~ që s\'ka tension, pastaj mat Ω.', 'bad');
      return;
    }
    const r = measureResistance(ed.comps, ed.wires, a, b);
    ed.reading = { text: `${r.text}${r.beep ? '  ♪ bip' : ''}`, cls: r.beep ? 'beep' : '' };
    // an insulation fault was found: select that luminaire, so "Ndërro ndriçuesin" stays in the footer
    if (r.r >= 8000 && r.r < Infinity) {
      const n = liveNets(ed.comps, ed.wires);
      const na = n.term(a.c, a.t), nb = n.term(b.c, b.t);
      const probed = [a.c, b.c].find((ci) => ed.comps[ci].fault);
      const onPath = ed.comps.findIndex((c, ci) => c.fault && [n.term(ci, 0), n.term(ci, 2)].some((x) => x === na || x === nb));
      const fault = probed !== undefined ? probed : onPath;
      if (fault >= 0) ed.sel = fault;
    }
    say(`${termName(a)} – ${termName(b)}: ${r.text}${r.beep ? ' (bip)' : ''}. ${r.note}`, r.r >= 8000 && r.r < Infinity ? 'bad' : 'info');
  };

  // ---------------------------------------------------- input
  const blocked = () => {
    if (ed.power) { say(board ? 'Fik çelësin kryesor para se të punosh me përçuesit!' : 'Ule siguresën para se të punosh me përçuesit!', 'bad'); return true; }
    return false;
  };

  const setPower = (on) => {
    ed.power = on;
    ed.tripped = false;
    ed.pending = null;
    ed.reading = null; ed.probe = []; ed.testMark = null;
    ed.mmode = on ? 'V' : 'R';
    syncMain();
    if (!ed.power) { say(board ? 'Çelësi kryesor u fik.' : 'Siguresa poshtë: instalimi është pa tension.', 'info'); return; }
    if (!protect()) say(board ? 'Çelësi kryesor u ndez: tabela është nën tension. Mos prek përçuesit!' : 'Siguresa lart: instalimi është nën tension. Mos prek përçuesit!', 'warn');
  };

  const toggleDevice = (ci) => {
    const c = ed.comps[ci];
    if (c.kind === 'Main') { setPower(!ed.power); return; }
    c.closed = !c.closed;
    ed.reading = null; ed.testMark = null;
    if (protect()) return;
    if (c.kind === 'RCD') say(c.closed ? 'FID-i u rikyç (I).' : 'FID-i u fik (0).', 'info');
    if (c.kind === 'MCB') say(`${c.label}: ${c.closed ? 'lart (I)' : 'poshtë (0)'}.`, 'info');
  };

  svg.addEventListener('pointermove', (e) => {
    touchMode = e.pointerType === 'touch';
    pointer = toWorld(e);
    findHover(pointer);
    draw();
  });
  svg.addEventListener('pointerleave', (e) => {
    if (touchMode) return;
    pointer = null; hoverTerm = null; hoverWire = null;
    // moving down to the footer keeps the hovered device, so its buttons (e.g. "Ndërro ndriçuesin") stay there
    if (!(e.relatedTarget && foot.contains(e.relatedTarget))) hoverComp = null;
    draw();
  });
  foot.addEventListener('pointerleave', (e) => {
    if (touchMode || hoverComp === null || (e.relatedTarget && svg.contains(e.relatedTarget))) return;
    hoverComp = null;
    draw();
  });
  svg.addEventListener('contextmenu', (e) => {
    if (ed.pending || ed.probe.length) { e.preventDefault(); ed.pending = null; ed.probe = []; draw(); }
  });
  svg.addEventListener('pointerup', (e) => {
    if (e.button !== 0) return;
    touchMode = e.pointerType !== 'mouse';
    const p = toWorld(e);
    if (!p) return;
    pointer = p;
    findHover(p);
    const dev = ed.comps.findIndex((c) => SWITCHING.includes(c.kind) && inRect(p, compRect(c)));
    if (hoverTerm && (ed.tool === 'meter' || ed.tool === 'tester')) {
      measure(hoverTerm);
    } else if (dev >= 0 && !hoverTerm) {
      ed.sel = dev;
      toggleDevice(dev);
    } else if (ed.tool === 'del') {
      if (hoverWire !== null && !blocked()) {
        edit();
        ed.wires.splice(hoverWire, 1);
        hoverWire = null;
      }
    } else if (hoverTerm && ed.tool === 'wire') {
      if (!blocked()) {
        const t = hoverTerm, a = ed.pending;
        if (!a) ed.pending = t;
        else if (a.c === t.c && a.t === t.t) ed.pending = null;
        else if (a.c === t.c) {
          ed.pending = t;
          say(`Dy terminale të së njëjtës pajisje nuk lidhen me njëri-tjetrin. Tani fillon nga terminali ${KIND[ed.comps[t.c].kind].terms[t.t]} – kliko terminalin në pajisjen tjetër.`, 'info');
        } else {
          const dup = ed.wires.some((w) => (same(w.a, a) && same(w.b, t)) || (same(w.a, t) && same(w.b, a)));
          if (!dup) { edit(); ed.wires.push({ a, b: t, color: ed.color }); }
          ed.pending = null;
        }
      }
    } else if (ed.comps.some((c) => inRect(p, compRect(c, 4)))) {
      ed.sel = ed.comps.findIndex((c) => inRect(p, compRect(c, 4)));
    } else {
      // a click on empty floor clears the selection, also after a "sticky" luminaire hover
      ed.pending = null;
      ed.sel = null;
      hoverComp = null;
    }
    draw();
  });

  view.querySelector('.toolbar').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.c) { ed.color = b.dataset.c; ed.tool = 'wire'; ed.probe = []; ed.reading = null; ed.testMark = null; }
    else if (['del', 'meter', 'tester'].includes(b.dataset.t)) {
      ed.tool = ed.tool === b.dataset.t ? 'wire' : b.dataset.t;
      ed.pending = null; ed.probe = []; ed.reading = null; ed.testMark = null;
      if (ed.tool === 'meter') ed.mmode = ed.power ? 'V' : 'R';
    } else if (b.dataset.mm) {
      if (ed.tool === 'meter') { ed.mmode = b.dataset.mm; ed.probe = []; ed.reading = null; }
    } else if (b.dataset.t === 'undo') {
      if (!blocked() && ed.undo.length) { ed.wires = ed.undo.pop(); ed.report = null; }
    } else if (b.dataset.t === 'reset') {
      Object.assign(ed, freshEditor(i));
      syncMain();
      say('Misioni filloi nga e para.', 'info');
    } else if (b.id === 'power') {
      setPower(!ed.power);
    } else if (b.id === 'check') {
      const r = check(ed.comps, ed.wires, m.goals);
      ed.report = r;
      if (r.passed) {
        say(`Misioni u krye! ${'★'.repeat(r.stars)}${'☆'.repeat(3 - r.stars)}`, 'ok');
        if (r.stars > store.data.stars[i]) { store.data.stars[i] = r.stars; store.save(); }
      } else {
        const ne = r.items.filter((f) => f.sev === 'err').length;
        say(`Instalimi ka ${ne} gabim(e). Shiko listën në panel.`, 'bad');
      }
      draw();
      if (window.matchMedia('(max-width: 1180px)').matches) view.querySelector('#report').scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    } else return;
    draw();
  });

  foot.addEventListener('click', (e) => {
    const b = e.target.closest('[data-act="replace"]');
    if (!b || blocked()) return;
    const c = ed.comps[Number(b.dataset.ci)];
    const had = !!c.fault;
    delete c.fault;
    say(had ? `${c.label} u ndërrua me një të ri. Izolimi tani është në rregull.` : `${c.label} u ndërrua, por nuk kishte defekt. Mat para se të ndërrosh.`, had ? 'ok' : 'warn');
  });

  view.querySelector('.viewseg').addEventListener('click', (e) => {
    const b = e.target.closest('[data-view]');
    if (!b) return;
    viewMode = b.dataset.view;
    draw();
  });

  const onKey = (e) => {
    if (e.key === 'Escape' && (ed.pending || ed.probe.length)) { ed.pending = null; ed.probe = []; ed.reading = null; draw(); }
    const k = hoverComp !== null ? hoverComp : ed.sel;
    if (e.key === 'F1' && k !== null && k !== undefined && KIND[ed.comps[k].kind].catalog) {
      e.preventDefault();
      go(`#/katalogu/${KIND[ed.comps[k].kind].catalog}`);
    }
  };
  window.addEventListener('keydown', onKey, true); // capture: runs before the global F1 → Ndihma
  draw();
  return () => { window.removeEventListener('keydown', onKey, true); clearTimeout(toastT); };
}

const same = (a, b) => a.c === b.c && a.t === b.t;
