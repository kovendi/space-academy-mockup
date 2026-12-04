---
paths:
  - "global.css"
  - "**/*.css"
  - "modules/theme/**"
  - "modules/tag-color/**"
---

# Color palette and tokens

## Color Palette

Both themes are first-class: every screen must be checked in dark and light, the device setting is the default. Every token is defined for both in `global.css`. Dark is the base; light applies via `prefers-color-scheme` unless the user chose a theme by hand: `modules/theme/theme.js` (`window.theme`, `initTheme()` in `<head>` of every page, `setTheme('system'|'dark'|'light')`) sets `data-theme` on `<html>`. The light values exist twice in `global.css` (media query + `[data-theme="light"]`) — change both. If a token value changes, update the table below in the same edit.

The default palette below is the starting brand (navy + gold); the product's own brand colors replace the brand rows (`--color-brand-surface`, `--color-brand-deep`, `--color-primary`, `--color-accent`, `--color-highlight`, glows, `--chart-*`) in both themes. All pairs must keep WCAG AA (4.5:1) for text on `--color-card-background` and `--color-background`.

| Token | Dark | Light | Use |
|---|---|---|---|
| `--color-background` | `#090814` | `#EFEFF5` | app screen background |
| `--color-card-background` | `#1A193D` | `#FFFFFF` | cards, inputs, sheets (subtle border/shadow, no pure black shadow in dark) |
| `--color-text-main` | `#F4F4F7` | `#121129` | titles, button labels, key info (never pure white/black) |
| `--color-text-secondary` | `#A7A6B9` | `#4F4D74` | dates, stats, descriptions, inactive nav, disclaimers |
| `--color-primary` | `#6697CC` | `#232157` | active nav, links, selected states, progress fill, key figures |
| `--color-accent` | `#BA8C5D` | `#BA8C5D` | primary CTAs (button background), brand accent |
| `--color-on-accent` | `#121129` | `#121129` | text/icons on `--color-accent` |
| `--color-highlight` | `#D6BA96` | `#8B6946` | badges, small icon accents, accent text — sparingly |
| `--color-positive` | `#61AA89` | `#2C7051` | gains, success |
| `--color-negative` | `#ED6B6A` | `#B25050` | losses, errors, warnings |
| `--color-brand-surface` | `#232157` | `#232157` | brand as a *surface* (carousel slides, header bands), same in both themes |
| `--color-on-brand` | `#F4F4F7` | `#F4F4F7` | text/icons on `--color-brand-surface` |
| `--color-on-primary` | `#121129` | `#F4F4F7` | text/icons on `--color-primary` |
| `--color-on-negative` | `#121129` | `#F4F4F7` | text on `--color-negative` (destructive dialog button) |
| `--color-separator` | `rgba(167,166,185,.18)` | `rgba(79,77,116,.16)` | hairlines, dividers, outline buttons |
| `--color-card-border` | `rgba(244,244,247,.06)` | `rgba(18,17,41,.06)` | subtle edge on cards, inputs, bars |
| `--color-hover` / `--color-pressed` | `rgba(244,244,247,.05/.09)` | `rgba(18,17,41,.04/.08)` | row/icon-button hover and press tint |
| `--color-skeleton` / `-shine` | `rgba(167,166,185,.14)` / `rgba(244,244,247,.08)` | `rgba(79,77,116,.10)` / `rgba(255,255,255,.6)` | loading placeholders |
| `--color-backdrop` | `rgba(4,3,12,.55)` | `rgba(18,17,41,.30)` | dialog/sheet backdrop (with `--backdrop-blur`) |
| `--color-toast-background` | `rgba(38,37,82,.92)` | `rgba(18,17,41,.90)` | toast pill (text: `--color-on-brand`) |
| `--color-knob` | `#FFFFFF` | `#FFFFFF` | toggle knob (iOS style) |
| `--color-glass` / `--color-glass-border` | `rgba(26,25,61,.72)` / `rgba(244,244,247,.08)` | `rgba(255,255,255,.78)` / `rgba(35,33,87,.08)` | frosted floating surfaces (bottom nav), with `--backdrop-blur` |
| `--color-brand-deep` | `#15143B` | `#15143B` | lower end of the brand hero gradient |
| `--color-glow-gold` / `--color-glow-blue` | `rgba(186,140,93,.5)` / `rgba(102,151,204,.42)` | same | blurred decorative glows (login, hero), never behind a logo |
| `--color-medal-gold` / `-silver` / `-bronze` | `#F2BD48` / `#C5CDE6` / `#D98B57` | same | leaderboard podium surfaces (text on them: `--color-on-accent`) |

Rules:

- `--color-positive` / `--color-negative` are for status and direction only; never use them for decoration or brand elements. Never rely on color alone — also show a sign, icon or text.
- A dark brand color is unreadable as text on the dark background, so `--color-primary` switches to a lighter step in dark mode. Use the real brand color as a *surface*, not as text, in dark mode.
- Don't hardcode hex values in pages or modules — use the tokens (`var(--color-…)`). Chart colors (if the optional chart modules are added) use `--chart-*` tokens.
- **Dark islands:** the color tokens are declared on `:root, .theme-dark`. Adding `theme-dark` to an element gives its whole subtree the dark tokens in both themes; use it for anything sitting on the brand surface (hero band, `top-appbar` with `tone: "brand"`).
- Shadows: `--shadow-card` (cards), `--shadow-popover` (sheets, dialogs), `--shadow-floating` (floating bars, hero bands); all tinted, never pure black.
