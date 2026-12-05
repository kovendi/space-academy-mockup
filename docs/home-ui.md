# Home screen (`pages/home/home.html`)

## Requirements used (from `adult-user-features.md`)

- Section 2 "Küldetésirányítás": "Éppen most" (what to continue now), "Következő küldetéseid" (next missions), notification bell.
- Sections 3-5: articles come before quizzes (reading unlocks the quiz); points, badges and ranks drive the chase and rival cards.

## Design decisions

- Mission-control dashboard whose only job is to make the player continue. Order: live, streaks card, daily mission, continue reading, quizzes, badge chase, rival, new articles, crew.
- Streaks card (`home-streaks.js`): two separate 6-day streaks, knowledge base and quiz, each with a 6-pip meter, an encouraging line and, while today is open, a button to the recommended item (knowledge: the half-read article, else the first unread one; quiz: the first quiz whose article is read). The at-risk streak with the most days gets the primary button. Rule line: a missed day restarts the run, nothing else is lost.
- No level, no XP bar (the docs have none); the badge chase card carries the "next star" motivation.
- Game hooks: the next task is highlighted (tag + pulsing ring), the primary CTA glows softly.
- Retention loop: keep both streaks, finish the half-read article, take the quiz it unlocks, chase the nearly-done badge, overtake the next rival.
- Home is the 1st tab of the bottom nav and the login landing page.
- Article, quiz and badge screens do not exist yet: every tap on them shows a "coming soon" toast.
- `?mock=empty` shows a fresh player: all tasks open, suggested article, no chase / rival / crew.
- Wide layout (tablet / desktop):
  - Container queries on `.home-page` (`container: page / inline-size`), breakpoints 720px (tablet) and 1100px (desktop); mobile is untouched.
  - Each section root gets a `home-area-<name>` class; placement is done in `home-wide.css`.
  - Grid: 2 columns at >= 720px, 3 columns at >= 1100px (articles span 2 columns, rival and crew stack beside it), content capped at `--page-max-width`.
  - The page backdrop is `assets/dock-loop.mp4` (realistic ISS-like station with docked Crew Dragon, Soyuz and Cygnus, solar wings, robotic arm with a spacewalker, Earth limb; "you are docked at mission control"). Cards and the hero are space-glass panels like on the crew screen; the old `space-scene` orbit hero was removed.
- Logic is pure in `home-logic.js` (`window.homeLogic`); sections are page-local in `window.homeSections`.

## Open questions for the client

| Source | Question | Working hypothesis |
|---|---|---|
| not in the docs | Daily mission (2 tasks: read an article 20 points, solve a quiz 50 points) | Mock only; points are the only currency |
| section 3 ("kvízek előtt érdemes elolvasni") | Does reading an article unlock its quiz? | Yes (mock) |
| sections 4-5 | Which badge counts as "close"? | Highest current/target ratio, top 3 |
| section 5 | Rival source | Next player above in the category season ranking |
| not in the docs | Streak rules (below, from the client call) | See `Streak rules` section |
| not in the docs | Is home the first tab and the login landing? | Yes |

## Streak rules (client, 2026-12-04)

- A streak is 6 days long. Missing one day restarts it at 0 (4 days done, miss the 5th: back to day 1). Reaching 6/6 completes the run (`completed` counter on the profile).
- A broken streak punishes nothing else: no points, badges or rank are lost.
- Two independent streaks: knowledge base (read an article) and quiz (solve a quiz). The mission map HUD shows the quiz streak; the profile card shows both.
- Data: `profile.streak = { knowledge, quiz }`, each `{ current, completed, todayDone }` (`current` counts today once `todayDone`). Logic: `homeLogic.streakState / streakAdvice`, `profileLogic.streakDots / streakState`.
- Open: does one article / quiz per day count (hypothesis: yes, any one)? Does a completed run start a new one the next day (hypothesis: yes, from 0)?
