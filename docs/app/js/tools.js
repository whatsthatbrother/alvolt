// Veglat: engineering calculators for household installations.
// Voltage drop: IEC 60364-5-52 Annex G. Current-carrying capacity: IEC 60364-5-52 Tables B.52.2 and B.52.4
// (PVC, copper, 30 °C, one circuit). Conductor colours: HD 308 S2 / EN 60445.
import { esc, icon } from './util.js';
import { go } from './nav.js';

const f = (v, d = 2) => (Number.isFinite(v) ? v.toFixed(d).replace('.', ',') : '–');
// an input value as typed, without trailing zeros: 40 → "40", 40,5 → "40,5", 2,5 → "2,5"
const fin = (v) => (Number.isFinite(v) ? String(Number(v.toFixed(3))).replace('.', ',') : '–');
const num = (s) => {
  const v = Number(String(s).trim().replace(/\s/g, '').replace(',', '.'));
  return Number.isFinite(v) ? v : NaN;
};

const TOOLS = [
  { id: 'renia', title: 'Rënia e tensionit', sub: 'ΔU në volt dhe në %, 1-fazor ose 3-fazor, bakër ose alumin, me kufijtë 3 % dhe 5 %.', render: dropTool },
  { id: 'kablloja', title: 'Kablloja dhe siguresa', sub: 'Nga fuqia, gjatësia dhe mënyra e shtrimit: seksioni i kabllos dhe siguresa automatike.', render: sizingTool },
  { id: 'ohm', title: 'Ligji i Ohmit dhe fuqia', sub: 'Shkruaj dy nga U, I, R, P dhe merr të tjerat, me formulën e përdorur.', render: ohmTool },
  { id: 'ngjyrat', title: 'Ngjyrat e përçuesve', sub: 'Çfarë do të thotë çdo ngjyrë sot, dhe çfarë mund të gjesh në instalimet e vjetra.', render: colourTool },
];

export function render(view, parts) {
  const t = TOOLS.find((x) => x.id === parts[0]);
  if (parts[0] && !t) { go('#/veglat'); return; }
  if (!t) {
    view.innerHTML = `
      <header class="head"><h1>Veglat</h1>
        <p class="lead">Kalkulatorë që i përdor një elektricist: llogaritjet bëhen sipas standardeve IEC dhe të tregojnë edhe formulën, që ta kuptosh dhe jo vetëm ta kopjosh.</p></header>
      <div class="toolgrid">${TOOLS.map((x) => `<a class="toolcard" href="#/veglat/${x.id}"><b>${esc(x.title)}</b><span>${esc(x.sub)}</span>${icon('next')}</a>`).join('')}</div>
      <p class="note warn">${icon('warn')}<span>Rezultatet janë për të mësuar dhe për një vlerësim të parë. Projekti i një instalimi të vërtetë bëhet dhe nënshkruhet nga një inxhinier ose elektricist i licencuar.</span></p>`;
    return;
  }
  view.innerHTML = `<a class="crumb" href="#/veglat">${icon('back')}Veglat</a>
    <header class="head"><h1>${esc(t.title)}</h1><p class="lead">${esc(t.sub)}</p></header><div id="tool"></div>`;
  return t.render(view.querySelector('#tool'));
}

// ---------------------------------------------------------------- shared form helpers

const seg = (name, opts, value) => `<div class="seg" data-name="${name}" role="radiogroup">${opts.map(([v, l]) => `<button type="button" role="radio" data-v="${v}" aria-checked="${v === value}" class="${v === value ? 'on' : ''}">${l}</button>`).join('')}</div>`;
const field = (name, label, value, unit, hint = '') => `<label class="fld"><span>${label}</span><span class="inp"><input name="${name}" inputmode="decimal" autocomplete="off" value="${value}"><em>${unit}</em></span>${hint ? `<small>${hint}</small>` : ''}</label>`;
const select = (name, label, opts, value) => `<label class="fld"><span>${label}</span><select name="${name}">${opts.map(([v, l]) => `<option value="${v}" ${String(v) === String(value) ? 'selected' : ''}>${l}</option>`).join('')}</select></label>`;

function bindForm(el, state, compute) {
  el.addEventListener('input', (e) => {
    if (e.target.name) { state[e.target.name] = e.target.value; compute(); }
  });
  el.addEventListener('change', (e) => {
    if (e.target.name) { state[e.target.name] = e.target.value; compute(); }
  });
  el.addEventListener('click', (e) => {
    const b = e.target.closest('.seg button');
    if (!b) return;
    const g = b.parentElement;
    state[g.dataset.name] = b.dataset.v;
    g.querySelectorAll('button').forEach((x) => { x.classList.toggle('on', x === b); x.setAttribute('aria-checked', String(x === b)); });
    compute();
  });
}

// ---------------------------------------------------------------- 1. voltage drop (IEC 60364-5-52, Annex G)

const RHO = { cu: 0.0225, al: 0.036 }; // Ω·mm²/m at service temperature (1,25 × ρ at 20 °C)
const LAMBDA = 0.08e-3; // Ω/m
const SECTIONS = [1.5, 2.5, 4, 6, 10, 16, 25, 35, 50, 70, 95];

function current(phase, P, cos) {
  return phase === '3' ? P / (Math.sqrt(3) * 400 * cos) : P / (230 * cos);
}
function drop(phase, mat, L, S, I, cos) {
  const b = phase === '3' ? 1 : 2;
  const sin = Math.sqrt(Math.max(0, 1 - cos * cos));
  const dU = b * (RHO[mat] * (L / S) * cos + LAMBDA * L * sin) * I;
  return { dU, pct: (100 * dU) / 230, b, sin };
}

function dropTool(el) {
  const st = { phase: '1', mat: 'cu', L: '25', S: '2.5', mode: 'P', load: '3000', cos: '1', use: 'other' };
  el.innerHTML = `<div class="tool">
    <form class="panel tform" onsubmit="return false">
      <div class="fld"><span>Sistemi</span>${seg('phase', [['1', '1-fazor 230 V'], ['3', '3-fazor 400 V']], st.phase)}</div>
      <div class="fld"><span>Materiali</span>${seg('mat', [['cu', 'Bakër (Cu)'], ['al', 'Alumin (Al)']], st.mat)}</div>
      ${field('L', 'Gjatësia e kabllos (një drejtim)', st.L, 'm')}
      ${select('S', 'Seksioni', SECTIONS.map((s) => [s, `${String(s).replace('.', ',')} mm²`]), st.S)}
      <div class="fld"><span>Ngarkesa</span>${seg('mode', [['P', 'Fuqia (W)'], ['I', 'Rryma (A)']], st.mode)}</div>
      ${field('load', 'Vlera', st.load, '<span data-unit>W</span>')}
      ${field('cos', 'cos φ', st.cos, '', '1 për ngrohës dhe llamba me fije; rreth 0,8–0,9 për motorë')}
      <div class="fld"><span>Përdorimi</span>${seg('use', [['light', 'Ndriçim (≤ 3 %)'], ['other', 'Priza, pajisje (≤ 5 %)']], st.use)}</div>
    </form>
    <div class="panel tres" id="res" aria-live="polite"></div>
  </div>
  <p class="muted small">Formula dhe kufijtë: IEC 60364-5-52, Shtojca G (Tabela G.52.1) për instalime të furnizuara drejtpërdrejt nga rrjeti publik i tensionit të ulët. Me burim privat kufijtë janë 6 % dhe 8 %. ρ<sub>1</sub> = 1,25 × ρ<sub>20</sub>; λ = 0,08 mΩ/m kur nuk dihet.</p>`;
  const res = el.querySelector('#res');
  const compute = () => {
    el.querySelector('[data-unit]').textContent = st.mode === 'P' ? 'W' : 'A';
    const L = num(st.L), S = num(st.S), v = num(st.load), cos = num(st.cos);
    if (!(L > 0 && S > 0 && v > 0 && cos > 0 && cos <= 1)) {
      res.innerHTML = `<p class="note warn">${icon('warn')}<span>Shkruaj vlera pozitive: gjatësinë, ngarkesën dhe cos φ mes 0 dhe 1.</span></p>`;
      return;
    }
    const I = st.mode === 'P' ? current(st.phase, v, cos) : v;
    const r = drop(st.phase, st.mat, L, S, I, cos);
    const lim = st.use === 'light' ? 3 : 5;
    const okk = r.pct <= lim;
    // smallest section that meets the limit: S ≥ b·ρ·L·cosφ·I / (ΔUmax − b·λ·L·sinφ·I)
    const dUmax = (lim / 100) * 230;
    const denom = dUmax - r.b * LAMBDA * L * r.sin * I;
    const sNeed = denom > 0 ? (r.b * RHO[st.mat] * L * cos * I) / denom : Infinity;
    const sStd = SECTIONS.find((s) => s >= sNeed - 1e-9);
    res.innerHTML = `
      <div class="big3"><span><small>Rryma I<sub>B</sub></small><b>${f(I, 2)} A</b></span><span><small>Rënia ΔU</small><b>${f(r.dU, 2)} V</b></span><span class="${okk ? 'okv' : 'badv'}"><small>ΔU %</small><b>${f(r.pct, 2)} %</b></span></div>
      <p class="note ${okk ? 'ok' : 'bad'}">${icon(okk ? 'check' : 'warn')}<span>${okk ? `Brenda kufirit ${lim} % për ${st.use === 'light' ? 'ndriçim' : 'priza dhe pajisje'}.` : (r.pct >= 100
        ? `Tensioni në ngarkesë: 0 V (e pamundur fizikisht — ΔU % ≥ 100 %, zvogëlo gjatësinë ose rrit seksionin e kabllos!)`
        : `Mbi kufirin ${lim} %. Pajisjet marrin vetëm ${f(230 - r.dU, 1)} V në vend të 230 V.`)}</span></p>
      ${!okk ? `<p>Seksioni më i vogël që e plotëson kufirin: <b>${sStd ? `${String(sStd).replace('.', ',')} mm²` : 'mbi 95 mm² – shkurto linjën ose ndaje ngarkesën'}</b>${sStd ? ` (llogaritur ${f(sNeed, 2)} mm²)` : ''}.</p>` : ''}
      ${st.phase === '3' ? `<p class="muted small">Në 3-fazor ΔU është rënia faze–neutral (krahasuar me 230 V). Mes dy fazave: √3 × ${f(r.dU, 2)} = ${f(Math.sqrt(3) * r.dU, 2)} V.</p>` : ''}
      <h3>Llogaritja</h3>
      <div class="formula">ΔU = b · (ρ<sub>1</sub> · L / S · cos φ + λ · L · sin φ) · I<sub>B</sub></div>
      <div class="formula sub">= ${r.b} · (${f(RHO[st.mat], 4)} · ${fin(L)} / ${fin(S)} · ${f(cos, 2)} + 0,00008 · ${fin(L)} · ${f(r.sin, 2)}) · ${f(I, 2)} = <b>${f(r.dU, 2)} V</b></div>
      <div class="formula sub">ΔU % = 100 · ΔU / 230 = <b>${f(r.pct, 2)} %</b></div>
      <p class="muted small">b = 2 për 1-fazor (shkon dhe kthehet), b = 1 për 3-fazor të balancuar. ${st.mode === 'P' ? (st.phase === '3' ? 'I = P / (√3 · 400 · cos φ).' : 'I = P / (230 · cos φ).') : ''}</p>`;
  };
  bindForm(el, st, compute);
  compute();
}

// ---------------------------------------------------------------- 2. cable and breaker (IEC 60364-5-52)

const IZ_SIZES = [1.5, 2.5, 4, 6, 10, 16, 25];
// PVC insulated copper, multi-core cable, 30 °C, current-carrying capacity in A
const IZ = {
  2: { A2: [14, 18.5, 25, 32, 43, 57, 75], B2: [16.5, 23, 30, 38, 52, 69, 90], C: [19.5, 27, 36, 46, 63, 85, 112] }, // Table B.52.2
  3: { A2: [13, 17.5, 23, 29, 39, 52, 68], B2: [15, 20, 27, 34, 46, 62, 80], C: [17.5, 24, 32, 41, 57, 76, 96] }, // Table B.52.4
};
const MCB = [6, 10, 13, 16, 20, 25, 32, 40, 50, 63];
const METHODS = {
  A2: 'A2 – kabllo në gyp, brenda murit me izolim termik',
  B2: 'B2 – kabllo në gyp, në mur ose nën suva',
  C: 'C – kabllo direkt në mur ose nën suva, pa gyp',
};

function sizingTool(el) {
  const st = { use: 'socket', phase: '1', P: '3500', cos: '1', L: '20', method: 'B2' };
  el.innerHTML = `<div class="tool">
    <form class="panel tform" onsubmit="return false">
      <div class="fld"><span>Qarku</span>${seg('use', [['light', 'Ndriçim'], ['socket', 'Priza'], ['fixed', 'Pajisje fikse']], st.use)}</div>
      <div class="fld"><span>Sistemi</span>${seg('phase', [['1', '1-fazor 230 V'], ['3', '3-fazor 400 V']], st.phase)}</div>
      ${field('P', 'Fuqia e qarkut', st.P, 'W')}
      ${field('cos', 'cos φ', st.cos, '')}
      ${field('L', 'Gjatësia e kabllos', st.L, 'm')}
      ${select('method', 'Mënyra e shtrimit (IEC 60364-5-52)', Object.entries(METHODS), st.method)}
    </form>
    <div class="panel tres" id="res" aria-live="polite"></div>
  </div>
  <p class="muted small">Kapacitetet I<sub>z</sub>: IEC 60364-5-52, Tabelat B.52.2 (2 përçues me ngarkesë) dhe B.52.4 (3 përçues me ngarkesë), izolim PVC, bakër, 30 °C. Nuk janë llogaritur faktorët e korrigjimit për temperaturë më të lartë ose për kabllo të grupuara – atëherë kapaciteti bie dhe seksioni duhet të jetë më i madh.</p>`;
  const res = el.querySelector('#res');
  const compute = () => {
    const P = num(st.P), cos = num(st.cos), L = num(st.L);
    if (!(P > 0 && cos > 0 && cos <= 1 && L > 0)) {
      res.innerHTML = `<p class="note warn">${icon('warn')}<span>Shkruaj fuqinë, gjatësinë dhe cos φ mes 0 dhe 1.</span></p>`;
      return;
    }
    const Ib = current(st.phase, P, cos);
    const minIn = st.use === 'light' ? 10 : st.use === 'socket' ? 16 : 0;
    const In = MCB.find((x) => x >= Ib && x >= minIn);
    if (!In) { res.innerHTML = `<p class="note bad">${icon('warn')}<span>Rryma ${f(Ib, 1)} A është mbi 63 A – jashtë këtij kalkulatori. Ndaje ngarkesën ose përdor 3-fazor.</span></p>`; return; }
    const loaded = st.phase === '3' ? 3 : 2;
    const col = IZ[loaded][st.method];
    const minS = st.use === 'socket' ? 2.5 : 1.5;
    let k = IZ_SIZES.findIndex((s, i) => s >= minS && col[i] >= In);
    if (k < 0) { res.innerHTML = `<p class="note bad">${icon('warn')}<span>Asnjë seksion deri 25 mm² nuk mban ${In} A me këtë mënyrë shtrimi.</span></p>`; return; }
    const kIz = k;
    const lim = st.use === 'light' ? 3 : 5;
    let r = drop(st.phase, 'cu', L, IZ_SIZES[k], Ib, cos);
    while (r.pct > lim && k < IZ_SIZES.length - 1) { k++; r = drop(st.phase, 'cu', L, IZ_SIZES[k], Ib, cos); }
    const S = IZ_SIZES[k], Iz = col[k];
    const cores = st.phase === '3' ? 5 : 3;
    const curve = st.use === 'fixed' && cos < 0.95 ? 'C' : 'B';
    const ok3 = r.pct <= lim;
    res.innerHTML = `
      <p class="kicker">Rekomandimi</p>
      <div class="reco"><span><small>Kablloja</small><b>NYM-J ${cores}×${String(S).replace('.', ',')} mm²</b></span><span><small>Siguresa</small><b>${curve}${In}</b></span>${st.use === 'socket' ? '<span><small>Mbrojtje shtesë</small><b>FID 30 mA</b></span>' : ''}</div>
      <ul class="checks">
        <li class="chk-ok">${icon('check')}<span>I<sub>B</sub> ≤ I<sub>n</sub> ≤ I<sub>z</sub>: ${f(Ib, 1)} A ≤ ${In} A ≤ ${f(Iz, 1)} A</span></li>
        <li class="chk-ok">${icon('check')}<span>I<sub>2</sub> = 1,45 · I<sub>n</sub> = ${f(1.45 * In, 1)} A ≤ 1,45 · I<sub>z</sub> = ${f(1.45 * Iz, 1)} A (vlen vetvetiu për siguresat automatike)</span></li>
        <li class="${ok3 ? 'chk-ok' : 'chk-bad'}">${icon(ok3 ? 'check' : 'warn')}<span>Rënia e tensionit në ${fin(L)} m: ${f(r.pct, 2)} % ${ok3 ? '≤' : '>'} ${lim} %</span></li>
      </ul>
      ${k > kIz ? `<p class="note info">${icon('info')}<span>Nga rryma mjafton ${String(IZ_SIZES[kIz]).replace('.', ',')} mm², por për shkak të gjatësisë u zgjodh ${String(S).replace('.', ',')} mm² që rënia e tensionit të mbetet nën ${lim} %.</span></p>` : ''}
      ${!ok3 ? `<p class="note bad">${icon('warn')}<span>Edhe me 25 mm² rënia mbetet mbi ${lim} %. Shkurto linjën ose ndaje qarkun.</span></p>` : ''}
      ${st.use === 'socket' ? `<p class="muted small">Prizat për përdorim të përgjithshëm duhet të kenë mbrojtje shtesë me FID ≤ 30 mA (IEC 60364-4-41, 411.3.3). Siguresa B16 për priza 16 A edhe kur ngarkesa është më e vogël.</p>` : ''}
      ${curve === 'C' ? `<p class="muted small">Për motorë me rrymë të madhe ndezjeje zgjidhet zakonisht kurba C, që siguresa të mos hidhet në start.</p>` : ''}
      <h3>Hapat</h3>
      <ol class="steps-calc">
        <li>Rryma e qarkut: I<sub>B</sub> = ${st.phase === '3' ? 'P / (√3 · 400 · cos φ)' : 'P / (230 · cos φ)'} = ${f(Ib, 2)} A</li>
        <li>Siguresa: madhësia standarde e parë ≥ I<sub>B</sub>${minIn ? ` (minimumi ${minIn} A për ${st.use === 'light' ? 'ndriçim' : 'priza'})` : ''} → <b>${In} A</b></li>
        <li>Kablloja: seksioni i parë me I<sub>z</sub> ≥ I<sub>n</sub> për mënyrën ${st.method}, ${loaded} përçues me ngarkesë → <b>${String(IZ_SIZES[kIz]).replace('.', ',')} mm²</b> (I<sub>z</sub> = ${f(col[kIz], 1)} A)</li>
        <li>Kontrolli i rënies së tensionit (Shtojca G) → <b>${String(S).replace('.', ',')} mm²</b>, ΔU = ${f(r.pct, 2)} %</li>
      </ol>`;
  };
  bindForm(el, st, compute);
  compute();
}

// ---------------------------------------------------------------- 3. Ohm's law and power

const QUANT = { U: ['Tensioni U', 'V'], I: ['Rryma I', 'A'], R: ['Rezistenca R (Z)', 'Ω'], P: ['Fuqia P', 'W'] };

function ohmTool(el) {
  const st = { U: '230', I: '', R: '', P: '2000', cos: '1' };
  el.innerHTML = `<div class="tool">
    <form class="panel tform" id="ohmf" onsubmit="return false">
      <p class="muted small">Shkruaj saktësisht dy nga katër vlerat. Fushat e tjera lëri bosh.</p>
      ${Object.entries(QUANT).map(([k, [l, u]]) => field(k, l, st[k], u)).join('')}
      ${field('cos', 'cos φ', st.cos, '', '1 për ngrohës dhe llamba me fije. Me cos φ &lt; 1, R është impedanca Z dhe P = U · I · cos φ.')}
      <div class="row"><button type="button" class="btn ghost" data-clear>${icon('reset')}Pastro</button></div>
    </form>
    <div class="panel tres"><div id="wheel"></div><div id="res" aria-live="polite"></div></div>
  </div>`;
  const res = el.querySelector('#res'), wheel = el.querySelector('#wheel');
  const compute = () => {
    const vals = Object.fromEntries(Object.keys(QUANT).map((k) => [k, st[k] === '' ? NaN : num(st[k])]));
    const given = Object.keys(QUANT).filter((k) => Number.isFinite(vals[k]));
    const c = num(st.cos);
    let out = null, steps = [];
    if (given.length === 2 && given.every((k) => vals[k] > 0) && c > 0 && c <= 1) {
      let { U, I, R, P } = vals;
      const pair = given.join('');
      const cs = c === 1 ? '' : ` · ${f(c, 2)}`;
      if (pair === 'UI') steps = [];
      else if (pair === 'UR') { I = U / R; steps.push(`I = U / R = ${f(U, 2)} / ${f(R, 2)} = ${f(I, 3)} A`); }
      else if (pair === 'UP') { I = P / (U * c); steps.push(c === 1 ? `I = P / U = ${f(P, 1)} / ${f(U, 1)} = ${f(I, 3)} A` : `I = P / (U · cos φ) = ${f(P, 1)} / (${f(U, 1)}${cs}) = ${f(I, 3)} A`); }
      else if (pair === 'IR') { U = I * R; steps.push(`U = I · R = ${f(I, 3)} · ${f(R, 2)} = ${f(U, 2)} V`); }
      else if (pair === 'IP') { U = P / (I * c); steps.push(c === 1 ? `U = P / I = ${f(P, 1)} / ${f(I, 3)} = ${f(U, 2)} V` : `U = P / (I · cos φ) = ${f(P, 1)} / (${f(I, 3)}${cs}) = ${f(U, 2)} V`); }
      else if (pair === 'RP') { I = Math.sqrt(P / (R * c)); U = I * R; steps.push(c === 1 ? `I = √(P / R) = √(${f(P, 1)} / ${f(R, 2)}) = ${f(I, 3)} A` : `I = √(P / (Z · cos φ)) = √(${f(P, 1)} / ${f(R * c, 2)}) = ${f(I, 3)} A`, `U = I · R = ${f(I, 3)} · ${f(R, 2)} = ${f(U, 2)} V`); }
      if (!pair.includes('R')) { R = U / I; steps.push(`R = U / I = ${f(U, 2)} / ${f(I, 3)} = ${f(R, 2)} Ω`); }
      if (!pair.includes('P')) { P = U * I * c; steps.push(`P = U · I${c === 1 ? '' : ' · cos φ'} = ${f(U, 2)} · ${f(I, 3)}${cs} = ${f(P, 1)} W`); }
      out = { U, I, R, P, given };
    }
    wheel.innerHTML = ohmWheel(out ? out.given : []);
    if (!out) {
      res.innerHTML = `<p class="note info">${icon('info')}<span>${given.length < 2 ? 'Shkruaj edhe një vlerë.' : given.length > 2 ? 'Ke shkruar më shumë se dy vlera – lëri vetëm dy.' : 'Vlerat duhet të jenë më të mëdha se zero, dhe cos φ mes 0 dhe 1.'}</span></p>`;
      return;
    }
    res.innerHTML = `<div class="big4">${Object.entries(QUANT).map(([k, [l, u]]) => `<span class="${out.given.includes(k) ? 'giv' : ''}"><small>${l}</small><b>${f(out[k], k === 'I' ? 3 : 2)} ${u}</b></span>`).join('')}</div>
      <h3>Formulat e përdorura</h3>${steps.map((s) => `<div class="formula sub">${s}</div>`).join('')}
      ${Number.isFinite(out.I) && out.I > 16 ? `<p class="note warn">${icon('warn')}<span>${f(out.I, 1)} A është mbi 16 A: në një prizë të zakonshme siguresa B16 do të hidhej.</span></p>` : ''}`;
  };
  el.addEventListener('input', (e) => { if (e.target.name) { st[e.target.name] = e.target.value; compute(); } });
  el.querySelector('[data-clear]').addEventListener('click', () => {
    ['U', 'I', 'R', 'P'].forEach((k) => { st[k] = ''; el.querySelector(`[name="${k}"]`).value = ''; });
    st.cos = '1'; el.querySelector('[name="cos"]').value = '1';
    compute();
    el.querySelector('[name="U"]').focus();
  });
  compute();
}

// the classic formula wheel: four quarters, three formulas each (resistive load, cos φ = 1)
function ohmWheel(given) {
  const Q = [
    ['U', '#f5a524', ['I · R', 'P / I', '√(P · R)']],
    ['I', '#2368d6', ['U / R', 'P / U', '√(P / R)']],
    ['R', '#8b4a1e', ['U / I', 'U² / P', 'P / I²']],
    ['P', '#1e8a4c', ['U · I', 'I² · R', 'U² / R']],
  ];
  const cx = 150, cy = 150, R0 = 46, R1 = 140;
  let s = '';
  Q.forEach(([k, col, fs], q) => {
    const a0 = (q * 90 - 90) * Math.PI / 180, a1 = ((q + 1) * 90 - 90) * Math.PI / 180;
    const p = (r, a) => `${cx + r * Math.cos(a)} ${cy + r * Math.sin(a)}`;
    const on = given.length === 2 && !given.includes(k);
    s += `<path d="M${p(R0, a0)} L${p(R1, a0)} A${R1} ${R1} 0 0 1 ${p(R1, a1)} L${p(R0, a1)} A${R0} ${R0} 0 0 0 ${p(R0, a0)}Z" fill="${col}" fill-opacity="${on ? 0.28 : 0.1}" stroke="#fff" stroke-width="3"/>`;
    fs.forEach((t, j) => {
      const a = a0 + ((j + 0.5) / 3) * (Math.PI / 2);
      s += `<text x="${cx + 98 * Math.cos(a)}" y="${cy + 98 * Math.sin(a) + 4}" text-anchor="middle" class="wf">${t}</text>`;
    });
    const am = (a0 + a1) / 2;
    s += `<text x="${cx + 27 * Math.cos(am)}" y="${cy + 27 * Math.sin(am) + 6}" text-anchor="middle" class="wk" fill="${col}">${k}</text>`;
  });
  s += `<circle cx="${cx}" cy="${cy}" r="${R0 - 4}" fill="none" stroke="#dce1e3"/>`;
  return `<svg class="wheel" viewBox="0 0 300 300" role="img" aria-label="Rrota e formulave të ligjit të Ohmit dhe fuqisë">${s}</svg><p class="muted small center">Pjesët e theksuara janë vlerat e llogaritura. Rrota vlen për ngarkesë rezistive (cos φ = 1).</p>`;
}

// ---------------------------------------------------------------- 4. conductor colours

const COLOURS = [
  { id: 'brown', name: 'Kafe', css: '#8b4a1e', now: 'Faza L (në 1-fazor) ose L1 (në 3-fazor).', old: 'Në instalime të vjetra kafe mund të jetë çfarëdo – edhe toka ose neutrali.' },
  { id: 'black', name: 'E zezë', css: '#1d1d1d', now: 'Faza L2 në 3-fazor; edhe fazë e kthyer nga çelësi ose korrier i çelësit alternativ.', old: 'Në konventën e vjetër gjermane/austriake e zeza ishte faza.' },
  { id: 'grey', name: 'Gri', css: '#8f979c', now: 'Faza L3 në 3-fazor; edhe korrier i çelësit alternativ.', old: 'Në konventën e vjetër gjermane/austriake gri ishte NEUTRALI. Mos supozo që gri është fazë.' },
  { id: 'blue', name: 'Blu e çelët', css: '#3b82f0', now: 'Neutrali N. I rezervuar për neutralin.', old: 'Në instalime të vjetra blu mund të jetë edhe fazë.' },
  { id: 'gy', name: 'Verdhë-jeshile', css: 'repeating-linear-gradient(90deg,#2e9e4f 0 10px,#f2c618 10px 20px)', now: 'Toka mbrojtëse PE. Nuk përdoret kurrë për asgjë tjetër. Me shenja blu në skaje: PEN (neutral dhe tokë bashkë, sistem TN-C).', old: 'E vetmja ngjyrë që ka kuptim të njëjtë kudo prej dekadash – por në instalime të vjetra toka shpesh mungon fare.' },
  { id: 'red', name: 'E kuqe', css: '#cf3b2c', now: 'Nuk përdoret si standard për instalimet e banesave.', old: 'Në Gjermani dhe Austri e kuqja ishte TOKA mbrojtëse para harmonizimit; në Britaninë e vjetër ishte faza.' },
  { id: 'white', name: 'E bardhë / tjetër', css: '#f4f6f5', now: 'Nuk ka kuptim standard në instalimet e banesave.', old: 'Mund të jetë çdo gjë. Mat.' },
];

function colourTool(el) {
  let sel = 'grey';
  el.innerHTML = `
    <div class="panel">
      <h2>Sot: HD 308 S2 / EN 60445</h2>
      <div class="wirerow">
        ${[['#8b4a1e', 'L / L1', 'kafe'], ['#1d1d1d', 'L2', 'e zezë'], ['#8f979c', 'L3', 'gri'], ['#3b82f0', 'N', 'blu e çelët'], ['gy', 'PE', 'verdhë-jeshile']].map(([c, n, t]) => `<div class="wirecard"><i style="background:${c === 'gy' ? 'repeating-linear-gradient(90deg,#2e9e4f 0 10px,#f2c618 10px 20px)' : c}"></i><b>${n}</b><small>${t}</small></div>`).join('')}
      </div>
      <p class="muted small">Në një qark 1-fazor faza zakonisht është kafe; e zeza dhe grija përdoren për fazën e kthyer dhe korrierët.</p>
    </div>
    <div class="panel">
      <h2>Gjete një përçues me këtë ngjyrë?</h2>
      <div class="colpick" role="radiogroup">${COLOURS.map((c) => `<button type="button" role="radio" data-col="${c.id}" aria-checked="${c.id === sel}" class="${c.id === sel ? 'on' : ''}"><i style="background:${c.css}"></i>${c.name}</button>`).join('')}</div>
      <div id="colres" aria-live="polite"></div>
    </div>
    <div class="panel">
      <h2>Krahasimi me konventat e vjetra</h2>
      <div class="tablewrap"><table class="gloss coltab"><thead><tr><th>Funksioni</th><th>Sot (HD 308 S2)</th><th>Gjermani / Austri, para harmonizimit</th><th>Britani, para 2004</th><th>Instalime të vjetra në Kosovë dhe rajon</th></tr></thead>
      <tbody>
        <tr><th scope="row">Faza</th><td>kafe (L1), e zezë (L2), gri (L3)</td><td>e zezë</td><td>e kuqe (L1), e verdhë, blu</td><td>shpesh e zezë, por mund të jetë çfarëdo</td></tr>
        <tr><th scope="row">Neutrali</th><td>blu e çelët</td><td>gri</td><td>e zezë</td><td>gri, blu ose tjetër – mat</td></tr>
        <tr><th scope="row">Toka (PE)</th><td>verdhë-jeshile</td><td>e kuqe</td><td>e gjelbër, më vonë verdhë-jeshile</td><td>shpesh mungon (instalim me 2 përçues)</td></tr>
      </tbody></table></div>
      <p class="muted small">Para harmonizimit evropian çdo vend kishte ngjyrat e veta – p.sh. toka ishte e kuqe në Gjermani e Austri, e verdhë në Itali, e gjelbër në Britani (IET, historia e identifikimit të përçuesve).</p>
    </div>
    <div class="note bad">${icon('warn')}<span><b>Kujdes me instalimet e vjetra.</b> Shumë banesa të vjetra kanë vetëm dy përçues (pa PE). Ndonjëherë neutrali lidhet me kontaktin e tokës në prizë ("nulim", sistem TN-C): nëse ai neutral këputet, trupi metalik i lavatriçes ose i frigoriferit merr 230 V. Ngjyrat mund të jenë ndërruar nga riparime të mëparshme. Para çdo pune: ule siguresën dhe mat L–N, L–PE dhe N–PE me tester me dy pola. Mos u beso ngjyrave.</span></div>`;
  const out = el.querySelector('#colres');
  const show = () => {
    const c = COLOURS.find((x) => x.id === sel);
    out.innerHTML = `<div class="colinfo"><i style="background:${c.css}"></i><div><p><b>Sot:</b> ${esc(c.now)}</p><p><b>Në instalime të vjetra:</b> ${esc(c.old)}</p><p class="muted small">Si ta dish me siguri: me rrymë, mat me multimetër ndaj tokës (230 V = fazë, rreth 0 V = neutral ose tokë); pa rrymë, kontrollo me Ω ku të çon përçuesi.</p></div></div>`;
  };
  el.querySelector('.colpick').addEventListener('click', (e) => {
    const b = e.target.closest('[data-col]');
    if (!b) return;
    sel = b.dataset.col;
    el.querySelectorAll('.colpick button').forEach((x) => { x.classList.toggle('on', x === b); x.setAttribute('aria-checked', String(x === b)); });
    show();
  });
  show();
}
