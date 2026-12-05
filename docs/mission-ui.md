# Mission screen (`pages/mission/mission.html`)

## Requirements used (from `adult-user-features.md`)

- Section 4 "Játékok (kvízek)": question count, best result, tries left, single-try quizzes, time limit, quizzes open only in a period, related articles with "x read".
- Section 3: articles are recommended before the quiz (not required).
- Section 5: points per quiz; badges are separate (profile).

## Design decisions

- **Stars (3 per level, any order):** 1 = every related article read (a quiz without articles counts as read; reading anywhere, in the knowledge base or for another quiz, counts), 1 = quiz solved (>= 50% correct), 1 = solved flawlessly. Stars are never lost. The level sheet has a "How to earn the stars" guide with the state of each; the node shows a "N articles waiting" tag while the read star is missing.
- **Progress %:** profession progress = lit stars / (3 x levels). Shown in the HUD chip and on the bottom banner with a bar and "Still missing: N read stars, N solves, N flawless".
- **Tree, not a line:** every profession starts at its entry exam (the root, bottom, `after` is empty in the seed). Levels branch from it (`after` = parent id); a level opens once its parent was played, otherwise it shows "First: <parent>". The first child continues the lane, further children open a new lane; every level has its own row.

- Candy-Crush-style saga map: the road climbs from the first level (bottom) to the last (top). Levels = quizzes, in the order of `SEED_MISSIONS`.
- **Professions are not colors or sectors, they are careers you run levels in.** A profession switcher (scrollable chips, sticky above the HUD) picks one profession; the map, level numbers, HUD progress and the "current" level all belong to that profession only. The choice is remembered (`storage.setMissionTrack`); first visit opens `SEED_MISSIONS.defaultTrack`. The banner heading the map is the chosen profession (kicker "Szakma").
- States: done (stars + result), current (first never-played open quiz: pulsing ring, "Indulj!" bubble, player avatar), open, locked (period quiz, padlock + "opens in N days").
- Boss = single-try quiz: bigger node, gold ring, shield badge, "Egyszeri próba" tag, warning in the sheet.
- Sticky HUD under the app bar: quiz streak, done levels, stars, jump-to-next button. The page opens scrolled to the current level.
- Tap on a node or its label opens a bottom sheet: stats, warning, related articles, start / retry button. The quiz and article screens do not exist yet, so they show a "coming soon" toast.
- The map is a dark-island panel in both themes. `?mock=empty` shows a fresh player (nothing played), `?mock=slow|error` the skeleton / error state.
- Logic is pure in `mission-logic.js` (`window.missionLogic`, tested in `tests/mission-logic.test.js`).

## Open questions for the client

| Source | Question | Working hypothesis |
|---|---|---|
| user (2026-12-04) | Stars per quiz | Read + solved + flawless, any order (see above). Open: does a quiz with no article get the read star for free? Mock: yes |
| user | Does a parent need to be solved or only played to open its children? | Only played (a failed single-try exam must not block the profession) |
| section 3 | Does an unread article lock its quiz? | No: recommended only (home mock treats it as locked, to be aligned) |
| not in the docs | Which level is "current"? | First open quiz never played, in map order |
| section 4 | Map order of the worlds | Replaced: one profession per map, levels in quiz order |
| not in the docs | Do levels of different professions share points/streak? | The HUD shows the quiz streak (global); stars, done count and progress are per profession |
