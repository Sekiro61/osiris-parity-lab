/* ============================================================
   Premium list cells — per-CELL hover highlight (no cheap link
   underline) + inline edit, instead of a full-row hover.
   Works on SalesOS (.sf-table) and Fluent (.grid) tables.
   Self-contained, lock-safe: self-loaded by the engines; enhances
   existing tables, no per-screen edits.
   ============================================================ */
(function () {
  'use strict';
  if (window.__tcCells) return; window.__tcCells = true;
  var SEL = '.sf-table tbody td, .grid tbody td';

  var css =
    /* no cheap underline on list links — ever */
    '.sf-table a,.sf-table a:hover,.grid a,.grid a:hover{text-decoration:none}' +
    /* drop the full-row hover so the highlight is per-section, not the whole bar */
    '.sf-table tbody tr:hover{background:transparent}.grid tbody tr:hover{background:transparent}' +
    /* premium per-cell hover: soft tinted fill, rounded, accent ring, smooth fade */
    '.sf-table tbody td,.grid tbody td{transition:background .15s ease, box-shadow .15s ease;cursor:default}' +
    '.sf-table tbody td:hover,.grid tbody td:hover{background:var(--sf-selected,var(--accent-selected-bg,#eff6fc));' +
      'box-shadow:inset 0 0 0 1px rgba(0,120,212,.35);border-radius:7px}' +
    '.sf-table tbody td:hover a,.grid tbody td:hover a{color:var(--sf-brand,var(--accent,#0078d4));font-weight:600}' +
    '.sf-table .sf-check:hover,.grid .check:hover,.sf-table .sf-rowmenu:hover{background:transparent!important;box-shadow:none!important}' +
    /* inline editor */
    '.tc-input{width:100%;box-sizing:border-box;border:1px solid var(--sf-brand,var(--accent,#0078d4));border-radius:6px;padding:4px 7px;font:inherit;color:inherit;outline:none;background:var(--sf-card,#fff);box-shadow:0 0 0 3px rgba(0,120,212,.16)}' +
    /* floating edit pencil */
    '.tc-pen{position:fixed;z-index:95;width:24px;height:24px;border-radius:6px;border:1px solid var(--sf-border-strong,var(--stroke-strong,#d2d0ce));background:var(--sf-card,#fff);color:var(--sf-brand,var(--accent,#0078d4));display:none;align-items:center;justify-content:center;cursor:pointer;box-shadow:0 2px 8px rgba(0,0,0,.18);padding:0}' +
    '.tc-pen.show{display:flex}.tc-pen svg{width:13px;height:13px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}';
  var st = document.createElement('style'); st.textContent = css; (document.head || document.documentElement).appendChild(st);

  function editable(td) {
    if (!td) return false;
    var c = td.classList;
    if (c.contains('sf-check') || c.contains('check') || c.contains('sf-rowmenu')) return false;
    if (td.querySelector('.sf-cbx, .cbx, .tc-input')) return false;
    return true;   // every data cell is editable — incl. empty ones (to fill in a value)
  }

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

  function startEdit(td) {
    if (td.__editing) return; hidePen(); td.__editing = true;
    var link = td.querySelector('a'); var prev = td.innerHTML; var text = (td.textContent || '').trim();
    var inp = document.createElement('input'); inp.className = 'tc-input'; inp.value = text;
    td.innerHTML = ''; td.appendChild(inp); inp.focus(); inp.select();
    var done = false;
    function commit(save) {
      if (done) return; done = true; td.__editing = false;
      if (save) { var v = inp.value; if (link) { link.textContent = v; td.innerHTML = ''; td.appendChild(link); } else td.textContent = v; }
      else td.innerHTML = prev;
    }
    inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); commit(true); } else if (e.key === 'Escape') { e.preventDefault(); commit(false); } });
    inp.addEventListener('blur', function () { commit(true); });
  }

  document.addEventListener('mouseover', function (e) { var td = e.target.closest(SEL); if (td && editable(td) && !td.__editing) showPen(td); });
  document.addEventListener('mouseout', function (e) { var to = e.relatedTarget; if (to && to.closest && (to.closest(SEL) || to.closest('.tc-pen'))) return; hidePen(); });
  document.addEventListener('dblclick', function (e) { var td = e.target.closest(SEL); if (td && editable(td)) { e.preventDefault(); startEdit(td); } });
  window.addEventListener('scroll', hidePen, true);
})();
