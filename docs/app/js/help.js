// Ndihma: learning path, the parts of the app, shortcuts, safety rules and glossary.
import { esc, icon } from './util.js';

const GLOSSARY = [
  ['Tensioni', 'Voltage', '"Shtypja" elektrike, në volt (V)'],
  ['Rryma', 'Current', 'Sa elektrone kalojnë, në amper (A)'],
  ['Rezistenca', 'Resistance', 'Pengimi i rrymës, në ohm (Ω)'],
  ['Fuqia', 'Power', 'Puna në sekondë, në vat (W)'],
  ['Energjia', 'Energy', 'Fuqia × koha, në kWh – këtë e paguan'],
  ['Faza (L)', 'Phase / Live', 'Përçuesi me 230 V – i rrezikshëm'],
  ['Neutrali (N)', 'Neutral', 'Rruga e kthimit të rrymës'],
  ['Toka (PE)', 'Protective earth', 'Përçuesi verdhë-jeshil i sigurisë'],
  ['Siguresë automatike', 'Circuit breaker (MCB)', 'Mbron kabllon'],
  ['FID', 'RCD / RCCB', 'Mbron njerëzit, 30 mA'],
  ['RCBO', 'RCBO', 'FID + siguresë në një pajisje'],
  ['Mbrojtës i mbitensionit', 'Surge protector (SPD)', 'Mbron elektronikën nga rrufetë'],
  ['Qark i shkurtër', 'Short circuit', 'Faza prek direkt neutralin ose tokën'],
  ['Mbingarkesë', 'Overload', 'Më shumë rrymë se sa mban kablloja'],
  ['Kutia shpërndarëse', 'Junction box', 'Ku bashkohen kabllot'],
  ['Çelës alternativ', 'Two-way switch', 'Ndez dritën nga dy vende'],
  ['Seksioni', 'Cross-section', 'Trashësia e bakrit në mm²'],
  ['Rënia e tensionit', 'Voltage drop', 'Tensioni që humbet në kabllo të gjata'],
  ['Kapikore', 'Ferrule', 'Tub metalik për fundin e përçuesit me fije'],
  ['Tokëzimi', 'Earthing / Grounding', 'Lidhja me tokën'],
  ['Klasa I', 'Class I', 'Pajisje me trup metalik që lidhet me PE'],
  ['Klasa II', 'Class II (double insulated)', 'Izolim i dyfishtë, pa PE – shenja ▣'],
  ['Sistemi TN-S', 'TN-S system', 'N dhe PE të ndara deri te pajisja'],
];

const PATH = [
  ['Akademia, fazat 1–4: bazat, faza/neutrali/toka dhe qarku i llambës.', '#/akademia'],
  ['Simulatori, misionet 1–3: lidh vetë llambën, çelësin dhe prizat.', '#/simulatori'],
  ['Akademia, fazat 5–8: paraleli, çelësat alternativë, kabllot, siguresat dhe FID-i.', '#/akademia'],
  ['Simulatori, misionet 4–8: dhoma e plotë, gjetja e gabimeve, tabela, korridori dhe diagnostikimi.', '#/simulatori'],
  ['Akademia, fazat 9–13: AC dhe 50 Hz, cos φ, trefazori, tokëzimi dhe banjoja, mbrojtja e avancuar.', '#/akademia'],
  ['Provimi final dhe certifikata. Kur të duhet ndonjë pajisje, hape në Katalog.', '#/provimet'],
];

const SAFETY = [
  'Shkëpute rrymën: ule siguresën e qarkut ose çelësin kryesor.',
  'Siguroje që të mos ndizet sërish: ngjit shënim mbi siguresë dhe njofto të tjerët.',
  'Kontrollo që nuk ka tension: mat L–N, L–PE dhe N–PE me tester me dy pola.',
  'Tokëzo dhe lidhe në të shkurtër (te instalimet e tensionit të lartë).',
  'Mbuloji pjesët pranë që mbeten nën tension.',
];

// version shown in "Rreth programit": read from ../version.json, with the release number as fallback
const FALLBACK_VERSION = '0.3.2';
let appVersion = FALLBACK_VERSION;
let versionAsked = null;
function loadVersion() {
  if (!versionAsked) {
    versionAsked = fetch('../version.json', { cache: 'no-cache' })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => { if (d && typeof d.version === 'string' && /^\d+\.\d+\.\d+$/.test(d.version)) appVersion = d.version; })
      .catch(() => {});
  }
  return versionAsked;
}

export function render(view) {
  loadVersion().then(() => { const b = view.querySelector('#appver'); if (b) b.textContent = appVersion; });
  view.innerHTML = `
    <header class="head">
      <h1>Ndihma</h1>
      <p class="lead">Si përdoret AL Simulator, shkurtesat, rregullat e sigurisë dhe fjalori shqip–anglisht.</p>
    </header>
    <div class="helpgrid">
      <section class="panel">
        <h2>Rruga e rekomanduar</h2>
        <ol class="path">${PATH.map(([t, h]) => `<li><span>${esc(t)}</span><a class="chip" href="${h}">Hape</a></li>`).join('')}</ol>
      </section>
      <section class="panel">
        <h2>Gjashtë pjesët</h2>
        <dl class="parts">
          <div><dt>Akademia</dt><dd>Mësimet nga zero. Çdo fazë: Hyrja, Mëso, Provo, Testi.</dd></div>
          <div><dt>Simulatori</dt><dd>Dhoma dhe tabela ku tërheq përçuesit L, N, PE, ndez rrymën, mat me multimetër e fazometër dhe e kontrollon instalimin si elektricist. Mund ta shohësh edhe si skemë me simbolet IEC 60617.</dd></div>
          <div><dt>Katalogu</dt><dd>Çdo pajisje (kabllo, siguresë, FID, prizë, WAGO…) me figurë, të dhëna teknike dhe gabimet e zakonshme.</dd></div>
          <div><dt>Veglat</dt><dd>Kalkulatorë: rënia e tensionit, kablloja dhe siguresa, ligji i Ohmit, ngjyrat e përçuesve.</dd></div>
          <div><dt>Provimet</dt><dd>Rezultatet e testeve, yjet e misioneve dhe provimi final.</dd></div>
          <div><dt>Ndihma</dt><dd>Kjo faqe.</dd></div>
        </dl>
      </section>
      <section class="panel">
        <h2>Shkurtesat</h2>
        <dl class="keys2">
          <div><dt><kbd>F1</kbd></dt><dd>Në Simulator, mbi një pajisje: hap faqen e saj në Katalog. Gjetkë: hap Ndihmën.</dd></div>
          <div><dt><kbd>Ctrl</kbd> + <kbd>K</kbd> ose <kbd>/</kbd></dt><dd>Hap Katalogun dhe kërkimin. (Ctrl + F mbetet kërkimi i shfletuesit.)</dd></div>
          <div><dt><kbd>Esc</kbd> / klik i djathtë</dt><dd>Anulon përçuesin që po tërheq ose matjen e nisur.</dd></div>
          <div><dt>Klik mbi çelës</dt><dd>Ndez ose fik çelësin, siguresën ose FID-in.</dd></div>
          <div><dt><kbd>←</kbd> <kbd>→</kbd></dt><dd>Mësimi i mëparshëm ose tjetri te "Mëso".</dd></div>
        </dl>
        <p class="muted small">Në telefon: prek një terminal, pastaj terminalin tjetër. Prek një pajisje për ta hapur në Katalog.</p>
      </section>
      <section class="panel danger-panel">
        <h2>${icon('warn')}Pesë rregullat e sigurisë</h2>
        <p class="muted">Para çdo pune me rrymë, me këtë radhë:</p>
        <ol class="rules">${SAFETY.map((r) => `<li>${esc(r)}</li>`).join('')}</ol>
      </section>
      <section class="panel wide">
        <h2>Fjalori shqip – anglisht</h2>
        <table class="gloss"><thead><tr><th>Shqip</th><th>Anglisht</th><th>Kuptimi</th></tr></thead>
        <tbody>${GLOSSARY.map(([a, b, c]) => `<tr><th scope="row">${esc(a)}</th><td lang="en">${esc(b)}</td><td>${esc(c)}</td></tr>`).join('')}</tbody></table>
      </section>
      <section class="panel wide quiet">
        <h2>Rreth programit</h2>
        <p>AL Simulator <b id="appver">${esc(appVersion)}</b> ${window.AndroidBridge ? 'për Android' : 'në shfletues'}. Progresi ruhet vetëm në këtë pajisje. ${window.AndroidBridge ? 'Versionet e reja dhe' : 'Programi për Windows dhe'} shënimet e versioneve janë te <a href="${window.AndroidBridge ? 'https://whatsthatbrother.github.io/alvolt/' : '../'}">faqja kryesore</a>.</p>
        <p class="note warn">${icon('warn')}<span>Ky program është për të mësuar si funksionon elektrika. Puna në instalimet 230/400 V kërkon kujdes, vegla të duhura dhe, sipas rregullave në Kosovë, elektricist të licencuar.</span></p>
      </section>
    </div>`;
}
