# AL Simulator — notes for Claude

Diar's app for learning household electricity (part of his AL app family). Talk to Diar in **Albanian**;
code, comments and commit messages in English. He wants things built slowly, without mistakes, and tested
with screenshots before delivery. Every catalog spec must be checked against a standard or a datasheet;
no manufacturer photos (catalog pictures are our own three.js renders).

## Layout
- `docs/` is GitHub Pages (main branch, `/docs`). No build step: plain HTML, CSS and ES modules.
- `docs/app/js/content.js` holds lessons, quizzes and catalog data. It was generated from
  `desktop/src/academy_content.rs` and `desktop/src/catalog_data.rs`; when content changes, change both
  (or regenerate one from the other) so web and Windows stay the same.
- `docs/app/js/model.js`: missions 1–5 and the check started as a port of `desktop/src/sim_model.rs` +
  `sim_missions.rs`. Since web 0.2 the web model is ahead (board devices, RCD logic, faults, instruments,
  missions 6–8); port these to the desktop app before the next Windows release.
- `docs/app/js/schematic.js` draws the IEC 60617 view; `docs/app/js/tools.js` holds the Veglat calculators
  (tables and formulas cite their IEC clause in the code).
- Progress lives in localStorage key `alsim.progress.v1`. Never rename the key; extend arrays instead. Layout since 0.3:
  `best[0…7]` phases 1–8, `best[8]` final exam, `best[9…13]` phases 9–13 (use `store.best(i)` / `slot(i)`),
  `stars[MISSION_COUNT]`, `wrong` (review list "phase:question"), `final8`, `name`, `finalDate`, `v: 3`.
- Academy phases 9–13 and their simulations (`sims2.js`) exist only on the web; port them to the desktop app
  (academy_content.rs) before the next Windows release.
- Design tokens in `docs/assets/base.css` (light mode; conductor colours brown/blue/green-yellow are the
  brand band). Font: Archivo variable, self-hosted.

## Android (android/)
- Java WebView app, no permissions. Gradle copies `docs/app`, `docs/assets` (without `shots/`) and `docs/version.json`
  into the APK; WebViewAssetLoader serves them at `https://appassets.androidplatform.net/assets/app/index.html`,
  so ES modules and localStorage work as on the web. versionName/versionCode come from `docs/version.json`.
- The page uses `window.AndroidBridge` when present: `print(jobName)` (certificate; native calls
  `window.alsimAfterPrint()` when the print dialog closes) and `saveFile(name, text)` (progress export). No service
  worker inside the APK. Import uses `<input type=file>` (WebChromeClient.onShowFileChooser).
- Signing: `android/keystore.properties` (not committed, see the .example). Keep the same key for every update:
  Android refuses an update signed with another key. Diar has the backup (`AL-Simulator-signing-key.zip`, key
  + passwords); in the cloud workspace it was at `/home/claude/alvolt-keys/` and may be gone in a new session —
  ask him to attach the zip instead of making a new key. Cert SHA-256: 9cd5a817…7af58.
- Build: `cd android && ./gradlew assembleRelease` → `app/build/outputs/apk/release/AL-Simulator-Android-<version>.apk`.
  This cloud workspace cannot reach dl.google.com / Maven / services.gradle.org unless those domains are allowed.

## Every release
1. Bump the version in `docs/version.json` (add a `releases` entry with `sq` and `en` notes, newest first)
   and in `desktop/Cargo.toml`; add a CHANGELOG entry.
2. Bump `VERSION` in `docs/app/sw.js` (otherwise installed phones keep the old cache).
3. Windows build: `cd desktop && RUSTC_BOOTSTRAP=1 cargo build --release --target x86_64-pc-windows-gnu`,
   check DLLs with `x86_64-w64-mingw32-objdump -p … | grep "DLL Name"` (system DLLs only), zip the exe with
   `LEXOMË.txt` into `docs/download/AL-Simulator-Windows.zip`, update `size_mb` in version.json.
4. Android: `cd android && ./gradlew assembleRelease lintRelease` (SDK in /opt/android-sdk; needs dl.google.com,
   Maven and services.gradle.org allowed), copy the APK to `docs/download/AL-Simulator-Android.apk`, update
   `android` in version.json (version, size_mb, sha256). The emulator here has no KVM: it boots only with
   `ANDROID_I_WANT_MY_TCG=yes … -accel off`, takes ~7 min and is unstable; use it for a smoke test.
5. Test the site and app headless (desktop 1440×900 and phone 390×844): no console errors, wire a mission,
   F1 → catalog, quiz to the result screen.

## Testing locally
`cd docs && python3 -m http.server 8765`, then open http://localhost:8765/ and /app/.
