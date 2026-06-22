/* ============================================================
   SalesOS — Avatars / logos (personal photos for records).
   Self-contained, lock-safe: loaded by sf.js (desktop) + sf-mobile.js
   (mobile); enhances EXISTING markup, no per-screen edits.

   Behaviour (per founder):
   - List rows: the repeated generic object icon is REMOVED. If a photo
     has been uploaded for that record it shows as a round avatar; if
     not, the slot COLLAPSES (no wasted space — text starts at the edge).
   - Record header: a photo zone with an uploader (Add / Change / Remove).
     Upload a contact picture or a company logo; it's stored locally
     (data URL in localStorage) and then appears in every list too.
   ============================================================ */
(function () {
  'use strict';
  if (window.__osAvatars) return; window.__osAvatars = true;

  var LS = 'osiris.avatar.v1';
  function load() { try { return JSON.parse(localStorage.getItem(LS)) || {}; } catch (e) { return {}; } }
  function save(m) { try { localStorage.setItem(LS, JSON.stringify(m)); } catch (e) { } }
  function keyOf(name) { return (name || '').replace(/\s*[-–]\s*(saved|unsaved|new|draft|edited)\s*$/i, '').replace(/\s+/g, ' ').trim().toLowerCase().slice(0, 80); }
  function get(k) { return (k && load()[k]) || ''; }
  function set(k, v) { var m = load(); if (v) m[k] = v; else delete m[k]; save(m); }

  var CAM = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8.5h3l1.5-2h7L18 8.5h2a1 1 0 0 1 1 1v8a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-8a1 1 0 0 1 1-1z"/><circle cx="12" cy="13" r="3"/></svg>';

  /* ---------- styles (injected; no CSS-file edits) ---------- */
  var css =
    '.oa-av{flex:none;border-radius:50%;overflow:hidden;display:inline-flex;align-items:center;justify-content:center;background:var(--sf-shell,#f3f2f1)}' +
    '.oa-av img{width:100%;height:100%;object-fit:cover;display:block}' +
    '.m-litem>.oa-av{width:1.85rem;height:1.85rem}' +
    '.oa-av--sm{width:20px;height:20px;vertical-align:-5px;margin-right:8px}' +
    /* record header photo zone */
    '.oa-rec{position:relative;flex:none;width:46px;height:46px;border-radius:50%;border:0;padding:0;cursor:pointer;background:var(--sf-shell,#f3f2f1);overflow:visible;display:inline-flex;align-items:center;justify-content:center;font-family:inherit}' +
    '.oa-rec__img{width:46px;height:46px;border-radius:50%;object-fit:cover;display:block}' +
    '.oa-rec__add{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;width:46px;height:46px;border-radius:50%;border:1px dashed var(--sf-border-strong,#d2d0ce);color:var(--sf-text-weakest,#a19f9d)}' +
    '.oa-rec__add svg{width:17px;height:17px}.oa-rec__add span{font-size:8.5px;line-height:1;font-weight:600}' +
    '.oa-rec:hover .oa-rec__add{border-color:var(--sf-brand,#0078d4);color:var(--sf-brand,#0078d4)}' +
    '.oa-rec__rm{position:absolute;top:-3px;right:-3px;width:18px;height:18px;border-radius:50%;background:#ea001e;color:#fff;border:2px solid var(--sf-card,#fff);font-size:11px;line-height:1;display:none;align-items:center;justify-content:center;cursor:pointer;padding:0}' +
    '.oa-rec.has:hover .oa-rec__rm{display:flex}';
  var st = document.createElement('style'); st.textContent = css; (document.head || document.documentElement).appendChild(st);

  /* ---------- file picker (shared, single hidden input) ---------- */
  var fi;
  function pick(cb) {
    if (!fi) { fi = document.createElement('input'); fi.type = 'file'; fi.accept = 'image/*'; fi.style.display = 'none'; document.body.appendChild(fi); }
    fi.value = '';
    fi.onchange = function () {
      var f = fi.files && fi.files[0]; if (!f) return;
      var r = new FileReader(); r.onload = function () { cb(String(r.result)); }; r.readAsDataURL(f);
    };
    fi.click();
  }

  function avSpan(src, cls) { var s = document.createElement('span'); s.className = 'oa-av' + (cls ? ' ' + cls : ''); s.innerHTML = '<img src="' + src + '" alt="">'; return s; }

  /* ---------- LIST rows ---------- */
  // Photos apply ONLY to people/company records — never the nav Menu or object lists (which keep their icons).
  var PERSON_LIST = { contacts: 1, accounts: 1, suppliers: 1 };   // mobile list screens (data-mscreen)
  var PERSON_RE = /sf-objicon--(contact|account)\b/;              // record / desktop-list object type (covers contacts, accounts, suppliers→account)
  function enhanceLists() {
    // mobile list rows — only on Contacts / Accounts / Suppliers screens (NOT the Menu, Leads, Tasks, Invoices, …)
    if (PERSON_LIST[(document.body.dataset.mscreen || '').toLowerCase()]) {
      [].forEach.call(document.querySelectorAll('.m-litem'), function (row) {
        if (row.__oa) return; row.__oa = 1;
        var nm = row.querySelector('.m-litem__name'); if (!nm) return;
        var src = get(keyOf(nm.textContent));
        var lead = row.firstElementChild && row.firstElementChild.classList.contains('sf-objicon') ? row.firstElementChild : null;
        if (src) { var a = avSpan(src); if (lead) row.replaceChild(a, lead); else row.insertBefore(a, row.firstChild); }
        else if (lead) { lead.remove(); }   // no photo -> no icon, no wasted space
      });
    }
    // desktop table rows — only on a Contacts/Accounts/Suppliers list (object icon in the list header); add a small logo only if a photo exists
    var lh = document.querySelector('.sf-listhead .sf-objicon');
    if (lh && PERSON_RE.test(lh.className)) {
      [].forEach.call(document.querySelectorAll('.sf-table tbody tr'), function (tr) {
        if (tr.__oa) return; tr.__oa = 1;
        var link = tr.querySelector('td a'); if (!link) return;
        var src = get(keyOf(link.textContent)); if (!src) return;
        if (link.previousElementSibling && link.previousElementSibling.classList && link.previousElementSibling.classList.contains('oa-av')) return;
        link.parentNode.insertBefore(avSpan(src, 'oa-av--sm'), link);
      });
    }
  }

  /* ---------- RECORD header ---------- */
  function enhanceRecord() {
    var head = document.querySelector('.m-rechead, .sf-highlights'); if (!head || head.__oa) return;
    var lead = head.firstElementChild && head.firstElementChild.classList.contains('sf-objicon') ? head.firstElementChild : null;
    if (!lead || !PERSON_RE.test(lead.className)) return;   // only Contact/Account/Supplier records get a photo uploader
    head.__oa = 1;
    var titleEl = head.querySelector('.m-rechead__title, .sf-highlights__title'); if (!titleEl) return;
    var k = keyOf(titleEl.textContent);

    var zone = document.createElement('button'); zone.type = 'button';
    function render() {
      var src = get(k);
      zone.className = 'oa-rec' + (src ? ' has' : '');
      zone.title = src ? 'Change photo' : 'Add photo or logo';
      zone.innerHTML = src
        ? '<img class="oa-rec__img" src="' + src + '" alt=""><span class="oa-rec__rm" title="Remove">&times;</span>'
        : '<span class="oa-rec__add">' + CAM + '<span>Add</span></span>';
    }
    render();
    if (lead) head.replaceChild(zone, lead); else head.insertBefore(zone, head.firstChild);

    zone.addEventListener('click', function (e) {
      if (e.target.closest('.oa-rec__rm')) { e.stopPropagation(); set(k, ''); render(); syncLists(k, ''); return; }
      pick(function (data) { set(k, data); render(); syncLists(k, data); });
    });
  }

  // update any list rows on THIS page that match the key (same-page live update)
  function syncLists(k, src) {
    [].forEach.call(document.querySelectorAll('.m-litem'), function (row) {
      var nm = row.querySelector('.m-litem__name'); if (!nm || keyOf(nm.textContent) !== k) return;
      var first = row.firstElementChild;
      if (first && (first.classList.contains('oa-av') || first.classList.contains('sf-objicon'))) first.remove();
      if (src) row.insertBefore(avSpan(src), row.firstChild);
    });
  }

  function run() { try { enhanceLists(); enhanceRecord(); } catch (e) { } }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
  // re-run shortly after, in case an engine (sf.js/sf-mobile.js) injects chrome around the content
  setTimeout(run, 60);

  window.osAvatars = { get: get, set: set, key: keyOf };
})();
