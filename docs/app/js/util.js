// Small shared helpers: escaping, progress storage, random, icons.

export const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export const PASS = 80;
export const FINAL = 8;

// ---------------------------------------------------------------- progress

const KEY = 'alsim.progress.v1';

export const MISSION_COUNT = 8;

// same storage key as 0.1: older saves have 5 mission entries and are extended with zeros
function blank() {
  return { best: Array(9).fill(0), stars: Array(MISSION_COUNT).fill(0) };
}

export const store = {
  data: blank(),
  load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const d = JSON.parse(raw);
        const b = blank();
        (d.best || []).slice(0, 9).forEach((v, i) => (b.best[i] = clampInt(v, 0, 100)));
        (d.stars || []).slice(0, MISSION_COUNT).forEach((v, i) => (b.stars[i] = clampInt(v, 0, 3)));
        this.data = b;
      }
    } catch (_) {
      this.data = blank();
    }
  },
  save() {
    try {
      localStorage.setItem(KEY, JSON.stringify(this.data));
    } catch (_) {
      /* private mode or full storage: progress stays for this visit only */
    }
    document.dispatchEvent(new CustomEvent('progress'));
  },
  reset() {
    this.data = blank();
    this.save();
  },
  unlockedPhase(i) {
    const b = this.data.best;
    if (i === FINAL) return b.slice(0, FINAL).every((v) => v >= PASS);
    return i === 0 || b[i - 1] >= PASS;
  },
  passedCount() {
    return this.data.best.filter((v) => v >= PASS).length;
  },
  totalStars() {
    return this.data.stars.reduce((a, b) => a + b, 0);
  },
};

function clampInt(v, lo, hi) {
  const n = Math.round(Number(v) || 0);
  return Math.max(lo, Math.min(hi, n));
}

export function shuffle(a) {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function stars(n) {
  let s = '';
  for (let k = 0; k < 3; k++) s += `<span class="star${k < n ? ' on' : ''}">★</span>`;
  return `<span class="stars" aria-label="${n} nga 3 yje">${s}</span>`;
}

// ---------------------------------------------------------------- icons (24×24, stroke)

const P = {
  academy: '<path d="M3 8.5 12 4l9 4.5-9 4.5z"/><path d="M7 10.5v5c1.5 1.4 3.2 2 5 2s3.5-.6 5-2v-5"/><path d="M21 8.5v6"/>',
  sim: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8" cy="10" r="1.6"/><circle cx="16" cy="14" r="1.6"/><path d="M9.6 10H13v4h1.4"/>',
  catalog: '<rect x="3.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.5"/>',
  exams: '<path d="M8 4h8l1 2h2v14H5V6h2z"/><path d="m8.5 12.5 2.2 2.2 4.8-4.8"/>',
  help: '<circle cx="12" cy="12" r="8.5"/><path d="M9.6 9.4a2.5 2.5 0 1 1 3.4 2.3c-.7.3-1 .8-1 1.5v.4"/><path d="M12 16.6v.2"/>',
  back: '<path d="M14.5 6 8.5 12l6 6"/>',
  next: '<path d="m9.5 6 6 6-6 6"/>',
  lock: '<rect x="5.5" y="10.5" width="13" height="9.5" rx="2"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/>',
  check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  cross: '<path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/>',
  warn: '<path d="M12 4 2.8 19.5h18.4z"/><path d="M12 10v4.5"/><path d="M12 17.2v.1"/>',
  search: '<circle cx="10.5" cy="10.5" r="6"/><path d="m15 15 5 5"/>',
  undo: '<path d="M9 7 4.5 11.5 9 16"/><path d="M4.5 11.5H14a5.5 5.5 0 0 1 0 11h-2"/>',
  scissors: '<circle cx="6.5" cy="7" r="2.5"/><circle cx="6.5" cy="17" r="2.5"/><path d="M8.6 8.4 19 17M8.6 15.6 19 7"/>',
  reset: '<path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3"/><path d="M4.5 4.5v4h4"/>',
  bolt: '<path d="M13 2.5 5 13.5h6l-1 8 8-11h-6z"/>',
  info: '<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5.5"/><path d="M12 7.6v.1"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  download: '<path d="M12 4v11"/><path d="m7 10.5 5 5 5-5"/><path d="M5 19.5h14"/>',
  meter: '<rect x="6" y="2.5" width="12" height="19" rx="2.5"/><rect x="8.5" y="5" width="7" height="4.5" rx="1"/><circle cx="12" cy="15" r="2.6"/>',
  tester: '<path d="M4 20 15.5 8.5"/><path d="m14 4 6 6-3 3-6-6z"/><circle cx="18.5" cy="5.5" r="1.2"/>',
  tools: '<path d="M14.5 6.5a4 4 0 0 0-5.3 5.3L4 17l3 3 5.2-5.2a4 4 0 0 0 5.3-5.3L15 12l-3-3z"/>',
  star: '<path d="m12 4 2.4 5 5.4.7-4 3.7 1 5.4-4.8-2.6-4.8 2.6 1-5.4-4-3.7 5.4-.7z"/>',
};

export function icon(name, cls = '') {
  return `<svg class="ic ${cls}" viewBox="0 0 24 24" aria-hidden="true">${P[name] || ''}</svg>`;
}
