// Hands-on simulations of the Akademia, one per phase (phases 9–13 live in sims2.js).
import { esc, shuffle } from './util.js';
import { ADV_SIMS } from './sims2.js';

const C = {
  ink: '#17202c', muted: '#5b6573', faint: '#8a939e', line: '#c6cdd1', sunk: '#edf0ef', paper: '#ffffff',
  L: '#8b4a1e', N: '#2368d6', G: '#2e9e4f', Y: '#f2c618', amber: '#f5a524', ok: '#1e8a4c', bad: '#cf3b2c', info: '#2368d6',
};

// ---------------------------------------------------------------- drawing helpers

const f = (v, d) => v.toFixed(d).replace('.', ',');

const ln = (x1, y1, x2, y2, col, w = 5, extra = '') =>
  `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${col}" stroke-width="${w}" stroke-linecap="round" ${extra}/>`;
const tx = (x, y, s, { size = 15, col = C.ink, anchor = 'start', weight = 400, base = 'middle' } = {}) =>
  `<text x="${x}" y="${y}" font-size="${size}" fill="${col}" text-anchor="${anchor}" font-weight="${weight}" dominant-baseline="${base}">${esc(s)}</text>`;
const pe = (x1, y1, x2, y2, w = 5) =>
  ln(x1, y1, x2, y2, C.G, w) + ln(x1, y1, x2, y2, C.Y, w, 'stroke-dasharray="10 10" stroke-linecap="butt"');

function bulb(cx, cy, r, b) {
  b = Math.max(0, Math.min(1, b));
  let s = '';
  if (b > 0.01) {
    s += `<circle cx="${cx}" cy="${cy}" r="${r + 34 * b}" fill="url(#glow)" opacity="${0.35 + 0.65 * b}"/>`;
  }
  const fill = mix('#d9dcda', '#ffe08a', b);
  const d = r * 0.6;
  s += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}" stroke="${C.ink}" stroke-width="2"/>`;
  s += ln(cx - d, cy - d, cx + d, cy + d, '#2b3644', 2) + ln(cx + d, cy - d, cx - d, cy + d, '#2b3644', 2);
  return s;
}

function mix(a, b, t) {
  t = Math.max(0, Math.min(1, t));
  const pa = [1, 3, 5].map((k) => parseInt(a.slice(k, k + 2), 16));
  const pb = [1, 3, 5].map((k) => parseInt(b.slice(k, k + 2), 16));
  return '#' + pa.map((v, k) => Math.round(v + (pb[k] - v) * t).toString(16).padStart(2, '0')).join('');
}

const DEFS = `<defs><radialGradient id="glow"><stop offset="0" stop-color="#ffd36b" stop-opacity=".85"/><stop offset=".55" stop-color="#ffd36b" stop-opacity=".25"/><stop offset="1" stop-color="#ffd36b" stop-opacity="0"/></radialGradient></defs>`;

function svg(w, h, body, label) {
  return `<svg class="simsvg" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(label)}">${DEFS}${body}</svg>`;
}

function reading(x, y, label, value, col) {
  return tx(x, y, label, { size: 14, col: C.muted }) + tx(x, y + 28, value, { size: 26, col, weight: 750 });
}

function status(msg, kind) {
  return `<div class="note ${kind}"><span>${esc(msg)}</span></div>`;
}

// ---------------------------------------------------------------- MCB trip model (IEC 60898-1, curve B, In ≤ 32 A)
// Conventional non-tripping current 1,13 × In (no trip within 1 h), conventional tripping current 1,45 × In
// (trip within 1 h), 2,55 × In trips in 1–60 s, curve B: no instantaneous trip below 3 × In, sure
// instantaneous trip (< 0,1 s) at 5 × In.
export function tripZone(i, inom) {
  const r = i / inom;
  if (r <= 1) return { z: 0, trips: false, time: 'nuk hidhet', kind: 'ok', msg: `${f(i, 1)} A ≤ ${inom} A: nën rrymën nominale, siguresa nuk hidhet.` };
  if (r <= 1.13) return { z: 1, trips: false, time: 'nuk hidhet (> 1 orë)', kind: 'warn', msg: `Mbingarkesë e lehtë (${f(r, 2)} × In). Deri në 1,13 × In siguresa nuk hidhet as pas 1 ore – kablloja punon mbi rrymën nominale dhe ngrohet.` };
  if (r <= 1.45) return { z: 2, trips: null, time: 'ndoshta, brenda 1 ore', kind: 'warn', msg: `Zona e pasigurt (${f(r, 2)} × In): mes 1,13 dhe 1,45 × In siguresa mund të hidhet ose jo brenda 1 ore. Te 1,45 × In standardi kërkon që të hidhet brenda 1 ore.` };
  if (r < 2.55) return { z: 3, trips: true, time: 'brenda 1 ore (minuta)', kind: 'bad', msg: `Shkyçje termike me vonesë (${f(r, 2)} × In): bimetali nxehet dhe siguresa hidhet brenda 1 ore, zakonisht pas disa minutash.` };
  if (r < 3) return { z: 4, trips: true, time: '1–60 sekonda', kind: 'bad', msg: `Shkyçje termike e shpejtë (${f(r, 2)} × In): te 2,55 × In siguresa hidhet brenda 1–60 sekondave.` };
  if (r < 5) return { z: 5, trips: true, time: 'sekonda ose < 0,1 s', kind: 'bad', msg: `Zona magnetike e kurbës B (${f(r, 2)} × In): mes 3 dhe 5 × In mund të hidhet menjëherë nga bobina magnetike, ose pas pak sekondash nga pjesa termike.` };
  return { z: 6, trips: true, time: '< 0,1 s', kind: 'bad', msg: `Shkyçje magnetike e menjëhershme (${f(r, 2)} × In ≥ 5 × In): siguresa B hidhet për më pak se 0,1 sekondë – si te një qark i shkurtër.` };
}

// ---------------------------------------------------------------- mount

export function mountSim(el, phase) {
  const sims = [sim1, sim2, sim3, sim4, sim5, sim6, sim7, sim8, ...ADV_SIMS];
  el.className = 'sim';
  return sims[phase](el);
}

// 1 ---------------------------------------------------------------- U, I, R
function sim1(el) {
  let u = 12, r = 12, raf = 0;
  el.innerHTML = `<div class="stage" id="s1"></div>
    <div class="ctrls">
      <label class="slider"><span>Tensioni – sa fort shtyn</span><input type="range" min="0" max="24" step="0.5" value="${u}" data-k="u"><output></output></label>
      <label class="slider"><span>Rezistenca – sa pengon</span><input type="range" min="1" max="100" step="1" value="${r}" data-k="r"><output></output></label>
    </div>
    <p class="muted small">Më shumë volt → pikat lëvizin më shpejt (më shumë amper). Më shumë ohm → më ngadalë. Drita varet nga fuqia.</p>`;
  const stage = el.querySelector('#s1');
  const W = 900, H = 290, l = 90, rr = 600, top = 55, bot = 235;
  const path = [[l, top], [rr, top], [rr, bot], [l, bot], [l, top]];
  const per = 2 * ((rr - l) + (bot - top));
  const along = (d) => {
    for (let k = 0; k < 4; k++) {
      const [a, b] = [path[k], path[k + 1]];
      const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (d <= len) return [a[0] + (b[0] - a[0]) * (d / len), a[1] + (b[1] - a[1]) * (d / len)];
      d -= len;
    }
    return path[4];
  };
  const bc = [l, (top + bot) / 2], lc = [rr, (top + bot) / 2];
  const draw = () => {
    const i = u / r, p = u * i;
    el.querySelector('[data-k="u"] + output').textContent = `${f(u, 1)} V`;
    el.querySelector('[data-k="r"] + output').textContent = `${f(r, 0)} Ω`;
    let s = '';
    for (let k = 0; k < 4; k++) s += ln(path[k][0], path[k][1], path[k + 1][0], path[k + 1][1], C.L, 5);
    s += `<rect x="${bc[0] - 32}" y="${bc[1] - 45}" width="64" height="90" rx="8" fill="${C.paper}" stroke="${C.amber}" stroke-width="2"/>`;
    s += tx(bc[0], bc[1] - 24, '+', { size: 20, col: C.amber, anchor: 'middle', weight: 700 });
    s += tx(bc[0], bc[1] + 6, `${f(u, 1)} V`, { size: 15, anchor: 'middle', weight: 700 });
    s += tx(bc[0], bc[1] + 30, '−', { size: 20, col: C.muted, anchor: 'middle' });
    s += bulb(lc[0], lc[1], 30, Math.min(1, p / 40));
    s += tx(lc[0] - 44, lc[1] + 44, `Llamba: ${f(r, 0)} Ω`, { size: 14, col: C.muted, anchor: 'end' });
    s += '<g id="dots"></g>';
    const x = 700;
    s += reading(x, top - 8, 'Tensioni (U)', `${f(u, 1)} V`, C.amber);
    s += reading(x, top + 60, 'Rryma (I = U / R)', `${f(i, 2)} A`, C.info);
    s += reading(x, top + 128, 'Fuqia (P = U × I)', `${f(p, 1)} W`, C.ok);
    stage.innerHTML = svg(W, H, s, 'Qarku me bateri dhe llambë');
  };
  const t0 = performance.now();
  const tick = (now) => {
    const g = stage.querySelector('#dots');
    if (g) {
      const t = (now - t0) / 1000;
      const speed = Math.min((u / r) * 60, 600);
      let s = '';
      for (let k = 0; k < 22; k++) {
        const d = ((k / 22) * per + t * speed) % per;
        const [qx, qy] = along(d);
        if (Math.hypot(qx - bc[0], qy - bc[1]) > 50 && Math.hypot(qx - lc[0], qy - lc[1]) > 36) s += `<circle cx="${qx}" cy="${qy}" r="4.5" fill="#ffc94a" stroke="#b37800" stroke-width="1"/>`;
      }
      g.innerHTML = s;
    }
    raf = requestAnimationFrame(tick);
  };
  el.addEventListener('input', (e) => {
    if (e.target.dataset.k === 'u') u = Number(e.target.value);
    if (e.target.dataset.k === 'r') r = Number(e.target.value);
    draw();
  });
  draw();
  raf = requestAnimationFrame(tick);
  return () => cancelAnimationFrame(raf);
}

// 2 ---------------------------------------------------------------- power and bill
const APPL = [
  ['Llambë LED', 10, 5], ['Televizor', 100, 4], ['Laptop', 65, 6], ['Frigorifer (mesatarisht)', 40, 24], ['Mikrovalë', 900, 0.3],
  ['Kazan uji', 2000, 0.3], ['Hekur', 2200, 0.5], ['Ngrohës me vaj', 2000, 6], ['Kondicioner', 1000, 5], ['Lavatriçe', 2200, 1],
];
function sim2(el) {
  const on = [true, true, false, true, false, false, false, false, false, false];
  let price = 0.1, usePf = false;
  const MOTOR = [3, 8, 9], PF = 0.85;
  el.innerHTML = `<div class="two">
      <fieldset class="panel slim"><legend>Pajisjet në qarkun me siguresë 16 A</legend>
        ${APPL.map((a, k) => `<label class="check"><input type="checkbox" data-k="${k}" ${on[k] ? 'checked' : ''}><span>${esc(a[0])}</span><small>${a[1]} W · ${String(a[2]).replace('.', ',')} orë/ditë</small></label>`).join('')}
      </fieldset>
      <div class="panel slim"><h3>Rezultati</h3><div id="s2"></div>
        <label class="price">Çmimi yt për kWh (shiko faturën) <span class="euro">€<input type="number" min="0" max="1" step="0.005" value="${price}" data-k="price"></span></label>
        <p id="s2b" class="big"></p>
        <label class="check inline pf"><input type="checkbox" data-k="pf"> Llogarit faktorin e fuqisë (cos φ ≈ 0,85) te pajisjet me motor</label>
        <p class="muted small">Frigoriferi, kondicioneri dhe lavatriçja kanë motor. Rryma e tyre është pak më e madhe se P / 230: I = P / (230 × cos φ). Pajisjet me rezistencë (kazani, hekuri, ngrohësi) kanë cos φ ≈ 1.</p></div>
    </div>`;
  const draw = () => {
    const w = APPL.reduce((s, a, k) => s + (on[k] ? a[1] : 0), 0);
    const amps = APPL.reduce((s, a, k) => s + (on[k] ? a[1] / (230 * (usePf && MOTOR.includes(k) ? PF : 1)) : 0), 0);
    const kwh = Math.round(APPL.reduce((s, a, k) => s + (on[k] ? (a[1] * a[2] * 30) / 1000 : 0), 0) * 10) / 10;
    const maxa = 30, bw = 400, x16 = 10 + (bw * 16) / maxa;
    const col = amps > 16 ? C.bad : amps > 13 ? C.amber : C.ok;
    let s = reading(10, 14, 'Fuqia totale', `${w.toFixed(0)} W`, C.amber) + reading(220, 14, usePf ? 'Rryma (me cos φ)' : 'Rryma (P / 230)', `${amps.toFixed(1).replace('.', ',')} A`, C.info);
    s += `<rect x="10" y="78" width="${bw}" height="18" rx="9" fill="${C.sunk}"/>`;
    if (amps > 0) s += `<rect x="10" y="78" width="${bw * Math.min(1, amps / maxa)}" height="18" rx="9" fill="${col}"/>`;
    s += ln(x16, 70, x16, 104, C.ink, 2) + tx(x16, 118, '16 A', { size: 13, anchor: 'middle', weight: 700 });
    const tz = tripZone(amps, 16);
    const [msg, kind] = amps > 16 ? [tz.msg, tz.kind]
      : amps > 13 ? ['Afër kufirit. Mos shto më pajisje të fuqishme.', 'warn']
      : ['Në rregull: qarku e përballon.', 'ok'];
    el.querySelector('#s2').innerHTML = svg(420, 128, s, 'Fuqia dhe rryma e qarkut') + status(msg, kind);
    el.querySelector('#s2b').textContent = `Energjia në muaj: ${f(kwh, 1)} kWh × € ${f(price, 3)} = € ${f(kwh * price, 2)}`;
  };
  el.addEventListener('input', (e) => {
    const k = e.target.dataset.k;
    if (k === 'price') price = Math.max(0, Math.min(1, Number(e.target.value) || 0));
    else if (k === 'pf') usePf = e.target.checked;
    else if (k !== undefined) on[Number(k)] = e.target.checked;
    draw();
  });
  // write the clamped price back when the field is left
  el.addEventListener('change', (e) => {
    if (e.target.dataset.k === 'price') e.target.value = String(price);
  });
  draw();
}

// 3 ---------------------------------------------------------------- find the phase
function sim3(el) {
  const names = ['A', 'B', 'C'];
  let map = shuffle([0, 1, 2]), probe = null, answer = null, wins = 0;
  el.innerHTML = `<div class="stage" id="s3"></div>
    <div class="ctrls row"><b>1. Mat:</b>${[[0, 1], [0, 2], [1, 2]].map(([a, b]) => `<button class="btn" data-m="${a}${b}">${names[a]} – ${names[b]}</button>`).join('')}</div>
    <div class="ctrls row"><b>2. Cila është faza?</b>${names.map((n, k) => `<button class="btn" data-a="${k}">${n}</button>`).join('')}
      <button class="btn ghost" data-new>${'Lojë e re'}</button><span class="wins"></span></div>
    <div id="s3m"></div>`;
  const volts = (a, b) => (map[a] === 0 || map[b] === 0 ? 230 : 0.4);
  const draw = () => {
    let s = `<rect x="30" y="20" width="340" height="210" rx="12" fill="${C.sunk}" stroke="${C.line}"/>`;
    s += tx(46, 42, 'Kutia: tre përçues gri – nuk dihet cili është cili', { size: 13, col: C.muted });
    for (let k = 0; k < 3; k++) {
      const cx = 100 + k * 100, cy = 135;
      s += ln(cx, cy, cx, 230, '#8f979c', 7);
      s += `<circle cx="${cx}" cy="${cy}" r="21" fill="#d4d8da" stroke="${C.line}" stroke-width="1.5"/>`;
      const rev = answer !== null;
      s += tx(cx, cy + 1, rev ? ['L', 'N', 'PE'][map[k]] : names[k], { size: 17, anchor: 'middle', weight: 800, col: rev ? [C.L, C.N, C.G][map[k]] : C.ink });
      if (probe && (probe[0] === k || probe[1] === k)) s += `<circle cx="${cx}" cy="${cy}" r="27" fill="none" stroke="${probe[0] === k ? C.bad : C.ink}" stroke-width="3"/>`;
    }
    const mx = 620;
    s += `<rect x="${mx}" y="20" width="220" height="210" rx="18" fill="#f0b13c" stroke="#c98a14"/>`;
    s += `<rect x="${mx + 20}" y="40" width="180" height="72" rx="6" fill="#c9d6bd" stroke="#9fb08f"/>`;
    s += `<text x="${mx + 110}" y="78" font-size="30" text-anchor="middle" dominant-baseline="middle" font-family="ui-monospace,Consolas,monospace" fill="#1e221a">${probe ? volts(probe[0], probe[1]).toFixed(1).replace('.', ',') + ' V~' : '- - -'}</text>`;
    s += tx(mx + 110, 145, 'MULTIMETËR', { size: 14, anchor: 'middle', weight: 800, col: '#3a2605' });
    s += tx(mx + 110, 172, 'pozicioni: V~ (AC)', { size: 13, anchor: 'middle', col: '#3a2605' });
    if (probe) {
      for (const [k, col] of [[probe[0], C.bad], [probe[1], C.ink]]) {
        const cx = 100 + k * 100;
        s += `<path d="M${mx} ${col === C.bad ? 200 : 214} C ${mx - 90} ${col === C.bad ? 200 : 214}, ${cx + 80} 60, ${cx + 18} ${118}" fill="none" stroke="${col}" stroke-width="3"/>`;
      }
    }
    el.querySelector('#s3').innerHTML = svg(900, 250, s, 'Kutia me tre përçues dhe multimetri');
    el.querySelectorAll('[data-a]').forEach((b) => (b.disabled = answer !== null));
    el.querySelector('.wins').textContent = `Fitore: ${wins}`;
    el.querySelector('#s3m').innerHTML = answer === null
      ? `<p class="muted small">Rregulli: L–N = 230 V, L–PE = 230 V, N–PE = afër 0 V.</p>`
      : map[answer] === 0
        ? status('E saktë! Faza është ajo që ka 230 V ndaj të dy përçuesve të tjerë. Tani i sheh emrat e vërtetë.', 'ok')
        : status('Jo. Mat të tri çiftet: faza është në të dyja matjet që japin 230 V. Mes N dhe PE ka afër 0 V.', 'bad');
  };
  el.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.m) probe = [Number(b.dataset.m[0]), Number(b.dataset.m[1])];
    else if (b.dataset.a !== undefined && answer === null) {
      answer = Number(b.dataset.a);
      if (map[answer] === 0) wins++;
    } else if (b.hasAttribute('data-new')) {
      map = shuffle([0, 1, 2]);
      probe = null;
      answer = null;
    }
    draw();
  });
  draw();
}

// 4 ---------------------------------------------------------------- lamp and switch
function switchSym(x1, y, x2, closed, col = C.ink) {
  const ex = closed ? x2 : x2 - 6, ey = closed ? y : y - 26;
  return `<circle cx="${x1}" cy="${y}" r="5" fill="${col}"/><circle cx="${x2}" cy="${y}" r="5" fill="${col}"/>` + ln(x1, y, ex, ey, col, 4);
}
function sim4(el) {
  let on = true, onPhase = true;
  el.innerHTML = `<div class="stage" id="s4"></div>
    <div class="ctrls row"><button class="btn primary" data-t></button>
      <span class="grow-s">Ku është lidhur çelësi?</span>
      <label class="radio"><input type="radio" name="s4" value="1" checked> Në fazë (saktë)</label>
      <label class="radio"><input type="radio" name="s4" value="0"> Në neutral (gabim)</label></div>
    <div id="s4m"></div>`;
  const draw = () => {
    const danger = !on && !onPhase;
    const tab = { x: 20, y: 30, w: 110, h: 200 };
    const yl = tab.y + 60, yn = tab.y + 160, x0 = tab.x + tab.w, lx = 730, ly = (yl + yn) / 2, swx = x0 + 170;
    let s = `<rect x="${tab.x}" y="${tab.y}" width="${tab.w}" height="${tab.h}" rx="10" fill="${C.sunk}" stroke="${C.line}"/>`;
    s += tx(tab.x + tab.w / 2, tab.y + 18, 'Tabela', { size: 14, anchor: 'middle', weight: 750 });
    s += tx(tab.x + 14, yl, 'L', { size: 15, weight: 800, col: C.L }) + tx(tab.x + 14, yn, 'N', { size: 15, weight: 800, col: C.N });
    const off = C.line;
    if (onPhase) {
      s += ln(x0, yl, swx - 20, yl, C.L) + ln(swx + 20, yl, lx, yl, on ? C.L : off) + ln(lx, yl, lx, ly - 32, on ? C.L : off);
      s += ln(lx, ly + 32, lx, yn, C.N) + ln(lx, yn, x0, yn, C.N);
    } else {
      s += ln(x0, yl, lx, yl, C.L) + ln(lx, yl, lx, ly - 32, C.L) + ln(lx, ly + 32, lx, yn, C.N);
      s += ln(lx, yn, swx + 20, yn, C.N) + ln(swx - 20, yn, x0, yn, C.N);
    }
    const sy = onPhase ? yl : yn;
    s += switchSym(swx - 20, sy, swx + 20, on);
    s += tx(swx, sy + (onPhase ? -36 : 36), on ? 'Çelësi: NDEZUR' : 'Çelësi: FIKUR', { size: 13, anchor: 'middle', col: C.muted });
    s += bulb(lx, ly, 30, on ? 1 : 0);
    if (danger) {
      s += `<circle cx="${lx}" cy="${ly}" r="44" fill="none" stroke="${C.bad}" stroke-width="3"/>`;
      s += tx(lx + 54, ly - 10, '230 V këtu!', { size: 15, weight: 800, col: C.bad }) + tx(lx + 54, ly + 12, 'edhe pse është fikur', { size: 13, col: C.bad });
    } else if (!on) s += tx(lx + 54, ly, '0 V – e sigurt', { size: 15, weight: 800, col: C.ok });
    el.querySelector('#s4').innerHTML = svg(900, 260, s, 'Llamba me çelës');
    el.querySelector('[data-t]').textContent = on ? 'Fike çelësin' : 'Ndize çelësin';
    el.querySelector('#s4m').innerHTML = danger
      ? status('RREZIK: drita është fikur, por ndriçuesi ka ende fazën. Kush e ndërron llambën mund ta kapë rryma. Prandaj gjithmonë ul siguresën!', 'bad')
      : !on ? status('Çelësi ndërpret fazën: ndriçuesi nuk ka tension. Kjo është lidhja e saktë.', 'ok')
      : `<p class="muted small">Fike çelësin dhe krahaso dy mënyrat e lidhjes.</p>`;
  };
  el.addEventListener('click', (e) => { if (e.target.closest('[data-t]')) { on = !on; draw(); } });
  el.addEventListener('change', (e) => { if (e.target.name === 's4') { onPhase = e.target.value === '1'; draw(); } });
  draw();
}

// 5 ---------------------------------------------------------------- series / parallel
function sim5(el) {
  let par = false;
  const burnt = [false, false, false];
  el.innerHTML = `<div class="stage" id="s5"></div>
    <div class="ctrls row">
      <label class="radio"><input type="radio" name="s5" value="0" checked> Në seri</label>
      <label class="radio"><input type="radio" name="s5" value="1"> Në paralel</label>
      <span class="sep"></span>
      ${[0, 1, 2].map((k) => `<label class="check inline"><input type="checkbox" data-b="${k}"> Llamba ${k + 1} e djegur</label>`).join('')}
    </div><div id="s5m"></div>
    <p class="muted small">Modeli: secila llambë 100 W me fije (filament), pra rezistencë rreth 529 Ω (230² / 100). Llambat LED kanë brenda një ushqyes elektronik (driver) dhe nuk sillen si rezistencë e thjeshtë – në seri shpesh nuk ndizen fare ose dridhen.</p>`;
  const lampState = (cx, cy, b, v) => bulb(cx, cy, 26, b ? 0 : Math.pow(v / 230, 1.2)) +
    (b ? tx(cx, cy + 46, 'e djegur', { size: 13, anchor: 'middle', weight: 800, col: C.bad }) : tx(cx + 34, cy - 28, `${v.toFixed(0)} V`, { size: 13, col: C.muted }));
  const draw = () => {
    const ok = burnt.filter((b) => !b).length, anyBurnt = ok < 3, r1 = 529;
    let ve, ti;
    if (par) { ve = burnt.map((b) => (b ? 0 : 230)); ti = (ok * 230) / r1; }
    else if (anyBurnt) { ve = [0, 0, 0]; ti = 0; }
    else { ve = [230 / 3, 230 / 3, 230 / 3]; ti = 230 / (3 * r1); }
    const x0 = 40, x1 = 840, top = 60, bot = 220, xs = [x0 + (x1 - x0) * 0.25, x0 + (x1 - x0) * 0.5, x0 + (x1 - x0) * 0.75];
    let s = tx(x0, top - 30, '230 V', { size: 14, weight: 800, col: C.amber });
    if (par) {
      s += ln(x0, top, x1, top, C.L, 4) + ln(x0, bot, x1, bot, C.N, 4);
      xs.forEach((x, k) => {
        const cy = (top + bot) / 2;
        s += ln(x, top, x, cy - 28, C.L, 3) + ln(x, cy + 28, x, bot, C.N, 3) + lampState(x, cy, burnt[k], ve[k]);
      });
    } else {
      const y = (top + bot) / 2;
      s += ln(x0, top, x0, y, C.L, 4) + ln(x0, y, xs[0] - 28, y, C.L, 4);
      xs.forEach((x, k) => {
        const nx = k < 2 ? xs[k + 1] - 28 : x1;
        s += ln(x + 28, y, nx, y, '#8f979c', 4) + lampState(x, y, burnt[k], ve[k]);
      });
      s += ln(x1, y, x1, bot, C.N, 4) + ln(x1, bot, x0, bot, C.N, 4);
    }
    s += tx(880, 22, `Rryma totale: ${ti.toFixed(2).replace('.', ',')} A`, { size: 14, weight: 800, col: C.info, anchor: 'end' });
    el.querySelector('#s5').innerHTML = svg(900, 250, s, par ? 'Tri llamba në paralel' : 'Tri llamba në seri');
    el.querySelector('#s5m').innerHTML = par
      ? status('Paralel: secila llambë merr 230 V dhe ndriçon plotësisht. Nëse njëra digjet, të tjerat vazhdojnë. Kështu janë lidhur gjërat në shtëpi.', 'ok')
      : anyBurnt ? status('Seri: një llambë e djegur e ndërpret rrugën e vetme të rrymës – fiken të gjitha.', 'bad')
      : status('Seri: tensioni ndahet (rreth 77 V secila), prandaj ndriçojnë dobët. Provo të djegësh njërën.', 'warn');
  };
  el.addEventListener('change', (e) => {
    if (e.target.name === 's5') par = e.target.value === '1';
    if (e.target.dataset.b !== undefined) burnt[Number(e.target.dataset.b)] = e.target.checked;
    draw();
  });
  draw();
}

// 6 ---------------------------------------------------------------- two-way and intermediate
function sim6(el) {
  let a = false, b = false, k = false, useK = false;
  el.innerHTML = `<div class="stage" id="s6"></div>
    <div class="ctrls row"><button class="btn" data-z="a">Lëviz A</button><button class="btn" data-z="b">Lëviz B</button><button class="btn" data-z="k" hidden>Lëviz kryqëzuesin</button>
      <label class="check inline"><input type="checkbox" data-usek> Shto çelës kryqëzues (vendi i 3-të)</label></div>
    <div id="s6m"></div>`;
  const draw = () => {
    const lit = (a === b) !== (useK && k);
    const y1 = 80, y2 = 160, yc = 120, ax = 160, bx = 640, lamp = [790, yc];
    let s = ln(20, yc, ax - 40, yc, C.L) + tx(20, yc - 18, 'L', { size: 14, weight: 800, col: C.L });
    s += ln(ax - 40, yc, ax, a ? y1 : y2, C.ink, 4);
    s += `<circle cx="${ax}" cy="${y1}" r="5" fill="${C.ink}"/><circle cx="${ax}" cy="${y2}" r="5" fill="${C.ink}"/><circle cx="${ax - 40}" cy="${yc}" r="6" fill="${C.amber}"/>`;
    s += tx(ax - 20, y2 + 42, 'Çelësi A (kliko)', { size: 14, anchor: 'middle', weight: 750 });
    const kx0 = (ax + bx) / 2 - 40, kx1 = (ax + bx) / 2 + 40;
    if (useK) {
      s += ln(ax, y1, kx0, y1, '#8f979c', 3.5) + ln(ax, y2, kx0, y2, '#8f979c', 3.5) + ln(kx1, y1, bx, y1, '#8f979c', 3.5) + ln(kx1, y2, bx, y2, '#8f979c', 3.5);
      s += `<rect x="${kx0 - 6}" y="${y1 - 22}" width="${kx1 - kx0 + 12}" height="${y2 - y1 + 44}" rx="8" fill="none" stroke="${C.line}"/>`;
      s += k ? ln(kx0, y1, kx1, y2, C.ink, 3.5) + ln(kx0, y2, kx1, y1, C.ink, 3.5) : ln(kx0, y1, kx1, y1, C.ink, 3.5) + ln(kx0, y2, kx1, y2, C.ink, 3.5);
      s += tx((kx0 + kx1) / 2, y2 + 42, 'Kryqëzuesi (kliko)', { size: 14, anchor: 'middle', weight: 750 });
    } else {
      s += ln(ax, y1, bx, y1, '#8f979c', 3.5) + ln(ax, y2, bx, y2, '#8f979c', 3.5);
      s += tx((ax + bx) / 2, y1 - 14, 'korrieri 1', { size: 12, anchor: 'middle', col: C.muted }) + tx((ax + bx) / 2, y2 + 16, 'korrieri 2', { size: 12, anchor: 'middle', col: C.muted });
    }
    s += `<circle cx="${bx}" cy="${y1}" r="5" fill="${C.ink}"/><circle cx="${bx}" cy="${y2}" r="5" fill="${C.ink}"/>`;
    s += ln(bx + 40, yc, bx, b ? y1 : y2, C.ink, 4) + `<circle cx="${bx + 40}" cy="${yc}" r="6" fill="${C.amber}"/>`;
    s += tx(bx + 20, y2 + 42, 'Çelësi B (kliko)', { size: 14, anchor: 'middle', weight: 750 });
    s += ln(bx + 40, yc, lamp[0] - 30, yc, lit ? C.L : C.line) + bulb(lamp[0], lamp[1], 30, lit ? 1 : 0);
    s += ln(lamp[0], lamp[1] + 30, lamp[0], 250, C.N) + tx(lamp[0] + 10, 240, 'N', { size: 14, weight: 800, col: C.N });
    // click zones
    s += `<rect class="zone" data-z="a" x="${ax - 65}" y="${yc - 65}" width="90" height="130" fill="transparent"/>`;
    s += `<rect class="zone" data-z="b" x="${bx - 25}" y="${yc - 65}" width="90" height="130" fill="transparent"/>`;
    if (useK) s += `<rect class="zone" data-z="k" x="${kx0}" y="${y1 - 20}" width="${kx1 - kx0}" height="${y2 - y1 + 40}" fill="transparent"/>`;
    el.querySelector('#s6').innerHTML = svg(900, 260, s, 'Çelësat alternativë');
    el.querySelector('#s6m').innerHTML = lit
      ? status('Drita është NDEZUR – rryma gjen rrugë nëpër njërin korrier.', 'ok')
      : status('Drita është FIKUR – çelësat janë në korrierë të ndryshëm. Lëviz cilindo çelës.', 'warn');
  };
  el.addEventListener('click', (e) => {
    const z = e.target.closest('[data-z]');
    if (!z) return;
    if (z.dataset.z === 'a') a = !a;
    else if (z.dataset.z === 'b') b = !b;
    else if (z.dataset.z === 'k' && useK) k = !k;
    draw();
  });
  el.addEventListener('change', (e) => {
    if (!e.target.hasAttribute('data-usek')) return;
    useK = e.target.checked;
    el.querySelector('button[data-z="k"]').hidden = !useK;
    draw();
  });
  draw();
}

// 7 ---------------------------------------------------------------- cable and breaker
const CABLES = [['1,5 mm²', 13], ['2,5 mm²', 20], ['4 mm²', 27], ['6 mm²', 34]];
const BREAKERS = [10, 16, 20, 25, 32];
function sim7(el) {
  // fault: a current set directly (heavy overload or short circuit) instead of the slider's load
  let load = 2000, cab = 1, brk = 1, fault = null;
  el.innerHTML = `<div class="stage" id="s7"></div>
    <div class="ctrls">
      <label class="slider"><span>Fuqia e pajisjeve</span><input type="range" min="0" max="8000" step="100" value="${load}" data-k="load"><output></output></label>
      <div class="row"><span class="lbl">Provo</span><button class="btn sm" data-f="61">Mbingarkesë e rëndë: 14 kW (61 A)</button><button class="btn sm" data-f="250">Simulo qark të shkurtër (250 A)</button><button class="btn sm ghost" data-f="0" hidden>Kthehu te rrëshqitësi</button></div>
      <div class="row"><span class="lbl">Kablloja</span><div class="seg" data-g="cab">${CABLES.map((c, k) => `<button data-v="${k}">${c[0]}</button>`).join('')}</div></div>
      <div class="row"><span class="lbl">Siguresa</span><div class="seg" data-g="brk">${BREAKERS.map((b, k) => `<button data-v="${k}">B${b}</button>`).join('')}</div></div>
    </div><div id="s7m"></div><div id="s7c"></div>
    <p class="muted small">Zonat sipas IEC 60898-1 (kurba B): deri 1,13 × In nuk hidhet brenda 1 ore · 1,45 × In hidhet brenda 1 ore · 2,55 × In brenda 1–60 s · 3–5 × In zona magnetike · nga 5 × In menjëherë (&lt; 0,1 s). Kapacitetet e kabllove janë të thjeshtuara. 250 A është vlerë tipike e qarkut të shkurtër në fund të një qarku shtëpiak; vlera e vërtetë varet nga impedanca e rrjetit dhe e kabllos.</p>`;
  const draw = () => {
    const i = fault || load / 230, [cname, cap] = CABLES[cab], br = BREAKERS[brk];
    el.querySelector('[data-f="0"]').hidden = !fault;
    el.querySelectorAll('[data-f="61"], [data-f="250"]').forEach((b) => b.classList.toggle('primary', Number(b.dataset.f) === fault));
    const tz = tripZone(i, br);
    const tripped = tz.trips === true;
    const fast = tz.z >= 5;
    // the cable heats while current flows; a fast trip stops it before it warms up
    const heat = fast ? 0 : Math.min(1.6, Math.max(0, i / cap));
    const col = heat < 0.8 ? mix(C.ok, C.amber, heat / 0.8) : mix(C.amber, C.bad, (heat - 0.8) / 0.4);
    el.querySelector('[data-k="load"] + output').textContent = fault ? '–' : `${load} W`;
    el.querySelectorAll('[data-g="cab"] button').forEach((b) => b.classList.toggle('on', Number(b.dataset.v) === cab));
    el.querySelectorAll('[data-g="brk"] button').forEach((b) => b.classList.toggle('on', Number(b.dataset.v) === brk));
    const y = 110, bx = 80, x0 = 110, x1 = 710;
    let s = `<rect x="${bx - 30}" y="${y - 55}" width="60" height="110" rx="8" fill="${C.paper}" stroke="#c6cdd1" stroke-width="1.5"/>`;
    s += `<rect x="${bx - 11}" y="${y + (tripped ? 18 : -12) - 15}" width="22" height="30" rx="4" fill="${tripped ? C.ok : C.bad}"/>`;
    s += tx(bx, y + (tripped ? 18 : -12), tripped ? '0' : 'I', { size: 13, anchor: 'middle', weight: 800, col: '#fff' });
    s += tx(bx, y + 42, `B${br}`, { size: 13, anchor: 'middle', weight: 800 });
    s += tx(bx, y - 70, tripped ? 'U HODH' : tz.z === 2 ? 'Mund të hidhet' : 'Siguresa', { size: 13, anchor: 'middle', weight: 800, col: tripped ? C.bad : tz.z === 2 ? C.amber : C.muted });
    s += ln(x0, y, x1, y, heat === 0 && fast ? C.line : col, 6 + cab * 4);
    if (heat > 1) {
      for (let k = 0; k < 8; k++) {
        const x = x0 + 40 + (k * (x1 - x0 - 80)) / 7;
        s += `<path class="heat" style="animation-delay:${(k % 4) * 0.25}s" d="M${x} ${y - 16} q 6 -8 0 -16 q -6 -8 0 -16" fill="none" stroke="${C.bad}" stroke-width="2.2" stroke-linecap="round"/>`;
      }
      s += tx((x0 + x1) / 2, y + 36, `KABLLOJA NXEHET: ${f(i, 1)} A në një kabllo që mban rreth ${cap} A`, { size: 15, anchor: 'middle', weight: 800, col: C.bad });
    } else s += tx((x0 + x1) / 2, y + 36, `kabllo ${cname} (mban rreth ${cap} A)`, { size: 14, anchor: 'middle', col: C.muted });
    s += tx((x0 + x1) / 2, y - 34, `Koha e hedhjes: ${tz.time}`, { size: 14, anchor: 'middle', weight: 700, col: tz.kind === 'ok' ? C.ok : tz.kind === 'warn' ? C.amber : C.bad });
    s += `<rect x="${x1 + 10}" y="${y - 45}" width="130" height="90" rx="10" fill="${C.sunk}" stroke="${C.line}"/>`;
    s += tx(x1 + 75, y - 12, fault === 250 ? 'Qark i shkurtër' : fault ? '14 kW' : `${load} W`, { size: fault === 250 ? 15 : 18, anchor: 'middle', weight: 800, col: fault === 250 ? C.bad : C.ink }) + tx(x1 + 75, y + 16, `${f(i, 1)} A · ${f(i / br, 2)} × In`, { size: 14, anchor: 'middle', col: C.info });
    el.querySelector('#s7').innerHTML = svg(900, 210, s, 'Kablloja dhe siguresa');
    el.querySelector('#s7m').innerHTML = status(tz.msg, tz.kind === 'bad' && tripped ? 'info' : tz.kind);
    let cmsg, ckind;
    if (br > cap && i > cap) { cmsg = `RREZIK ZJARRI: siguresa B${br} është më e madhe se sa mban kablloja ${cname} (rreth ${cap} A). Kablloja mbingarkohet brenda murit dhe siguresa nuk e mbron në kohë.`; ckind = 'bad'; }
    else if (br > cap) { cmsg = `Kujdes: tani punon, por B${br} është më e madhe se kablloja ${cname} (rreth ${cap} A). Rregulli: In e siguresës ≤ rryma që mban kablloja.`; ckind = 'warn'; }
    else if (i > cap && !fast) { cmsg = `Kablloja është mbi kufi, por siguresa është zgjedhur saktë (B${br} ≤ ${cap} A): mbingarkesa e gjatë e hedh para se izolimi të dëmtohet.`; ckind = 'warn'; }
    else { cmsg = `Kablloja ${cname} dhe siguresa B${br} përputhen: siguresa e mbron kabllon.`; ckind = 'ok'; }
    el.querySelector('#s7c').innerHTML = status(cmsg, ckind);
  };
  el.addEventListener('input', (e) => { if (e.target.dataset.k === 'load') { load = Number(e.target.value); fault = null; draw(); } });
  el.addEventListener('click', (e) => {
    const fb = e.target.closest('[data-f]');
    if (fb) { fault = Number(fb.dataset.f) || null; draw(); return; }
    const b = e.target.closest('.seg button');
    if (!b) return;
    if (b.parentElement.dataset.g === 'cab') cab = Number(b.dataset.v);
    else brk = Number(b.dataset.v);
    draw();
  });
  draw();
}

// 8 ---------------------------------------------------------------- RCD and earth
function sim8(el) {
  const st = { earth: true, rcd: true, fault: false, touch: false };
  el.innerHTML = `<div class="stage" id="s8"></div>
    <div class="ctrls row">
      <label class="check inline"><input type="checkbox" data-k="earth" checked> Ka tokë (PE)</label>
      <label class="check inline"><input type="checkbox" data-k="rcd" checked> Ka FID 30 mA</label>
      <label class="check inline"><input type="checkbox" data-k="fault"> Izolimi u prish (defekt)</label>
      <label class="check inline"><input type="checkbox" data-k="touch"> Dikush e prek lavatriçen</label>
    </div><div id="s8m"></div>
    <p class="muted small">30 mA është rryma e diferencës që e hedh FID-in (IΔn), jo koha. Koha e hedhjes sipas IEC 61008-1: ≤ 300 ms kur diferenca është 30 mA, ≤ 40 ms kur është 150 mA (5 × IΔn).</p>`;
  const draw = () => {
    const { earth, rcd, fault, touch } = st;
    const tripped = fault && rcd && (earth || touch);
    const caseLive = fault && !earth && !tripped;
    const tab = { x: 20, y: 30, w: 120, h: 160 };
    let s = `<rect x="${tab.x}" y="${tab.y}" width="${tab.w}" height="${tab.h}" rx="10" fill="${C.sunk}" stroke="${C.line}"/>`;
    s += tx(tab.x + 60, tab.y + 16, 'Tabela', { size: 14, anchor: 'middle', weight: 750 });
    if (rcd) {
      s += `<rect x="${tab.x + 25}" y="${tab.y + 50}" width="70" height="80" rx="6" fill="${C.paper}" stroke="#b9c0c4"/>`;
      s += tx(tab.x + 60, tab.y + 70, 'FID', { size: 13, anchor: 'middle', weight: 800 }) + tx(tab.x + 60, tab.y + 90, '30 mA', { size: 12, anchor: 'middle' });
      s += tx(tab.x + 60, tab.y + 112, tripped ? 'U HODH' : 'lart', { size: 12, anchor: 'middle', weight: 800, col: tripped ? C.bad : C.ok });
    } else s += tx(tab.x + 60, tab.y + 90, 'pa FID', { size: 14, anchor: 'middle', col: C.muted });
    const m = { x: 320, y: 40, w: 170, h: 190 };
    s += ln(tab.x + tab.w, tab.y + 40, m.x, tab.y + 40, tripped ? C.line : C.L, 4) + ln(tab.x + tab.w, tab.y + 70, m.x, tab.y + 70, C.N, 4);
    if (earth) s += pe(tab.x + tab.w, tab.y + 130, m.x, tab.y + 130, 4);
    else s += tx((tab.x + tab.w + m.x) / 2, tab.y + 130, '(pa tokë)', { size: 13, anchor: 'middle', col: C.bad });
    s += `<rect x="${m.x}" y="${m.y}" width="${m.w}" height="${m.h}" rx="12" fill="${caseLive ? '#f7c9c2' : '#eceeed'}" stroke="${caseLive ? C.bad : '#b9c0c4'}" stroke-width="${caseLive ? 2.5 : 1.2}"/>`;
    s += `<circle cx="${m.x + 85}" cy="${m.y + 111}" r="52" fill="#5b636b"/><circle cx="${m.x + 85}" cy="${m.y + 111}" r="38" fill="#9fb8cc"/>`;
    s += tx(m.x + 85, m.y + 18, caseLive ? 'TRUPI: 230 V!' : 'Trupi: 0 V', { size: 13, anchor: 'middle', weight: 800, col: caseLive ? C.bad : C.ink });
    if (fault) {
      const fx = m.x + 18, fy = tab.y + 40;
      s += `<polyline points="${fx},${fy} ${fx + 14},${fy + 12} ${fx + 6},${fy + 18} ${fx + 22},${fy + 30}" fill="none" stroke="${C.bad}" stroke-width="3"/>`;
      s += tx(fx + 28, fy + 22, 'defekt', { size: 12, weight: 800, col: C.bad });
    }
    if (touch) {
      const px = m.x + m.w + 60, hy = m.y + 40;
      const col = fault && !earth ? C.bad : C.ink;
      s += `<circle cx="${px}" cy="${hy}" r="14" fill="none" stroke="${col}" stroke-width="2.5"/>`;
      s += ln(px, hy + 14, px, hy + 90, col, 2.5) + ln(px, hy + 40, m.x + m.w, hy + 50, col, 2.5) + ln(px, hy + 90, px - 16, hy + 150, col, 2.5) + ln(px, hy + 90, px + 16, hy + 150, col, 2.5);
    }
    s += pe(m.x - 20, m.y + m.h + 22, 880, m.y + m.h + 22, 3);
    s += tx(876, m.y + m.h + 38, 'dyshemeja / toka', { size: 12, anchor: 'end', col: C.muted });
    el.querySelector('#s8').innerHTML = svg(900, 280, s, 'FID-i dhe toka te lavatriçja');
    const [msg, kind] = !fault ? ['Gjithçka normale. Trupi i lavatriçes ka 0 V. Aktivizo "Izolimi u prish" për të parë çfarë ndodh.', 'ok']
      : earth && rcd ? ['FID-i u hodh menjëherë: rryma iku nëpër tokë. Lavatriçja u fik dhe askush nuk rrezikohet. Kjo është mbrojtja më e mirë.', 'ok']
      : earth ? ['Rryma e defektit ikën nëpër tokë. Nëse defekti është i fortë, siguresa automatike hidhet. Nëse është i dobët, mund të mbetet tension i rrezikshëm pa u hedhur asgjë. Prandaj duhet edhe FID.', 'warn']
      : rcd && touch ? ['Të godet rryma, por FID-i e ndërpret: hidhet kur diferenca arrin 30 mA (IΔn), dhe sipas IEC 61008-1 brenda ≤ 300 ms në 30 mA ose ≤ 40 ms në 150 mA (5 × IΔn). E ndien goditjen, por zakonisht shpëton.', 'warn']
      : rcd ? ['Trupi i lavatriçes ka 230 V dhe ende asgjë nuk është hedhur. Rreziku pret dikë që ta prekë (atëherë FID-i hidhet).', 'warn']
      : touch ? ['RREZIK VDEKJEJE: rryma kalon nëpër trupin e personit dhe asgjë nuk e ndërpret. As tokë, as FID.', 'bad']
      : ['Trupi i lavatriçes ka 230 V. Kushdo që e prek rrezikon jetën. Pa tokë dhe pa FID nuk ka asnjë mbrojtje.', 'bad'];
    el.querySelector('#s8m').innerHTML = status(msg, kind);
  };
  el.addEventListener('change', (e) => { const k = e.target.dataset.k; if (k) { st[k] = e.target.checked; draw(); } });
  draw();
}
