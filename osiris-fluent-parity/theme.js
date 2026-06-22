/* ============================================================
   Business Suite — THEME
   Single source of truth for the app accent. The Settings
   accent picker (desktop + mobile) and the styleguide swatches
   call applyAccent(hex); every page includes this file so the
   chosen accent (saved in localStorage) is applied on load —
   making the rebrand app-wide, not per-page.
   Derives the hover / pressed / selected-bg / link tokens from
   the chosen accent via color-mix, so any accent themes cleanly.
   ============================================================ */
(function () {
  var KEY = 'bizsuite.accent';

  function applyAccent(hex) {
    if (!hex) return;
    var r = document.documentElement.style;
    r.setProperty('--accent', hex);
    r.setProperty('--accent-hover', 'color-mix(in srgb, ' + hex + ' 85%, black)');
    r.setProperty('--accent-pressed', 'color-mix(in srgb, ' + hex + ' 72%, black)');
    r.setProperty('--accent-selected-bg', 'color-mix(in srgb, ' + hex + ' 10%, white)');
    r.setProperty('--accent-link', hex);
  }

  // Persist + apply in one call (used by the pickers).
  function setAccent(hex) {
    try { localStorage.setItem(KEY, hex); } catch (e) {}
    applyAccent(hex);
  }

  // Expose for the Settings pickers / styleguide swatches.
  window.applyAccent = applyAccent;
  window.setAccent = setAccent;

  // Apply the saved accent on every page load.
  try {
    var saved = localStorage.getItem(KEY);
    if (saved) applyAccent(saved);
  } catch (e) {}
})();
