// Provimet: every test and mission result in one place.
import { PHASES } from './content.js';
import { MISSIONS } from './model.js';
import { store, esc, icon, stars, PASS, FINAL } from './util.js';
import { resetQuiz } from './academy.js';

export function render(view) {
  const b = store.data.best;
  const row = (i, title, href) => {
    const open = store.unlockedPhase(i);
    const passed = b[i] >= PASS;
    const res = passed ? `<span class="res ok">${icon('check')}${b[i]}%</span>` : b[i] > 0 ? `<span class="res">${b[i]}%</span>` : `<span class="res faint">–</span>`;
    const act = !open ? `<span class="res faint">${icon('lock')}E mbyllur</span>` : `<a class="btn ${b[i] > 0 ? '' : 'primary'} sm" href="${href}">${b[i] > 0 ? 'Provo sërish' : 'Bëj testin'}</a>`;
    return `<tr><td class="n">${i === FINAL ? icon('star') : i + 1}</td><th scope="row">${esc(title)}</th><td>${res}</td><td class="act">${act}</td></tr>`;
  };
  const rows = PHASES.map((p, i) => row(i, p.title, `#/akademia/${i + 1}/testi`)).join('') + row(FINAL, 'Provimi final', '#/akademia/finali/fillo');
  const st = store.data.stars;
  const mrows = MISSIONS.map((m, i) => {
    const open = i === 0 || st[i - 1] > 0;
    return `<tr><td class="n">${i + 1}</td><th scope="row">${esc(m.title.replace(/^\d+\.\s*/, ''))}</th><td>${open ? stars(st[i]) : `<span class="res faint">${icon('lock')}E mbyllur</span>`}</td>
      <td class="act">${open ? `<a class="btn sm ${st[i] > 0 ? '' : 'primary'}" href="#/simulatori/${i + 1}">${st[i] > 0 ? 'Hape' : 'Fillo'}</a>` : ''}</td></tr>`;
  }).join('');
  view.innerHTML = `
    <header class="head">
      <h1>Provimet</h1>
      <p class="lead">Rezultati më i mirë i çdo testi dhe yjet e misioneve. Testi kalohet me ${PASS}% ose më shumë, dhe çdo test mund ta përsëritësh sa herë të duash.</p>
    </header>
    <section class="block">
      <h2>Testet e Akademisë</h2>
      <table class="results"><thead><tr><th></th><th>Faza</th><th>Rezultati</th><th></th></tr></thead><tbody>${rows}</tbody></table>
    </section>
    <section class="block">
      <h2>Misionet e Simulatorit</h2>
      <table class="results"><thead><tr><th></th><th>Misioni</th><th>Yjet</th><th></th></tr></thead><tbody>${mrows}</tbody></table>
    </section>
    <section class="block quiet">
      <h2>Fillo nga e para</h2>
      <p class="muted">Progresi ruhet vetëm në këtë shfletues dhe në këtë pajisje. Nëse e fshin, të gjitha rezultatet kthehen në zero.</p>
      <button class="btn danger" id="reset">${icon('reset')}Fshi progresin</button>
    </section>`;
  view.querySelector('#reset').addEventListener('click', () => {
    if (confirm('Të fshihen të gjitha rezultatet dhe yjet? Kjo nuk kthehet mbrapsht.')) {
      store.reset();
      resetQuiz();
      render(view);
    }
  });
}
