/* ============================================================
   osiris-salesforce — shared SalesOS chrome.
   Renders the EXACT SalesOS top bar on every screen: trial banner,
   global header (app launcher + logo + global search + utilities),
   and the app nav bar (app name + horizontal tabs). Each screen is
   minimal: <body data-app="sales" data-tab="Home"> + #sf-main.
   ============================================================ */
(function () {
  'use strict';
  if (window.__sfChrome) return; window.__sfChrome = true;

  /* ---------- icon sprite ---------- */
  var SPR = {
    salesup: '<rect x="3.5" y="3.5" width="17" height="17" rx="3"/><path d="M7.5 14.5l3-3 2.5 2.5 3.5-4"/><path d="M14 10h2.5v2.5"/>',
    waffle: '<rect x="3" y="3" width="4" height="4" rx=".7"/><rect x="10" y="3" width="4" height="4" rx=".7"/><rect x="17" y="3" width="4" height="4" rx=".7"/><rect x="3" y="10" width="4" height="4" rx=".7"/><rect x="10" y="10" width="4" height="4" rx=".7"/><rect x="17" y="10" width="4" height="4" rx=".7"/><rect x="3" y="17" width="4" height="4" rx=".7"/><rect x="10" y="17" width="4" height="4" rx=".7"/><rect x="17" y="17" width="4" height="4" rx=".7"/>',
    search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="M20 20l-4.4-4.4"/>',
    bell: '<path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.8 1.8H4.2L6 16.5z"/><path d="M10 20.3a2 2 0 0 0 4 0"/>',
    help: '<circle cx="12" cy="12" r="8.5"/><path d="M9.8 9.5a2.3 2.3 0 0 1 4.4.8c0 1.6-2.2 2-2.2 3.3"/><path d="M12 17.2v.1"/>',
    setup: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>',
    bot: '<rect x="5" y="8" width="14" height="10" rx="3"/><path d="M12 8V4M9 13h.01M15 13h.01"/><circle cx="12" cy="3" r="1.2"/>',
    chevd: '<path d="M5 9l7 7 7-7"/>',
    chevr: '<path d="M9 5l7 7-7 7"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    home: '<path d="M3.5 11.5L12 4l8.5 7.5"/><path d="M5.5 10v9.5h4.5v-6h4v6h4.5V10"/>',
    lead: '<circle cx="10.5" cy="8" r="3.3"/><path d="M4.5 19.5c0-3.4 2.7-5.6 6-5.6 1.05 0 2.05.23 2.95.66"/><path d="M18 14.3v5.4M15.3 17h5.4"/>',
    contact: '<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="11" r="2.3"/><path d="M5.5 16.4c.6-1.6 2-2.5 3.5-2.5s2.9.9 3.5 2.5M15.5 9.5H19M15.5 12.5H19"/>',
    account: '<path d="M5 20.5V5a1 1 0 0 1 1-1h7a1 1 0 0 1 1 1v15.5M14 20.5V9h4.5a1 1 0 0 1 1 1v10.5M3.5 20.5h17"/><path d="M7.5 8h2.5M7.5 11.5h2.5M7.5 15h2.5"/>',
    opportunity: '<circle cx="5" cy="7" r="1.2"/><circle cx="12" cy="5" r="1.2"/><circle cx="19" cy="7" r="1.2"/><path d="M4.2 16l-1-7.5 4 3.2L12 6l4.8 5.7 4-3.2-1 7.5z"/><path d="M6 19h12"/>',
    pricebook: '<path d="M4 11.5l7.5-7.5H20v8.5L12.5 20 4 11.5z"/><circle cx="16" cy="8" r="1.3"/>',
    product: '<path d="M12 3l8 4-8 4-8-4 8-4z"/><path d="M4 7v10l8 4 8-4V7M12 11v10"/>',
    calendar: '<rect x="3.5" y="5" width="17" height="15.5" rx="2"/><path d="M3.5 9.5h17M8 3v4M16 3v4"/>',
    analytics: '<path d="M4 20V4M4 20h16M8 16v-4M12 16V8M16 16v-7"/>',
    invoice: '<path d="M6 3h12v18l-2-1.4L14 21l-2-1.4L10 21l-2-1.4L6 21V3z"/><path d="M9 8h6M9 12h6"/>',
    "case": '<rect x="3" y="8" width="18" height="11.5" rx="2"/><path d="M8 8V6.2A2.2 2.2 0 0 1 10.2 4h3.6A2.2 2.2 0 0 1 16 6.2V8"/><path d="M12 12v3"/>',
    quicktext: '<path d="M4.5 5h15v10H10l-4 3.4V15H4.5z"/><path d="M8 9h8M8 12h5"/>',
    knowledge: '<path d="M5 4.5h9a2 2 0 0 1 2 2V20H7a2 2 0 0 1-2-2V4.5z"/><path d="M16 6.5h3V20H7"/><path d="M8 8.5h5M8 11.5h5"/>',
    marketing: '<path d="M4 10v3l10 4.5V5.5L4 10z"/><path d="M14 8.5a3 3 0 0 1 0 6"/><path d="M6 13.5V17a1.5 1.5 0 0 0 3 0v-2.2"/>',
    email: '<rect x="3" y="5.5" width="18" height="13" rx="2"/><path d="M3.5 7l8.5 6 8.5-6"/>',
    store: '<path d="M4 9.5l1.4-5h13.2L20 9.5"/><path d="M4.5 9.5a2 2 0 0 0 3.7 0 2 2 0 0 0 3.7 0 2 2 0 0 0 3.7 0 2 2 0 0 0 3.7 0"/><path d="M5 12v8h14v-8M10 20v-5h4v5"/>',
    quote: '<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 12h6M9 16h4"/>',
    report: '<rect x="4.5" y="3.5" width="15" height="17" rx="2"/><path d="M8.5 16v-3M12 16v-6M15.5 16v-4"/>',
    dashboard: '<rect x="3.5" y="3.5" width="7" height="7" rx="1.2"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.2"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.2"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.2"/>',
    grip: '<circle cx="8" cy="7" r="1.3" fill="currentColor" stroke="none"/><circle cx="8" cy="12" r="1.3" fill="currentColor" stroke="none"/><circle cx="8" cy="17" r="1.3" fill="currentColor" stroke="none"/><circle cx="14" cy="7" r="1.3" fill="currentColor" stroke="none"/><circle cx="14" cy="12" r="1.3" fill="currentColor" stroke="none"/><circle cx="14" cy="17" r="1.3" fill="currentColor" stroke="none"/>',
    more: '<circle cx="5" cy="12" r="1.5" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none"/><circle cx="19" cy="12" r="1.5" fill="currentColor" stroke="none"/>',
    resize: '<path d="M20 14v6h-6M14 20l6-6"/>',
    people: '<circle cx="9" cy="8.5" r="2.6"/><path d="M3.8 18c0-2.7 2.3-4.3 5.2-4.3s5.2 1.6 5.2 4.3"/><circle cx="16.6" cy="9" r="2"/><path d="M16 13.9c2.4.2 4.2 1.7 4.2 4.1"/>',
    heart: '<path d="M12 19.5C6.7 15.4 3.5 12.4 3.5 9.1A3.6 3.6 0 0 1 7.1 5.5c1.4 0 2.7.7 3.5 1.9l1.4 1 1.4-1c.8-1.2 2.1-1.9 3.5-1.9a3.6 3.6 0 0 1 3.6 3.6c0 3.3-3.2 6.3-8.5 10.4z"/>',
    youraccount: '<rect x="4.5" y="3.5" width="15" height="17" rx="1.5"/><path d="M8 7.5h2.5M13.5 7.5H16M8 11h2.5M13.5 11H16M8 14.5h2.5M13.5 14.5H16"/><path d="M10 20.5v-3.2h4v3.2"/>'
  };
  function ic(id, cls) { return '<svg class="i' + (cls ? ' ' + cls : '') + '" viewBox="0 0 24 24">' + (SPR[id] || '') + '</svg>'; }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }

  /* ---------- the apps (1:1 with the live org) ---------- */
  // tab: [label, file, objIconKey]
  var APPS = {
    sales: { name: 'Sales', tabs: [
      ['Home', 'home.html', 'home'], ['Leads', 'leads.html', 'lead'], ['Contacts', 'contacts.html', 'contact'],
      ['Opportunities', 'opportunities.html', 'opportunity'], ['Quotes', 'quotes.html', 'quote'], ['Orders', 'orders.html', 'order'],
      ['Price Books', 'pricebooks.html', 'pricebook'], ['Accounts', 'accounts.html', 'account'], ['Products', 'products.html', 'product'],
      ['Forecasts', 'forecasts.html', 'report'], ['Tasks', 'tasks.html', 'report'], ['Calls', 'calls.html', 'case'],
      ['Calendar', 'calendar.html', 'calendar'], ['Invoices', 'invoices.html', 'invoice'], ['Accelerator', 'accelerator.html', 'opportunity'] ] },
    service: { name: 'Service', tabs: [
      ['Cases', 'cases.html', 'case'], ['Contacts', 'contacts.html', 'contact'], ['Accounts', 'accounts.html', 'account'],
      ['Quick Text', 'quicktext.html', 'quicktext'], ['Knowledge', 'knowledge.html', 'knowledge'],
      ['Dispatch', 'dispatch.html', 'calendar'], ['Bookings', 'bookings.html', 'calendar'] ] },
    finance: { name: 'Finance', tabs: [
      ['Finance', 'finance.html', 'report'], ['Invoices', 'invoices.html', 'invoice'], ['Estimates', 'estimates.html', 'quote'],
      ['Expenses', 'expenses.html', 'invoice'], ['Payments', 'payments.html', 'invoice'], ['Recurring', 'recurring.html', 'invoice'],
      ['Financial Reports', 'finreport.html', 'report'] ] },
    supply: { name: 'Supply Chain', tabs: [
      ['Inventory', 'inventory.html', 'product'], ['Products', 'products.html', 'product'], ['Suppliers', 'suppliers.html', 'account'],
      ['Purchase Orders', 'purchaseorders.html', 'order'], ['Warehouse', 'warehouse.html', 'product'] ] },
    marketing: { name: 'Marketing', tabs: [
      ['Marketing', 'marketing.html', 'marketing'], ['Campaigns', 'campaigns.html', 'marketing'], ['List Emails', 'listemails.html', 'email'],
      ['Outreach', 'outreach.html', 'marketing'], ['Studio', 'studio.html', 'marketing'] ] },
    analytics: { name: 'Analytics', tabs: [
      ['Analytics', 'analytics.html', 'dashboard'], ['Dashboard', 'dashboard.html', 'dashboard'], ['Reports', 'reports.html', 'report'], ['Forecasts', 'forecasts.html', 'report'] ] },
    productivity: { name: 'Productivity', tabs: [
      ['Inbox', 'inbox.html', 'email'], ['Tasks', 'tasks.html', 'report'], ['Templates', 'templates.html', 'knowledge'],
      ['Automations', 'automations.html', 'report'], ['Copilot', 'copilot.html', 'marketing'], ['Notifications', 'notifications.html', 'case'], ['Search', 'search.html', 'report'] ] },
    commerce: { name: 'Commerce', tabs: [ ['Store', 'store.html', 'store'] ] },
    settings: { name: 'Settings', tabs: [
      ['Settings', 'settings.html', 'dashboard'], ['Profile', 'profile.html', 'contact'], ['Team', 'team.html', 'contact'],
      ['Integrations', 'integrations.html', 'dashboard'], ['Billing', 'billing.html', 'invoice'] ] },
    operations: { name: 'Operations', tabs: [
      ['Projects', 'projects.html', 'report'], ['Contracts', 'contracts.html', 'quote'], ['Assets', 'assets.html', 'product'],
      ['Bookings', 'bookings.html', 'calendar'], ['Dispatch', 'dispatch.html', 'calendar'] ] }
  };
  var APP_ORDER = ['sales', 'service', 'finance', 'supply', 'operations', 'marketing', 'analytics', 'productivity', 'commerce', 'settings'];
  var APP_ICON = { sales: 'salesup', service: 'case', finance: 'invoice', supply: 'product', operations: 'report', marketing: 'marketing', analytics: 'dashboard', productivity: 'email', commerce: 'store', settings: 'setup' };

  /* per-tab dropdown model: New + Recent records + Recent lists */
  var TABMENU = {
    'Leads': { neu: 'New Lead', rec: 'lead-record.html', list: 'leads.html',
      recents: [['test', 'lead-record.html']],
      lists: [['All Open Leads', 'leads.html'], ['My Unread Leads', 'leads.html'], ["Today's Leads", 'leads.html']] },
    'Contacts': { neu: 'New Contact', rec: 'contact-record.html', list: 'contacts.html',
      recents: [['iFixKwik', 'contact-record.html'], ['Mobile Klinik Edmonton Tamarack', 'contact-record.html'], ['Gunaydin Ismail', 'contact-record.html']],
      lists: [['My Contacts', 'contacts.html'], ['New This Week', 'contacts.html'], ['Birthdays This Month', 'contacts.html'], ['All Contacts', 'contacts.html']] },
    'Opportunities': { neu: 'New Opportunity', rec: 'opportunity-record.html', list: 'opportunities.html',
      recents: [['New Business', 'opportunity-record.html'], ['Ipads 579th grn', 'opportunity-record.html']],
      lists: [['All Opportunities', 'opportunities.html'], ['Opportunity Pipeline', 'opportunities.html'], ['My Opportunities', 'opportunities.html'], ['New This Week', 'opportunities.html'], ['Won', 'opportunities.html']] },
    'Accounts': { neu: 'New Account', rec: 'account-record.html', list: 'accounts.html',
      recents: [['Mobile Klinik Edmonton Tamarack', 'account-record.html'], ['tam', 'account-record.html'], ['Ismail', 'account-record.html']],
      lists: [['All Accounts', 'accounts.html'], ['My Accounts', 'accounts.html'], ['New This Week', 'accounts.html']] },
    'Price Books': { neu: 'New Price Book', rec: 'pricebook-record.html', list: 'pricebooks.html',
      recents: [['Standard Price Book', 'pricebook-record.html']],
      lists: [['All Price Books', 'pricebooks.html'], ['Recently Viewed', 'pricebooks.html']] },
    'Products': { neu: 'New Product', rec: 'product-record.html', list: 'products.html',
      recents: [['Café Lite Espresso Machine', 'product-record.html'], ['Café A-100 Automatic', 'product-record.html']],
      lists: [['All Products', 'products.html'], ['Recently Viewed', 'products.html']] },
    'Invoices': { neu: 'New Invoice', rec: 'invoice-record.html', list: 'invoices.html',
      recents: [['INV-1001', 'invoice-record.html']],
      lists: [['All Invoices', 'invoices.html'], ['Recently Viewed', 'invoices.html']] },
    'Cases': { neu: 'New Case', rec: 'case-record.html', list: 'cases.html',
      recents: [['00001001', 'case-record.html'], ['00001002', 'case-record.html']],
      lists: [['All Open Cases', 'cases.html'], ['My Cases', 'cases.html'], ['Recently Viewed', 'cases.html']] },
    'Quick Text': { neu: 'New Quick Text', rec: 'quicktext-record.html', list: 'quicktext.html',
      recents: [['Greeting', 'quicktext-record.html']],
      lists: [['All Quick Text', 'quicktext.html'], ['Recently Viewed', 'quicktext.html']] },
    'Knowledge': { neu: 'New Article', rec: 'knowledge-record.html', list: 'knowledge.html',
      recents: [['How to descale your espresso machine', 'knowledge-record.html']],
      lists: [['All Articles', 'knowledge.html'], ['Draft Articles', 'knowledge.html']] },
    'List Emails': { neu: 'New List Email', rec: 'listemail-record.html', list: 'listemails.html',
      recents: [['June Newsletter', 'listemail-record.html']],
      lists: [['All List Emails', 'listemails.html'], ['Recently Viewed', 'listemails.html']] },
    'Quotes': { neu: 'New Quote', rec: 'quote-record.html', list: 'quotes.html',
      recents: [['Q-1042 · Mobile Klinik', 'quote-record.html']],
      lists: [['All Quotes', 'quotes.html'], ['Recently Viewed', 'quotes.html']] },
    'Orders': { neu: 'New Order', rec: 'order-record.html', list: 'orders.html',
      recents: [['OR-2031 · Proseware', 'order-record.html']],
      lists: [['All Orders', 'orders.html'], ['Recently Viewed', 'orders.html']] },
    'Estimates': { neu: 'New Estimate', rec: 'estimate-record.html', list: 'estimates.html',
      recents: [['EST-5012', 'estimate-record.html']],
      lists: [['All Estimates', 'estimates.html'], ['Recently Viewed', 'estimates.html']] },
    'Expenses': { neu: 'New Expense', rec: 'expense-record.html', list: 'expenses.html',
      recents: [['EXP-2291 · Contoso', 'expense-record.html']],
      lists: [['All Expenses', 'expenses.html'], ['Recently Viewed', 'expenses.html']] },
    'Suppliers': { neu: 'New Supplier', rec: 'supplier-record.html', list: 'suppliers.html',
      recents: [['MobileSentrix', 'supplier-record.html']],
      lists: [['All Suppliers', 'suppliers.html'], ['Recently Viewed', 'suppliers.html']] },
    'Purchase Orders': { neu: 'New Purchase Order', rec: 'purchaseorder-record.html', list: 'purchaseorders.html',
      recents: [['PO-8841', 'purchaseorder-record.html']],
      lists: [['All Purchase Orders', 'purchaseorders.html'], ['Recently Viewed', 'purchaseorders.html']] },
    'Campaigns': { neu: 'New Campaign', rec: 'campaign-record.html', list: 'campaigns.html',
      recents: [['June Newsletter Push', 'campaign-record.html']],
      lists: [['All Campaigns', 'campaigns.html'], ['Recently Viewed', 'campaigns.html']] },
    'Recurring': { neu: 'New Recurring Plan', rec: 'recurring-plan.html', list: 'recurring.html',
      recents: [['Monthly Service Plan', 'recurring-plan.html']],
      lists: [['All Recurring', 'recurring.html'], ['Recently Viewed', 'recurring.html']] },
    'Projects': { neu: 'New Project', rec: 'project-record.html', list: 'projects.html',
      recents: [['Café fleet rollout — Mobile Klinik', 'project-record.html']],
      lists: [['All Projects', 'projects.html'], ['My Projects', 'projects.html'], ['Recently Viewed', 'projects.html']] },
    'Contracts': { neu: 'New Contract', rec: 'contract-record.html', list: 'contracts.html',
      recents: [['CNTR-2041 · Mobile Klinik', 'contract-record.html']],
      lists: [['All Contracts', 'contracts.html'], ['Active Contracts', 'contracts.html'], ['Recently Viewed', 'contracts.html']] },
    'Assets': { neu: 'New Asset', rec: 'asset-record.html', list: 'assets.html',
      recents: [['Café A-100 #SN-4471', 'asset-record.html']],
      lists: [['All Assets', 'assets.html'], ['Recently Viewed', 'assets.html']] }
  };

  function tabMenuHTML(key) {
    var m = TABMENU[key]; if (!m) return '';
    var h = '<a class="sf-menu__new" href="' + m.rec + '">' + ic('plus') + ' ' + esc(m.neu) + '</a>';
    h += '<div class="sf-menu__head">Recent records</div>';
    m.recents.forEach(function (r) { h += '<a class="sf-menu__item" href="' + r[1] + '">' + esc(r[0]) + '</a>'; });
    h += '<div class="sf-menu__head">Recent lists</div>';
    m.lists.forEach(function (l) { h += '<a class="sf-menu__item" href="' + l[1] + '">' + esc(l[0]) + '</a>'; });
    h += '<a class="sf-menu__new sf-menu__foot" href="' + m.list + '">' + ic('plus') + ' Open "Recently Viewed" in New Tab</a>';
    return h;
  }
  function listViewMenuHTML(key) {
    var m = TABMENU[key]; if (!m) return '';
    var h = '<div class="sf-menu__head" style="border-top:0">List Views</div>';
    m.lists.forEach(function (l) { h += '<a class="sf-menu__item" href="' + l[1] + '">' + esc(l[0]) + '</a>'; });
    h += '<div class="sf-menu__foot"></div><button class="sf-menu__new">' + ic('plus') + ' New List View</button>';
    return h;
  }
  function rowMenuHTML() {
    return '<button class="sf-menu__item">Edit</button><button class="sf-menu__item">Delete</button><button class="sf-menu__item">Change Owner</button>';
  }
  function sortMenuHTML() {
    return '<button class="sf-menu__item" data-sort="asc">' + ic('chevd') + ' Sort Ascending</button>'
      + '<button class="sf-menu__item" data-sort="desc">' + ic('chevd') + ' Sort Descending</button>'
      + '<div class="sf-menu__foot"></div>'
      + '<button class="sf-menu__item">Clip text</button>'
      + '<button class="sf-menu__item">Wrap text</button>';
  }
  function listCtrlMenuHTML() {
    return ['New', 'Clone', 'Rename', 'Sharing Settings', 'Edit List Filters', 'Select Fields to Display', 'Delete']
      .map(function (x) { return '<button class="sf-menu__item">' + x + '</button>'; }).join('');
  }
  function recActionsMenuHTML() {
    return ['Clone', 'Sharing', 'Change Owner', 'Delete']
      .map(function (x) { return '<button class="sf-menu__item">' + x + '</button>'; }).join('');
  }
  function scopeMenuHTML() {
    return '<div class="sf-menu__head" style="border-top:0">Search in</div>'
      + ['All', 'Accounts', 'Contacts', 'Leads', 'Opportunities', 'Cases', 'Products']
        .map(function (x) { return '<button class="sf-menu__item" data-scope="' + x + '">' + x + '</button>'; }).join('');
  }
  function sortTable(th, dir) {
    if (!th) return; var table = th.closest('table'); if (!table || !table.tBodies[0]) return;
    var tbody = table.tBodies[0], idx = [].indexOf.call(th.parentNode.children, th);
    var rows = [].slice.call(tbody.rows);
    rows.sort(function (a, b) {
      var x = ((a.cells[idx] || {}).textContent || '').trim(), y = ((b.cells[idx] || {}).textContent || '').trim();
      var nx = parseFloat(x.replace(/[^0-9.\-]/g, '')), ny = parseFloat(y.replace(/[^0-9.\-]/g, ''));
      var c = (!isNaN(nx) && !isNaN(ny) && x !== '' && y !== '') ? nx - ny : x.localeCompare(y);
      return dir === 'asc' ? c : -c;
    });
    rows.forEach(function (r) { tbody.appendChild(r); });
  }
  function openMenu(anchor, html, key) {
    var m = document.getElementById('sfMenu');
    if (!m) {
      m = document.createElement('div'); m.id = 'sfMenu'; m.className = 'sf-menu';
      document.body.appendChild(m);
      m.addEventListener('click', function (e) { if (e.target.closest('a,button')) m.classList.remove('open'); });
    }
    if (m.classList.contains('open') && m.__key === key) { m.classList.remove('open'); return; }
    m.__key = key; m.innerHTML = html; m.classList.add('open');
    var r = anchor.getBoundingClientRect();
    var mw = m.offsetWidth || 248;
    m.style.left = Math.min(Math.max(8, r.left), window.innerWidth - mw - 8) + 'px';
    m.style.top = (r.bottom + 4) + 'px';
  }

  function curApp() { return document.body.getAttribute('data-app') || 'sales'; }
  function curTab() { return document.body.getAttribute('data-tab') || ''; }

  /* ---------- build chrome ---------- */
  // Osiris mark (steel/charcoal tile + orange iris) — our logo
  var OSIRIS_LOGO = '<svg viewBox="0 0 102 48" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" aria-label="Osiris"><path fill-rule="evenodd" clip-rule="evenodd" d="M65.5385 33.0769C62.3077 33.8461 58.4182 34.0121 58.4182 34.0121C64.1281 30.4405 67.6923 12 48.5048 10.417C41.878 9.87029 31.7088 11.9064 26.4189 14.1523C28.7202 9.65426 33.3751 4.0056 35.5382 1.85777C40.7866 0.447716 45.2491 0 48.5048 0C57.9461 0 66.2007 4.23851 70.9231 12.6154C74.1785 18.3901 72.0534 28.2038 71.3846 30.9231C71.3846 30.9231 68.7692 32.3077 65.5385 33.0769ZM30.4368 3.53846C25.1735 9.71068 17.9598 16.0637 14.634 23.8462C23.1312 36.6478 31.9705 44.8559 41.1996 47.6923C22.8856 45.9294 5.66479 31 0 23.8462C9.64323 13.9017 21.9827 7.00457 30.4368 3.53846Z" fill="#2B88D8"/><path fill-rule="evenodd" clip-rule="evenodd" d="M35.6925 14.9231C38.9233 14.1539 42.8128 13.9879 42.8128 13.9879C37.1029 17.5595 33.5387 36 52.7262 37.583C59.3529 38.1297 69.5221 36.0936 74.8121 33.8477C72.5108 38.3457 67.8558 43.9944 65.6928 46.1422C60.4444 47.5523 55.9819 48 52.7262 48C43.2849 48 35.0302 43.7615 30.3079 35.3846C27.0525 29.6099 29.1776 19.7962 29.8463 17.0769C29.8463 17.0769 32.4617 15.6923 35.6925 14.9231ZM70.7941 44.4615C76.0574 38.2893 83.2712 31.9363 86.5969 24.1538C78.0997 11.3522 69.2605 3.14405 60.0314 0.307693C78.3454 2.07056 95.5662 17 101.231 24.1538C91.5877 34.0983 79.2483 40.9954 70.7941 44.4615Z" fill="#2B88D8"/><circle cx="50.6753" cy="24.0481" r="8.30987" fill="#0F5BA0"/></svg>';
  function cloudLogo() {
    return '<span class="sf-logo" style="display:inline-flex;width:30px;height:30px">' + OSIRIS_LOGO + '</span>';
  }
  var APP_RAIL_ICON = { sales: 'salesup', service: 'case', marketing: 'marketing', commerce: 'store' };

  function buildRail() {
    if (document.querySelector('.sf-rail')) return;
    var app = curApp(), onHome = (location.pathname.split('/').pop() || '') === 'home.html';
    function item(active, href, icon, label) {
      return '<a class="sf-rail__item' + (active ? ' sf-rail__item--active' : '') + '" href="' + href + '">' + ic(icon) + '<span class="sf-rail__lbl">' + esc(label) + '</span></a>';
    }
    var file = (location.pathname.split('/').pop() || 'home.html');
    function on(list){ return list.indexOf(file) >= 0; }
    var RAIL = [
      [on(['home.html']), 'home.html', 'home', 'Home'],
      [on(['contacts.html','contact-record.html']), 'contacts.html', 'people', 'Contacts'],
      [on(['accounts.html','account-record.html']), 'accounts.html', 'account', 'Accounts'],
      [on(['dashboard.html','opportunities.html','opportunity-record.html','leads.html','lead-record.html','pricebooks.html','pricebook-record.html','products.html','product-record.html','quicktext.html','quicktext-record.html','calendar.html','quotes.html','quote-record.html','orders.html','order-record.html','forecasts.html','tasks.html','calls.html','accelerator.html','resources.html','team.html','grid.html']), 'dashboard.html', 'salesup', 'Sales'],
      [on(['cases.html','case-record.html','knowledge.html','knowledge-record.html','dispatch.html','bookings.html']), 'cases.html', 'heart', 'Service'],
      [on(['finance.html','invoices.html','invoice-record.html','estimates.html','estimate-record.html','expenses.html','expense-record.html','payments.html','recurring.html','recurring-plan.html','finreport.html']), 'finance.html', 'invoice', 'Finance'],
      [on(['inventory.html','suppliers.html','supplier-record.html','purchaseorders.html','purchaseorder-record.html','warehouse.html']), 'inventory.html', 'product', 'Supply'],
      [on(['projects.html','project-record.html','contracts.html','contract-record.html','assets.html','asset-record.html']), 'projects.html', 'report', 'Operations'],
      [on(['marketing.html','listemails.html','listemail-record.html','campaigns.html','campaign-record.html','outreach.html','studio.html']), 'marketing.html', 'marketing', 'Marketing'],
      [on(['analytics.html','reports.html']), 'analytics.html', 'dashboard', 'Analytics'],
      [on(['inbox.html','templates.html','automations.html','copilot.html','notifications.html','search.html']), 'inbox.html', 'email', 'Productivity'],
      [on(['store.html']), 'store.html', 'store', 'Commerce'],
      [on(['settings.html','profile.html','integrations.html','billing.html']), 'settings.html', 'setup', 'Settings'],
      [false, '#', 'youraccount', 'Your Account']
    ];
    var html = '<div class="sf-rail__logo" aria-hidden="true"></div>';
    RAIL.forEach(function (it) { html += item(it[0], it[1], it[2], it[3]); });
    var rail = document.createElement('nav'); rail.className = 'sf-rail'; rail.innerHTML = html;
    document.body.appendChild(rail);
  }
  function build() {
    var app = APPS[curApp()] || APPS.sales;
    var tab = curTab();

    var trial = '<div class="sf-trial"><span>Don’t wait: <b>Save 70%</b> now with code <b>STARTER70</b> | Terms apply.</span>'
      + '<button class="sf-trial__buy">Buy Now</button>'
      + '<span class="sf-trial__right">Days left in your Trial: <span class="sf-trial__days">28</span></span></div>';

    var header = '<header class="sf-header">'
      + cloudLogo()
      + '<div class="sf-header__search"><div class="sf-search"><span class="sf-search__scope">Search: All ' + ic('chevd', 'caret') + '</span>'
      + ic('search') + '<input id="sfSearch" type="text" placeholder="Search..." autocomplete="off"></div></div>'
      + '<div class="sf-utils">'
      + '<button class="sf-util" aria-label="Osiris Assistant">' + ic('bot') + '</button>'
      + '<a class="sf-util" href="#" aria-label="Help">' + ic('help') + '</a>'
      + '<a class="sf-util" href="#" aria-label="Setup">' + ic('setup') + '</a>'
      + '<button class="sf-util" aria-label="Notifications">' + ic('bell') + '<span class="sf-util__dot">1</span></button>'
      + '<a class="sf-avatar" href="#" title="Nguyen Tam">NT</a>'
      + '</div></header>';

    var tabs = app.tabs.map(function (t) {
      var active = t[0] === tab;
      var caret = TABMENU[t[0]] ? '<button class="sf-tab__caret" data-tabmenu="' + esc(t[0]) + '" aria-label="' + esc(t[0]) + ' actions">' + ic('chevd') + '</button>' : '';
      return '<div class="sf-tab' + (active ? ' sf-tab--active' : '') + '"><a class="sf-tab__link" href="' + t[1] + '">' + esc(t[0]) + '</a>' + caret + '</div>';
    }).join('');
    var nav = '<nav class="sf-nav"><div class="sf-nav__app">' + esc(app.name) + '</div>'
      + '<div class="sf-tabs">' + tabs + '</div>'
      + '<button class="sf-nav__pencil" aria-label="Edit nav">' + ic('plus') + '</button></nav>';

    var wrap = document.createElement('div');
    wrap.innerHTML = header + nav;
    var main = document.getElementById('sf-main') || document.body.firstElementChild;
    while (wrap.firstChild) document.body.insertBefore(wrap.firstChild, main);
  }

  /* ---------- app launcher ---------- */
  function launcher() {
    var el = document.getElementById('sfLaunch');
    if (el) { el.classList.add('open'); return; }
    var apps = APP_ORDER.map(function (id) {
      return '<a class="sf-launch__app" href="' + APPS[id].tabs[0][1] + '" onclick="try{localStorage.setItem(\'sf.app\',\'' + id + '\')}catch(e){}">'
        + '<span class="sf-objicon sf-objicon--' + (APP_ICON[id]) + '">' + ic(APP_ICON[id]) + '</span><span>' + esc(APPS[id].name) + '</span></a>';
    }).join('');
    el = document.createElement('div'); el.id = 'sfLaunch'; el.className = 'sf-launch open';
    el.innerHTML = '<div class="sf-launch__scrim" data-close></div><div class="sf-launch__panel">'
      + '<div class="sf-launch__title">App Launcher</div><div class="sf-launch__grid">' + apps + '</div></div>';
    document.body.appendChild(el);
    el.addEventListener('click', function (e) { if (e.target.closest('[data-close]')) el.classList.remove('open'); });
  }

  /* ---------- global search (instant + preview) ---------- */
  var SUGGEST = ['test leads', 'accounts with account type 其他', 'accounts with industry consulting'];
  var LISTS = [['My Invoices', 'Invoices List', 'invoices.html'], ['All Open Leads', 'Leads List', 'leads.html'], ['All Open Cases', 'Cases List', 'cases.html']];
  var REC = [
    { id: 'r1', type: 'Report', name: 'Open Cases for Accounts I Own', obj: 'report', href: 'dashboard.html' },
    { id: 'r2', type: 'Lead', name: 'test', obj: 'lead', href: 'lead-record.html', fields: [['Company', 'test'], ['Lead Status', 'Contacted'], ['Owner Alias', 'Nguye']], rl: ['Activities (0)', 'Campaigns (0)', 'Files (0)'], act: 'lead' },
    { id: 'r3', type: 'Opportunity', name: 'Ipads 579th grn', sub: 'Mobile Klinik Edmonton Tamarack', obj: 'opportunity', href: 'opportunity-record.html', fields: [['Account Name', 'Mobile Klinik Edmonton Ta…'], ['Stage', 'Propose'], ['Close Date', '26/06/2026'], ['Owner Alias', 'Nguye']], rl: ['Contact Roles (0)', 'Partners (0)', 'Products (0)', 'Notes & Attachments (0)', 'Files (0)', 'Stage History (1)', 'Invoices (0)'], act: 'opp' },
    { id: 'r4', type: 'Opportunity', name: 'New Business', sub: 'Ismail', obj: 'opportunity', href: 'opportunity-record.html', fields: [['Account Name', 'Ismail'], ['Stage', 'Qualify'], ['Close Date', '---'], ['Owner Alias', 'Nguye']], rl: ['Contact Roles (0)', 'Products (0)', 'Files (0)', 'Stage History (1)', 'Invoices (0)'], act: 'opp' },
    { id: 'r5', type: 'Account', name: 'Mobile Klinik Edmonton Tamarack', obj: 'account', href: 'account-record.html', fields: [['Phone', '+1 780-555-0142'], ['Industry', 'Retail'], ['Account Owner Alias', 'Nguye']], rl: ['Contacts (1)', 'Opportunities (1)', 'Cases (0)', 'Partners (0)', 'Files (0)', 'Notes & Attachments (0)'], act: 'account' }
  ];
  var sActive = null;
  function relObj(n) { n = n.toLowerCase(); if (n.indexOf('contact') > -1) return 'contact'; if (n.indexOf('opportun') > -1) return 'opportunity'; if (n.indexOf('case') > -1) return 'case'; if (n.indexOf('product') > -1) return 'product'; if (n.indexOf('invoice') > -1) return 'invoice'; if (n.indexOf('partner') > -1) return 'account'; if (n.indexOf('campaign') > -1) return 'marketing'; return 'report'; }
  function recById(id) { for (var i = 0; i < REC.length; i++) if (REC[i].id === id) return REC[i]; return null; }
  function sLeft(q) {
    q = (q || '').trim().toLowerCase(); var h = '';
    if (q) { h += '<button class="sf-sitem" data-go="1">' + ic('search') + '<span class="sf-sitem__name" style="color:var(--sf-text)">Search "' + esc(q) + '" in All</span></button>'; }
    else { h += '<div class="sf-spanel__h">Suggestions</div>'; SUGGEST.forEach(function (s) { h += '<button class="sf-sitem" data-fill="' + esc(s) + '">' + ic('search') + '<span class="sf-sitem__name" style="color:var(--sf-text)">' + esc(s) + '</span></button>'; }); }
    h += '<div class="sf-spanel__h">Recent</div>';
    REC.filter(function (r) { return !q || (r.name + ' ' + r.type).toLowerCase().indexOf(q) > -1; }).forEach(function (r) {
      h += '<button class="sf-sitem' + (sActive && sActive.id === r.id ? ' is-active' : '') + '" data-rec="' + r.id + '"><span class="sf-objicon sf-objicon--' + r.obj + '">' + ic(r.obj) + '</span><span><span class="sf-sitem__name">' + esc(r.name) + '</span><span class="sf-sitem__sub">' + esc(r.type) + (r.sub ? ' • ' + esc(r.sub) : '') + '</span></span></button>';
    });
    if (!q) { h += '<div class="sf-spanel__h">List Views</div>'; LISTS.forEach(function (l) { h += '<a class="sf-sitem" href="' + l[2] + '">' + ic('report') + '<span><span class="sf-sitem__name" style="color:var(--sf-text)">' + esc(l[0]) + '</span><span class="sf-sitem__sub">' + esc(l[1]) + '</span></span></a>'; }); }
    return h;
  }
  function sPrev(r) {
    if (!r) return '<div class="sf-sprev" style="color:var(--sf-text-weakest)">Hover a record to preview it.</div>';
    var act = r.act === 'account'
      ? '<div class="sf-btngroup"><a class="sf-btn" href="contacts.html">New Contact</a><button class="sf-btn sf-btn--icon">' + ic('chevd') + '</button></div>'
      : '<button class="sf-btn">Edit</button><button class="sf-btn">Delete</button>';
    var fields = (r.fields || []).map(function (f) { return '<div style="margin-bottom:10px"><div class="sf-field__label">' + esc(f[0]) + '</div><div class="sf-field__val">' + esc(f[1]) + '</div></div>'; }).join('');
    var rl = (r.rl || []).map(function (x) { return '<div class="sf-sprev__rli"><span class="sf-objicon sf-objicon--' + relObj(x) + '" style="width:1.25rem;height:1.25rem">' + ic(relObj(x)) + '</span>' + esc(x) + '</div>'; }).join('');
    return '<div class="sf-sprev"><div class="sf-sprev__head"><span class="sf-objicon sf-objicon--lg sf-objicon--' + r.obj + '">' + ic(r.obj) + '</span><span><a class="sf-sprev__name" href="' + r.href + '">' + esc(r.name) + '</a><div class="sf-sprev__type">' + esc(r.type) + '</div></span></div>'
      + '<div style="display:flex;gap:6px;margin-bottom:14px">' + act + '</div>'
      + '<div style="display:grid;grid-template-columns:1fr 1fr;gap:0 18px">' + fields + '</div>'
      + '<div class="sf-sprev__rl"><div class="sf-sprev__rlh">Related List Quick Links</div>' + rl + '</div></div>';
  }
  function buildSPanel() {
    var p = document.getElementById('sfSpanel'); if (p) return p;
    p = document.createElement('div'); p.id = 'sfSpanel'; p.className = 'sf-spanel';
    p.innerHTML = '<div class="sf-spanel__col sf-spanel__col--l" id="sfSL"></div><div class="sf-spanel__col" id="sfSR"></div>';
    document.body.appendChild(p);
    p.addEventListener('mouseover', function (e) { var it = e.target.closest('[data-rec]'); if (!it) return; var r = recById(it.getAttribute('data-rec')); if (r && r !== sActive) { sActive = r; document.getElementById('sfSR').innerHTML = sPrev(r); p.querySelectorAll('.is-active').forEach(function (x) { x.classList.remove('is-active'); }); it.classList.add('is-active'); } });
    p.addEventListener('click', function (e) {
      var go = e.target.closest('[data-go]'); if (go) { location.href = 'leads.html'; return; }
      var fill = e.target.closest('[data-fill]'); if (fill) { var i = document.getElementById('sfSearch'); i.value = fill.getAttribute('data-fill'); document.getElementById('sfSL').innerHTML = sLeft(i.value); return; }
      var rec = e.target.closest('[data-rec]'); if (rec) { var r = recById(rec.getAttribute('data-rec')); if (r) location.href = r.href; }
    });
    return p;
  }
  function openSearch(input) {
    var p = buildSPanel(); if (!sActive) sActive = REC[2];
    document.getElementById('sfSL').innerHTML = sLeft(input.value);
    document.getElementById('sfSR').innerHTML = sPrev(sActive);
    p.classList.add('open');
    var r = input.getBoundingClientRect(); var pw = Math.min(900, window.innerWidth * 0.9);
    p.style.width = pw + 'px';
    p.style.left = Math.min(Math.max(8, r.left + r.width / 2 - pw / 2), window.innerWidth - pw - 8) + 'px';
    p.style.top = (r.bottom + 4) + 'px';
  }
  function closeSearch() { var p = document.getElementById('sfSpanel'); if (p) p.classList.remove('open'); }

  /* ---------- boot ---------- */
  function boot() {
    build();
    buildRail();
    var s = document.getElementById('sfSearch');
    if (s) {
      s.addEventListener('focus', function () { openSearch(s); });
      s.addEventListener('click', function (e) { e.stopPropagation(); openSearch(s); });
      s.addEventListener('input', function () { var p = document.getElementById('sfSpanel'); if (!p || !p.classList.contains('open')) openSearch(s); else document.getElementById('sfSL').innerHTML = sLeft(s.value); });
      s.addEventListener('keydown', function (e) { if (e.key === 'Escape') { closeSearch(); s.blur(); } else if (e.key === 'Enter' && s.value.trim()) location.href = 'leads.html'; });
    }
    var w = document.getElementById('sfWaffle'); if (w) w.addEventListener('click', function (e) { e.stopPropagation(); launcher(); });

    /* all arrow dropdowns: tab carets · list-view switcher · row menus ·
       column sort · record more-actions · search scope · list-view controls */
    document.addEventListener('click', function (e) {
      /* actions performed from inside an open menu */
      var so = e.target.closest('#sfMenu [data-sort]');
      if (so) { sortTable(window.__sortTh, so.getAttribute('data-sort')); return; }
      var sp = e.target.closest('#sfMenu [data-scope]');
      if (sp) { var lbl = document.querySelector('.sf-search__scope'); if (lbl) lbl.innerHTML = 'Search: ' + esc(sp.getAttribute('data-scope')) + ' ' + ic('chevd', 'caret'); return; }
      /* openers */
      var caret = e.target.closest('[data-tabmenu]');
      if (caret) { e.preventDefault(); e.stopPropagation(); openMenu(caret.closest('.sf-tab') || caret, tabMenuHTML(caret.getAttribute('data-tabmenu')), 'tab:' + caret.getAttribute('data-tabmenu')); return; }
      var lv = e.target.closest('.sf-listhead__view');
      if (lv) { e.preventDefault(); e.stopPropagation(); var k = curTab(); if (TABMENU[k]) openMenu(lv, listViewMenuHTML(k), 'lv:' + k); return; }
      var sc = e.target.closest('.sf-search__scope');
      if (sc) { e.preventDefault(); e.stopPropagation(); openMenu(sc, scopeMenuHTML(), 'scope'); return; }
      var ra = e.target.closest('.sf-highlights__actions .sf-btn--icon');
      if (ra) { e.preventDefault(); e.stopPropagation(); openMenu(ra, recActionsMenuHTML(), 'recact'); return; }
      var gear = e.target.closest('.sf-btn--icon');
      if (gear && gear.textContent.trim() === '⚙') { e.preventDefault(); e.stopPropagation(); openMenu(gear, listCtrlMenuHTML(), 'lvc'); return; }
      var th = e.target.closest('.sf-table thead th');
      if (th && !th.classList.contains('sf-check') && th.textContent.trim()) { e.preventDefault(); e.stopPropagation(); window.__sortTh = th; openMenu(th, sortMenuHTML(), 'sort'); return; }
      var rm = e.target.closest('.sf-rowmenu');
      if (rm) { e.preventDefault(); e.stopPropagation(); openMenu(rm, rowMenuHTML(), 'row'); return; }
      var mm = document.getElementById('sfMenu');
      if (mm && mm.classList.contains('open') && !e.target.closest('#sfMenu')) mm.classList.remove('open');
    });
    document.addEventListener('click', function (e) {
      var p = document.getElementById('sfSpanel');
      if (p && p.classList.contains('open') && !e.target.closest('#sfSpanel') && !e.target.closest('.sf-header__search')) p.classList.remove('open');
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();

  /* expose icon helper for page scripts (dashboard etc.) */
  window.sfIcon = ic;
})();

/* self-load the avatars/logos module (personal photos on records + lists) */
(function () { if (window.__osAvatars) return; var s = document.createElement('script'); s.src = '../avatars.js'; (document.head || document.documentElement).appendChild(s); })();

/* self-load premium table-cells module */
(function(){if(window.__tcCells)return;var s=document.createElement("script");s.src="../table-cells.js";(document.head||document.documentElement).appendChild(s);})();
