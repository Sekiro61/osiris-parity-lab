/* ============================================================
   osiris-salesforce — Commerce Store console (shared injector).
   Single source of truth for the in-page Store console used by
   every Commerce screen (Home · Merchandising▸Product Curation ·
   Payment Links · Settings · Experience Builder · Content Manager).

   A screen just declares:
     <body data-app="commerce" data-tab="Store" data-cc-active="payment-links">
       <div id="sf-main" class="sf-main">
         <div class="cc-console"><section class="cc-main"> …main… </section></div>
       </div>
   and includes this AFTER sf.js:
     <script src="../sf.js" defer></script>
     <script src="../commerce-console.js" defer></script>

   This injects the rail (with the right item active), the shared
   cc-* styles, the Merchandising/Settings expand toggles, and lights
   the Commerce item on the left brand rail (which sf.js only flags on
   store.html). ZERO edits to sf.js/slds.css. ============================================================ */
(function () {
  'use strict';
  if (window.__ccConsole) return; window.__ccConsole = true;

  /* ---- shared styles (cc-*) — injected once ---- */
  var CSS = ''
    + '.cc-console{display:grid;grid-template-columns:248px 1fr;background:var(--sf-card);border:1px solid var(--sf-border);'
    + 'border-radius:var(--sf-radius-lg);box-shadow:var(--sf-shadow);min-height:640px;overflow:hidden}'
    + '.cc-rail{border-right:1px solid var(--sf-border);padding:14px 10px;display:flex;flex-direction:column;gap:1px;background:var(--sf-card)}'
    + '.cc-rail__lbl{font-size:12px;color:var(--sf-text-weakest);padding:0 6px 6px}'
    + '.cc-store{display:flex;align-items:center;gap:8px;height:34px;padding:0 12px;margin:0 4px 12px;border:1px solid var(--sf-border-strong);'
    + 'border-radius:var(--sf-radius);color:var(--sf-text);font-size:13px;background:var(--sf-card)}'
    + '.cc-store .i{margin-left:auto;width:14px;height:14px;color:var(--sf-text-weak)}'
    + '.cc-item{display:flex;align-items:center;gap:10px;width:100%;height:36px;padding:0 10px;border:0;background:transparent;text-align:left;'
    + 'border-radius:var(--sf-radius);color:var(--sf-text);font-size:13.5px;text-decoration:none;border-left:3px solid transparent;cursor:pointer}'
    + '.cc-item:hover{background:var(--sf-row-hover);text-decoration:none}'
    + '.cc-item .i{width:18px;height:18px;color:var(--sf-text-weak);flex:none}'
    + '.cc-item .ext{margin-left:auto;width:13px;height:13px;color:var(--sf-text-weakest)}'
    + '.cc-item .chev{margin-left:auto;width:14px;height:14px;color:var(--sf-text-weak)}'
    + '.cc-item--parent{font-weight:600}'
    + '.cc-item--active{background:var(--sf-selected);color:var(--sf-brand);font-weight:600;border-left-color:var(--sf-brand)}'
    + '.cc-item--active .i{color:var(--sf-brand)}'
    + '.cc-sub{display:flex;align-items:center;height:34px;padding:0 10px 0 40px;border-radius:var(--sf-radius);color:var(--sf-text);'
    + 'font-size:13.5px;text-decoration:none;border-left:3px solid transparent}'
    + '.cc-sub:hover{background:var(--sf-row-hover);text-decoration:none}'
    + '.cc-sub--active{background:var(--sf-selected);color:var(--sf-brand);font-weight:600;border-left-color:var(--sf-brand)}'
    + '.cc-sep{height:1px;background:var(--sf-border);margin:10px 4px}'
    + '.cc-collapse{margin-top:auto;display:flex;align-items:center;gap:10px;height:40px;padding:0 10px;color:var(--sf-text-weak);'
    + 'font-size:13px;border:0;border-top:1px solid var(--sf-border);background:transparent;width:100%;text-align:left;cursor:pointer}'
    + '.cc-collapse:hover{color:var(--sf-text)}'
    + '.cc-collapse .i{width:18px;height:18px}'
    /* shared main scaffold */
    + '.cc-main{padding:18px 22px 22px;display:flex;flex-direction:column;min-width:0}'
    + '.cc-head{display:flex;align-items:center;gap:12px;margin-bottom:16px}'
    + '.cc-head__title{font-size:20px;font-weight:700;line-height:1.2}'
    + '.cc-head__actions{margin-left:auto;display:flex;gap:8px}'
    + '.cc-meta{font-size:13px;color:var(--sf-text-weak);margin-bottom:8px}'
    + '.cc-tablewrap{border:1px solid var(--sf-border);border-radius:var(--sf-radius-lg);overflow:hidden;flex:1;display:flex;flex-direction:column;min-height:440px}'
    + '.cc-table{width:100%;border-collapse:collapse}'
    + '.cc-table thead th .caret{width:11px;height:11px;color:var(--sf-text-weakest);margin-left:6px;vertical-align:-1px}'
    + '.cc-table thead th.cc-th-end{width:44px}'
    + '.cc-empty{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;gap:6px;padding:36px 20px;color:var(--sf-text-weak)}'
    + '.cc-empty__art{width:224px;height:140px;margin-bottom:6px}'
    + '.cc-empty__title{font-size:22px;font-weight:400;color:var(--sf-text-weak)}'
    + '.cc-empty__sub{max-width:440px;font-size:13px;line-height:1.5;color:var(--sf-text-weak)}';

  /* ---- icon paths ---- */
  var P = {
    chevd: '<path d="M5 9l7 7 7-7"/>',
    chevu: '<path d="M19 15l-7-7-7 7"/>',
    home: '<path d="M3.5 11.5L12 4l8.5 7.5"/><path d="M5.5 10v9.5h4.5v-6h4v6h4.5V10"/>',
    merch: '<path d="M6.5 8h11l-1 11.5H7.5z"/><path d="M9 8V6.2a3 3 0 0 1 6 0V8"/>',
    pay: '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.6 2.4 2.6 14.7 0 17M12 3.5c-2.6 2.4-2.6 14.7 0 17"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>',
    expbuilder: '<rect x="3.5" y="4.5" width="17" height="15" rx="2"/><path d="M9 4.5v15M3.5 9.5h17"/>',
    content: '<path d="M10.5 13.5a3.5 3.5 0 0 0 5 0l2-2a3.5 3.5 0 0 0-5-5l-1 1"/><path d="M13.5 10.5a3.5 3.5 0 0 0-5 0l-2 2a3.5 3.5 0 0 0 5 5l1-1"/>',
    ext: '<path d="M14 4h6v6"/><path d="M20 4l-9 9"/><path d="M19 14v4a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h4"/>',
    collapse: '<path d="M4 5v14"/><path d="M20 12H9"/><path d="M13 8l-4 4 4 4"/>'
  };
  function svg(path, cls) { return '<svg class="i' + (cls ? ' ' + cls : '') + '" viewBox="0 0 24 24">' + path + '</svg>'; }
  function item(active, href, icon, label, extra) {
    return '<a class="cc-item' + (active ? ' cc-item--active' : '') + '" href="' + href + '">' + svg(P[icon]) + ' ' + label + (extra || '') + '</a>';
  }

  function build() {
    var con = document.querySelector('.cc-console');
    if (!con || con.querySelector('.cc-rail')) return;
    var active = document.body.getAttribute('data-cc-active') || 'home';
    var merchOpen = (active === 'curation');
    var setOpen = (active === 'settings');

    var rail = ''
      + '<aside class="cc-rail">'
      + '<div class="cc-rail__lbl">Store</div>'
      + '<div class="cc-store">osiris' + svg(P.chevd) + '</div>'
      + item(active === 'home', 'store.html', 'home', 'Home')
      /* Merchandising (expandable) */
      + '<button class="cc-item cc-item--parent" data-cc-toggle="merch" aria-expanded="' + merchOpen + '">'
      + svg(P.merch) + ' Merchandising' + svg(merchOpen ? P.chevu : P.chevd, 'chev') + '</button>'
      + '<div data-cc-group="merch"' + (merchOpen ? '' : ' style="display:none"') + '>'
      + '<a class="cc-sub' + (active === 'curation' ? ' cc-sub--active' : '') + '" href="curation.html">Product Curation</a>'
      + '</div>'
      + item(active === 'payment-links', 'payment-links.html', 'pay', 'Payment Links')
      + '<div class="cc-sep"></div>'
      /* Settings (expandable) */
      + '<button class="cc-item cc-item--parent" data-cc-toggle="settings" aria-expanded="' + setOpen + '">'
      + svg(P.gear) + ' Settings' + svg(setOpen ? P.chevu : P.chevd, 'chev') + '</button>'
      + '<div data-cc-group="settings"' + (setOpen ? '' : ' style="display:none"') + '>'
      + '<a class="cc-sub' + (active === 'settings' ? ' cc-sub--active' : '') + '" href="store-settings.html">General</a>'
      + '<a class="cc-sub" href="store-settings.html#checkout">Checkout</a>'
      + '<a class="cc-sub" href="store-settings.html#shipping">Shipping</a>'
      + '</div>'
      + item(active === 'experience-builder', 'experience-builder.html', 'expbuilder', 'Experience Builder', svg(P.ext, 'ext'))
      + item(active === 'content-manager', 'content-manager.html', 'content', 'Content Manager', svg(P.ext, 'ext'))
      + '<button class="cc-collapse">' + svg(P.collapse) + ' Collapse</button>'
      + '</aside>';

    var main = con.querySelector('.cc-main');
    var wrap = document.createElement('div');
    wrap.innerHTML = rail;
    con.insertBefore(wrap.firstChild, main);

    /* expand/collapse toggles */
    con.addEventListener('click', function (e) {
      var t = e.target.closest('[data-cc-toggle]'); if (!t) return;
      var grp = t.getAttribute('data-cc-toggle');
      var sub = con.querySelector('[data-cc-group="' + grp + '"]');
      var open = t.getAttribute('aria-expanded') === 'true';
      t.setAttribute('aria-expanded', String(!open));
      if (sub) sub.style.display = open ? 'none' : 'block';
      var chev = t.querySelector('.chev');
      if (chev) chev.innerHTML = open ? P.chevd : P.chevu;
    });
  }

  /* sf.js only flags the Commerce brand-rail item active on store.html —
     light it up on every Commerce screen (self-contained; no sf.js edit). */
  function lightBrandRail() {
    document.querySelectorAll('.sf-rail__item').forEach(function (a) {
      if ((a.getAttribute('href') || '') === 'store.html') a.classList.add('sf-rail__item--active');
    });
  }

  function boot() {
    var st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
    build();
    lightBrandRail();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
