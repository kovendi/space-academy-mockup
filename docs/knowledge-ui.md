# Knowledge base screen (`pages/knowledge/knowledge.html`)

## Requirements used (from `adult-user-features.md`, section 3)

- Articles filter by topic and track (profession); reading gives points via "Elolvastam"; an article may have a quiz.

## Design decisions

- Problem with the old page: two chip rows (tracks, topics), a "next to read" list and the full list all repeated the same articles. Now each article appears in one place per purpose.
- Order: hero (read count, progress bar, points) -> "Continue" (half-read, progress + CTA) -> "New" (highlighted tiles, ÚJ pill, +points) -> topic "planets" (emoji, x / y done, star when complete) -> "All articles" (search, status segmented: All / New / Reading / Done, topic chip).
- Topic tap sets the list filter and scrolls to the list; tap again (or the chip) clears it. Rails never hide, so nothing shifts under the thumb.
- Track (profession) is a colored tag on each article instead of a second filter row; the search also matches it.
- List sort: reading, new, unread, finished. Read rows are dimmed and show a check + "Read" (not color alone).
- Mobile: rails scroll horizontally, list is one grouped surface. Container queries (720 / 1100px): rails become grids, topics 4 across, list 2 / 3 columns, hero text capped at 55% width.
- Background: looping Blender video `assets/library-loop.mp4` (starship library, astronauts reading books / tablets, `.claude/blender-ref-match/library_build.py`, 144 frames) behind the whole page; hero and cards are translucent glass over a theme scrim.
- `?mock=empty`: nothing read; hero invites to start, no "Continue" section.
- Article page: see `docs/article-ui.md`. Every article tap opens `pages/article/article.html?id=<id>`.

## Open questions for the client

| Source | Question | Working hypothesis |
|---|---|---|
| section 3 | Are topics and tracks both real filters? | Topic = picker, track = tag + searchable |
| not in the docs | Points per article (20 / 30)? | Mock: longer articles give more |
| not in the docs | Does completing a topic give a reward? | Mock: a star on the topic tile |
