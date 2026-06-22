/* ============================================================
   Fluent — nav header: a strong DIVISION selector (top-left) +
   a proper collapse control (top-right, icons-only rail), persistent.
   Self-contained, lock-safe: self-loaded by app.js; enhances the
   existing .nav on every screen, no per-screen edits.
   ============================================================ */
(function () {
  'use strict';
  if (window.__navMini) return; window.__navMini = true;
  var LS = 'osiris.navmini';

  function appEl() { return document.getElementById('app') || document.querySelector('.app'); }
  function collapsed() { var a = appEl(); return !!(a && a.classList.contains('app--collapsed')); }
  function persist() { try { localStorage.setItem(LS, collapsed() ? '1' : '0'); } catch (e) { } }
  function svg(inner, cls) { return '<svg class="' + (cls || '') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + inner + '</svg>'; }

  // divisions -> [landing screen, icon glyph]
  var DIVS = {
    'Sales':        ['desktop-home.html',      '<path d="M4 19V5M4 19h16"/><path d="M8 15l3-4 3 2 4-6"/>'],
    'Service':      ['desktop-cases.html',     '<path d="M5 13v-1a7 7 0 0 1 14 0v1"/><rect x="3" y="13" width="4" height="6" rx="1.3"/><rect x="17" y="13" width="4" height="6" rx="1.3"/>'],
    'Finance':      ['desktop-finance.html',   '<rect x="3" y="6" width="18" height="12" rx="2"/><circle cx="12" cy="12" r="2.4"/><path d="M6 9.5v5M18 9.5v5"/>'],
    'Supply Chain': ['desktop-inventory.html', '<path d="M12 3l8 4-8 4-8-4 8-4z"/><path d="M4 7v10l8 4 8-4V7M12 11v10"/>'],
    'Marketing':    ['desktop-campaigns.html', '<path d="M4 10v3l11 5V5L4 10z"/><path d="M15 8.5a3.5 3.5 0 0 1 0 6"/><path d="M6 13.5V17a1.6 1.6 0 0 0 3.2 0v-2.3"/>'],
    'Analytics':    ['desktop-analytics.html', '<path d="M4 20V4M4 20h16"/><path d="M8 16v-4M12 16V8M16 16v-6"/>'],
    'Commerce':     ['desktop-store.html',     '<path d="M5 8h14l-1 12H6L5 8z"/><path d="M9 8a3 3 0 0 1 6 0"/>']
  };
  var DIV_ORDER = ['Sales', 'Service', 'Finance', 'Supply Chain', 'Marketing', 'Analytics', 'Commerce'];

  function currentDivision() {
    var act = document.querySelector('.nav__item--active');
    var t = ((act && act.textContent) || document.title || '').toLowerCase();
    if (/case|knowledge|service|dispatch|booking/.test(t)) return 'Service';
    if (/financ|invoice|estimate|expense|payment|recurring|billing/.test(t)) return 'Finance';
    if (/inventor|supplier|purchase|warehouse/.test(t)) return 'Supply Chain';
    if (/campaign|marketing|outreach|studio|list email/.test(t)) return 'Marketing';
    if (/analytic|report|forecast/.test(t)) return 'Analytics';
    if (/store|commerce|curation|experience|payment link/.test(t)) return 'Commerce';
    return 'Sales';
  }

  var collapseIcon = function (isCol) { return svg('<rect x="3.5" y="5" width="17" height="14" rx="2"/><line x1="9" y1="5" x2="9" y2="19"/><path d="' + (isCol ? 'M13.5 9.5 16 12 13.5 14.5' : 'M16 9.5 13.5 12 16 14.5') + '"/>'); };

  var css =
    '.os-navhdr{display:flex;align-items:center;gap:8px;padding:10px}' +
    '.os-div{flex:1;min-width:0;display:flex;align-items:center;gap:10px;background:var(--accent-selected-bg,#eff6fc);border:1px solid var(--stroke,#edebe9);border-radius:8px;padding:7px 9px;cursor:pointer;text-align:left;color:var(--text,#242424);font-family:inherit}' +
    '.os-div:hover{border-color:var(--accent,#0078d4)}' +
    '.os-div__ic{width:28px;height:28px;border-radius:6px;background:var(--accent,#0078d4);color:#fff;display:flex;align-items:center;justify-content:center;flex:none}' +
    '.os-div__ic svg{width:17px;height:17px}' +
    '.os-div__lbl{display:flex;flex-direction:column;min-width:0;line-height:1.18}' +
    '.os-div__eyebrow{font-size:9.5px;letter-spacing:.7px;text-transform:uppercase;color:var(--text-2,#605e5c);font-weight:700}' +
    '.os-div__name{font-size:15px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
    '.os-div__cv{width:15px;height:15px;margin-left:auto;flex:none;color:var(--text-2,#605e5c)}' +
    '.os-navtoggle{flex:none;width:34px;height:34px;border:0;background:transparent;border-radius:6px;color:var(--text-2,#605e5c);cursor:pointer;display:flex;align-items:center;justify-content:center}' +
    '.os-navtoggle:hover{background:rgba(0,0,0,.06);color:var(--text,#242424)}.os-navtoggle svg{width:20px;height:20px}' +
    '.nav__top{display:none!important}' +                       /* the old hamburger row is replaced by .os-navhdr */
    /* collapsed rail */
    '.app--collapsed .os-navhdr{flex-direction:column-reverse;gap:8px;padding:10px 0}' +
    '.app--collapsed .os-div{flex:none;background:transparent;border-color:transparent;padding:4px;justify-content:center}' +
    '.app--collapsed .os-div__lbl,.app--collapsed .os-div__cv{display:none}' +
    '.nav__item{position:relative}' +
    '.app--collapsed .nav__item[title]:hover::after{content:attr(title);position:absolute;left:calc(100% + 6px);top:50%;transform:translateY(-50%);' +
      'background:var(--text,#242424);color:#fff;font-size:12px;line-height:1;padding:6px 8px;border-radius:6px;white-space:nowrap;z-index:80;box-shadow:var(--depth-8,0 4px 12px rgba(0,0,0,.18));pointer-events:none}' +
    /* division dropdown */
    '.os-divmenu{position:fixed;z-index:130;background:var(--bg,#fff);border:1px solid var(--stroke,#edebe9);border-radius:8px;box-shadow:var(--depth-16,0 8px 24px rgba(0,0,0,.18));padding:6px;min-width:230px;display:none}' +
    '.os-divmenu.open{display:block}.os-divmenu__h{font-size:10px;text-transform:uppercase;letter-spacing:.6px;color:var(--text-2,#605e5c);font-weight:700;padding:6px 10px 4px}' +
    '.os-divitem{display:flex;align-items:center;gap:10px;width:100%;border:0;background:transparent;padding:8px 10px;border-radius:6px;cursor:pointer;text-align:left;color:var(--text,#242424);font-size:14px;font-family:inherit;text-decoration:none}' +
    '.os-divitem:hover{background:var(--accent-selected-bg,#eff6fc)}.os-divitem.is-current{font-weight:700}' +
    '.os-divitem .os-div__ic{width:24px;height:24px}.os-divitem .os-div__ic svg{width:15px;height:15px}';
  var st = document.createElement('style'); st.textContent = css; (document.head || document.documentElement).appendChild(st);

  var menu;
  function closeMenu() { if (menu) menu.classList.remove('open'); }
  function openMenu(anchor, cur) {
    if (!menu) {
      menu = document.createElement('div'); menu.className = 'os-divmenu';
      document.body.appendChild(menu);
      document.addEventListener('click', function (e) { if (!e.target.closest('.os-divmenu') && !e.target.closest('.os-div')) closeMenu(); });
      document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeMenu(); });
    }
    menu.innerHTML = '<div class="os-divmenu__h">Switch division</div>' + DIV_ORDER.map(function (n) {
      return '<a class="os-divitem' + (n === cur ? ' is-current' : '') + '" href="' + DIVS[n][0] + '"><span class="os-div__ic">' + svg(DIVS[n][1]) + '</span>' + n + '</a>';
    }).join('');
    menu.classList.add('open');
    var r = anchor.getBoundingClientRect();
    menu.style.left = Math.max(8, r.left) + 'px';
    menu.style.top = (r.bottom + 6) + 'px';
    menu.style.minWidth = Math.max(230, r.width) + 'px';
  }

  function run() {
    var nav = document.querySelector('.nav'); if (!nav) return; var a = appEl(); if (!a) return;
    try { var v = localStorage.getItem(LS); if (v === '1') a.classList.add('app--collapsed'); else if (v === '0') a.classList.remove('app--collapsed'); } catch (e) { }

    if (!nav.querySelector('.os-navhdr')) {
      var cur = currentDivision();
      var hdr = document.createElement('div'); hdr.className = 'os-navhdr';
      hdr.innerHTML =
        '<button class="os-div" type="button" aria-haspopup="true" title="Switch division">' +
          '<span class="os-div__ic">' + svg(DIVS[cur][1]) + '</span>' +
          '<span class="os-div__lbl"><span class="os-div__eyebrow">Division</span><span class="os-div__name">' + cur + '</span></span>' +
          svg('<path d="M5 9l7 7 7-7"/>', 'os-div__cv') +
        '</button>' +
        '<button class="os-navtoggle" type="button" aria-label="Collapse / expand navigation" title="Collapse / expand">' + collapseIcon(collapsed()) + '</button>';
      nav.insertBefore(hdr, nav.firstChild);

      hdr.querySelector('.os-div').addEventListener('click', function (e) { e.stopPropagation(); openMenu(this, cur); });
      var tog = hdr.querySelector('.os-navtoggle');
      tog.addEventListener('click', function (e) {
        e.preventDefault(); e.stopPropagation();
        a.classList.toggle('app--collapsed'); persist(); tog.innerHTML = collapseIcon(collapsed());
      });
    }
    // labels -> tooltips so the collapsed icon rail stays navigable
    [].forEach.call(document.querySelectorAll('.nav__item'), function (it) {
      if (!it.getAttribute('title')) { var s = it.querySelector('span'); if (s) it.setAttribute('title', s.textContent.trim()); }
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
  setTimeout(run, 50);
  window.osNavMini = { collapse: function (on) { var a = appEl(); if (a) { a.classList.toggle('app--collapsed', on !== false); persist(); var t = document.querySelector('.os-navtoggle'); if (t) t.innerHTML = collapseIcon(collapsed()); } } };
})();
