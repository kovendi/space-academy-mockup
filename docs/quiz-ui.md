# Quiz screen (`pages/quiz/quiz.html?id=<quizId>`)

Opened from the level sheet's start button on the mission map.

## Flow

1. Launch countdown (3-2-1-launch), then one question at a time.
2. Playing view: segmented progress (tinted right/wrong), timer pill (only quizzes with a time limit; runs only while a question is unanswered), streak pill (from 2 in a row), live score pill.
3. Tap an answer: instant reveal (right = green + check, wrong = shake + cross, the right one is shown), a floating "+N", and a feedback panel with the "Why?" explanation (docs section 4). A wrong answer is warning-colored, not red, on purpose (encouraging). A streak of 3+ plays a reward burst.
4. Result, choreographed with `animationend` (no timers): medal pops, stars light one by one (burst each), points roll up and land with a big burst, season total, badge progress (a new badge star bursts), next-step hints, answer review, sticky actions.
5. A miss gets an encouraging screen: how close the next star is, tries left, what to look over (missed questions with the right answer and explanation), retry / related article / map.

## Rules (mock)

- Points: the quiz's points are shared proportionally across the right answers (all right = exactly the quiz's points, no flawless bonus; a flawless run is rewarded with the third star). Only an improvement over the best banked result pays out, so replays cannot farm points.
- Stars: same thresholds as the map (50% / 80% / 100%).
- A finished attempt is saved (`storage.saveQuizResult`): tries, best result, points and badge progress (Quiz champion on first finish, Flawless on a perfect run) show up on the map and the profile.
- Exiting asks for confirmation; progress is lost but the attempt is not consumed. Time up finishes the quiz and scores the answered questions.
- Questions: `seed-quiz.js` (own sets for 3 quizzes, the rest fill from a shared pool), English in `seed-en-quiz.js`.
- Reset the demo: `window.storage.resetQuizProgress()` in the console.

## Open questions for the client

| Source | Question | Working hypothesis |
|---|---|---|
| not in the docs | Does leaving a single-try quiz consume the attempt? | No (mock); real product probably yes |
| not in the docs | Do failed attempts earn points? | Points per right answer, nothing for 0 correct |
| not in the docs | Can questions be multi-select / image based? | Single choice, 4 options |

## Back on the map (arrival animation)

The quiz leaves a one-shot note (`storage.setQuizArrival`, sessionStorage); the mission page reads it (`takeQuizArrival`) and `pages/mission/mission-arrival.js` plays it: the camera lands on the level, the rest of the map dims, the node swells with a golden shockwave, the check stamp lands, new stars hit one by one (burst each), the points fly out, then the avatar rides the road to the next level. A miss gets a wobble and an encouraging toast. The map opens on the profession of the level just played. Only a first finish moves the avatar on.
