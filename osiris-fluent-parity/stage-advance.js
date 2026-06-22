/* ============================================================
   Guided stage advance — when a deal's Stage (or a lead's pipeline
   status) is changed, ask what NEW INFORMATION advanced it: what
   moved it forward (a call, a demo, a product added…) plus the
   key fields for that stage. Mirrors D365/Salesforce "Path guidance"
   + stage gating.

   Self-contained, lock-safe: self-loaded by table-cells.js; exposes
   window.osStageAdvance.open(opts). table-cells calls it when a
   pipeline Stage/Lead-Status cell changes. The dialog GATES the
   change: Save & advance → opts.apply(); Cancel → opts.cancel().
   Captured info is logged to localStorage['osiris.stagelog.v1'].
   Works in both kits (theme via --sf-* / --accent fallbacks).
   ============================================================ */
(function () {
  'use strict';
  if (window.__stageAdv) return; window.__stageAdv = true;

  /* ---------------- config ---------------- */
  var ACT = ['Call', 'Email', 'Meeting', 'Demo', 'Quote sent', 'Proposal sent', 'Product added', 'Site visit', 'Contract sent'];
  function F(k, label, type, extra) { var o = { k: k, label: label, type: type }; if (extra) for (var x in extra) o[x] = extra[x]; return o; }

  // matched by keyword so both vocabularies hit (SalesOS Prospecting…Closed Won/Lost, Fluent Qualify…Close)
  var STAGE = [
    [/prospect/, { guide: 'Confirm there is a real opportunity — pin down the need and who you are working with.', fields: [F('need', 'Primary need / pain', 'text'), F('contact', 'Main contact / champion', 'text')] }],
    [/clos.*won|^won$|\bwon\b/, { guide: 'Capture what you sold so the win is on record.', fields: [F('amount', 'Final amount', 'number'), F('products', 'Products sold', 'text', { placeholder: 'e.g. iPads 579th ×40, AppleCare ×40' }), F('winreason', 'Primary win reason', 'chips', { options: ['Price', 'Product fit', 'Relationship', 'Timing', 'Service'] })] }],
    [/clos.*lost|^lost$|\blost\b/, { guide: 'Record why so the team learns from it.', fields: [F('lostreason', 'Primary loss reason', 'chips', { options: ['Price', 'Lost to competitor', 'No budget', 'No decision', 'Bad timing', 'Feature gap'] }), F('competitor', 'Competitor (if any)', 'text')] }],
    [/qualif/, { guide: 'Validate budget, authority, need and timeline before investing more.', fields: [F('budget', 'Budget confirmed?', 'chips', { options: ['Yes', 'No', 'Unknown'] }), F('dm', 'Decision maker', 'text'), F('timeline', 'Expected timeline', 'text')] }],
    [/develop/, { guide: 'Shape the solution and line up the stakeholders.', fields: [F('solution', 'Solution / products in scope', 'text', { placeholder: 'e.g. iPads 579th, AppleCare' }), F('stakeholders', 'Stakeholders engaged', 'text')] }],
    [/propos/, { guide: 'Put a concrete offer in front of the buyer.', fields: [F('products', 'Products / services proposed', 'text', { placeholder: 'e.g. iPads 579th ×40' }), F('amount', 'Quote / proposal amount', 'number')] }],
    [/negoti/, { guide: 'Work through objections, pricing and terms.', fields: [F('objection', 'Key objection / competitor', 'text'), F('discount', 'Discount requested (%)', 'number')] }],
    [/clos/, { guide: 'Lock the verbal yes and a firm close date.', fields: [F('closedate', 'Expected close date', 'date'), F('amount', 'Final amount', 'number')] }]
  ];
  var LEAD = {
    'new': { guide: 'A fresh lead — start the first touch.', fields: [F('source', 'Lead source', 'text')] },
    'contacted': { guide: 'Log how you reached out.', fields: [F('how', 'How did you reach them?', 'chips', { options: ['Call', 'Email', 'LinkedIn', 'Referral', 'Event'] })] },
    'working': { guide: 'Keep momentum — set the next step.', fields: [F('next', 'Next step', 'text'), F('when', 'When', 'date')] },
    'nurturing': { guide: 'Not ready yet — schedule a follow-up.', fields: [F('followup', 'Follow up on', 'date'), F('why', 'Why nurturing?', 'text')] },
    'qualified': { guide: 'Ready to become an opportunity.', fields: [F('value', 'Estimated value', 'number'), F('need', 'Confirmed need', 'text')] },
    'unqualified': { guide: 'Record why so the list stays clean.', fields: [F('reason', 'Reason', 'chips', { options: ['No budget', 'No need', 'Wrong fit', 'No response', 'Duplicate'] })] },
    'not qualified': { guide: 'Record why so the list stays clean.', fields: [F('reason', 'Reason', 'chips', { options: ['No budget', 'No need', 'Wrong fit', 'No response', 'Duplicate'] })] }
  };
  var GENERIC = { guide: 'What new information advanced this?', fields: [] };

  function cfgFor(keyType, to) {
    var t = (to || '').toLowerCase().trim();
    if (keyType === 'lead status' || keyType === 'status') { if (LEAD[t]) return LEAD[t]; }
    for (var i = 0; i < STAGE.length; i++) { if (STAGE[i][0].test(t)) return STAGE[i][1]; }
    return GENERIC;
  }

  /* ---------------- styles ---------------- */
  var V = 'var(--sf-brand,var(--accent,#0078d4))', CARD = 'var(--sf-card,var(--bg,#fff))',
    TXT = 'var(--sf-text,var(--text,#1f2937))', TXT2 = 'var(--sf-text-weak,var(--text-2,#6b7280))',
    BORD = 'var(--sf-border,var(--stroke,#e5e7eb))';
  var css = [
    '.sa-ov{position:fixed;inset:0;background:rgba(15,23,42,.42);display:flex;align-items:center;justify-content:center;z-index:9000;opacity:0;transition:opacity .14s ease;padding:20px;font-family:inherit}',
    '.sa-ov.show{opacity:1}',
    '.sa-modal{width:470px;max-width:100%;max-height:88vh;overflow:auto;background:' + CARD + ';color:' + TXT + ';border-radius:14px;box-shadow:0 24px 64px rgba(0,0,0,.32);transform:translateY(8px) scale(.985);transition:transform .16s ease}',
    '.sa-ov.show .sa-modal{transform:none}',
    '.sa-hd{padding:18px 20px 14px;border-bottom:1px solid ' + BORD + '}',
    '.sa-hd__t{font-size:16px;font-weight:700;display:flex;align-items:center;gap:9px}',
    '.sa-hd__ic{width:28px;height:28px;border-radius:8px;background:' + V + ';color:#fff;display:flex;align-items:center;justify-content:center;flex:none}',
    '.sa-hd__ic svg{width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}',
    '.sa-flow{margin-top:11px;display:flex;align-items:center;gap:8px;font-size:13px;flex-wrap:wrap}',
    '.sa-pill{padding:3px 11px;border-radius:999px;font-size:12px;font-weight:600;white-space:nowrap}',
    '.sa-pill--from{background:rgba(107,114,128,.14);color:' + TXT2 + '}',
    '.sa-pill--to{background:rgba(0,120,212,.12);color:' + V + '}',
    '.sa-arrow{color:' + TXT2 + ';font-size:15px}',
    '.sa-bd{padding:16px 20px}',
    '.sa-guide{display:flex;gap:9px;background:rgba(0,120,212,.06);border:1px solid rgba(0,120,212,.16);border-radius:9px;padding:10px 12px;font-size:13px;color:' + TXT + ';line-height:1.45;margin-bottom:16px}',
    '.sa-guide svg{width:16px;height:16px;flex:none;color:' + V + ';margin-top:1px;fill:none;stroke:currentColor;stroke-width:2}',
    '.sa-grp{margin-bottom:15px}',
    '.sa-lbl{font-size:12px;font-weight:600;color:' + TXT2 + ';margin:0 0 7px;display:block}',
    '.sa-chips{display:flex;flex-wrap:wrap;gap:7px}',
    '.sa-chip{padding:6px 12px;border:1px solid ' + BORD + ';border-radius:999px;background:' + CARD + ';color:' + TXT + ';font-size:12.5px;font-weight:500;cursor:pointer;transition:background .12s ease,border-color .12s ease,color .12s ease;user-select:none}',
    '.sa-chip:hover{border-color:' + V + '}',
    '.sa-chip.on{background:' + V + ';border-color:' + V + ';color:#fff}',
    '.sa-in,.sa-ta{width:100%;box-sizing:border-box;border:1px solid ' + BORD + ';border-radius:8px;padding:8px 10px;font:inherit;color:' + TXT + ';background:' + CARD + ';outline:none}',
    '.sa-in:focus,.sa-ta:focus{border-color:' + V + ';box-shadow:0 0 0 3px rgba(0,120,212,.16)}',
    '.sa-ta{min-height:62px;resize:vertical}',
    '.sa-ft{display:flex;justify-content:flex-end;gap:10px;padding:14px 20px 18px;border-top:1px solid ' + BORD + '}',
    '.sa-btn{padding:9px 16px;border-radius:8px;font:inherit;font-weight:600;cursor:pointer;border:1px solid ' + BORD + ';background:' + CARD + ';color:' + TXT + '}',
    '.sa-btn:hover{background:rgba(0,0,0,.04)}',
    '.sa-btn--p{background:' + V + ';border-color:' + V + ';color:#fff}',
    '.sa-btn--p:hover{filter:brightness(1.07)}',
    '.sa-toast{position:fixed;left:50%;bottom:26px;transform:translateX(-50%) translateY(10px);background:#0f172a;color:#fff;padding:11px 16px;border-radius:10px;font-size:13px;box-shadow:0 10px 30px rgba(0,0,0,.3);z-index:9100;opacity:0;transition:opacity .2s ease,transform .2s ease;max-width:90vw}',
    '.sa-toast.show{opacity:1;transform:translateX(-50%)}'
  ].join('');
  var st = document.createElement('style'); st.textContent = css; (document.head || document.documentElement).appendChild(st);

  /* ---------------- build ---------------- */
  var ICON_HD = '<svg viewBox="0 0 24 24"><path d="M3 17l6-6 4 4 7-7"/><path d="M14 7h7v7"/></svg>';
  var ICON_GUIDE = '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 16v-4"/><path d="M12 8h.01"/></svg>';
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }

  function fieldNode(f) {
    var wrap = el('div', 'sa-grp');
    wrap.appendChild(el('label', 'sa-lbl', f.label));
    if (f.type === 'chips') {
      var cs = el('div', 'sa-chips sa-chipset'); cs.setAttribute('data-fk', f.k);
      f.options.forEach(function (o) {
        var c = el('div', 'sa-chip', o);
        c.addEventListener('click', function () { [].forEach.call(cs.children, function (x) { x.classList.remove('on'); }); c.classList.add('on'); });
        cs.appendChild(c);
      });
      wrap.appendChild(cs);
    } else if (f.type === 'textarea') {
      var ta = el('textarea', 'sa-in'); ta.setAttribute('data-fk', f.k); if (f.placeholder) ta.placeholder = f.placeholder; wrap.appendChild(ta);
    } else {
      var inp = el('input', 'sa-in'); inp.setAttribute('data-fk', f.k);
      inp.type = (f.type === 'number' ? 'number' : (f.type === 'date' ? 'date' : 'text'));
      if (f.placeholder) inp.placeholder = f.placeholder; wrap.appendChild(inp);
    }
    return wrap;
  }

  function collect(modal) {
    var acts = [].map.call(modal.querySelectorAll('.sa-act.on'), function (c) { return c.textContent; });
    var fields = {};
    [].forEach.call(modal.querySelectorAll('[data-fk]'), function (e) {
      var k = e.getAttribute('data-fk');
      if (e.classList.contains('sa-chipset')) { var on = e.querySelector('.sa-chip.on'); if (on) fields[k] = on.textContent; }
      else if (e.value) fields[k] = e.value;
    });
    var nt = modal.querySelector('.sa-notes');
    return { activities: acts, fields: fields, notes: nt ? nt.value.trim() : '' };
  }

  function toast(msg) {
    var old = document.querySelector('.sa-toast'); if (old) old.remove();
    var t = el('div', 'sa-toast', msg); document.body.appendChild(t);
    requestAnimationFrame(function () { t.classList.add('show'); });
    setTimeout(function () { t.classList.remove('show'); setTimeout(function () { t.remove(); }, 220); }, 2800);
  }

  function logIt(rec) {
    try { var a = JSON.parse(localStorage.getItem('osiris.stagelog.v1') || '[]'); a.push(rec); localStorage.setItem('osiris.stagelog.v1', JSON.stringify(a)); } catch (e) { }
  }

  var openNow = false;
  function open(opts) {
    if (openNow) return; openNow = true;
    var cfg = cfgFor(opts.keyType, opts.to);
    var isLead = (opts.keyType === 'lead status' || (opts.keyType === 'status'));
    var name = (opts.recordName || '').trim();

    var ov = el('div', 'sa-ov');
    var modal = el('div', 'sa-modal'); ov.appendChild(modal);

    // header
    var hd = el('div', 'sa-hd');
    var t = el('div', 'sa-hd__t');
    var ic = el('span', 'sa-hd__ic'); ic.innerHTML = ICON_HD; t.appendChild(ic);
    t.appendChild(el('span', null, (isLead ? 'Update ' : 'Advance ') + (name ? '“' + name + '”' : (isLead ? 'lead' : 'opportunity'))));
    hd.appendChild(t);
    var flow = el('div', 'sa-flow');
    flow.appendChild(el('span', 'sa-pill sa-pill--from', opts.from || '—'));
    flow.appendChild(el('span', 'sa-arrow', '→'));
    flow.appendChild(el('span', 'sa-pill sa-pill--to', opts.to));
    hd.appendChild(flow);
    modal.appendChild(hd);

    // body
    var bd = el('div', 'sa-bd');
    var g = el('div', 'sa-guide'); g.innerHTML = ICON_GUIDE; g.appendChild(el('span', null, cfg.guide)); bd.appendChild(g);

    var actGrp = el('div', 'sa-grp');
    actGrp.appendChild(el('label', 'sa-lbl', 'What moved this forward?'));
    var actChips = el('div', 'sa-chips');
    ACT.forEach(function (a) {
      var c = el('div', 'sa-chip sa-act', a);
      c.addEventListener('click', function () { c.classList.toggle('on'); });
      actChips.appendChild(c);
    });
    actGrp.appendChild(actChips); bd.appendChild(actGrp);

    cfg.fields.forEach(function (f) { bd.appendChild(fieldNode(f)); });

    var ng = el('div', 'sa-grp');
    ng.appendChild(el('label', 'sa-lbl', 'Notes (optional)'));
    var ta = el('textarea', 'sa-ta sa-notes'); ta.placeholder = 'New information that advanced this…'; ng.appendChild(ta);
    bd.appendChild(ng);
    modal.appendChild(bd);

    // footer
    var ft = el('div', 'sa-ft');
    var cancel = el('button', 'sa-btn', 'Cancel');
    var save = el('button', 'sa-btn sa-btn--p', 'Save & advance');
    ft.appendChild(cancel); ft.appendChild(save); modal.appendChild(ft);

    document.body.appendChild(ov);
    requestAnimationFrame(function () { ov.classList.add('show'); });
    var first = modal.querySelector('.sa-act'); if (first) first.focus && first.focus();

    function done() { ov.classList.remove('show'); document.removeEventListener('keydown', onKey); setTimeout(function () { ov.remove(); }, 200); openNow = false; }
    function doCancel() { try { opts.cancel && opts.cancel(); } catch (e) { } done(); }
    function doSave() {
      var data = collect(modal);
      try { opts.apply && opts.apply(); } catch (e) { }
      logIt({ t: Date.now(), kit: opts.kit, obj: opts.obj, name: name, keyType: opts.keyType, from: opts.from, to: opts.to, activities: data.activities, fields: data.fields, notes: data.notes });
      var extra = data.activities.length ? ' · ' + data.activities.join(', ') : '';
      toast((name || (isLead ? 'Lead' : 'Opportunity')) + ' → ' + opts.to + extra);
      done();
    }
    function onKey(e) { if (e.key === 'Escape') { e.preventDefault(); doCancel(); } else if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) { e.preventDefault(); doSave(); } }

    cancel.addEventListener('click', doCancel);
    save.addEventListener('click', doSave);
    ov.addEventListener('mousedown', function (e) { if (e.target === ov) doCancel(); });
    document.addEventListener('keydown', onKey);
  }

  window.osStageAdvance = { open: open, log: function () { try { return JSON.parse(localStorage.getItem('osiris.stagelog.v1') || '[]'); } catch (e) { return []; } } };
})();
