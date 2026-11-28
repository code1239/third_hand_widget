# Third Hand Clock

A modern, transparent, always-on-top digital clock widget for the Windows desktop, built with Electron.

## Features

- 24-hour time with seconds (`14:05:32`)
- Frameless and transparent: only the digits show on the desktop; a subtle glass background appears on hover
- Drag it anywhere with the mouse; the position is remembered
- Stays on top of other windows
- Starts automatically when the computer boots
- Takes no space on the taskbar; it has an icon in the system tray instead

## Installation

1. On GitHub, open **Actions → Build Windows** and select the latest successful run.
2. Download the **ThirdHandClock-windows** artifact at the bottom and unzip it.
3. Choose one of the two files:
   - `ThirdHandClock-Setup-x.y.z.exe` installs the app and adds it to the Start menu (recommended).
   - `ThirdHandClock-Portable-x.y.z.exe` runs directly without installation.

Because the app is not code-signed, Windows SmartScreen may show a warning on first launch.
Click **More info → Run anyway** to continue.

When a tag such as `v1.0.0` is pushed, the same files are also attached to the GitHub Releases page.

## Usage

**Right-click** the clock (or the system tray icon) to open the menu. The menu labels are in Turkish:

| Menu item | English | What it does |
| --- | --- | --- |
| Her zaman üstte | Always on top | On/off |
| Bilgisayar açılınca başlat | Start at login | On/off (default: on) |
| Boyut | Size | Small / Medium / Large |
| Konumu sıfırla | Reset position | Moves the clock back to the top-right corner of the screen |
| Çıkış | Quit | Closes the app |

Settings are stored in `%APPDATA%\Third Hand Clock\settings.json`.

## Development

```bash
npm install
npm start      # run the app
npm test       # run unit tests
npm run dist   # build Windows .exe files (run on Windows)
```

The icon is generated from `build/icon.svg` (`node scripts/make-icon.js`, requires Playwright).

Font: Inter (SIL Open Font License, see `src/fonts/Inter-LICENSE.txt`).
