// Circuit-diagram view of the simulator: the same devices and conductors drawn with
// IEC 60617 graphical symbols, so that learners practise reading drawings.
import { KIND, termPos } from './model.js';

const INK = '#17202c';
const st = `stroke="${INK}" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"`;
const line = (x1, y1, x2, y2, extra = '') => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" ${st} ${extra}/>`;
const dot = (x, y, r = 3.2) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${INK}"/>`;
const txt = (x, y, s, anchor = 'middle', cls = 'sc-t') => `<text x="${x}" y="${y}" class="${cls}" text-anchor="${anchor}">${s}</text>`;

// protective earth symbol (IEC 60417-5019): earth bars inside a circle
function peMark(x, y) {
  return `<circle cx="${x}" cy="${y}" r="8" ${st} stroke-width="1.6"/>` +
    line(x, y - 5, x, y - 1, 'stroke-width="1.6"') + line(x - 5, y - 1, x + 5, y - 1, 'stroke-width="1.6"') +
    line(x - 3.2, y + 2, x + 3.2, y + 2, 'stroke-width="1.6"') + line(x - 1.4, y + 5, x + 1.4, y + 5, 'stroke-width="1.6"');
}

// make contact (S00227), vertical: fixed contact at (x, y1), moving contact pivots at (x, y2)
function vContact(x, y1, y2, closed, { cross = false, bar = false } = {}) {
  let s = line(x, y1 - 10, x, y1);
  s += closed ? line(x, y2, x, y1) : line(x, y2, x - 14, y1 + 3);
  s += line(x, y2, x, y2 + 10);
  if (cross) s += line(x - 4, y1 - 4, x + 4, y1 + 4) + line(x + 4, y1 - 4, x - 4, y1 + 4); // circuit-breaker function
  if (bar) s += line(x - 5, y1, x + 5, y1); // disconnector function
  return s;
}

export function background(scene) {
  let s = `<rect x="0" y="0" width="1000" height="640" fill="#ffffff"/>`;
  s += `<defs><pattern id="sgrid" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0V20" fill="none" stroke="#eef1f3" stroke-width="1"/></pattern></defs>`;
  s += `<rect x="0" y="0" width="1000" height="640" fill="url(#sgrid)"/>`;
  s += `<rect x="10" y="10" width="980" height="620" fill="none" stroke="#c6cdd1" stroke-width="1.5"/>`;
  s += `<rect x="740" y="598" width="250" height="32" fill="#fff" stroke="#c6cdd1" stroke-width="1.5"/>`;
  s += txt(865, 619, scene === 'board' ? 'Skema e tabelës · IEC 60617' : 'Skema e instalimit · IEC 60617', 'middle', 'sc-tb');
  return s;
}

// symbol for one device; rect = [x, y, w, h]
export function symbol(c, rect, { power, lit, designation, breaker, rcd }) {
  const [x, y, w, h] = rect;
  const cx = c.x, cy = c.y;
  const tp = (t) => termPos(c, t);
  let s = '';
  switch (c.kind) {
    case 'Lamp': {
      const r = 20;
      const [lx] = tp(0), [nx] = tp(1), [px, py] = tp(2);
      s += `<circle cx="${cx}" cy="${cy - 6}" r="${r}" ${st} ${lit ? 'fill="#fff2c4"' : ''}/>`;
      const d = r * 0.7;
      s += line(cx - d, cy - 6 - d, cx + d, cy - 6 + d) + line(cx + d, cy - 6 - d, cx - d, cy - 6 + d);
      s += `<path d="M${lx} ${py - 14} V${cy + 22} H${cx - 8} V${cy + 12}" ${st}/>`;
      s += `<path d="M${nx} ${py - 14} V${cy + 26} H${cx + 8} V${cy + 12}" ${st}/>`;
      s += line(px, py - 14, px, cy + 20) + peMark(px + 14, cy + 14);
      break;
    }
    case 'Socket': {
      const [lx] = tp(0), [nx] = tp(1), [px, py] = tp(2);
      // socket-outlet with protective contact: half circle, base line and the earth contact line
      s += `<path d="M${cx - 18} ${cy + 6} A18 18 0 0 1 ${cx + 18} ${cy + 6}" ${st}/>` + line(cx - 18, cy + 6, cx + 18, cy + 6) + line(cx, cy - 12, cx, cy - 22);
      s += `<path d="M${lx} ${py - 14} V${cy + 18} H${cx - 6} V${cy + 6}" ${st}/>`;
      s += `<path d="M${nx} ${py - 14} V${cy + 22} H${cx + 6} V${cy + 6}" ${st}/>`;
      s += `<path d="M${px} ${py - 14} V${cy - 22} H${cx}" ${st} stroke-dasharray="5 3"/>`;
      break;
    }
    case 'Switch': {
      const [ax, ay] = tp(0), [bx] = tp(1);
      const yc = cy;
      s += line(ax, ay - 14, ax, yc) + line(bx, ay - 14, bx, yc - 0) + dot(ax, yc, 2.4);
      s += c.closed ? line(ax, yc, bx, yc) : line(ax, yc, bx - 2, yc - 16);
      s += line(bx - 6, yc, bx, yc);
      break;
    }
    case 'Switch2': {
      const [ax, ay] = tp(0), [x1] = tp(1), [x2] = tp(2);
      const y1 = cy - 12, y2 = cy + 8;
      s += line(ax, ay - 14, ax, cy) + dot(ax, cy, 2.4);
      s += `<path d="M${x1} ${ay - 14} V${y2} H${x1 + 10}" ${st}/>` + `<path d="M${x2} ${ay - 14} V${y1}" ${st}/>`;
      // the moving contact points to traveller 1 (position false) or 2 (position true)
      s += c.closed ? line(ax, cy, x2, y1) : line(ax, cy, x1 + 10, y2);
      s += txt(x1 - 2, y + 12, '1', 'middle', 'sc-s') + txt(x2 + 2, y + 12, '2', 'middle', 'sc-s');
      break;
    }
    case 'MCB': {
      const [tx, ty] = tp(0), [, by] = tp(1);
      s += line(tx, ty + 14, tx, cy - 22);
      s += vContact(cx, cy - 12, cy + 14, c.closed, { cross: true });
      s += line(cx, cy + 24, cx, by - 14);
      s += `<rect x="${cx - 30}" y="${cy - 2}" width="14" height="14" ${st} stroke-width="1.4"/>` + txt(cx - 23, cy + 9, 'I>', 'middle', 'sc-s');
      s += line(cx - 16, cy + 5, cx - 7, cy + 2, 'stroke-dasharray="3 2" stroke-width="1.4"');
      s += txt(cx + 10, cy + 4, c.rating || '', 'start', 'sc-s');
      break;
    }
    case 'Main':
    case 'RCD': {
      const poles = [[tp(0), tp(2)], [tp(1), tp(3)]];
      const closed = c.kind === 'Main' ? power : c.closed;
      poles.forEach(([[tx, ty], [, by]]) => {
        s += line(tx, ty + 14, tx, cy - 26);
        s += vContact(tx, cy - 16, cy + 8, closed, { bar: c.kind === 'Main', cross: c.kind === 'RCD' });
        s += line(tx, cy + 18, tx, by - 14);
      });
      const [[ax]] = poles[0], [[bx]] = poles[1];
      s += line(ax - 7, cy - 4, bx - 7, cy - 4, 'stroke-dasharray="4 3" stroke-width="1.4"');
      if (c.kind === 'RCD') {
        s += `<ellipse cx="${(ax + bx) / 2}" cy="${cy + 28}" rx="${(bx - ax) / 2 + 12}" ry="6" ${st} stroke-width="1.6"/>`;
        s += txt(bx + 16, cy + 32, 'IΔ', 'start', 'sc-s');
      }
      break;
    }
    case 'Panel': {
      const [lx, ly] = tp(0), [nx] = tp(1), [px] = tp(2);
      s += `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke="${INK}" stroke-width="1.4" stroke-dasharray="10 4 2 4"/>`;
      s += txt(x + 8, y + 16, '~ 230 V', 'start', 'sc-s');
      s += line(lx, y + 22, lx, cy - 8) + vContact(lx, cy + 2, cy + 22, power, { cross: true }) + line(lx, cy + 32, lx, ly - 14);
      s += line(nx, y + 22, nx, ly - 14) + line(px, y + 22, px, ly - 14);
      s += txt(lx + 12, cy + 18, breaker || '', 'start', 'sc-s');
      if (rcd) s += `<ellipse cx="${(lx + nx) / 2}" cy="${cy + 38}" rx="22" ry="5" ${st} stroke-width="1.4"/>` + txt(nx + 10, cy + 42, 'IΔ', 'start', 'sc-s');
      break;
    }
    case 'Supply': {
      s += `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke="${INK}" stroke-width="1.4" stroke-dasharray="10 4 2 4"/>`;
      s += txt(cx, y + 20, 'Rrjeti TN-S ~ 230 V, 50 Hz', 'middle', 'sc-s');
      KIND.Supply.terms.forEach((_, t) => { const [tx, ty] = tp(t); s += line(tx, y + 30, tx, ty - 14); });
      break;
    }
    case 'JBox': {
      s += `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke="${INK}" stroke-width="1.2" stroke-dasharray="5 4"/>`;
      KIND.JBox.terms.forEach((_, t) => { const [tx, ty] = tp(t); s += line(tx, cy, tx, ty - 14) + dot(tx, cy); });
      break;
    }
    case 'BarN':
    case 'BarPE': {
      s += line(x + 6, cy, x + w - 6, cy, `stroke-width="5"`);
      KIND[c.kind].terms.forEach((_, t) => { const [tx, ty] = tp(t); s += line(tx, cy, tx, ty - 14) + dot(tx, cy, 3.6); });
      if (c.kind === 'BarPE') s += peMark(x + w + 14, cy);
      break;
    }
    default:
      break;
  }
  // designation beside the symbol, clear of the conductors: wires that detour around a device run 12–26 px
  // left of the device they enter, so the label goes to the right (busbars and the supply keep the left side)
  if (c.kind === 'BarN' || c.kind === 'BarPE') s += txt(x - 8, y + h / 2 + 4, designation, 'end', 'sc-d');
  else if (c.kind === 'Supply' || c.kind === 'Panel') s += txt(x - 4, y + 12, designation, 'end', 'sc-d');
  else s += txt(x + w + 5, y + 14, designation, 'start', 'sc-d');
  return s;
}
