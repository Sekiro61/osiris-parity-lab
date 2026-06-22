/* ============================================================
   Business Suite — APP interaction layer (vanilla, no backend)
   Phase 1: quick-create COMPOSERS (Task/Event/Email/Call) +
   entity CREATE forms, with required-field validation + toast.
   Self-attaches via event delegation; injects its own icon
   sprite (i-app-*) so it works on every page without collisions.
   ============================================================ */
(function () {
  'use strict';
  if (window.__bizApp) return; window.__bizApp = true;

  /* ---------- self-contained icon sprite ---------- */
  var SPRITE = '<svg xmlns="http://www.w3.org/2000/svg" style="display:none" aria-hidden="true">'
    + '<symbol id="i-app-x" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></symbol>'
    + '<symbol id="i-app-min" viewBox="0 0 24 24"><path d="M5 12h14"/></symbol>'
    + '<symbol id="i-app-max" viewBox="0 0 24 24"><path d="M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7"/></symbol>'
    + '<symbol id="i-app-check" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 6.5"/></symbol>'
    + '<symbol id="i-app-task" viewBox="0 0 24 24"><rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 3.5h6v3H9z"/><path d="M8.5 12l2 2 4-4"/></symbol>'
    + '<symbol id="i-app-event" viewBox="0 0 24 24"><rect x="3.5" y="5" width="17" height="15.5" rx="2"/><path d="M3.5 9.5h17M8 3v4M16 3v4"/></symbol>'
    + '<symbol id="i-app-mail" viewBox="0 0 24 24"><rect x="3" y="5.5" width="18" height="13" rx="2"/><path d="M3.5 7l8.5 6 8.5-6"/></symbol>'
    + '<symbol id="i-app-phone" viewBox="0 0 24 24"><path d="M6.5 3.5h3l1.5 4-2 1.5a11 11 0 0 0 5 5l1.5-2 4 1.5v3a2 2 0 0 1-2.2 2A16 16 0 0 1 4.5 5.7 2 2 0 0 1 6.5 3.5z"/></symbol>'
    + '<symbol id="i-app-plus" viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></symbol>'
    + '</svg>';

  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function ico(id) { return '<svg class="ico" viewBox="0 0 24 24"><use href="#' + id + '"/></svg>'; }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }

  /* ---------- toast ---------- */
  function toastWrap() { var w = document.querySelector('.app-toast-wrap'); if (!w) { w = el('div', 'app-toast-wrap'); document.body.appendChild(w); } return w; }
  function toast(msg, kind) {
    var t = el('div', 'app-toast' + (kind === 'info' ? ' app-toast--info' : ''), ico('i-app-check') + '<span>' + esc(msg) + '</span>');
    toastWrap().appendChild(t);
    setTimeout(function () { t.style.transition = 'opacity .25s'; t.style.opacity = '0'; setTimeout(function () { t.remove(); }, 260); }, 2600);
  }
  window.bizToast = toast;

  /* ---------- field schemas ---------- */
  var COMPOSERS = {
    task: { title: 'New Task', icon: 'i-app-task', submit: 'Save', name: 'Task', fields: [
      { k: 'subject', label: 'Subject', type: 'text', req: true },
      { k: 'due', label: 'Due Date', type: 'date' },
      { k: 'assigned', label: 'Assigned To', type: 'text', val: 'Nguyen Tam', req: true },
      { k: 'related', label: 'Related To', type: 'lookup', ph: 'Search records…' } ] },
    event: { title: 'New Event', icon: 'i-app-event', submit: 'Save', name: 'Event', fields: [
      { k: 'subject', label: 'Subject', type: 'text', req: true },
      { k: 'desc', label: 'Description', type: 'textarea' },
      { k: 'start', label: 'Start Date', type: 'date', req: true, row: 'a' },
      { k: 'starttime', label: 'Start Time', type: 'time', row: 'a' },
      { k: 'end', label: 'End Date', type: 'date', req: true, row: 'b' },
      { k: 'endtime', label: 'End Time', type: 'time', row: 'b' },
      { k: 'related', label: 'Related To', type: 'lookup', ph: 'Search records…' } ] },
    email: { title: 'Email', icon: 'i-app-mail', submit: 'Send', name: 'Email', fields: [
      { k: 'to', label: 'To', type: 'text', req: true, ph: 'Recipient' },
      { k: 'subject', label: 'Subject', type: 'text', req: true, ph: 'Enter subject…' },
      { k: 'body', label: 'Message', type: 'textarea', big: true, ph: 'Write your message…' } ] },
    call: { title: 'Log a Call', icon: 'i-app-phone', submit: 'Save', name: 'Call', fields: [
      { k: 'subject', label: 'Subject', type: 'text', req: true, val: 'Call' },
      { k: 'comments', label: 'Comments', type: 'textarea' },
      { k: 'related', label: 'Related To', type: 'lookup', ph: 'Search records…' } ] }
  };
  var ENTITIES = {
    lead: { title: 'New Lead', submit: 'Save', name: 'Lead', fields: [
      { k: 'topic', label: 'Topic', type: 'text', req: true },
      { k: 'first', label: 'First Name', type: 'text', row: 'n' }, { k: 'last', label: 'Last Name', type: 'text', req: true, row: 'n' },
      { k: 'company', label: 'Company', type: 'text' },
      { k: 'source', label: 'Lead Source', type: 'select', options: ['Web', 'Trade Show', 'Partner', 'Email', 'Phone'] },
      { k: 'email', label: 'Email', type: 'text' } ] },
    contact: { title: 'New Contact', submit: 'Save', name: 'Contact', fields: [
      { k: 'first', label: 'First Name', type: 'text', row: 'n' }, { k: 'last', label: 'Last Name', type: 'text', req: true, row: 'n' },
      { k: 'account', label: 'Account Name', type: 'lookup' }, { k: 'title', label: 'Title', type: 'text' },
      { k: 'email', label: 'Email', type: 'text' }, { k: 'phone', label: 'Phone', type: 'text' } ] },
    account: { title: 'New Account', submit: 'Save', name: 'Account', fields: [
      { k: 'name', label: 'Account Name', type: 'text', req: true }, { k: 'phone', label: 'Phone', type: 'text' },
      { k: 'website', label: 'Website', type: 'text' },
      { k: 'industry', label: 'Industry', type: 'select', options: ['Hospitality', 'Retail', 'Office', 'Education', 'Other'] },
      { k: 'city', label: 'City', type: 'text' } ] },
    opportunity: { title: 'New Opportunity', submit: 'Save', name: 'Opportunity', fields: [
      { k: 'name', label: 'Opportunity Name', type: 'text', req: true }, { k: 'account', label: 'Account', type: 'lookup', req: true },
      { k: 'amount', label: 'Amount', type: 'text' },
      { k: 'stage', label: 'Stage', type: 'select', options: ['Qualify', 'Develop', 'Propose', 'Negotiate', 'Close'] },
      { k: 'close', label: 'Est. close date', type: 'date' } ] },
    quote: { title: 'New Quote', submit: 'Save', name: 'Quote', fields: [
      { k: 'name', label: 'Quote Name', type: 'text', req: true }, { k: 'account', label: 'Account', type: 'lookup', req: true }, { k: 'total', label: 'Total', type: 'text' } ] },
    order: { title: 'New Order', submit: 'Save', name: 'Order', fields: [
      { k: 'name', label: 'Order Name', type: 'text', req: true }, { k: 'account', label: 'Account', type: 'lookup', req: true }, { k: 'total', label: 'Total', type: 'text' } ] },
    invoice: { title: 'New Invoice', submit: 'Save', name: 'Invoice', fields: [
      { k: 'account', label: 'Account', type: 'lookup', req: true }, { k: 'due', label: 'Due Date', type: 'date' }, { k: 'total', label: 'Total', type: 'text' } ] },
    product: { title: 'New Product', submit: 'Save', name: 'Product', fields: [
      { k: 'name', label: 'Name', type: 'text', req: true }, { k: 'sku', label: 'Product ID', type: 'text' }, { k: 'price', label: 'List Price', type: 'text' } ] },
    'case': { title: 'New Case', submit: 'Save', name: 'Case', fields: [
      { k: 'subject', label: 'Subject', type: 'text', req: true }, { k: 'account', label: 'Customer', type: 'lookup', req: true },
      { k: 'priority', label: 'Priority', type: 'select', options: ['Low', 'Normal', 'High'] } ] }
  };

  /* ---------- field rendering ---------- */
  function fieldHTML(f) {
    var inp, ph = f.ph ? ' placeholder="' + esc(f.ph) + '"' : '', val = f.val ? esc(f.val) : '';
    if (f.type === 'textarea') inp = '<textarea class="field" rows="' + (f.big ? 7 : 3) + '"' + ph + '>' + val + '</textarea>';
    else if (f.type === 'select') inp = '<select class="field">' + f.options.map(function (o) { return '<option>' + esc(o) + '</option>'; }).join('') + '</select>';
    else if (f.type === 'date') inp = '<input type="date" class="field"' + ph + '>';
    else if (f.type === 'time') inp = '<input type="time" class="field"' + ph + '>';
    else inp = '<input type="text" class="field"' + ph + (val ? ' value="' + val + '"' : '') + (f.type === 'lookup' ? ' data-lookup="1"' : '') + '>';
    return '<div class="cmp-field" data-k="' + f.k + '" data-req="' + (f.req ? 1 : 0) + '">'
      + '<label class="cmp-field__label">' + (f.req ? '<span class="req">*</span>' : '') + esc(f.label) + '</label>' + inp
      + '<div class="cmp-err" hidden>Complete this field.</div></div>';
  }
  function fieldsHTML(fields) {
    var out = '', i = 0;
    while (i < fields.length) {
      var f = fields[i];
      if (f.row && fields[i + 1] && fields[i + 1].row === f.row) { out += '<div class="cmp-row">' + fieldHTML(f) + fieldHTML(fields[i + 1]) + '</div>'; i += 2; }
      else { out += fieldHTML(f); i++; }
    }
    return out;
  }

  /* ---------- composer lifecycle ---------- */
  function dock() { var d = document.querySelector('.cmp-dock'); if (!d) { d = el('div', 'cmp-dock'); document.body.appendChild(d); } return d; }
  function open(def) {
    if (!def) return;
    var c = el('div', 'cmp');
    c.innerHTML = '<div class="cmp__head">' + ico(def.icon || 'i-app-plus') + '<span class="cmp__title">' + esc(def.title) + '</span>'
      + '<button class="cmp__btn" data-act="min" aria-label="Minimize">' + ico('i-app-min') + '</button>'
      + '<button class="cmp__btn" data-act="max" aria-label="Expand">' + ico('i-app-max') + '</button>'
      + '<button class="cmp__btn" data-act="close" aria-label="Close">' + ico('i-app-x') + '</button></div>'
      + '<div class="cmp__body">' + fieldsHTML(def.fields) + '</div>'
      + '<div class="cmp__foot"><button class="btn btn--subtle" data-act="close">Cancel</button>'
      + '<button class="btn btn--primary" data-act="submit">' + esc(def.submit) + '</button></div>';
    c.__name = def.name || def.title;
    dock().appendChild(c);
    var first = c.querySelector('.cmp__body input, .cmp__body textarea'); if (first) setTimeout(function () { try { first.focus(); } catch (e) {} }, 30);
    return c;
  }
  function shut(c) { if (c.__bd) c.__bd.remove(); c.remove(); }
  function maximize(c) {
    var on = !c.classList.contains('cmp--max');
    c.classList.toggle('cmp--max', on); c.classList.remove('cmp--min');
    if (on && !c.__bd) { var bd = el('div', 'app-backdrop'); document.body.insertBefore(bd, document.querySelector('.cmp-dock')); c.__bd = bd; bd.addEventListener('click', function () { maximize(c); }); }
    else if (!on && c.__bd) { c.__bd.remove(); c.__bd = null; }
  }
  function validate(c) {
    var ok = true;
    c.querySelectorAll('.cmp-field[data-req="1"]').forEach(function (fl) {
      var inp = fl.querySelector('input, textarea, select'), err = fl.querySelector('.cmp-err');
      if (inp && !String(inp.value).trim()) { ok = false; if (err) err.hidden = false; inp.classList.add('field--err'); inp.style.borderColor = '#c50f1f'; }
      else { if (err) err.hidden = true; if (inp) { inp.classList.remove('field--err'); inp.style.borderColor = ''; } }
    });
    return ok;
  }

  /* ---------- click delegation ---------- */
  document.addEventListener('click', function (e) {
    /* composer chrome */
    var act = e.target.closest('[data-act]');
    if (act && act.closest('.cmp')) {
      e.preventDefault(); var c = act.closest('.cmp'), a = act.getAttribute('data-act');
      if (a === 'close') return shut(c);
      if (a === 'min') { c.classList.toggle('cmp--min'); c.classList.remove('cmp--max'); if (c.__bd) { c.__bd.remove(); c.__bd = null; } return; }
      if (a === 'max') return maximize(c);
      if (a === 'submit') { if (!validate(c)) return; var nm = c.__name || 'Record'; shut(c); toast(nm + ' saved'); return; }
      return;
    }
    /* explicit hooks */
    var t = e.target.closest('[data-composer]');
    if (t) { e.preventDefault(); return open(COMPOSERS[t.getAttribute('data-composer')]); }
    var cr = e.target.closest('[data-create]');
    if (cr) { e.preventDefault(); return open(ENTITIES[cr.getAttribute('data-create')]); }
    /* mobile quick-action bar on records */
    var q = e.target.closest('.m-quickact');
    if (q) {
      var k = q.className.indexOf('--event') > -1 ? 'event' : q.className.indexOf('--task') > -1 ? 'task' : q.className.indexOf('--call') > -1 ? 'call' : null;
      if (k) { e.preventDefault(); return open(COMPOSERS[k]); }
    }
    /* list "New" — mobile pill */
    var pill = e.target.closest('.m-header__new');
    if (pill) { var ent = document.body.getAttribute('data-entity'); var d1 = ent && (ENTITIES[ent] || COMPOSERS[ent]); if (d1) { e.preventDefault(); return open(d1); } }
    /* list "New" — desktop command bar (button whose label is exactly "New") */
    var cb = e.target.closest('.cmdbar button, .cmdbar a');
    if (cb && cb.textContent.replace(/\s+/g, ' ').trim() === 'New') {
      var ent2 = document.body.getAttribute('data-entity'); var d2 = ent2 && (ENTITIES[ent2] || COMPOSERS[ent2]); if (d2) { e.preventDefault(); return open(d2); }
    }
  });

  /* ---------- boot ---------- */
  function boot() { if (!document.getElementById('app-sprite')) { var w = el('div'); w.id = 'app-sprite'; w.innerHTML = SPRITE; document.body.appendChild(w); } }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();

/* ============================================================
   Phase 2/3 — list interactivity (search / sort / select) +
   inline field editing. All via delegation; no per-page wiring.
   ============================================================ */
(function () {
  'use strict';

  /* ---------- list search ---------- */
  function listFor(input) {
    var scope = input.closest('.gridview, .listpane, .m-body, .gridwrap, .app__content') || document;
    if (scope.querySelector('.grid tbody')) return scope.querySelectorAll('.grid tbody tr');
    if (scope.querySelector('.listpane__scroll')) return scope.querySelectorAll('.listitem');
    if (scope.querySelector('.m-reclist')) return scope.querySelectorAll('.m-recitem');
    return null;
  }
  document.addEventListener('input', function (e) {
    var inp = e.target.closest('.searchbox input, [data-search]'); if (!inp) return;
    var rows = listFor(inp); if (!rows) return;
    var q = inp.value.trim().toLowerCase(), shown = 0;
    rows.forEach(function (r) { var hit = !q || r.textContent.toLowerCase().indexOf(q) > -1; r.style.display = hit ? '' : 'none'; if (hit) shown++; });
    var host = rows[0] && rows[0].parentNode; if (!host) return;
    var hint = host.querySelector('.list-empty');
    if (shown === 0) { if (!hint) { hint = document.createElement(rows[0].tagName === 'TR' ? 'tr' : 'div'); hint.className = 'list-empty'; hint.innerHTML = (rows[0].tagName === 'TR' ? '<td colspan="20">' : '<div style="padding:18px;color:var(--text-2)">') + 'No matching records.' + (rows[0].tagName === 'TR' ? '</td>' : '</div>'); host.appendChild(hint); } hint.style.display = ''; }
    else if (hint) hint.style.display = 'none';
  });

  /* ---------- column sort (desktop grid) ---------- */
  function num(s) { var n = parseFloat(String(s).replace(/[^0-9.\-]/g, '')); return isNaN(n) ? null : n; }
  document.addEventListener('click', function (e) {
    var th = e.target.closest('.grid thead th'); if (!th || th.classList.contains('check')) return;
    var table = th.closest('table'), tbody = table.querySelector('tbody');
    var ths = [].slice.call(th.parentNode.children), idx = ths.indexOf(th);
    var asc = th.getAttribute('data-sort') !== 'asc';
    ths.forEach(function (h) { if (h !== th) h.removeAttribute('data-sort'); });
    th.setAttribute('data-sort', asc ? 'asc' : 'desc');
    var rows = [].slice.call(tbody.querySelectorAll('tr')).filter(function (r) { return !r.classList.contains('list-empty'); });
    rows.sort(function (a, b) {
      var x = (a.children[idx] || {}).textContent || '', y = (b.children[idx] || {}).textContent || '';
      x = x.trim(); y = y.trim(); var nx = num(x), ny = num(y);
      var c = (nx != null && ny != null) ? nx - ny : x.localeCompare(y, undefined, { numeric: true });
      return asc ? c : -c;
    });
    rows.forEach(function (r) { tbody.appendChild(r); });
  });

  /* ---------- row selection (desktop grid checkboxes) ---------- */
  document.addEventListener('click', function (e) {
    var cbx = e.target.closest('.cbx'); if (!cbx || cbx.closest('.auth')) return;
    var inHead = !!cbx.closest('thead'), on = !cbx.classList.contains('cbx--on');
    cbx.classList.toggle('cbx--on', on);
    if (inHead) {
      var table = cbx.closest('table');
      table.querySelectorAll('tbody .cbx').forEach(function (c) { c.classList.toggle('cbx--on', on); var tr = c.closest('tr'); if (tr) tr.classList.toggle('is-sel', on); });
    } else { var tr = cbx.closest('tr'); if (tr) tr.classList.toggle('is-sel', on); }
    var t2 = (cbx.closest('table') || document); var n = t2.querySelectorAll ? t2.querySelectorAll('tbody .cbx--on').length : 0;
    var cb = document.querySelector('.cmdbar'); if (cb) { var tag = cb.querySelector('.cmdbar-sel'); if (n > 0) { if (!tag) { tag = document.createElement('span'); tag.className = 'cmdbar-sel'; cb.insertBefore(tag, cb.firstChild ? cb.firstChild.nextSibling : null); } tag.textContent = n + ' selected'; } else if (tag) tag.remove(); }
  });

  /* ---------- inline field editing ---------- */
  document.addEventListener('click', function (e) {
    if (e.target.closest('a, input, textarea, select, button, .cmp')) return;
    var v = e.target.closest('[data-edit], .fact__value, .m-frow__value'); if (!v) return;
    if (v.querySelector('a, input, textarea, .ico')) return; /* skip link/icon values + active edits */
    if (v.__editing) return;
    var old = v.textContent.trim(); v.__editing = true;
    var inp = document.createElement('input'); inp.type = 'text'; inp.value = old === '---' ? '' : old; inp.className = 'inline-edit';
    v.textContent = ''; v.appendChild(inp); try { inp.focus(); inp.select(); } catch (x) {}
    function commit(save) { if (!v.__editing) return; v.__editing = false; var nv = save ? (inp.value.trim() || old) : old; v.textContent = nv; if (save && nv !== old && window.bizToast) window.bizToast('Field updated'); }
    inp.addEventListener('keydown', function (ev) { if (ev.key === 'Enter') { ev.preventDefault(); commit(true); } else if (ev.key === 'Escape') commit(false); });
    inp.addEventListener('blur', function () { commit(true); });
  });

  /* ---------- record / command-bar actions ---------- */
  function t(m, k) { if (window.bizToast) window.bizToast(m, k); }
  function setState(txt) { var s = document.querySelector('.rechead .state'); if (s) s.textContent = txt; }
  document.addEventListener('click', function (e) {
    var back = e.target.closest('.m-back'); if (back) { e.preventDefault(); if (history.length > 1) history.back(); else location.href = document.referrer || 'desktop-home.html'; return; }
    var b = e.target.closest('.cmdbar button, .cmdbar a'); if (!b || b.closest('.cmp')) return;
    if (b.getAttribute('aria-label') === 'Back') { e.preventDefault(); if (history.length > 1) history.back(); return; }
    var label = b.textContent.replace(/\s+/g, ' ').trim();
    if (label === 'New' || label === '') return; /* New handled by create-form logic */
    if (label === 'Save') { e.preventDefault(); setState('- Saved'); t(document.querySelector('.gridview') ? 'View saved' : 'Saved'); return; }
    if (label === 'Delete') { e.preventDefault(); if (window.confirm('Delete this record?')) t('Record deleted'); return; }
    if (/^Close as won/i.test(label)) { e.preventDefault(); setState('- Won'); t('Marked Closed Won'); return; }
    if (/^Close as lost/i.test(label)) { e.preventDefault(); setState('- Lost'); t('Marked Closed Lost'); return; }
    if (label === 'Recalculate' || label === 'Refresh') { e.preventDefault(); t(label + 'd', 'info'); return; }
    if (label === 'Assign') { e.preventDefault(); t('Assignment saved'); return; }
    if (label === 'Qualify') { e.preventDefault(); t('Lead qualified'); return; }
  });
})();

/* ============================================================
   Phase 4 — loading skeleton. Self-contained: injects its own
   styles + skeleton markup so list/grid views render through a
   brief loading state, then reveal real content with a soft fade.
   No per-page wiring. Detects the primary data region (grid
   <tbody> or a list scroller) and mirrors its shape. Honors
   prefers-reduced-motion and the body[data-skeleton] hook:
     data-skeleton="off"   -> disabled on this page
     data-skeleton="hold"  -> show skeleton and never reveal
                              (used by the static loading screen)
   ============================================================ */
(function () {
  'use strict';
  if (window.__bizSkel) return; window.__bizSkel = true;

  var REDUCE = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion:reduce)').matches);
  var DELAY = 620;                                   /* simulated fetch */
  var REVEAL = 360;                                  /* fade duration   */
  var GRID_W = ['70%', '58%', '46%', '64%', '52%', '40%', '60%', '48%', '38%'];
  var LIST_W = ['68%', '52%', '60%', '44%', '72%', '50%', '58%', '46%'];

  /* ---- inject styles once (independent of which CSS a page links) ---- */
  function injectCSS() {
    if (document.getElementById('biz-skel-style')) return;
    var css =
      '.skel{display:block;border-radius:var(--r-md,4px);background:linear-gradient(90deg,var(--stroke,#edebe9) 0%,var(--bg-hover,#f3f2f1) 50%,var(--stroke,#edebe9) 100%);background-size:200% 100%;animation:skel-shimmer 1.3s linear infinite}'
      + '.skel--line{height:12px;width:100%}'
      + '.skel--avatar{width:32px;height:32px;border-radius:50%;flex:none}'
      + '.skel--title{height:20px;width:40%}'
      + '.skel--card{display:block;height:96px;width:100%;border-radius:var(--r-card,8px)}'
      + '@keyframes skel-shimmer{0%{background-position:200% 0}100%{background-position:-200% 0}}'
      + 'tbody.skel-grid tr{height:var(--h-gridrow,44px);border-bottom:1px solid var(--stroke,#edebe9)}'
      + 'tbody.skel-grid td{padding:0 12px;vertical-align:middle}'
      + 'tbody.skel-grid .skel{display:inline-block;height:12px;vertical-align:middle}'
      + 'tbody.skel-grid .skel--chk{width:16px;height:16px;border-radius:3px}'
      + '.skel-host{display:flex;flex-direction:column}'
      + '.skel-row{display:flex;align-items:center;gap:var(--s-3,12px);height:var(--h-gridrow,52px);padding:0 var(--s-2,8px);border-bottom:1px solid var(--stroke,#edebe9)}'
      + '.skel-row__lines{display:flex;flex-direction:column;gap:7px;flex:1;min-width:0}'
      + '.skel-rec__head{margin-bottom:18px}'
      + '.skel-rec__facts{display:flex;flex-wrap:wrap;gap:30px;margin-top:16px}'
      + '.skel-rec__fact{display:flex;flex-direction:column;gap:8px;min-width:110px}'
      + '.skel-mrid{display:flex;align-items:center;gap:14px;padding:18px 16px}'
      + '.skel-frow{display:flex;align-items:center;justify-content:space-between;gap:16px;padding:15px 16px;border-bottom:1px solid var(--stroke,#edebe9)}'
      + '.skel-reveal{animation:skel-fade ' + (REVEAL / 1000) + 's ease both}'
      + '@keyframes skel-fade{from{opacity:0;transform:translateY(3px)}to{opacity:1;transform:none}}'
      + '@media (prefers-reduced-motion:reduce){.skel{animation:none}.skel-reveal{animation:none}}';
    var s = document.createElement('style'); s.id = 'biz-skel-style'; s.textContent = css;
    (document.head || document.documentElement).appendChild(s);
  }

  /* ---- builders ---- */
  function gridSkeleton(table) {
    var ths = table.querySelectorAll('thead th'), cols = ths.length || 6;
    var body = document.createElement('tbody');
    body.className = 'skel-grid'; body.setAttribute('aria-hidden', 'true');
    for (var r = 0; r < 10; r++) {
      var tr = document.createElement('tr');
      for (var c = 0; c < cols; c++) {
        var th = ths[c], td = document.createElement('td');
        if (th && th.className.indexOf('check') > -1) { td.className = 'check'; td.innerHTML = '<span class="skel skel--chk"></span>'; }
        else {
          if (th && th.className.indexOf('num') > -1) td.className = 'num';
          td.innerHTML = '<span class="skel" style="width:' + GRID_W[(r * 2 + c) % GRID_W.length] + '"></span>';
        }
        tr.appendChild(td);
      }
      body.appendChild(tr);
    }
    return body;
  }
  function listSkeleton(n) {
    var host = document.createElement('div');
    host.className = 'skel-host'; host.setAttribute('aria-hidden', 'true');
    for (var i = 0; i < (n || 8); i++) {
      var row = document.createElement('div'); row.className = 'skel-row';
      row.innerHTML = '<span class="skel skel--avatar"></span>'
        + '<div class="skel-row__lines">'
        + '<span class="skel skel--line" style="width:' + LIST_W[i % LIST_W.length] + '"></span>'
        + '<span class="skel skel--line" style="width:' + LIST_W[(i + 3) % LIST_W.length] + '"></span></div>';
      host.appendChild(row);
    }
    return host;
  }
  function mk(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function recordSkeleton() {
    var fact = '<div class="skel-rec__fact"><span class="skel skel--line" style="width:60px;height:10px"></span><span class="skel skel--line" style="width:104px;height:13px"></span></div>';
    return mk('div', 'skel-rec',
      '<div class="skel-rec__head">'
      + '<span class="skel skel--title" style="width:300px;height:24px"></span>'
      + '<span class="skel skel--line" style="display:block;width:170px;height:12px;margin-top:10px"></span>'
      + '<div class="skel-rec__facts">' + fact + fact + fact + fact + '</div>'
      + '</div>'
      + '<div class="reccols">'
      + '<div class="formgrid"><span class="skel skel--card" style="height:340px"></span></div>'
      + '<span class="skel skel--card" style="height:340px"></span>'
      + '<div class="rail"><span class="skel skel--card" style="height:130px;margin-bottom:14px"></span>'
      + '<span class="skel skel--card" style="height:130px;margin-bottom:14px"></span>'
      + '<span class="skel skel--card" style="height:90px"></span></div>'
      + '</div>');
  }
  function mobileRecordSkeleton() {
    var frow = '<div class="skel-frow"><span class="skel skel--line" style="width:30%;height:11px"></span><span class="skel skel--line" style="width:44%;height:11px"></span></div>';
    var rows = ''; for (var i = 0; i < 6; i++) rows += frow;
    return mk('div', 'skel-mrec',
      '<div class="skel-mrid"><span class="skel skel--avatar" style="width:46px;height:46px"></span>'
      + '<div class="skel-row__lines" style="gap:9px"><span class="skel skel--line" style="width:55%"></span>'
      + '<span class="skel skel--line" style="width:34%"></span></div></div>' + rows);
  }
  function rowsSkeleton(n) {                          /* generic icon + 2-line rows (agenda / work list) */
    var host = mk('div', 'skel-host');
    for (var i = 0; i < (n || 6); i++) {
      host.appendChild(mk('div', 'skel-row',
        '<span class="skel" style="width:34px;height:34px;border-radius:8px;flex:none"></span>'
        + '<div class="skel-row__lines"><span class="skel skel--line" style="width:' + LIST_W[i % LIST_W.length] + '"></span>'
        + '<span class="skel skel--line" style="width:' + LIST_W[(i + 2) % LIST_W.length] + '"></span></div>'));
    }
    return host;
  }
  function cardsBlock(n, h) {                         /* stacked card skeletons (non-grid gridview lists) */
    var host = mk('div', 'skel-host'); host.style.gap = '12px'; host.style.padding = '6px 0';
    for (var i = 0; i < (n || 5); i++) {
      host.appendChild(mk('section', 'card',
        '<div class="card__head"><span class="skel skel--line" style="width:150px;height:14px"></span></div>'
        + '<div class="card__body"><span class="skel" style="display:block;height:' + (h || 64) + 'px;border-radius:6px"></span></div>'));
    }
    return host;
  }
  function tilesSkeleton() {                          /* KPI tile rows (analytics / finance hubs) */
    function trow(n) {
      var r = mk('div', 'tiles');
      for (var i = 0; i < n; i++) r.appendChild(mk('section', 'tile',
        '<span class="skel skel--line" style="width:55%;height:11px"></span>'
        + '<span class="skel" style="display:block;height:30px;width:75%;margin-top:10px;border-radius:4px"></span>'));
      return r;
    }
    var w = mk('div'); w.appendChild(trow(4)); w.appendChild(trow(3)); return w;
  }
  function calSkeleton() {                            /* desktop month grid */
    var g = mk('div', 'cal__grid');
    for (var i = 0; i < 35; i++) {
      var c = mk('div');
      c.style.cssText = 'min-height:84px;border:1px solid var(--stroke,#edebe9);padding:8px;box-sizing:border-box';
      c.innerHTML = '<span class="skel" style="width:18px;height:14px;border-radius:3px"></span>';
      g.appendChild(c);
    }
    return g;
  }
  function forecastSkeleton() {                       /* mobile KPI grid + weighted-pipeline bars */
    var w = mk('div'), k = mk('div', 'm-kpis');
    for (var i = 0; i < 4; i++) k.appendChild(mk('div', 'm-kpi',
      '<span class="skel skel--line" style="width:50%;height:10px"></span>'
      + '<span class="skel" style="display:block;height:22px;width:70%;margin-top:8px;border-radius:4px"></span>'));
    w.appendChild(k);
    for (var j = 0; j < 4; j++) w.appendChild(mk('div', null,
      '<div style="padding:13px 16px;border-bottom:1px solid var(--stroke,#edebe9)">'
      + '<span class="skel skel--line" style="width:42%;height:11px"></span>'
      + '<span class="skel" style="display:block;height:10px;width:100%;margin-top:10px;border-radius:5px"></span></div>'));
    return w;
  }
  function statsSkeleton(real) {                      /* the stat strip above a grid (opportunities) */
    var n = real ? (real.querySelectorAll('.gridstats__item').length || 6) : 6;
    var w = mk('div', 'gridstats');
    for (var i = 0; i < n; i++) w.appendChild(mk('div', 'gridstats__item',
      '<span class="skel skel--line" style="width:84px;height:10px"></span>'
      + '<span class="skel skel--line" style="width:62px;height:17px;margin-top:7px"></span>'));
    return w;
  }
  function chartCardSkeleton() {                      /* the chart card above a grid */
    return mk('div', 'card', '<div style="padding:16px"><span class="skel" style="display:block;height:210px;border-radius:6px"></span></div>');
  }
  function mobileDashSkeleton() {                     /* mobile dashboard: KPI tiles + opportunity rows */
    var w = mk('div'), k = mk('div', 'm-kpis');
    for (var i = 0; i < 4; i++) k.appendChild(mk('div', 'm-kpi',
      '<span class="skel skel--line" style="width:55%;height:10px"></span>'
      + '<span class="skel" style="display:block;height:20px;width:70%;margin-top:8px;border-radius:4px"></span>'));
    w.appendChild(k);
    w.appendChild(mk('div', 'm-shead', '<span class="skel skel--line" style="width:150px;height:12px"></span>'));
    w.appendChild(rowsSkeleton(4));
    return w;
  }
  function fadeIn(elem) {
    if (REDUCE) return;
    elem.classList.add('skel-reveal');
    setTimeout(function () { elem.classList.remove('skel-reveal'); }, REVEAL + 40);
  }

  /* ---- run ---- */
  function run() {
    var mode = document.body.getAttribute('data-skeleton');
    if (mode === 'off') return;
    var hold = mode === 'hold';
    var swaps = [];                                  /* deferred reveal fns */

    function swapTbody(table) {
      var real = table.tBodies[0], sk = gridSkeleton(table);
      real.parentNode.insertBefore(sk, real); real.hidden = true;
      swaps.push(function () { sk.remove(); real.hidden = false; fadeIn(table); });
    }
    function swapNode(real, sk) {
      var prev = real.style.display;
      real.parentNode.insertBefore(sk, real); real.style.display = 'none';
      swaps.push(function () { sk.remove(); real.style.display = prev; fadeIn(real); });
    }
    function swapInside(host, sk, keepSel) {                /* hide children, show one skeleton */
      var hidden = [];
      [].slice.call(host.children).forEach(function (c) {
        if (keepSel && c.matches && c.matches(keepSel)) return;
        c.setAttribute('data-skh', c.style.display || ''); c.style.display = 'none'; hidden.push(c);
      });
      host.appendChild(sk);
      swaps.push(function () {
        sk.remove();
        hidden.forEach(function (c) { c.style.display = c.getAttribute('data-skh') || ''; c.removeAttribute('data-skh'); });
        fadeIn(host);
      });
    }
    function nonGridGridview() {                           /* a .gridview with no .grid table and not a form/search/empty */
      var gv = document.querySelector('.gridwrap .gridview');
      if (!gv || gv.querySelector('.set, .sr, .emptystate, table.grid')) return null;
      return gv;
    }
    function swapEachCard(scope) {                         /* skeleton each .card in place, keep headings/structure */
      [].slice.call(scope.querySelectorAll('.card')).forEach(function (c) {
        if (c.querySelector('.card')) return;              /* skip wrappers that contain nested cards */
        var sk = mk('section', 'card',
          '<div class="card__head"><span class="skel skel--line" style="width:55%;height:13px"></span></div>'
          + '<div class="card__body"><span class="skel" style="display:block;height:48px;border-radius:6px"></span></div>');
        sk.setAttribute('aria-hidden', 'true');
        c.parentNode.insertBefore(sk, c);
        c.setAttribute('data-skh', c.style.display || ''); c.style.display = 'none';
        swaps.push(function () { sk.remove(); c.style.display = c.getAttribute('data-skh') || ''; c.removeAttribute('data-skh'); fadeIn(c); });
      });
    }
    function swapCards(grid) {                              /* N skeleton cards in a card grid */
      var reals = [].slice.call(grid.children), n = reals.length || 4, made = [];
      reals.forEach(function (c) { c.setAttribute('data-skh', c.style.display || ''); c.style.display = 'none'; });
      for (var i = 0; i < n; i++) {
        var card = mk('section', 'home-card',
          '<div class="home-card__head"><span class="skel skel--line" style="width:120px;height:14px"></span></div>'
          + '<div class="home-card__body"><span class="skel" style="display:block;height:150px;border-radius:6px"></span></div>');
        card.setAttribute('aria-hidden', 'true'); grid.appendChild(card); made.push(card);
      }
      swaps.push(function () {
        made.forEach(function (m) { m.remove(); });
        reals.forEach(function (c) { c.style.display = c.getAttribute('data-skh') || ''; c.removeAttribute('data-skh'); });
        fadeIn(grid);
      });
    }

    var recInner = document.querySelector('main.record .record__inner, .record .record__inner');
    var listScroll = document.querySelector('.listpane__scroll');
    var table = document.querySelector('.gridwrap .grid, table.grid');
    var mList = document.querySelector('.m-reclist');
    var mBody = document.querySelector('.m-body');
    var mRecid = mBody ? mBody.querySelector('.m-recid') : null;
    var dashGrid = document.querySelector('.dash .home-grid');

    if (recInner) {                                  /* desktop master-detail record */
      if (listScroll) swapNode(listScroll, listSkeleton(7));
      swapInside(recInner, recordSkeleton());
    } else if (table && table.tBodies && table.tBodies.length) {
      swapTbody(table);                              /* grid list view */
      var gv = table.closest && table.closest('.gridview');    /* + stat strip / chart above the table */
      if (gv) {
        var gstats = gv.querySelector('.gridstats'); if (gstats) swapNode(gstats, statsSkeleton(gstats));
        var gchart = gv.querySelector('.card'); if (gchart) swapNode(gchart, chartCardSkeleton());
      }
    } else if (mBody && mBody.querySelector('.m-kpis') && mBody.querySelector('.m-reclist')) {
      swapInside(mBody, mobileDashSkeleton(), '.m-grabber');  /* mobile dashboard: KPIs + lists together */
    } else if (listScroll || mList) {
      swapNode(listScroll || mList, listSkeleton(8)); /* desktop list pane / mobile list */
    } else if (mRecid) {
      swapInside(mBody, mobileRecordSkeleton(), '.m-quickbar'); /* mobile record */
    } else if (dashGrid && dashGrid.children.length) {
      swapCards(dashGrid);                           /* dashboard card grid (static) */
    } else if (document.querySelector('.cal')) {
      swapInside(document.querySelector('.cal'), calSkeleton(), '.cal__head');        /* desktop calendar */
    } else if (document.querySelector('.dash .tiles')) {
      swapInside(document.querySelector('.dash'), tilesSkeleton(), '.dash__title');   /* analytics / finance KPI hub */
    } else if (!table && nonGridGridview()) {
      swapInside(nonGridGridview(), cardsBlock(5), '.gridview__title');               /* accelerator / inbox / notifications / warehouse */
    } else if (mBody && mBody.querySelector('.m-agenda')) {
      swapInside(mBody, rowsSkeleton(6), '.m-calbar, .m-grabber');                    /* mobile calendar agenda */
    } else if (mBody && mBody.querySelector('.m-wl')) {
      swapInside(mBody, rowsSkeleton(5), '.m-grabber');                               /* mobile accelerator work list */
    } else if (mBody && mBody.querySelector('.m-kpis')) {
      swapInside(mBody, forecastSkeleton(), '.m-grabber');                            /* mobile forecasts KPIs + bars */
    } else if (document.querySelector('.dash .card')) {
      swapEachCard(document.querySelector('.dash'));                                  /* card-grid content (reports / templates / resources) */
    } else {
      return;
    }

    if (hold || !swaps.length) return;
    function revealAll() { swaps.forEach(function (fn) { fn(); }); }
    if (REDUCE) { revealAll(); return; }
    setTimeout(revealAll, DELAY);
  }

  injectCSS();
  if (document.body) run();
  else document.addEventListener('DOMContentLoaded', run);
})();

/* ============================================================
   Phase 5 — load the shared unified navigation + area (app)
   switcher. Injected here so every page that already loads app.js
   gets the nav with zero per-file HTML edits. The src is derived
   from app.js's own <script src> so it resolves from /screens/
   (i.e. ../nav.js).
   ============================================================ */
(function () {
  'use strict';
  if (window.__bizNavInjected) return; window.__bizNavInjected = true;
  var s = document.querySelector('script[src*="app.js"]');
  var src = 'nav.js';
  if (s && s.getAttribute('src')) src = s.getAttribute('src').replace(/app\.js(\?[^"']*)?$/, 'nav.js');
  var n = document.createElement('script');
  n.src = src; n.defer = true;
  (document.head || document.documentElement).appendChild(n);
})();

/* ============================================================
   Phase 6 — INTERACTION PARITY layer (additive, self-contained).
   Brings the Fluent kit's screen interactions up to the SalesOS
   sf.js feature set, in Fluent styling:
     1. Column-sort indicator (arrow) — does NOT re-bind sorting
        (Phase 2/3 already sorts .grid thead th); only annotates.
     2. List-view switcher dropdown on .gridview__title ("… ▾").
     3. Row action menu (hover ⋯ + right-click) on .grid tbody tr.
     4. Command-bar overflow + record "More" actions menu.
     5. Global search flyout under the app-header .searchbox input
        (grouped Records / Lists / Suggestions; Esc/Enter wired).
     6. A shared menu/popover engine (anchor positioning, click-
        outside + Esc close, roving arrow-key focus).
   Everything is guarded so it no-ops when an element is absent,
   uses document-level delegation so it covers every screen, and
   injects its own minimal CSS in the kit's visual language
   (--accent, Fluent radii --r-md, depth --depth-8/16).
   ============================================================ */
(function () {
  'use strict';
  if (window.__bizParity) return; window.__bizParity = true;

  var D = document;
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function mk(tag, cls, html) { var e = D.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function toast(m, k) { if (window.bizToast) window.bizToast(m, k); }

  /* ---------- inject minimal CSS (Fluent language) ---------- */
  function injectCSS() {
    if (D.getElementById('biz-parity-style')) return;
    var css =
      /* shared popover menu */
      '.pv-menu{position:fixed;z-index:1200;min-width:200px;max-width:340px;padding:4px;'
        + 'background:var(--bg,#fff);border:1px solid var(--stroke,#edebe9);border-radius:var(--r-md,4px);'
        + 'box-shadow:var(--depth-16,0 6.4px 14.4px rgba(0,0,0,.13),0 1.2px 3.6px rgba(0,0,0,.11));'
        + 'font-family:var(--font,"Segoe UI",system-ui,sans-serif);font-size:var(--fs-body,14px);color:var(--text,#242424);'
        + 'opacity:0;transform:translateY(-4px);transition:opacity .12s var(--ease,ease),transform .12s var(--ease,ease)}'
      + '.pv-menu.open{opacity:1;transform:none}'
      + '.pv-menu__head{font-size:var(--fs-caption,12px);font-weight:var(--fw-semibold,600);color:var(--text-2,#605e5c);padding:8px 10px 4px}'
      + '.pv-menu__sep{height:1px;background:var(--stroke,#edebe9);margin:4px 0}'
      + '.pv-menu__item{display:flex;align-items:center;gap:10px;width:100%;text-align:left;'
        + 'padding:7px 10px;border:0;background:transparent;border-radius:var(--r-sm,2px);color:var(--text,#242424);'
        + 'font:inherit;cursor:pointer;white-space:nowrap}'
      + '.pv-menu__item:hover,.pv-menu__item.is-focus{background:var(--bg-hover,#f3f2f1)}'
      + '.pv-menu__item:focus{outline:none;background:var(--bg-hover,#f3f2f1)}'
      + '.pv-menu__item--danger{color:var(--danger,#d13438)}'
      + '.pv-menu__item .pv-ic{width:16px;height:16px;flex:none;color:var(--text-2,#605e5c)}'
      + '.pv-menu__item--danger .pv-ic{color:var(--danger,#d13438)}'
      + '.pv-menu__item .pv-ck{margin-left:auto;color:var(--accent,#0078d4);font-weight:600}'
      + '.pv-menu__item--add{color:var(--accent,#0078d4);font-weight:var(--fw-semibold,600)}'
      + '.pv-menu__item--add .pv-ic{color:var(--accent,#0078d4)}'
      /* sort indicator on grid headers */
      + '.grid thead th[data-sort]{color:var(--accent,#0078d4)}'
      + '.pv-sortmark{margin-left:4px;font-size:11px;color:var(--accent,#0078d4)}'
      + '.grid thead th{cursor:pointer;user-select:none}'
      /* row ⋯ affordance */
      + '.grid tbody tr{position:relative}'
      + '.pv-rowmenu{position:absolute;top:50%;right:6px;transform:translateY(-50%);width:24px;height:24px;'
        + 'display:none;align-items:center;justify-content:center;border:0;border-radius:var(--r-sm,2px);'
        + 'background:var(--bg,#fff);color:var(--text-2,#605e5c);cursor:pointer;box-shadow:var(--depth-4,0 1.6px 3.6px rgba(0,0,0,.13));'
        + 'font-size:16px;line-height:1}'
      + '.grid tbody tr:hover .pv-rowmenu{display:inline-flex}'
      + '.pv-rowmenu:hover{background:var(--bg-hover,#f3f2f1);color:var(--text,#242424)}'
      + '.grid tbody tr td:last-child{padding-right:34px}'
      /* global search flyout */
      + '.pv-search{position:fixed;z-index:1150;width:420px;max-width:92vw;'
        + 'background:var(--bg,#fff);border:1px solid var(--stroke,#edebe9);border-radius:var(--r-md,4px);'
        + 'box-shadow:var(--depth-16,0 6.4px 14.4px rgba(0,0,0,.13),0 1.2px 3.6px rgba(0,0,0,.11));'
        + 'font-family:var(--font,"Segoe UI",system-ui,sans-serif);color:var(--text,#242424);'
        + 'overflow:hidden;opacity:0;transform:translateY(-4px);transition:opacity .12s,transform .12s}'
      + '.pv-search.open{opacity:1;transform:none}'
      + '.pv-search__grp{font-size:var(--fs-caption,12px);font-weight:var(--fw-semibold,600);color:var(--text-2,#605e5c);padding:10px 14px 4px}'
      + '.pv-search__item{display:flex;align-items:center;gap:10px;width:100%;text-align:left;padding:8px 14px;'
        + 'border:0;background:transparent;color:var(--text,#242424);font:inherit;cursor:pointer}'
      + '.pv-search__item:hover,.pv-search__item.is-focus{background:var(--bg-hover,#f3f2f1)}'
      + '.pv-search__ic{width:28px;height:28px;border-radius:var(--r-sm,2px);flex:none;display:flex;align-items:center;'
        + 'justify-content:center;background:var(--accent-selected-bg,#eff6fc);color:var(--accent,#0078d4);font-size:13px;font-weight:600}'
      + '.pv-search__nm{font-size:var(--fs-body,14px);line-height:1.2}'
      + '.pv-search__sub{font-size:var(--fs-caption,12px);color:var(--text-2,#605e5c)}'
      + '.pv-search__sep{height:1px;background:var(--stroke,#edebe9);margin:4px 0}';
    var s = mk('style'); s.id = 'biz-parity-style'; s.textContent = css;
    (D.head || D.documentElement).appendChild(s);
  }

  /* ============================================================
     1) Shared menu / popover engine
     menuItems: array of { label, icon?(svg/text), onClick?(), kind?,
                check?, sep?(true -> separator), head?(true -> header) }
     ============================================================ */
  var curMenu = null;
  function closeMenu() {
    if (!curMenu) return;
    var m = curMenu; curMenu = null;
    m.classList.remove('open');
    var rf = m.__restoreFocus;
    setTimeout(function () { if (m.parentNode) m.parentNode.removeChild(m); }, 130);
    if (rf && rf.focus) { try { rf.focus(); } catch (e) {} }
  }
  function itemHTML(it) {
    if (it.sep) return '<div class="pv-menu__sep"></div>';
    if (it.head) return '<div class="pv-menu__head">' + esc(it.label) + '</div>';
    var ic = it.icon ? '<span class="pv-ic">' + it.icon + '</span>' : '';
    var ck = it.check ? '<span class="pv-ck">✓</span>' : '';
    var cls = 'pv-menu__item' + (it.kind === 'danger' ? ' pv-menu__item--danger' : '') + (it.kind === 'add' ? ' pv-menu__item--add' : '');
    return '<button class="' + cls + '" type="button" role="menuitem">' + ic + '<span>' + esc(it.label) + '</span>' + ck + '</button>';
  }
  function openMenu(anchor, items, key) {
    /* toggle off if same anchor re-clicked */
    if (curMenu && curMenu.__key === key) { closeMenu(); return; }
    closeMenu();
    var m = mk('div', 'pv-menu');
    m.setAttribute('role', 'menu');
    m.__key = key;
    m.__items = items;
    m.__restoreFocus = (anchor && anchor.focus) ? anchor : null;
    m.innerHTML = items.map(itemHTML).join('');
    D.body.appendChild(m);

    /* wire clicks */
    var btns = [].slice.call(m.querySelectorAll('.pv-menu__item'));
    var actionable = items.filter(function (it) { return !it.sep && !it.head; });
    btns.forEach(function (b, i) {
      b.addEventListener('click', function (ev) {
        ev.preventDefault();
        var it = actionable[i];
        closeMenu();
        if (it && typeof it.onClick === 'function') it.onClick();
      });
    });

    /* position under anchor, clamped to viewport */
    var r = (anchor && anchor.getBoundingClientRect) ? anchor.getBoundingClientRect() : { left: 8, bottom: 8, right: 8, width: 0 };
    var mw = m.offsetWidth || 220, mh = m.offsetHeight || 120;
    var left = Math.min(Math.max(8, r.left), window.innerWidth - mw - 8);
    var top = r.bottom + 4;
    if (top + mh > window.innerHeight - 8) top = Math.max(8, r.top - mh - 4);
    m.style.left = left + 'px';
    m.style.top = top + 'px';
    requestAnimationFrame(function () { m.classList.add('open'); });
    curMenu = m;

    /* roving focus */
    if (btns.length) { try { btns[0].classList.add('is-focus'); btns[0].focus(); } catch (e) {} }
    return m;
  }
  /* menu keyboard nav */
  D.addEventListener('keydown', function (e) {
    if (!curMenu) return;
    if (e.key === 'Escape') { e.preventDefault(); closeMenu(); return; }
    var btns = [].slice.call(curMenu.querySelectorAll('.pv-menu__item'));
    if (!btns.length) return;
    var idx = btns.indexOf(D.activeElement);
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      btns.forEach(function (b) { b.classList.remove('is-focus'); });
      idx = (e.key === 'ArrowDown') ? (idx + 1) % btns.length : (idx - 1 + btns.length) % btns.length;
      btns[idx].classList.add('is-focus');
      try { btns[idx].focus(); } catch (x) {}
    } else if (e.key === 'Enter' && idx > -1) {
      e.preventDefault(); btns[idx].click();
    } else if (e.key === 'Tab') { closeMenu(); }
  }, true);
  /* click-outside closes */
  D.addEventListener('mousedown', function (e) {
    if (curMenu && !e.target.closest('.pv-menu') && !e.target.closest('[data-pv-anchor]')) closeMenu();
  }, true);
  window.addEventListener('resize', closeMenu);
  window.addEventListener('scroll', function () { if (curMenu) closeMenu(); }, true);

  /* ============================================================
     2) Column-sort indicator
     Phase 2/3 already SORTS .grid thead th on click and stamps the
     th with data-sort="asc|desc". We do NOT re-bind sorting (avoids
     double-sort). We only paint a direction arrow after each click,
     in the bubbling phase so it runs after the sort handler.
     ============================================================ */
  function paintSortMarks(table) {
    if (!table) return;
    table.querySelectorAll('thead th').forEach(function (th) {
      var old = th.querySelector('.pv-sortmark'); if (old) old.remove();
      var dir = th.getAttribute('data-sort');
      if (dir === 'asc' || dir === 'desc') {
        var sp = mk('span', 'pv-sortmark', dir === 'asc' ? '▲' : '▼');
        th.appendChild(sp);
      }
    });
  }
  D.addEventListener('click', function (e) {
    var th = e.target.closest('.grid thead th');
    if (!th || th.classList.contains('check')) return;
    /* let Phase 2/3 update data-sort first, then mirror it visually */
    var table = th.closest('table');
    setTimeout(function () { paintSortMarks(table); }, 0);
  });

  /* ============================================================
     3) List-view switcher on .gridview__title
     ============================================================ */
  var ENTITY_VIEWS = {
    lead: ['My Open Leads', 'All Leads', 'Recently Viewed Leads', 'Closed Leads', 'Leads I Follow'],
    contact: ['My Active Contacts', 'All Contacts', 'Recently Viewed Contacts', 'Contacts I Follow'],
    account: ['My Active Accounts', 'All Accounts', 'Recently Viewed Accounts', 'Accounts I Follow'],
    opportunity: ['My Open Opportunities', 'All Opportunities', 'Closing This Month', 'Won Opportunities', 'Recently Viewed'],
    quote: ['My Quotes', 'All Quotes', 'Draft Quotes', 'Recently Viewed'],
    order: ['My Orders', 'All Orders', 'Open Orders', 'Recently Viewed'],
    invoice: ['My Invoices', 'All Invoices', 'Overdue Invoices', 'Recently Viewed'],
    product: ['Active Products', 'All Products', 'Recently Viewed'],
    'case': ['My Active Cases', 'All Cases', 'High Priority Cases', 'Recently Viewed']
  };
  function viewsForBody() {
    var ent = D.body.getAttribute('data-entity');
    return (ent && ENTITY_VIEWS[ent]) || ['My Open Records', 'All Records', 'Recently Viewed'];
  }
  function setGridTitle(titleEl, text) {
    /* preserve trailing chevron icon if present */
    var chev = titleEl.querySelector('.ico');
    titleEl.textContent = text + ' ';
    if (chev) titleEl.appendChild(chev);
    else {
      var sv = mk('span'); sv.innerHTML = ' ▾'; titleEl.appendChild(sv.firstChild);
    }
  }
  D.addEventListener('click', function (e) {
    var title = e.target.closest('.gridview__title');
    if (!title) return;
    e.preventDefault(); e.stopPropagation();
    title.setAttribute('data-pv-anchor', '1');
    var cur = (title.textContent || '').replace(/[▾▼⌄▾▼]/g, '').trim();
    var items = [{ head: true, label: 'List Views' }];
    viewsForBody().forEach(function (v) {
      items.push({
        label: v, check: (v === cur),
        onClick: function () { setGridTitle(title, v); toast('Showing "' + v + '"', 'info'); }
      });
    });
    items.push({ sep: true });
    items.push({ label: '+ New view', kind: 'add', onClick: function () { toast('New list view', 'info'); } });
    items.push({ label: 'Edit list filters', onClick: function () { toast('Edit filters', 'info'); } });
    openMenu(title, items, 'listview');
  });

  /* ============================================================
     4) Row action menu — injected ⋯ button (hover) + right-click
     ============================================================ */
  var ROW_ICONS = {
    edit: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" width="16" height="16"><path d="M4 20h4L19 9l-4-4L4 16v4z"/><path d="M14 6l4 4"/></svg>',
    assign: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" width="16" height="16"><circle cx="9" cy="8" r="3"/><path d="M3.5 19c0-3 2.5-5 5.5-5s5.5 2 5.5 5"/><path d="M17 8.5v5M14.5 11h5"/></svg>',
    del: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" width="16" height="16"><path d="M5 6.5h14M9.5 6.5V5h5v1.5M7 6.5l1 13h8l1-13"/></svg>'
  };
  function rowLabel(tr) {
    var a = tr.querySelector('a'); if (a && a.textContent.trim()) return a.textContent.trim();
    var cells = tr.querySelectorAll('td');
    for (var i = 0; i < cells.length; i++) { var t = cells[i].textContent.trim(); if (t) return t; }
    return 'record';
  }
  function rowMenuItems(tr) {
    var nm = rowLabel(tr);
    return [
      { label: 'Edit', icon: ROW_ICONS.edit, onClick: function () { toast('Editing ' + nm); } },
      { label: 'Assign', icon: ROW_ICONS.assign, onClick: function () { toast('Assignment saved'); } },
      { sep: true },
      { label: 'Delete', icon: ROW_ICONS.del, kind: 'danger', onClick: function () { if (window.confirm('Delete ' + nm + '?')) toast('Record deleted'); } }
    ];
  }
  /* inject ⋯ affordance into rows on hover (lazy, once per row) */
  D.addEventListener('mouseover', function (e) {
    var tr = e.target.closest('.grid tbody tr');
    if (!tr || tr.classList.contains('list-empty') || tr.__pvRow) return;
    tr.__pvRow = true;
    var btn = mk('button', 'pv-rowmenu', '⋯');
    btn.type = 'button';
    btn.setAttribute('aria-label', 'Row actions');
    btn.setAttribute('data-pv-anchor', '1');
    var last = tr.querySelector('td:last-child') || tr;
    last.appendChild(btn);
    btn.addEventListener('click', function (ev) {
      ev.preventDefault(); ev.stopPropagation();
      openMenu(btn, rowMenuItems(tr), 'row');
    });
  });
  /* right-click row -> same menu */
  D.addEventListener('contextmenu', function (e) {
    var tr = e.target.closest('.grid tbody tr');
    if (!tr || tr.classList.contains('list-empty')) return;
    if (e.target.closest('a, input, textarea, select')) return;
    e.preventDefault();
    var anchor = { getBoundingClientRect: function () { return { left: e.clientX, right: e.clientX, top: e.clientY, bottom: e.clientY, width: 0 }; } };
    openMenu(anchor, rowMenuItems(tr), 'rowctx');
  });

  /* ============================================================
     5) Command-bar overflow / record "More" actions menu
     Wires any trailing "⋯"/"More" affordance in a .cmdbar, and
     auto-injects an overflow ⋯ when the bar visibly overflows.
     ============================================================ */
  var SECONDARY_ACTIONS = ['Assign', 'Share', 'Run Report', 'Word Templates', 'Email a Link', 'Export to Excel', 'Add to Marketing List', 'Edit columns'];
  function cmdOverflowItems() {
    return SECONDARY_ACTIONS.map(function (a) {
      return { label: a, onClick: function () { toast(a, 'info'); } };
    });
  }
  function isMoreLabel(txt) {
    var t = (txt || '').replace(/\s+/g, ' ').trim().toLowerCase();
    return t === '⋯' || t === '⋯' || t === '...' || t === 'more' || t === 'more commands';
  }
  D.addEventListener('click', function (e) {
    var b = e.target.closest('.cmdbar button, .cmdbar a, [data-pv-overflow]');
    if (!b) return;
    if (b.hasAttribute('data-pv-overflow') || isMoreLabel(b.textContent) || b.getAttribute('aria-label') === 'More commands') {
      e.preventDefault(); e.stopPropagation();
      b.setAttribute('data-pv-anchor', '1');
      openMenu(b, cmdOverflowItems(), 'cmdmore');
    }
  });
  /* auto-inject overflow ⋯ when a cmdbar overflows its width */
  function ensureCmdOverflow() {
    D.querySelectorAll('.cmdbar').forEach(function (bar) {
      if (bar.__pvOverflowChecked) return;
      var overflowing = bar.scrollWidth > bar.clientWidth + 2;
      if (!overflowing) return;
      bar.__pvOverflowChecked = true;
      if (bar.querySelector('[data-pv-overflow]')) return;
      var btn = mk('button', 'btn btn--icon', '⋯');
      btn.type = 'button';
      btn.setAttribute('data-pv-overflow', '1');
      btn.setAttribute('aria-label', 'More commands');
      btn.style.flex = 'none';
      bar.appendChild(btn);
    });
  }

  /* ============================================================
     6) Global search flyout under the app-header search box.
     Scoped to a search input that is NOT the in-grid keyword
     filter (those .searchbox inputs live inside a .gridview and
     are handled by the Phase 2/3 row filter). Coexists with that
     filter without clashing.
     ============================================================ */
  var SAMPLE = {
    records: [
      { ic: 'RK', nm: 'Reuben Kidd', sub: 'Lead • Proseware', href: 'desktop-lead.html' },
      { ic: 'MK', nm: 'Mobile Klinik Edmonton', sub: 'Account • Retail', href: 'desktop-accounts.html' },
      { ic: 'NB', nm: 'New Business', sub: 'Opportunity • Qualify', href: 'desktop-grid.html' },
      { ic: 'JP', nm: 'Jabez Parker', sub: 'Lead • Trade Show', href: 'desktop-lead.html' }
    ],
    lists: [
      { nm: 'My Open Leads', sub: 'Leads list view', href: 'desktop-leads.html' },
      { nm: 'My Open Opportunities', sub: 'Opportunities list view', href: 'desktop-grid.html' },
      { nm: 'Active Accounts', sub: 'Accounts list view', href: 'desktop-accounts.html' }
    ],
    suggestions: ['leads created this week', 'opportunities closing this month', 'accounts in retail']
  };
  function isAppSearch(input) {
    var box = input.closest('.searchbox');
    if (!box) return false;
    if (input.hasAttribute('data-pv-global')) return true;
    /* the grid keyword filter lives inside the gridview header — skip those */
    if (input.closest('.gridview, .gridwrap, .grid')) return false;
    /* the list-pane filter is also a row filter — skip */
    if (input.closest('.listpane')) return false;
    return true;
  }
  var searchPanel = null;
  function closeSearchPanel() {
    if (!searchPanel) return;
    var p = searchPanel; searchPanel = null;
    p.classList.remove('open');
    setTimeout(function () { if (p.parentNode) p.parentNode.removeChild(p); }, 130);
  }
  function searchHTML(q) {
    q = (q || '').trim().toLowerCase();
    function match(s) { return !q || s.toLowerCase().indexOf(q) > -1; }
    var h = '';
    if (q) {
      h += '<button class="pv-search__item" data-go="1"><span class="pv-search__ic">⌕</span>'
        + '<span><span class="pv-search__nm">Search "' + esc(q) + '"</span>'
        + '<span class="pv-search__sub">See all results</span></span></button><div class="pv-search__sep"></div>';
    }
    var recs = SAMPLE.records.filter(function (r) { return match(r.nm + ' ' + r.sub); });
    if (recs.length) {
      h += '<div class="pv-search__grp">Records</div>';
      recs.forEach(function (r) {
        h += '<a class="pv-search__item" href="' + r.href + '"><span class="pv-search__ic">' + esc(r.ic) + '</span>'
          + '<span><span class="pv-search__nm">' + esc(r.nm) + '</span><span class="pv-search__sub">' + esc(r.sub) + '</span></span></a>';
      });
    }
    var lists = SAMPLE.lists.filter(function (l) { return match(l.nm + ' ' + l.sub); });
    if (lists.length) {
      h += '<div class="pv-search__grp">Lists</div>';
      lists.forEach(function (l) {
        h += '<a class="pv-search__item" href="' + l.href + '"><span class="pv-search__ic">≡</span>'
          + '<span><span class="pv-search__nm">' + esc(l.nm) + '</span><span class="pv-search__sub">' + esc(l.sub) + '</span></span></a>';
      });
    }
    if (!q) {
      h += '<div class="pv-search__grp">Suggestions</div>';
      SAMPLE.suggestions.forEach(function (s) {
        h += '<button class="pv-search__item" data-fill="' + esc(s) + '"><span class="pv-search__ic">⌕</span>'
          + '<span class="pv-search__nm">' + esc(s) + '</span></button>';
      });
    }
    if (!h) h = '<div class="pv-search__grp">No matches</div>';
    return h;
  }
  function positionSearch(p, input) {
    var box = input.closest('.searchbox') || input;
    var r = box.getBoundingClientRect();
    var pw = p.offsetWidth || 420;
    p.style.left = Math.min(Math.max(8, r.left), window.innerWidth - pw - 8) + 'px';
    p.style.top = (r.bottom + 4) + 'px';
    p.style.width = Math.max(r.width, 320) + 'px';
  }
  function openSearch(input) {
    if (!searchPanel) {
      searchPanel = mk('div', 'pv-search');
      D.body.appendChild(searchPanel);
      searchPanel.addEventListener('mousedown', function (ev) {
        /* keep focus on input for keyboard flow unless it's a link */
        if (!ev.target.closest('a')) ev.preventDefault();
      });
      searchPanel.addEventListener('click', function (ev) {
        var fill = ev.target.closest('[data-fill]');
        if (fill) { input.value = fill.getAttribute('data-fill'); searchPanel.innerHTML = searchHTML(input.value); positionSearch(searchPanel, input); input.focus(); return; }
        var go = ev.target.closest('[data-go]');
        if (go) { closeSearchPanel(); toast('Searching "' + input.value.trim() + '"', 'info'); return; }
      });
    }
    searchPanel.__input = input;
    searchPanel.innerHTML = searchHTML(input.value);
    positionSearch(searchPanel, input);
    requestAnimationFrame(function () { if (searchPanel) searchPanel.classList.add('open'); });
  }
  D.addEventListener('focusin', function (e) {
    var input = e.target.closest('.searchbox input');
    if (input && isAppSearch(input)) openSearch(input);
  });
  D.addEventListener('input', function (e) {
    var input = e.target.closest('.searchbox input');
    if (!input || !isAppSearch(input)) return;
    if (!searchPanel) openSearch(input);
    else { searchPanel.innerHTML = searchHTML(input.value); positionSearch(searchPanel, input); }
  });
  D.addEventListener('keydown', function (e) {
    var input = e.target.closest('.searchbox input');
    if (!input || !isAppSearch(input)) return;
    if (e.key === 'Escape') { closeSearchPanel(); input.blur(); }
    else if (e.key === 'Enter' && input.value.trim()) { closeSearchPanel(); toast('Searching "' + input.value.trim() + '"', 'info'); }
  });
  D.addEventListener('mousedown', function (e) {
    if (searchPanel && !e.target.closest('.pv-search') && !e.target.closest('.searchbox')) closeSearchPanel();
  }, true);

  /* ---------- boot ---------- */
  function boot() {
    injectCSS();
    /* annotate any pre-sorted headers on load */
    D.querySelectorAll('.grid').forEach(paintSortMarks);
    ensureCmdOverflow();
    window.addEventListener('resize', function () {
      D.querySelectorAll('.cmdbar').forEach(function (b) { b.__pvOverflowChecked = false; });
      ensureCmdOverflow();
    });
  }
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', boot); else boot();
})();

/* self-load avatars/logos module (parity with SalesOS) */
(function(){if(window.__osAvatars)return;var s=document.createElement("script");s.src="../avatars.js";(document.head||document.documentElement).appendChild(s);})();

/* self-load persistent nav-collapse module */
(function(){if(window.__navMini)return;var s=document.createElement("script");s.src="../nav-collapse.js";(document.head||document.documentElement).appendChild(s);})();

/* self-load premium table-cells module */
(function(){if(window.__tcCells)return;var s=document.createElement("script");s.src="../table-cells.js";(document.head||document.documentElement).appendChild(s);})();
