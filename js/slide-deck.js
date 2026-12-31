(function () {
  var deck = document.querySelector('.slide-deck');
  var dotsNav = document.querySelector('.slide-dots');
  if (!deck || !dotsNav) return;

  var slides = Array.prototype.slice.call(deck.querySelectorAll('.deck-slide'));
  var dots = [];
  var frame = 0;
  var outgoingSlide = null;
  var outgoingContent = [];
  var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  var researchAreas = deck.querySelector('.research-areas.deck-slide');
  var researchAcknowledgement = deck.querySelector('.research-acknowledgement.deck-slide');
  var previousDeckScroll = deck.scrollTop;
  var userScrolling = false;
  var pageType = document.body.classList.contains('home-page') ? 'home' :
    document.body.classList.contains('about-page') ? 'about' :
    document.body.classList.contains('research-page') ? 'research' :
    document.body.classList.contains('work-page') ? 'publication' : '';
  var icons = {
    home: [
      '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="m3 10 9-7 9 7M5.5 9v12h13V9M10 21v-6h4v6"/></svg>',
      '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M4 8h13l-1 12H6L4 8ZM17 10h2.5a2.5 2.5 0 0 1 0 5H16M7 3c-1 1 1 2 0 3M12 3c-1 1 1 2 0 3"/></svg>',
      '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M5 4h12a4 4 0 0 1 4 4v1h-4v8a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4v-2h14M17 9v9M7 9h6M7 12h6"/></svg>',
      '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m4 7 8 6 8-6"/></svg>'
    ],
    about: [
      '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="9"/><path d="M8.5 10h.01M15.5 10h.01M8 14s1.3 2.5 4 2.5 4-2.5 4-2.5"/></svg>',
      '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="m2 8 10-5 10 5-10 5L2 8ZM6 10v5c3 2 9 2 12 0v-5M22 8v6"/></svg>',
      '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M4 8h13l-1 12H6L4 8ZM17 10h2.5a2.5 2.5 0 0 1 0 5H16M7 3c-1 1 1 2 0 3M12 3c-1 1 1 2 0 3"/></svg>',
      '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M4 5h16a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-8l-6 4v-4H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Z"/><circle cx="8" cy="11.5" r=".7"/><circle cx="12" cy="11.5" r=".7"/><circle cx="16" cy="11.5" r=".7"/></svg>',
      '<svg viewBox="0 0 256 256" aria-hidden="true" focusable="false"><path d="M51.5 63.68 69.333 24.6 115.2 56.6C123.733 54.467 132.267 54.467 140.8 56.6L186.667 24.6 202.667 64.067C207 74.18 231 97.68 228.267 149.4c-2.083 39.412-43.734 68.267-100.267 68.267s-99.593-28.067-101.5-67.487C23.5 88.18 50.5 64.68 51.5 63.68Z" stroke-width="21.333333333333332"/><circle cx="86.4" cy="115.2" r="9.6" fill="currentColor" stroke="none"/><circle cx="169.6" cy="115.2" r="9.6" fill="currentColor" stroke="none"/><path d="M86 142.719C85.585 162.675 127.5 161.18 127 138.68M173 139.219C172.5 164.18 128 164.258 127 138.719" stroke-width="10"/></svg>'
    ],
    research: [
      '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="m7 3 10 0 5 9-5 9H7l-5-9z"/><circle cx="12" cy="12" r="4.3"/></svg>',
      '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M9 3h6M10 3v10l-4 6a2 2 0 0 0 2 3h8a2 2 0 0 0 2-3l-4-6V3M8 17h8"/></svg>',
      '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M14.5 4.5a6 6 0 0 0-7.8 7.8l-4.5 4.5a2 2 0 0 0 2.8 2.8l4.5-4.5a6 6 0 0 0 7.8-7.8l-3.8 3.8-3.3-3.3 4.3-3.3Z"/></svg>',
      '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="m2 9 4-4 3 2-4 5-3-3Zm20 0-4-4-3 2 4 5 3-3ZM5 12l5.5 5.5c1.4 1.4 2.4.4 2-.3l.7.7c1.4 1.4 2.7-.1 1.7-1.1l.5.5c1.3 1.3 2.7-.2 1.7-1.2l.4.4c1.3 1.3 2.7-.4 1.4-1.7L13 9.5l-1.6 1.4c-2.2 1.8-4-.5-2.3-2l2.4-2.1c1-.9 2.5-.8 4 .2M6.5 6.5 9.5 7M18.5 11.5l1-1"/></svg>'
    ]
  };

  function visibleSlides() {
    return slides.filter(function (slide) {
      return !slide.hidden && getComputedStyle(slide).display !== 'none';
    });
  }

  function slideLabel(slide, index) {
    var label = slide.getAttribute('aria-label');
    var heading = slide.querySelector('h1, h2, h3');
    return label || (heading && heading.textContent.trim()) || 'Slide ' + (index + 1);
  }

  slides.forEach(function (slide, index) {
    var dot = document.createElement('button');
    dot.type = 'button';
    dot.setAttribute('aria-label', 'Go to slide ' + (index + 1) + ': ' + slideLabel(slide, index));
    if (pageType !== 'publication') {
      dot.title = slideLabel(slide, index);
      dot.dataset.label = slideLabel(slide, index);
    }
    if (pageType === 'publication') {
      var year = slide.querySelector('.year-group .year');
      var yearLabel = document.createElement('span');
      yearLabel.className = 'slide-dots__year';
      yearLabel.setAttribute('aria-hidden', 'true');
      yearLabel.textContent = year ? year.textContent.trim() : '';
      dot.appendChild(yearLabel);
    } else if (icons[pageType] && icons[pageType][index]) {
      dot.innerHTML = icons[pageType][index];
    }
    dot.addEventListener('click', function () {
      if (!slide.hidden && getComputedStyle(slide).display !== 'none') {
        goToSlide(visibleSlides().indexOf(slide));
      }
    });
    dotsNav.appendChild(dot);
    dots.push(dot);
  });

  function prefersReducedMotion() {
    return reducedMotion.matches;
  }

  function deckHeight() {
    return deck.getBoundingClientRect().height;
  }

  function currentSlide() {
    var visible = visibleSlides();
    var index = Math.round(deck.scrollTop / deckHeight());
    return { visible: visible, index: Math.max(0, Math.min(visible.length - 1, index)) };
  }

  function updateTransition(visible) {
    var position = deck.scrollTop / deckHeight();
    var index = Math.floor(position);
    var progress = position - index;
    var slide = !prefersReducedMotion() && progress > 0 && index < visible.length - 1 ? visible[index] : null;

    if (outgoingSlide !== slide) {
      if (outgoingSlide) {
        outgoingSlide.classList.remove('deck-slide--outgoing');
        outgoingSlide.style.removeProperty('--deck-progress');
        outgoingContent.forEach(function (element) {
          element.style.removeProperty('--deck-origin-x');
          element.style.removeProperty('--deck-origin-y');
        });
      }
      outgoingSlide = slide;
      outgoingContent = slide ? Array.prototype.slice.call(slide.children) : [];
      if (slide && slide.classList.contains('research-areas')) {
        outgoingContent = Array.prototype.slice.call(slide.querySelectorAll('.chapters'));
      }
    }

    if (!slide) return;
    // Scale each content element around the same point at the bottom of the slide.
    var origins = outgoingContent.map(function (element) {
      return {
        x: slide.clientWidth / 2 - element.offsetLeft,
        y: slide.clientHeight - element.offsetTop + slide.scrollTop
      };
    });
    outgoingContent.forEach(function (element, i) {
      element.style.setProperty('--deck-origin-x', origins[i].x + 'px');
      element.style.setProperty('--deck-origin-y', origins[i].y + 'px');
    });
    slide.style.setProperty('--deck-progress', progress);
    slide.classList.add('deck-slide--outgoing');
  }

  function updateDots() {
    frame = 0;
    var current = currentSlide();
    var activeSlide = current.visible[current.index];
    var height = deckHeight();
    var coveredCount = Math.floor((deck.scrollTop + 1) / height);

    updateTransition(current.visible);
    slides.forEach(function (slide, index) {
      var visibleIndex = current.visible.indexOf(slide);
      var dot = dots[index];
      dot.hidden = visibleIndex === -1;
      slide.inert = !prefersReducedMotion() && visibleIndex !== -1 && visibleIndex < coveredCount;
      // Scroll the deck, not a long slide, until that slide has entered the viewport.
      slide.classList.toggle('deck-slide--entering',
        visibleIndex !== -1 && visibleIndex * height > deck.scrollTop + 1);
      slide.classList.toggle('deck-slide--covered',
        visibleIndex !== -1 &&
        deck.scrollTop > visibleIndex * height + 1 &&
        deck.scrollTop < (visibleIndex + 1) * height);
      if (visibleIndex !== -1) {
        dot.setAttribute('aria-label', 'Go to slide ' + (visibleIndex + 1) + ': ' + slideLabel(slide, index));
        if (pageType !== 'publication') {
          dot.title = slideLabel(slide, index);
          dot.dataset.label = slideLabel(slide, index);
        }
      }
      if (slide === activeSlide) {
        dot.setAttribute('aria-current', 'step');
      } else {
        dot.removeAttribute('aria-current');
      }
    });
  }

  function queueDotUpdate() {
    if (!frame) frame = window.requestAnimationFrame(updateDots);
  }

  function goToSlide(index) {
    userScrolling = false;
    var visible = visibleSlides();
    var destination = Math.max(0, Math.min(visible.length - 1, index));
    if (visible[destination]) {
      var height = deckHeight();
      deck.scrollTo({
        top: destination * height,
        behavior: !prefersReducedMotion() && Math.abs(destination - deck.scrollTop / height) <= 1 ? 'smooth' : 'instant'
      });
    }
  }

  document.addEventListener('click', function (event) {
    var link = event.target.closest('a[href]');
    if (link && link.hash && link.origin === location.origin && link.pathname === location.pathname) {
      userScrolling = false;
    }
  });

  deck.addEventListener('wheel', function () { userScrolling = true; }, { passive: true });
  deck.addEventListener('touchstart', function () { userScrolling = true; }, { passive: true });
  deck.addEventListener('scroll', function () {
    var position = deck.scrollTop;
    if (userScrolling) {
      var visible = visibleSlides();
      var height = deckHeight();
      var forward = position > previousDeckScroll;
      for (var i = forward ? 0 : visible.length - 1;
           forward ? i < visible.length : i >= 0;
           i += forward ? 1 : -1) {
        var slide = visible[i];
        var boundary = i * height;
        var remaining = slide.scrollHeight - slide.clientHeight - slide.scrollTop;
        if ((forward && previousDeckScroll <= boundary + 1 && position > boundary + 1 && remaining > 1) ||
            (!forward && previousDeckScroll >= boundary - 1 && position < boundary - 1 && slide.scrollTop > 1)) {
          deck.scrollTo({ top: boundary, behavior: 'instant' });
          position = deck.scrollTop;
          break;
        }
      }
    }
    previousDeckScroll = position;
    queueDotUpdate();
  }, { passive: true });
  deck.addEventListener('slidevisibilitychange', function () {
    userScrolling = false;
    queueDotUpdate();
  });
  reducedMotion.addEventListener('change', updateDots);
  window.addEventListener('resize', queueDotUpdate);
  dotsNav.addEventListener('click', queueDotUpdate);

  var filterButtons = document.querySelectorAll('.filter');
  filterButtons.forEach(function (button) {
    button.addEventListener('click', function () {
      if (frame) window.cancelAnimationFrame(frame);
      updateDots();
    });
  });

  document.addEventListener('keydown', function (event) {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (/^(INPUT|TEXTAREA|SELECT)$/.test(event.target.tagName) || event.target.isContentEditable) return;

    var current = currentSlide();
    var activeSlide = current.visible[current.index];
    var height = deckHeight();
    var progress = deck.scrollTop / height;
    var isAligned = Math.abs(deck.scrollTop - current.index * height) <= 1;
    if (isAligned) progress = current.index;
    var forward = event.key === 'ArrowDown' || event.key === 'PageDown' ||
      (event.key === ' ' && !/^(A|BUTTON|SUMMARY)$/.test(event.target.tagName));
    var backward = event.key === 'ArrowUp' || event.key === 'PageUp';
    if (activeSlide && isAligned &&
        (activeSlide === researchAreas || activeSlide === researchAcknowledgement ||
         activeSlide.contains(event.target) || dotsNav.contains(event.target) || event.target === document.body)) {
      var scrollRemaining = activeSlide.scrollHeight - activeSlide.clientHeight - activeSlide.scrollTop;
      if ((forward && scrollRemaining > 1) || (backward && activeSlide.scrollTop > 0)) {
        event.preventDefault();
        var amount = event.key === 'ArrowDown' || event.key === 'ArrowUp' ? 40 : activeSlide.clientHeight * 0.8;
        activeSlide.scrollBy({ top: forward ? amount : -amount, behavior: 'auto' });
        return;
      }
    }
    var next = null;
    if (event.key === 'ArrowDown' || event.key === 'PageDown') next = Math.floor(progress + 0.001) + 1;
    if (event.key === 'ArrowUp' || event.key === 'PageUp') next = Math.ceil(progress - 0.001) - 1;
    if (event.key === 'Home') next = 0;
    if (event.key === 'End') next = current.visible.length - 1;
    if (event.key === ' ' && !/^(A|BUTTON|SUMMARY)$/.test(event.target.tagName)) next = Math.floor(progress + 0.001) + 1;

    if (next !== null && (next !== current.index || Math.abs(progress - next) >= 0.001)) {
      event.preventDefault();
      goToSlide(next);
    }
  });

  queueDotUpdate();
})();
