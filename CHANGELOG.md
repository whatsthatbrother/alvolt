# Changelog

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
