# SalesOS — Osiris CRM skeleton (SalesOS structure)

**SalesOS** is the Osiris CRM **skeleton** theme: the full SalesOS
information architecture (global header, App Launcher, left division rail, object tab nav,
list views, record pages with Path, adjustable dashboard, global search) — branded Osiris.

It is the **sibling to the Fluent theme** (`otto-app/public/fluent/*`). The point of running
both is comparison: SalesOS carries the *complete* SalesOS skeleton + every interaction, so anything
Fluent is missing shows up as a side-by-side mismatch we can then fix in both.

Plain HTML/CSS/JS — **no build step, no dependencies**.

## Run it
```
node serve.mjs        # → http://localhost:5174  (root = index.html App Launcher)
# or: npx serve .  /  python -m http.server 5174
```
You can also double-click `index.html` (file:// works; relative paths resolve).

## Structure
- `index.html` — the **App Launcher landing**: every screen, grouped Sales / Service /
  Marketing / Commerce, with glyph tiles.
- `slds.css` — the whole design system. Palette captured from a live SalesOS org (brand `#066afe`,
  text `#03234d`, page `#f3f3f3`, system font). One knob = the `--sf-*` tokens at the top.
  Tokens + components: trial bar, top nav, left rail, list-view table, 3-col record, Path,
  dashboard, buttons, cards, object-icon tiles, menus, activity composer.
- `sf.js` — the shared **chrome** injected on every screen: trial bar · global header
  (App Launcher + Osiris logo + global search w/ live preview + utilities) · app tab nav ·
  left division rail · all the **dropdowns** (tab carets, list-view switcher, row menus,
  column sort, record more-actions, search scope). The app/tab model + sample data live here
  (`APPS`, `TABMENU`, search `REC`).
- `screens/*.html` — each screen is minimal: `<body data-app="sales" data-tab="Home">` + a
  `#sf-main` content div; `sf.js` builds the rest. Record pages for Opportunity / Lead / Case
  include the **Path** pipeline bar; the Opportunity record has the activity composer.
- `osiris-symbol.svg`, `osiris-wordmark.svg` — Osiris brand marks (the orange iris/eye).

## What's covered (full parity)
4 apps (Sales · Service · Marketing · Commerce) + Home; 27 screens — every object's list view
and record page; collapsible Home welcome panel + report-card grid; global search with live
preview; drag/resize/add-widget adjustable dashboard; calendar month grid; and every SalesOS
caret/dropdown is wired.

## Provenance
Imported from the Claude Design project `0e7f12e5-…` (`osiris-salesforce/`). `store.html`,
`slds.css`, `sf.js`, `serve.mjs` predate that export and are unchanged by it. Pre-import backup:
`../_backups/osiris-salesforce-2026-06-21/`.
