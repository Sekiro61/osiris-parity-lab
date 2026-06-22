/* ============================================================
   Premium list cells. Self-contained, lock-safe: self-loaded by
   the engines (sf.js + app.js), enhances existing tables, ZERO
   per-screen edits. Works on SalesOS (.sf-table) and Fluent (.grid).

   Capabilities:
   - Per-CELL hover highlight (no cheap link underline), not full-row.
   - Inline edit: dblclick or the floating pencil. Every data cell
     editable (incl. empty ones).
   - DRAG-RESIZABLE columns: drag a column border; the neighbour
     compensates so the table stays full-width (no h-scroll). Widths
     persist per screen (localStorage).
   - STATUS / STAGE editing via a DROPDOWN of the pipeline values
     available for THIS object (never a blank box). Status cells also
     render as premium tone-coloured chips so the column reads clean.
   ============================================================ */
(function () {
  'use strict';
  if (window.__tcCells) return; window.__tcCells = true;
  var SEL = '.sf-table tbody td, .grid tbody td';
  var MINW = 56;            // min column width when resizing
  var LSW = 'osiris.colw.v1';

  /* ---------------- styles ---------------- */
  var css = [
    /* no cheap underline on list links — ever */
    '.sf-table a,.sf-table a:hover,.grid a,.grid a:hover{text-decoration:none}',
    /* per-section (not full-row) hover */
    '.sf-table tbody tr:hover{background:transparent}.grid tbody tr:hover{background:transparent}',
    '.sf-table th,.sf-table td,.grid th,.grid td{box-sizing:border-box;overflow:hidden;text-overflow:ellipsis}',
    '.sf-table thead th,.grid thead th{position:relative}',
    '.sf-table tbody td,.grid tbody td{transition:background .15s ease, box-shadow .15s ease;cursor:default}',
    '.sf-table tbody td:hover,.grid tbody td:hover{background:var(--sf-selected,var(--accent-selected-bg,#eff6fc));box-shadow:inset 0 0 0 1px rgba(0,120,212,.35);border-radius:7px}',
    '.sf-table tbody td:hover a,.grid tbody td:hover a{color:var(--sf-brand,var(--accent,#0078d4));font-weight:600}',
    '.sf-table .sf-check:hover,.grid .check:hover,.sf-table .sf-rowmenu:hover{background:transparent!important;box-shadow:none!important}',
    /* inline editors */
    '.tc-input,.tc-select{width:100%;box-sizing:border-box;border:1px solid var(--sf-brand,var(--accent,#0078d4));border-radius:6px;padding:4px 7px;font:inherit;color:inherit;outline:none;background:var(--sf-card,#fff);box-shadow:0 0 0 3px rgba(0,120,212,.16)}',
    '.tc-select{cursor:pointer;-webkit-appearance:menulist;appearance:menulist}',
    /* floating edit pencil */
    '.tc-pen{position:fixed;z-index:95;width:24px;height:24px;border-radius:6px;border:1px solid var(--sf-border-strong,var(--stroke-strong,#d2d0ce));background:var(--sf-card,#fff);color:var(--sf-brand,var(--accent,#0078d4));display:none;align-items:center;justify-content:center;cursor:pointer;box-shadow:0 2px 8px rgba(0,0,0,.18);padding:0}',
    '.tc-pen.show{display:flex}.tc-pen svg{width:13px;height:13px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}',
    /* column resize grip (sits on the right edge of each header cell) */
    '.tc-grip{position:absolute;top:0;right:0;width:9px;height:100%;cursor:col-resize;z-index:6;user-select:none;touch-action:none}',
    '.tc-grip::after{content:"";position:absolute;top:18%;right:3px;width:2px;height:64%;border-radius:2px;background:transparent;transition:background .12s ease}',
    '.tc-grip:hover::after,.tc-grip.tc-drag::after{background:var(--sf-brand,var(--accent,#0078d4))}',
    'body.tc-resizing{cursor:col-resize!important;user-select:none!important}',
    /* premium status chips */
    '.tc-chip{display:inline-flex;align-items:center;gap:6px;max-width:100%;padding:2px 10px;border-radius:999px;font-size:12px;font-weight:600;line-height:18px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '.tc-chip::before{content:"";flex:none;width:6px;height:6px;border-radius:50%;background:currentColor}',
    '.tc-chip[data-tone=green]{color:#0b6a0b;background:rgba(11,106,11,.10)}',
    '.tc-chip[data-tone=red]{color:#b3261e;background:rgba(179,38,30,.10)}',
    '.tc-chip[data-tone=amber]{color:#8a5a00;background:rgba(138,90,0,.12)}',
    '.tc-chip[data-tone=blue]{color:var(--sf-brand,var(--accent,#0078d4));background:rgba(0,120,212,.10)}',
    '.tc-chip[data-tone=muted]{color:#6b7280;background:rgba(107,114,128,.13)}',
    '.tc-chip[data-tone=neutral]{color:var(--sf-text,#374151);background:rgba(0,0,0,.05)}'
  ].join('');
  var st = document.createElement('style'); st.textContent = css; (document.head || document.documentElement).appendChild(st);

  /* ---------------- helpers ---------------- */
  function norm(s) { return (s || '').replace(/\s+/g, ' ').trim(); }
  function low(s) { return norm(s).toLowerCase(); }
  function isCtrlCell(el) { var c = el.classList; return c.contains('sf-check') || c.contains('check') || c.contains('sf-rowmenu') || c.contains('cbx'); }

  function editable(td) {
    if (!td) return false;
    if (isCtrlCell(td)) return false;
    if (td.querySelector('.sf-cbx, .cbx, .tc-input, .tc-select')) return false;
    return true;   // every data cell — incl. empty ones (to fill in a value)
  }

  /* ---------------- status / stage vocabularies ---------------- */
  // Keyed by object (derived from the screen filename) -> header -> pipeline options.
  // Two kits diverge (SalesOS vs Fluent demo data), so each has its own set; at edit
  // time the canonical list is MERGED with the values actually present in the column,
  // so the dropdown is always complete and the current value is always selectable.
  var RATING = ['5.0 / 5', '4.9 / 5', '4.8 / 5', '4.7 / 5', '4.6 / 5', '4.5 / 5', '4.3 / 5', '4.2 / 5', '4.0 / 5', '3.9 / 5', '3.5 / 5', '3.0 / 5', '2.5 / 5', '2.0 / 5', '1.5 / 5', '1.0 / 5'];
  var LEAD_SOS = ['New', 'Contacted', 'Working', 'Nurturing', 'Qualified', 'Unqualified', 'Not Qualified'];
  var STAGE_SOS = ['Prospecting', 'Qualification', 'Propose', 'Negotiation', 'Closing', 'Closed Won', 'Closed Lost'];
  var STAGE_FLU = ['Qualify', 'Develop', 'Propose', 'Negotiate', 'Close'];

  var SOS = {
    leads: { 'status': LEAD_SOS, 'lead status': LEAD_SOS },
    opportunities: { 'stage': STAGE_SOS },
    grid: { 'stage': STAGE_SOS },
    cases: { 'status': ['New', 'Working', 'Escalated', 'On Hold', 'Resolved', 'Closed', 'Reopened'], 'priority': ['Critical', 'High', 'Medium', 'Low'] },
    tasks: { 'status': ['Not Started', 'In Progress', 'Completed', 'Waiting on Others', 'Deferred'], 'priority': ['Critical', 'High', 'Normal', 'Low'] },
    invoices: { 'status': ['Draft', 'Open', 'Paid', 'Past Due', 'Overdue', 'Cancelled'] },
    orders: { 'status': ['Draft', 'Activated', 'Invoiced', 'Fulfilled', 'Pending', 'Received', 'Cancelled'] },
    estimates: { 'status': ['Draft', 'Sent', 'Accepted', 'Declined', 'Expired', 'Converted', 'Cancelled'] },
    expenses: { 'status': ['Draft', 'Unpaid', 'Pending', 'Approved', 'Paid', 'Rejected'] },
    purchaseorders: { 'status': ['Draft', 'Ordered', 'Partially Received', 'Received', 'Invoiced', 'Cancelled'] },
    campaigns: { 'status': ['Draft', 'Scheduled', 'Running', 'Paused', 'Completed', 'Archived'] },
    bookings: { 'status': ['Pending', 'Confirmed', 'Booked', 'Done', 'No-Show', 'Cancelled'] },
    projects: { 'status': ['Proposed', 'Planning', 'In Progress', 'On Hold', 'At Risk', 'Complete', 'Cancelled'] },
    contracts: { 'status': ['Draft', 'In Approval', 'Activated', 'Expired', 'Terminated', 'Pending', 'Cancelled'] },
    assets: { 'status': ['Active', 'Installed', 'In Transit', 'Needs Service', 'Damaged', 'Inactive', 'Retired'] },
    suppliers: { 'rating': RATING }
  };
  var FLU = {
    leads: { 'rating': ['Hot', 'Warm', 'Cold'] },
    opportunities: { 'stage': STAGE_FLU },
    grid: { 'stage': STAGE_FLU },
    cases: { 'status': ['Active', 'Resolved', 'Cancelled'], 'priority': ['High', 'Normal', 'Low'] },
    tasks: { 'status': ['Not Started', 'In Progress', 'Completed', 'Deferred', 'Waiting'], 'priority': ['High', 'Normal', 'Low'] },
    invoices: { 'status': ['Draft', 'Billed', 'Paid', 'Overdue', 'Cancelled'] },
    orders: { 'status': ['Active', 'Fulfilled', 'On Hold', 'Cancelled'] },
    estimates: { 'status': ['Draft', 'Sent', 'Accepted', 'Rejected', 'Expired'] },
    payments: { 'status': ['Pending', 'Cleared', 'Failed', 'Refunded', 'Voided'] },
    campaigns: { 'status': ['Draft', 'Running', 'Paused', 'Completed', 'Archived'] },
    bookings: { 'status': ['Booked', 'Done', 'Cancelled', 'No Show'] },
    projects: { 'status': ['Planning', 'In Progress', 'On Hold', 'Complete', 'Cancelled'] },
    contracts: { 'status': ['Draft', 'In Approval', 'Activated', 'Expired', 'Terminated'] },
    expenses: { 'status': ['Unpaid', 'Paid', 'Submitted', 'Approved', 'Rejected'] },
    assets: { 'status': ['Active', 'Needs Service', 'Retired', 'Inactive', 'Archived'] },
    suppliers: { 'rating': RATING }
  };
  var GEN = {
    sos: { 'stage': STAGE_SOS, 'status': ['Open', 'In Progress', 'On Hold', 'Completed', 'Cancelled'], 'priority': ['Critical', 'High', 'Normal', 'Low'], 'rating': RATING },
    flu: { 'stage': STAGE_FLU, 'status': ['Active', 'In Progress', 'On Hold', 'Completed', 'Cancelled'], 'priority': ['High', 'Normal', 'Low'], 'rating': [] }
  };

  // Only true status/stage/priority/rating headers. NOT 'pipeline' / 'state' / 'phase' —
  // those alias to money columns ("Pipeline" = forecast $), geo columns ("State"), etc.
  var STATUS_HDR = { 'stage': 1, 'status': 1, 'lead status': 1, 'case status': 1, 'priority': 1, 'rating': 1 };
  function isStatusHeader(h) { h = low(h); if (STATUS_HDR[h]) return true; return /(^| )(status|stage)$/.test(h); }
  function headerKey(h) {
    h = low(h);
    if (h.indexOf('stage') >= 0) return 'stage';
    if (h.indexOf('priorit') >= 0) return 'priority';
    if (h.indexOf('rating') >= 0) return 'rating';
    if (h.indexOf('lead status') >= 0) return 'lead status';
    if (h.indexOf('status') >= 0) return 'status';
    return h;
  }
  function kitOf(table) { return table && table.classList.contains('grid') ? 'flu' : 'sos'; }
  function objOf() {
    var p = (location.pathname || '').split('/').pop().replace(/\?.*$/, '').replace(/\.html?$/i, '').toLowerCase();
    p = p.replace(/^desktop-/, '').replace(/^mobile-/, '').replace(/^m-/, '').replace(/-/g, '');
    var alias = { opportunity: 'opportunities', salesorders: 'orders', salesorder: 'orders', purchaseorder: 'purchaseorders', po: 'purchaseorders' };
    return alias[p] || p;
  }

  function thFor(table, ci) {
    var ths = table.querySelectorAll('thead th');
    for (var i = 0; i < ths.length; i++) { if (ths[i].cellIndex === ci) return ths[i]; }
    return ths[ci] || null;
  }
  // A column is money/number if a clear majority of its non-empty cells look numeric/currency.
  // (Rating "4.8 / 5" does NOT match — it has a slash — so ratings stay status columns.)
  function colIsNumeric(table, ci) {
    var n = 0, num = 0;
    [].forEach.call(table.querySelectorAll('tbody tr'), function (tr) {
      var c = tr.children[ci]; if (!c) return; var t = norm(c.textContent); if (!t) return; n++;
      if (/[$€£¥]/.test(t) || /^[\d.,]+%?$/.test(t)) num++;
    });
    return n > 0 && (num / n) >= 0.6;
  }
  // The status key for a column, or null if it isn't a real status/stage/priority/rating column.
  function statusKeyAt(table, ci, headerText) {
    if (!isStatusHeader(headerText)) return null;
    var key = headerKey(headerText);
    if (key !== 'rating' && colIsNumeric(table, ci)) return null;   // spare money/number columns named "Status" etc.
    return key;
  }
  // pipeline-progression columns get the guided "what advanced it?" dialog on change
  function isPipelineKey(obj, key) {
    if (key === 'stage') return true;
    if (key === 'lead status') return true;
    if (key === 'status' && (obj === 'leads' || obj === 'deals' || obj === 'opportunities')) return true;
    return false;
  }

  // {opts, key} for a status cell, or null if the cell's column isn't a status column.
  function statusMeta(td) {
    var table = td.closest('.sf-table, .grid'); if (!table) return null;
    var ci = td.cellIndex;
    var th = thFor(table, ci); if (!th) return null;
    var key = statusKeyAt(table, ci, th.textContent); if (!key) return null;
    var kit = kitOf(table), obj = objOf();
    var set = (kit === 'flu') ? FLU : SOS;
    var canon = (set[obj] && set[obj][key]) || (GEN[kit] && GEN[kit][key]) || [];
    var have = {}, opts = [];
    canon.forEach(function (v) { var k = v.toLowerCase(); if (!have[k]) { have[k] = 1; opts.push(v); } });
    [].forEach.call(table.querySelectorAll('tbody tr'), function (tr) {
      var c = tr.children[ci]; if (!c) return; var t = norm(c.textContent); if (!t) return;
      var k = t.toLowerCase(); if (!have[k]) { have[k] = 1; opts.push(t); }
    });
    return { opts: opts, key: key };
  }

  /* ---------------- status chips (premium, consistent) ---------------- */
  var TONE = (function () {
    var m = {}, add = function (t, arr) { arr.forEach(function (v) { m[v] = t; }); };
    add('green', ['paid', 'done', 'complete', 'completed', 'accepted', 'cleared', 'resolved', 'activated', 'active', 'installed', 'received', 'fulfilled', 'qualified', 'won', 'closed won', 'approved', 'confirmed']);
    add('red', ['overdue', 'past due', 'failed', 'cancelled', 'canceled', 'rejected', 'declined', 'expired', 'terminated', 'escalated', 'retired', 'lost', 'closed lost', 'unqualified', 'not qualified', 'no-show', 'no show', 'damaged', 'critical', 'high']);
    add('amber', ['pending', 'draft', 'on hold', 'paused', 'nurturing', 'needs service', 'working', 'in progress', 'in approval', 'partially received', 'at risk', 'deferred', 'scheduled', 'submitted', 'unpaid', 'hot', 'reopened', 'medium']);
    add('blue', ['new', 'booked', 'sent', 'contacted', 'warm', 'planning', 'proposed', 'develop', 'propose', 'qualify', 'prospecting', 'qualification', 'open', 'ordered', 'billed', 'running', 'negotiation', 'negotiate', 'closing', 'close', 'invoiced', 'converted', 'in transit']);
    add('muted', ['low', 'inactive', 'cold', 'archived', 'voided', 'refunded', 'normal', 'not started', 'waiting', 'waiting on others']);
    return m;
  })();
  function toneOf(v) { return TONE[low(v)] || 'neutral'; }
  function chip(v) { var s = document.createElement('span'); s.className = 'tc-chip'; s.setAttribute('data-tone', toneOf(v)); s.textContent = v; s.title = v; return s; }

  function enhanceStatus(table) {
    var ths = table.querySelectorAll('thead th'); if (!ths.length) return;
    [].forEach.call(ths, function (th) {
      var ci = th.cellIndex;
      var key = statusKeyAt(table, ci, th.textContent);
      if (!key || key === 'rating') return; // not a status col, or rating stays plain text (still select-editable)
      [].forEach.call(table.querySelectorAll('tbody tr'), function (tr) {
        var c = tr.children[ci]; if (!c || c.__tcChip) return;
        if (c.querySelector('a, svg, .tc-chip, .oa-av, input, select')) return; // keep links/icons/avatars/editors
        var t = norm(c.textContent); c.__tcChip = 1; if (!t) return;
        c.textContent = ''; c.appendChild(chip(t));
      });
    });
  }

  /* ---------------- floating pencil ---------------- */
  var pen, penTd;
  function ensurePen() {
    if (pen) return;
    pen = document.createElement('button'); pen.type = 'button'; pen.className = 'tc-pen'; pen.title = 'Edit cell';
    pen.innerHTML = '<svg viewBox="0 0 24 24"><path d="M4 20l4-1L18.5 8.5 15.5 5.5 5 16l-1 4z"/><path d="M14 7l3 3"/></svg>';
    document.body.appendChild(pen);
    pen.addEventListener('mousedown', function (e) { e.preventDefault(); });
    pen.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); if (penTd) startEdit(penTd); });
  }
  function showPen(td) { ensurePen(); penTd = td; var r = td.getBoundingClientRect(); pen.style.left = (r.right - 28) + 'px'; pen.style.top = (r.top + (r.height - 24) / 2) + 'px'; pen.classList.add('show'); }
  function hidePen() { if (pen) pen.classList.remove('show'); penTd = null; }

  /* ---------------- inline edit (text input or status dropdown) ---------------- */
  function startEdit(td) {
    if (td.__editing) return; hidePen(); td.__editing = true;
    var link = td.querySelector('a'); var prev = td.innerHTML; var text = norm(td.textContent);
    var meta = statusMeta(td); var useSel = !!(meta && meta.opts.length);

    var editor;
    if (useSel) {
      editor = document.createElement('select'); editor.className = 'tc-select';
      var has = false;
      meta.opts.forEach(function (o) { var op = document.createElement('option'); op.value = o; op.textContent = o; if (low(o) === low(text)) { op.selected = true; has = true; } editor.appendChild(op); });
      if (!has && text) { var op = document.createElement('option'); op.value = text; op.textContent = text; op.selected = true; editor.insertBefore(op, editor.firstChild); }
    } else {
      editor = document.createElement('input'); editor.className = 'tc-input'; editor.value = text;
    }
    td.innerHTML = ''; td.appendChild(editor); editor.focus(); if (!useSel) editor.select();

    var done = false;
    function commit(save) {
      if (done) return;
      if (!save) { done = true; td.__editing = false; td.innerHTML = prev; return; }
      var v = editor.value;
      // pipeline Stage / Lead-Status change → guided "what advanced it?" dialog (gates the change)
      if (useSel && meta.key !== 'rating' && low(v) !== low(text) && isPipelineKey(objOf(), meta.key) && window.osStageAdvance) {
        done = true; td.__editing = false;
        var row = td.closest('tr'); var nameEl = row && row.querySelector('a');
        window.osStageAdvance.open({
          kit: kitOf(td.closest('.sf-table, .grid')), obj: objOf(), keyType: meta.key,
          recordName: nameEl ? norm(nameEl.textContent) : '',
          from: text, to: v,
          apply: function () { td.innerHTML = ''; td.__tcChip = 1; td.appendChild(chip(v)); },
          cancel: function () { td.innerHTML = prev; }
        });
        return;
      }
      done = true; td.__editing = false;
      if (link) { link.textContent = v; td.innerHTML = ''; td.appendChild(link); return; }
      if (useSel && meta.key !== 'rating') { td.innerHTML = ''; td.__tcChip = 1; td.appendChild(chip(v)); return; }
      td.textContent = v;
    }
    editor.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); commit(true); } else if (e.key === 'Escape') { e.preventDefault(); commit(false); } });
    editor.addEventListener('blur', function () { commit(true); });
    if (useSel) editor.addEventListener('change', function () { commit(true); });
  }

  /* ---------------- drag-resizable columns ---------------- */
  function resizableTh(th) { return th && !isCtrlCell(th); }
  function tableSig(table) {
    var hs = [].map.call(table.querySelectorAll('thead th'), function (th) { return norm(th.textContent) || '·'; }).join('~');
    return (location.pathname || '') + '|' + hs;
  }
  function loadW() { try { return JSON.parse(localStorage.getItem(LSW)) || {}; } catch (e) { return {}; } }
  function saveW(m) { try { localStorage.setItem(LSW, JSON.stringify(m)); } catch (e) { } }

  function initResize(table) {
    if (table.__tcResize) return;
    if (!table.offsetWidth) return;               // hidden tab — try again when shown
    var ths = table.querySelectorAll('thead th'); if (ths.length < 2) return;
    table.__tcResize = 1;

    var widths = [].map.call(ths, function (th) { return th.offsetWidth; });   // measure natural (still auto layout)
    var store = loadW(), sig = tableSig(table), saved = store[sig];
    if (saved && saved.length === ths.length) widths = saved.slice();
    table.style.tableLayout = 'fixed';                                          // lock AFTER measuring
    [].forEach.call(ths, function (th, i) { th.style.width = widths[i] + 'px'; });

    [].forEach.call(ths, function (th, i) {
      var next = ths[i + 1];
      if (!resizableTh(th) || !next || !resizableTh(next)) return;              // only between two resizable columns
      var grip = document.createElement('div'); grip.className = 'tc-grip'; grip.title = 'Drag to resize'; th.appendChild(grip);
      grip.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); });   // don't trigger header sort
      grip.addEventListener('mousedown', function (e) {
        e.preventDefault(); e.stopPropagation();
        var startX = e.clientX, wA = th.offsetWidth, wB = next.offsetWidth, total = wA + wB;
        if (total < 2 * MINW) return;                       // not enough room for both columns to honour MINW
        grip.classList.add('tc-drag'); document.body.classList.add('tc-resizing');
        function mm(ev) {
          var a = Math.max(MINW, Math.min(total - MINW, wA + (ev.clientX - startX)));
          th.style.width = a + 'px'; next.style.width = (total - a) + 'px';
        }
        function mu() {
          document.removeEventListener('mousemove', mm); document.removeEventListener('mouseup', mu);
          grip.classList.remove('tc-drag'); document.body.classList.remove('tc-resizing');
          var s2 = loadW(); s2[sig] = [].map.call(ths, function (t) { return t.offsetWidth; }); saveW(s2);
        }
        document.addEventListener('mousemove', mm); document.addEventListener('mouseup', mu);
      });
    });
  }

  /* ---------------- scan + observe ---------------- */
  function scan() {
    [].forEach.call(document.querySelectorAll('.sf-table, .grid'), function (t) {
      try { initResize(t); enhanceStatus(t); } catch (e) { }
    });
  }

  document.addEventListener('mouseover', function (e) { var td = e.target.closest(SEL); if (td && editable(td) && !td.__editing) showPen(td); });
  document.addEventListener('mouseout', function (e) { var to = e.relatedTarget; if (to && to.closest && (to.closest(SEL) || to.closest('.tc-pen'))) return; hidePen(); });
  document.addEventListener('dblclick', function (e) { var td = e.target.closest(SEL); if (td && editable(td)) { e.preventDefault(); startEdit(td); } });
  window.addEventListener('scroll', hidePen, true);

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', scan); else scan();
  setTimeout(scan, 150); setTimeout(scan, 600);
  var pend = null;
  try {
    var mo = new MutationObserver(function () { if (pend) return; pend = setTimeout(function () { pend = null; scan(); }, 150); });
    mo.observe(document.body || document.documentElement, { childList: true, subtree: true });
  } catch (e) { }

  // load the guided stage-advance dialog (used when a pipeline Stage / Lead-Status cell changes)
  (function () { var s = document.createElement('script'); s.src = '../stage-advance.js'; (document.head || document.documentElement).appendChild(s); })();

  window.osTableCells = { scan: scan };
})();
