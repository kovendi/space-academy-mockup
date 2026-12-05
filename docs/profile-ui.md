# Profile screen (`pages/profile/profile.html`)

## Requirements used (from `adult-user-features.md` sections 5-8)

- Points come from quizzes, articles and invitations; seasons give a season standing and an all-time standing.
- There is no player level or XP. A "level" is always the 1-5 star grade of a badge family (docs section 5): profession levels (restart every season), permanent levels, season-end levels, plus one-off special badges. A level-up gives a star, a picture and a notification, never points. Rank (by points) and level are different things.
- Ranks in the profile: season, all-time, category season, category all-time, and per role (profession).
- "My strengths": comparison with the category average and the top 10%; hidden when the category has few players.
- Crew state shown in the profile (only where crews are enabled); invitations.
- Account: nickname change, category change, avatar editing ("Avatar Lab": background and character), data export (JSON), account deletion.

## Design decisions

- Dark brand hero (avatar, nickname, pills, "next star" bar, 3 stats), then cards: streaks (knowledge + quiz, 6 dots each), rank tiles (horizontal scroller), professions card (6 rows, stars + progress), badges (tap opens a detail sheet), strengths, crew, account list.
- Wide layout (tablet / desktop), reacting to the page container width (`profile-wide.css`):
  - Breakpoints 720px (tablet) and 1100px (desktop), via container queries on `.profile-page`.
  - Tablet: 2-column card grid; hero, ranks, badges and account span the full width.
  - Desktop: hero is a left column (`--wide-profile-col`), the cards fill 2 columns to its right; content capped at `--page-max-width`.
  - The hero carries the animated `space-scene` (satellite variant), hidden below 720px.
- Backdrop: looping Blender video of a neutral astronaut pottering around the cabin, stopping to face the viewer and wave (`assets/cabin-loop.mp4`, wired like `crew-bg`); cards go translucent glass over a scrim.
- Profile is the 2nd tab of the bottom nav (`home`, `profile`, `notifications`, `settings`).
- Avatar = gradient background + one emoji from the seed; the builder is page-local (`renderAvatar`), a candidate for a future shared module.
- `?mock=empty` shows a new player: zeros, no ranks, no strengths, no crew, all badges locked.
- Logic is pure in `profile-logic.js` (`window.profileLogic`); sections live in `profile-<hero|streak|ranks|badges|strengths|lower>.js`.

## Open questions for the client

| Question | Source | Working hypothesis |
|---|---|---|
| Which badge is the "next star" bar in the hero? | not in the docs | Mock: the badge with the highest current/target ratio |
| Profession share ("részesedés") | section 5 | Not shown in the mock (only stars and points to the next star) |
| Streak rules | client call 2026-12-04 | Two 6-day streaks (knowledge, quiz), a missed day restarts, nothing else lost; see `home-ui.md` |
| Are avatars emoji or illustrations? | section 7: "background and character" | Emoji character on a gradient background |
| Minimum category size for "My strengths" | section 5: "if few players" | Hidden state with an explanatory hint |
| Is the profile a main-nav tab? | not in the docs | Yes, 2nd tab |
| The "Navigator" role name and role ranks | section 5-6 (professions) | Mock role "Navigator" with its own rank |
