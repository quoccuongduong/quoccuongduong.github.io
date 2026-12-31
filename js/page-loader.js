(function () {
  var root = document.documentElement;
  var loader = document.createElement('div');
  loader.className = 'page-loader';
  loader.innerHTML =
    '<svg class="page-loader__art" viewBox="0 0 120 170" aria-hidden="true" focusable="false">' +
      '<defs><clipPath id="loader-glass"><path d="M32 77h56l-6 53q-1 6-7 6H45q-6 0-7-6Z"/></clipPath></defs>' +
      '<g class="page-loader__outline page-loader__filter">' +
        '<path d="M33 23h54v43H33zM29 22h62M43 18h34M51 18v-5h18v5"/>' +
        '<path d="M87 30h9M27 67h66v7H27z"/>' +
      '</g>' +
      '<g clip-path="url(#loader-glass)">' +
        '<circle class="page-loader__drop" cx="60" cy="78" r="2"/>' +
        '<circle class="page-loader__drop page-loader__drop--second" cx="60" cy="78" r="2"/>' +
        '<circle class="page-loader__drop page-loader__drop--third" cx="60" cy="78" r="2"/>' +
        '<circle class="page-loader__drop page-loader__drop--fourth" cx="60" cy="78" r="2"/>' +
        '<path class="page-loader__coffee" d="M31 106.5h58V136H31z"/>' +
      '</g>' +
      '<g class="page-loader__outline"><path class="page-loader__handle" d="M87 87h5c13 0 12 23-8 26"/><path d="M32 77h56l-6 53q-1 6-7 6H45q-6 0-7-6Z"/></g>' +
    '</svg>' +
    '<p class="page-loader__message" role="status" aria-live="polite" aria-atomic="true">Brewing your page&hellip;</p>' +
    '<div class="page-loader__progress" role="progressbar" aria-label="Page loading" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" aria-valuetext="0% of loading tasks completed">0%</div>' +
    '<button class="page-loader__continue" type="button" hidden>Continue to page</button>';
  document.body.insertBefore(loader, document.body.firstChild);
  root.classList.add('page-loading');

  var message = loader.querySelector('.page-loader__message');
  var progress = loader.querySelector('.page-loader__progress');
  var continueButton = loader.querySelector('.page-loader__continue');
  var reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  var started = performance.now();
  var domReady = false;
  var pageReady = false;
  var fontsReady = false;
  var cursorReady = false;
  var failed = false;
  var finished = false;
  var problemShown = false;
  var finishTimer;
  var slowTimer;
  var dripTimer;
  var lastProgress = 0;
  var lastProgressTime = started;
  var actualProgress = 0;
  var assetsReady = false;
  var animationFrame;

  function updateProgress(figure, state) {
    if (!domReady) return;
    var total = 3;
    var complete = (pageReady ? 1 : 0) + (fontsReady ? 1 : 0) + (cursorReady ? 1 : 0);
    if (figure && state !== 'disabled') {
      var frameTotal = Number(figure.dataset.framesTotal);
      var frameLoaded = Number(figure.dataset.framesLoaded);
      if (!Number.isInteger(frameTotal) || frameTotal < 1 ||
          !Number.isInteger(frameLoaded) || frameLoaded < 0 || frameLoaded > frameTotal) {
        if (!failed) console.error('Protein loading progress is unavailable.');
        failed = true;
        showProblem('The protein animation could not be loaded.');
        return;
      }
      total += frameTotal;
      complete += frameLoaded;
    }
    actualProgress = Math.floor(100 * complete / total);
    assetsReady = !failed && domReady && pageReady && fontsReady && cursorReady &&
      (!figure || state === 'ready' || state === 'disabled');
    if (!assetsReady) actualProgress = Math.min(actualProgress, 99);
  }

  function animateProgress(now) {
    if (finished) return;
    /* Percent ticks up over at least ~1 second (10ms per percent), and can
       never run ahead of the tasks that have actually completed. */
    var percent = Math.min(actualProgress, Math.floor((now - started) / 10), 100);
    progress.textContent = percent + '%';
    progress.setAttribute('aria-valuenow', percent);
    progress.setAttribute('aria-valuetext', percent + '% ready');
    loader.style.setProperty('--coffee-fill', percent / 100);

    if (percent !== lastProgress) {
      clearTimeout(dripTimer);
      if (percent > lastProgress && percent < 100 && !failed) {
        var rate = (percent - lastProgress) * 1000 / Math.max(50, now - lastProgressTime);
        var duration = Math.max(300, Math.min(2200, 24000 / (rate + 10)));
        loader.style.setProperty('--drip-duration', duration + 'ms');
        loader.style.setProperty('--drip-quarter', -duration / 4 + 'ms');
        loader.style.setProperty('--drip-half', -duration / 2 + 'ms');
        loader.style.setProperty('--drip-three-quarters', -duration * 3 / 4 + 'ms');
        loader.classList.add('is-dripping');
        dripTimer = setTimeout(function () {
          loader.classList.remove('is-dripping');
        }, Math.max(1000, Math.min(2500, duration * 1.5)));
      } else {
        loader.classList.remove('is-dripping');
      }
      lastProgress = percent;
      lastProgressTime = now;
    }
    if (assetsReady && percent === 100 && !finishTimer) {
      finishTimer = setTimeout(finish, reducedMotion.matches ? 0 : 350);
    }
    animationFrame = requestAnimationFrame(animateProgress);
  }

  function showProblem(text) {
    if (finished) return;
    problemShown = true;
    clearTimeout(dripTimer);
    loader.classList.remove('is-dripping');
    message.textContent = text;
    continueButton.hidden = false;
  }

  function finish() {
    if (finished) return;
    finished = true;
    clearTimeout(finishTimer);
    clearTimeout(slowTimer);
    clearTimeout(dripTimer);
    cancelAnimationFrame(animationFrame);
    loader.classList.remove('is-dripping');
    if (!failed) {
      progress.textContent = '100%';
      progress.setAttribute('aria-valuenow', '100');
      progress.setAttribute('aria-valuetext', '100% ready');
      loader.style.setProperty('--coffee-fill', 1);
    }
    var art = loader.querySelector('.page-loader__art');
    var artRect = art.getBoundingClientRect();
    root.classList.remove('page-loading');
    if (reducedMotion.matches) {
      document.dispatchEvent(new CustomEvent('coffeeloaderexit', {
        detail: { art: art, rect: artRect, instant: true }
      }));
      loader.remove();
      return;
    }
    loader.classList.add('is-exiting');
    document.dispatchEvent(new CustomEvent('coffeeloaderexit', {
      detail: { art: art, rect: artRect }
    }));
    setTimeout(function () { loader.remove(); }, 650);
  }

  function checkReady() {
    if (finished) return;
    var frames = document.querySelector('[data-theme-frames]');
    var figure = frames && frames.closest('.hero-protein');
    if (domReady && frames && !figure) {
      if (!failed) console.error('Protein animation figure is missing.');
      failed = true;
      showProblem('The protein animation could not be loaded.');
      return;
    }
    var state = figure && figure.dataset.framesStatus;
    updateProgress(figure, state);
    if (figure && state === 'error') {
      showProblem('The protein animation could not be loaded.');
    }
  }

  continueButton.addEventListener('click', finish);
  document.addEventListener('proteinframeschange', checkReady);
  document.addEventListener('coffeecursorready', function () {
    cursorReady = true;
    checkReady();
  });

  function hasKeyframes(name) {
    var probe = document.createElement('span');
    probe.style.cssText = 'position:fixed;visibility:hidden;animation:' + name + ' 1s linear infinite';
    document.body.appendChild(probe);
    var found = probe.getAnimations().some(function (animation) {
      return animation.animationName === name;
    });
    probe.remove();
    return found;
  }

  function pageLoaded() {
    pageReady = true;
    var requiredStyles = [
      {
        path: 'css/tokens.css',
        ok: function () { return !!getComputedStyle(root).getPropertyValue('--paper').trim(); }
      },
      {
        path: 'css/site.css',
        ok: function () { return hasKeyframes('coffee-flow'); }
      },
      {
        path: 'css/page-loader.css',
        ok: function () { return getComputedStyle(loader).position === 'fixed'; }
      }
    ];
    var missingStyle = requiredStyles.find(function (item) {
      var link = document.querySelector('link[rel="stylesheet"][href^="' + item.path + '"]');
      if (!link || !link.sheet) return true;
      return !item.ok();
    });
    if (missingStyle) {
      failed = true;
      console.error('Unable to load required stylesheet:', missingStyle.path);
      showProblem('Essential page styles could not be loaded.');
    }
    if (!document.fonts || !document.fonts.ready || typeof document.fonts.ready.then !== 'function') {
      fontsReady = true;
      checkReady();
      return;
    }
    document.fonts.ready.then(function () {
      fontsReady = true;
      checkReady();
    }, function (error) {
      /* Fallback fonts keep the page usable if web fonts fail. */
      console.error('Unable to load page fonts:', error);
      fontsReady = true;
      checkReady();
    });
    checkReady();
  }
  window.addEventListener('load', pageLoaded);
  document.addEventListener('DOMContentLoaded', function () {
    domReady = true;
    checkReady();
  });

  slowTimer = setTimeout(function () {
    if (!failed && !problemShown) {
      showProblem('The page is taking longer than expected to load.');
    }
  }, 12000);
  animationFrame = requestAnimationFrame(animateProgress);
})();
