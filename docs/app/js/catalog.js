// Katalogu: every device with a picture, what it is, technical data, common mistakes and safety.
import { ITEMS, CATS, PHASES } from './content.js';
import { esc, icon } from './util.js';
import { go } from './nav.js';

let query = '';
let cat = null;
let focusNext = false;

export function focusSearchNext() {
  focusNext = true;
}

// search ignores case and the Albanian ë / ç
const fold = (s) => s.toLowerCase().replace(/ë/g, 'e').replace(/ç/g, 'c');

export function render(view, parts) {
  if (parts[0]) {
    const it = ITEMS.find((x) => x.id === parts[0]);
    if (!it) { go('#/katalogu'); return; }
    return detail(view, it);
  }
  return list(view);
}

function list(view) {
  view.innerHTML = `
    <header class="head">
      <h1>Katalogu</h1>
      <p class="lead">Pajisjet që përdor një elektricist në shtëpi: si duken, si i njeh, të dhënat teknike dhe gabimet që bëhen më shpesh.</p>
    </header>
    <div class="filters">
      <label class="search">${icon('search')}<input type="search" id="q" placeholder="Kërko: kabllo, FID, WAGO, prizë…" value="${esc(query)}" aria-label="Kërko në katalog"></label>
      <div class="cats" role="group" aria-label="Kategoritë">
        <button data-cat="" class="${cat ? '' : 'on'}">Të gjitha</button>
        ${CATS.map((c) => `<button data-cat="${c.id}" class="${cat === c.id ? 'on' : ''}">${esc(c.name)}</button>`).join('')}
      </div>
    </div>
    <div class="grid" id="grid"></div>`;
  const grid = view.querySelector('#grid');
  const fill = () => {
    const q = fold(query.trim());
    const hits = ITEMS.filter((it) => (!cat || it.cat === cat) && (!q || fold([it.name, it.en, it.local, it.short, it.id].join(' ')).includes(q)));
    grid.innerHTML = hits.length
      ? hits.map((it) => `<a class="card" href="#/katalogu/${it.id}">
          <span class="cimg"><img src="../assets/katalog/${it.id}.jpg" alt="" loading="lazy" width="900" height="640"></span>
          <span class="cbody"><small>${esc(CATS.find((c) => c.id === it.cat).name)}</small><b>${esc(it.name)}</b><span>${esc(it.short)}</span></span></a>`).join('')
      : `<div class="empty"><p>Asgjë për “${esc(query)}”.</p><p class="muted">Provo një fjalë tjetër, p.sh. “siguresë”, “kabllo” ose “prizë”, ose zgjidh “Të gjitha”.</p></div>`;
  };
  const input = view.querySelector('#q');
  input.addEventListener('input', () => { query = input.value; fill(); });
  view.querySelector('.cats').addEventListener('click', (e) => {
    const b = e.target.closest('[data-cat]');
    if (!b) return;
    cat = b.dataset.cat || null;
    view.querySelectorAll('.cats button').forEach((x) => x.classList.toggle('on', x === b));
    fill();
  });
  fill();
  if (focusNext) { focusNext = false; input.focus(); input.select(); }
}

function detail(view, it) {
  const c = CATS.find((x) => x.id === it.cat);
  const rel = it.related.map((id) => ITEMS.find((x) => x.id === id)).filter(Boolean);
  view.innerHTML = `
    <a class="crumb" href="#/katalogu">${icon('back')}Katalogu</a>
    <article class="item">
      <div class="ihero">
        <figure class="iimg"><img src="../assets/katalog/${it.id}.jpg" alt="${esc(it.name)}" width="900" height="640"></figure>
        <div class="ihead">
          <p class="kicker">${esc(c.name)}</p>
          <h1>${esc(it.name)}</h1>
          <p class="names"><span>Anglisht: <b>${esc(it.en)}</b></span><span>Në shitore: <b>${esc(it.local)}</b></span></p>
          <p class="lead">${esc(it.short)}</p>
          ${it.phase !== null ? `<a class="chip" href="#/akademia/${it.phase + 1}">Mësoje në Akademi: Faza ${it.phase + 1} – ${esc(PHASES[it.phase].title)}</a>` : ''}
        </div>
      </div>
      <div class="icols">
        <div>
          <section><h2>Çfarë është</h2><p>${esc(it.what)}</p></section>
          <section><h2>Ku përdoret</h2><p>${esc(it.whereUsed)}</p></section>
          <section><h2>Si ta njohësh</h2><p>${esc(it.recognize)}</p></section>
          <section><h2>Gabimet e zakonshme</h2><ul class="mistakes">${it.mistakes.map((x) => `<li>${icon('cross')}<span>${esc(x)}</span></li>`).join('')}</ul></section>
        </div>
        <div>
          <section class="specs"><h2>Të dhënat teknike</h2><dl>${it.specs.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl></section>
          ${it.safety ? `<section class="safety">${icon('warn')}<div><h2>Siguria</h2><p>${esc(it.safety)}</p></div></section>` : ''}
        </div>
      </div>
      ${rel.length ? `<section class="related"><h2>Shiko edhe</h2><div class="chips">${rel.map((r) => `<a class="chip" href="#/katalogu/${r.id}"><img src="../assets/katalog/${r.id}.jpg" alt="" loading="lazy">${esc(r.name)}</a>`).join('')}</div></section>` : ''}
    </article>`;
}
