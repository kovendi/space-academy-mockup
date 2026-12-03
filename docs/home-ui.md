# Home screen (`pages/home/home.html`)

## Requirements used (from `adult-user-features.md`)

- Section 2 "Küldetésirányítás": "Éppen most" (what to continue now), "Következő küldetéseid" (next missions), notification bell.
- Sections 3-5: articles come before quizzes (reading unlocks the quiz); points, badges and ranks drive the chase and rival cards.

## Design decisions

- Mission-control dashboard whose only job is to make the player continue. Order: hero (streak, points), daily mission, continue reading, quizzes, badge chase, rival, new articles, crew.
- Hero is lean: state sentence + streak and points chips. No level, no XP bar (the docs have none); the badge chase card carries the "next star" motivation.
- Game hooks: the next task is highlighted (tag + pulsing ring), the primary CTA glows softly.
- Retention loop: keep the streak, finish the half-read article, take the quiz it unlocks, chase the nearly-done badge, overtake the next rival.
- Home is the 1st tab of the bottom nav and the login landing page.
- Article, quiz and badge screens do not exist yet: every tap on them shows a "coming soon" toast.
- `?mock=empty` shows a fresh player: all tasks open, suggested article, no chase / rival / crew.
- Wide layout (tablet / desktop):
  - Container queries on `.home-page` (`container: page / inline-size`), breakpoints 720px (tablet) and 1100px (desktop); mobile is untouched.
  - Each section root gets a `home-area-<name>` class; placement is done in `home-wide.css`.
  - Grid: 2 columns at >= 720px, 3 columns at >= 1100px (articles span 2 columns, rival and crew stack beside it), content capped at `--page-max-width`.
  - The hero carries the shared `space-scene` (planet, ring, moon, rocket, stars), visible only on wide layouts.
- Logic is pure in `home-logic.js` (`window.homeLogic`); sections are page-local in `window.homeSections`.

## Open questions for the client

| Source | Question | Working hypothesis |
|---|---|---|
| not in the docs | Daily mission (2 tasks: read an article 20 points, solve a quiz 50 points) | Mock only; points are the only currency |
| section 3 ("kvízek előtt érdemes elolvasni") | Does reading an article unlock its quiz? | Yes (mock) |
| sections 4-5 | Which badge counts as "close"? | Highest current/target ratio, top 3 |
| section 5 | Rival source | Next player above in the category season ranking |
| not in the docs | Is home the first tab and the login landing? | Yes |
