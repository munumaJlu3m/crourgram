# crourgram

Minimalist Telegram Web (`web.telegram.org/a`) client for Android styled with Material You 3 Expressive via JS and CSS injection.

## Features

- No Telegram `api_id` or `api_hash` required
- Dynamic Material You colors read from Android 12+ system Monet tokens with calibrated chroma
- Modes: System, Light, Dark, AMOLED (`#000000`)
- 8 palettes: System, Violet, Cobalt, Mint, Coral, Amber, Cyan, and Custom hex
- Live weather & particle canvas: Snow, Rain, Sakura, Glow, Aurora with adjustable intensity
- Live chat preview card in settings with no scroll jump when toggling controls
- Customizable bubbles (`Expressive`, `Pill`, `Clean`, `Flat`), corner radius (`8–28 px`), avatar shape (`Squircle`, `Rounded`, `Circle`), list density, font family, and text size (`85–120%`)
- Interface toggles: hide stories, hide promos, hide gift buttons, hide reactions, tonal surfaces, expressive motion
- Integrated seamlessly into Telegram's own Settings list (plus launcher shortcut and logo long-press on login)
- Lightweight release APKs (145 KB) for `arm64-v8a` and `x86_64` emulator

## Screenshots

| Light (System Monet + Snow) | Settings (Light) | Settings (AMOLED + Mint) |
| :---: | :---: | :---: |
| ![Login Light](assets/screenshots/01_login_light_cobalt.png) | ![Settings Light](assets/screenshots/02_settings_light_cobalt.png) | ![Settings AMOLED Mint](assets/screenshots/03_settings_amoled_mint.png) |

| Weather & Layout (Coral) | Dark Login (Coral) | Switches & Font (Dark) |
| :---: | :---: | :---: |
| ![Weather and Layout](assets/screenshots/04_settings_dark_coral_layout.png) | ![Dark Coral Login](assets/screenshots/05_login_dark_coral.png) | ![Interface Switches](assets/screenshots/06_settings_interface_switches.png) |

| QR Login (Dark Monet) | Settings (Dark Monet) |
| :---: | :---: |
| ![QR Login Dark](assets/screenshots/07_qr_dark_system.png) | ![Settings Dark Monet](assets/screenshots/08_settings_dark_system.png) |

See [screenshots.md](screenshots.md) for full-size views and [commits.md](commits.md) for complete change history.

## Build

```bash
./gradlew testEmulatorDebugUnitTest
./gradlew assembleArm64Release
./gradlew assembleEmulatorRelease
```

Output APKs:
- `app/build/outputs/apk/arm64/release/crourgram-arm64-release.apk` (`arm64-v8a`)
- `app/build/outputs/apk/emulator/release/crourgram-emulator-release.apk` (`x86_64`)
