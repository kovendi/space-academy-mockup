# Mission screen (`pages/mission/mission.html`)

## Requirements used (from `adult-user-features.md`)

- Section 4 "Játékok (kvízek)": question count, best result, tries left, single-try quizzes, time limit, quizzes open only in a period, related articles with "x read".
- Section 3: articles are recommended before the quiz (not required).
- Section 5: points per quiz; badges are separate (profile).

## Design decisions

- Candy-Crush-style saga map: the road climbs from the first level (bottom) to the last (top). Levels = quizzes, in the order of `SEED_MISSIONS`.
- **Professions are not colors or sectors, they are careers you run levels in.** A profession switcher (scrollable chips, sticky above the HUD) picks one profession; the map, level numbers, HUD progress and the "current" level all belong to that profession only. The choice is remembered (`storage.setMissionTrack`); first visit opens `SEED_MISSIONS.defaultTrack`. The banner heading the map is the chosen profession (kicker "Szakma").
- States: done (stars + result), current (first never-played open quiz: pulsing ring, "Indulj!" bubble, player avatar), open, locked (period quiz, padlock + "opens in N days").
- Boss = single-try quiz: bigger node, gold ring, shield badge, "Egyszeri próba" tag, warning in the sheet.
- Sticky HUD under the app bar: streak, done levels, stars, jump-to-next button. The page opens scrolled to the current level.
- Tap on a node or its label opens a bottom sheet: stats, warning, related articles, start / retry button. The quiz and article screens do not exist yet, so they show a "coming soon" toast.
- The map is a dark-island panel in both themes. `?mock=empty` shows a fresh player (nothing played), `?mock=slow|error` the skeleton / error state.
- Logic is pure in `mission-logic.js` (`window.missionLogic`, tested in `tests/mission-logic.test.js`).

## Open questions for the client

| Source | Question | Working hypothesis |
|---|---|---|
| not in the docs | Stars per quiz (1-3)? | Mock: 50% correct = 1, 80% = 2, 100% = 3 |
| section 3 | Does an unread article lock its quiz? | No: recommended only (home mock treats it as locked, to be aligned) |
| not in the docs | Which level is "current"? | First open quiz never played, in map order |
| section 4 | Map order of the worlds | Replaced: one profession per map, levels in quiz order |
| not in the docs | Do levels of different professions share points/streak? | Streak is global; stars, done count and progress are per profession |
