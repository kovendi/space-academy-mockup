# App chrome (top bar + bottom nav)

## Goal
Every app page gets an iOS-style top bar: transparent at rest, every element in a glass chip (profile chip, bell, hamburger are three separate chips), and the page title is a big title at the top of the page content. Scrolling down fades the small title into the bar (center) and gives the bar an opaque background. The bottom nav has four main destinations; the last three are empty "coming soon" pages for now.

## Decisions
- Chip + bottom nav on every app page: home, knowledge, mission, crew, profile, settings. Not on login, index, style-guide, update-history.
- `renderTopAppbar` returns a DocumentFragment: sticky `<header class="top-appbar">` + `<h1 class="top-appbar-large-title">` (only when `title && largeTitle`, default true; `largeTitle: false` = always-visible small title).
- Bar state classes (one capture-phase scroll listener): `is-scrolled` (large title top < bar bottom − 1px → opaque `--color-background` + hairline), `is-titled` (large title bottom ≤ bar bottom + 8px → small title visible, profile chip collapses to avatar only).
- `tone: "brand"` is removed; home + profile heroes are rounded gradient panels inside the page gutter.
- Small title is always in the center slot. Back arrow (settings) stays left; the chip is then compact (avatar only).
- Home page title stays `home.title`; only the nav label is "Központ".
- Menu and notifications are not pages: the hamburger and the bell open a side drawer over the current screen (`modules/side-drawer`, content in `modules/app-drawers`), 420px wide on tablet and up, full width on a phone. The menu's Notifications row swaps to the notifications drawer.
- Pages that are not tabs call `renderMainNav("")` (no active tab).

## Bottom nav
| id | icon | label hu / en | page |
|---|---|---|---|
| home | home | Központ / Hub | pages/home/home.html |
| knowledge | book | Tudástár / Knowledge base | pages/knowledge/knowledge.html |
| mission | bolt | Küldetés / Mission | pages/mission/mission.html |
| crew | users | Legénység / Crew | pages/crew/crew.html |

## Chip contract
`window.profileChipModule.renderProfileChip({ compact })` returns a link to the profile page (or `null` without a user). Data: `storage.getProfile().player` → `nickname`, `seasonPoints`, `avatar { background, character }`. `top-appbar` option `chip: true` places it left and moves the title to the center.

## Open questions
1. What should the chip show under the nickname? Hypothesis: the season points ("{n} pont").
2. Should the profile page keep its own hero avatar? Hypothesis: yes.
4. Should the bell and hamburger share one chip? Hypothesis: separate chips.
3. What will Tudástár / Küldetés / Legénység contain? Hypothesis: see `docs/adult-user-features.md` (knowledge base, quizzes/missions, crews).
