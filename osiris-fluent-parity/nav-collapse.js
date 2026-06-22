/* ============================================================
   Fluent — persistent nav collapse (icons-only rail for more space).
   Reuses the kit's NATIVE division selector (#navArea / .nav__area) —
   does NOT add its own — and places a proper collapse control beside
   it. Self-contained, lock-safe: self-loaded by app.js; no per-screen edits.
   ============================================================ */
(function () {
  'use strict';
  if (window.__navMini) return; window.__navMini = true;
  var LS = 'osiris.navmini';

  function appEl() { return document.getElementById('app') || document.querySelector('.app'); }
  function collapsed() { var a = appEl(); return !!(a && a.classList.contains('app--collapsed')); }
  function persist() { try { localStorage.setItem(LS, collapsed() ? '1' : '0'); } catch (e) { } }
  function svg(inner) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + inner + '</svg>'; }
  function icon(isCol) { return svg('<rect x="3.5" y="5" width="17" height="14" rx="2"/><line x1="9" y1="5" x2="9" y2="19"/><path d="' + (isCol ? 'M13.5 9.5 16 12 13.5 14.5' : 'M16 9.5 13.5 12 16 14.5') + '"/>'); }

  var css =
    '.os-navtop{display:flex;align-items:center;gap:8px;padding:10px 10px 6px}' +
    '.os-navtop > .nav__area,.os-navtop > #navArea{flex:1;min-width:0;margin:0}' +
    '.os-navtoggle{flex:none;width:34px;height:34px;border:0;background:transparent;border-radius:6px;color:var(--text-2,#605e5c);cursor:pointer;display:flex;align-items:center;justify-content:center}' +
    '.os-navtoggle:hover{background:rgba(0,0,0,.06);color:var(--text,#242424)}.os-navtoggle svg{width:20px;height:20px}' +
    /* collapsed rail */
    '.app--collapsed .os-navtop{flex-direction:column;align-items:center;gap:8px;padding:10px 0}' +
    '.app--collapsed .nav__area__txt,.app--collapsed .nav__area .chev{display:none}' +
    '.app--collapsed .nav__area{justify-content:center;padding-left:0;padding-right:0}' +
    /* expanded: more breathing room between the apps in the nav list (was cramped) */
    '.nav__group{display:flex;flex-direction:column;gap:4px;margin-top:18px}' +
    '.nav__group-title{margin-bottom:2px}' +
    '.nav__item{height:40px}' +
    /* collapsed = the icon is the only identifier, so make it big (2x the 18px base) on a wider rail */
    '.app--collapsed{--nav-w-collapsed:64px}' +
    /* even, uniform rhythm in the icon rail: identical gap WITHIN and BETWEEN groups + uniform rows */
    '.app--collapsed .nav__group{margin-top:8px;gap:8px}' +
    '.app--collapsed .nav__item{height:48px;min-height:0;padding:0;justify-content:center;gap:0}' +
    '.app--collapsed .nav__item .ico{width:36px;height:36px}' +
    '.app--collapsed .nav__area svg{width:30px;height:30px}' +
    /* tooltips so the icon rail stays navigable */
    '.nav__item{position:relative}' +
    '.app--collapsed .nav__item[title]:hover::after{content:attr(title);position:absolute;left:calc(100% + 6px);top:50%;transform:translateY(-50%);' +
      'background:var(--text,#242424);color:#fff;font-size:12px;line-height:1;padding:6px 8px;border-radius:6px;white-space:nowrap;z-index:80;box-shadow:var(--depth-8,0 4px 12px rgba(0,0,0,.18));pointer-events:none}';
  var st = document.createElement('style'); st.textContent = css; (document.head || document.documentElement).appendChild(st);

  function makeToggle() {
    var b = document.createElement('button'); b.type = 'button'; b.className = 'os-navtoggle';
    b.setAttribute('aria-label', 'Collapse / expand navigation'); b.title = 'Collapse / expand';
    b.innerHTML = icon(collapsed());
    b.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); var a = appEl(); if (a) { a.classList.toggle('app--collapsed'); persist(); b.innerHTML = icon(collapsed()); } });
    return b;
  }

  function run() {
    var nav = document.querySelector('.nav'); if (!nav) return; var a = appEl(); if (!a) return;
    try { var v = localStorage.getItem(LS); if (v === '1') a.classList.add('app--collapsed'); else if (v === '0') a.classList.remove('app--collapsed'); } catch (e) { }

    if (!nav.querySelector('.os-navtoggle')) {
      var div = nav.querySelector('#navArea, .nav__area');                 // the kit's NATIVE division selector
      var ham = nav.querySelector('.nav__top #hamburger, .nav__top [aria-label="Collapse"]');
      if (div) {
        // put the native division + collapse toggle on one row (NO second division)
        var wrap = document.createElement('div'); wrap.className = 'os-navtop';
        div.parentNode.insertBefore(wrap, div); wrap.appendChild(div); wrap.appendChild(makeToggle());
      } else if (ham) {
        // older nav variant: repurpose the existing hamburger as the collapse control
        var t = makeToggle(); if (ham.parentNode) ham.parentNode.replaceChild(t, ham);
      } else {
        // no division + no hamburger: drop a right-aligned toggle row at the top
        var row = document.createElement('div'); row.className = 'os-navtop'; row.style.justifyContent = 'flex-end';
        row.appendChild(makeToggle()); nav.insertBefore(row, nav.firstChild);
      }
    }
    [].forEach.call(document.querySelectorAll('.nav__item'), function (it) {
      if (!it.getAttribute('title')) { var s = it.querySelector('span'); if (s) it.setAttribute('title', s.textContent.trim()); }
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
  setTimeout(run, 50);
  window.osNavMini = { collapse: function (on) { var a = appEl(); if (a) { a.classList.toggle('app--collapsed', on !== false); persist(); var t = document.querySelector('.os-navtoggle'); if (t) t.innerHTML = icon(collapsed()); } } };
})();
