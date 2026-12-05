// Simulations of the advanced phases 9–13 (web 0.3).
import { esc } from './util.js';

const C = {
  ink: '#17202c', muted: '#5b6573', faint: '#8a939e', line: '#c6cdd1', sunk: '#edf0ef', paper: '#ffffff', grid: '#dfe5e2',
  L: '#8b4a1e', L2: '#22262b', L3: '#8f979c', N: '#2368d6', G: '#2e9e4f', Y: '#f2c618', amber: '#f5a524', amberDeep: '#b26b00',
  ok: '#1e8a4c', bad: '#cf3b2c', info: '#2368d6',
};
const PH = [C.L, C.L2, C.L3];

const f = (v, d = 0) => (Math.abs(v) < 0.5 * 10 ** -d ? 0 : v).toFixed(d).replace('.', ',').replace('-', '−');
const ln = (x1, y1, x2, y2, col, w = 3, extra = '') =>
  `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${col}" stroke-width="${w}" stroke-linecap="round" ${extra}/>`;
const tx = (x, y, s, { size = 14, col = C.ink, anchor = 'start', weight = 400, base = 'middle', cls = '' } = {}) =>
  `<text x="${x}" y="${y}" font-size="${size}" fill="${col}" text-anchor="${anchor}" font-weight="${weight}" dominant-baseline="${base}" ${cls ? `class="${cls}"` : ''}>${esc(s)}</text>`;
const svg = (w, h, body, label, extra = '') =>
  `<svg class="simsvg" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(label)}" ${extra}><defs><radialGradient id="glow2"><stop offset="0" stop-color="#ffd36b" stop-opacity=".85"/><stop offset=".55" stop-color="#ffd36b" stop-opacity=".25"/><stop offset="1" stop-color="#ffd36b" stop-opacity="0"/></radialGradient></defs>${body}</svg>`;
const status = (msg, kind) => `<div class="note ${kind}"><span>${esc(msg)}</span></div>`;
const tiles = (items) => `<div class="readgrid">${items.map(([k, v, cls]) => `<span class="${cls || ''}"><small>${esc(k)}</small><b>${esc(v)}</b></span>`).join('')}</div>`;

function arrow(x1, y1, x2, y2, col, w = 3) {
  const a = Math.atan2(y2 - y1, x2 - x1), len = Math.hypot(x2 - x1, y2 - y1);
  if (len < 2) return '';
  const h = Math.min(12, len * 0.45);
  const p1 = [x2 - h * Math.cos(a - 0.4), y2 - h * Math.sin(a - 0.4)], p2 = [x2 - h * Math.cos(a + 0.4), y2 - h * Math.sin(a + 0.4)];
  return ln(x1, y1, x2 - (h * 0.6) * Math.cos(a), y2 - (h * 0.6) * Math.sin(a), col, w) + `<polygon points="${x2},${y2} ${p1[0]},${p1[1]} ${p2[0]},${p2[1]}" fill="${col}"/>`;
}

function bulb(cx, cy, r, b) {
  b = Math.max(0, Math.min(1, b));
  let s = b > 0.01 ? `<circle cx="${cx}" cy="${cy}" r="${r + 26 * b}" fill="url(#glow2)" opacity="${0.3 + 0.7 * b}"/>` : '';
  const g = Math.round(220 - 0 * b);
  s += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${b > 0.01 ? `rgb(255,${g},${Math.round(138 + (1 - b) * 80)})` : '#d9dcda'}" stroke="${C.ink}" stroke-width="2"/>`;
  const d = r * 0.6;
  return s + ln(cx - d, cy - d, cx + d, cy + d, '#2b3644', 2) + ln(cx + d, cy - d, cx - d, cy + d, '#2b3644', 2);
}

// map a pointer event to SVG user coordinates
function svgPoint(svgEl, e) {
  const pt = svgEl.createSVGPoint();
  pt.x = e.clientX;
  pt.y = e.clientY;
  const m = svgEl.getScreenCTM();
  return m ? pt.matrixTransform(m.inverse()) : { x: 0, y: 0 };
}

const segHtml = (g, items, cur) =>
  `<div class="seg" data-g="${g}">${items.map(([v, t]) => `<button type="button" data-v="${v}" class="${String(v) === String(cur) ? 'on' : ''}">${esc(t)}</button>`).join('')}</div>`;
function setSeg(el, g, v) {
  el.querySelectorAll(`[data-g="${g}"] button`).forEach((b) => b.classList.toggle('on', b.dataset.v === String(v)));
}

export const ADV_SIMS = [sim9, sim10, sim11, sim12, sim13];

// 9 ---------------------------------------------------------------- oscilloscope: DC vs AC
function sim9(el) {
  const st = { mode: 'ac', u: 230, fq: 50, lines: true, cur: null };
  let raf = 0;
  el.innerHTML = `<div class="stage" id="s9"></div>
    <div class="ctrls">
      <div class="row"><span class="lbl">Burimi</span>${segHtml('mode', [['dc', 'DC (bateri)'], ['ac', 'AC (rrjeti)']], st.mode)}</div>
      <label class="slider"><span id="s9ul">Tensioni efektiv (RMS)</span><input type="range" min="0" max="250" step="1" value="${st.u}" data-k="u"><output></output></label>
      <label class="slider"><span>Frekuenca</span><input type="range" min="10" max="100" step="1" value="${st.fq}" data-k="fq"><output></output></label>
      <div class="row"><span class="lbl">Shembuj</span>
        <button class="btn sm" data-p="eu">Rrjeti: 230 V · 50 Hz</button><button class="btn sm" data-p="us">SHBA: 120 V · 60 Hz</button><button class="btn sm" data-p="car">Bateria e veturës: 12 V DC</button>
        <label class="check inline"><input type="checkbox" data-k="lines" checked> Shfaq pikun dhe vlerën efektive</label></div>
    </div>
    <div id="s9r"></div><div id="s9m"></div>
    <p class="muted small">Ekrani: 5 ms dhe 100 V për katror. Pika lëviz e ngadalësuar 50 herë, që ta ndjekësh me sy; vala në ekran është në kohën e vërtetë.</p>`;
  const H = 340, Y0 = 20, SH = 300, YC = Y0 + SH / 2, T = 40; // T in ms on screen
  let W = 760, X0 = 64, SW = 680, narrow = false;
  const ky = SH / 2 / 400;
  let kx = SW / T;
  const layout = () => {
    narrow = stage.clientWidth < 600;
    [W, X0] = narrow ? [470, 58] : [760, 64];
    SW = W - X0 - 14;
    kx = SW / T;
  };
  const upk = () => (st.mode === 'ac' ? st.u * Math.SQRT2 : st.u);
  const val = (tms) => (st.mode === 'ac' ? upk() * Math.sin(2 * Math.PI * st.fq * (tms / 1000)) : st.u);
  const yOf = (v) => YC - Math.max(-430, Math.min(430, v)) * ky;
  const stage = el.querySelector('#s9');
  const draw = () => {
    layout();
    el.querySelector('[data-k="u"] + output').textContent = `${st.u} V`;
    const fqIn = el.querySelector('[data-k="fq"]');
    fqIn.disabled = st.mode === 'dc';
    el.querySelector('[data-k="fq"] + output').textContent = st.mode === 'dc' ? '0 Hz' : `${st.fq} Hz`;
    el.querySelector('#s9ul').textContent = st.mode === 'ac' ? 'Tensioni efektiv (RMS)' : 'Tensioni DC';
    let s = `<rect x="${X0}" y="${Y0}" width="${SW}" height="${SH}" rx="6" fill="#f7faf8" stroke="${C.line}"/>`;
    for (let k = 1; k < 8; k++) s += ln(X0 + (SW / 8) * k, Y0, X0 + (SW / 8) * k, Y0 + SH, C.grid, 1);
    for (let k = 1; k < 8; k++) s += ln(X0, Y0 + (SH / 8) * k, X0 + SW, Y0 + (SH / 8) * k, k === 4 ? '#b9c3be' : C.grid, k === 4 ? 1.5 : 1);
    for (let k = -4; k <= 4; k += 2) s += tx(X0 - 8, YC - k * 100 * ky, `${k > 0 ? '+' : ''}${k * 100} V`.replace('-', '−'), { size: 12, col: C.faint, anchor: 'end' });
    for (let k = 0; k <= 8; k += 2) s += tx(X0 + (SW / 8) * k, Y0 + SH + 14, `${k * 5} ms`, { size: 12, col: C.faint, anchor: 'middle' });
    const p = upk();
    if (st.lines && st.u > 0) {
      s += ln(X0, yOf(p), X0 + SW, yOf(p), C.amberDeep, 1.5, 'stroke-dasharray="6 5"') + tx(X0 + SW - 6, yOf(p) - 10, st.mode === 'ac' ? `piku +${f(p)} V` : `${f(p)} V`, { size: 12.5, col: C.amberDeep, anchor: 'end', weight: 750, cls: 'halo' });
      if (st.mode === 'ac') {
        s += ln(X0, yOf(-p), X0 + SW, yOf(-p), C.amberDeep, 1.5, 'stroke-dasharray="6 5"') + tx(X0 + SW - 6, yOf(-p) + 12, `piku −${f(p)} V`, { size: 12.5, col: C.amberDeep, anchor: 'end', weight: 750, cls: 'halo' });
        s += ln(X0, yOf(st.u), X0 + SW, yOf(st.u), C.ok, 1.5, 'stroke-dasharray="2 4"') + tx(X0 + 8, yOf(st.u) - 10, (narrow ? `efektive ${st.u} V` : `vlera efektive ${st.u} V = nxehtësia e ${st.u} V DC`), { size: 12.5, col: C.ok, weight: 750, cls: 'halo' });
        // one period, marked on the time axis
        const per = 1000 / st.fq;
        if (per <= T) {
          const x1 = X0, x2 = X0 + per * kx, y = Y0 + SH - 14;
          s += ln(x1 + 2, y, x2 - 2, y, C.info, 1.5) + ln(x1 + 2, y - 5, x1 + 2, y + 5, C.info, 1.5) + ln(x2 - 2, y - 5, x2 - 2, y + 5, C.info, 1.5);
          s += tx((x1 + x2) / 2, y - 10, `T = ${f(per, per < 10 ? 1 : 0)} ms`, { size: 12.5, col: C.info, anchor: 'middle', weight: 750, cls: 'halo' });
        }
      }
    }
    let pts = '';
    for (let i = 0; i <= 640; i++) {
      const tms = (i / 640) * T;
      pts += `${X0 + tms * kx},${yOf(val(tms))} `;
    }
    s += `<polyline points="${pts}" fill="none" stroke="#1d7f4a" stroke-width="2.6" stroke-linejoin="round"/>`;
    s += '<circle id="s9dot" r="6" fill="#ffd36b" stroke="#b37800" stroke-width="1.5" cx="-20" cy="-20"/>';
    if (st.cur !== null) {
      const x = X0 + st.cur * kx, v = val(st.cur);
      s += ln(x, Y0, x, Y0 + SH, C.ink, 1, 'stroke-dasharray="3 3"') + `<circle cx="${x}" cy="${yOf(v)}" r="5" fill="${C.ink}"/>`;
      const right = x < X0 + SW - 150;
      s += tx(x + (right ? 10 : -10), Y0 + 16, `t = ${f(st.cur, 1)} ms   u = ${v > 0.5 ? '+' : ''}${f(v)} V`, { size: 13, anchor: right ? 'start' : 'end', weight: 750, cls: 'halo' });
    }
    el.querySelector('#s9r').innerHTML = tiles(st.mode === 'ac'
      ? [['Vlera efektive', `${st.u} V`, 'okv'], ['Piku (× √2)', `${f(p)} V`], ['Nga piku në pik', `${f(2 * p)} V`], ['Perioda T = 1 / f', `${f(1000 / st.fq, 1)} ms`], ['Ndërron drejtim', `${2 * st.fq} herë/s`]]
      : [['Tensioni', `${st.u} V`, 'okv'], ['Piku', `${st.u} V (i njëjtë)`], ['Frekuenca', '0 Hz'], ['Drejtimi', 'nuk ndërron']]);
    stage.innerHTML = svg(W, H, s, st.mode === 'ac' ? 'Osciloskopi: valë sinusoidale' : 'Osciloskopi: tension DC', 'data-scope="1"');
    el.querySelector('#s9m').innerHTML = st.mode === 'dc'
      ? status(`DC: tensioni mbetet ${st.u} V në çdo çast dhe rryma shkon gjithmonë në të njëjtin drejtim. Transformatori nuk mund ta ngrejë ose ta ulë.`, 'info')
      : st.u === 230 && st.fq === 50
        ? status('Kjo është priza jote: 230 V efektive, 325 V në pik, 50 valë në sekondë. Izolimi duhet ta durojë pikun, jo vetëm 230 V.', 'ok')
        : status(`Piku është gjithmonë √2 herë vlera efektive: ${st.u} V × 1,414 = ${f(p)} V. Me ${st.fq} Hz, një valë zgjat ${f(1000 / st.fq, 1)} ms.`, 'info');
  };
  const t0 = performance.now();
  const tick = (now) => {
    const dot = stage.querySelector('#s9dot');
    if (dot) {
      const tms = (((now - t0) / 50) % T); // 50 × slow motion
      dot.setAttribute('cx', X0 + tms * kx);
      dot.setAttribute('cy', yOf(val(tms)));
    }
    raf = requestAnimationFrame(tick);
  };
  el.addEventListener('input', (e) => {
    const k = e.target.dataset.k;
    if (k === 'u') st.u = Number(e.target.value);
    else if (k === 'fq') st.fq = Number(e.target.value);
    else return;
    draw();
  });
  el.addEventListener('change', (e) => { if (e.target.dataset.k === 'lines') { st.lines = e.target.checked; draw(); } });
  el.addEventListener('click', (e) => {
    const b = e.target.closest('[data-g="mode"] button');
    if (b) { st.mode = b.dataset.v; setSeg(el, 'mode', st.mode); draw(); return; }
    const p = e.target.closest('[data-p]');
    if (!p) return;
    const pre = { eu: ['ac', 230, 50], us: ['ac', 120, 60], car: ['dc', 12, st.fq] }[p.dataset.p];
    [st.mode, st.u, st.fq] = pre;
    el.querySelector('[data-k="u"]').value = st.u;
    el.querySelector('[data-k="fq"]').value = st.fq;
    setSeg(el, 'mode', st.mode);
    draw();
  });
  const onMove = (e) => {
    const sv = stage.querySelector('svg');
    if (!sv) return;
    const pt = svgPoint(sv, e);
    const inside = pt.x >= X0 && pt.x <= X0 + SW && pt.y >= Y0 && pt.y <= Y0 + SH;
    const nc = inside ? Math.round(((pt.x - X0) / kx) * 10) / 10 : null;
    if (nc !== st.cur) { st.cur = nc; draw(); }
  };
  stage.addEventListener('pointermove', onMove);
  stage.addEventListener('pointerdown', onMove);
  stage.addEventListener('pointerleave', () => { if (st.cur !== null) { st.cur = null; draw(); } });
  const onResize = () => { if ((stage.clientWidth < 600) !== narrow) draw(); };
  window.addEventListener('resize', onResize);
  draw();
  raf = requestAnimationFrame(tick);
  return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', onResize); };
}

// 10 ---------------------------------------------------------------- power triangle and cos φ
function sim10(el) {
  const st = { p: 1000, pf: 0.8, comp: false, target: 0.95 };
  el.innerHTML = `<div class="stage" id="s10"></div>
    <div class="ctrls">
      <label class="slider"><span>Fuqia aktive P</span><input type="range" min="100" max="3000" step="50" value="${st.p}" data-k="p"><output></output></label>
      <label class="slider"><span>Faktori i fuqisë cos φ</span><input type="range" min="0.5" max="1" step="0.01" value="${st.pf}" data-k="pf"><output></output></label>
      <div class="row"><span class="lbl">Shembuj tipikë</span>
        <button class="btn sm" data-p="heat">Ngrohës 2000 W · cos φ 1</button><button class="btn sm" data-p="motor">Motor 1000 W · cos φ ≈ 0,8</button><button class="btn sm" data-p="fluo">Fluoreshente me ballast magnetik · ≈ 0,5</button></div>
      <div class="row"><label class="check inline"><input type="checkbox" data-k="comp"> Shto kondensator paralel (korrigjim)</label>
        <label class="slider tight" id="s10t" hidden><span>cos φ i synuar</span><input type="range" min="0.8" max="1" step="0.01" value="${st.target}" data-k="target"><output></output></label></div>
    </div>
    <div id="s10r"></div><div id="s10m"></div>
    <p class="muted small">U = 230 V, 50 Hz. Rryma I = S / U = P / (U × cos φ). Kondensatori: Qc = P × (tg φ₁ − tg φ₂), C = Qc / (2π × f × U²). Shembujt janë vlera tipike; pajisja jote mund të ketë tjetër cos φ (shiko tabelën e saj).</p>`;
  const U = 230, stage = el.querySelector('#s10');
  const draw = () => {
    const { p, pf } = st;
    const phi = Math.acos(pf), q = p * Math.tan(phi), s = p / pf, i = s / U;
    const tgt = st.comp ? Math.max(pf, st.target) : pf;
    const qc = st.comp ? p * (Math.tan(phi) - Math.tan(Math.acos(tgt))) : 0;
    const q2 = q - qc, s2 = Math.hypot(p, q2), i2 = s2 / U;
    const cap = qc / (2 * Math.PI * 50 * U * U) * 1e6;
    el.querySelector('[data-k="p"] + output').textContent = `${p} W`;
    el.querySelector('[data-k="pf"] + output').textContent = f(pf, 2);
    el.querySelector('#s10t').hidden = !st.comp;
    el.querySelector('[data-k="target"] + output').textContent = f(st.target, 2);
    // triangle: P to the right, Q up, drawn as large as it fits (the labels carry the values)
    const ox = 40, oy = 360, base = Math.min(270, 310 / Math.max(Math.tan(phi), 1e-6)), k = base / p;
    const top = oy - q * k, top2 = oy - q2 * k;
    let g = '';
    g += `<polygon points="${ox},${oy} ${ox + base},${oy} ${ox + base},${top}" fill="#fff3d8" stroke="none"/>`;
    g += arrow(ox, oy, ox + base, oy, C.ok, 4) + tx(ox + base / 2, oy + 20, `P = ${f(p)} W`, { size: 14, anchor: 'middle', weight: 780, col: C.ok });
    if (q > 1) g += arrow(ox + base, oy, ox + base, top, C.bad, 4) + tx(ox + base + 10, (oy + top) / 2, `Q = ${f(q)} var`, { size: 14, weight: 780, col: C.bad });
    g += arrow(ox, oy, ox + base, top, C.ink, 4);
    const mx = ox + base / 2, my = (oy + top) / 2;
    g += tx(mx - 12, my - 8, `S = ${f(s)} VA`, { size: 14, anchor: 'end', weight: 780 });
    if (phi > 0.01) {
      const r = 46, ax = ox + r * Math.cos(phi), ay = oy - r * Math.sin(phi);
      g += `<path d="M${ox + r} ${oy} A ${r} ${r} 0 0 0 ${ax} ${ay}" fill="none" stroke="${C.amberDeep}" stroke-width="2"/>`;
      g += tx(ox + r + 10, oy - 14, `φ = ${f((phi * 180) / Math.PI)}°`, { size: 13, weight: 750, col: C.amberDeep });
    }
    if (st.comp && qc > 1) {
      g += ln(ox + base + 16, top, ox + base + 16, top2, C.info, 3, 'stroke-dasharray="5 4"') + tx(ox + base + 22, top + 14, `−Qc = ${f(qc)} var`, { size: 13, weight: 750, col: C.info });
      g += ln(ox, oy, ox + base, top2, C.info, 3, 'stroke-dasharray="7 5"') + tx(ox + base / 2 + 8, (oy + top2) / 2 + 18, `S' = ${f(s2)} VA`, { size: 13, weight: 750, col: C.info });
    }
    const tri = g;
    g = '';
    // current against cos φ from 0,5 to 1,0
    const gx = 40, gy = 40, gw = 390, gh = 300, imax = p / (U * 0.5);
    const X = (v) => gx + ((v - 0.5) / 0.5) * gw, Y = (a) => gy + gh - (a / imax) * gh * 0.92;
    g += `<rect x="${gx}" y="${gy}" width="${gw}" height="${gh}" fill="#f7faf8" stroke="${C.line}" rx="6"/>`;
    for (let v = 0.5; v <= 1.001; v += 0.1) g += ln(X(v), gy, X(v), gy + gh, C.grid, 1) + tx(X(v), gy + gh + 14, f(v, 1), { size: 12, col: C.faint, anchor: 'middle' });
    g += tx(gx + gw / 2, gy + gh + 32, 'cos φ', { size: 13, col: C.muted, anchor: 'middle', weight: 700 });
    g += tx(gx, gy - 14, `Rryma për ${f(p)} W në 230 V`, { size: 13.5, weight: 750 });
    let pts = '';
    for (let v = 0.5; v <= 1.0001; v += 0.01) pts += `${X(v)},${Y(p / (U * v))} `;
    g += `<polyline points="${pts}" fill="none" stroke="${C.info}" stroke-width="2.6"/>`;
    const i1 = p / U;
    g += ln(gx, Y(i1), gx + gw, Y(i1), C.ok, 1.5, 'stroke-dasharray="5 4"') + tx(gx + 8, Y(i1) - 10, `minimumi me cos φ 1: ${f(i1, 1)} A`, { size: 12.5, col: C.ok, weight: 750, cls: 'halo' });
    g += tx(X(0.5) + 14, Y(imax) + 2, `${f(imax, 1)} A me cos φ 0,5`, { size: 12.5, col: C.info, weight: 750, cls: 'halo' });
    g += `<circle cx="${X(pf)}" cy="${Y(i)}" r="7" fill="${C.bad}" stroke="#fff" stroke-width="2"/>`;
    g += tx(X(pf) + (pf > 0.85 ? -12 : 12), Y(i) - 14, `tani ${f(i, 1)} A`, { size: 13.5, weight: 800, col: C.bad, anchor: pf > 0.85 ? 'end' : 'start', cls: 'halo' });
    if (st.comp && qc > 1) g += `<circle cx="${X(tgt)}" cy="${Y(i2)}" r="7" fill="${C.info}" stroke="#fff" stroke-width="2"/>` + tx(X(tgt) - 12, Y(i2) + 20, `me kondensator ${f(i2, 1)} A`, { size: 13, weight: 800, col: C.info, anchor: 'end', cls: 'halo' });
    const vy = Math.max(0, Math.min(top, top2) - 40);
    stage.innerHTML = `<div class="svgpair">${svg(470, 400 - vy, `<g transform="translate(0 ${-vy})">${tri}</g>`, 'Trekëndëshi i fuqisë')}${svg(460, 380, g, 'Rryma sipas cos φ')}</div>`;
    const more = (i / i1 - 1) * 100;
    el.querySelector('#s10r').innerHTML = tiles([
      ['Fuqia aktive P', `${f(p)} W`], ['Fuqia reaktive Q', `${f(q)} var`], ['Fuqia e dukshme S', `${f(s)} VA`],
      ['Rryma e vërtetë', `${f(i, 2)} A`, pf < 0.8 ? 'badv' : ''],
      ...(st.comp && qc > 1 ? [['Kondensatori', `${f(cap, cap < 10 ? 1 : 0)} µF · ${f(qc)} var`, 'giv'], ['Rryma pas korrigjimit', `${f(i2, 2)} A`, 'okv']] : []),
    ]);
    el.querySelector('#s10m').innerHTML = pf > 0.995
      ? status('cos φ = 1: rryma dhe tensioni janë bashkë. E gjithë rryma bën punë të dobishme.', 'ok')
      : st.comp && qc > 1
        ? status(`Kondensatori prej rreth ${f(cap, 0)} µF e jep fuqinë reaktive pranë pajisjes: rryma nga rrjeti bie nga ${f(i, 2)} A në ${f(i2, 2)} A, ndërsa fuqia aktive mbetet ${f(p)} W.`, 'ok')
        : status(`Me cos φ ${f(pf, 2)}, pajisja tërheq ${f(more)} % më shumë rrymë se një ngrohës me të njëjtat vat. Kablloja dhe siguresa e ndiejnë këtë rrymë, jo vetëm vatët.`, pf < 0.8 ? 'warn' : 'info');
  };
  el.addEventListener('input', (e) => {
    const k = e.target.dataset.k;
    if (k === 'p') st.p = Number(e.target.value);
    else if (k === 'pf') st.pf = Number(e.target.value);
    else if (k === 'target') st.target = Number(e.target.value);
    else return;
    draw();
  });
  el.addEventListener('change', (e) => { if (e.target.dataset.k === 'comp') { st.comp = e.target.checked; draw(); } });
  el.addEventListener('click', (e) => {
    const b = e.target.closest('[data-p]');
    if (!b) return;
    [st.p, st.pf] = { heat: [2000, 1], motor: [1000, 0.8], fluo: [100, 0.5] }[b.dataset.p];
    el.querySelector('[data-k="p"]').value = st.p;
    el.querySelector('[data-k="pf"]').value = st.pf;
    draw();
  });
  draw();
}

// 11 ---------------------------------------------------------------- three-phase, neutral current, broken neutral
// Loads are modelled as fixed resistances R = 230² / P. With the neutral broken, the star point floats:
// Vn = Σ(Vk·Gk) / ΣGk (Millman), and every load sees Vk − Vn.
export function threePhase(powers, broken) {
  const U = 230;
  const V = [0, -120, 120].map((d) => [U * Math.cos((d * Math.PI) / 180), U * Math.sin((d * Math.PI) / 180)]);
  const G = powers.map((p) => p / (U * U));
  let vn = [0, 0];
  const gs = G.reduce((a, b) => a + b, 0);
  if (broken) vn = gs > 0 ? [V.reduce((a, v, k) => a + v[0] * G[k], 0) / gs, V.reduce((a, v, k) => a + v[1] * G[k], 0) / gs] : [0, 0];
  const vl = V.map((v) => [v[0] - vn[0], v[1] - vn[1]]);
  const il = vl.map((v, k) => [v[0] * G[k], v[1] * G[k]]);
  const iN = broken ? [0, 0] : [il.reduce((a, c) => a + c[0], 0), il.reduce((a, c) => a + c[1], 0)];
  const mag = (v) => Math.hypot(v[0], v[1]);
  // a phase with no load still shows the voltage a socket on it would have
  return { V, vn, vl, il, iN, volts: vl.map(mag), amps: il.map(mag), iNa: mag(iN), vnA: mag(vn), floating: broken && gs === 0 };
}

function sim11(el) {
  const st = { p: [2000, 2000, 2000], broken: false };
  el.innerHTML = `<div class="stage" id="s11"></div>
    <div class="ctrls">
      ${[0, 1, 2].map((k) => `<label class="slider"><span>Ngarkesa në L${k + 1}</span><input type="range" min="0" max="3000" step="100" value="${st.p[k]}" data-k="${k}"><output></output></label>`).join('')}
      <div class="row"><button class="btn danger" data-a="break"></button>
        <span class="lbl">Shembuj</span><button class="btn sm" data-p="bal">Të balancuara</button><button class="btn sm" data-p="unb">Të pabalancuara</button><button class="btn sm" data-p="one">Pothuajse gjithçka në L1</button></div>
    </div>
    <div id="s11r"></div><div id="s11m"></div>
    <p class="muted small">Modeli: ngarkesat janë rezistenca të qëndrueshme (si ngrohës), R = 230² / P. Pajisjet e vërteta sillen pak ndryshe, por rreziku është i njëjtë. Tensioni i lejuar në prizë: 207–253 V.</p>`;
  const stage = el.querySelector('#s11');
  const draw = () => {
    const r = threePhase(st.p, st.broken);
    st.p.forEach((p, k) => (el.querySelector(`[data-k="${k}"] + output`).textContent = `${p} W`));
    const bb = el.querySelector('[data-a="break"]');
    bb.textContent = st.broken ? 'Rilidh neutralin (N)' : 'Këput neutralin (N)';
    bb.classList.toggle('danger', !st.broken);
    bb.classList.toggle('primary', st.broken);
    // ---- wiring
    const yL = [52, 84, 116], yN = 320, xs = 120, xe = 500, lx = [230, 330, 430], ly = 220;
    let s = `<rect x="16" y="30" width="86" height="310" rx="10" fill="${C.sunk}" stroke="${C.line}"/>`;
    s += tx(59, 18, 'Transformatori', { size: 12.5, anchor: 'middle', col: C.muted, weight: 700 });
    ['L1', 'L2', 'L3'].forEach((n, k) => {
      s += tx(60, yL[k], n, { size: 14, anchor: 'middle', weight: 800, col: PH[k] }) + ln(xs - 18, yL[k], xe, yL[k], PH[k], 5);
    });
    s += tx(60, yN, 'N', { size: 14, anchor: 'middle', weight: 800, col: C.N });
    const nCol = st.broken ? '#9fb4d8' : C.N;
    if (st.broken) {
      s += ln(xs - 18, yN, 150, yN, C.N, 5) + ln(176, yN, xe, yN, nCol, 5);
      s += ln(152, yN - 12, 174, yN + 12, C.bad, 3) + ln(152, yN + 12, 174, yN - 12, C.bad, 3);
      s += tx(163, yN + 26, 'i këputur', { size: 12.5, anchor: 'middle', weight: 800, col: C.bad });
    } else s += ln(xs - 18, yN, xe, yN, C.N, 5);
    lx.forEach((x, k) => {
      const v = r.volts[k], bad = v > 253 || (v < 207 && st.p[k] > 0);
      s += `<circle cx="${x}" cy="${yL[k]}" r="5" fill="${PH[k]}"/>` + ln(x, yL[k], x, ly - 26, PH[k], 3) + ln(x, ly + 26, x, yN, nCol, 3) + `<circle cx="${x}" cy="${yN}" r="5" fill="${nCol}"/>`;
      const bright = st.p[k] > 0 ? Math.min(1, (v / 230) ** 2) : 0;
      s += st.p[k] > 0 ? bulb(x, ly, 24, bright) : `<rect x="${x - 18}" y="${ly - 22}" width="36" height="44" rx="6" fill="#fff" stroke="${C.line}" stroke-dasharray="4 3"/>` + tx(x, ly, 'bosh', { size: 11.5, anchor: 'middle', col: C.faint });
      s += tx(x - 10, ly - 40, `${st.p[k]} W`, { size: 12.5, anchor: 'end', col: C.muted, cls: 'halo' });
      s += tx(x + 30, ly - 8, `${f(v)} V`, { size: 15, weight: 800, col: bad ? C.bad : C.ok });
      s += tx(x + 30, ly + 12, `${f(r.amps[k], 1)} A`, { size: 13, col: C.info, weight: 700 });
      if (v > 253) s += tx(x + 30, ly + 32, 'digjet!', { size: 12.5, weight: 800, col: C.bad });
    });
    s += tx(xe, yN + 24, st.broken ? `pika e përbashkët: ${f(r.vnA)} V ndaj tokës` : `I_N = ${f(r.iNa, 1)} A`, { size: 14, anchor: 'end', weight: 800, col: st.broken ? C.bad : C.N });
    const wiring = s;
    s = '';
    // ---- phasors
    const cx = 180, cy = 190, kv = 120 / 230, ki = 110 / 13.1;
    s += `<circle cx="${cx}" cy="${cy}" r="${230 * kv}" fill="none" stroke="${C.grid}" stroke-dasharray="3 4"/>`;
    s += tx(cx, 20, 'Diagrami i vektorëve', { size: 13.5, anchor: 'middle', weight: 750 });
    const P = (v, kk) => [cx + v[0] * kk, cy - v[1] * kk];
    r.V.forEach((v, k) => {
      const [x, y] = P(v, kv);
      s += arrow(cx, cy, x, y, PH[k], 2.5) + tx(x + (v[0] >= 0 ? 8 : -8), y + (v[1] > 0 ? -10 : 12), `U${k + 1}`, { size: 13, weight: 800, col: PH[k], anchor: v[0] >= 0 ? 'start' : 'end' });
    });
    if (!st.broken) {
      r.il.forEach((v, k) => { const [x, y] = P(v, ki); s += arrow(cx, cy, x, y, PH[k], 5); });
      const [nx, ny] = P(r.iN, ki);
      if (r.iNa > 0.05) s += arrow(cx, cy, nx, ny, C.N, 4) + tx(nx + 8, ny - 8, 'I_N', { size: 13, weight: 800, col: C.N });
      else s += `<circle cx="${cx}" cy="${cy}" r="6" fill="${C.N}"/>` + tx(cx + 10, cy + 16, 'I_N = 0', { size: 13, weight: 800, col: C.N });
      s += tx(cx, 372, 'Të holla: tensionet · të trasha: rrymat', { size: 12, anchor: 'middle', col: C.muted });
    } else {
      const [nx, ny] = P(r.vn, kv);
      s += `<circle cx="${nx}" cy="${ny}" r="7" fill="${C.bad}"/>` + tx(nx + 10, ny + 16, 'N\'', { size: 13, weight: 800, col: C.bad });
      r.V.forEach((v, k) => { const [x, y] = P(v, kv); s += ln(nx, ny, x, y, PH[k], 2, 'stroke-dasharray="6 4"'); });
      s += tx(cx, 372, 'N\' = pika e përbashkët e zhvendosur', { size: 12, anchor: 'middle', col: C.muted });
    }
    stage.innerHTML = `<div class="svgpair wide">${svg(530, 385, wiring, 'Sistemi trefazor me tre ngarkesa')}${svg(360, 385, s, 'Diagrami i vektorëve')}</div>`;
    el.querySelector('#s11r').innerHTML = tiles([
      ...[0, 1, 2].map((k) => [`L${k + 1}: tensioni`, `${f(r.volts[k])} V`, r.volts[k] > 253 || (r.volts[k] < 207 && st.p[k] > 0) ? 'badv' : '']),
      [st.broken ? 'Rryma në N' : 'Rryma në neutral I_N', st.broken ? '0 A (i këputur)' : `${f(r.iNa, 1)} A`, st.broken ? 'badv' : r.iNa < 0.05 ? 'okv' : ''],
    ]);
    const hi = r.volts.map((v, k) => [v, k]).filter(([v]) => v > 253), lo = r.volts.map((v, k) => [v, k]).filter(([v, k]) => v < 207 && st.p[k] > 0);
    let msg, kind;
    if (!st.broken) {
      if (r.iNa < 0.05) [msg, kind] = ['Ngarkesa të balancuara: tri rrymat anulojnë njëra-tjetrën dhe neutrali nuk bart rrymë (I_N = 0). Të gjitha pajisjet kanë 230 V.', 'ok'];
      else [msg, kind] = [`Neutrali bart diferencën e rrymave: I_N = ${f(r.iNa, 1)} A. Tensionet mbeten 230 V sepse neutrali e mban pikën e përbashkët në vend. Tani provo ta këputësh.`, 'info'];
    } else if (r.floating || st.p.filter((p) => p > 0).length < 2) {
      [msg, kind] = ['Me një ose asnjë ngarkesë nuk rrjedh rrymë: pajisja nuk punon, por prizat e fazave të tjera kanë tension të rrezikshëm, deri në 400 V ndaj pikës së përbashkët.', 'bad'];
    } else if (!hi.length && !lo.length) {
      [msg, kind] = ['Me ngarkesa saktësisht të barabarta nuk ndryshon asgjë. Në shtëpi kjo nuk ndodh kurrë: ndrysho njërën ngarkesë dhe shiko tensionet.', 'warn'];
    } else {
      const parts = [];
      if (hi.length) parts.push(`${hi.map(([v, k]) => `L${k + 1} merr ${f(v)} V`).join(', ')}: pajisjet aty digjen`);
      if (lo.length) parts.push(`${lo.map(([v, k]) => `L${k + 1} merr vetëm ${f(v)} V`).join(', ')}: motorët nxehen dhe pajisjet fiken`);
      [msg, kind] = [`NEUTRALI I KËPUTUR: ${parts.join('; ')}. Faza me ngarkesën më të vogël merr tensionin më të lartë.`, 'bad'];
    }
    el.querySelector('#s11m').innerHTML = status(msg, kind);
  };
  el.addEventListener('input', (e) => {
    const k = e.target.dataset.k;
    if (k === undefined) return;
    st.p[Number(k)] = Number(e.target.value);
    draw();
  });
  el.addEventListener('click', (e) => {
    if (e.target.closest('[data-a="break"]')) { st.broken = !st.broken; draw(); return; }
    const b = e.target.closest('[data-p]');
    if (!b) return;
    st.p = { bal: [2000, 2000, 2000], unb: [3000, 300, 1200], one: [2500, 100, 100] }[b.dataset.p].slice();
    st.p.forEach((p, k) => (el.querySelector(`[data-k="${k}"]`).value = p));
    draw();
  });
  draw();
}

// 12 ---------------------------------------------------------------- bathroom zones and IP (IEC 60364-7-701, IEC 60529)
const DEV = [
  ['socket', 'Prizë 230 V', 'P'], ['switch', 'Çelës drite', 'Ç'], ['lum', 'Ndriçues 230 V', 'N'], ['boiler', 'Bojler', 'B'], ['shaver', 'Prizë rroje (EN 61558-2-5)', 'R'],
];
const ZN = { 0: 'Zona 0', 1: 'Zona 1', 2: 'Zona 2', out: 'Jashtë zonave' };
// [allowed, minimum IP, why]
const RULES = {
  socket: {
    0: [false, '–', 'Asnjë prizë brenda vaskës ose tabakasë.'], 1: [false, '–', 'Prizat 230 V nuk lejohen në zonën 1.'],
    2: [false, '–', 'Prizat 230 V nuk lejohen në zonën 2; këtu lejohet vetëm priza e rrojës sipas EN 61558-2-5 ose priza SELV.'],
    out: [true, 'IP20 (IP44 rekomandohet)', 'Lejohet jashtë zonave, me FID 30 mA.'],
  },
  switch: {
    0: [false, '–', 'Asnjë çelës brenda vaskës.'], 1: [false, '–', 'Në zonën 1 lejohen vetëm çelësa SELV me tension shumë të ulët.'],
    2: [false, '–', 'Çelësi 230 V nuk lejohet në zonën 2 (vetëm SELV). Vendose jashtë zonave ose përdor çelës me spango.'],
    out: [true, 'IP20', 'Lejohet jashtë zonave.'],
  },
  lum: {
    0: [false, 'IPX7', 'Në zonën 0 lejohen vetëm ndriçues të posaçëm SELV deri 12 V AC, IPX7.'],
    1: [true, 'IPX4', 'Lejohet ndriçues fiks i bërë për zonën 1, së paku IPX4 (IPX5 nëse ka rrymë uji).'],
    2: [true, 'IPX4', 'Lejohet ndriçues fiks, së paku IPX4.'], out: [true, 'IP20', 'Lejohet; jashtë zonave nuk kërkohet IP e veçantë.'],
  },
  boiler: {
    0: [false, '–', 'Bojleri nuk vendoset kurrë brenda vaskës.'],
    1: [true, 'IPX4', 'Lejohet bojler fiks, i lidhur përhershëm, nëse prodhuesi e lejon për zonën 1, së paku IPX4.'],
    2: [true, 'IPX4', 'Lejohet bojler fiks, së paku IPX4.'], out: [true, 'IP20', 'Lejohet; vendi më i mirë për bojlerin.'],
  },
  shaver: {
    0: [false, '–', 'Asnjë prizë brenda vaskës.'], 1: [false, '–', 'Priza e rrojës nuk lejohet në zonën 1.'],
    2: [true, '–', 'Lejohet në zonën 2 nëse uji nuk e godet drejtpërdrejt: ka transformator ndarës brenda.'], out: [true, '–', 'Lejohet.'],
  },
};
const LEGEND12 = `<div class="planleg">
  <h4>Zonat (pamje nga lart)</h4>
  <ul class="zleg">
    <li><i style="background:#9cc0ee"></i>Zona 0: brenda vaskës ose tabakasë · IPX7</li>
    <li><i style="background:#c9dcf5"></i>Zona 1: sipër saj, deri 2,25 m · IPX4</li>
    <li><i style="background:#e6f0fb"></i>Zona 2: 0,60 m përreth, deri 2,25 m · IPX4</li>
    <li><i style="background:#fbfcfb"></i>Jashtë zonave</li>
  </ul>
  <h4>Shkallët IP (IEC 60529)</h4>
  <dl class="ipleg"><dt>IP20</dt><dd>gishti; pa mbrojtje nga uji</dd><dt>IP44</dt><dd>spërkatje nga çdo drejtim</dd><dt>IP65</dt><dd>pa pluhur, rrymë uji</dd><dt>IP67</dt><dd>zhytje e përkohshme deri 1 m</dd></dl>
  <p class="muted small">Kliko një pajisje të vendosur për ta hequr.</p>
</div>`;
function sim12(el) {
  const st = { dev: 'socket', h: 'low', layout: 'tub', items: [] };
  el.innerHTML = `<div class="stage" id="s12"></div>
    <div class="ctrls">
      <div class="row"><span class="lbl">Pajisja</span>${segHtml('dev', DEV.map(([id, n]) => [id, n]), st.dev)}</div>
      <div class="row"><span class="lbl">Lartësia</span>${segHtml('h', [['in', 'Brenda vaskës'], ['low', 'Në mur, deri 2,25 m'], ['high', 'Mbi 2,25 m']], st.h)}</div>
      <div class="row"><span class="lbl">Banjoja</span>${segHtml('layout', [['tub', 'Me vaskë'], ['shower', 'Me tabaka dushi']], st.layout)}<button class="btn sm ghost" data-a="clear">Hiqi të gjitha</button></div>
    </div>
    <div id="s12m"></div><ol class="plist" id="s12l"></ol>
    <p class="muted small">Sipas IEC 60364-7-701: zona 1 shkon deri në 2,25 m ose deri te koka fikse e dushit nëse është më lart (këtu supozojmë që nuk është). Të gjithë qarqet e banjës kanë FID 30 mA. Rregulloret kombëtare mund të jenë më të rrepta.</p>`;
  const SC = 1.6, OX = 14, OY = 14, RW = 300, RH = 250; // room in cm
  const geo = () => (st.layout === 'tub' ? { x: 0, y: 0, w: 170, h: 75, name: 'Vaska' } : { x: 0, y: 0, w: 90, h: 90, name: 'Tabakaja e dushit' });
  const inFoot = (cx, cy) => { const g = geo(); return cx >= g.x && cx <= g.x + g.w && cy >= g.y && cy <= g.y + g.h; };
  // zone 2 reaches 0,60 m from the edge of zone 1 in every direction: the Euclidean distance to the
  // footprint rectangle, so its outline has rounded corners of radius 0,60 m
  const distToFoot = (cx, cy) => {
    const g = geo();
    const dx = Math.max(g.x - cx, 0, cx - (g.x + g.w)), dy = Math.max(g.y - cy, 0, cy - (g.y + g.h));
    return Math.hypot(dx, dy);
  };
  const zoneAt = (cx, cy, h) => {
    if (h === 'high') return 'out';
    if (inFoot(cx, cy)) return h === 'in' ? 0 : 1;
    return distToFoot(cx, cy) <= 60 ? 2 : 'out';
  };
  const stage = el.querySelector('#s12');
  const draw = () => {
    const g = geo(), X = (v) => OX + v * SC, Y = (v) => OY + v * SC;
    let s = `<rect x="${X(0)}" y="${Y(0)}" width="${RW * SC}" height="${RH * SC}" fill="#fbfcfb" stroke="${C.ink}" stroke-width="5"/>`;
    // zone 2: the footprint grown by 0,60 m with rounded corners (same rule as zoneAt), cut by the walls
    s += `<clipPath id="room12"><rect x="${X(0)}" y="${Y(0)}" width="${RW * SC}" height="${RH * SC}"/></clipPath>`;
    s += `<rect clip-path="url(#room12)" x="${X(g.x - 60)}" y="${Y(g.y - 60)}" width="${(g.w + 120) * SC}" height="${(g.h + 120) * SC}" rx="${60 * SC}" ry="${60 * SC}" fill="#e6f0fb" stroke="#8fb3e3" stroke-dasharray="6 4"/>`;
    s += `<rect x="${X(g.x)}" y="${Y(g.y)}" width="${g.w * SC}" height="${g.h * SC}" fill="#c9dcf5" stroke="#5b8fd6" stroke-width="1.5"/>`;
    s += `<rect x="${X(g.x) + 10}" y="${Y(g.y) + 10}" width="${g.w * SC - 20}" height="${g.h * SC - 20}" rx="${st.layout === 'tub' ? 24 : 6}" fill="#9cc0ee" stroke="#3f74c4"/>`;
    s += tx(X(g.x + g.w / 2), Y(g.y + g.h / 2) - 8, `${g.name}`, { size: 13, anchor: 'middle', weight: 750, col: '#1c3f73' });
    s += tx(X(g.x + g.w / 2), Y(g.y + g.h / 2) + 10, 'zona 0 brenda · zona 1 sipër', { size: 11.5, anchor: 'middle', col: '#1c3f73' });
    s += tx(X(g.x + g.w) + 8, Y(g.y + g.h) + 22, 'zona 2 (0,60 m)', { size: 12, col: '#3f74c4', weight: 700 });
    if (st.layout === 'shower') s += `<circle cx="${X(12)}" cy="${Y(12)}" r="6" fill="#3f74c4"/>` + tx(X(20), Y(12), 'koka e dushit', { size: 11, col: '#1c3f73' });
    // fixtures that do not create zones
    s += `<rect x="${X(236)}" y="${Y(0)}" width="${58 * SC}" height="${46 * SC}" rx="10" fill="#f1f3f2" stroke="${C.line}"/>` + tx(X(265), Y(23), 'lavaman', { size: 12, anchor: 'middle', col: C.muted });
    s += tx(X(265), Y(56), 'nuk krijon zonë', { size: 11, anchor: 'middle', col: C.faint });
    s += ln(X(200), Y(250), X(280), Y(250), '#fbfcfb', 7) + `<path d="M${X(200)} ${Y(250)} A ${80 * SC} ${80 * SC} 0 0 1 ${X(280)} ${Y(170)}" fill="none" stroke="${C.line}" stroke-dasharray="4 4"/>` + ln(X(280), Y(250), X(280), Y(170), C.muted, 2) + tx(X(240), Y(240), 'dera', { size: 12, anchor: 'middle', col: C.muted });
    s += tx(X(0), Y(RH) + 18, `3,00 m × 2,50 m · kliko për të vendosur: ${DEV.find((d) => d[0] === st.dev)[1]}`, { size: 12.5, col: C.muted });
    st.items.forEach((it, n) => {
      const z = zoneAt(it.x, it.y, it.h), ok = RULES[it.dev][z][0];
      const d = DEV.find((q) => q[0] === it.dev);
      s += `<g data-i="${n}" class="pitem"><circle cx="${X(it.x)}" cy="${Y(it.y)}" r="15" fill="#fff" stroke="${ok ? C.ok : C.bad}" stroke-width="3.5"/>`;
      s += tx(X(it.x), Y(it.y) + 1, d[2], { size: 13, anchor: 'middle', weight: 800, col: ok ? C.ok : C.bad });
      s += `<circle cx="${X(it.x) + 13}" cy="${Y(it.y) - 13}" r="8.5" fill="${C.ink}"/>` + tx(X(it.x) + 13, Y(it.y) - 12.5, String(n + 1), { size: 10.5, anchor: 'middle', weight: 800, col: '#fff' });
      if (it.h === 'high') s += tx(X(it.x), Y(it.y) + 26, '> 2,25 m', { size: 10.5, anchor: 'middle', col: C.muted });
      s += '</g>';
    });
    stage.innerHTML = `<div class="planwrap">${svg(510, 446, s, 'Planimetria e banjës me zonat', 'data-plan="1"')}${LEGEND12}</div>`;
    // list
    el.querySelector('#s12l').innerHTML = st.items.map((it, n) => {
      const z = zoneAt(it.x, it.y, it.h), [ok, ip, why] = RULES[it.dev][z];
      return `<li class="${ok ? 'okl' : 'badl'}"><b>${n + 1}. ${esc(DEV.find((d) => d[0] === it.dev)[1])}</b> · ${esc(ZN[z])}${it.h === 'high' ? ' (mbi 2,25 m)' : ''} · <span>${ok ? 'Lejohet' : 'Nuk lejohet'}</span>${ok && ip !== '–' ? ` · IP minimale: <b>${esc(ip)}</b>` : ''}<small>${esc(why)}</small></li>`;
    }).join('');
    const bad = st.items.filter((it) => !RULES[it.dev][zoneAt(it.x, it.y, it.h)][0]).length;
    el.querySelector('#s12m').innerHTML = !st.items.length
      ? status('Vendos pajisjet në banjo: kliko në planimetri. Provo prizën pranë vaskës dhe pastaj te dera.', 'info')
      : bad ? status(`${bad} nga ${st.items.length} pajisje janë në vend të ndaluar. Lëvizi jashtë zonave ose zgjidh pajisje të lejuar.`, 'bad')
      : status(`Të ${st.items.length} pajisjet janë në vende të lejuara. Mos harro FID 30 mA për të gjithë qarqet e banjës.`, 'ok');
  };
  el.addEventListener('click', (e) => {
    const b = e.target.closest('.seg button');
    if (b) {
      const g = b.parentElement.dataset.g;
      st[g] = b.dataset.v;
      setSeg(el, g, b.dataset.v);
      return draw();
    }
    if (e.target.closest('[data-a="clear"]')) { st.items = []; return draw(); }
    const sv = e.target.closest('svg[data-plan]');
    if (!sv) return;
    const hit = e.target.closest('.pitem');
    if (hit) { st.items.splice(Number(hit.dataset.i), 1); return draw(); }
    const pt = svgPoint(sv, e);
    const cx = (pt.x - OX) / SC, cy = (pt.y - OY) / SC;
    if (cx < 4 || cy < 4 || cx > RW - 4 || cy > RH - 4) return;
    if (st.items.length >= 12) st.items.shift();
    // "inside the tub" only exists above the tub: elsewhere the height falls back to the wall, up to 2,25 m
    let note = '';
    if (st.h === 'in' && !inFoot(cx, cy)) {
      st.h = 'low';
      setSeg(el, 'h', 'low');
      note = 'Kjo pikë është jashtë vaskës, prandaj lartësia u kthye në \u201eNë mur, deri 2,25 m\u201c.';
    }
    st.items.push({ dev: st.dev, x: Math.round(cx), y: Math.round(cy), h: st.h });
    draw();
    if (note) el.querySelector('#s12m').insertAdjacentHTML('afterbegin', status(note, 'info'));
  });
  draw();
}

// 13 ---------------------------------------------------------------- choose the protection
// verdicts: ok = right, meh = works but not the best choice, bad = wrong
const SCEN = [
  {
    t: 'Kompresor ajri në garazh', d: 'Kompresor njëfazor 2,2 kW me motor të zakonshëm (pa inverter), në prizën e garazhit. Rryma e nisjes është rreth 6 herë më e madhe se rryma e punës.',
    fields: [
      ['Kurba e siguresës', [['B', 'bad', 'Rryma e nisjes (rreth 6 × In) e kalon pragun 3–5 × In të kurbës B: siguresa hidhet sa herë ndizet kompresori.'], ['C', 'ok', 'C (5–10 × In) e duron nisjen e motorit dhe e mbron kabllon.'], ['D', 'meh', 'D funksionon, por kërkon rrymë qarku të shkurtër shumë të madhe (10–20 × In). Për këtë motor mjafton C.']]],
      ['FID-i (30 mA)', [['AC', 'bad', 'Tipi AC nuk rekomandohet më. Garazhi ka priza, dhe minimumi për shtëpi është tipi A.'], ['A', 'ok', 'Motori pa elektronikë nuk krijon DC të lëmuar: tipi A mjafton.'], ['F', 'meh', 'Funksionon, por nuk duhet: motori nuk ka inverter.'], ['B', 'meh', 'Funksionon, por është shumë më i shtrenjtë dhe pa nevojë këtu.']]],
    ],
  },
  {
    t: 'Kondicioner me inverter', d: 'Kondicioner njëfazor 3,5 kW me kompresor inverter. Manuali kërkon FID 30 mA dhe nuk e përjashton tipin F.',
    fields: [
      ['FID-i (30 mA)', [['AC', 'bad', 'Inverteri mund të japë DC të lëmuar dhe frekuenca të përziera: FID-i AC mund të verbohet dhe të mos hidhet.'], ['A', 'meh', 'Pranohet vetëm nëse manuali e lejon shprehimisht. Tipi A duron vetëm deri 6 mA DC.'], ['F', 'ok', 'Tipi F është bërë për inverterët njëfazorë: zbulon frekuenca të përziera dhe duron deri 10 mA DC.'], ['B', 'meh', 'Funksionon, por zakonisht nuk nevojitet për pajisje njëfazore.']]],
      ['Kurba e siguresës', [['B', 'ok', 'Inverteri e nis kompresorin butë, kështu që B zakonisht mjafton. Ndiq vlerën që jep manuali.'], ['C', 'ok', 'Edhe C pranohet; shumë prodhues e japin këtë në manual.'], ['D', 'bad', 'D nuk ka kuptim këtu dhe kërkon rrymë qarku të shkurtër shumë të madhe.']]],
    ],
  },
  {
    t: 'Karikues EV 11 kW', d: 'Karikues muri (wallbox) trefazor 11 kW. Në manual shkruan që NUK ka zbulim të integruar për 6 mA DC (RDC-DD).',
    fields: [
      ['FID-i (30 mA)', [['AC', 'bad', 'Asnjëherë për karikues: DC e lëmuar nga vetura e verbon.'], ['A', 'bad', 'Tipi A mjafton vetëm kur karikuesi ka RDC-DD 6 mA DC (IEC 62955). Ky nuk ka.'], ['F', 'bad', 'Edhe tipi F nuk zbulon DC të lëmuar mbi 10 mA.'], ['B', 'ok', 'Pa RDC-DD, IEC 60364-7-722 kërkon FID tipi B, që zbulon edhe DC të lëmuar.']]],
      ['FID i veçantë?', [['Po, vetëm për karikuesin', 'ok', 'Çdo pikë karikimi ka FID-in e vet. Kështu një defekt i veturës nuk e fik shtëpinë, dhe DC nuk i verbon FID-at e tjerë.'], ['Jo, bashkë me prizat', 'bad', 'Nuk lejohet: DC nga vetura mund të verbojë FID-in që mbron edhe prizat e shtëpisë.']]],
    ],
  },
  {
    t: 'Pompë uji me inverter trefazor', d: 'Pompë trefazore 4 kW e komanduar nga një inverter frekuence (VFD) trefazor.',
    fields: [
      ['FID-i', [['AC', 'bad', 'Nuk e sheh DC-në e lëmuar që jep inverteri trefazor.'], ['A', 'bad', 'Inverteri trefazor ka urë ndreqëse trefazore dhe mund të japë DC të lëmuar mbi 6 mA.'], ['F', 'bad', 'Tipi F është për inverterë njëfazorë.'], ['B', 'ok', 'Për inverterë trefazorë kërkohet tipi B. Për pajisje fikse me rrjedhje të madhe ndonjëherë përdoret 300 mA, sipas projektit.']]],
      ['Kurba e siguresës', [['B', 'meh', 'Inverteri e nis motorin butë, por rryma e ngarkimit të kondensatorëve në ndezje mund ta hedhë B-në. Ndiq manualin.'], ['C', 'ok', 'C është zgjedhja e zakonshme për VFD dhe motorë.'], ['D', 'meh', 'Funksionon vetëm me kabllo të shkurtër; nuk duhet këtu.']]],
    ],
  },
  {
    t: 'Shtëpi me rrufepritës', d: 'Shtëpi në kodër me rrufepritës (sistem mbrojtjeje nga rrufeja) në çati. Duhet zgjedhur SPD-ja në tabelën kryesore dhe mbrojtja e prizave të dhomave.',
    fields: [
      ['SPD në hyrje', [['Asnjë', 'bad', 'Rrufeja në rrufepritës fut rryma të mëdha në instalim: pa SPD rrezikohen të gjitha pajisjet.'], ['Tipi 1 (ose 1+2)', 'ok', 'Me rrufepritës duhet tipi 1 (10/350 µs), zakonisht si pajisje e kombinuar 1+2.'], ['Vetëm tipi 2', 'bad', 'Tipi 2 nuk është provuar për rrymat e rrufesë që vijnë nga rrufepritësi.'], ['Vetëm tipi 3', 'bad', 'Tipi 3 vendoset pranë pajisjeve dhe vetëm pas tipit 2.']]],
      ['Prizat e dhomave', [['B16 + FID AC', 'bad', 'Tipi AC nuk rekomandohet më për shtëpi.'], ['B16 + FID A 30 mA', 'ok', 'Kombinimi standard për priza: B16 mbron kabllon 2,5 mm², FID tipi A mbron njerëzit.'], ['C32 pa FID', 'bad', 'C32 është shumë e madhe për kabllon 2,5 mm², dhe prizat kërkojnë FID 30 mA (IEC 60364-4-41, 411.3.3).']]],
    ],
  },
  {
    t: 'Priza në fund të kabllos së gjatë', d: 'Qark prizash në punëtori, 40 m kabllo 2,5 mm². Rryma e qarkut të shkurtër në fund të kabllos është rreth 110 A.',
    fields: [
      ['Siguresa', [['B16', 'ok', 'B16 hidhet menjëherë në 5 × 16 = 80 A, dhe 110 A e kalon këtë prag.'], ['C16', 'bad', 'C16 kërkon 10 × 16 = 160 A për shkyçje të menjëhershme; me 110 A hidhet vetëm termikisht, pas sekondash.'], ['B20', 'meh', 'B20 hidhet në 100 A, por është më e madhe se sa e mbron kablloja 2,5 mm² në shumë mënyra montimi.']]],
      ['Rënia e tensionit me 16 A', [['Kontrolloje te Veglat', 'ok', 'Me 40 m, 16 A dhe ρ = 0,0225 Ω·mm²/m (IEC 60364-5-52, aneksi G), rënia del rreth 5,0 %: pikërisht në kufirin për priza. Kontrolloje gjithmonë te Veglat.'], ['Nuk ka rëndësi', 'bad', 'Me kabllo të gjata rënia e tensionit shpesh e kalon kufirin 5 %.']]],
    ],
  },
];
function sim13(el) {
  const st = { s: 0, pick: {}, checked: false };
  el.innerHTML = `<div class="scen-pick">${SCEN.map((sc, k) => `<button type="button" class="scbtn" data-s="${k}"><span>${k + 1}</span>${esc(sc.t)}</button>`).join('')}</div>
    <div class="panel slim" id="s13"></div>`;
  const box = el.querySelector('#s13');
  const draw = () => {
    el.querySelectorAll('.scbtn').forEach((b) => b.classList.toggle('on', Number(b.dataset.s) === st.s));
    const sc = SCEN[st.s];
    const all = sc.fields.every((_, k) => st.pick[k] !== undefined);
    let score = 0;
    const fields = sc.fields.map(([label, opts], k) => {
      const p = st.pick[k];
      const v = st.checked && p !== undefined ? opts[p][1] : null;
      if (v === 'ok') score++;
      return `<div class="sfield"><h4>${esc(label)}</h4>
        <div class="seg" data-f="${k}">${opts.map(([t], n) => `<button type="button" data-o="${n}" class="${p === n ? 'on' : ''}">${esc(t)}</button>`).join('')}</div>
        ${v ? `<div class="note ${v === 'ok' ? 'ok' : v === 'meh' ? 'warn' : 'bad'}"><span><b>${v === 'ok' ? 'E saktë.' : v === 'meh' ? 'Funksionon, por nuk është zgjedhja më e mirë.' : 'Gabim.'}</b> ${esc(opts[p][2])}</span></div>` : ''}</div>`;
    }).join('');
    box.innerHTML = `<p class="kicker">Skenari ${st.s + 1} nga ${SCEN.length}</p><h3>${esc(sc.t)}</h3><p>${esc(sc.d)}</p>${fields}
      <div class="actions">${st.checked ? `<span class="sres ${score === sc.fields.length ? 'ok' : ''}">${score} nga ${sc.fields.length} të sakta</span>` : ''}
        <button class="btn ${st.checked ? '' : 'primary'}" data-a="check" ${all ? '' : 'disabled'}>Kontrollo</button>
        ${st.s + 1 < SCEN.length ? `<button class="btn ${st.checked ? 'primary' : ''}" data-a="next">Skenari tjetër</button>` : ''}</div>`;
  };
  el.addEventListener('click', (e) => {
    const s = e.target.closest('[data-s]');
    if (s) { st.s = Number(s.dataset.s); st.pick = {}; st.checked = false; return draw(); }
    const o = e.target.closest('[data-o]');
    if (o) { st.pick[Number(o.parentElement.dataset.f)] = Number(o.dataset.o); st.checked = false; return draw(); }
    const a = e.target.closest('[data-a]');
    if (!a) return;
    if (a.dataset.a === 'check') st.checked = true;
    else if (a.dataset.a === 'next') { st.s++; st.pick = {}; st.checked = false; }
    draw();
  });
  draw();
}
