(function () {
  function initialize(containerSelector, controlSelector, exclusiveManual) {
    var container = document.querySelector(containerSelector);
    var control = document.querySelector(controlSelector);
    if (!container || !control) return;

    var items = Array.prototype.slice.call(container.querySelectorAll('details'));
    var slide = container.closest('.deck-slide');
    var deck = document.querySelector('.slide-deck');
    var slideIndex = Array.prototype.indexOf.call(deck.querySelectorAll('.deck-slide'), slide);
    var motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    var playing = !motion.matches;
    var visible = false;
    var hovered = false;
    var timer = 0;
    var started = false;

    function show(index) {
      items.forEach(function (item, i) { item.open = i === index; });
    }

    function updateControl() {
      control.hidden = motion.matches || !('IntersectionObserver' in window);
      control.textContent = playing ? 'Pause rotation' : 'Resume rotation';
    }

    function schedule() {
      window.clearTimeout(timer);
      if (!playing || motion.matches || !visible || document.hidden || hovered ||
          container.contains(document.activeElement)) return;
      timer = window.setTimeout(function () {
        var index = items.findIndex(function (item) { return item.open; });
        show((index + 1) % items.length);
        schedule();
      }, 4000);
    }

    items.forEach(function (item) {
      item.querySelector('summary').addEventListener('click', function () {
        playing = false;
        if (exclusiveManual && !item.open) {
          items.forEach(function (other) { if (other !== item) other.open = false; });
        }
        updateControl();
        schedule();
      });
    });

    control.addEventListener('click', function () {
      playing = !playing;
      if (playing && !exclusiveManual) {
        var index = items.findIndex(function (item) { return item.open; });
        show(Math.max(0, index));
      }
      updateControl();
      schedule();
    });
    container.addEventListener('pointerenter', function (event) {
      if (event.pointerType === 'mouse') { hovered = true; schedule(); }
    });
    container.addEventListener('pointerleave', function (event) {
      if (event.pointerType === 'mouse') { hovered = false; schedule(); }
    });
    container.addEventListener('pointerdown', function (event) {
      if (!exclusiveManual && event.pointerType === 'touch') {
        playing = false;
        updateControl();
        schedule();
      }
    });
    slide.addEventListener('focusin', schedule);
    slide.addEventListener('focusout', function () { window.setTimeout(schedule, 0); });
    document.addEventListener('visibilitychange', schedule);
    motion.addEventListener('change', function () {
      if (motion.matches) playing = false;
      updateControl();
      schedule();
    });

    var intersecting = false;
    function updateVisibility() {
      visible = intersecting && Math.abs(deck.scrollTop / deck.clientHeight - slideIndex) <= 0.4;
      if (visible && !started) {
        started = true;
        if (playing) show(0);
      }
      schedule();
    }

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        intersecting = entries[0].intersectionRatio >= 0.6;
        updateVisibility();
      }, { root: deck, threshold: 0.6 }).observe(slide);
      deck.addEventListener('scroll', updateVisibility, { passive: true });
      window.addEventListener('resize', updateVisibility);
    } else {
      playing = false;
    }
    updateControl();
  }

  initialize('.experience-timeline', '.experience-rotation', true);
  initialize('#work-areas', '.work-rotation', false);
})();
