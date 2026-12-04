---
paths:
  - "pages/**"
  - "modules/iphone-frame/**"
  - "modules/bottom-nav/**"
  - "modules/top-appbar/**"
  - "modules/drag-scroll/**"
  - "global.css"
  - "index.html"
---

# Layout: scrollers, bottom nav, app bar, iPhone frame

### Form fields

Every form input needs a `<label>`, not just a `placeholder` — placeholders disappear on focus/input and are not a substitute for a label.

### Style guide

`pages/style-guide/style-guide.html` must stay up to date with the current set of modules. Whenever a module is added, update the style guide to showcase it; whenever a module is removed, remove its section from the style guide. Treat this as part of the module change itself, not a follow-up task.

### File length

Keep files short. If a file is approaching 500 lines, flag it to the user and suggest splitting it (e.g. extracting a sub-component into its own module) instead of letting it keep growing. Exception: `pages/update-history/update-history.html` has no line limit.

### Horizontal scrollers on desktop

A mouse can't swipe, so a horizontally scrolling row (chips, shelf, strip, carousel) would hide its off-screen items on desktop. `modules/drag-scroll` solves it globally: it is linked (css + js, right after `global.css`) on every page and makes **any element with `overflow-x: auto|scroll` that overflows** draggable with the mouse. A new horizontal list needs no extra code, just its normal `overflow-x: auto` CSS. Every new page must link the module.

### No horizontal scroll

Pages must never produce horizontal scroll. Watch for decorative elements (e.g. background blobs) positioned with negative `left`/`right`/`top` offsets that extend past the viewport edge — the scrollable content container (`#screen-content`) should set `overflow-x: clip` (not `hidden`) as a safeguard. Setting only `overflow-x: hidden` forces the browser to also treat `overflow-y` as `auto`, turning `#screen-content` into its own scroll container — this breaks `position: sticky` on any `bottom-nav` inside it. `overflow-x: clip` avoids that.

### Bottom nav pinning

On pages using `bottom-nav` (which is `position: sticky; bottom: 0;`), the content element directly above it inside `#screen-content`'s flex column must have `flex: 1` (all sibling states — loaded, empty, error, etc.) so it fills the remaining viewport height. Without this, short content leaves `bottom-nav` floating right below it instead of pinned to the bottom of the screen.

Main pages render the shared main menu with `bottomNavModule.renderMainNav(activeId)` (items defined once in `MAIN_ITEMS` inside the module — replace the placeholder destinations with the product's real ones), so it is identical everywhere. The main menu has four items (Központ, Küldetés, Legénység, Tudástár). Pages that are not tabs (profile, notifications, settings, menu) call `renderMainNav("")` for no active tab. `renderBottomNav({ items, activeId })` is the generic builder underneath; don't pass a custom items list on app pages.

### Top app bar

Every app page uses `top-appbar` (`modules/top-appbar/top-appbar.js`). The hamburger menu button (built into `top-appbar`, opens the menu side drawer, `modules/app-drawers`) must appear on every page except the login page and the menu page itself — pass `hideMenuButton: true` to omit it there. The notifications bell (with unread dot) is built in too, left of the menu button; pass `hideBell: true` to omit it (notifications page, pre-login pages).

Every app page passes `chip: true`: the profile chip (avatar + nickname + level title, links to the profile page; compact avatar-only when `onBack` is set). The page title (`title` option, never a heading in the page body) is rendered as a **large title** (`h1.top-appbar-large-title`) at the top of the page content; scrolling fades the small title into the bar's center slot (`is-titled`, profile chip collapses to avatar only). Pass `largeTitle: false` for the old always-visible small title. Bar, profile chip, bell and hamburger are separate glass chips. The bar is transparent only while the large title is at rest; once content scrolls under it (`is-scrolled`) its background is opaque (`--color-background`). A **circled back arrow** (`onBack` option) sits at the far left, before the chip, on pages with a fixed parent (settings, menu). It is a round button with a visible background and ring, so it is obvious it can be tapped. Main-nav destinations have no back arrow. Back goes to where the user came from (`window.pageTransition.back()`) unless the page has one fixed parent. Pages with a search field in the bar keep the back arrow and put the field in the center slot instead of a title.

### iPhone frame

Every page must wrap its content in the `iphone-frame` module so the mockup looks right in a desktop browser without forcing anyone into mobile view. On a real mobile device the frame is skipped and the content renders natively full-width.

```html
<body>
  <div id="screen-content">
    <!-- actual page content -->
  </div>

  <script src="../../modules/iphone-frame/iphone-frame.js"></script>
  <script>
    if (!window.iphoneFrame.isRealMobileDevice()) {
      document.body.appendChild(window.iphoneFrame.renderIphoneFrame(document.getElementById("screen-content")));
      document.body.classList.add("has-iphone-frame");
    }
  </script>
</body>
```

Also link `modules/iphone-frame/iphone-frame.css` in `<head>`. With the frame, a device switcher is rendered top right of the browser window: mobile (390×844), tablet (820×1180), desktop (1440×900), custom (width × height), plus portrait/landscape. Presets live in `DEVICES` in `iphone-frame.js`. The choice is stored in localStorage and applies to every page; frames larger than the window are scaled down with `transform`, so the page still lays out at the device's real CSS width. Only the mobile frame has the notch and the 46px top inset. The camera button downloads a PNG of the current screen in its frame (captures the tab with `getDisplayMedia`; the PNG is always the frame's CSS size at 2×).

Exception: `index.html`, `pages/style-guide/style-guide.html` and `pages/update-history/update-history.html` are meta/overview pages, not app screens — they render full-width and must NOT be wrapped in `iphone-frame`.
