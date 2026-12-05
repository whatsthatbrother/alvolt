# AL Simulator

Learn household electricity from zero, in Albanian: lessons, hands-on simulations, a room where you wire
live, neutral and earth yourself, and a catalog of real devices.

- **Website:** https://whatsthatbrother.github.io/alvolt/
- **Web app:** https://whatsthatbrother.github.io/alvolt/app/ (works on phones and offline)
- **Windows:** download from the website (single `.exe`, no installation)

## What's inside

| Part | What it does |
|---|---|
| Android | `android/`: the same app as an APK that works offline (WebView with the web files inside). Download on the website. |
| Akademia | 13 phases: basics 1–8 (volts/amps/ohms → RCD) and advanced 9–13 (AC, power factor, three-phase, earthing and bathrooms, advanced protection). Each has intro, lesson cards, a simulation and an 8-question test; 80 % opens the next phase. Final exam with 20 questions and a printable certificate. |
| Simulatori | Eight missions in a room and a distribution board: wire L, N, PE, switch on, measure with a multimeter and voltage tester, find faults (broken neutral, earth leakage), check the installation (0–3 stars). Physical view or IEC 60617 circuit diagram. |
| Veglat | Voltage drop, cable and breaker sizing (IEC 60364-5-52), Ohm's law, conductor colours. |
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
