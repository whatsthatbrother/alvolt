// Landing page: language switch, the live circuit demo, catalog rail, roadmap and release notes.
import { ITEMS } from './app/js/content.js';
import { ROADMAP, MISSION_PHASE } from './app/js/model.js';

const EN = {
  'nav.how': 'How it works', 'nav.catalog': 'Catalog', 'nav.download': 'Download',
  'cta.open': 'Open in browser', 'cta.start': 'Start free in the browser', 'cta.windows': 'Download for Windows',
  'hero.title': 'Learn home wiring by connecting it yourself.',
  'hero.lead': 'From the first volt to the RCD: short lessons, simulations, a room where you run live, neutral and earth yourself, and a catalog that shows you every cable, breaker and socket.',
  'hero.meta': 'Lessons in Albanian · no account · progress stays on your device',
  'demo.title': 'Try it: click the switch', 'demo.off': 'Light: off', 'demo.on': 'Light: on',
  'demo.panel': 'Panel', 'demo.on1': 'on (I)', 'demo.switch': 'Switch', 'demo.lamp': 'Lamp',
  'demo.note0': 'The switch breaks the live conductor (brown). Neutral (blue) and earth (green-yellow) go straight to the lamp.',
  'demo.note1': 'Current flows: live through the switch to the lamp, back through the neutral. Earth carries nothing – it is there for a fault.',
  'how.title': 'Every phase has four steps',
  'how.s1': 'Intro', 'how.s1t': 'What you will learn, how long it takes and why it matters.',
  'how.s2': 'Learn', 'how.s2t': 'Short cards with examples from a real home and one sentence to remember.',
  'how.s3': 'Try', 'how.s3t': 'A simulation: change the volts, burn out a lamp, break the insulation and watch the RCD.',
  'how.s4': 'Test', 'how.s4t': 'Eight questions with explanations. 80% opens the next phase.',
  'p1.title': 'The Academy: 13 phases, from zero to advanced',
  'p1.text': 'Volts, amps and ohms with the water analogy. Power and the bill. Live, neutral and earth. Lamp and switch, series and parallel, two-way switches, cables with breakers and the RCD. Then the advanced level: alternating current, cos φ, three-phase, earthing and bathrooms, advanced protection. At the end a 20-question final exam and a certificate you can print.',
  'p1.link': 'Open the Academy',
  'p2.title': 'The Simulator: wiring a room',
  'p2.text': 'Pick the brown, blue or green-yellow conductor and connect the panel, the WAGO box, the switch, lamps and sockets. Switch the breaker on and watch the current flow. The check shows every mistake: switch in the neutral, socket without earth, wrong colour, short circuit.',
  'p2.link': 'Open the Simulator',
  'p3.title': 'Simulations you can touch',
  'p3.text': 'Each phase has its own simulation: a multimeter to find the live wire, a cable that overheats when the breaker is too big, a faulty washing machine with and without earth and RCD.',
  'p3.link': 'Try the first simulation',
  'cat.title': 'The catalog: know a device before you buy it',
  'cat.lead': '15 devices with a 3D picture, the shop name and the English name, technical data according to EN standards, how to recognise it and the most common mistakes.',
  'road.title': 'Simulator roadmap: 10 phases', 'road.lead': 'Marked phases have missions ready. Every new version adds more.',
  'p4.title': 'Multimeter, voltage tester and IEC diagrams',
  'p4.text': 'Measure the voltage between any two terminals, continuity with the power off, and find the live wire with a voltage tester. Wire a full board with main switch, 30 mA RCD, B10 and B16, or track down a broken neutral and an earth leakage. One click shows the same work as a diagram with IEC 60617 symbols.',
  'p4.link': 'See the missions',
  'p5.title': "The electrician's tools",
  'p5.text': "Voltage drop according to IEC 60364-5-52, choosing cable and breaker from power and length, Ohm's law with the formula wheel, and conductor colours today and in old installations. Every result shows the formula too.",
  'p5.link': 'Open the tools',
  'dl.title': 'Get AL Simulator',
  'dl.web': 'In the browser', 'dl.webt': 'Works on computers, tablets and phones. On a phone you can add it to the home screen and it opens like an app, even offline.',
  'dl.and': 'For Android', 'dl.andt': 'The full app, working offline. Android 7.0 or newer. It asks for no permissions.', 'dl.andbtn': 'Download .apk',
  'dl.andhow': 'On the phone, open the downloaded file and allow installing from this source when Android asks.',
  'dl.win': 'For Windows', 'dl.wint': 'A single program, no installation. Windows 10 and 11, 64-bit.', 'dl.winbtn': 'Download .zip',
  'dl.smart': 'If Windows says "Windows protected your PC", click "More info" and then "Run anyway". The program is not signed.',
  'dl.news': "What's new",
  'foot.warn': 'AL Simulator is for learning how electricity works. Work on 230/400 V installations needs care, proper tools and, under the rules in Kosovo, a licensed electrician.',
  'foot.code': 'Source on GitHub', 'foot.free': 'Free',
};

const SQ = {};
document.querySelectorAll('[data-i]').forEach((el) => (SQ[el.dataset.i] = el.textContent));
SQ['demo.on'] = 'Drita: ndezur';
SQ['demo.note1'] = 'Rryma rrjedh: faza kalon nga çelësi te llamba dhe kthehet nga neutrali. Toka nuk mban rrymë – është aty për rastin e defektit.';

let lang = 'sq';
let release = null;
const t = (k) => (lang === 'en' ? EN[k] : SQ[k]) ?? SQ[k] ?? k;

function setLang(l) {
  lang = l === 'en' ? 'en' : 'sq';
  document.documentElement.lang = lang;
  document.querySelectorAll('[data-i]').forEach((el) => (el.textContent = t(el.dataset.i)));
  document.querySelectorAll('[data-lang]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.lang === lang)));
  try { localStorage.setItem('alsim.lang', lang); } catch (_) { /* ignore */ }
  demoText();
  news();
  lists();
}

// ---------------------------------------------------------------- the live demo
const demo = document.getElementById('demo');
const sw = document.getElementById('sw');
let on = false;
function demoText() {
  document.getElementById('dstate').textContent = t(on ? 'demo.on' : 'demo.off');
  document.getElementById('dstate').classList.toggle('on', on);
  document.getElementById('dnote').textContent = t(on ? 'demo.note1' : 'demo.note0');
}
function toggle() {
  on = !on;
  demo.classList.toggle('on', on);
  sw.setAttribute('aria-pressed', String(on));
  const lever = document.getElementById('lever');
  lever.setAttribute('x2', on ? '310' : '300');
  lever.setAttribute('y2', on ? '130' : '100');
  sw.classList.remove('hint-pulse');
  demoText();
}
sw.addEventListener('click', toggle);
sw.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); } });
sw.classList.add('hint-pulse');

// ---------------------------------------------------------------- catalog rail and roadmap
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const ROAD_EN = [
  ['First connection', 'Run L, N and PE, switch the breaker on and test'],
  ['Placing the devices', 'Sockets, switches and lights: where and how high'],
  ['Cables', 'Type, cross-section, length and cost'],
  ['The distribution board', 'B10/B16 breakers, circuits and labels'],
  ['RCDs and protection', '30 mA RCD, RCBO, SPD and faults'],
  ['Advanced switching', 'Two-way, intermediate, double, relays'],
  ['Appliances and load', 'Water heater, washing machine, AC, overload'],
  ['The whole house', 'Several rooms, kitchen and bathroom'],
  ['Three-phase', '400 V, the cooker and balancing the phases'],
  ['Faults and the exam', 'Find faults with a multimeter – final exam'],
];
function lists() {
  document.getElementById('rail').innerHTML = ITEMS.map((it) => {
    const [title, sub] = lang === 'en' ? [it.en, it.name] : [it.name, it.en];
    return `<a href="app/#/katalogu/${it.id}"><img src="assets/katalog/${it.id}.jpg" alt="" loading="lazy" width="900" height="640"><span>${esc(title)}</span><small>${esc(sub)}</small></a>`;
  }).join('');
  document.getElementById('road').innerHTML = ROADMAP.map(([title, sub], i) => {
    const [t2, s2] = lang === 'en' ? ROAD_EN[i] : [title, sub];
    const n = MISSION_PHASE.filter((p) => p === i).length;
    const tag = !n ? '' : lang === 'en' ? (n === 1 ? '1 mission' : `${n} missions`) : (n === 1 ? '1 mision' : `${n} misione`);
    return `<li class="${n ? 'now' : ''}"><span class="n">${i + 1}</span><b>${esc(t2)}</b><small>${esc(s2)}</small>${tag ? `<em>${tag}</em>` : ''}</li>`;
  }).join('');
}

// ---------------------------------------------------------------- release notes (version.json)
function news() {
  const box = document.getElementById('news');
  if (!release) return;
  box.innerHTML = release.releases.slice(0, 3).map((r) => `<h4>v${esc(r.version)}<span>${esc(r.date)}</span></h4><ul>${(r.notes[lang] || r.notes.sq).map((n) => `<li>${esc(n)}</li>`).join('')}</ul>`).join('');
  const w = release.windows;
  const mb = (n) => n.toString().replace('.', lang === 'sq' ? ',' : '.');
  document.getElementById('winmeta').textContent = `v${w.version || release.version} · ${mb(w.size_mb)} MB`;
  const a = release.android;
  if (a) document.getElementById('andmeta').textContent = `v${a.version} · ${mb(a.size_mb)} MB`;
  document.querySelectorAll('.ver').forEach((v) => (v.textContent = `v${release.version}`));
}
fetch('version.json', { cache: 'no-cache' })
  .then((r) => r.json())
  .then((j) => {
    release = j;
    document.getElementById('winlink').href = j.windows.url;
    if (j.android) document.getElementById('andlink').href = j.android.url;
    news();
  })
  .catch(() => {});

lists();
document.querySelectorAll('[data-lang]').forEach((b) => b.addEventListener('click', () => setLang(b.dataset.lang)));
let saved = 'sq';
try { saved = localStorage.getItem('alsim.lang') || 'sq'; } catch (_) { /* ignore */ }
if (saved === 'en') setLang('en');
