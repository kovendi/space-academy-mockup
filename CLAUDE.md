# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## App

Name: **Space Academy**. Created with the `mockup-maker` skill (design system, common modules, locales, PWA, device frames and a few demo screens). Project docs / requirements live in `./docs/` (inside this repo; `../docs/` does not exist).

Docs index:
- `docs/adult-user-features.md` — (Hungarian) what a registered user can do in the real Space Academy product, written from the "Adult" category's point of view. The adult is **not** a separate role, just a player category, so it describes the feature set of every player: registration/profile, home ("Küldetésirányítás"), knowledge base, quizzes, points/seasons/badges, leaderboards, profile & account, crews, invitations, notifications, reporting, PWA. Read it before designing any page or feature.
- `docs/profile-ui.md` — digest + open questions of the profile screen (hero, streak, ranks, badges, strengths, crew).
- `docs/home-ui.md` — digest + open questions of the home screen (mission control: hero, daily mission, continue reading, quizzes, badge chase, rival, articles, crew).
- `docs/knowledge-ui.md` — digest + open questions of the knowledge base screen (progress hero, continue, new, topic planets, filterable list).
- `docs/article-ui.md` — digest + open questions of the article reading screen (text, "Elolvastam" reward, re-reading).
- `docs/mission-ui.md` — digest + open questions of the mission screen (saga map of quiz levels, worlds, stars, level sheet).
- `docs/crew-ui.md` — digest of the crew screens (browse, detail sheet, apply/pending, member + leader home, create/edit with flag builder) and the open questions.
- `docs/quiz-ui.md` — digest + open questions of the quiz screen (countdown, answer feedback, result celebration, scoring rules).
- `docs/leaderboard-ui.md` — digest + open questions of the leaderboard screen (players / crews, season / all time, roles, podium, standing).
- `docs/live-ui.md` — digest + open questions of live events (admin-set broadcast with content, home live card, live quiz on the mission map, demo scenarios).
- `docs/background-animation.md` — how to make and wire looping Blender video backdrops (pipeline, ffmpeg encode, page CSS, gotchas). Read it before adding a new background video.
- `docs/app-chrome-ui.md` — digest of the app chrome: top bar (profile chip, title, bell, hamburger) and the bottom nav (Központ, Küldetés, Legénység, Tudástár).

## Stack

This folder is the UI phase only — the goal is a lovable interface before the final implementation starts. Functionality, data model and logic follow the project requirements; the tech stack does not.

Static HTML/CSS/JavaScript mockup. No build step, no framework, no backend. Pages are opened directly via `file://` (no dev server, ever) — this means **no ES modules (`type="module"`, `import`/`export`) and no `fetch`**, since browsers block both under the `file://` origin. All JS is classic `<script src="...">` files that attach their API to `window` (e.g. `window.buttonModule.renderButton(...)`).

## Viewport

This is a mobile app mockup — design and test for mobile viewport first, always.

- Avoid vertically tall elements; keep components compact.
- Be conservative with padding/margin — mobile screen space is limited.
- Avoid "box in a box" nesting (a card inside a card, a bordered container inside another) — it reads as a desktop-web pattern, not a native mobile one.

## Project Structure

```
./
├── index.html      # overview page, links to every page in /pages (and the demo states)
├── global.css      # global rules only: design tokens (colors, spacing, type, motion, …), base typography, resets
├── version.js      # window.APP_VERSION
├── manifest.webmanifest, sw.js   # PWA
├── assets/         # all SVG files live here, referenced by path from pages/modules (+ PWA icons)
├── locales/        # translation tables (hu.js, en.js, <lang>-<area>.js)
├── pages/          # one folder per app screen
│   └── <name>/
│       ├── <name>.html
│       ├── <name>.js   # page logic
│       └── <name>.css  # page-specific styles only
└── modules/        # one folder per reusable component
    └── <name>/
        ├── <name>.js   # classic script; assigns a namespace on window, e.g. window.buttonModule.renderButton(props) — does not auto-run on load
        └── <name>.css
```

Every SVG belongs in `assets/`, regardless of which page or module uses it — never place an SVG file inside a `pages/<name>/` or `modules/<name>/` folder. Icons rendered at runtime are inlined via `modules/icon/icon.js` (file:// can't load external SVG markup); keep its path data in sync with `assets/icon-<name>.svg`.

Each page links `global.css`, its own `<name>.css`, plus the CSS of every module it uses, and loads (`<script src="...">`, no `type="module"`) the JS of every module it uses, in dependency order (locale files and `i18n.js` before any script that calls `t()`).

**New page:** run `python3 ~/.claude/skills/mockup-maker/scripts/new_page.py <name> --modules a,b,c [--main-nav] [--no-appbar] [--version]` from this folder. It writes the three page files with all the boilerplate below already wired (global.css, module CSS/JS in dependency order, page transition, theme + PWA init, locales, top app bar, iPhone frame). Then add the page's i18n keys, its tile in `index.html` (plus its states) and style guide entries if it introduced a module. Never re-run it with `--force` on a page that already has code (it overwrites the .js/.css too; `--html-only --force` rewrites just the HTML).

**Check:** `python3 ~/.claude/skills/mockup-maker/scripts/verify.py` (missing files, JS syntax, hu/en key parity, undefined keys, file length) — run it before every commit.

## Top inset / sticky bars (do not regress)

Never put `padding-top` on `body`, `.iphone-screen` or any scroll container that holds a sticky app bar — sticky sticks at the padding edge, so content scrolls visibly in the strip above the bar. The notch/status-bar inset is the CSS variable `--screen-inset-top` (global.css; `.iphone-screen` overrides it to 46px in the mobile frame, 0 for tablet/desktop/custom and landscape). `.top-appbar` absorbs it into its own opaque box; pages without an app bar get it automatically on `#screen-content`. The app bar is transparent only while the large page title is at rest; once content scrolls under it (class `is-scrolled`) its background is opaque (--color-background).

## i18n and data/storage

Languages hu (default) + en; every key in both languages, rendered via `t('key')`, never hardcoded text; mock content lives in `modules/storage/seed-*.js` with its English dictionary in `seed-en.js`; pages never call `getDb()`/`saveDb()` directly (go through `modules/storage/storage.js`). Code, comments and docs are English. Details: `.claude/rules/i18n-storage.md`


## Modules (reusable components)

If an element looks like it could repeat elsewhere (button, input, card, etc.), ask the user before building it whether it should be a module — don't decide this unilaterally.

When the user says an element is repeating and should be a "common module" (e.g. button, input, card):

- Build it as a module: one JS file that builds the HTML, plus one paired CSS file.
- A page that uses the module imports both the JS file and its CSS file.
- Before building any element, check if a matching module already exists — if so, reuse/import it instead of recreating it.
- Do not duplicate/reimplement an existing module's markup on a new page — import it.

Current modules: action-bar, app-drawers, banner, bottom-nav, bottom-sheet, button, card, carousel, chips, code-step, confirm-dialog, datepicker, drag-scroll, i18n, icon, input, iphone-frame, live, menu-list, mock-network, mock-settings, money, motion, overlay, page-transition, profile-chip, progress-bar, pwa, reward-burst, search-field, side-drawer, skeleton, space-scene, state-view, storage, tabs, tag-color, text-button, theme, toast, toggle, top-appbar, validators. Each file's header comment documents its usage. Logic-only modules without paired CSS: i18n, storage, live, theme, money, tag-color, mock-network, mock-settings, validators (`pwa/pwa.js` is logic-only too; its install card has `pwa.css`). Keep this list current when a module is added or removed.

Optional chart modules (`chart`, `sparkline`, `bar-chart`) are in `~/.claude/skills/mockup-maker/extras/charts/` — copy them in only when the product needs charts.

## Rules

### Docs first

Before starting any page, feature or phase, read the relevant requirements (`./docs/`, see the index in the App section). When a requirement affects the design and is not recorded yet, add it to a short digest in the docs folder in the same task. Open questions for the client go into a questions file there, each with the source and a working hypothesis.

### Background videos (Blender): camera far away

Always frame a wide establishing shot: figures fill only about 10-15% of the frame height, camera 12-15 m from the action (lens 26 mm), the whole room visible. The user has asked for this repeatedly; "too close" is the recurring mistake. Enlarge the set (walls, floor, ceiling) instead of moving the camera in, and check with `look(mode="camera")` before rendering. Full pipeline: `docs/background-animation.md`.

### Efficient workflow

When starting a new page/element, do the module-existence check (`modules/`) and any new-string i18n additions together in one batch of tool calls rather than as separate round trips later in the task.

### Apple HIG and premium UI (summary)

Native-iOS feel: reuse existing modules, every color/spacing/radius/size/duration is a `:root` token in `global.css` (never hardcoded), every clickable element has hover (only in `@media (hover: hover)`) and `:active` feedback, every state change animates via `modules/motion`, loading/empty/error states via `mock-network`/`skeleton`/`state-view`, forms validated in JS with inline errors, no `alert/confirm/prompt` (use `confirm-dialog`/`bottom-sheet`), a tap never does nothing, no `setTimeout` for UI sequencing, no inline `style`/`onclick`. Details: `.claude/rules/ui-interaction.md`


### Reward feedback (every create / acquire / update / delete)

Every successful create, acquired item (badge, points, member, …), update and delete plays `window.rewardBurst.play({ origin: <the tapped element>, label })` (`modules/reward-burst`: flash, shockwave rings, particles, floating badge). Fire it at tap time from the element that triggered the action, together with the toast, with a short translated `label` (e.g. `t("crew.reward_badge")`). After the action, refresh the screen in place (no skeleton flash over the effect, see `load(id, { silent: true })` in `pages/crew/crew.js`). The module handles `prefers-reduced-motion` itself. Pages that use it link `reward-burst.css` + `.js` and need `motion`; new create/update/delete flows without it are incomplete.

### Form fields, style guide, file length, layout (summary)

Every input has a `<label>`; keep `pages/style-guide/style-guide.html` current with the modules; flag files approaching 500 lines (except `pages/update-history/update-history.html`); no horizontal scroll (`overflow-x: clip` on `#screen-content`); the element above `bottom-nav` has `flex: 1`; every page uses `top-appbar` (profile chip left, title center, circled back arrow on pages with a fixed parent) and the `iphone-frame` (not on `index.html`, style-guide, update-history); every page links `drag-scroll`. Details: `.claude/rules/layout-chrome.md`


### Update history

`pages/update-history/update-history.html` is a table (Date, Version, Change) listing every change made to the codebase, newest entries added at the top. It is a meta page (no `iphone-frame`) and is exempt from the file length limit — never split or trim it. The page chrome is translated via `t()`; the Change column stays hardcoded English, since it is a developer-facing log.

Before every `git push`, bump `APP_VERSION` (see App version) and add one row to the top of this table: the current date and time (hour and minute too), the new `APP_VERSION`, and a one-line summary. Do not add a row on plain `git commit` — only when pushing. Never guess the time: read it with the `date` shell command right before adding the row. The page has a back button that always navigates to `index.html`.

### Git

The git repository root is **this folder**. Commit message: short English summary line, no trailing period. Don't commit or push unless the user asks.

### App version

`version.js` assigns `window.APP_VERSION` (e.g. `"v1.0.0"`), loaded via classic `<script>` before any script that reads it. `index.html` shows it next to the Update History link, `settings` and `update-history` show it too. Bump it on every push, together with the update-history row.

## PWA

Every page loads `modules/pwa/pwa.js` after `theme.js` and calls `window.pwaModule.init()`; status-bar style stays `default`. Details: `.claude/rules/pwa.md`


## Currency

`modules/money/money.js` is the single place that converts an amount to a display string and back; money is always stored as an integer number of the currency's smallest circulating unit, never a float. **The shipped default is HUF (`Ft`, no subunit)** — if the product uses another currency, change `formatMoney` / `toHuf` there once, at project start, and update this section. Never use another currency symbol/code anywhere else.

## Color Palette

Both themes (dark base, light) are first-class and every screen is checked in both. Colors come only from `var(--color-…)` tokens defined in `global.css` (light values exist twice: media query + `[data-theme="light"]`); never hardcode hex. `--color-positive`/`--color-negative` are for status only, never color alone. Text pairs keep WCAG AA. The token table and rules: `.claude/rules/color-palette.md`


## Area rules (`.claude/rules/`)

They load automatically when you read or edit a matching file. If your task concerns an area and you have not opened such a file yet (e.g. while planning), read the rule file first.

| File | Area |
|---|---|
| `color-palette.md` | color tokens table, themes, dark islands, shadows |
| `pwa.md` | PWA files, service worker, install offer, status bar |
| `i18n-storage.md` | locales, seeds, localStorage db, storage helpers |
| `ui-interaction.md` | Apple HIG, design tokens, states, motion, forms, dialogs |
| `layout-chrome.md` | scrollers, bottom nav, top app bar, iPhone frame, style guide |

<!-- handoff-plan:start (managed by `/handoff-plan init`: edit ~/.claude/skills/handoff-plan/templates/CLAUDE-RULE.md, then re-run init) -->
## Workflow: handoff-plan (only when it pays off)

Default: **do implementation tasks directly** in this session. The handoff has a large fixed cost (planner research + plan writing, a cold start per session, orchestration). Measured 2026-12-03: on a 5-file task the handoff cost >10× a direct Sonnet · medium session with the same result.

Use the `handoff-plan` skill only if **one** of these holds, judged from the task text and what you already know, before loading the skill:
- The user asks for it ("/handoff-plan", "handoff", "írd tervbe", "átadható terv").
- **Too big for one session AND plannable up front**, both:
  - big: likely ≥ ~10 files or ≥ ~500 changed lines, or several layers / independent parts that would push one direct session past ~150k context or ~40 turns;
  - plannable: the decisions can be fixed before coding. Not for debugging with an unknown cause, exploratory work, or UI tuned by the user's reactions step by step.

Otherwise work directly and don't mention the skill. If a direct task turns out bigger than expected, suggest the handoff in one line; don't switch by yourself.

Never start a new plan inside a handoff-plan run (executor, QA, reviewer, or "Read `<dir>/PLAN.md` and continue"): follow that folder's files.
<!-- handoff-plan:end -->
