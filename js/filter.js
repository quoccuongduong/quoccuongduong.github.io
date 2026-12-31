/* Sciencefolio — filter.js (Work page only)
   Buttons carry data-filter="all|paper|poster|talk"; entries carry
   data-type. Add your own types by adding a button + matching data-type. */
(function () {
  var buttons = document.querySelectorAll('.filter');
  var entries = document.querySelectorAll('.entry');
  var groups = document.querySelectorAll('.year-group');
  var periods = document.querySelectorAll('.work-period');
  var deck = document.querySelector('.slide-deck');
  var empty = document.querySelector('.work-empty');
  if (!buttons.length) return;

  buttons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var f = btn.dataset.filter;
      var currentPeriod = btn.closest('.work-period');
      buttons.forEach(function (b) {
        b.setAttribute('aria-pressed', b.dataset.filter === f ? 'true' : 'false');
      });
      entries.forEach(function (p) { p.hidden = !(f === 'all' || p.dataset.type === f); });
      groups.forEach(function (g) { g.hidden = !g.querySelector('.entry:not([hidden])'); });
      periods.forEach(function (period) {
        period.hidden = !period.querySelector('.year-group:not([hidden])');
      });
      var visible = Array.prototype.filter.call(periods, function (period) {
        return !period.hidden;
      });
      visible.forEach(function (period, index) {
        period.dataset.parity = index % 2 === 0 ? 'odd' : 'even';
      });
      empty.hidden = visible.length > 0;

      var target = currentPeriod && !currentPeriod.hidden ? currentPeriod : visible.reduce(function (newest, period) {
        return !newest || Number(period.querySelector('.year').textContent) >
          Number(newest.querySelector('.year').textContent) ? period : newest;
      }, null) || empty;
      deck.dispatchEvent(new Event('slidevisibilitychange'));
      target.inert = false;
      deck.scrollTo({
        top: Math.max(0, visible.indexOf(target)) * deck.getBoundingClientRect().height,
        behavior: 'instant'
      });
      if (target !== currentPeriod) {
        var targetButton = Array.prototype.find.call(target.querySelectorAll('.filter'), function (b) {
          return b.dataset.filter === f;
        });
        targetButton.focus({ preventScroll: true });
      }
    });
  });
})();
