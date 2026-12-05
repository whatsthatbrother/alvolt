# AL Simulator

Learn household electricity from zero, in Albanian: lessons, hands-on simulations, a room where you wire
live, neutral and earth yourself, and a catalog of real devices.

- **Website:** https://whatsthatbrother.github.io/alvolt/
- **Web app:** https://whatsthatbrother.github.io/alvolt/app/ (works on phones and offline)
- **Windows:** download from the website (single `.exe`, no installation)

## What's inside

| Part | What it does |
|---|---|
| Akademia | 8 phases (volts/amps/ohms → RCD), each with intro, lesson cards, a simulation and an 8-question test. 80 % opens the next phase. Final exam with 16 questions. |
| Simulatori | Phase 1 of 10: five missions in a room. Pick the conductor colour, connect panel, WAGO box, switch, lamps and sockets, switch the breaker on, check the installation (short circuit, switch in neutral, missing earth, wrong colours, loose wires → 0–3 stars). |
| Katalogu | 15 devices with 3D renders, technical data checked against EN standards and manufacturer datasheets, how to recognise them, common mistakes, safety. |
| Provimet | All test results and mission stars. |
| Ndihma | Learning path, shortcuts, five safety rules, Albanian–English glossary. |

## Repository layout

```
docs/            GitHub Pages site (served from /docs on main)
  index.html     landing page (Albanian, English switch)
  app/           the web app (plain ES modules, no build step)
  assets/        shared CSS, font (Archivo), icons, catalog renders, screenshots
  download/      Windows build (AL-Simulator-Windows.zip)
  version.json   current version, download link and release notes
desktop/         Rust source of the Windows app (eframe/egui)
```

## Safety

AL Simulator is for learning how electricity works. Work on 230/400 V installations needs care,
proper tools and, under the rules in Kosovo, a licensed electrician.
