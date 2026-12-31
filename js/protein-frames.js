/* Sciencefolio — protein-frames.js
   Loads all 360 frames for the active theme, warms a small decode buffer and
   paints the 30 fps / 12-second loop onto a canvas. The figure is only revealed
   once every asset for the active theme has loaded and the opening frames are
   decoded; if a later decode is briefly late, the previous frame stays on screen. */
(function () {
  'use strict';

  var FRAME_COUNT = 360;
  var FPS = 30;
  var FRAME_MS = 1000 / FPS;
  var LOOKAHEAD = 12;
  var LOAD_CONCURRENCY = 10;
  var MAX_CANVAS_WIDTH = 1920;
  var LOAD_RETRIES = 2;

  var root = document.documentElement;
  var frames;
  var figure;
  var canvas;
  var context;
  var active = null;
  var pending = null;
  var reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

  function publish() {
    figure.dispatchEvent(new CustomEvent('proteinframeschange', { bubbles: true }));
  }

  function publishStatus(status) {
    figure.dataset.framesStatus = status;
    publish();
  }

  function setLoaded(count) {
    figure.dataset.framesTotal = FRAME_COUNT;
    figure.dataset.framesLoaded = count;
    publish();
  }

  function frameUrl(source, index) {
    return new URL(source + ('000' + index).slice(-3) + '.webp', document.baseURI).href;
  }

  function decodeImage(image) {
    if (typeof image.decode !== 'function') return Promise.resolve();
    return image.decode().catch(function () {
      return new Promise(function (resolve, reject) {
        setTimeout(function () {
          image.decode().then(resolve, reject);
        }, 60);
      });
    });
  }

  function createJob(theme, source) {
    var job = {
      theme: theme,
      source: source,
      cancelled: false,
      failed: false,
      images: new Array(FRAME_COUNT),
      urls: new Array(FRAME_COUNT),
      decoded: {},
      decoding: {},
      inFlight: [],
      loaded: 0,
      playback: null
    };

    for (var i = 0; i < FRAME_COUNT; i++) {
      job.urls[i] = frameUrl(source, i);
    }

    job.cancel = function () {
      if (job.cancelled) return;
      job.cancelled = true;
      job.inFlight.forEach(function (image) {
        image.onload = null;
        image.onerror = null;
        try { image.src = ''; } catch (error) {}
      });
      job.inFlight = [];
    };

    /* Only the frames close to the playhead stay decoded. Once the loop wraps,
       frame 0 re-enters the window and is decoded again before it is needed. */
    job.ensureDecoded = function (start, count) {
      if (job.cancelled || job.failed) return;
      var wanted = {};
      var order = [];
      var i;
      for (i = 0; i < count; i++) {
        var index = ((start + i) % FRAME_COUNT + FRAME_COUNT) % FRAME_COUNT;
        wanted[index] = true;
        order.push(index);
      }
      Object.keys(job.decoded).forEach(function (key) {
        if (!wanted[key]) delete job.decoded[key];
      });
      order.forEach(function (index) {
        if (job.decoded[index] || job.decoding[index] || !job.images[index]) return;
        job.decoding[index] = decodeImage(job.images[index]).then(function () {
          delete job.decoding[index];
          if (!job.cancelled && !job.failed) job.decoded[index] = true;
        }, function (error) {
          delete job.decoding[index];
          if (!job.cancelled && !job.failed) {
            failJob(job, 'Unable to decode protein animation frame ' + index + '.', error);
          }
        });
      });
    };

    var nextIndex = 0;
    var loadingNow = 0;

    function loadFrame(index, attempt) {
      if (job.cancelled) return;
      loadingNow++;
      var image = new Image();
      var settled = false;
      image.decoding = 'async';
      job.inFlight.push(image);

      function release() {
        if (settled) return false;
        settled = true;
        loadingNow--;
        var position = job.inFlight.indexOf(image);
        if (position !== -1) job.inFlight.splice(position, 1);
        return true;
      }

      image.onload = function () {
        if (job.cancelled || !release()) return;
        job.images[index] = image;
        job.loaded++;
        launch();
        checkComplete();
        if (!active && pending === job) setLoaded(job.loaded);
      };
      image.onerror = function () {
        if (job.cancelled || !release()) return;
        if (attempt < LOAD_RETRIES) {
          setTimeout(function () {
            loadFrame(index, attempt + 1);
          }, 150 * (attempt + 1));
        } else {
          failJob(job, 'Unable to load protein animation frame: ' + job.urls[index]);
        }
      };
      image.src = job.urls[index];
    }

    function launch() {
      while (!job.cancelled && loadingNow < LOAD_CONCURRENCY && nextIndex < FRAME_COUNT) {
        var index = nextIndex++;
        loadFrame(index, 0);
      }
    }

    function checkComplete() {
      if (job.cancelled || job.failed || job.loaded !== FRAME_COUNT || job.warming) return;
      job.warming = true;
      job.ensureDecoded(0, LOOKAHEAD);
      var waits = [];
      for (var index = 0; index < LOOKAHEAD; index++) {
        if (job.decoding[index]) waits.push(job.decoding[index]);
      }
      Promise.all(waits).then(function () {
        if (job.cancelled || job.failed || pending !== job) return;
        readyJob(job);
      }, function (error) {
        if (!job.cancelled && !job.failed) {
          failJob(job, 'Unable to prepare protein animation frames.', error);
        }
      });
    }

    job.start = launch;
    return job;
  }

  function stopPlayback(job) {
    if (!job.playback) return;
    job.playback.stopped = true;
    cancelAnimationFrame(job.playback.raf);
    job.playback = null;
  }

  function drawFrame(job, index) {
    var image = job.images[index];
    if (!image || !context) return false;
    if (!canvas.width || !canvas.height) return false;
    context.imageSmoothingEnabled = true;
    context.imageSmoothingQuality = 'high';
    context.clearRect(0, 0, canvas.width, canvas.height);
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    return true;
  }

  function redrawActive() {
    if (!active || !active.playback) return;
    drawFrame(active, active.playback.frame);
  }

  function resizeCanvas() {
    if (!canvas || !context) return;
    var rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    var width = Math.max(1, Math.min(MAX_CANVAS_WIDTH, Math.round(rect.width * dpr)));
    var height = Math.max(1, Math.round(width * rect.height / rect.width));
    if (canvas.width === width && canvas.height === height) return;
    canvas.width = width;
    canvas.height = height;
    redrawActive();
  }

  function startPlayback(job) {
    stopPlayback(job);
    var playback = {
      frame: 0,
      nextAt: 0,
      raf: 0,
      stopped: false
    };
    job.playback = playback;
    resizeCanvas();
    drawFrame(job, 0);
    job.ensureDecoded(1, LOOKAHEAD);
    playback.nextAt = performance.now() + FRAME_MS;

    function tick(now) {
      if (playback.stopped) return;
      if (now >= playback.nextAt) {
        var next = (playback.frame + 1) % FRAME_COUNT;
        if (job.decoded[next]) {
          playback.frame = next;
          drawFrame(job, next);
          var after = performance.now();
          playback.nextAt += FRAME_MS;
          if (playback.nextAt <= after) playback.nextAt = after + FRAME_MS;
          job.ensureDecoded(next + 1, LOOKAHEAD);
        } else {
          job.ensureDecoded(next, LOOKAHEAD);
        }
      }
      playback.raf = requestAnimationFrame(tick);
    }

    playback.raf = requestAnimationFrame(tick);
  }

  function failJob(job, message, error) {
    if (job.cancelled || job.failed) return;
    job.failed = true;
    job.cancel();
    console.error(message, error || '');
    if (pending !== job) return;
    pending = null;
    /* A failed theme switch keeps the working theme on screen. */
    if (active) {
      figure.classList.remove('is-switching');
      return;
    }
    figure.classList.remove('is-ready');
    publishStatus('error');
  }

  function readyJob(job) {
    if (pending !== job || job.cancelled || job.failed) return;
    pending = null;
    if (active) {
      stopPlayback(active);
      active.cancel();
    }
    active = job;
    figure.dataset.framesTotal = FRAME_COUNT;
    figure.dataset.framesLoaded = FRAME_COUNT;
    startPlayback(job);
    figure.classList.remove('is-switching');
    figure.classList.add('is-ready');
    publishStatus('ready');
  }

  function cancelPending() {
    if (pending) {
      pending.cancel();
      pending = null;
      figure.classList.remove('is-switching');
    }
  }

  function disableForReducedMotion() {
    cancelPending();
    if (active) {
      stopPlayback(active);
      active.cancel();
      active = null;
    }
    figure.classList.remove('is-ready', 'is-switching');
    figure.dataset.framesTotal = FRAME_COUNT;
    figure.dataset.framesLoaded = 0;
    publishStatus('disabled');
  }

  function failWithoutJob(message) {
    cancelPending();
    console.error(message);
    if (active) return;
    figure.classList.remove('is-ready');
    publishStatus('error');
  }

  function syncFrames() {
    if (reducedMotion.matches) {
      disableForReducedMotion();
      return;
    }

    var theme = root.dataset.theme === 'dark' ? 'dark' : 'light';
    var source = frames.getAttribute('data-theme-' + theme + '-src');
    if (!source) {
      failWithoutJob('Missing protein animation frames for theme: ' + theme);
      return;
    }

    if (active && active.theme === theme) {
      cancelPending();
      return;
    }
    if (pending) {
      if (pending.theme === theme) return;
      cancelPending();
    }

    var job = createJob(theme, source);
    pending = job;
    if (!active) {
      figure.classList.remove('is-ready');
      figure.dataset.framesTotal = FRAME_COUNT;
      figure.dataset.framesLoaded = 0;
      publishStatus('loading');
    } else {
      /* The active loop keeps running underneath while the other theme loads. */
      figure.classList.add('is-switching');
    }
    job.start();
  }

  function init() {
    frames = document.querySelector('[data-theme-frames]');
    figure = frames && frames.closest('.hero-protein');
    if (!frames || !figure) return;

    canvas = frames.querySelector('canvas');
    if (!canvas) {
      canvas = document.createElement('canvas');
      frames.appendChild(canvas);
    }
    context = canvas.getContext('2d');
    if (!context) {
      figure.dataset.framesTotal = FRAME_COUNT;
      figure.dataset.framesLoaded = 0;
      publishStatus('error');
      return;
    }

    if (typeof ResizeObserver === 'function') {
      new ResizeObserver(resizeCanvas).observe(frames);
    }
    window.addEventListener('resize', resizeCanvas);
    reducedMotion.addEventListener('change', syncFrames);
    document.addEventListener('sf-themechange', syncFrames);
    syncFrames();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
