// Simulatori: the room where you pull the conductors, switch the breaker on and check the work.
import { KIND, COLOR_NAME, termPos, liveNets, lampLit, hasPe, isShort, check, MISSIONS, ROADMAP } from './model.js';
import { store, esc, icon, stars } from './util.js';
import { go } from './nav.js';

const W = 1000, H = 640;
const WIRE = { L: '#8b4a1e', N: '#2368d6', PE: '#2e9e4f' };
const PE_Y = '#f2c618';
const editors = {}; // mission index → editor state, kept for this visit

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
  const road = ROADMAP.map(([t, s], i) => `<li class="${i === 0 ? 'now' : ''}"><span class="rn">${i + 1}</span><b>${esc(t)}</b><small>${esc(s)}</small>${i === 0 ? '<em>Tani</em>' : ''}</li>`).join('');
  const ms = MISSIONS.map((m, i) => {
    const open = unlocked(i);
    return `<a class="mission ${st[i] > 0 ? 'done' : ''} ${open ? '' : 'locked'}" ${open ? `href="#/simulatori/${i + 1}"` : 'aria-disabled="true"'}>
      <span class="mbody"><b>${esc(m.title)}</b><small>${esc(m.brief)}</small></span>
      <span class="mstat">${open ? stars(st[i]) : `${icon('lock')} E mbyllur`}</span></a>`;
  }).join('');
  view.innerHTML = `
    <header class="head">
      <h1>Simulatori</h1>
      <p class="lead">Një dhomë e vërtetë në plan: tërheq vetë përçuesit L, N dhe PE, ngre siguresën dhe e kontrollon punën si elektricist. Çdo mision i përfunduar hap tjetrin.</p>
    </header>
    <section class="block">
      <h2>Faza 1 – Lidhja e parë</h2>
      <div class="missions">${ms}</div>
    </section>
    <section class="block">
      <h2>Plani: 10 faza deri te elektricisti</h2>
      <p class="muted">Çdo fazë shton diçka të re. Fazat 2–10 vijnë në versionet e ardhshme.</p>
      <ol class="road">${road}</ol>
    </section>`;
}

// ---------------------------------------------------------------- mission editor

function freshEditor(i) {
  const m = MISSIONS[i];
  return {
    comps: m.comps.map((c) => ({ ...c })),
    wires: m.wires.map((w) => ({ a: { ...w.a }, b: { ...w.b }, color: w.color })),
    undo: [], color: 'L', tool: 'wire', pending: null, power: false, tripped: false, report: null,
  };
}

function mission(view, i) {
  const m = MISSIONS[i];
  const ed = (editors[i] = editors[i] || freshEditor(i));
  const kinds = [...new Set(m.comps.map((c) => c.kind))];
  const hasLamp = m.comps.some((c) => c.kind === 'Lamp');
  view.innerHTML = `
    <div class="edbar">
      <a class="crumb" href="#/simulatori">${icon('back')}Misionet</a>
      <span class="edtitle"><b>Faza 1</b> ${esc(m.title)}</span>
      <span class="edhint">F1 mbi një pajisje = shpjegimi i saj</span>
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
          <div class="acts">
            <button class="btn power" id="power"></button>
            <button class="btn primary" id="check">${icon('check')}Kontrollo</button>
          </div>
        </div>
        <div class="roomscroll"><svg id="svg" viewBox="0 0 ${W} ${H}" role="application" aria-label="Dhoma e instalimit"></svg></div>
        <div class="roomfoot" id="roomfoot" role="status" aria-live="polite"></div>
      </div>
      <aside class="edpanel">
        <div id="report"></div>
        <h1 class="mtitle">${esc(m.title)}</h1>
        <p class="muted">${esc(m.brief)}</p>
        <ol class="msteps">${m.steps.map((s) => `<li>${esc(s)}</li>`).join('')}</ol>
        <p class="note info">${icon('info')}<span>${esc(m.tip)}</span></p>
        ${hasLamp ? `<details class="classnote"><summary>Pse ndriçuesi ka tokë (PE), kur llamba LED nuk ka?</summary>
          <p>Llamba LED E27 vetë është e Klasës II: plastikë dhe izolim i dyfishtë, pa kontakt toke. Por ajo vendoset në një <b>ndriçues</b>. Në këtë dhomë ndriçuesi është metalik, pra i <b>Klasës I</b>: trupi i tij lidhet me PE, që nëse prishet izolimi, rryma të ikë nëpër tokë dhe siguresa ose FID-i të hidhet. Ndriçuesit e Klasës II (shenja ▣, dy katrorë njëri brenda tjetrit) nuk kanë terminal PE; atje përçuesi PE izolohet dhe lihet në kutinë e ndriçuesit.</p></details>` : ''}
        <h3>Pajisjet në këtë mision</h3>
        <div class="chips small">${kinds.map((k) => `<a class="chip" href="#/katalogu/${KIND[k].catalog}"><img src="../assets/katalog/${KIND[k].catalog}.jpg" alt="" loading="lazy">${esc(KIND[k].name)}</a>`).join('')}</div>
      </aside>
    </div>`;

  const svg = view.querySelector('#svg');
  const foot = view.querySelector('#roomfoot');
  let toastMsg = null;
  let hoverTerm = null, hoverWire = null, hoverComp = null, pointer = null, toastT = 0, touchMode = false;

  const say = (msg, kind) => {
    toastMsg = { msg, kind };
    clearTimeout(toastT);
    toastT = setTimeout(() => { toastMsg = null; draw(); }, 5000);
    draw();
  };
  const edit = () => { ed.undo.push(ed.wires.map((w) => ({ a: { ...w.a }, b: { ...w.b }, color: w.color }))); ed.report = null; };
  const powerCheck = () => {
    if (!ed.power) return;
    if (isShort(liveNets(ed.comps, ed.wires))) {
      ed.power = false;
      ed.tripped = true;
      say('Qark i shkurtër! Siguresa u hodh. Faza prek neutralin ose tokën.', 'bad');
    }
  };

  // ---------------------------------------------------- geometry
  const route = (a, b, color) => {
    const lane = { L: 34, N: 46, PE: 58 }[color];
    const y = Math.max(a[1], b[1]) + lane;
    return [a, [a[0], y], [b[0], y], b];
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
  const compRect = (c, grow = 0) => {
    const [w2, h2] = KIND[c.kind].size;
    return [c.x - w2 / 2 - grow, c.y - h2 / 2 - grow, w2 + 2 * grow, h2 + 2 * grow];
  };
  const inRect = (p, r) => p[0] >= r[0] && p[0] <= r[0] + r[2] && p[1] >= r[1] && p[1] <= r[1] + r[3];

  const findHover = (p) => {
    const s = scale();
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
        const r = route(termPos(ed.comps[w.a.c], w.a.t), termPos(ed.comps[w.b.c], w.b.t), w.color);
        for (let k = 0; k < 3; k++) {
          const d = segDist(p, r[k], r[k + 1]);
          if (d < bw) { bw = d; hoverWire = wi; }
        }
      });
    }
    const ci = ed.comps.findIndex((c) => inRect(p, compRect(c, 4)));
    hoverComp = ci >= 0 ? ci : null;
  };

  // ---------------------------------------------------- drawing
  const drawComp = (c, lit, pe) => {
    const [x, y, w2, h2] = compRect(c);
    const cx = c.x, cy = c.y;
    let s = '';
    if (c.kind === 'Panel') {
      s += `<rect x="${x}" y="${y}" width="${w2}" height="${h2}" rx="8" fill="#f2f3f1" stroke="#7d868c" stroke-width="2"/>`;
      const bw = w2 * 0.32, bh = h2 * 0.62, bx = cx - bw / 2, by = cy + 2 - bh / 2;
      s += `<rect x="${bx}" y="${by}" width="${bw}" height="${bh}" rx="4" fill="#fff" stroke="#9aa2a7"/>`;
      const lh = bh * 0.36, ly = cy + 2 + (ed.power ? -bh * 0.16 : bh * 0.16) - lh / 2;
      s += `<rect x="${cx - bw * 0.25}" y="${ly}" width="${bw * 0.5}" height="${lh}" rx="3" fill="${ed.power ? '#cf3b2c' : '#1e8a4c'}"/>`;
      s += `<text x="${cx}" y="${ly + lh / 2 + 4}" class="t-lev" text-anchor="middle">${ed.power ? 'I' : '0'}</text>`;
      s += `<text x="${cx}" y="${by + bh + 13}" class="t-s" text-anchor="middle">${ed.power ? 'lart (I)' : ed.tripped ? 'u hodh (0)' : 'poshtë (0)'}</text>`;
      s += `<text x="${x + 8}" y="${y + 17}" class="t-s">230 V</text><text x="${x + w2 - 8}" y="${y + 17}" class="t-s b" text-anchor="end">${m.breaker}</text>`;
    } else if (c.kind === 'JBox') {
      s += `<rect x="${x}" y="${y}" width="${w2}" height="${h2}" rx="10" fill="#dfe2e0" stroke="#8d969b" stroke-width="1.5"/>`;
      for (let k = 0; k < 5; k++) s += `<rect x="${x + 14 + k * 26}" y="${y + 12}" width="18" height="${h2 - 24}" rx="3" fill="#f39c3c" opacity=".9"/>`;
      s += `<text x="${cx}" y="${cy + 5}" class="t-m b" text-anchor="middle">WAGO</text>`;
    } else if (c.kind === 'Switch') {
      s += `<rect x="${x}" y="${y}" width="${w2}" height="${h2}" rx="8" fill="#fff" stroke="#9aa2a7" stroke-width="1.5"/>`;
      const rw = w2 * 0.55, rh = h2 * 0.55, rx = cx - rw / 2, ry = cy - rh / 2;
      s += `<rect x="${rx}" y="${ry}" width="${rw}" height="${rh}" rx="4" fill="#eef0ef" stroke="#c6cdd1"/>`;
      s += `<rect x="${rx}" y="${c.closed ? ry : cy}" width="${rw}" height="${rh / 2}" rx="4" fill="#c9cfd2"/>`;
      s += `<text x="${cx}" y="${y + h2 - 4}" class="t-s" text-anchor="middle">${c.closed ? 'I' : 'O'}</text>`;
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
      const led = !ed.power ? '#8a939e' : lit && pe ? '#1e8a4c' : lit ? '#f5a524' : '#cf3b2c';
      s += `<circle cx="${x + w2 - 9}" cy="${y + 10}" r="5" fill="${led}" class="${ed.power && lit && !pe ? 'blink' : ''}"/>`;
    }
    return s;
  };

  const draw = () => {
    const n = liveNets(ed.comps, ed.wires);
    const powered = ed.power;
    const lit = ed.comps.map((c, i) => powered && (c.kind === 'Lamp' || c.kind === 'Socket') && lampLit(n, i));
    const pe = ed.comps.map((c, i) => (c.kind === 'Lamp' || c.kind === 'Socket') && hasPe(n, i));
    const liveL = powered ? n.srcNet(0) : null;
    let s = `<defs><radialGradient id="lampglow"><stop offset="0" stop-color="#ffd36b" stop-opacity=".9"/><stop offset=".5" stop-color="#ffd36b" stop-opacity=".28"/><stop offset="1" stop-color="#ffd36b" stop-opacity="0"/></radialGradient>
      <pattern id="tiles" width="80" height="80" patternUnits="userSpaceOnUse" x="20" y="20"><rect width="80" height="80" fill="#fbfbfa"/><path d="M80 0V80M0 80H80" stroke="#eceeec" stroke-width="2"/></pattern></defs>`;
    // floor, walls, door, window
    s += `<rect x="20" y="20" width="960" height="600" fill="url(#tiles)"/>`;
    s += `<rect x="20" y="20" width="960" height="600" fill="none" stroke="#9aa3a8" stroke-width="12"/>`;
    s += `<line x1="270" y1="620" x2="370" y2="620" stroke="#fbfbfa" stroke-width="14"/>`;
    s += `<path d="M270 620 V520 A100 100 0 0 1 370 620" fill="none" stroke="#b5bcc0" stroke-width="2"/>`;
    s += `<text x="320" y="602" class="t-s" text-anchor="middle">dera</text>`;
    s += `<line x1="700" y1="20" x2="860" y2="20" stroke="#9cc9e8" stroke-width="8"/><text x="780" y="44" class="t-s" text-anchor="middle">dritarja</text>`;
    // wires
    ed.wires.forEach((w, wi) => {
      const r = route(termPos(ed.comps[w.a.c], w.a.t), termPos(ed.comps[w.b.c], w.b.t), w.color);
      const hl = hoverWire === wi;
      const ww = hl ? 7.5 : 5;
      s += `<polyline points="${pts(r)}" fill="none" stroke="rgba(23,32,44,.28)" stroke-width="${ww + 2.5}" stroke-linejoin="round"/>`;
      s += `<polyline points="${pts(r)}" fill="none" stroke="${WIRE[w.color]}" stroke-width="${ww}" stroke-linejoin="round"/>`;
      if (w.color === 'PE') s += `<polyline points="${pts(r)}" fill="none" stroke="${PE_Y}" stroke-width="${ww}" stroke-dasharray="8 8" stroke-linejoin="round"/>`;
      if (hl) s += `<polyline points="${pts(r)}" fill="none" stroke="#cf3b2c" stroke-width="1.6" stroke-dasharray="4 3"/>`;
      if (liveL !== null && n.find(n.node(w.a)) === liveL) s += `<polyline class="flow" points="${pts(r)}" fill="none" stroke="#ffd36b" stroke-width="3.2" stroke-linecap="round" stroke-dasharray="0.1 24"/>`;
    });
    // components and terminals
    ed.comps.forEach((c, ci) => {
      const [x, y, w2, h2] = compRect(c);
      s += `<g class="comp ${c.kind === 'Switch' ? 'sw' : ''}">${drawComp(c, lit[ci], pe[ci])}</g>`;
      s += `<text x="${c.x}" y="${y - 8}" class="t-l" text-anchor="middle">${esc(c.label)}</text>`;
      KIND[c.kind].terms.forEach((name, t) => {
        const [tx2, ty] = termPos(c, t);
        const hot = (hoverTerm && hoverTerm.c === ci && hoverTerm.t === t) || (ed.pending && ed.pending.c === ci && ed.pending.t === t);
        const fill = c.kind === 'JBox' ? '#e4e1da' : name === 'L' ? WIRE.L : name === 'N' ? WIRE.N : name === 'PE' ? WIRE.PE : '#e4e1da';
        s += `<line x1="${tx2}" y1="${y + h2}" x2="${tx2}" y2="${ty}" stroke="#b5bcc0" stroke-width="1.5"/>`;
        s += `<circle cx="${tx2}" cy="${ty}" r="${hot ? 9.5 : 7}" fill="${fill}" stroke="${hot ? '#f5a524' : '#17202c'}" stroke-width="${hot ? 3 : 1.2}"/>`;
        s += `<text x="${tx2}" y="${ty + 24}" class="t-t" text-anchor="middle">${name}</text>`;
      });
    });
    // wire being drawn
    if (ed.pending && pointer) {
      const a = termPos(ed.comps[ed.pending.c], ed.pending.t);
      s += `<line x1="${a[0]}" y1="${a[1]}" x2="${pointer[0]}" y2="${pointer[1]}" stroke="${WIRE[ed.color]}" stroke-width="5" stroke-linecap="round" opacity=".6" stroke-dasharray="${ed.color === 'PE' ? '10 6' : 'none'}"/>`;
    }
    svg.innerHTML = s;

    // top line, device strip, panel state
    const hint = ed.tool === 'del' ? 'Mjeti: FSHI – kliko mbi një përçues për ta hequr'
      : ed.pending ? 'Tani kliko terminalin e dytë (Esc ose klik i djathtë = anulo)'
      : `Mjeti: përçues ${COLOR_NAME[ed.color]} – kliko një terminal për të filluar`;
    view.querySelector('#roomtop').innerHTML = `<span>${esc(hint)}</span><b class="${powered ? 'live' : ''}">${powered ? '● Nën tension' : '○ Pa tension'}</b><small class="mobhint">Rrëshqite dhomën anash për ta parë të gjithë. Udhëzimet janë poshtë dhomës.</small>`;
    view.querySelector('#svg').classList.toggle('deltool', ed.tool === 'del');

    if (toastMsg) {
      foot.className = `roomfoot msg ${toastMsg.kind}`;
      foot.innerHTML = `${icon(toastMsg.kind === 'ok' ? 'check' : toastMsg.kind === 'info' ? 'info' : 'warn')}<span>${esc(toastMsg.msg)}</span>`;
    } else if (hoverComp !== null) {
      const k = ed.comps[hoverComp].kind;
      foot.className = 'roomfoot dev';
      foot.innerHTML = `<span>${esc(KIND[k].name)}</span><a class="chip" href="#/katalogu/${KIND[k].catalog}">Shiko në Katalog</a><kbd>F1</kbd>`;
    } else {
      foot.className = 'roomfoot';
      foot.innerHTML = `<span>${touchMode ? 'Prek një pajisje për ta parë në Katalog.' : 'Kalo me miun mbi një pajisje dhe shtyp F1 për ta parë në Katalog.'}</span>`;
    }

    view.querySelectorAll('#wirepick button').forEach((b) => b.classList.toggle('on', ed.tool === 'wire' && ed.color === b.dataset.c));
    view.querySelector('[data-t="del"]').classList.toggle('on', ed.tool === 'del');
    view.querySelector('[data-t="undo"]').disabled = ed.undo.length === 0;
    const pw = view.querySelector('#power');
    pw.textContent = powered ? 'Ule siguresën' : 'Ngre siguresën';
    pw.classList.toggle('isup', powered);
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

  // ---------------------------------------------------- input
  const blocked = () => {
    if (ed.power) { say('Ule siguresën para se të punosh me përçuesit!', 'bad'); return true; }
    return false;
  };

  svg.addEventListener('pointermove', (e) => {
    touchMode = e.pointerType === 'touch';
    pointer = toWorld(e);
    findHover(pointer);
    draw();
  });
  svg.addEventListener('pointerleave', () => {
    if (touchMode) return;
    pointer = null; hoverTerm = null; hoverWire = null; hoverComp = null;
    draw();
  });
  svg.addEventListener('contextmenu', (e) => {
    if (ed.pending) { e.preventDefault(); ed.pending = null; draw(); }
  });
  svg.addEventListener('pointerup', (e) => {
    if (e.button !== 0) return;
    touchMode = e.pointerType !== 'mouse';
    const p = toWorld(e);
    if (!p) return;
    pointer = p;
    findHover(p);
    const sw = ed.comps.findIndex((c) => c.kind === 'Switch' && inRect(p, compRect(c)));
    if (sw >= 0 && !hoverTerm) {
      ed.comps[sw].closed = !ed.comps[sw].closed;
      powerCheck();
    } else if (ed.tool === 'del') {
      if (hoverWire !== null && !blocked()) {
        edit();
        ed.wires.splice(hoverWire, 1);
        hoverWire = null;
      }
    } else if (hoverTerm) {
      if (!blocked()) {
        const t = hoverTerm, a = ed.pending;
        if (!a) ed.pending = t;
        else if (a.c === t.c && a.t === t.t) ed.pending = null;
        else if (a.c === t.c) {
          ed.pending = t;
          say(`Dy terminale të së njëjtës pajisje nuk lidhen me njëri-tjetrin. Tani fillon nga terminali ${KIND[ed.comps[t.c].kind].terms[t.t]} – kliko terminalin në pajisjen tjetër.`, 'info');
        }
        else {
          const dup = ed.wires.some((w) => (same(w.a, a) && same(w.b, t)) || (same(w.a, t) && same(w.b, a)));
          if (!dup) { edit(); ed.wires.push({ a, b: t, color: ed.color }); }
          ed.pending = null;
        }
      }
    } else if (hoverComp === null) {
      ed.pending = null;
    }
    draw();
  });

  view.querySelector('.toolbar').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.c) { ed.color = b.dataset.c; ed.tool = 'wire'; }
    else if (b.dataset.t === 'del') { ed.tool = ed.tool === 'del' ? 'wire' : 'del'; ed.pending = null; }
    else if (b.dataset.t === 'undo') {
      if (!blocked() && ed.undo.length) { ed.wires = ed.undo.pop(); ed.report = null; }
    } else if (b.dataset.t === 'reset') {
      Object.assign(ed, freshEditor(i));
      say('Misioni filloi nga e para.', 'info');
    } else if (b.id === 'power') {
      ed.power = !ed.power;
      ed.tripped = false;
      ed.pending = null;
      if (ed.power) {
        powerCheck();
        if (ed.power) say('Siguresa lart: instalimi është nën tension. Mos prek përçuesit!', 'warn');
      }
    } else if (b.id === 'check') {
      const r = check(ed.comps, ed.wires, m.goals);
      ed.report = r;
      if (r.passed) {
        say(`Misioni u krye! ${'★'.repeat(r.stars)}${'☆'.repeat(3 - r.stars)}`, 'ok');
        if (r.stars > store.data.stars[i]) { store.data.stars[i] = r.stars; store.save(); }
      } else {
        const ne = r.items.filter((f) => f.sev === 'err').length;
        say(`Instalimi ka ${ne} gabim(e). Shiko listën poshtë butonit.`, 'bad');
      }
      draw();
      if (window.matchMedia('(max-width: 980px)').matches) view.querySelector('#report').scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    } else return;
    draw();
  });

  const onKey = (e) => {
    if (e.key === 'Escape' && ed.pending) { ed.pending = null; draw(); }
    if (e.key === 'F1' && hoverComp !== null) {
      e.preventDefault();
      go(`#/katalogu/${KIND[ed.comps[hoverComp].kind].catalog}`);
    }
  };
  window.addEventListener('keydown', onKey, true); // capture: runs before the global F1 → Ndihma
  draw();
  return () => { window.removeEventListener('keydown', onKey, true); clearTimeout(toastT); };
}

const same = (a, b) => a.c === b.c && a.t === b.t;
