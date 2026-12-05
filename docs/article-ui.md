# Article screen (`pages/article/article.html?id=k2`)

## Requirements used (from `adult-user-features.md`, section 3)

- Reading an article gives points via "Elolvastam" (once per article).

## Design decisions

- Backdrop: the knowledge base library video (`library-loop.mp4`) under a heavy theme scrim (78%), and the text sits on one glass sheet (82%), so reading stays comfortable; the video is only atmosphere. Hidden under reduced motion.
- Header: topic, track tag, title, reading time. Body: headings, paragraphs, `**bold**`. Mock texts in `modules/storage/seed-article.js` (own text for k2, a generic fallback for the rest).
- Claim: full-width "Elolvastam (+N pont)" button under the text. Tap = reward burst + toast + the button becomes a "points earned" panel (seal bounce, glow ring, count-up) and the header gets a "Read, +N" badge.
- Already read (also after reload): the panel shows without the celebration. "Read it again" scrolls back to the top; no extra points. State is stored in db `articlesRead` (`modules/storage/storage-article.js`), merged into the knowledge list, hero and profile points.
- Unknown id: state-view with a back action. `?mock=slow|error` work (skeleton / retry).

## Open questions for the client

| Source | Question | Working hypothesis |
|---|---|---|
| not in the docs | Must the user scroll to the end before "Elolvastam" works? | Mock: always tappable |
| not in the docs | Is there a reading progress for half-read articles? | Not tracked on this screen yet |

## Continue section

- Time on the article page is counted (visible tab only, saved every 5 s, db `articleTime`). From 60 s an unread article counts as "reading": it shows in the knowledge base "Continue" section with progress = time / reading time (max 95%). Mock rule, constants `MIN_SECONDS` / `MAX_PROGRESS` in `storage-article.js`. Claiming the points stops the counting.

## Entry points

- Knowledge base (continue, new, list), home (continue/suggested card, new-articles rail, daily-mission "article" task), mission level sheet (related articles) and the quiz result ("Articles" button, first unread one) all open `article.html?id=<id>&from=<home|mission|knowledge>`. The back arrow returns to `from` (default: knowledge base).
- Home articles (`SEED_HOME.articles`) carry `articleId` pointing at the real knowledge article; the home quiz tiles and the "quiz" task open the mission map.
