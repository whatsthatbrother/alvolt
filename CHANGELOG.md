# Changelog

## 0.3.2 – 2026-12-05

- Android app (`android/`, APK in `docs/download/AL-Simulator-Android.apk`, 2,4 MB, Android 7.0+, no permissions).
  Bundled web app served by WebViewAssetLoader; `window.AndroidBridge` for printing the certificate and saving
  the progress export; native Albanian alert/confirm dialogs; texts say "aplikacion" instead of "shfletues"
  inside the app. Smoke-tested on an Android 11 emulator (WebView 83): start, navigation, back button, export
  to Downloads, import through the file picker, update over an installed copy.
- Website: Android download card; the Windows card shows the Windows version (0.1.0) instead of the web one.

- Mission 8: an Ω reading of an insulation fault (8 kΩ) selects the faulty luminaire (`ed.sel`), found among the
  probed devices or along the measured nets, so the footer keeps its "Ndërro ndriçuesin" button.
- Hover: a terminal counts as its device; a replaceable luminaire stays hovered over wires and empty floor, and
  `pointerleave` of `#svg` keeps it when the pointer enters `#roomfoot` (cleared when the footer is left elsewhere,
  when another device is hovered, or on a click on empty floor).

## 0.3.1 – 2026-12-05

Stabilisation after the second audit (web only).

- Simulator: multimeter function switch V~ / Ω (`ed.mmode`, follows the main switch by default). Supply terminals
  read 230 V~ with the main switch off, with a warning; Ω is refused on any terminal at L or N potential
  (`potentialAt()`), as EN 50110 requires isolating and proving dead first.
- Simulator: the "Ndërro ndriçuesin" button is rendered next to the footer message too.
- Model: `rcdTrip()` treats sockets as loaded (test plug) when L is live and N returns to N or PE; a socket with
  L through the RCD and N before it trips with reason `socket`. Colour finding uses singular/plural.
- Sim 7: presets 61 A (14 kW) and 250 A short circuit; 60 A would be only 3,75 × In for B16, not a sure
  instantaneous trip.
- Veglat: lengths and sections printed without rounding; ΔU % ≥ 100 % shows 0 V with an error.
- Sim 12: zone 2 = Euclidean distance ≤ 0,60 m from zone 1, drawn with 0,60 m corner radius; "inside the tub"
  falls back to wall height outside the tub.
- Toolbar: LCD and V~/Ω switch always present (dimmed when idle), so the drawing does not move. Schematic
  designations moved to free space beside the symbol.
- Help reads the version from `version.json` (fallback 0.3.1).

## 0.3.0 – 2026-12-05

Web app and site (the Windows build is still 0.1).

- Academy phases 9–13 (advanced level), each with intro, lesson cards, an SVG simulation and an 8-question test:
  9 AC and 50 Hz (oscilloscope with RMS/peak lines and a time cursor), 10 P/Q/S and cos φ (power triangle, current
  vs cos φ, capacitor correction Qc = P(tan φ1 − tan φ2)), 11 three-phase 230/400 V (phasors, neutral current,
  broken neutral solved with Millman's theorem for resistive loads), 12 earthing systems and bathroom zones
  (IEC 60364-7-701 floor plan, IEC 60529 IP codes), 13 MCB curves, RCD types, SPD and EV charging
  (IEC 60898-1, IEC 60364-7-722) as six scenarios. Simulations live in `sims2.js`.
- Progress: phases 9–13 are stored in `best[9…13]`; `best[8]` stays the final exam. Saves without `v: 3` move the
  old 8-phase final score to `final8`. New fields: `wrong` (review list), `name`, `finalDate`.
- Final exam: 20 questions, at least one from every phase; unlocks after all 13 phases.
- Provimet: review of wrong answers (`#/provimet/rishiko`), export/import of progress as JSON (validated with the
  same sanitiser as localStorage), printable certificate (`#/provimet/certifikata`, A4 landscape print CSS).

## 0.2.0 – 2026-12-05

Web app and site (the Windows build is still 0.1).

- Simulator instruments: multimeter (two probes; V~ when the supply is on, Ω/continuity when off, LED drivers read
  OL, insulation faults ≈ 8 kΩ) and a voltage tester. Floating terminals take the potential they see through a lamp,
  so a broken neutral reads 230 V N–PE at the lamp.
- New devices: supply (TN-S), 2-pole main switch, RCD 30 mA, MCBs, N and PE busbars, two-way switch. Breakers, RCD
  and switches are clicked to switch them; the RCD trips on imbalance (neutral before the RCD), N–PE downstream, or
  earth leakage. Faults: broken conductor, luminaire insulation fault (replace it from the device bar).
- Missions 6 (distribution board, phase 4), 7 (two-way corridor, phase 6), 8 (fault finding, phase 10). Mission 5
  steps now use the instruments. Saves keep the `alsim.progress.v1` key and grow from 5 to 8 missions.
- Toggle between the physical view and a circuit diagram with IEC 60617 symbols and IEC 81346-style designations.
- New section Veglat: voltage drop (IEC 60364-5-52 Annex G, 3 % / 5 %), cable and MCB sizing (Tables B.52.2 /
  B.52.4, methods A2/B2/C, Ib ≤ In ≤ Iz plus voltage drop), Ohm's law and power with the formula wheel, conductor
  colours (HD 308 S2 and older conventions, with a safety warning for two-wire TN-C installations).
- Landing page: sections for instruments/diagram and tools; roadmap shows phases with missions.

## 0.1.1 – 2026-12-05

Web app and site only (the Windows build is still 0.1).

- MCB indicator: red with "I" when on, green with "0" when off (simulator, sim 7, landing demo).
- Sim 7 uses the IEC 60898-1 curve-B zones (≤ 1.13 In no trip in 1 h, 1.13–1.45 In uncertain, ≥ 1.45 In
  trips within 1 h, 2.55 In in 1–60 s, 3–5 In magnetic region, ≥ 5 In < 0.1 s) with a trip-time label and a
  separate cable check. Sim 2 uses the same model and has an optional cos φ for motor loads.
- RCD: IΔn = 30 mA explained separately from trip time (≤ 300 ms at IΔn, ≤ 40 ms at 5 × IΔn) in phase 8 and sim 8.
- Simulator lamp is now a metal Class I luminaire (earth mark, metal ring) with a Class I / Class II note.
- N–PE bridge message explains TN-S instead of assuming an RCD; joining two terminals of one device shows a message.
- Simulator layout: toolbar (conductor, delete, undo, restart, breaker, check) sits above the room and stays
  visible at 1280×800; messages and device info moved to a footer under the room; DOM order matches visual order.
- Search shortcut Ctrl+K or "/" (Ctrl+F is left to the browser).
- Sim 2: price is clamped and written back, kWh shown with one decimal and cost = shown kWh × price.
  Sim 5: note that the 529 Ω model is a filament lamp, not LED. Sim 6: "Lëviz kryqëzuesin" button.
- Phase 3 intro links NYM-J 3×2.5 instead of 3×1.5. Decimal commas in all Albanian text;
  "llusteri", "drajver", "resetuar" replaced.
- Landing page: roadmap and catalog rail translated in English, "Gati" / "Ready".

## 0.1.0 – 2026-12-05

First public version.

- Website with light design, Albanian and English, live circuit demo, catalog, roadmap and downloads.
- Web app (same content as the Windows app): Akademia with 8 phases and the final exam, Simulator phase 1
  with 5 missions, catalog with 15 devices, exams page, help. Works on phones (touch) and offline (PWA).
- Windows app 0.1 (Rust, egui): the same five parts, F1 help over any device, progress in
  `%APPDATA%\AL Simulator\progresi.txt`.
