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

  /* ---- DARK / LIGHT: follows the visitor's system until they use the toggle */
  var saved = null;
  try { saved = localStorage.getItem('sf-theme'); } catch (e) {}
  root.dataset.theme = saved || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');

  document.addEventListener('DOMContentLoaded', function () {
    var btn = document.querySelector('[data-theme-toggle]');
    var frames = document.querySelector('[data-theme-frames]');
    var figure = frames && frames.closest('.hero-protein');
    var reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
    var pendingImages = [];
    var sheetCount = 90;
    if (frames && figure) {
      reducedMotion.addEventListener('change', syncFrames);
    }

    function cancelFrameLoading() {
      pendingImages.forEach(function (image) {
        image.onload = null;
        image.onerror = null;
        image.removeAttribute('src');
      });
      pendingImages = [];
    }

    function syncFrames() {
      if (!frames || !figure) return;
      cancelFrameLoading();
      figure.classList.remove('is-ready');
      for (var i = 0; i < sheetCount; i++) {
        frames.style.removeProperty('--protein-sheet-' + i);
      }
      if (reducedMotion.matches) return;

      var source = frames.getAttribute('data-theme-' + root.dataset.theme + '-src');
      if (!source) {
        console.error('Missing protein animation frames for theme:', root.dataset.theme);
        return;
      }
      var remaining = sheetCount;
      var urls = [];
      for (var index = 0; index < sheetCount; index++) {
        (function (sheet) {
          var image = new Image();
          var url = new URL(source + String(sheet).padStart(2, '0') + '.webp', document.baseURI).href;
          urls.push(url);
          pendingImages.push(image);
          image.onload = function () {
            remaining--;
            if (remaining === 0) {
              urls.forEach(function (sheetUrl, sheetIndex) {
                frames.style.setProperty('--protein-sheet-' + sheetIndex, 'url("' + sheetUrl + '")');
              });
              pendingImages = [];
              figure.classList.add('is-ready');
            }
          };
          image.onerror = function () {
            console.error('Unable to load protein animation frames:', url);
            cancelFrameLoading();
          };
          image.src = url;
        })(index);
      }
    }

    if (!btn) {
      syncFrames();
      return;
    }
    var label = btn.querySelector('[data-theme-label]') || btn;
    function paint() {
      var dark = root.dataset.theme === 'dark';
      label.textContent = dark ? 'Light' : 'Dark';
      btn.setAttribute('aria-pressed', dark ? 'true' : 'false');
      syncFrames();
    }
    paint();
    btn.addEventListener('click', function () {
      root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
      try { localStorage.setItem('sf-theme', root.dataset.theme); } catch (e) {}
      paint();
    });
  });
})();
