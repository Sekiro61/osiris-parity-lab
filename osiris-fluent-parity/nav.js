/* ============================================================
   osiris-fluent — UNIFIED NAVIGATION + AREA (app) SWITCHER
   One source of truth for the whole information architecture.
   • Desktop: rebuilds .nav for the selected area + a Dynamics-365
     style area switcher pinned at the bottom of the sidebar.
   • Mobile:  rebuilds .m-tabbar per area, provides an app-launcher
     bottom sheet, and rebuilds the More page from the area model.
   Self-contained: injects its own icon sprite (in-*) and styles, so
   it renders identically on every page regardless of that page's
   inline sprite. Loaded once (app.js injects it) — no per-file edits.
   ============================================================ */
(function () {
  'use strict';
  if (window.__bizNav) return; window.__bizNav = true;

  /* ---------------- self-contained icon sprite ---------------- */
  var SPRITE = [
    ['in-menu', '<path d="M3 6h18M3 12h18M3 18h18"/>'],
    ['in-settings', '<circle cx="12" cy="12" r="3.2"/><path d="M19.4 13.5a7.8 7.8 0 0 0 0-3l1.7-1.3-1.8-3.1-2 .8a7.6 7.6 0 0 0-2.6-1.5l-.3-2.1H7.6l-.3 2.1a7.6 7.6 0 0 0-2.6 1.5l-2-.8L.9 9.2l1.7 1.3a7.8 7.8 0 0 0 0 3L.9 14.8l1.8 3.1 2-.8a7.6 7.6 0 0 0 2.6 1.5l.3 2.1h3.8l.3-2.1a7.6 7.6 0 0 0 2.6-1.5l2 .8 1.8-3.1-1.7-1.3z"/>'],
    ['in-home', '<path d="M3.5 11.5L12 4l8.5 7.5"/><path d="M5.5 10v9.5h4.5v-6h4v6h4.5V10"/>'],
    ['in-dashboard', '<rect x="3.5" y="3.5" width="7" height="7" rx="1.2"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.2"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.2"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.2"/>'],
    ['in-rocket', '<path d="M12 3c2.8 0 5.5 2.8 5.5 6.6 0 2-.9 4-2.8 5.9l-2.7 1.8-2.7-1.8C7.4 13.6 6.5 11.6 6.5 9.6 6.5 5.8 9.2 3 12 3z"/><circle cx="12" cy="9" r="1.6"/><path d="M9 16l-2.5 3M15 16l2.5 3"/>'],
    ['in-inbox', '<path d="M4 4.5h16v15H4z"/><path d="M4 13.5h4l1.5 2.5h5l1.5-2.5h4"/>'],
    ['in-calendar', '<rect x="3.5" y="5" width="17" height="15.5" rx="2"/><path d="M3.5 9.5h17M8 3v4M16 3v4"/>'],
    ['in-tasks', '<path d="M10 7h10M10 12h10M10 17h10"/><path d="M4 6.5l1.3 1.3L7.5 5.5M4 16.5l1.3 1.3L7.5 15.5"/>'],
    ['in-phone', '<path d="M5.5 4h3.2l1.5 4-2.1 1.5a12.5 12.5 0 0 0 5.9 5.9l1.5-2.1 4 1.5v3.2a1.8 1.8 0 0 1-1.9 1.8A15.5 15.5 0 0 1 3.7 5.9 1.8 1.8 0 0 1 5.5 4z"/>'],
    ['in-leads', '<circle cx="8.5" cy="8.5" r="3"/><path d="M3 19c0-3 2.5-5.2 5.5-5.2S14 16 14 19"/><path d="M15.5 6.5a3 3 0 0 1 0 6M17.5 19c0-2.2-1.1-3.9-2.8-4.8"/>'],
    ['in-crown', '<path d="M4 8l3.2 3L12 5l4.8 6L20 8l-1.4 9.5H5.4L4 8z"/><path d="M5.4 17.5h13.2"/>'],
    ['in-forecast', '<path d="M4 17l5-5 3 3 7-7"/><path d="M15.5 8H20v4.5"/>'],
    ['in-contacts', '<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="11" r="2.3"/><path d="M5.5 16.4c.6-1.6 2-2.5 3.5-2.5s2.9.9 3.5 2.5M15.5 9.5H19M15.5 12.5H19M15.5 15.5h2.5"/>'],
    ['in-accounts', '<path d="M5 20.5V5a1 1 0 0 1 1-1h7a1 1 0 0 1 1 1v15.5M14 20.5V9h4.5a1 1 0 0 1 1 1v10.5M3.5 20.5h17"/><path d="M7.5 8h2.5M7.5 11.5h2.5M7.5 15h2.5M16.5 12.5h1M16.5 16h1"/>'],
    ['in-quote', '<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 12h6M9 16h4"/>'],
    ['in-order', '<path d="M6.5 7h11l-1 12.5H7.5L6.5 7z"/><path d="M9 7V5.5a3 3 0 0 1 6 0V7"/>'],
    ['in-invoice', '<path d="M6 3h12v18l-2-1.4L14 21l-2-1.4L10 21l-2-1.4L6 21V3z"/><path d="M9 8h6M9 12h6"/>'],
    ['in-product', '<path d="M12 3l8 4-8 4-8-4 8-4z"/><path d="M4 7v10l8 4 8-4V7M12 11v10"/>'],
    ['in-resources', '<path d="M4 5.2A2 2 0 0 1 6 3.2h6v16.6H6a2 2 0 0 0-2 2V5.2z"/><path d="M20 5.2a2 2 0 0 0-2-2h-6v16.6h6a2 2 0 0 1 2 2V5.2z"/>'],
    ['in-case', '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5.5A2.5 2.5 0 0 1 10.5 3h3A2.5 2.5 0 0 1 16 5.5V7"/>'],
    ['in-dispatch', '<path d="M3 6.5h11v9H3z"/><path d="M14 9.5h3.4l2.6 2.6v3.4H14z"/><circle cx="7" cy="17.5" r="1.6"/><circle cx="17" cy="17.5" r="1.6"/>'],
    ['in-megaphone', '<path d="M4 10v3l10 4.5V5.5L4 10z"/><path d="M14 8.5a3 3 0 0 1 0 6"/><path d="M6 13.5V17a1.5 1.5 0 0 0 3 0v-2.2"/>'],
    ['in-bolt', '<path d="M13 3L5 13.5h5l-1 7.5 8-10.5h-5L13 3z"/>'],
    ['in-mail', '<rect x="3" y="5.5" width="18" height="13" rx="2"/><path d="M3.5 7l8.5 6 8.5-6"/>'],
    ['in-spark', '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3z"/>'],
    ['in-doc', '<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 12h6M9 16h5"/>'],
    ['in-receipt', '<path d="M6 3.2h12v17.6l-2-1.3-2 1.3-2-1.3-2 1.3-2-1.3V3.2z"/><path d="M9 8h6M9 11.5h6"/>'],
    ['in-money', '<rect x="3" y="6" width="18" height="12" rx="2"/><circle cx="12" cy="12" r="2.6"/><path d="M6 9.5v5M18 9.5v5"/>'],
    ['in-refresh', '<path d="M4.5 12a7.5 7.5 0 0 1 12.9-5.2L20 9M20 3.5V9h-5.5"/><path d="M19.5 12a7.5 7.5 0 0 1-12.9 5.2L4 15M4 20.5V15h5.5"/>'],
    ['in-report', '<rect x="4.5" y="3.5" width="15" height="17" rx="2"/><path d="M8.5 16v-3M12 16v-6M15.5 16v-4"/>'],
    ['in-box', '<path d="M3.5 8.5l8.5-4.5 8.5 4.5-8.5 4.5z"/><path d="M3.5 8.5v7l8.5 4.5 8.5-4.5v-7M12 13v7"/>'],
    ['in-building', '<rect x="5" y="3.5" width="14" height="17" rx="1.5"/><path d="M9 7.5h2M13 7.5h2M9 11h2M13 11h2M9 14.5h2M13 14.5h2M10 20.5v-3h4v3"/>'],
    ['in-warehouse', '<path d="M3 10l9-4.5 9 4.5v10.5H3z"/><path d="M7.5 20.5v-6h4v6M14 14h3.5v6.5"/>'],
    ['in-chart', '<path d="M4 20V4M4 20h16M8 16v-4M12 16V8M16 16v-7"/>'],
    ['in-apps', '<rect x="3.5" y="3.5" width="5" height="5" rx="1"/><rect x="9.5" y="3.5" width="5" height="5" rx="1"/><rect x="15.5" y="3.5" width="5" height="5" rx="1"/><rect x="3.5" y="9.5" width="5" height="5" rx="1"/><rect x="9.5" y="9.5" width="5" height="5" rx="1"/><rect x="15.5" y="9.5" width="5" height="5" rx="1"/><rect x="3.5" y="15.5" width="5" height="5" rx="1"/><rect x="9.5" y="15.5" width="5" height="5" rx="1"/><rect x="15.5" y="15.5" width="5" height="5" rx="1"/>'],
    ['in-chev-down', '<path d="M5 9l7 7 7-7"/>'],
    ['in-chev-up', '<path d="M5 15l7-7 7 7"/>'],
    ['in-chev-right', '<path d="M9 5l7 7-7 7"/>'],
    ['in-search', '<circle cx="10.5" cy="10.5" r="6.5"/><path d="M20 20l-4.4-4.4"/>'],
    ['in-plus', '<path d="M12 5v14M5 12h14"/>'],
    ['in-clock', '<circle cx="12" cy="12" r="8"/><path d="M12 7.5V12l3.2 2"/>'],
    ['in-pin', '<path d="M9 3.5h6l-1 6 3 3v2H7v-2l3-3-1-6z"/><path d="M12 14.5v6"/>'],
    ['in-bell', '<path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.8 1.8H4.2L6 16.5z"/><path d="M10 20.3a2 2 0 0 0 4 0"/>'],
    ['in-help', '<circle cx="12" cy="12" r="8.5"/><path d="M9.8 9.5a2.3 2.3 0 0 1 4.4.8c0 1.6-2.2 2-2.2 3.3"/><path d="M12 17.2v.1"/>'],
    ['in-tag', '<path d="M4 11.5l7.5-7.5H20v8.5L12.5 20 4 11.5z"/><circle cx="16" cy="8" r="1.3"/>'],
    ['in-chat', '<path d="M4.5 5h15v10H10l-4 3.4V15H4.5z"/><path d="M8 9h8M8 12h5"/>'],
    ['in-cart', '<circle cx="9.5" cy="20" r="1.4"/><circle cx="17" cy="20" r="1.4"/><path d="M3 4.5h2.4l2 10.5h10l2-7.5H6.6"/>'],
    ['in-store', '<path d="M4 9.5l1.4-5h13.2L20 9.5"/><path d="M4.5 9.5a2 2 0 0 0 3.7 0 2 2 0 0 0 3.7 0 2 2 0 0 0 3.7 0 2 2 0 0 0 3.7 0"/><path d="M5 12v8h14v-8M10 20v-5h4v5"/>'],
    ['in-knowledge', '<path d="M5 4.5h9a2 2 0 0 1 2 2V20H7a2 2 0 0 1-2-2V4.5z"/><path d="M16 6.5h3V20H7"/><path d="M8 8.5h5M8 11.5h5"/>']
  ];

  function injectSprite() {
    if (document.getElementById('nav-sprite')) return;
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" style="display:none" aria-hidden="true">';
    SPRITE.forEach(function (s) { svg += '<symbol id="' + s[0] + '" viewBox="0 0 24 24">' + s[1] + '</symbol>'; });
    svg += '</svg>';
    var d = document.createElement('div'); d.id = 'nav-sprite'; d.innerHTML = svg;
    document.body.appendChild(d);
  }

  /* ---------------- styles (no .css edits needed) ---------------- */
  var CSS = ''
    + '.nav{overflow:hidden}'
    + '.nav__scroll{flex:1;overflow-y:auto;min-height:0}'
    + '.nav__area{display:flex;align-items:center;gap:var(--s-3);width:auto;flex:none;min-height:54px;'
    + 'margin:8px 8px 6px;padding:8px 12px;border:1px solid var(--stroke);border-radius:var(--r-md);'
    + 'background:var(--accent-selected-bg);color:var(--text);cursor:pointer;text-align:left}'
    + '.nav__area:hover{background:var(--bg-hover);border-color:var(--accent)}'
    + '.nav__area>.ico{width:24px;height:24px;color:var(--accent);flex:none}'
    + '.nav__area__txt{flex:1;min-width:0;line-height:1.2}'
    + '.nav__area__cap{display:block;font-size:10px;letter-spacing:.6px;text-transform:uppercase;color:var(--text-2);font-weight:var(--fw-semibold)}'
    + '.nav__area__name{display:block;font-weight:var(--fw-bold);font-size:17px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
    + '.nav__area .chev{width:16px;height:16px;color:var(--text-2);flex:none}'
    + '.app--collapsed .nav__area{justify-content:center;padding:8px 0;gap:0;margin:8px 6px 6px}'
    + '.app--collapsed .nav__area__txt,.app--collapsed .nav__area .chev{display:none}'
    + '.nav__toptools{display:inline-flex;align-items:center;gap:2px;margin-left:8px;flex:none}'
    + '.nav__toptools .ico{color:var(--text-2)}'
    /* ----- top-bar (banner) utility cluster: settings + account, top-right ----- */
    + '.banner{position:relative;min-height:40px;height:auto;padding-top:0;padding-bottom:0}'
    + '.banner>span:first-of-type{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:32%}'
    + '.banner__tools{display:inline-flex;align-items:center;gap:2px;margin-left:12px;flex:none}'
    + '.banner__iconbtn{width:30px;height:30px;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;border:0;background:transparent;color:var(--text-2);cursor:pointer;text-decoration:none}'
    + '.banner__iconbtn:hover{background:rgba(0,0,0,.06);color:var(--text)}'
    + '.banner__iconbtn .ico{width:18px;height:18px}'
    + '.banner__avatar{width:28px;height:28px;border-radius:50%;background:var(--accent);color:#fff;display:inline-flex;align-items:center;justify-content:center;font-size:11px;font-weight:var(--fw-semibold);text-decoration:none;margin-left:4px;flex:none}'
    + '.banner__avatar:hover{filter:brightness(.94)}'
    + '.nav__areamenu{position:fixed;z-index:120;background:var(--bg);border:1px solid var(--stroke);'
    + 'border-radius:var(--r-md);box-shadow:var(--depth-16);padding:6px;min-width:236px;display:none}'
    + '.nav__areamenu.open{display:block}'
    + '.nav__areamenu__head{font-size:11px;color:var(--text-2);letter-spacing:.5px;text-transform:uppercase;padding:6px 10px 4px}'
    + '.nav__areaitem{display:flex;align-items:center;gap:var(--s-3);width:100%;padding:9px 10px;border:0;'
    + 'border-radius:var(--r-sm);background:transparent;color:var(--text);text-align:left;font-size:13px;cursor:pointer}'
    + '.nav__areaitem:hover{background:var(--bg-hover)}'
    + '.nav__areaitem .ico{width:18px;height:18px;color:var(--text-2);flex:none}'
    + '.nav__areaitem--active{background:var(--accent-selected-bg)}'
    + '.nav__areaitem--active .ico{color:var(--accent)}'
    + '.nav__areaitem--active span{font-weight:var(--fw-semibold)}'
    /* ----- mobile app launcher ----- */
    + '.m-launch{position:fixed;inset:0;z-index:140;display:none}'
    + '.m-launch.open{display:block}'
    + '.m-launch__scrim{position:absolute;inset:0;background:rgba(0,0,0,.34)}'
    + '.m-launch__sheet{position:absolute;left:50%;transform:translateX(-50%);bottom:0;width:100%;max-width:480px;'
    + 'background:var(--bg);border-radius:16px 16px 0 0;padding:0 16px calc(22px + env(safe-area-inset-bottom,0px));'
    + 'box-shadow:var(--depth-16);max-height:84vh;overflow:auto}'
    + '.m-launch__grab{width:40px;height:5px;border-radius:3px;background:var(--stroke-strong);margin:9px auto 6px}'
    + '.m-launch__title{font-size:20px;font-weight:var(--fw-bold);padding:6px 2px 14px}'
    + '.m-launch__grid{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;padding-bottom:6px}'
    + '.m-launch__tile{display:flex;flex-direction:column;align-items:center;gap:9px;padding:18px 6px;border:1px solid var(--stroke);'
    + 'border-radius:14px;background:var(--shell);color:var(--text);text-align:center;text-decoration:none}'
    + '.m-launch__tile .ico{width:26px;height:26px;color:var(--accent)}'
    + '.m-launch__tile span{font-size:12px;font-weight:var(--fw-semibold);line-height:1.2}'
    + '.m-launch__tile--active{border-color:var(--accent);background:var(--accent-selected-bg)}'
    /* current-app row on the More page */
    + '.m-appswitch{display:flex;align-items:center;gap:var(--s-3);width:100%;margin:0 0 4px;padding:14px var(--s-4);'
    + 'border:0;border-bottom:1px solid var(--stroke);background:var(--accent-selected-bg);color:var(--text);text-align:left;cursor:pointer}'
    + '.m-appswitch .lead{width:34px;height:34px;border-radius:8px;background:var(--accent);color:#fff;display:flex;align-items:center;justify-content:center;flex:none}'
    + '.m-appswitch .lead .ico{width:20px;height:20px;color:#fff}'
    + '.m-appswitch__t{flex:1;min-width:0}'
    + '.m-appswitch__cap{display:block;font-size:12px;color:var(--text-2)}'
    + '.m-appswitch__name{display:block;font-size:16px;font-weight:var(--fw-semibold)}'
    + '.m-appswitch .chev{width:18px;height:18px;color:var(--text-2);flex:none}'
    /* ----- global search bar + instant-results panel ----- */
    + '.gsearch{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:min(46vw,520px);z-index:50}'
    + '.gsearch__input{display:flex;align-items:center;gap:8px;height:30px;padding:0 12px;border-radius:var(--r-pill);border:1px solid var(--stroke-strong);background:var(--bg)}'
    + '.gsearch__input:focus-within{border-color:var(--accent);box-shadow:0 0 0 1px var(--accent)}'
    + '.gsearch__input .ico{width:16px;height:16px;color:var(--text-2)}'
    + '.gsearch__input input{border:0;outline:none;background:transparent;flex:1;min-width:0;font-size:13px;color:var(--text)}'
    + '.gpanel{position:fixed;z-index:130;background:var(--bg);border:1px solid var(--stroke);border-radius:var(--r-md);box-shadow:var(--depth-16);display:none;overflow:hidden}'
    + '.gpanel.open{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.05fr)}'
    + '.gpanel__col{min-width:0;max-height:64vh;overflow:auto}'
    + '.gpanel__col--left{border-right:1px solid var(--stroke);padding:6px 0}'
    + '.gpanel__head{font-size:11px;text-transform:uppercase;letter-spacing:.5px;color:var(--text-2);padding:10px 14px 4px}'
    + '.gpanel__sep{height:1px;background:var(--stroke);margin:6px 0}'
    + '.gitem{display:flex;align-items:center;gap:10px;padding:8px 14px;cursor:pointer;border:0;background:transparent;width:100%;text-align:left;color:var(--text);text-decoration:none}'
    + '.gitem:hover,.gitem.is-active{background:var(--accent-selected-bg)}'
    + '.gitem .ico{flex:none}'
    + '.gitem__q .ico{width:16px;height:16px;color:var(--text-2)}'
    + '.gitem__tile{width:30px;height:30px;border-radius:8px;flex:none;display:flex;align-items:center;justify-content:center;color:#fff}'
    + '.gitem__tile .ico{width:17px;height:17px;color:#fff}'
    + '.gitem__body{min-width:0;display:flex;flex-direction:column}'
    + '.gitem__name{font-size:13px;color:var(--accent-link);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
    + '.gitem__sub{font-size:12px;color:var(--text-2);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
    + '.gprev{padding:16px 18px}'
    + '.gprev__head{display:flex;align-items:center;gap:10px;margin-bottom:4px}'
    + '.gprev__tile{width:34px;height:34px;border-radius:8px;flex:none;display:flex;align-items:center;justify-content:center;color:#fff}'
    + '.gprev__tile .ico{width:20px;height:20px;color:#fff}'
    + '.gprev__name{font-size:18px;font-weight:var(--fw-semibold);color:var(--accent-link);line-height:1.2;text-decoration:none}'
    + '.gprev__type{font-size:12px;color:var(--text-2)}'
    + '.gprev__actions{display:flex;gap:8px;margin:12px 0 18px}'
    + '.gprev__actions .btn{height:30px}'
    + '.gprev__cols{display:grid;grid-template-columns:1fr 1fr;gap:20px}'
    + '.gprev__field{margin-bottom:12px}'
    + '.gprev__label{font-size:12px;color:var(--text-2);font-weight:var(--fw-semibold)}'
    + '.gprev__val{font-size:13px;color:var(--text);margin-top:2px}'
    + '.gprev__rlhead{font-size:13px;font-weight:var(--fw-semibold);margin-bottom:8px}'
    + '.gprev__rlitem{display:flex;align-items:center;gap:8px;padding:5px 0;color:var(--accent-link);font-size:13px}'
    + '.gprev__rlitem .ico{width:16px;height:16px;color:var(--accent);flex:none}'
    + '.gsplit{display:inline-flex;position:relative}'
    + '.gsplit__main{border-radius:var(--r-sm) 0 0 var(--r-sm)}'
    + '.gsplit__caret{border-left:1px solid var(--accent);border-radius:0 var(--r-sm) var(--r-sm) 0;padding:0 6px}'
    + '.gsplit__caret .ico{width:14px;height:14px}'
    + '.gsplit__menu{position:absolute;top:calc(100% + 4px);right:0;background:var(--bg);border:1px solid var(--stroke);border-radius:var(--r-md);box-shadow:var(--depth-16);min-width:172px;display:none;z-index:5;padding:4px}'
    + '.gsplit__menu.open{display:block}'
    + '.gsplit__mi{display:block;width:100%;text-align:left;padding:8px 10px;border:0;background:transparent;color:var(--text);font-size:13px;border-radius:var(--r-sm);cursor:pointer}'
    + '.gsplit__mi:hover{background:var(--bg-hover)}';

  function injectCSS() {
    if (document.getElementById('nav-css')) return;
    var st = document.createElement('style'); st.id = 'nav-css'; st.textContent = CSS;
    document.head.appendChild(st);
  }

  /* ---------------- the information architecture ---------------- */
  // item: [label, icon, desktopFile]   (mobile file derived below)
  var AREAS = [
    {
      id: 'sales', label: 'Sales', icon: 'in-crown',
      land: 'desktop-home.html',
      groups: [
        { t: 'My work', items: [['Home', 'in-home', 'desktop-home.html'], ['Dashboard', 'in-dashboard', 'desktop-dashboard.html'], ['Sales accelerator', 'in-rocket', 'desktop-accelerator.html'], ['Inbox', 'in-inbox', 'desktop-inbox.html']] },
        { t: 'Pipeline', items: [['Leads', 'in-leads', 'desktop-leads.html'], ['Opportunities', 'in-crown', 'desktop-grid.html'], ['Forecasts', 'in-forecast', 'desktop-forecasts.html']] },
        { t: 'Customers', items: [['Contacts', 'in-contacts', 'desktop-contacts.html'], ['Accounts', 'in-accounts', 'desktop-accounts.html']] },
        { t: 'Collateral', items: [['Price Books', 'in-tag', 'desktop-pricebooks.html'], ['Products', 'in-product', 'desktop-products.html'], ['Quotes', 'in-quote', 'desktop-quotes.html'], ['Orders', 'in-order', 'desktop-orders.html'], ['Invoices', 'in-invoice', 'desktop-invoices.html']] },
        { t: 'Activities', items: [['Calendar', 'in-calendar', 'desktop-calendar.html'], ['Tasks', 'in-tasks', 'desktop-tasks.html'], ['Calls', 'in-phone', 'desktop-calls.html']] },
        { t: 'Insights', items: [['Analytics', 'in-chart', 'desktop-analytics.html'], ['Resources', 'in-resources', 'desktop-resources.html']] }
      ],
      mtabs: [['Leads', 'in-leads', 'mobile-leads.html'], ['Contacts', 'in-contacts', 'mobile-contacts.html'], ['Opportunities', 'in-crown', 'mobile-opportunities.html', true]]
    },
    {
      id: 'service', label: 'Service', icon: 'in-case',
      land: 'desktop-cases.html',
      groups: [
        { t: 'My work', items: [['Home', 'in-home', 'desktop-home.html'], ['Dashboard', 'in-dashboard', 'desktop-dashboard.html'], ['Inbox', 'in-inbox', 'desktop-inbox.html']] },
        { t: 'Service', items: [['Cases', 'in-case', 'desktop-cases.html'], ['Quick Text', 'in-chat', 'desktop-quicktext.html'], ['Knowledge', 'in-knowledge', 'desktop-knowledge.html'], ['Bookings', 'in-calendar', 'desktop-bookings.html'], ['Dispatch', 'in-dispatch', 'desktop-dispatch.html']] },
        { t: 'Customers', items: [['Contacts', 'in-contacts', 'desktop-contacts.html'], ['Accounts', 'in-accounts', 'desktop-accounts.html']] },
        { t: 'Insights', items: [['Analytics', 'in-chart', 'desktop-analytics.html']] }
      ],
      mtabs: [['Cases', 'in-case', 'mobile-cases.html', true], ['Contacts', 'in-contacts', 'mobile-contacts.html'], ['Accounts', 'in-accounts', 'mobile-accounts.html']]
    },
    {
      id: 'marketing', label: 'Marketing', icon: 'in-megaphone',
      land: 'desktop-marketinghub.html',
      groups: [
        { t: 'My work', items: [['Home', 'in-home', 'desktop-home.html'], ['Dashboard', 'in-dashboard', 'desktop-dashboard.html']] },
        { t: 'Marketing', items: [['Marketing', 'in-megaphone', 'desktop-marketinghub.html'], ['List Emails', 'in-mail', 'desktop-listemails.html'], ['Campaigns', 'in-megaphone', 'desktop-campaigns.html'], ['Automations', 'in-bolt', 'desktop-automations.html'], ['Outreach', 'in-mail', 'desktop-outreach.html'], ['Studio', 'in-spark', 'desktop-studio.html'], ['Templates', 'in-doc', 'desktop-templates.html']] },
        { t: 'Audience', items: [['Leads', 'in-leads', 'desktop-leads.html'], ['Contacts', 'in-contacts', 'desktop-contacts.html'], ['Accounts', 'in-accounts', 'desktop-accounts.html']] }
      ],
      mtabs: [['Campaigns', 'in-megaphone', 'mobile-campaigns.html', true], ['Leads', 'in-leads', 'mobile-leads.html'], ['Contacts', 'in-contacts', 'mobile-contacts.html']]
    },
    {
      id: 'commerce', label: 'Commerce', icon: 'in-cart',
      land: 'desktop-store.html',
      groups: [
        { t: 'My work', items: [['Home', 'in-home', 'desktop-home.html'], ['Dashboard', 'in-dashboard', 'desktop-dashboard.html']] },
        { t: 'Commerce', items: [['Store', 'in-store', 'desktop-store.html'], ['Products', 'in-product', 'desktop-products.html'], ['Orders', 'in-order', 'desktop-orders.html'], ['Invoices', 'in-invoice', 'desktop-invoices.html']] }
      ],
      mtabs: [['Products', 'in-product', 'mobile-products.html', true], ['Orders', 'in-order', 'mobile-orders.html'], ['Invoices', 'in-invoice', 'mobile-invoices.html']]
    },
    {
      id: 'finance', label: 'Finance', icon: 'in-invoice',
      land: 'desktop-invoices.html',
      groups: [
        { t: 'My work', items: [['Home', 'in-home', 'desktop-home.html'], ['Dashboard', 'in-dashboard', 'desktop-dashboard.html']] },
        { t: 'Finance', items: [['Invoices', 'in-invoice', 'desktop-invoices.html'], ['Estimates', 'in-quote', 'desktop-estimates.html'], ['Expenses', 'in-receipt', 'desktop-expenses.html'], ['Payments', 'in-money', 'desktop-payments.html'], ['Recurring', 'in-refresh', 'desktop-recurring.html']] },
        { t: 'Reports', items: [['Financial reports', 'in-report', 'desktop-finreport.html'], ['Finance overview', 'in-dashboard', 'desktop-finance.html'], ['Billing', 'in-money', 'desktop-billing.html']] }
      ],
      mtabs: [['Invoices', 'in-invoice', 'mobile-invoices.html', true], ['Estimates', 'in-quote', 'mobile-estimates.html'], ['Expenses', 'in-receipt', 'mobile-expenses.html']]
    },
    {
      id: 'supply', label: 'Supply Chain', icon: 'in-box',
      land: 'desktop-inventory.html',
      groups: [
        { t: 'My work', items: [['Home', 'in-home', 'desktop-home.html'], ['Dashboard', 'in-dashboard', 'desktop-dashboard.html']] },
        { t: 'Supply Chain', items: [['Inventory', 'in-box', 'desktop-inventory.html'], ['Suppliers', 'in-building', 'desktop-suppliers.html'], ['Purchase Orders', 'in-order', 'desktop-purchaseorders.html'], ['Warehouse', 'in-warehouse', 'desktop-warehouse.html'], ['Products', 'in-product', 'desktop-products.html']] }
      ],
      mtabs: [['Inventory', 'in-box', 'mobile-inventory.html', true], ['Suppliers', 'in-building', 'mobile-suppliers.html'], ['Products', 'in-product', 'mobile-products.html']]
    },
    {
      id: 'analytics', label: 'Analytics', icon: 'in-chart',
      land: 'desktop-dashboard.html',
      groups: [
        { t: 'My work', items: [['Home', 'in-home', 'desktop-home.html'], ['Inbox', 'in-inbox', 'desktop-inbox.html']] },
        { t: 'Insights', items: [['Dashboard', 'in-dashboard', 'desktop-dashboard.html'], ['Reports', 'in-report', 'desktop-reports.html'], ['Analytics', 'in-chart', 'desktop-analytics.html'], ['Forecasts', 'in-forecast', 'desktop-forecasts.html'], ['Copilot', 'in-spark', 'desktop-copilot.html']] }
      ],
      mtabs: [['Dashboard', 'in-dashboard', 'mobile-dashboard.html', true], ['Forecasts', 'in-forecast', 'mobile-forecasts.html'], ['Inbox', 'in-inbox', 'mobile-inbox.html']]
    }
  ];

  var SETTINGS = { d: 'desktop-settings.html', m: 'mobile-settings.html' };
  var SEARCH = { d: 'desktop-search.html', m: 'mobile-search.html' };

  /* detail pages → their list page, so the right area + item highlights */
  var DETAIL_MAP = {
    'desktop-record.html': 'desktop-grid.html', 'desktop-contact.html': 'desktop-contacts.html',
    'desktop-account.html': 'desktop-accounts.html', 'desktop-lead.html': 'desktop-leads.html',
    'desktop-supplier.html': 'desktop-suppliers.html', 'desktop-expense.html': 'desktop-expenses.html',
    'desktop-estimate.html': 'desktop-estimates.html', 'desktop-invoice.html': 'desktop-invoices.html',
    'desktop-order.html': 'desktop-orders.html', 'desktop-product.html': 'desktop-products.html',
    'desktop-quote.html': 'desktop-quotes.html', 'desktop-purchaseorder.html': 'desktop-purchaseorders.html',
    'desktop-campaign.html': 'desktop-campaigns.html', 'desktop-case.html': 'desktop-cases.html',
    'desktop-recurring-plan.html': 'desktop-recurring.html',
    'mobile-record.html': 'mobile-opportunities.html', 'mobile-contact.html': 'mobile-contacts.html',
    'mobile-account.html': 'mobile-accounts.html', 'mobile-lead.html': 'mobile-leads.html',
    'mobile-estimate.html': 'mobile-estimates.html', 'mobile-expense.html': 'mobile-expenses.html',
    'mobile-invoice.html': 'mobile-invoices.html', 'mobile-order.html': 'mobile-orders.html',
    'mobile-product.html': 'mobile-products.html', 'mobile-quote.html': 'mobile-quotes.html',
    'mobile-campaign.html': 'mobile-campaigns.html', 'mobile-case.html': 'mobile-cases.html'
  };

  var LS_AREA = 'bizsuite.area.v1';

  /* ---------------- helpers ---------------- */
  function file() {
    var p = location.pathname.split('/').pop() || 'desktop-home.html';
    return p;
  }
  function listFile(f) { return DETAIL_MAP[f] || f; }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function ico(id, cls) { return '<svg class="ico' + (cls ? ' ' + cls : '') + '"><use href="#' + id + '"/></svg>'; }
  function areaById(id) { for (var i = 0; i < AREAS.length; i++) if (AREAS[i].id === id) return AREAS[i]; return null; }

  // areas that contain a given (desktop) list file
  function areasForFile(lf) {
    var out = [];
    AREAS.forEach(function (a) {
      var hit = false;
      a.groups.forEach(function (g) { g.items.forEach(function (it) { if (it[2] === lf) hit = true; }); });
      if (hit) out.push(a);
    });
    return out;
  }

  function storedArea() {
    try { var v = localStorage.getItem(LS_AREA); return v && areaById(v) ? v : null; } catch (e) { return null; }
  }
  function setStoredArea(id) { try { localStorage.setItem(LS_AREA, id); } catch (e) {} }

  // Resolve the active area for the current page.
  function resolveArea(isMobile) {
    var lf = listFile(file());
    // map mobile list file back to a desktop list file for matching
    var dlf = isMobile ? lf.replace(/^mobile-/, 'desktop-') : lf;
    if (dlf === 'desktop-opportunities.html') dlf = 'desktop-grid.html';
    var matches = areasForFile(dlf);
    if (matches.length === 1) { setStoredArea(matches[0].id); return matches[0]; }
    var st = storedArea();
    if (st) {
      // if current page belongs to several areas and the stored one is among them, keep it
      if (matches.length > 1) { for (var i = 0; i < matches.length; i++) if (matches[i].id === st) return matches[i]; }
      return areaById(st);
    }
    if (matches.length) { setStoredArea(matches[0].id); return matches[0]; }
    return AREAS[0];
  }

  /* mobile file resolver: prefer mobile-X if it exists, else fall back to desktop-X */
  var MOBILE_PAGES = ('accelerator account accounts bookings calendar calls campaign campaigns case cases contact contacts '
    + 'dashboard estimate estimates expense expenses forecasts home inbox inventory invoice invoices lead leads more '
    + 'opportunities order orders product products quote quotes record resources search settings suppliers tasks team').split(' ');
  function mobileHref(desktopFile) {
    var base = desktopFile.replace(/^desktop-/, '').replace(/\.html$/, '');
    if (base === 'grid') base = 'opportunities';
    return MOBILE_PAGES.indexOf(base) > -1 ? 'mobile-' + base + '.html' : desktopFile;
  }

  /* ============================================================
     DESKTOP
     ============================================================ */
  function renderDesktop(nav) {
    var area = resolveArea(false);
    var activeLf = listFile(file());
    if (activeLf === 'desktop-opportunities.html') activeLf = 'desktop-grid.html';

    var html = ''
      + '<button class="nav__area" id="navArea" aria-haspopup="true" aria-expanded="false">'
      + ico(area.icon)
      + '<span class="nav__area__txt"><span class="nav__area__cap">Division</span>'
      + '<span class="nav__area__name">' + esc(area.label) + '</span></span>'
      + '<svg class="ico chev"><use href="#in-chev-down"/></svg>'
      + '</button>'
      + '<div class="nav__scroll">';

    area.groups.forEach(function (g) {
      html += '<div class="nav__group"><div class="nav__group-title">' + esc(g.t) + '</div>';
      g.items.forEach(function (it) {
        var on = it[2] === activeLf;
        html += '<a class="nav__item' + (on ? ' nav__item--active' : '') + '" href="' + it[2] + '">'
          + ico(it[1]) + '<span>' + esc(it[0]) + '</span></a>';
      });
      html += '</div>';
    });

    html += '</div>';

    nav.innerHTML = html;

    injectTopBar();
    injectSearch();
    injectTopRight();
    buildAreaMenu(area);
  }

  /* settings + notifications + account avatar, top-right of the top bar
     (SalesOS-style global utilities; owner: settings + account, right top) */
  function injectTopBar() {
    var banner = document.querySelector('.banner');
    if (!banner || banner.querySelector('.banner__tools')) return;
    var wrap = document.createElement('span');
    wrap.className = 'banner__tools';
    wrap.innerHTML =
        '<a class="banner__iconbtn" href="desktop-resources.html" aria-label="Help">' + ico('in-help') + '</a>'
      + '<a class="banner__iconbtn" href="desktop-notifications.html" aria-label="Notifications">' + ico('in-bell') + '</a>'
      + '<a class="banner__iconbtn" href="' + SETTINGS.d + '" aria-label="Settings">' + ico('in-settings') + '</a>'
      + '<a class="banner__avatar" href="desktop-profile.html" aria-label="Account" title="Nguyen Tam">NT</a>';
    banner.appendChild(wrap);
  }

  /* nav-collapse toggle on the right of the command bar (nav control) */
  function injectTopRight() {
    var bar = document.querySelector('.cmdbar');
    if (!bar || bar.querySelector('.nav__toptools')) return;
    if (!bar.querySelector('.cmdbar__spacer')) {
      var sp = document.createElement('span'); sp.className = 'cmdbar__spacer'; bar.appendChild(sp);
    }
    var wrap = document.createElement('span');
    wrap.className = 'nav__toptools';
    wrap.innerHTML = '<button class="btn btn--icon btn--subtle" id="navCollapse" aria-label="Toggle navigation">' + ico('in-menu') + '</button>';
    bar.appendChild(wrap);
    var app = document.getElementById('app');
    var c = wrap.querySelector('#navCollapse');
    if (c && app) c.addEventListener('click', function () { app.classList.toggle('app--collapsed'); });
  }

  function buildAreaMenu(area) {
    var menu = document.getElementById('navAreaMenu');
    if (!menu) { menu = document.createElement('div'); menu.id = 'navAreaMenu'; menu.className = 'nav__areamenu'; document.body.appendChild(menu); }
    var rows = AREAS.map(function (a) {
      return '<button class="nav__areaitem' + (a.id === area.id ? ' nav__areaitem--active' : '') + '" data-area="' + a.id + '">'
        + ico(a.icon) + '<span>' + esc(a.label) + '</span></button>';
    }).join('');
    menu.innerHTML = '<div class="nav__areamenu__head">Division</div>' + rows;

    var btn = document.getElementById('navArea');
    if (btn) {
      btn.addEventListener('click', function (e) {
        e.stopPropagation();
        var open = menu.classList.toggle('open');
        btn.setAttribute('aria-expanded', open ? 'true' : 'false');
        if (open) {
          var r = btn.getBoundingClientRect();
          menu.style.left = r.left + 'px';
          menu.style.width = Math.max(236, r.width) + 'px';
          menu.style.top = (r.bottom + 6) + 'px';
          menu.style.bottom = 'auto';
        }
      });
    }
    menu.addEventListener('click', function (e) {
      var it = e.target.closest('[data-area]'); if (!it) return;
      var a = areaById(it.getAttribute('data-area')); if (!a) return;
      setStoredArea(a.id);
      location.href = a.land;
    });
  }

  /* ============================================================
     MOBILE
     ============================================================ */
  function renderMobileTabbar(bar) {
    var area = resolveArea(true);
    var here = file();
    var activeLf = listFile(here);

    function tab(label, icon, href, featured) {
      var on = href === here || href === activeLf || mobileHref(listFile(here)) === href;
      return '<a class="m-tab' + (on ? ' m-tab--active' : '') + (featured ? ' m-tab--featured' : '') + '" href="' + href + '">'
        + ico(icon) + '<span class="m-tab__label">' + esc(label) + '</span></a>';
    }
    var html = tab('Home', 'in-home', 'mobile-home.html', false);
    area.mtabs.forEach(function (t) { html += tab(t[0], t[1], t[2], !!t[3]); });
    html += tab('Menu', 'in-menu', 'mobile-more.html', false);
    bar.innerHTML = html;
  }

  function ensureLauncher() {
    var el = document.getElementById('mLaunch');
    if (el) return el;
    var area = resolveArea(true);
    var tiles = AREAS.map(function (a) {
      return '<a class="m-launch__tile' + (a.id === area.id ? ' m-launch__tile--active' : '') + '" href="' + mobileHref(a.land) + '" data-area="' + a.id + '">'
        + ico(a.icon) + '<span>' + esc(a.label) + '</span></a>';
    }).join('');
    el = document.createElement('div');
    el.id = 'mLaunch'; el.className = 'm-launch';
    el.innerHTML = '<div class="m-launch__scrim" data-close></div>'
      + '<div class="m-launch__sheet"><div class="m-launch__grab"></div>'
      + '<div class="m-launch__title">Switch division</div>'
      + '<div class="m-launch__grid">' + tiles + '</div></div>';
    document.body.appendChild(el);
    el.addEventListener('click', function (e) {
      if (e.target.closest('[data-close]')) { el.classList.remove('open'); return; }
      var t = e.target.closest('[data-area]');
      if (t) { setStoredArea(t.getAttribute('data-area')); /* link navigates */ }
    });
    return el;
  }
  function openLauncher() { ensureLauncher().classList.add('open'); }

  function renderMorePage() {
    var body = document.querySelector('.m-body');
    if (!body) return;
    var area = resolveArea(true);
    var html = ''
      + '<button class="m-appswitch" data-app-launcher>'
      + '<span class="lead">' + ico(area.icon) + '</span>'
      + '<span class="m-appswitch__t"><span class="m-appswitch__cap">Current division</span>'
      + '<span class="m-appswitch__name">' + esc(area.label) + '</span></span>'
      + '<svg class="ico chev"><use href="#in-apps"/></svg></button>'
      + '<a class="m-row" href="' + SEARCH.m + '">' + ico('in-search') + '<span class="m-row__label">Search</span>' + chev() + '</a>'
      + '<a class="m-row" href="#">' + ico('in-clock') + '<span class="m-row__label">Recent</span>' + chev() + '</a>'
      + '<a class="m-row" href="#">' + ico('in-pin') + '<span class="m-row__label">Pinned</span>' + chev() + '</a>'
      + '<a class="m-row" href="' + SETTINGS.m + '">' + ico('in-settings') + '<span class="m-row__label">Settings</span>' + chev() + '</a>';

    area.groups.forEach(function (g) {
      html += '<div class="m-section">' + esc(g.t) + '</div>';
      g.items.forEach(function (it) {
        html += '<a class="m-row" href="' + mobileHref(it[2]) + '">' + ico(it[1]) + '<span class="m-row__label">' + esc(it[0]) + '</span>' + chev() + '</a>';
      });
    });
    body.innerHTML = html;
  }
  function chev() { return '<svg class="m-row__chev"><use href="#in-chev-right"/></svg>'; }

  /* ============================================================
     GLOBAL SEARCH (instant results + live hover preview) — desktop
     ============================================================ */
  var GSUGGEST = ['test leads', 'accounts with account type 其他', 'accounts with industry consulting'];
  var GLISTS = [['My Invoices', 'Invoices List', 'desktop-invoices.html'], ['All Open Leads', 'Leads List', 'desktop-leads.html'], ['All Open Cases', 'Cases List', 'desktop-cases.html']];
  var GRECENT = [
    { id: 'r1', type: 'Report', name: 'Open Cases for Accounts I Own', icon: 'in-report', tile: '#008272', href: 'desktop-reports.html' },
    { id: 'r2', type: 'Lead', name: 'test', icon: 'in-leads', tile: '#008272', href: 'desktop-lead.html',
      fields: [['Company', 'test'], ['Lead Status', 'Contacted'], ['Email', '---'], ['Owner Alias', 'Nguye']],
      related: ['Activities (0)', 'Campaigns (0)', 'Notes & Attachments (0)', 'Files (0)'], act: 'lead' },
    { id: 'r3', type: 'Opportunity', name: 'Ipads 579th grn', sub: 'Mobile Klinik Edmonton Tamarack', icon: 'in-crown', tile: '#d83b01', href: 'desktop-record.html',
      fields: [['Account Name', 'Mobile Klinik Edmonton Ta…'], ['Stage', 'Propose'], ['Close Date', '26/06/2026'], ['Opportunity Owner Alias', 'Nguye']],
      related: ['Contact Roles (0)', 'Partners (0)', 'Products (0)', 'Notes & Attachments (0)', 'Files (0)', 'Stage History (1)', 'Invoices (0)'], act: 'oppty' },
    { id: 'r4', type: 'Opportunity', name: 'New Business', sub: 'Ismail', icon: 'in-crown', tile: '#d83b01', href: 'desktop-record.html',
      fields: [['Account Name', 'Ismail'], ['Stage', 'Qualify'], ['Close Date', '---'], ['Opportunity Owner Alias', 'Nguye']],
      related: ['Contact Roles (0)', 'Partners (0)', 'Products (0)', 'Notes & Attachments (0)', 'Files (0)', 'Stage History (1)', 'Invoices (0)'], act: 'oppty' },
    { id: 'r5', type: 'Account', name: 'Mobile Klinik Edmonton Tamarack', icon: 'in-building', tile: '#0078d4', href: 'desktop-account.html',
      fields: [['Phone', '+1 780-555-0142'], ['Industry', 'Retail'], ['Account Owner Alias', 'Nguye']],
      related: ['Contacts (1)', 'Opportunities (1)', 'Cases (0)', 'Partners (0)', 'Files (0)', 'Notes & Attachments (0)'], act: 'account' }
  ];
  var gActive = null;

  function relIcon(name) {
    var n = name.toLowerCase();
    if (n.indexOf('contact') > -1) return 'in-contacts';
    if (n.indexOf('opportunit') > -1) return 'in-crown';
    if (n.indexOf('case') > -1) return 'in-case';
    if (n.indexOf('product') > -1) return 'in-product';
    if (n.indexOf('invoice') > -1) return 'in-invoice';
    if (n.indexOf('partner') > -1) return 'in-accounts';
    if (n.indexOf('campaign') > -1) return 'in-megaphone';
    if (n.indexOf('activit') > -1 || n.indexOf('stage') > -1) return 'in-refresh';
    return 'in-doc';
  }
  function gById(id) { for (var i = 0; i < GRECENT.length; i++) if (GRECENT[i].id === id) return GRECENT[i]; return null; }
  function gDefault() { for (var i = 0; i < GRECENT.length; i++) if (GRECENT[i].fields) return GRECENT[i]; return null; }

  function renderSearchLeft(q) {
    q = (q || '').trim().toLowerCase();
    var html = '';
    if (q) {
      html += '<button class="gitem gitem__q" data-go="1">' + ico('in-search')
        + '<span class="gitem__body"><span class="gitem__name" style="color:var(--text)">Search "' + esc(q) + '" in All</span></span></button>'
        + '<div class="gpanel__sep"></div>';
    } else {
      html += '<div class="gpanel__head">Suggestions</div>';
      GSUGGEST.forEach(function (s) {
        html += '<button class="gitem gitem__q" data-fill="' + esc(s) + '">' + ico('in-search')
          + '<span class="gitem__body"><span class="gitem__name" style="color:var(--text)">' + esc(s) + '</span></span></button>';
      });
      html += '<div class="gpanel__sep"></div>';
    }
    html += '<div class="gpanel__head">Recent</div>';
    var recs = GRECENT.filter(function (r) { return !q || (r.name + ' ' + r.type + ' ' + (r.sub || '')).toLowerCase().indexOf(q) > -1; });
    if (!recs.length) html += '<div style="padding:8px 14px;color:var(--text-2);font-size:13px">No matching records.</div>';
    recs.forEach(function (r) {
      html += '<button class="gitem' + (gActive && gActive.id === r.id ? ' is-active' : '') + '" data-rec="' + r.id + '">'
        + '<span class="gitem__tile" style="background:' + r.tile + '">' + ico(r.icon) + '</span>'
        + '<span class="gitem__body"><span class="gitem__name">' + esc(r.name) + '</span>'
        + '<span class="gitem__sub">' + esc(r.type) + (r.sub ? ' · ' + esc(r.sub) : '') + '</span></span></button>';
    });
    if (!q) {
      html += '<div class="gpanel__sep"></div>';
      GLISTS.forEach(function (l) {
        html += '<a class="gitem" href="' + l[2] + '">' + ico('in-tasks')
          + '<span class="gitem__body"><span class="gitem__name" style="color:var(--text)">' + esc(l[0]) + '</span>'
          + '<span class="gitem__sub">' + esc(l[1]) + '</span></span></a>';
      });
    }
    return html;
  }

  function renderSearchPreview(r) {
    if (!r) return '<div class="gprev" style="color:var(--text-2)">Hover a record to preview it.</div>';
    var actions;
    if (r.act === 'account') {
      actions = '<span class="gsplit">'
        + '<button class="btn btn--outline gsplit__main" data-create="contact">New Contact</button>'
        + '<button class="btn btn--outline gsplit__caret" data-split aria-label="More actions">' + ico('in-chev-down') + '</button>'
        + '<div class="gsplit__menu"><button class="gsplit__mi" data-create="opportunity">New Opportunity</button>'
        + '<button class="gsplit__mi" data-prevact="edit">Edit</button>'
        + '<button class="gsplit__mi" data-prevact="delete">Delete</button></div>'
        + '</span>';
    } else {
      actions = '<button class="btn btn--outline" data-prevact="edit">Edit</button>'
        + '<button class="btn btn--outline" data-prevact="delete">Delete</button>';
    }
    var fields = (r.fields || []).map(function (f) {
      return '<div class="gprev__field"><div class="gprev__label">' + esc(f[0]) + '</div><div class="gprev__val">' + esc(f[1]) + '</div></div>';
    }).join('');
    var related = (r.related || []).map(function (x) {
      return '<div class="gprev__rlitem">' + ico(relIcon(x)) + '<span>' + esc(x) + '</span></div>';
    }).join('');
    return '<div class="gprev">'
      + '<div class="gprev__head"><span class="gprev__tile" style="background:' + r.tile + '">' + ico(r.icon) + '</span>'
      + '<span><a class="gprev__name" href="' + (r.href || '#') + '">' + esc(r.name) + '</a><div class="gprev__type">' + esc(r.type) + '</div></span></div>'
      + '<div class="gprev__actions">' + actions + '</div>'
      + '<div class="gprev__cols"><div>' + fields + '</div>'
      + '<div><div class="gprev__rlhead">Related List Quick Links</div>' + related + '</div></div>'
      + '</div>';
  }

  function buildSearchPanel() {
    var p = document.getElementById('gpanel');
    if (p) return p;
    p = document.createElement('div'); p.id = 'gpanel'; p.className = 'gpanel';
    p.innerHTML = '<div class="gpanel__col gpanel__col--left" id="gleft"></div><div class="gpanel__col gpanel__col--right" id="gright"></div>';
    document.body.appendChild(p);

    p.addEventListener('mouseover', function (e) {
      var it = e.target.closest('[data-rec]'); if (!it) return;
      var r = gById(it.getAttribute('data-rec'));
      if (r && r !== gActive) {
        gActive = r;
        document.getElementById('gright').innerHTML = renderSearchPreview(r);
        p.querySelectorAll('.gitem.is-active').forEach(function (x) { x.classList.remove('is-active'); });
        it.classList.add('is-active');
      }
    });
    p.addEventListener('click', function (e) {
      if (e.target.closest('[data-create]')) { closeSearch(); return; }      /* app.js opens the composer */
      var split = e.target.closest('[data-split]');
      if (split) { e.stopPropagation(); var m = p.querySelector('.gsplit__menu'); if (m) m.classList.toggle('open'); return; }
      var pa = e.target.closest('[data-prevact]');
      if (pa) {
        var act = pa.getAttribute('data-prevact'); closeSearch();
        if (act === 'edit' && gActive) location.href = gActive.href || '#';
        else if (act === 'delete') { if (window.confirm('Delete this record?') && window.bizToast) window.bizToast('Record deleted'); }
        return;
      }
      var go = e.target.closest('[data-go]'); if (go) { location.href = 'desktop-search.html'; return; }
      var fill = e.target.closest('[data-fill]');
      if (fill) {
        var inp = document.getElementById('gsearchInput');
        if (inp) { inp.value = fill.getAttribute('data-fill'); inp.focus(); document.getElementById('gleft').innerHTML = renderSearchLeft(inp.value); }
        return;
      }
      var rec = e.target.closest('[data-rec]');
      if (rec) { var r2 = gById(rec.getAttribute('data-rec')); if (r2) location.href = r2.href || '#'; }
    });
    return p;
  }

  function paintSearch(q) {
    if (!gActive) gActive = gDefault();
    document.getElementById('gleft').innerHTML = renderSearchLeft(q);
    document.getElementById('gright').innerHTML = renderSearchPreview(gActive);
  }
  function openSearch(input) {
    var p = buildSearchPanel();
    paintSearch(input.value);
    p.classList.add('open');
    var r = input.getBoundingClientRect();
    var pw = Math.min(940, window.innerWidth * 0.94);
    p.style.width = pw + 'px';
    p.style.left = Math.min(Math.max(8, r.left + r.width / 2 - pw / 2), window.innerWidth - pw - 8) + 'px';
    p.style.top = (r.bottom + 6) + 'px';
  }
  function closeSearch() { var p = document.getElementById('gpanel'); if (p) p.classList.remove('open'); }

  function injectSearch() {
    var banner = document.querySelector('.banner');
    if (!banner || banner.querySelector('.gsearch')) return;
    var box = document.createElement('div');
    box.className = 'gsearch';
    box.innerHTML = '<div class="gsearch__input">' + ico('in-search') + '<input type="text" id="gsearchInput" placeholder="Search…" autocomplete="off"></div>';
    banner.appendChild(box);
    var input = box.querySelector('#gsearchInput');
    input.addEventListener('focus', function () { openSearch(input); });
    input.addEventListener('click', function (e) { e.stopPropagation(); openSearch(input); });
    input.addEventListener('input', function () {
      var p = document.getElementById('gpanel');
      if (!p || !p.classList.contains('open')) openSearch(input);
      else document.getElementById('gleft').innerHTML = renderSearchLeft(input.value);
    });
    input.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') { if (input.value.trim()) location.href = 'desktop-search.html'; }
      else if (e.key === 'Escape') { closeSearch(); input.blur(); }
    });
  }

  /* ============================================================
     BOOT
     ============================================================ */
  function boot() {
    injectSprite();
    injectCSS();

    var nav = document.querySelector('.nav');
    if (nav) renderDesktop(nav);

    var bar = document.querySelector('.m-tabbar');
    if (bar) renderMobileTabbar(bar);

    if (file() === 'mobile-more.html') renderMorePage();

    // global click wiring (launcher triggers + outside-close for area menu)
    document.addEventListener('click', function (e) {
      if (e.target.closest('[data-app-launcher]') || e.target.closest('.m-header__action[aria-label="Switch app"]')) {
        e.preventDefault(); openLauncher(); return;
      }
      var menu = document.getElementById('navAreaMenu');
      if (menu && menu.classList.contains('open') && !e.target.closest('#navAreaMenu') && !e.target.closest('#navArea')) {
        menu.classList.remove('open');
        var b = document.getElementById('navArea'); if (b) b.setAttribute('aria-expanded', 'false');
      }
      var gp = document.getElementById('gpanel');
      if (gp && gp.classList.contains('open') && !e.target.closest('#gpanel') && !e.target.closest('.gsearch')) {
        gp.classList.remove('open');
      }
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
