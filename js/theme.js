/* Sciencefolio — theme.js
   Load in <head> (no defer) so the right look paints on the first frame. */
(function () {

  /* ---- TYPE PACK: the one setting to change --------------------------------
     'grotesk' = Montserrat + Open Sans  (lab voice: STEM)
     'serif'   = Fraunces + Archivo caps  (seminar voice: social science, humanities) */
  var PACK = 'grotesk';

  var root = document.documentElement;

  /* Try the other pack without editing: add ?pack=serif (or ?pack=grotesk) to
     any page address. It lasts for the browser tab only. */
  try {
    var q = new URLSearchParams(location.search).get('pack');
    if (q === 'serif' || q === 'grotesk') sessionStorage.setItem('sf-pack', q);
    PACK = sessionStorage.getItem('sf-pack') || PACK;
  } catch (e) {}
  if (PACK === 'serif') root.dataset.pack = 'serif';

  /* ---- DARK / LIGHT: follows the visitor's system until they use the toggle.
     The choice is kept in localStorage; if storage is blocked (private
     browsing) it falls back to sessionStorage so the theme at least stays
     consistent while moving between pages in the same tab. */
  function readSavedTheme() {
    var saved = null;
    try { saved = localStorage.getItem('sf-theme'); } catch (e) {}
    if (saved !== 'dark' && saved !== 'light') {
      try { saved = sessionStorage.getItem('sf-theme'); } catch (e) { saved = null; }
    }
    return saved === 'dark' || saved === 'light' ? saved : null;
  }
  function saveTheme(theme) {
    try {
      localStorage.setItem('sf-theme', theme);
      return;
    } catch (e) {}
    try { sessionStorage.setItem('sf-theme', theme); } catch (e) {}
  }
  root.dataset.theme = readSavedTheme() || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');

  document.addEventListener('DOMContentLoaded', function () {
    var toggles = Array.prototype.slice.call(document.querySelectorAll('[data-theme-toggle]'));

    function paint() {
      var dark = root.dataset.theme === 'dark';
      toggles.forEach(function (toggle) {
        var label = toggle.querySelector('[data-theme-label]') || toggle;
        label.textContent = dark ? 'Light' : 'Dark';
        toggle.setAttribute('aria-pressed', dark ? 'true' : 'false');
      });
    }

    function applyTheme(theme) {
      if (theme !== 'dark' && theme !== 'light') return;
      if (root.dataset.theme === theme) return;
      root.dataset.theme = theme;
      paint();
      document.dispatchEvent(new CustomEvent('sf-themechange', {
        detail: { theme: theme }
      }));
    }

    paint();
    toggles.forEach(function (toggle) {
      toggle.addEventListener('click', function () {
        root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
        saveTheme(root.dataset.theme);
        paint();
        document.dispatchEvent(new CustomEvent('sf-themechange', {
          detail: { theme: root.dataset.theme }
        }));
      });
    });

    /* Another tab changed the theme: follow it without a reload. */
    window.addEventListener('storage', function (event) {
      if (event.key === 'sf-theme' && event.newValue) applyTheme(event.newValue);
    });

    /* Back/forward cache can restore this page with the theme it had when
       it was left, which may no longer match the saved choice. Re-sync. */
    window.addEventListener('pageshow', function (event) {
      if (event.persisted) applyTheme(readSavedTheme());
    });
  });
})();
