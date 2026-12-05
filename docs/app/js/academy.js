// Akademia: phases with an intro, lesson cards, a simulation and a test.
import { PHASES, ITEMS } from './content.js';
import { store, esc, icon, shuffle, PASS, FINAL, PHASE_COUNT, today } from './util.js';
import { go } from './nav.js';
import { mountSim } from './sims.js';

const TABS = [
  { id: 'hyrja', label: 'Hyrja' },
  { id: 'meso', label: 'Mëso' },
  { id: 'provo', label: 'Provo' },
  { id: 'testi', label: 'Testi' },
];
const FINAL_QUESTIONS = 20;
const REVIEW_MAX = 20;
const BASIC = 8; // phases 1–8 are the basics, 9–13 the advanced level

let quiz = null; // the running test, kept while moving between tabs
let cardPos = {}; // last lesson card per phase

export function render(view, parts) {
  if (!parts.length) return home(view);
  if (parts[0] === 'finali') return finalExam(view, parts[1] === 'fillo');
  const i = parseInt(parts[0], 10) - 1;
  if (!(i >= 0 && i < PHASES.length)) {
    go('#/akademia');
    return;
  }
  const tab = TABS.some((t) => t.id === parts[1]) ? parts[1] : 'hyrja';
  return phase(view, i, tab);
}

// ---------------------------------------------------------------- home

function home(view) {
  const tile = (p, i) => {
    const v = store.best(i);
    const open = store.unlockedPhase(i);
    const passed = v >= PASS;
    const status = passed ? `${icon('check')} E kaluar · ${v}%` : v > 0 ? `Më i miri: ${v}%` : open ? 'Gati për ty' : `${icon('lock')} Pas fazës ${i}`;
    return `<a class="tile ${passed ? 'passed' : ''} ${open ? '' : 'locked'}" href="#/akademia/${i + 1}">
      <span class="tnum">${i + 1}</span>
      <span class="tbody"><b>${esc(p.title)}</b><small>${esc(p.sub)}</small></span>
      <span class="tstat">${status}</span></a>`;
  };
  const basic = PHASES.slice(0, BASIC).map((p, i) => tile(p, i)).join('');
  const adv = PHASES.slice(BASIC).map((p, k) => tile(p, BASIC + k)).join('');
  const fv = store.best(FINAL);
  const fOpen = store.unlockedPhase(FINAL);
  const fPassed = fv >= PASS;
  const fStat = fPassed ? `${icon('check')} E kaluar · ${fv}%` : fOpen ? 'Gati për ty' : `${icon('lock')} Kalo të ${PHASE_COUNT} fazat`;
  const nWrong = store.data.wrong.length;
  view.innerHTML = `
    <header class="head">
      <h1>Akademia</h1>
      <p class="lead">${PHASE_COUNT} faza, nga volti i parë deri te mbrojtja e avancuar. Çdo fazë ka katër hapa: hyrjen, mësimin, një simulim dhe testin. Me ${PASS}% në test hapet faza tjetër.</p>
    </header>
    ${nWrong ? `<div class="note info">${icon('info')}<span>Ke ${nWrong} pyetje për t'i rishikuar. <a href="#/provimet/rishiko">Rishiko gabimet</a></span></div>` : ''}
    <h2 class="lvl">Bazat <small>fazat 1–${BASIC}</small></h2>
    <div class="tiles">${basic}</div>
    <h2 class="lvl">Niveli i avancuar <small>fazat ${BASIC + 1}–${PHASE_COUNT}</small></h2>
    <div class="tiles">${adv}
      <a class="tile final ${fPassed ? 'passed' : ''} ${fOpen ? '' : 'locked'}" href="#/akademia/finali">
        <span class="tnum">${icon('star')}</span>
        <span class="tbody"><b>Provimi final</b><small>${FINAL_QUESTIONS} pyetje nga të gjitha fazat</small></span>
        <span class="tstat">${fStat}</span></a>
    </div>`;
}

// ---------------------------------------------------------------- phase

function phase(view, i, tab) {
  const p = PHASES[i];
  const open = store.unlockedPhase(i);
  if (!open && tab !== 'hyrja') tab = 'hyrja';
  const tabs = TABS.map((t, k) => {
    const dis = !open && k > 0;
    return `<a class="step ${t.id === tab ? 'on' : ''} ${dis ? 'dis' : ''}" ${dis ? 'aria-disabled="true"' : `href="#/akademia/${i + 1}/${t.id}"`}>
      <span class="sn">${k + 1}</span>${t.label}</a>`;
  }).join('');
  view.innerHTML = `
    <a class="crumb" href="#/akademia">${icon('back')}Akademia</a>
    <header class="head">
      <p class="kicker">Faza ${i + 1} nga ${PHASE_COUNT}${i >= BASIC ? ' · niveli i avancuar' : ''}</p>
      <h1>${esc(p.title)}</h1>
      <p class="lead">${esc(p.sub)}</p>
    </header>
    <nav class="steps" aria-label="Hapat e fazës">${tabs}</nav>
    ${open ? '' : `<div class="note warn">${icon('lock')}<span>Kjo fazë hapet kur kalon testin e fazës ${i} me të paktën ${PASS}%. Hyrjen mund ta lexosh që tani.</span></div>`}
    <section id="pane"></section>`;
  const pane = view.querySelector('#pane');
  if (tab === 'hyrja') return intro(pane, i, open);
  if (tab === 'meso') return learn(pane, i);
  if (tab === 'provo') return tryIt(pane, i);
  return test(pane, i);
}

function deviceChips(ids) {
  return ids
    .map((id) => ITEMS.find((x) => x.id === id))
    .filter(Boolean)
    .map((it) => `<a class="chip" href="#/katalogu/${it.id}"><img src="../assets/katalog/${it.id}.jpg" alt="" loading="lazy">${esc(it.name)}</a>`)
    .join('');
}

function intro(pane, i, open) {
  const it = PHASES[i].intro;
  pane.innerHTML = `
    <div class="intro">
      <div class="panel">
        <h2>Çfarë do të mësosh</h2>
        <ul class="goals">${it.goals.map((g) => `<li>${icon('check')}<span>${esc(g)}</span></li>`).join('')}</ul>
      </div>
      <div class="intro-side">
        <div class="panel slim"><h3>Para se të fillosh</h3><p>${esc(it.before)}</p></div>
        <div class="panel slim"><h3>Koha</h3><p class="time">${icon('clock')} rreth ${it.minutes} minuta</p></div>
      </div>
      <div class="panel why"><h2>Pse ka rëndësi</h2><p>${esc(it.why)}</p></div>
      ${it.devices.length ? `<div class="panel"><h2>Pajisjet e kësaj faze</h2><p class="muted">Hapi në katalog për figurën, të dhënat teknike dhe gabimet e zakonshme.</p><div class="chips">${deviceChips(it.devices)}</div></div>` : ''}
    </div>
    ${open ? `<div class="actions"><a class="btn primary" href="#/akademia/${i + 1}/meso">Fillo mësimin</a></div>` : ''}`;
}

function learn(pane, i) {
  const cards = PHASES[i].cards;
  let k = Math.min(cardPos[i] || 0, cards.length - 1);
  const draw = () => {
    cardPos[i] = k;
    const c = cards[k];
    const dots = cards.map((_, n) => `<i class="${n === k ? 'on' : n < k ? 'done' : ''}"></i>`).join('');
    pane.innerHTML = `
      <article class="lesson">
        <p class="kicker">Mësimi ${k + 1} nga ${cards.length}</p>
        <h2>${esc(c.title)}</h2>
        <p class="ltext">${esc(c.text)}</p>
        <p class="key"><b>Mbaje mend</b>${esc(c.key)}</p>
      </article>
      <div class="lnav">
        <span class="dots" aria-hidden="true">${dots}</span>
        <span class="grow"></span>
        ${k > 0 ? `<button class="btn" data-a="prev">${icon('back')}Para</button>` : ''}
        ${k + 1 < cards.length ? `<button class="btn primary" data-a="next">Tjetra${icon('next')}</button>` : `<a class="btn primary" href="#/akademia/${i + 1}/provo">Provoje vetë${icon('next')}</a>`}
      </div>`;
  };
  pane.addEventListener('click', (e) => {
    const a = e.target.closest('[data-a]');
    if (!a) return;
    k += a.dataset.a === 'next' ? 1 : -1;
    k = Math.max(0, Math.min(cards.length - 1, k));
    draw();
  });
  const onKey = (e) => {
    if (e.target.closest('input,textarea')) return;
    if (e.key === 'ArrowRight' && k + 1 < cards.length) { k++; draw(); }
    if (e.key === 'ArrowLeft' && k > 0) { k--; draw(); }
  };
  window.addEventListener('keydown', onKey);
  draw();
  return () => window.removeEventListener('keydown', onKey);
}

function tryIt(pane, i) {
  pane.innerHTML = `
    <p class="note info">${icon('info')}<span>${esc(PHASES[i].simHint)}</span></p>
    <div id="sim"></div>
    <div class="actions"><a class="btn primary" href="#/akademia/${i + 1}/testi">Bëj testin${icon('next')}</a></div>`;
  return mountSim(pane.querySelector('#sim'), i);
}

// ---------------------------------------------------------------- tests

function newQuiz(which) {
  const pick = (p, q) => ({ p, q, perm: shuffle(PHASES[p].quiz[q].opts.map((_, n) => n)) });
  let items;
  if (which === FINAL) {
    // one question from every phase, the rest at random, so no phase is left out
    const first = PHASES.map((ph, p) => [p, Math.floor(Math.random() * ph.quiz.length)]);
    const rest = [];
    PHASES.forEach((ph, p) => ph.quiz.forEach((_, q) => { if (first[p][1] !== q) rest.push([p, q]); }));
    items = shuffle([...first, ...shuffle(rest).slice(0, FINAL_QUESTIONS - first.length)]).map(([p, q]) => pick(p, q));
  } else if (which === 'review') {
    items = shuffle(store.wrongList().filter(([p, q]) => PHASES[p] && PHASES[p].quiz[q])).slice(0, REVIEW_MAX).map(([p, q]) => pick(p, q));
  } else {
    items = shuffle(PHASES[which].quiz.map((_, q) => q)).map((q) => pick(which, q));
  }
  return { which, items, pos: 0, chosen: null, score: 0, done: false };
}

function test(pane, i) {
  if (!quiz || quiz.which !== i || quiz.done) quiz = newQuiz(i);
  runQuiz(pane);
}

function finalExam(view, start) {
  const open = store.unlockedPhase(FINAL);
  view.innerHTML = `
    <a class="crumb" href="#/akademia">${icon('back')}Akademia</a>
    <header class="head"><p class="kicker">Pas të ${PHASE_COUNT} fazave</p><h1>Provimi final</h1>
    <p class="lead">${FINAL_QUESTIONS} pyetje të zgjedhura rastësisht nga të gjitha fazat. Duhet ${PASS}% për ta kaluar.</p></header>
    <section id="pane"></section>`;
  const pane = view.querySelector('#pane');
  if (!open) {
    pane.innerHTML = `<div class="note warn">${icon('lock')}<span>Provimi final hapet kur i kalon të ${PHASE_COUNT} fazat. Deri tani ke kaluar ${store.passedPhases()} nga ${PHASE_COUNT}.</span></div>
      <div class="actions"><a class="btn" href="#/akademia">Kthehu te fazat</a></div>`;
    return;
  }
  if (!quiz || quiz.which !== FINAL || quiz.done || start) quiz = newQuiz(FINAL);
  runQuiz(pane);
}

function runQuiz(pane) {
  const draw = () => {
    const z = quiz;
    const total = z.items.length;
    if (z.done) return drawResult();
    const it = z.items[z.pos];
    const q = PHASES[it.p].quiz[it.q];
    const answered = z.chosen !== null;
    const opts = it.perm.map((oi, k) => {
      const ok = oi === q.correct;
      const ch = z.chosen === oi;
      const cls = answered ? (ok ? 'right' : ch ? 'wrong' : 'dim') : '';
      const mark = answered && ok ? icon('check') : answered && ch ? icon('cross') : '';
      return `<button class="opt ${cls}" data-o="${oi}" ${answered ? 'disabled' : ''}><span class="ol">${'ABCDE'[k]}</span><span class="ot">${esc(q.opts[oi])}</span>${mark}</button>`;
    }).join('');
    const pct = ((z.pos + (answered ? 1 : 0)) / total) * 100;
    const last = z.pos + 1 === total;
    pane.innerHTML = `
      <div class="quiz">
        <div class="qmeta"><span>Pyetja ${z.pos + 1} nga ${total}${z.which === FINAL || z.which === 'review' ? ` · nga faza ${it.p + 1}` : ''}</span><span class="okc">Të sakta: ${z.score}</span></div>
        <div class="bar"><i style="width:${pct}%"></i></div>
        <h2 class="qq">${esc(q.q)}</h2>
        <div class="opts">${opts}</div>
        ${answered ? `<div class="note ${z.chosen === q.correct ? 'ok' : 'bad'}">${icon(z.chosen === q.correct ? 'check' : 'cross')}<span><b>${z.chosen === q.correct ? 'E saktë.' : 'Jo tamam.'}</b> ${esc(q.why)}</span></div>
          <div class="actions"><button class="btn primary" data-a="next">${last ? 'Shiko rezultatin' : 'Pyetja tjetër'}${icon('next')}</button></div>` : ''}
      </div>`;
    const nb = pane.querySelector('[data-a="next"]');
    if (nb) nb.focus({ preventScroll: true });
  };
  const drawResult = () => {
    const z = quiz;
    const total = z.items.length;
    const pct = Math.floor((z.score * 100) / total);
    const w = z.which;
    if (w === 'review') return drawReviewResult();
    if (!z.recorded) {
      z.recorded = true;
      if (pct > store.best(w)) {
        store.setBest(w, pct);
        if (w === FINAL && pct >= PASS) store.data.finalDate = today();
        store.save();
      }
    }
    const passed = pct >= PASS;
    const msg = w === FINAL && passed ? `Urime! E kalove provimin final. Tani mund të printosh certifikatën.`
      : passed && w + 1 < PHASE_COUNT ? (w + 1 === 8 ? 'Bravo! I kalove bazat. Niveli i avancuar u hap.' : 'Bravo! E kalove fazën. Faza tjetër u hap.')
      : passed ? `Bravo! I kalove të ${PHASE_COUNT} fazat. Tani të pret provimi final.`
      : `Të duhen ${PASS}%. Lexo edhe një herë mësimet ose provo simulimin, pastaj provo sërish.`;
    let next = '';
    if (w === FINAL && passed) next = `<a class="btn primary" href="#/provimet/certifikata">${icon('star')}Certifikata</a>`;
    if (w !== FINAL) {
      if (!passed) next = `<a class="btn" href="#/akademia/${w + 1}/meso">Kthehu te mësimet</a>`;
      else if (w + 1 < PHASE_COUNT) next = `<a class="btn primary" href="#/akademia/${w + 2}">Faza ${w + 2}${icon('next')}</a>`;
      else next = `<a class="btn primary" href="#/akademia/finali/fillo">Provimi final${icon('next')}</a>`;
    }
    pane.innerHTML = `
      <div class="result ${passed ? 'pass' : ''}">
        <p class="score">${z.score}<span>/ ${total}</span></p>
        <p class="pct">${pct}%</p>
        <p class="rmsg">${msg}</p>
      </div>
      <div class="actions"><button class="btn" data-a="again">${icon('reset')}Provo sërish</button>${next}</div>`;
  };
  const drawReviewResult = () => {
    const z = quiz;
    const left = store.data.wrong.length;
    pane.innerHTML = `
      <div class="result ${left === 0 ? 'pass' : ''}">
        <p class="score">${z.score}<span>/ ${z.items.length}</span></p>
        <p class="rmsg">${z.score ? `${z.score} pyetje u hoqën nga lista sepse i ktheve saktë.` : 'Asnjë pyetje nuk u hoq nga lista këtë herë.'} ${left ? `Në listë kanë mbetur ${left}.` : 'Lista e gabimeve është bosh. Bravo!'}</p>
      </div>
      <div class="actions">${left ? `<button class="btn primary" data-a="again">${icon('reset')}Rishiko sërish</button>` : ''}<a class="btn" href="#/provimet">Kthehu te provimet</a></div>`;
  };
  pane.onclick = (e) => {
    const o = e.target.closest('[data-o]');
    if (o && quiz.chosen === null) {
      quiz.chosen = Number(o.dataset.o);
      const it = quiz.items[quiz.pos];
      const right = quiz.chosen === PHASES[it.p].quiz[it.q].correct;
      if (right) quiz.score++;
      // wrong answers go to the review list; a right answer takes the question off it
      store.markAnswer(it.p, it.q, right);
      return draw();
    }
    const a = e.target.closest('[data-a]');
    if (!a) return;
    if (a.dataset.a === 'next') {
      if (quiz.pos + 1 === quiz.items.length) quiz.done = true;
      else { quiz.pos++; quiz.chosen = null; }
      draw();
      pane.scrollIntoView({ block: 'nearest' });
    } else if (a.dataset.a === 'again') {
      quiz = newQuiz(quiz.which);
      draw();
    }
  };
  draw();
}

// review of saved wrong answers (route #/provimet/rishiko)
export function runReview(pane) {
  if (!quiz || quiz.which !== 'review' || quiz.done) quiz = newQuiz('review');
  if (!quiz.items.length) {
    pane.innerHTML = `<div class="note ok">${icon('check')}<span>Nuk ke asnjë pyetje për të rishikuar. Kur gabon në një test, pyetja ruhet këtu.</span></div>
      <div class="actions"><a class="btn" href="#/provimet">Kthehu te provimet</a></div>`;
    return;
  }
  runQuiz(pane);
}

export function resetQuiz() {
  quiz = null;
}
