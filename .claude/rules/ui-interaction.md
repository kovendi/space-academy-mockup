---
paths:
  - "pages/**"
  - "modules/**"
  - "global.css"
  - "index.html"
  - "index.css"
---

# Apple HIG, premium UI and interaction feedback

### Apple HIG (web translation)

The mockup should feel like a native iOS app. We follow the Apple Human Interface Guidelines (Clarity, Deference, Depth) in their web form. The SwiftUI specifics (NavigationStack, SF Symbols, SensoryFeedback) don't apply: this is plain HTML/CSS/JS.

- **Priority:** the brand and the project requirements win over the HIG whenever they conflict. Colors always come from the tokens, never from iOS system colors.
- **Clarity:** the content is the star, not the chrome. Prefer lists and grouped rows over bordered boxes. Never rely on color alone (icon, sign or text too).
- **Depth:** layers via `--color-background` → `--color-card-background`, bottom sheets for secondary tasks, subtle shadows only.
- **Typography:** system font stack only, iOS type scale through the `--font-size-*` tokens.
- **Touch targets:** at least `var(--tap-min)` (44 px) tall and wide for every tappable element (the visible shape may be smaller if the hit area is padded). Side margin `var(--page-gutter)` (16 px).
- **Icons:** SF Symbols can't be used on the web (license). Icons go through `modules/icon` only, in an SF-like style: outlined, uniform stroke, rounded caps. Use the SF Symbols name as the file name where one fits (`chevron-right`, `gearshape`).
- **Haptics:** not possible in a browser; the visual press/toggle feedback stands in for it. Don't add `navigator.vibrate`.
- **Patterns:** standard iOS ones: bottom tab bar, inset grouped lists (`menu-list`), segmented control (`chips`), swipe actions, pull-friendly lists. No collapsing large title: page titles always sit in the app bar (see Top app bar).

### Premium UI & interaction feedback

The UI must feel premium: a static mockup that behaves like a real, polished app — calm, smooth, responsive. Nothing changes silently; every click or tap gets visible feedback. Never trade correct UX for an easier implementation.

**Design system first**

- New screens and elements match the existing ones. Reuse existing modules and classes (button, input, card, menu-list, chips, tabs, …) before writing anything new.
- Every color, spacing, radius, font size, icon size, shadow, z-index, duration and easing is a CSS custom property on `:root` in `global.css`. Never hardcode a value in a component rule. Use the existing steps: `--space-N` (N = px: 1, 2, 4, 6, 8, 10, 12, 14, 16, 20, 24, 32; `--page-gutter`), `--radius-xs|sm|md|lg|xl|pill|round`, `--font-size-*` (iOS scale: large-title 34, title2 22, title3 20, headline/body 17, callout 16, subheadline 15, footnote 13, caption1 12, caption2 11), `--icon-xs…2xl`, `--shadow-card|popover|floating`, `--z-sticky|overlay|toast|popover`, `--duration-fast|base|slow` (plus effect durations: `--duration-draw`, `--duration-countup`, `--duration-live-pulse`, `--duration-ambient`, `--stagger-step`), `--ease-ios|out|in-out`, `--press-scale|opacity`. Need a value that isn't there? Add a token (both themes if it differs) rather than an ad-hoc number. Fixed component dimensions (e.g. a 51×31 switch) may stay in px.
- If a pattern already appears in two places, propose turning it into a shared module instead of copying it a third time.
- If a new element has no counterpart in the existing mockup, ask before introducing a new visual pattern.

**Interactive states** — every clickable element (button, link, list row, chip, icon button):

- `:hover` only inside `@media (hover: hover)` (no sticky hover on touch).
- `:active` press state: `transform: scale(var(--press-scale))` or `opacity: var(--press-opacity)`, animated with `var(--duration-fast)`. Row/surface feedback uses `--color-hover` / `--color-pressed`.
- `cursor: pointer`, `-webkit-tap-highlight-color: transparent` and the `:focus-visible` ring (`--color-primary`) come from the baseline in `global.css`; components only add their own hover/active look and must not remove the focus ring.
- Icon-only buttons in a top bar use `.top-appbar-icon-button` (44 px hit area).

**Motion**

- Every state change animates: appear/disappear, expand/collapse, list insert/remove, tab/segment switch, sheet/dialog open/close. No element pops in or out instantly. Use `modules/motion`: `fadeIn(el)`, `stagger(containerOrArray)`, `countUp(el, value, format)`, `playOut(el, class, done)`, `replay(el, class)`.
- Durations: `--duration-fast` (150 ms, press feedback), `--duration-base` (250 ms, state changes), `--duration-slow` (300 ms, sheets/larger moves); `--duration-ambient` only for slow decorative drift. Easing: `--ease-ios` (spring-like), `--ease-out` or `--ease-in-out`, never `linear` and never a hardcoded curve.
- Premium touches already in the system, reuse them: glass surfaces (`--color-glass`, bottom nav), sliding segmented thumb (chips), brand hero band (`top-appbar` `tone: "brand"`), skeleton shimmer.
- **Page transitions:** sub-pages slide in from the right and going back slides the screen out to the right (`modules/page-transition`, linked in the `<head>` of every app page, before `theme.js`). Plain `<a href>` links push automatically; script navigation must use `window.pageTransition.go(url)`, `.back()` (instead of `history.back()`) or `.backTo(url)` (fixed parent), never `window.location.href` / `history.back()` for sub-page navigation. Bottom-nav tab switches, logout/login and reloads are not transitions and keep a plain `location.href`.
- `global.css` already shortens all motion under `prefers-reduced-motion`; don't override it.

**Loading, empty and error states**

- Where a real app would wait for data (lists, charts, details), load it through `window.mockNetwork.request(key, produce)`, show `modules/skeleton` blocks sized by page classes to match the final layout (see `pages/home`), then `motion.fadeIn` the content.
- Mock the error state for important screens too: `modules/state-view` with `variant: 'error'` and a Retry action.
- Never leave a blank area: an empty state (`state-view`, default variant) has a short explanation and the primary action that fills it.
- Demo scenarios can also be saved from Settings → Mockup (`modules/mock-settings`, localStorage `mockSettings`: network normal/slow/error/empty; add more scenario settings there); the URL parameter wins over the saved value.
- Demo any state from the URL: `?mock=slow` (skeletons), `?mock=error` (first request fails, Retry recovers), `?mock=empty` (pages call `mockNetwork.isEmptyMock()`). `index.html` lists them in its "States" section (one row per screen, chips for slow/error/empty).

**Submitting & validation**

- Forms use `novalidate` and are validated in JS. Never rely on the browser's native `required` bubbles.
- **Input pattern (login is the reference):** a text/number/password field is always `inputModule.renderInput({ icon, ... })` (icon row, label small above the value) inside `inputModule.renderInputStack([...])` (one rounded container, dividers between fields), even for a single field. Never a bare `renderInput` without `icon`, never a custom-styled input. The form is a flex column with `gap: var(--space-14)`: fields stack, then the form-level error banner, then the submit button. Fields without a fitting icon get the closest SF-like one (add it to `modules/icon` if missing). Selection controls (chips/segmented, toggle) sit above the stack with a `.app-input-label` caption.
- Errors are inline, per field, in `--color-negative` (text + icon, not color alone), translated via `t()`: `inputModule.setFieldError(input, msg)` / `clearFieldError(input)`. Form-level errors (wrong password, network) are a `warning` banner above the submit button.
- A submit button stays disabled until every required field has a value: `buttonModule.requireFilled(submit, [inputEls], isReady?)`. Format errors (bad e-mail, weak password — `modules/validators`) are still shown inline on submit.
- The submit button shows a progress state and is disabled while "sending": `buttonModule.setButtonLoading(button, true)`. On success give clear confirmation (toast, inline checkmark, or navigation back); on error show an inline message and keep the user's input.
- Toggles, checkboxes, favorites and reactions update immediately with a small animation (no waiting).

**Dialogs & toasts**

- Never use `alert()`, `confirm()` or `prompt()`. Use `confirm-dialog` (a confirmation drawer sliding up from the bottom) or `bottom-sheet` — never a centered popup; both sit on the shared `modules/overlay` (blurred backdrop, animated in and out, Esc and backdrop tap close it, focus returns). Destructive actions use `--color-negative`, and the dialog focuses Cancel first. Pages using either link `motion` + `overlay` (js + css) too.
- Short success/info messages: `window.toastModule.showToast({ message, icon })`.
- A tap must never do nothing: an unfinished feature shows a "coming soon" toast instead of an empty handler.
- Forms live on their own screen or inline, not inside popups, unless the user explicitly asks.

**Layout**

- Mobile-first; desktop shows the app in `iphone-frame`. Every page has `<meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />` and respects `env(safe-area-inset-*)`.
- Body text uses `--font-size-body` (17 px); running text never goes below `--font-size-callout` (16 px). The smaller steps (subheadline, footnote, caption) are for secondary info only. Hierarchy through weight and size, not color alone.

**Code**

- No `setTimeout` for UI sequencing — use `transitionend` / `animationend` (`modules/motion`). Its only allowed use is simulating network delay in `modules/mock-network`, never scattered across pages.
- Structure, style and behavior stay separate: HTML in `.html`, styles in `.css`, behavior in `.js`. No inline `style=""` for static values, no inline `onclick` (use `addEventListener`).
- Readable code: clear names, small functions, no clever one-liners. No requirement/ticket codes in comments unless the user asks for traceability.
