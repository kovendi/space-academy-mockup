# Leaderboard screen (`pages/leaderboard/leaderboard.html`)

## Requirements used (`adult-user-features.md` section 6, crews section)

- Boards: season, all-time, per role (profession), and crews (by the members' points). Rank is by points, not level.
- Tapping a name opens the public card (points, ranks, strengths, crew).

## Design decisions

- Not a main-nav tab. Entry points: profile rank tiles (deep link `?scope=&period=&role=`), home rival card, hamburger menu, index tile. Back arrow returns to where the user came from.
- Controls: players / crews, season / all time, role chips (players only).
- "Your standing" card (place, points, gap to the next place with a progress bar), podium for the top 3 (2-1-3 with rising steps, crown on the winner), glass rows for the rest with week-over-week movement arrows.
- Data: `storage.getLeaderboard()` (`storage-leaderboard.js`) reuses `SEED_CREW` (5 crews, 12 players) plus 7 crewless players from `seed-leaderboard.js`. The player's own crew is included.
- Background video comes later (separate session).

## Open questions for the client

| Question | Source | Working hypothesis |
|---|---|---|
| Minimum crew size to appear on the crew board | section "crews" | Mock: every crew appears |
| Category (Diák, Felnőtt, ...) leaderboards | profile ranks | Not in the mock; profile category tiles open the main board |
| Role board score | section 5 | Mock: profession score 0-100 |
| Profile rank numbers vs. this board | mock data | The profile seed shows global places, the board is a 20-player league, so numbers differ |
