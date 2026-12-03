# Project facts (handoff-plan)
- Static HTML/CSS/JS mockup, opened via file:// (no dev server, no package.json, no node_modules, no tests).
- Start command: none. Ready signal: none. Browser QA: claude-in-chrome MCP tools (open file:// URL of a page).
- Check: `python3 ~/.claude/skills/mockup-maker/scripts/verify.py` (last line `ok: 8 html, 55 js, locales en, hu`), run from repo root.
- JS syntax check: `node --check <file.js>` (node v22, python3 available).
- Expected-row check: `node -e` / `python3 -c` for pure logic only; no jsdom/playwright, so DOM logic is checked in the browser.
- Test runner: none. T sessions would need a runner added.
- New page: `python3 ~/.claude/skills/mockup-maker/scripts/new_page.py <name> --modules a,b,c [--main-nav] [--no-appbar] [--version]`.
- Patterns: page = pages/home/home.{html,js,css}; module = modules/button/button.{js,css} (`window.buttonModule`); seed = modules/storage/seed-content.js (+ seed-en.js dictionary); storage = modules/storage/storage.js (`window.storage`); locales = locales/hu-app.js + en-app.js (`Object.assign(window.LOCALES.hu, {...})`).
- Executor cold start: ≈ 11k (CLAUDE.md 12.6 KB after split; rules in .claude/rules/).
- Rules to respect: CLAUDE.md + .claude/rules/ (tokens only, hu/en parity, no inline style/onclick, no setTimeout, files < 500 lines).
Verified: 2026-12-03
