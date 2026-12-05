// AL Simulator web app: navigation, router and global shortcuts.
import { store, icon, MISSION_COUNT, PHASE_COUNT } from './util.js';
import { go } from './nav.js';
import * as academy from './academy.js';
import * as simulator from './simulator.js';
import * as catalog from './catalog.js';
import * as exams from './exams.js';
import * as tools from './tools.js';
import * as help from './help.js';

const SECTIONS = [
  { id: 'akademia', label: 'Akademia', sub: 'Mësimet nga zero', icon: 'academy', mod: academy },
  { id: 'simulatori', label: 'Simulatori', sub: 'Instalo vetë në dhomë', icon: 'sim', mod: simulator },
  { id: 'katalogu', label: 'Katalogu', sub: 'Pajisjet me figura', icon: 'catalog', mod: catalog },
  { id: 'veglat', label: 'Veglat', sub: 'Kalkulatorë për elektricistë', icon: 'tools', mod: tools },
  { id: 'provimet', label: 'Provimet', sub: 'Testet dhe rezultatet', icon: 'exams', mod: exams },
  { id: 'ndihma', label: 'Ndihma', sub: 'Udhëzime dhe fjalori', icon: 'help', mod: help },
];

const view = document.getElementById('view');
let current = null; // { section, cleanup }

function navHtml(active) {
  return SECTIONS.map(
    (s) => `<a href="#/${s.id}" class="${s.id === active ? 'on' : ''}" ${s.id === active ? 'aria-current="page"' : ''}>
      ${icon(s.icon)}<span><b>${s.label}</b><small>${s.sub}</small></span></a>`
  ).join('');
}

function tabsHtml(active) {
  return SECTIONS.map(
    (s) => `<a href="#/${s.id}" class="${s.id === active ? 'on' : ''}" ${s.id === active ? 'aria-current="page"' : ''}>${icon(s.icon)}<span>${s.label}</span></a>`
  ).join('');
}

function progressHtml() {
  const a = store.passedCount();
  const st = store.totalStars();
  return `<h4>Progresi yt</h4>
    <div class="prow"><span>Akademia</span><b>${a} / ${PHASE_COUNT + 1}</b></div>
    <div class="bar"><i style="width:${(a / (PHASE_COUNT + 1)) * 100}%"></i></div>
    <div class="prow"><span>Simulatori</span><b>★ ${st} / ${MISSION_COUNT * 3}</b></div>
    <div class="bar"><i style="width:${(st / (MISSION_COUNT * 3)) * 100}%"></i></div>
    <p class="keys"><kbd>F1</kbd> ndihmë <kbd>Ctrl</kbd>+<kbd>K</kbd> ose <kbd>/</kbd> kërko</p>`;
}

function route() {
  const parts = (location.hash.replace(/^#\/?/, '') || 'akademia').split('/').map(decodeURIComponent);
  let sec = SECTIONS.find((s) => s.id === parts[0]);
  if (!sec) {
    sec = SECTIONS[0];
    history.replaceState(null, '', '#/akademia');
    parts.length = 1;
  }
  if (current && current.cleanup) current.cleanup();
  document.getElementById('nav').innerHTML = navHtml(sec.id);
  document.getElementById('tabbar').innerHTML = tabsHtml(sec.id);
  view.className = `view v-${sec.id}`;
  view.innerHTML = '';
  const cleanup = sec.mod.render(view, parts.slice(1));
  current = { section: sec.id, cleanup };
  const title = view.querySelector('h1');
  document.title = `${title ? title.textContent + ' · ' : ''}AL Simulator`;
  if (!view.dataset.keepScroll) window.scrollTo(0, 0);
  view.scrollTop = 0;
}

document.addEventListener('progress', () => {
  document.getElementById('progress').innerHTML = progressHtml();
});

window.addEventListener('hashchange', route);

window.addEventListener('keydown', (e) => {
  if (e.defaultPrevented) return;
  if (e.key === 'F1') {
    e.preventDefault();
    go('#/ndihma');
  } else if (((e.ctrlKey || e.metaKey) && (e.key === 'k' || e.key === 'K')) || (e.key === '/' && !e.ctrlKey && !e.metaKey && !e.altKey && !e.target.closest('input, textarea, select, [contenteditable]'))) {
    // Ctrl+K or "/" opens the catalog search; Ctrl+F stays the browser's own find
    e.preventDefault();
    catalog.focusSearchNext();
    go('#/katalogu');
  }
});

store.load();
document.getElementById('progress').innerHTML = progressHtml();
route();

// Inside the Android app (WebView with window.AndroidBridge) the files ship in the APK: no service worker,
// and the link to the website opens in the phone's browser.
if (window.AndroidBridge) {
  const foot = document.querySelector('.side-foot');
  if (foot) foot.href = 'https://whatsthatbrother.github.io/alvolt/';
} else if ('serviceWorker' in navigator && location.protocol === 'https:') {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}

