# Commits and Change Log

Complete record of all commits and application changes in `crourgram`.

---

## `ed84120` — `chore: initialize crourgram Android project and ABI flavors`

Project configuration, manifest, launcher icon, and build flavors.

### Files & Changes
- `settings.gradle.kts`, `build.gradle.kts`, `gradle.properties`, `gradlew`, `gradlew.bat`, `gradle/wrapper/*`:
  - Configured Gradle 8.11.1, Android Gradle Plugin 8.9.3, and Kotlin 2.1.20.
  - Enabled parallel builds and Gradle caching.
- `app/build.gradle.kts`, `app/proguard-rules.pro`:
  - Set package `com.crourgram.app`, `minSdk = 26`, `targetSdk = 35`, `compileSdk = 35`.
  - Restricted localized resources via `androidResources.localeFilters` to `en` and `ru`.
  - Added `abi` product flavors:
    - `arm64` (`arm64-v8a`) -> `crourgram-arm64-release.apk`
    - `emulator` (`x86_64`) -> `crourgram-emulator-release.apk`
  - Enabled R8 minification (`isMinifyEnabled = true`) and resource shrinking (`isShrinkResources = true`) for release builds.
  - Added R8 keep rules for `@JavascriptInterface` methods on `CrourBridge`.
  - Excluded unused `META-INF` and Kotlin tooling metadata files from APK packaging to keep output around 137 KB.
- `app/src/main/AndroidManifest.xml`:
  - Declared permissions for internet, network state, camera, microphone, audio settings, notifications, and media access.
  - Configured `MainActivity` with `singleTask`, `adjustResize`, `configChanges`, and deep-link intent filters for `tg://`, `https://t.me/`, and `https://telegram.me/`.
- `app/src/main/res/`:
  - Added vector adaptive icon (`ic_launcher`, `ic_launcher_round`) with monochrome support.
  - Added `Theme.Crourgram` day/night styles and `values-v31` / `values-night-v31` dynamic system launch background colors (`@android:color/system_neutral1_10` / `system_neutral1_900`).
  - Added English and Russian app/shortcut strings (`strings.xml`, `values-ru/strings.xml`).
  - Added Android launcher shortcut `com.crourgram.OPEN_SETTINGS` in `xml/shortcuts.xml`.
- `.gitignore`:
  - Ignored `.gradle/`, `.kotlin/`, `.idea/`, `build/`, `app/build/`, `local.properties`, `*.iml`, `*.apk`, `*.aab`, `*.keystore`, `*.jks`, `captures/`.

---

## `dfae32f` — `feat: add Monet engine, preferences store, JS bridge, and WebView host`

Native Android shell, Material You 3 tonal palette engine, persistent settings storage, and WebView JS bridge.

### Files & Changes
- `app/src/main/kotlin/com/crourgram/app/PrefStore.kt`:
  - Defined `CrourPrefs` model and validation/normalization for `themeMode` (`system`, `light`, `dark`, `amoled`), `palette` (`dynamic`, `lavender`, `sage`, `terracotta`, `ocean`, `rose`, `mono`, `custom`), `customHex`, `bubbleStyle` (`expressive`, `rounded`, `flat`), `cornerScale` (`compact`, `default`, `pill`), `density` (`default`, `compact`), `fontScale` (`90`, `100`, `110`), `hideStories`, `hidePromos`, and `tonalMode`.
  - Implemented `SharedPreferences` persistence (`crourgram_prefs`) with reset support.
- `app/src/main/kotlin/com/crourgram/app/MonetEngine.kt`:
  - Implemented `fromSystemMonet` reading Android 12+ (`API 31+`) `android.R.color.system_accent1_*`, `system_accent2_*`, `system_accent3_*`, `system_neutral1_*`, and `system_neutral2_*` system resources.
  - Implemented `fromSeedColor` HSL tonal palette generator for preset palettes, monochrome, custom hex accents, and pre-API-31 devices.
  - Generated Light, Dark, and pure-black (`#000000`) AMOLED surface container token hierarchies.
  - Provided live swatch colors (`getSwatchHexes`) for all 8 palette choices.
- `app/src/main/kotlin/com/crourgram/app/CrourBridge.kt`:
  - Exposed `@JavascriptInterface` methods `getStateJson`, `updatePrefs`, `resetPrefs`, `hapticTick`, and `setPanelOpen` on `window.CrourBridge`.
  - Triggered native bar updates and haptic feedback ticks on preference updates.
- `app/src/main/kotlin/com/crourgram/app/MainActivity.kt`:
  - Configured edge-to-edge display (`WindowCompat.setDecorFitsSystemWindows(window, false)`) with `systemBars` + `ime` `WindowInsetsCompat` padding and theme-synced status/navigation bar icons.
  - Configured `WebView` loading `https://web.telegram.org/a/` with DOM storage, caching, third-party cookies, file upload chooser, camera/mic permission forwarding, and Android `DownloadManager` integration.
  - Injected initial state, CSS, and JS via `WebViewCompat.addDocumentStartJavaScript` before page scripts run (with `onPageFinished` fallback).
  - Mapped `tg://resolve`, `tg://join`, `https://t.me/*`, and `https://telegram.me/*` deep links into Telegram Web hash navigation.
  - Handled Android Back navigation across the mod settings panel, WebView history, Telegram in-app back buttons/modals, and backgrounding.
  - Handled live `onConfigurationChanged` syncing when Android toggles system night mode or wallpaper colors.
- `app/src/test/kotlin/com/crourgram/app/MonetEngineTest.kt`:
  - Added JUnit tests verifying theme mode resolution, pure `#000000` AMOLED surfaces, light/dark luminance contrast polarity, hex normalization, and palette generation.

---

## `6a61cfb` — `feat: add Material 3 Expressive CSS/JS injection and mod settings panel`

Telegram Web A stylesheet overrides, DOM mutation observer, blended settings entry, and live customization UI.

### Files & Changes
- `app/src/main/assets/crourgram.css`:
  - Defined Material You 3 Expressive geometry tokens (`--m3-radius-card`, `--m3-radius-item`, `--m3-radius-pill`, `--m3-radius-fab`, `--m3-radius-sheet`, `--m3-radius-bubble`, `--m3-radius-bubble-tail`) across `compact`, `default`, and `pill` corner presets.
  - Styled `.Auth` and `.auth-form` as elevated tonal cards with Material 3 Outlined TextField inputs and floating labels, pill primary buttons, transparent secondary text buttons (`.Button.primary.text`), scannable `#auth-qr-form .qr-container`, and high-contrast `#auth-qr-form ol li:before` step badges.
  - Styled chat list items as rounded pill rows with `--m3-secondary-container` active state, squircle FABs (`--m3-radius-fab`), tonal headers, floating composer pills, menus, and modals.
  - Implemented `expressive` (asymmetric tail corners + tonal primary container outgoing bubbles), `rounded`, and `flat` message bubble modes.
  - Added `hideStories`, `hidePromos` (`[data-testid="settings-premium"]`), `compact` density, and `tonalMode` (backdrop blur removal) rules.
  - Styled the `#crour-panel` customization sheet with grouped tonal cards, 4x2 palette swatch grid, circular `<input type="color">` picker, segmented pill chips, and Material 3 switches.
- `app/src/main/assets/crourgram.js`:
  - Bootstrapped `<style id="crourgram-css">` and applied Monet + Telegram Web A `--color-*` / `--message-*` variables with `!important` priority onto `document.documentElement`.
  - Synced Telegram Web's `tt-global-state` stored theme flag (`light` / `dark`) to match active theme polarity.
  - Guarded `MutationObserver` via `takeRecords()` and `needsTokenSync()` so Telegram's theme updates re-sync tokens without feedback loops.
  - Cloned Telegram's `[data-testid="settings-general"]` `[data-list-row="true"]` row inside `.settings-main-scroll`, swapped the icon to `icon-appearance-filled`, matched neighbor icon badge styling, labeled it `crourgram` (`Theme & layout` / `Оформление и вид`), and bound click/keyboard events so it blends seamlessly into Telegram Settings.
  - Bound long-press on the login screen `#logo` and `com.crourgram.OPEN_SETTINGS` intent to open the mod panel before login without adding extra screen clutter.
  - Rendered the interactive customization panel in English or Russian with instant live preview and native persistence via `CrourBridge`.

---

## `472f1fb` — `docs: add README and emulator screenshots`

Project documentation and live screenshots captured from `crourgram-emulator-release.apk` on Android 15 (`x86_64`) emulator.

### Files & Changes
- `assets/screenshots/`:
  - `01_login_light.png` — Light mode with Dynamic Monet palette and Outlined TextFields.
  - `02_mod_settings_light.png` — Appearance panel in Light mode with 4x2 palette grid.
  - `03_mod_settings_dark.png` — Appearance panel in Dark mode with Lavender palette.
  - `04_mod_settings_amoled.png` — Appearance panel in AMOLED mode with Sage palette, layout options, and switches.
  - `05_login_amoled.png` — Login screen in pure black AMOLED mode with Sage palette.
  - `06_qr_amoled.png` — QR login screen in AMOLED mode with readable step badges and scannable QR container.
- `README.md`, `screenshots.md`:
  - Added feature overview, build commands, APK output paths, and embedded screenshots.

---

## Final — `docs: add complete commit changelog in commits.md`

### Files & Changes
- `commits.md`:
  - Recorded every commit, file addition/modification, and implementation detail across the repository.
