// Provimet: every test and mission result in one place, the review of wrong answers,
// backup (export / import) and the printable certificate after the final exam.
import { PHASES } from './content.js';
import { MISSIONS } from './model.js';
import { store, esc, icon, stars, PASS, FINAL, PHASE_COUNT, MISSION_COUNT, exportProgress, sanitize, today } from './util.js';
import { resetQuiz, runReview } from './academy.js';

export function render(view, parts) {
  if (parts[0] === 'rishiko') return review(view);
  if (parts[0] === 'certifikata') return certificate(view);
  return overview(view);
}

// ---------------------------------------------------------------- overview

function overview(view) {
  const row = (i, title, href) => {
    const v = store.best(i);
    const open = store.unlockedPhase(i);
    const passed = v >= PASS;
    const res = passed ? `<span class="res ok">${icon('check')}${v}%</span>` : v > 0 ? `<span class="res">${v}%</span>` : `<span class="res faint">–</span>`;
    const act = !open ? `<span class="res faint">${icon('lock')}E mbyllur</span>` : `<a class="btn ${v > 0 ? '' : 'primary'} sm" href="${href}">${v > 0 ? 'Provo sërish' : 'Bëj testin'}</a>`;
    return `<tr><td class="n">${i === FINAL ? icon('star') : i + 1}</td><th scope="row">${esc(title)}</th><td>${res}</td><td class="act">${act}</td></tr>`;
  };
  const rows = PHASES.map((p, i) => row(i, p.title, `#/akademia/${i + 1}/testi`)).join('') + row(FINAL, 'Provimi final', '#/akademia/finali/fillo');
  const st = store.data.stars;
  const mrows = MISSIONS.map((m, i) => {
    const open = i === 0 || st[i - 1] > 0;
    return `<tr><td class="n">${i + 1}</td><th scope="row">${esc(m.title.replace(/^\d+\.\s*/, ''))}</th><td>${open ? stars(st[i]) : `<span class="res faint">${icon('lock')}E mbyllur</span>`}</td>
      <td class="act">${open ? `<a class="btn sm ${st[i] > 0 ? '' : 'primary'}" href="#/simulatori/${i + 1}">${st[i] > 0 ? 'Hape' : 'Fillo'}</a>` : ''}</td></tr>`;
  }).join('');
  const wrong = store.wrongList();
  const perPhase = {};
  wrong.forEach(([p]) => (perPhase[p] = (perPhase[p] || 0) + 1));
  const fv = store.best(FINAL);
  const old = store.data.final8;
  view.innerHTML = `
    <header class="head">
      <h1>Provimet</h1>
      <p class="lead">Rezultati më i mirë i çdo testi dhe yjet e misioneve. Testi kalohet me ${PASS}% ose më shumë, dhe çdo test mund ta përsëritësh sa herë të duash.</p>
    </header>
    ${fv >= PASS ? `<section class="block certbox"><div><h2>${icon('star')}Certifikata jote</h2><p class="muted">E kalove provimin final me ${fv}%. Shkruaj emrin dhe printoje ose ruaje si PDF.</p></div><a class="btn primary" href="#/provimet/certifikata">Hap certifikatën</a></section>` : ''}
    <section class="block">
      <h2>Rishiko gabimet</h2>
      ${wrong.length
        ? `<p class="muted">Ke ${wrong.length} pyetje ku ke gabuar. Kur e kthen një pyetje saktë, ajo hiqet nga lista.</p>
           <div class="chips small">${Object.keys(perPhase).sort((a, b) => a - b).map((p) => `<span class="chip">Faza ${Number(p) + 1}: ${perPhase[p]}</span>`).join('')}</div>
           <div class="actions"><a class="btn primary" href="#/provimet/rishiko">${icon('reset')}Rishiko ${Math.min(20, wrong.length)} pyetje</a><button class="btn ghost" id="clearwrong">Pastro listën</button></div>`
        : `<p class="muted">Lista është bosh. Kur gabon në një test, pyetja ruhet këtu që ta përsëritësh më vonë.</p>`}
    </section>
    <section class="block">
      <h2>Testet e Akademisë</h2>
      <table class="results"><thead><tr><th></th><th>Faza</th><th>Rezultati</th><th></th></tr></thead><tbody>${rows}</tbody></table>
      ${old > 0 ? `<p class="muted small">Provimi final i versionit të vjetër, me 8 faza: ${old}%. Provimi i ri përfshin edhe fazat 9–${PHASE_COUNT}.</p>` : ''}
    </section>
    <section class="block">
      <h2>Misionet e Simulatorit</h2>
      <table class="results"><thead><tr><th></th><th>Misioni</th><th>Yjet</th><th></th></tr></thead><tbody>${mrows}</tbody></table>
    </section>
    <section class="block">
      <h2>Ruaje progresin</h2>
      <p class="muted">${window.AndroidBridge
        ? 'Progresi ruhet vetëm në këtë aplikacion. Eksportoje në një skedar .json dhe importoje në një pajisje tjetër ose pasi ta instalosh aplikacionin sërish.'
        : 'Progresi ruhet vetëm në këtë shfletues. Eksportoje në një skedar .json dhe importoje në një pajisje tjetër ose pasi të pastrosh shfletuesin.'}</p>
      <div class="actions"><button class="btn" id="exp">${icon('download')}Eksporto progresin (.json)</button>
        <label class="btn" for="impfile">${icon('upload')}Importo progresin</label><input type="file" id="impfile" accept=".json,application/json" hidden></div>
      <div id="impmsg"></div>
    </section>
    <section class="block quiet">
      <h2>Fillo nga e para</h2>
      <p class="muted">Nëse e fshin progresin, të gjitha rezultatet, yjet dhe lista e gabimeve kthehen në zero. Eksportoje më parë nëse do ta ruash.</p>
      <button class="btn danger" id="reset">${icon('reset')}Fshi progresin</button>
    </section>`;
  view.querySelector('#reset').addEventListener('click', () => {
    if (confirm('Të fshihen të gjitha rezultatet, yjet dhe lista e gabimeve? Kjo nuk kthehet mbrapsht.')) {
      store.reset();
      resetQuiz();
      overview(view);
    }
  });
  const cw = view.querySelector('#clearwrong');
  if (cw) cw.addEventListener('click', () => {
    if (confirm('Të pastrohet lista e gabimeve?')) {
      store.data.wrong = [];
      store.save();
      overview(view);
    }
  });
  view.querySelector('#exp').addEventListener('click', () => {
    const name = `AL-Simulator-progresi-${today()}.json`;
    // Android app: the phone's "save as" dialog (a WebView cannot download a blob link)
    if (window.AndroidBridge) return window.AndroidBridge.saveFile(name, JSON.stringify(exportProgress(), null, 2));
    const blob = new Blob([JSON.stringify(exportProgress(), null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  });
  view.querySelector('#impfile').addEventListener('change', async (e) => {
    const file = e.target.files && e.target.files[0];
    e.target.value = '';
    if (!file) return;
    const msg = view.querySelector('#impmsg');
    const fail = (t) => (msg.innerHTML = `<div class="note bad">${icon('cross')}<span>${esc(t)}</span></div>`);
    if (file.size > 200000) return fail('Skedari është shumë i madh për të qenë progres i AL Simulator.');
    let raw;
    try {
      raw = JSON.parse(await file.text());
    } catch (_) {
      return fail('Ky skedar nuk është JSON i vlefshëm.');
    }
    const src = raw && typeof raw === 'object' && raw.progress ? raw.progress : raw;
    if (!src || !Array.isArray(src.best) || !Array.isArray(src.stars)) return fail('Ky skedar nuk duket si progres i AL Simulator (mungojnë rezultatet).');
    const d = sanitize(src);
    const n = PHASES.filter((_, i) => d.best[i < 8 ? i : i + 1] >= PASS).length;
    const sum = d.stars.reduce((a, b) => a + b, 0);
    if (!confirm(`Skedari ka ${n} faza të kaluara dhe ★ ${sum} / ${MISSION_COUNT * 3}. Të zëvendësohet progresi i tanishëm?`)) return;
    store.replace(src);
    resetQuiz();
    overview(view);
    view.querySelector('#impmsg').innerHTML = `<div class="note ok">${icon('check')}<span>Progresi u importua.</span></div>`;
  });
}

// ---------------------------------------------------------------- review

function review(view) {
  view.innerHTML = `
    <a class="crumb" href="#/provimet">${icon('back')}Provimet</a>
    <header class="head"><p class="kicker">Lista e gabimeve</p><h1>Rishiko gabimet</h1>
    <p class="lead">Pyetjet ku ke gabuar, në rend të rastësishëm. Çdo përgjigje e saktë e heq pyetjen nga lista. Ky rishikim nuk e ndryshon rezultatin e testeve.</p></header>
    <section id="pane"></section>`;
  runReview(view.querySelector('#pane'));
}

// ---------------------------------------------------------------- certificate

const MONTHS = ['janar', 'shkurt', 'mars', 'prill', 'maj', 'qershor', 'korrik', 'gusht', 'shtator', 'tetor', 'nëntor', 'dhjetor'];
function longDate(iso) {
  const [y, m, d] = (iso || today()).split('-').map(Number);
  return `${d} ${MONTHS[m - 1]} ${y}`;
}

function certHtml() {
  const d = store.data;
  const fv = store.best(FINAL);
  const sum = store.totalStars();
  const name = d.name.trim();
  const rows = PHASES.map((p, i) => `<li><span>${i + 1}. ${esc(p.title)}</span><b>${store.best(i)}%</b></li>`).join('');
  return `<article class="cert" aria-label="Certifikata">
    <div class="cband" aria-hidden="true"><i></i><i></i><i></i></div>
    <header class="chead"><span class="clogo">${icon('bolt')}</span><span><b>AL Simulator</b><small>Akademia e elektrikës së shtëpisë</small></span></header>
    <h1>Certifikatë përfundimi</h1>
    <p class="cpre">Vërtetohet se</p>
    <p class="cname ${name ? '' : 'noname'}">${name ? esc(name) : 'Emri dhe mbiemri'}</p>
    <p class="ctext">ka përfunduar të ${PHASE_COUNT} fazat e Akademisë, nga bazat e rrymës deri te mbrojtja e avancuar, dhe ka kaluar Provimin final me <b>${fv}%</b>.</p>
    <ol class="cphases">${rows}</ol>
    <div class="cfoot">
      <div><small>Provimi final</small><b>${fv}%</b></div>
      <div><small>Misionet e Simulatorit</small><b>★ ${sum} / ${MISSION_COUNT * 3}</b></div>
      <div><small>Data</small><b>${longDate(d.finalDate)}</b></div>
    </div>
    <p class="cnote">Kjo certifikatë vërteton përfundimin e kursit mësimor në aplikacionin AL Simulator (whatsthatbrother.github.io/alvolt). Nuk është licencë profesionale dhe nuk jep të drejtë për të punuar në instalime elektrike.</p>
  </article>`;
}

function certificate(view) {
  if (store.best(FINAL) < PASS) {
    view.innerHTML = `<a class="crumb" href="#/provimet">${icon('back')}Provimet</a>
      <header class="head"><h1>Certifikata</h1></header>
      <div class="note warn">${icon('lock')}<span>Certifikata hapet kur e kalon Provimin final me të paktën ${PASS}%. Provimi hapet pasi i kalon të ${PHASE_COUNT} fazat.</span></div>
      <div class="actions"><a class="btn primary" href="#/akademia">Shko te Akademia</a></div>`;
    return;
  }
  view.innerHTML = `
    <a class="crumb" href="#/provimet">${icon('back')}Provimet</a>
    <header class="head"><h1>Certifikata</h1><p class="lead">Shkruaj emrin siç do të shfaqet, pastaj printoje. Te printeri mund të zgjedhësh edhe „Ruaj si PDF“.</p></header>
    <div class="certctl">
      <label class="fld"><span>Emri dhe mbiemri</span><input type="text" id="cname" maxlength="60" autocomplete="name" value="${esc(store.data.name)}" placeholder="p.sh. Diar Fazliu"></label>
      <button class="btn primary" id="print">${icon('print')}Printo certifikatën</button>
    </div>
    <div class="certwrap" id="certwrap">${certHtml()}</div>`;
  const input = view.querySelector('#cname');
  input.addEventListener('input', () => {
    store.data.name = input.value.slice(0, 60);
    view.querySelector('#certwrap').innerHTML = certHtml();
  });
  input.addEventListener('change', () => store.save());
  view.querySelector('#print').addEventListener('click', () => {
    store.save();
    printCert();
  });
}

function printCert() {
  let box = document.getElementById('printcert');
  if (!box) {
    box = document.createElement('div');
    box.id = 'printcert';
    document.body.appendChild(box);
  }
  box.innerHTML = certHtml();
  document.body.classList.add('print-cert');
  const done = () => {
    document.body.classList.remove('print-cert');
    window.removeEventListener('afterprint', done);
  };
  window.addEventListener('afterprint', done);
  // Android app: printing goes through the phone's print service (also "Save as PDF")
  if (window.AndroidBridge) {
    window.alsimAfterPrint = done;
    window.AndroidBridge.print('AL Simulator – Certifikata');
    return;
  }
  window.print();
  // where afterprint does not fire, clear the print view when the page gets focus again
  setTimeout(() => window.addEventListener('focus', done, { once: true }), 1000);
}

