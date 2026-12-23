# crourgram

Minimalist Telegram Web (`web.telegram.org/a`) client for Android styled with Material You 3 Expressive via JS and CSS injection.

## Highlights

- No Telegram `api_id` or `api_hash` required
- Dynamic Material You colors read directly from Android 12+ system Monet tokens
- Theme modes: System, Light, Dark, AMOLED
- 8 color palettes (Dynamic, Lavender, Sage, Terra, Ocean, Rose, Mono, Custom hex)
- Customizable message bubbles, corner geometry, chat list density, text size, story/promo toggles, and tonal surfaces
- Mod settings integrated directly inside Telegram's native Settings list
- Lightweight release APKs (~137 KB) for `arm64-v8a` and `x86_64` emulator

## Screenshots

| Light (Dynamic Monet) | Settings Sheet (Light) | Settings Sheet (Dark) |
| :---: | :---: | :---: |
| ![Login Light](assets/screenshots/01_login_light.png) | ![Settings Light](assets/screenshots/02_mod_settings_light.png) | ![Settings Dark](assets/screenshots/03_mod_settings_dark.png) |

| Settings (AMOLED + Sage) | Login (AMOLED) | QR Login (AMOLED) |
| :---: | :---: | :---: |
| ![Settings AMOLED](assets/screenshots/04_mod_settings_amoled.png) | ![Login AMOLED](assets/screenshots/05_login_amoled.png) | ![QR AMOLED](assets/screenshots/06_qr_amoled.png) |

See [screenshots.md](screenshots.md) for full-size views and [commits.md](commits.md) for full change history.

## Build

```bash
./gradlew testEmulatorDebugUnitTest
./gradlew assembleArm64Release
./gradlew assembleEmulatorRelease
```

Output APKs:
- `app/build/outputs/apk/arm64/release/crourgram-arm64-release.apk` (`arm64-v8a`)
- `app/build/outputs/apk/emulator/release/crourgram-emulator-release.apk` (`x86_64`)

## Mod Settings Access

- Open Telegram Settings: tap `crourgram` below `General`
- On login screen: long-press the Telegram logo or use the Android app launcher shortcut
