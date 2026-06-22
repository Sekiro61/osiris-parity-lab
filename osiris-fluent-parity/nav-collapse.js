/* ============================================================
   Fluent — persistent nav collapse (icons-only for more space).
   Self-contained, lock-safe: self-loaded by app.js. The kit already
   styles .app--collapsed (48px rail, labels hidden) and the nav's
   ☰ button toggles it — this module makes that choice STICK across
   navigation and adds hover tooltips so the icon-only rail stays usable.
   ============================================================ */
(function () {
  'use strict';
  if (window.__navMini) return; window.__navMini = true;
  var LS = 'osiris.navmini';
  function appEl() { return document.getElementById('app') || document.querySelector('.app'); }
  function collapsed() { var a = appEl(); return !!(a && a.classList.contains('app--collapsed')); }
  function persist() { try { localStorage.setItem(LS, collapsed() ? '1' : '0'); } catch (e) { } }

  // a tiny tooltip + a clearer "expand" hint on the toggle when collapsed
  var css =
    '#app .nav__top{justify-content:space-between}' +
    '.app--collapsed .nav__top{flex-direction:column;gap:4px}' +
    '.nav__item{position:relative}' +
    '.app--collapsed .nav__item[title]:hover::after{content:attr(title);position:absolute;left:calc(100% + 6px);top:50%;transform:translateY(-50%);' +
      'background:var(--text,#242424);color:#fff;font-size:12px;line-height:1;padding:6px 8px;border-radius:6px;white-space:nowrap;z-index:60;box-shadow:var(--depth-8,0 4px 12px rgba(0,0,0,.18));pointer-events:none}' +
    '.os-navtoggle{display:inline-flex;align-items:center;justify-content:center;width:34px;height:34px;border:0;background:transparent;border-radius:6px;color:var(--text-2,#605e5c);cursor:pointer}' +
    '.os-navtoggle:hover{background:rgba(0,0,0,.06);color:var(--text,#242424)}.os-navtoggle svg{width:20px;height:20px}' +
    '.os-navtop{display:flex;justify-content:flex-end;padding:6px 8px}.app--collapsed .os-navtop{justify-content:center;padding:6px 0}';
  var st = document.createElement('style'); st.textContent = css; (document.head || document.documentElement).appendChild(st);

  function run() {
    var a = appEl(); if (!a) return;
    // apply the saved choice on every screen
    try { var v = localStorage.getItem(LS); if (v === '1') a.classList.add('app--collapsed'); else if (v === '0') a.classList.remove('app--collapsed'); } catch (e) { }
    // labels become tooltips so the icon rail is still navigable
    [].forEach.call(document.querySelectorAll('.nav__item'), function (it) {
      if (!it.getAttribute('title')) { var s = it.querySelector('span'); if (s) it.setAttribute('title', s.textContent.trim()); }
    });
    // Ensure a collapse toggle exists: prefer the kit's ☰, otherwise INJECT one (some screens lack it).
    var h = document.getElementById('hamburger') || document.querySelector('[data-nav-toggle]');
    if (h && !h.__mini) {
      var h2 = h.cloneNode(true); if (h.parentNode) h.parentNode.replaceChild(h2, h); h = h2;   // drop any stale per-screen handler
    } else if (!h) {
      var nav = document.querySelector('.nav');
      if (nav && !nav.querySelector('.os-navtoggle')) {
        h = document.createElement('button'); h.type = 'button'; h.className = 'os-navtoggle';
        h.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18M3 12h18M3 18h18"/></svg>';
        var top = nav.querySelector('.nav__top');
        if (top) top.appendChild(h); else { var t = document.createElement('div'); t.className = 'nav__top os-navtop'; t.appendChild(h); nav.insertBefore(t, nav.firstChild); }
      }
    }
    if (h && !h.__mini) {
      h.__mini = 1; h.setAttribute('aria-label', 'Collapse / expand navigation'); h.setAttribute('title', 'Collapse / expand');
      h.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); var a = appEl(); if (a) { a.classList.toggle('app--collapsed'); persist(); } });
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
  setTimeout(run, 50);
  window.osNavMini = { collapse: function (on) { var a = appEl(); if (a) { a.classList.toggle('app--collapsed', on !== false); persist(); } } };
})();
