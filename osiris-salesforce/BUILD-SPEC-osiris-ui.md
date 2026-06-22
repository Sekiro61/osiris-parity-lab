# Osiris UI — Build Spec / Handoff to Claude Code

**Purpose:** implement the finished UI into the live product. This file is the single
source of truth a build session should follow. It lists the information architecture,
**every screen**, **every interaction ("click")**, and **what real data each screen must
use**. Hand this file + the two design kits to the build session.

---

## 0. The three inputs (give all three to the build session)
1. **`osiris-salesforce/`** — the **structure + behaviour reference** (SalesOS
   clone). Plain static HTML/CSS/JS, no build. **Every interaction is real, working code** —
   when in doubt about what a control does, READ `osiris-salesforce/sf.js` (it implements the
   nav, left rail, global search, all dropdowns, sort, Path, dashboard drag/resize). The
   per-app/tab model + sample data are in `sf.js` (`APPS`, `TABMENU`, `REC`).
3. **`osiris-fluent/`** — the **target skin** (Fluent/D365 tokens + components). The final look.
3. **The finished design** (whatever you produced over the clone). If it's static comps, this
   spec is how the agent recovers the interactions the comps can't show.

**Rule of thumb:** *structure & behaviour from the SalesOS kit, visuals from the fluent kit,
data from the live APIs.* The clone's fake data must NOT ship — every list/record binds to a
real endpoint.

---

## 1. Build target & approach
- **Target:** the live app's Fluent UI overlay (`otto-app/public/fluent/` — `app.html`,
  `app.js`, the CSS files). This is already the default UI in production; **extend it, don't
  rebuild it.** Verify the current structure before coding (`app.js` routes via `OF.route()` /
  a `ROUTES` map).
- **Approach = skin on skeleton:** the backend (Neon schemas, `/api/*`) is the source of truth
  for *what exists*; the SalesOS kit is the source of truth for *structure/behaviour*; the
  fluent kit is the source of truth for *how it looks*. Don't bend the backend to the mockup.
- **Do NOT touch** the Glass UI (`public/index.html`) or its CSS. Fluent only.

## 2. Guardrails (non-negotiable)
- Work on a **fresh branch off `origin/main`** in an isolated worktree. `main` moves fast and
  squash-merges — re-sync before pushing.
- **Deliver as a PR; never auto-merge** a prod-deploying branch. Controller/owner merges.
- **New `/api/*` route → add it to the permission gate** (`PERM_GATE` / `DEPT_GATE`, or
  `PERM_WHITELIST`) or it 403s (default-deny). Verify each touched route returns 200 for an
  entitled user.
- `public/fluent/*` static assets are cached ~5 min — **version the script URL (`app.js?v=N`)**
  after every change so deploys/refreshes pick it up.
- **A single inline-script syntax error takes the whole app down** (white screen on login).
  Parse-check inline scripts before merge.
- `public/fluent/app.js` is **edited by other sessions** — coordinate / re-read before editing;
  keep changes scoped.

---

## 3. Information architecture (1:1 with the kit)
**Left division rail** (dark, Osiris logo at top) switches the app:
`Home · Sales · Service · Marketing · Commerce` (+ keep the business's real extras:
Finance, Supply Chain, Analytics — these exist in the backend even though the SalesOS trial lacks them).

**Global header (every screen):** App-Launcher waffle · Osiris logo · centred global search ·
utility icons (Assistant/Help/Setup/Notifications) · account avatar.

**Per-app tab bars (exact):**
| App | Tabs |
|---|---|
| Sales | Home · Leads · Contacts · Opportunities · Price Books · Products · Calendar · Analytics · Invoices |
| Service | Cases · Contacts · Accounts · Quick Text · Analytics · Knowledge |
| Marketing | Marketing (hub) · List Emails |
| Commerce | Store |

---

## 4. Screen inventory + data wiring
> Endpoints below are the *expected* live routes (verify against `server.js`). Each list view
> binds to a list endpoint; each record page to a single-record endpoint. **No static data.**

**Lists** (SalesOS list-view: object icon + view-name dropdown + actions row + sortable table):
| Screen | Columns (from kit) | Live data |
|---|---|---|
| Leads | Name · Title · Company · Phone · Email · Lead Status · Owner | `/api/deals?type=lead` (or leads source) |
| Contacts | Name · Account · Phone · Email · Owner | `/api/contacts?kind=contact` |
| Accounts | Account Name · Phone · Owner | `/api/companies` |
| Opportunities | Opportunity Name · Account · Stage · Close Date · Owner | `/api/deals` (returns pipeline + stages + score/health) |
| Products | Name · Code · Family · List Price · Active | `/api/procurement/products` (or `/api/products`) |
| Invoices | Invoice # · Account · Status · Amount · Due Date | `/api/finance/invoices` |
| Cases | Case # · Contact · Subject · Status · Priority · Opened · Owner | `/api/cases` |
| Price Books / Quick Text / Knowledge / List Emails | (see kit) | catalog / `/api/quicktext` / `/api/kb` / `/api/marketing` (verify; some may need new endpoints + gating) |

**Record pages** (3-col: details · activity · rail), bind to single-record GET:
- **Opportunity** — left About/Status/History; **Path** (Qualify→…→Closed) wired to the real
  configured opp stages; "Mark Stage as Complete" → advance endpoint; activity composer; rail
  (related lists + AI summary). Data: `/api/deal?id=`.
- **Lead** — lead-status Path; Convert action. Data: lead record + `/api/contacts/convert`.
- **Case** — case-status Path; Close Case. Data: `/api/case?id=`.
- **Account / Contact** — About / Get in Touch / History; activity; related lists (Opps/Cases/
  Files) + AI summary. Data: `/api/company?id=` / `/api/contact?id=`.
- Product / Invoice / Price Book / Quick Text / Knowledge / List Email — detail + related.

**Home** — welcome + report cards (My Leads, My Opportunities, My Contacts, Recent Records,
Cases by Priority) → each card hits its list endpoint; layout persists per-user
(`me.ui_prefs.home_layout` via `/api/me/prefs`).

**Dashboard** — equal, **adjustable** boards (charts/metrics). Column stepper, Edit mode
(drag-reorder + drag-resize), +Widget; persist layout to `me.ui_prefs`.

**Marketing hub** (activation cards) · **Store** (create-store empty state) — mostly static UI
unless the modules are activated.

---

## 5. Interaction catalog — **every click** (the part comps can't show)
Read `osiris-salesforce/sf.js` for the exact implementation; this is the checklist.

**Chrome**
- Left rail division → switch app (navigate to that app's landing, rail + tabs update).
- Waffle → App-Launcher overlay (grid of apps).
- Tab **label** → navigate to that object's list. Tab **caret** → dropdown:
  `+ New {Object}` · **Recent records** · **Recent lists** · `Open "…" in New Tab`.
- Global search **focus** → instant panel: Suggestions · Recent records (entity tiles) · Lists,
  with a **live hover preview** on the right (key fields + Related List Quick Links + quick
  actions; hovering an **Account** shows **New Contact** + **New Opportunity**). **Typing** →
  filters + "Search '…' in All". **Scope picker** ("Search: All ▾") → All/Accounts/Contacts/…
- Utility icons → menus (notifications, setup, help, avatar → user menu).

**List views**
- View-name dropdown ("Recently Viewed ▾") → switch list views + New List View.
- Gear (⚙) → List View Controls (New/Clone/Rename/Sharing/Edit Filters/Select Fields/Delete).
- **Column header caret → Sort Ascending / Sort Descending (must actually re-sort) + Clip/Wrap.**
- Row checkbox → select (+ header select-all → "N selected" bulk bar).
- Row **▾** → Edit / Delete / Change Owner.
- Action buttons (New / Import / Add to Campaign / Send Email / Change Owner …) → real actions.
- Search-this-list box → filter rows.

**Record pages**
- Highlights actions (New Event / New Task / Log a Call / Edit / object-specific e.g. Create
  Invoice, Convert, Close Case) + **▾ more-actions** (Clone / Sharing / Change Owner / Delete).
- **Path:** click a stage to view it; **Mark Stage as Complete** advances + re-renders.
- **Inline field edit:** click a field (pencil) → edit → save to the record's update endpoint.
- Activity composer tabs (Email / Event / Call / Task) → create activity.
- Related-list cards → open / create related records. AI summary → generate (gated on API key).

**Dashboard**
- Columns stepper (2–4). Edit → grips + resize handles; **drag to reorder**, **drag to resize**
  (width-span + height). + Widget. Per-board ⋯ menu. Persist layout.

---

## 6. Suggested phasing (each = its own PR off fresh main)
1. **Shell**: left division rail + header (logo/search/utilities) + per-app tab bars + the
   dropdown engine (tab carets, list-view switcher, row/column/scope/record menus). Wire to
   existing nav/route.
2. **CRM core**: Leads/Contacts/Accounts/Opportunities lists + records (Opportunity Path first)
   on real `/api/deals|contacts|companies`.
3. **Service**: Cases list + record (Path), Quick Text, Knowledge.
4. **Finance/Commerce**: Invoices/Products/Price Books/Store on real finance/procurement APIs.
5. **Marketing**: hub + List Emails.
6. **Home + Dashboard** customizer wired to `me.ui_prefs`.

## 7. Verification (per phase)
- Real data renders (not the kit's samples); empty/loading/error states per card.
- Every interaction in §5 works on the touched screens; 0 console errors.
- Permissions: gated endpoints 200 for entitled users, 402/403 otherwise.
- Visual parity: the screen matches the fluent kit; screenshot diff vs the kit.
- Glass UI untouched; login works; `app.js?v=` bumped.

---

*Generated from the osiris-salesforce + osiris-fluent kits. The SalesOS kit's `sf.js` is the
authoritative, runnable reference for any interaction this doc summarizes.*
