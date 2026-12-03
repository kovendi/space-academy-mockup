---
paths:
  - "locales/**"
  - "modules/i18n/**"
  - "modules/storage/**"
  - "pages/**/*.js"
---

# i18n and data/storage

## i18n

Languages: **hu** is the default, the other of hu/en is the second language. Translations live in `locales/hu.js` / `locales/en.js`, flat dot-notation objects assigned to `window.LOCALES.<code>` (e.g. `"nav.home": "..."`), never full sentences as keys. Plain `.js` (not `.json`) because `file://` pages can't `fetch()` JSON.

The table is split by area: `hu.js` holds the shared keys (nav, dates, states, common modules) and `hu-app.js`, `hu-pwa.js`, … extend it with `Object.assign(window.LOCALES.hu, {...})`. A new key goes into the file of the area it belongs to (`hu.js` only if several areas share it); a new area gets its own `hu-<area>.js` **and** `en-<area>.js`. Every page loads `hu.js` first, then all `hu-*.js`, then `en.js` and all `en-*.js`, before `modules/i18n/i18n.js` (`new_page.py` does this by globbing `locales/`; when a new locale file is added, add its `<script>` tag to the pages that need it, or rewrite their HTML with `--html-only --force`). Every key must exist in both languages — `verify.py` checks it.

Adding a language later only needs a new `locales/<code>.js` (+ area files) linked from pages — no logic changes. Don't hardcode a language code outside the language files and the default-language constant in `i18n.js`.

`modules/i18n/i18n.js` exposes `window.i18n`: `initI18n()` (once on page load; also sets `<html lang>` and the page `<title>` from `<title data-i18n="key">`), `t(key)`, `setLanguage(code)` / `getLanguage()` (persisted in `localStorage`).

Text in the default language is allowed only in the language files and in the mock content (seeds). Everything else — code, comments, JSDoc examples, `<title>` fallbacks, docs, this file — is English. Mock content lives in `modules/storage/seed-*.js`, written in the default language; `modules/storage/seed-en.js` holds its translation (an exact-string dictionary plus optional pattern rules) and `storage.js` passes everything it returns through `window.SEED_EN.localize()`; a new mock string in a seed needs an entry there. Number formatting follows the language in `modules/money`.

Pages/modules must render text via `t('some.key')`, never hardcoded strings.

## Data / Storage

No backend, so `localStorage` simulates a database. `modules/storage/storage.js` exposes `window.storage` over a single `localStorage` key `appDb`, whose value is a JSON object with one property per "table" (e.g. `users: []`). The logged-in user's id is kept separately under `appSession`.

- `getDb()` / `saveDb(db)` — read/write the whole object; `getDb()` auto-initializes `{ users: [{ id: "demouser", username: "demo@example.com", password: "12345678", name: "Demo" }] }` on first use.
- Per-entity helpers (`getUsers()`, `addUser(user)`, `findUserByUsername(username)`, notifications, login lock, …) and session helpers (`setCurrentUser(id)`, `getCurrentUser()`, `logout()`) live alongside the generic ones — add more as new entities are introduced, don't call `getDb()`/`saveDb()` directly from pages.
- Don't store `File`/`Blob` objects (not JSON-serializable) — convert to a base64 data URL via `FileReader.readAsDataURL` first.
- Static mock reference data lives in `modules/storage/seed-*.js` (`window.SEED_<AREA> = {...}`), read-only through getters in `storage.js`; user state (favorites, settings, …) is in the db. Pages using them link the seed files before `storage.js` (`new_page.py` does it).
- Any page reading/writing data must link `modules/storage/storage.js` (no paired CSS — logic-only).
