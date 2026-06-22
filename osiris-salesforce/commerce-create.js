/* ============================================================
   osiris-salesforce — Commerce create flows (shared).
   Makes the Commerce console interactive: the "New Rule"
   (Product Curation) and "New Payment Link" buttons open a
   real SalesOS create dialog; saved records append to the table,
   update the count, hide the empty state, and persist to
   localStorage (demo) so they survive reload.

   Auto-wires from <body data-cc-active="…">. Include AFTER
   commerce-console.js:
     <script src="../commerce-console.js" defer></script>
     <script src="../commerce-create.js" defer></script>
   ZERO edits to sf.js/slds.css. ============================================================ */
(function () {
  'use strict';
  if (window.__ccCreate) return; window.__ccCreate = true;

  var CSS = ''
    + '.ccm-scrim{position:fixed;inset:0;z-index:200;background:rgba(0,0,0,.4);display:flex;align-items:flex-start;justify-content:center;padding:64px 16px;overflow:auto}'
    + '.ccm-dialog{width:560px;max-width:100%;background:var(--sf-card);border-radius:var(--sf-radius-lg);box-shadow:var(--sf-shadow-pop);display:flex;flex-direction:column;overflow:hidden}'
    + '.ccm-head{display:flex;align-items:center;gap:10px;padding:14px 18px;border-bottom:1px solid var(--sf-border)}'
    + '.ccm-head__title{font-size:16px;font-weight:700}'
    + '.ccm-x{margin-left:auto;width:30px;height:30px;border:0;background:transparent;border-radius:var(--sf-radius);color:var(--sf-text-weak);display:flex;align-items:center;justify-content:center;cursor:pointer}'
    + '.ccm-x:hover{background:var(--sf-row-hover);color:var(--sf-text)}.ccm-x .i{width:16px;height:16px}'
    + '.ccm-body{padding:18px;display:grid;grid-template-columns:1fr 1fr;gap:14px}'
    + '.ccm-field{display:flex;flex-direction:column;gap:4px;min-width:0}'
    + '.ccm-field--full{grid-column:1 / -1}'
    + '.ccm-label{font-size:12px;font-weight:700;color:var(--sf-text-weak)}'
    + '.ccm-label .req{color:#ba0517;margin-left:2px}'
    + '.ccm-input,.ccm-select{height:32px;padding:0 10px;border:1px solid var(--sf-border-strong);border-radius:var(--sf-radius);'
    + 'background:var(--sf-card);font:inherit;font-size:13px;color:var(--sf-text);min-width:0}'
    + '.ccm-input:focus,.ccm-select:focus{outline:none;border-color:var(--sf-brand);box-shadow:0 0 0 1px var(--sf-brand)}'
    + '.ccm-input.is-err{border-color:#ba0517;box-shadow:0 0 0 1px #ba0517}'
    + '.ccm-err{font-size:12px;color:#ba0517;display:none}.ccm-err.show{display:block}'
    + '.ccm-foot{display:flex;justify-content:flex-end;gap:8px;padding:12px 18px;border-top:1px solid var(--sf-border);background:var(--sf-bg)}'
    + '.ccm-toast{position:fixed;left:50%;bottom:28px;transform:translateX(-50%);z-index:210;background:#032d60;color:#fff;'
    + 'font-size:13px;padding:10px 16px;border-radius:var(--sf-radius);box-shadow:var(--sf-shadow-pop);opacity:0;transition:opacity .15s,transform .15s}'
    + '.ccm-toast.show{opacity:1;transform:translateX(-50%) translateY(-4px)}';

  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function load(key) { try { return JSON.parse(localStorage.getItem(key) || '[]'); } catch (e) { return []; } }
  function save(key, arr) { try { localStorage.setItem(key, JSON.stringify(arr)); } catch (e) {} }

  function toast(msg) {
    var t = document.getElementById('ccmToast');
    if (!t) { t = el('div', 'ccm-toast'); t.id = 'ccmToast'; document.body.appendChild(t); }
    t.textContent = msg; t.classList.add('show');
    setTimeout(function () { t.classList.remove('show'); }, 2200);
  }

  /* generic create dialog: fields -> object via onSubmit */
  function openModal(opts) {
    var scrim = el('div', 'ccm-scrim');
    var fieldsHTML = opts.fields.map(function (f) {
      var full = f.full ? ' ccm-field--full' : '';
      var ctl;
      if (f.type === 'select') {
        ctl = '<select class="ccm-select" data-k="' + f.name + '">' + f.options.map(function (o) {
          return '<option' + (o === f.value ? ' selected' : '') + '>' + esc(o) + '</option>';
        }).join('') + '</select>';
      } else {
        ctl = '<input class="ccm-input" type="' + (f.type || 'text') + '" data-k="' + f.name + '"'
          + (f.placeholder ? ' placeholder="' + esc(f.placeholder) + '"' : '')
          + (f.value != null ? ' value="' + esc(f.value) + '"' : '')
          + (f.step ? ' step="' + f.step + '"' : '') + '>';
      }
      return '<div class="ccm-field' + full + '">'
        + '<label class="ccm-label">' + esc(f.label) + (f.required ? '<span class="req">*</span>' : '') + '</label>'
        + ctl + '<div class="ccm-err">Complete this field.</div></div>';
    }).join('');

    scrim.innerHTML = '<div class="ccm-dialog" role="dialog" aria-modal="true" aria-label="' + esc(opts.title) + '">'
      + '<div class="ccm-head"><span class="ccm-head__title">' + esc(opts.title) + '</span>'
      + '<button class="ccm-x" data-close aria-label="Close"><svg class="i" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>'
      + '<div class="ccm-body">' + fieldsHTML + '</div>'
      + '<div class="ccm-foot"><button class="sf-btn" data-close>Cancel</button>'
      + '<button class="sf-btn sf-btn--brand" data-save>' + esc(opts.saveLabel || 'Save') + '</button></div></div>';
    document.body.appendChild(scrim);

    var first = scrim.querySelector('.ccm-input,.ccm-select'); if (first) first.focus();

    function close() { scrim.remove(); document.removeEventListener('keydown', onKey); }
    function onKey(e) { if (e.key === 'Escape') close(); else if (e.key === 'Enter' && e.target.tagName !== 'SELECT') { e.preventDefault(); doSave(); } }
    document.addEventListener('keydown', onKey);

    function doSave() {
      var data = {}, ok = true;
      opts.fields.forEach(function (f) {
        var ctl = scrim.querySelector('[data-k="' + f.name + '"]');
        var v = (ctl.value || '').trim(); data[f.name] = v;
        var err = ctl.parentNode.querySelector('.ccm-err');
        if (f.required && !v) { ok = false; ctl.classList.add('is-err'); err.classList.add('show'); }
        else { ctl.classList.remove('is-err'); err.classList.remove('show'); }
      });
      if (!ok) { var bad = scrim.querySelector('.is-err'); if (bad) bad.focus(); return; }
      opts.onSubmit(data); close();
    }

    scrim.addEventListener('click', function (e) {
      if (e.target === scrim || e.target.closest('[data-close]')) close();
      else if (e.target.closest('[data-save]')) doSave();
    });
    scrim.addEventListener('input', function (e) {
      var ctl = e.target.closest('.is-err'); if (ctl) { ctl.classList.remove('is-err'); ctl.parentNode.querySelector('.ccm-err').classList.remove('show'); }
    });
  }

  /* ---------- shared row bits ---------- */
  function rowMenuCell() {
    return '<td><button class="sf-btn sf-btn--icon sf-rowmenu" aria-label="Row actions"><svg class="i" viewBox="0 0 24 24">'
      + '<circle cx="5" cy="12" r="1.6" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.6" fill="currentColor" stroke="none"/>'
      + '<circle cx="19" cy="12" r="1.6" fill="currentColor" stroke="none"/></svg></button></td>';
  }
  function setCount(n) { var m = document.querySelector('.cc-meta'); if (m) m.textContent = n + (n === 1 ? ' item' : ' items'); }
  function ensureTbody(table) { var tb = table.tBodies[0]; if (!tb) { tb = document.createElement('tbody'); table.appendChild(tb); } return tb; }
  function today() { var d = new Date(); function p(n){return ('0'+n).slice(-2);} return p(d.getDate()) + '/' + p(d.getMonth()+1) + '/' + d.getFullYear(); }

  /* ---------- Product Curation: New Rule ---------- */
  var RULES_KEY = 'cc.curation.rules';
  function ruleRow(r) {
    return '<tr>'
      + '<td><a href="#">' + esc(r.name) + '</a></td>'
      + '<td>' + esc(r.type) + '</td>'
      + '<td>' + esc(r.target) + '</td>'
      + '<td>' + esc(r.action) + '</td>'
      + '<td>' + esc(r.score || '—') + '</td>'
      + '<td>' + esc(r.start || '—') + '</td>'
      + '<td>' + esc(r.end || '—') + '</td>'
      + rowMenuCell() + '</tr>';
  }
  function wireCuration() {
    var table = document.querySelector('.cc-table'); if (!table) return;
    var empty = document.querySelector('.cc-empty');
    var tb = ensureTbody(table);
    var rules = load(RULES_KEY);
    function render() {
      tb.innerHTML = rules.map(ruleRow).join('');
      if (empty) empty.style.display = rules.length ? 'none' : '';
      setCount(rules.length);
    }
    render();
    var btn = [].slice.call(document.querySelectorAll('.cc-head__actions .sf-btn'))
      .filter(function (b) { return /new rule/i.test(b.textContent); })[0];
    if (btn) btn.addEventListener('click', function () {
      openModal({
        title: 'New Product Curation Rule', saveLabel: 'Save',
        fields: [
          { name: 'name', label: 'Rule Name', type: 'text', required: true, placeholder: 'e.g. Boost summer collection', full: true },
          { name: 'type', label: 'Type', type: 'select', options: ['Category Page', 'Search Results'] },
          { name: 'target', label: 'Target', type: 'text', required: true, placeholder: 'Category or search term' },
          { name: 'action', label: 'Action', type: 'select', options: ['Boost', 'Bury', 'Pin to Top', 'Pin to Bottom'] },
          { name: 'score', label: 'Score', type: 'number', value: '50', step: '1' },
          { name: 'start', label: 'Start Date', type: 'date' },
          { name: 'end', label: 'End Date', type: 'date' }
        ],
        onSubmit: function (d) { rules.unshift(d); save(RULES_KEY, rules); render(); toast('Rule "' + d.name + '" created.'); }
      });
    });
  }

  /* ---------- Payment Links: New Payment Link ---------- */
  var LINKS_KEY = 'cc.payment.links';
  function linkSlug() { return 'pay.osiris.one/' + Math.random().toString(36).slice(2, 8); }
  function copyBtn() {
    return '<button class="pl-copy" title="Copy link"><svg class="i" viewBox="0 0 24 24"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h8"/></svg></button>';
  }
  function linkRow(r) {
    var amt = '$' + Number(r.amount || 0).toFixed(2);
    return '<tr>'
      + '<td><a href="#">' + esc(r.name) + '</a></td>'
      + '<td><span class="pl-pill pl-pill--active">Active</span></td>'
      + '<td class="num">' + amt + '</td>'
      + '<td>' + esc(r.created) + '</td>'
      + '<td><span class="pl-link">' + esc(r.link) + copyBtn() + '</span></td>'
      + rowMenuCell() + '</tr>';
  }
  function wirePaymentLinks() {
    var table = document.querySelector('.cc-table'); if (!table) return;
    var tb = ensureTbody(table);
    var sampleCount = tb.querySelectorAll('tr').length; // keep the 3 seeded rows
    var links = load(LINKS_KEY);
    function render() {
      // re-render only the user-added rows, preserving the seeded sample rows
      [].slice.call(tb.querySelectorAll('tr[data-user]')).forEach(function (r) { r.remove(); });
      var frag = document.createElement('tbody'); frag.innerHTML = links.map(linkRow).join('');
      [].slice.call(frag.children).forEach(function (tr) { tr.setAttribute('data-user', '1'); tb.insertBefore(tr, tb.firstChild); });
      setCount(sampleCount + links.length);
    }
    render();
    var btn = [].slice.call(document.querySelectorAll('.cc-head__actions .sf-btn'))
      .filter(function (b) { return /new payment link/i.test(b.textContent); })[0];
    if (btn) btn.addEventListener('click', function () {
      openModal({
        title: 'New Payment Link', saveLabel: 'Create',
        fields: [
          { name: 'name', label: 'Name', type: 'text', required: true, placeholder: 'e.g. Invoice 1043', full: true },
          { name: 'amount', label: 'Amount (USD)', type: 'number', required: true, placeholder: '0.00', step: '0.01' }
        ],
        onSubmit: function (d) {
          d.created = today(); d.link = linkSlug();
          links.unshift(d); save(LINKS_KEY, links); render(); toast('Payment link "' + d.name + '" created.');
        }
      });
    });
  }

  function boot() {
    var st = el('style'); st.textContent = CSS; document.head.appendChild(st);
    var active = document.body.getAttribute('data-cc-active');
    if (active === 'curation') wireCuration();
    else if (active === 'payment-links') wirePaymentLinks();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
