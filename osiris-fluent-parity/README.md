# osiris-fluent

A **framework-agnostic CSS theme harness** that is a 1:1 copy of the Microsoft
Dynamics 365 Sales UI (the "Fluent" design language) for **desktop and mobile**.

It is the canonical look for Osiris products: light, dense, calm,
**information-first**. Every future build adopts it by linking its CSS and using
its class vocabulary — no framework required.

```
tokens.css       design tokens (:root) — the one source of truth
base.css         reset, type, focus, scrollbars, icon system
components.css   shared atoms + the desktop shell
mobile.css       the mobile shell (header, list rows, cards, card feed, record, tab bar)
icons.svg        line-icon sprite (recreated, MIT-clean)
index.html       styleguide + launcher for every screen
screens/         seven fully-built 1:1 screens (4 desktop, 3 mobile)
```

## Run it

It's static. Serve the folder with any static server, then open `/`:

```bash
node serve.mjs            # → http://localhost:5173
# or: npx serve .   /   python -m http.server
```

The styleguide (`index.html`) links every component and all seven screens.

## Adopt it in a new build

Link the CSS (add `mobile.css` only if the build has a mobile shell):

```html
<link rel="stylesheet" href="tokens.css">
<link rel="stylesheet" href="base.css">
<link rel="stylesheet" href="components.css">
<link rel="stylesheet" href="mobile.css">   <!-- mobile shells only -->
```

Then compose with the class vocabulary below. Icons: copy `icons.svg`'s
`<symbol>`s inline (each page does this so it renders standalone) or reference
the sprite when served.

## Rebrand in one line

The whole system is keyed off a single token. Override it anywhere downstream:

```css
:root { --accent: #d9540b; }   /* Osiris orange instead of Dynamics blue */
```

Ships as Microsoft blue `#0078d4`. The styleguide swatches recolor live.

## Class vocabulary

**Atoms** — `.btn` (`--primary` `--subtle` `--outline` `--icon`) · `.field`
(`__label` `__control`) · `.currency-chip` · `.pill` (`--hot` `--warm` `--cold`)
· `.avatar` (`--sm` `--lg`, palette `.av-1`…`.av-8`) · `.badge` · `.card`
(`__head` `__title` `__body`) · `.tabs`/`.tab` · `.divider` · `.section-label`

**Desktop shell** — `.app` (+`.app--collapsed`) · `.banner` · `.nav`
(`__group` `__group-title` `__item` `--active`) · `.cmdbar` (`__sep` `__spacer`)
· `.workarea` · `.listpane` + `.listitem` (`--active`) · `.grid` + `.gridstats`
· `.record` · `.aisummary` · `.rechead` · `.bpf` (`__lead` `__stage` `--done`
`--active`) + `.bpf-flyout` · `.timeline*` · `.rail`/`.railcard`

**Dashboard / charts** — `.dash` · `.tiles`/`.tile` (`--wide`) · `.pie` ·
`.funnel`/`.funnel__seg` · `.bubble`/`.bubble__pt` · `.legend`

**Mobile shell** — `.m-app` · `.m-statusbar` · `.m-header` · `.m-section` ·
`.m-row` (`__label` `__chev`) · `.m-shead` · `.m-rail` · `.m-card`
(`--recent` `--reminder`) · `.m-tabbar`/`.m-tab` (`--active` `--fab`) · `.m-fab`
(default bar is Home · Leads · Contacts · Opportunities · Menu, no FAB; `--fab`
retained for builds that want a centre create button)

**Mobile feed / record** — `.m-appbar` · `.m-iconbtn` · `.m-back` · `.m-rule` ·
`.m-feed`/`.m-fcard` (`__pencil` `__title` `__meta` `__label` `__big` `__body`) ·
`.m-badge` (`--blue` `--green` `--brown` `--purple` `--teal`) · `.m-useful` ·
`.m-reclist`/`.m-recitem` · `.m-tile` (`--blue` `--green` `--orange` `--teal`
`--purple`) · `.m-quickbar`/`.m-quickact` (`--event` `--task` `--call` `--more`) ·
`.m-recid` · `.m-frows`/`.m-frow` · `.m-path`/`.m-pstage` (`--active` `--done`) ·
`.m-stageline` · `.m-rbtns` · `.m-btn-soft` · `.m-sect` · `.m-gap` · `.m-grabber`

## Design rules (the harness contract)

1. **Information over decoration.** No gradients-as-drama, no heavy shadows.
2. **Light & dense.** White surfaces, hairline `--stroke` dividers, tight type.
3. **One accent.** Color comes from `--accent` only; everything else is neutral.
4. **Segoe UI / system.** Native on Windows → pixel-true; graceful fallback.
5. **Fluent radii.** Buttons & inputs `2px`; cards `8px`; mobile cards `12px`.

## Scope (v1)

Built: full token system, shared components, desktop shell + 3 desktop screens
(record, dashboard, grid), mobile shell + 3 mobile screens (home card-feed,
opportunity/deal-pipeline, more), styleguide. Not built (structured for later):
dark theme, real data binding, a charting library (charts are static CSS/SVG).

Design spec: `docs/superpowers/specs/2026-06-19-osiris-fluent-design.md`.
