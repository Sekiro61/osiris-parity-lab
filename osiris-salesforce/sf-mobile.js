/* ============================================================
   SalesOS — shared MOBILE chrome (SalesOS mobile app, Osiris-Fluent skin).
   Sibling to sf.js (desktop). Each mobile screen is minimal:
     <body data-mscreen="leads" data-title="Leads" data-area="leads"
           data-new="New Lead" [data-type="record"] [data-back="mobile-leads.html"]>
       <main id="sf-m-main" class="m-body"> ...content... </main>
   This engine wraps it in .m-app + injects the status bar, app bar,
   title bar, bottom tab bar and home indicator. Styles = slds-mobile.css.
   ============================================================ */
(function () {
  'use strict';
  if (window.__sfMobile) return; window.__sfMobile = true;

  var SPR = {
    home: '<path d="M3.5 11.5L12 4l8.5 7.5"/><path d="M5.5 10v9.5h4.5v-6h4v6h4.5V10"/>',
    lead: '<circle cx="10.5" cy="8" r="3.3"/><path d="M4.5 19.5c0-3.4 2.7-5.6 6-5.6 1.05 0 2.05.23 2.95.66"/><path d="M18 14.3v5.4M15.3 17h5.4"/>',
    contact: '<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="11" r="2.3"/><path d="M5.5 16.4c.6-1.6 2-2.5 3.5-2.5s2.9.9 3.5 2.5M15.5 9.5H19M15.5 12.5H19"/>',
    opportunity: '<circle cx="5" cy="7" r="1.2"/><circle cx="12" cy="5" r="1.2"/><circle cx="19" cy="7" r="1.2"/><path d="M4.2 16l-1-7.5 4 3.2L12 6l4.8 5.7 4-3.2-1 7.5z"/><path d="M6 19h12"/>',
    more: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="M20 20l-4.4-4.4"/>',
    bell: '<path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.8 1.8H4.2L6 16.5z"/><path d="M10 20.3a2 2 0 0 0 4 0"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    chevl: '<path d="M15 5l-7 7 7 7"/>',
    chevr: '<path d="M9 5l7 7-7 7"/>',
    wifi: '<path d="M2 8.5a15 15 0 0 1 20 0M5 12a10 10 0 0 1 14 0M8 15.5a5 5 0 0 1 8 0"/><circle cx="12" cy="19" r="1" fill="currentColor" stroke="none"/>'
  };
  function ic(id, cls) { return '<svg class="' + (cls || '') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">' + (SPR[id] || '') + '</svg>'; }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }

  // Osiris azure-eye mark (matches desktop sf.js)
  var LOGO = '<svg viewBox="0 0 102 48" preserveAspectRatio="xMidYMid meet" aria-label="Osiris"><path fill-rule="evenodd" clip-rule="evenodd" d="M65.5385 33.0769C62.3077 33.8461 58.4182 34.0121 58.4182 34.0121C64.1281 30.4405 67.6923 12 48.5048 10.417C41.878 9.87029 31.7088 11.9064 26.4189 14.1523C28.7202 9.65426 33.3751 4.0056 35.5382 1.85777C40.7866 0.447716 45.2491 0 48.5048 0C57.9461 0 66.2007 4.23851 70.9231 12.6154C74.1785 18.3901 72.0534 28.2038 71.3846 30.9231C71.3846 30.9231 68.7692 32.3077 65.5385 33.0769ZM30.4368 3.53846C25.1735 9.71068 17.9598 16.0637 14.634 23.8462C23.1312 36.6478 31.9705 44.8559 41.1996 47.6923C22.8856 45.9294 5.66479 31 0 23.8462C9.64323 13.9017 21.9827 7.00457 30.4368 3.53846Z" fill="#2B88D8"/><path fill-rule="evenodd" clip-rule="evenodd" d="M35.6925 14.9231C38.9233 14.1539 42.8128 13.9879 42.8128 13.9879C37.1029 17.5595 33.5387 36 52.7262 37.583C59.3529 38.1297 69.5221 36.0936 74.8121 33.8477C72.5108 38.3457 67.8558 43.9944 65.6928 46.1422C60.4444 47.5523 55.9819 48 52.7262 48C43.2849 48 35.0302 43.7615 30.3079 35.3846C27.0525 29.6099 29.1776 19.7962 29.8463 17.0769C29.8463 17.0769 32.4617 15.6923 35.6925 14.9231ZM70.7941 44.4615C76.0574 38.2893 83.2712 31.9363 86.5969 24.1538C78.0997 11.3522 69.2605 3.14405 60.0314 0.307693C78.3454 2.07056 95.5662 17 101.231 24.1538C91.5877 34.0983 79.2483 40.9954 70.7941 44.4615Z" fill="#2B88D8"/><circle cx="50.6753" cy="24.0481" r="8.30987" fill="#0F5BA0"/></svg>';

  // bottom tab bar — mirrors the Fluent mobile nav
  var TABS = [
    ['Home', 'mobile-home.html', 'home', 'home'],
    ['Leads', 'mobile-leads.html', 'lead', 'leads'],
    ['Contacts', 'mobile-contacts.html', 'contact', 'contacts'],
    ['Opportunities', 'mobile-opportunities.html', 'opportunity', 'opps'],
    ['Menu', 'mobile-more.html', 'more', 'more']
  ];

  function boot() {
    var b = document.body, d = b.dataset;
    var main = document.getElementById('sf-m-main');
    if (!main) return;
    var area = d.area || 'more';
    var isRecord = d.type === 'record';

    // status bar
    var status = '<div class="m-statusbar"><span>9:41</span><span class="m-statusbar__r">'
      + '<svg viewBox="0 0 24 14" width="20" height="13" aria-hidden="true"><g fill="currentColor"><rect x="0" y="9" width="3" height="5" rx="1"/><rect x="5" y="6" width="3" height="8" rx="1"/><rect x="10" y="3" width="3" height="11" rx="1"/><rect x="15" y="0" width="3" height="14" rx="1"/></g></svg>'
      + ic('wifi') + '<span class="m-batt"></span></span></div>';

    // app bar — record screens get a Back chevron; list/home get logo + search
    var left = isRecord
      ? '<a class="m-back" href="' + esc(d.back || 'mobile-home.html') + '">' + ic('chevl') + 'Back</a>'
      : '<span class="m-appbar__logo">' + LOGO + '</span>';
    var appbar = '<div class="m-appbar">' + left
      + '<a class="m-appbar__search" href="mobile-search.html">' + ic('search') + 'Search SalesOS</a>'
      + '<button class="m-iconbtn" aria-label="Notifications">' + ic('bell') + '<span class="m-iconbtn__dot">1</span></button>'
      + '<a class="m-avatar" href="mobile-more.html" aria-label="Account">NT</a></div>';

    // title bar (skip for record screens — they render their own .m-rechead)
    var titlebar = '';
    if (!isRecord && d.title) {
      var neu = d.new ? '<a class="m-titlebar__new" href="' + esc(d.newhref || '#') + '">' + ic('plus') + esc(d.new) + '</a>' : '';
      titlebar = '<div class="m-titlebar"><div style="flex:1;min-width:0">'
        + (d.eyebrow ? '<div class="m-titlebar__eyebrow">' + esc(d.eyebrow) + '</div>' : '')
        + '<div class="m-titlebar__title">' + esc(d.title) + '</div></div>' + neu + '</div>';
    }

    // bottom tabs
    var tabs = TABS.map(function (t) {
      var active = t[3] === area ? ' m-tab--active' : '';
      return '<a class="m-tab' + active + '" href="' + t[1] + '">' + ic(t[2]) + '<span class="m-tab__label">' + esc(t[0]) + '</span></a>';
    }).join('');
    var tabbar = '<nav class="m-tabbar">' + tabs + '</nav><div class="m-homebar"></div>';

    // assemble: wrap everything in .m-app
    var app = document.createElement('div');
    app.className = 'm-app';
    app.innerHTML = status + appbar + titlebar;
    b.insertBefore(app, main);
    app.appendChild(main);          // move the content into the shell
    var tail = document.createElement('div');
    tail.innerHTML = tabbar;
    while (tail.firstChild) app.appendChild(tail.firstChild);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
  window.sfmIcon = ic;
})();

/* self-load the avatars/logos module (personal photos on records + lists) */
(function () { if (window.__osAvatars) return; var s = document.createElement('script'); s.src = '../avatars.js'; (document.head || document.documentElement).appendChild(s); })();
