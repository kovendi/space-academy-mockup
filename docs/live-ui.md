# Live events (home card + live quiz on the mission map)

Source: user request (2026-12-04). Not in `adult-user-features.md`.

## Idea

An admin sets up a **live event**: a broadcast where a host ("adó") talks about a topic, with content attached (articles and/or quizzes). The quiz is about what was said, so whoever watched can answer, whoever did not cannot guess it. The live highlight belongs on the home screen.

## Patterns borrowed from big platforms

- Twitch / YouTube Live / Instagram: red pulsing **LIVE** pill, a countdown with a reminder before the start, the host's name and avatar.
- HQ Trivia / Kahoot: the quiz is tied to the clock and a one-shot window; late joiners miss it.
- Duolingo events: timed challenge with a visible time left, and a result/missed state afterwards.
- Always a text label next to the red signal (never color alone); reduced motion stops the pulse.

## Design decisions

- **Phases** (`modules/live/live.js`): upcoming -> live -> quiz (broadcast over, quiz window still open) -> ended. Times: `startsAt`, `endsAt`, `quizClosesAt` (= end + grace).
- **Home**: the live card is pinned above the hero while the event is upcoming, live or in the quiz window; gone once over. One card with: pill, shared-content chips (quiz, article or both), title, host, status (countdown / broadcast progress bar / quiz time left), no buttons on the card: tapping it opens the details sheet (host, schedule, content list, the rule: no action buttons, the content rows open the quiz / article). Re-renders itself when the phase flips (1 s tick via `mockNetwork.countdown`).
- **Mission map**: the live quiz is a level independent of the professions: it hangs off the entry exam of whichever profession is open (`missionLogic.withLive`), in its own lane, ignores the parent lock, has no level number (mic icon) and does not count towards profession progress. It opens with the broadcast.
  - states: `locked` (dashed red ring, "Starts at 18:30"), `live` (red pulse, LIVE pill, minutes left, bubble), `done` (played while open), `expired` (**grey scale**; played = "Completed" + result, not played = "Missed"). The map opens scrolled to an open live quiz first.
  - single try (boss rules do not apply to its look), opened from the normal level sheet with a live banner and CTA states (starts at broadcast / closed).
- Demo scenarios: `?live=upcoming|live|quiz|ended|off` (default `live`). Kept for the session with an anchor time, so the countdown keeps running across pages; index.html has the chips. `&min=<n>` sets the exact broadcast minute (n minutes since the start, negative = before it), e.g. `?live=live&min=20`; index.html has an input for it. `storage.getLive()` / `getMissions()` live in `modules/storage/storage-live.js`, content in `seed-live.js`.
- Admin side is not part of this mockup. Fields the admin sets: title, topic, summary, host (name, role), start, duration, quiz grace minutes, content list (articles, quizzes; a quiz needs questions, points, time limit).

## Open questions for the client

| Source | Question | Working hypothesis |
|---|---|---|
| user | Does the broadcast play inside the app or on an external stream (link)? | Mock: "Join" records attendance only |
| user | How long does the quiz stay open after the broadcast ends? | 30 min grace (`quizGraceMin`) |
| user | Several live quizzes per event / several events at once? | Data model allows a list; mock shows one event with one quiz and one article |
| not in the docs | Bonus points for live quizzes? | None in the mock (quiz points only, 100) |
| not in the docs | Is attendance verified (joined before answering)? | No, only recorded |
| not in the docs | Notifications (10 min before, at start)? | Not designed in the mock (no reminder button) |
| not in the docs | Does a missed live quiz affect badges / streak? | No |
| not in the docs | Should the live quiz show on all professions' maps? | Yes, on every one |
