---
paths:
  - "modules/pwa/**"
  - "sw.js"
  - "manifest.webmanifest"
  - "assets/icon-*.png"
  - "assets/apple-touch-icon.png"
  - "locales/*-pwa.js"
---

# PWA (installable app)

## PWA (installable app)

The app is a PWA, built generically so the same files can be copied into another static project: `modules/pwa/` (`pwa.js` core, `pwa-install.js` install card, `pwa.css`), `manifest.webmanifest` and `sw.js` in the root, the icons `assets/icon-192.png`, `icon-512.png`, `icon-maskable-512.png`, `apple-touch-icon.png` (placeholders from `scripts/make_icons.py` — replace with the real app icon, same names and sizes), and the `pwa.*` keys in `locales/hu-pwa.js` / `en-pwa.js`. Per project change only: `name`/`short_name`/colors in the manifest, `THEME_COLOR` and `APP_TITLE` in `pwa.js`, the icons, `CACHE_NAME` in `sw.js` when the cache must be dropped.

- **Every page** loads `modules/pwa/pwa.js` in `<head>` (right after `theme.js`) and calls `window.pwaModule.init()`. It injects the manifest / theme-color / iOS meta tags / apple-touch-icon and registers `sw.js` (https or localhost only, silently skipped on `file://`). Paths resolve from the script's own URL, so the app also works under a sub-path (GitHub Pages).
- **Service worker** is network-first: online always serves the fresh deploy, the cache is only the offline fallback. No version-bumping needed for updates.
- **Install offer:** `index.html` calls `pwaInstallModule.renderInstallCard(...)`. Shown only on a phone/tablet browser, not when already installed, and not for 7 days after "Continue in browser". Android: one-tap native install. iOS Safari: bottom sheet with the Share → Home Screen steps. Other iOS browsers: asks to open the page in Safari.
- **Status bar:** `apple-mobile-web-app-status-bar-style` is `default`, never `black-translucent` (on iOS 26 it measures the viewport short and lays a frosted band over the page top). `pwa.js` sets `theme-color` to the `.top-appbar` background after load and on theme change; call `pwaModule.syncThemeColor()` if a page changes its top color later.
