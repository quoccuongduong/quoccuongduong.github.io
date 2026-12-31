(function () {
  'use strict';

  var root = document.documentElement;
  var pointerDevice = matchMedia('(hover: hover) and (pointer: fine)');
  var reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  var forcedColors = matchMedia('(forced-colors: active)');

  /* All cup coordinates below use the SVG viewBox (120 x 170, scaled to 60 x 85
     CSS pixels inside the rig). The glass spans x 32..88 and y 77..136. */
  var CUP_LEFT = 16;
  var CUP_TOP = 38.5;
  var BODY_WIDTH = 28;
  var BODY_HEIGHT = 29.5;
  var BODY_RIGHT = 36.5;
  var BODY_OFFSET_X = 22;
  var BODY_OFFSET_Y = 15;
  var VIEW_INSET = 4;
  var CUP_CENTER_X = 60;
  var CUP_CENTER_Y = 106.5;

  /* The coffee surface is one seamless wave loop (12 periods of 28 units)
     that flows sideways instead of a straight line tipping up and down.
     The curl is kept light and gentle (small amplitude) at rest. */
  var waveSegment = 'c3.5-3 10.5-3 14 0s10.5 3 14 0';
  var coffeeSurface = 'M-112 105';
  for (var w = 0; w < 12; w++) coffeeSurface += waveSegment;
  coffeeSurface += 'V320H-112Z';

  var cursor = document.createElement('div');
  cursor.className = 'coffee-cursor';
  cursor.setAttribute('aria-hidden', 'true');
  cursor.innerHTML =
    '<div class="coffee-cursor__rig">' +
      '<div class="coffee-cursor__rotor">' +
        '<svg class="coffee-cursor__overflow" viewBox="0 0 120 170" aria-hidden="true">' +
          '<g class="coffee-cursor__overflow-low">' +
            '<path class="coffee-cursor__overflow-fill" d="M39 87 C35 77 38 66 44 61 C46 53 52 48 60 48 C68 48 74 53 76 61 C82 66 85 77 81 87 Z"/>' +
            '<path class="coffee-cursor__overflow-shine" d="M52 80 C50 70 54 63 55 55"/>' +
            '<circle class="coffee-cursor__overflow-glint" cx="65" cy="66" r="1.7"/>' +
          '</g>' +
          '<g class="coffee-cursor__overflow-high">' +
            '<g class="coffee-cursor__overflow-wobble">' +
              '<path class="coffee-cursor__overflow-fill" d="M46 86 C43 79 42 72 45 65 C41 58 43 51 48 47 C47 40 53 31 60 31 C67 31 73 40 72 47 C77 51 79 58 75 65 C78 72 77 79 74 86 Z"/>' +
              '<path class="coffee-cursor__overflow-shine" d="M55 78 C54 67 58 57 57 47"/>' +
              '<path class="coffee-cursor__overflow-shine" d="M65 72 C66 64 64 57 65 51"/>' +
              '<circle class="coffee-cursor__overflow-glint" cx="69" cy="42" r="1.5"/>' +
            '</g>' +
          '</g>' +
          '<g class="coffee-cursor__overflow-spray">' +
            '<circle class="coffee-cursor__droplet" cx="53" cy="21" r="3.2"/>' +
            '<circle class="coffee-cursor__droplet" cx="64" cy="13" r="4.2"/>' +
            '<circle class="coffee-cursor__droplet" cx="72" cy="25" r="2.5"/>' +
            '<circle class="coffee-cursor__droplet" cx="44" cy="32" r="2.2"/>' +
            '<circle class="coffee-cursor__droplet" cx="78" cy="35" r="1.8"/>' +
          '</g>' +
        '</svg>' +
        '<svg class="coffee-cursor__cup" viewBox="0 0 120 170" aria-hidden="true">' +
          '<defs><clipPath id="coffee-cursor-glass"><path d="M32 77h56l-6 53q-1 6-7 6H45q-6 0-7-6Z"/></clipPath></defs>' +
          '<g clip-path="url(#coffee-cursor-glass)">' +
            '<g class="coffee-cursor__liquid">' +
              '<path class="coffee-cursor__coffee" d="' + coffeeSurface + '"/>' +
            '</g>' +
          '</g>' +
          '<g class="coffee-cursor__outline"><path d="M87 87h5c13 0 12 23-8 26"/><path d="M32 77h56l-6 53q-1 6-7 6H45q-6 0-7-6Z"/></g>' +
        '</svg>' +
        '<svg class="coffee-cursor__steam" viewBox="0 0 40 24" aria-hidden="true">' +
          '<path d="M14 22c-4-5 4-9 1-15-1-2-1-4 0-6"/>' +
          '<path d="M25 22c-4-5 4-9 1-15-1-2-1-4 0-6"/>' +
        '</svg>' +
        '<svg class="coffee-cursor__puff" viewBox="0 0 62 80" aria-hidden="true">' +
          '<g class="coffee-cursor__puff-burst">' +
            '<circle class="coffee-cursor__puff-smoke" cx="16" cy="62.5" r="7" style="--smoke-x:-18px;--smoke-y:-40px"/>' +
            '<circle class="coffee-cursor__puff-smoke" cx="21" cy="62.5" r="7" style="--smoke-x:-12px;--smoke-y:-57px"/>' +
            '<circle class="coffee-cursor__puff-smoke" cx="26" cy="62.5" r="7" style="--smoke-x:-6px;--smoke-y:-49px"/>' +
            '<circle class="coffee-cursor__puff-smoke" cx="31" cy="62.5" r="7" style="--smoke-x:0px;--smoke-y:-64px"/>' +
            '<circle class="coffee-cursor__puff-smoke" cx="36" cy="62.5" r="7" style="--smoke-x:6px;--smoke-y:-44px"/>' +
            '<circle class="coffee-cursor__puff-smoke" cx="41" cy="62.5" r="7" style="--smoke-x:12px;--smoke-y:-60px"/>' +
            '<circle class="coffee-cursor__puff-smoke" cx="46" cy="62.5" r="7" style="--smoke-x:18px;--smoke-y:-52px"/>' +
          '</g>' +
          '<g class="coffee-cursor__puff-shapes">' +
            '<g class="coffee-cursor__puff-shape coffee-cursor__puff-shape--cat"><g transform="translate(7 24) scale(0.1875)">' +
              '<path stroke-width="11" d="M51.5 63.68 69.333 24.6 115.2 56.6C123.733 54.467 132.267 54.467 140.8 56.6L186.667 24.6 202.667 64.067C207 74.18 231 97.68 228.267 149.4c-2.083 39.412-43.734 68.267-100.267 68.267s-99.593-28.067-101.5-67.487C23.5 88.18 50.5 64.68 51.5 63.68Z"/>' +
              '<circle style="fill:var(--cursor-steam);stroke:none" cx="86.4" cy="115.2" r="12"/>' +
              '<circle style="fill:var(--cursor-steam);stroke:none" cx="169.6" cy="115.2" r="12"/>' +
              '<path stroke-width="10" d="M86 142.719C85.585 162.675 127.5 161.18 127 138.68M173 139.219C172.5 164.18 128 164.258 127 138.719"/>' +
            '</g></g>' +
            '<g class="coffee-cursor__puff-shape coffee-cursor__puff-shape--benzene"><g transform="translate(7 24) scale(1.2)">' +
              '<path d="M20 4l14 8v16l-14 8-14-8V12Z"/>' +
              '<circle cx="20" cy="20" r="8"/>' +
            '</g></g>' +
            '<g class="coffee-cursor__puff-shape coffee-cursor__puff-shape--protein"><g transform="translate(7 24) scale(1.2)">' +
              '<path transform="rotate(-45 20 20)" stroke-width="1.8" d="M8 13h6L8 27H2ZM20 13h6L20 27h-6ZM32 13h6L32 27h-6ZM8 13h6L20 27h-6ZM20 13h6L32 27h-6Z"/>' +
            '</g></g>' +
            '<g class="coffee-cursor__puff-shape coffee-cursor__puff-shape--bulb"><g transform="translate(7 24) scale(1.2)">' +
              '<path d="M15 27q0-3-4-7a11 11 0 1 1 18 0q-4 4-4 7ZM16 31h8M18 35h4M17 16l3 4 3-4M20 20v7"/>' +
            '</g></g>' +
          '</g>' +
        '</svg>' +
      '</div>' +
      '<svg class="coffee-cursor__spoon" viewBox="0 0 120 170" aria-hidden="true">' +
        '<path class="coffee-cursor__spoon-handle" d="M60 112V46"/>' +
        '<ellipse class="coffee-cursor__spoon-bowl" cx="60" cy="112" rx="7" ry="9.5"/>' +
      '</svg>' +
      '<svg class="coffee-cursor__scroll-up" viewBox="0 0 40 26" aria-hidden="true">' +
        '<path d="M10 22v-8M20 24V10M30 22v-8" fill="none" stroke="var(--ink)" stroke-width="2.5" stroke-linecap="round"/>' +
      '</svg>' +
    '</div>' +
    '<svg class="coffee-cursor__arrow" viewBox="0 0 22 32" aria-hidden="true">' +
      '<path d="M0 0 L0 23.5 L5.4 18.4 L9.8 28 L13.8 26.2 L9.5 16.8 L17.5 16.8 Z"/>' +
    '</svg>';
  document.body.appendChild(cursor);

  var ready = false;
  var pointer = null;
  var trackingArt = null;
  var activeButton = null;
  var motion = null;
  var motionFrame = 0;
  var lastFrame = 0;
  var holdTimer;
  var HOLD_DELAY = 180;
  var puffShapes = ['cat', 'benzene', 'protein', 'bulb'];
  var puffIndex = 0;
  var puffTimer;
  var sipTimer;
  var scrollTimer;
  var lastScrollImpulse = 0;
  var scrollPositions = new WeakMap();

  function allowed() {
    return pointerDevice.matches && !reducedMotion.matches && !forcedColors.matches;
  }

  function textEntry(target) {
    return target && target.closest('textarea, [contenteditable]:not([contenteditable="false"]), input:not([type="button"]):not([type="submit"]):not([type="reset"]):not([type="checkbox"]):not([type="radio"]):not([type="range"])');
  }

  function updateTarget(target) {
    var clickable = target && target.closest('a[href], button:not(:disabled), summary, [role="button"]:not([aria-disabled="true"]), input[type="button"]:not(:disabled), input[type="submit"]:not(:disabled), input[type="reset"]:not(:disabled), input[type="checkbox"]:not(:disabled), input[type="radio"]:not(:disabled), select:not(:disabled)');
    cursor.classList.toggle('is-clickable', !!clickable);
  }

  function clamp(value, limit) {
    return Math.max(-limit, Math.min(limit, value));
  }

  function smoothstep(edge0, edge1, value) {
    var t = Math.max(0, Math.min(1, (value - edge0) / (edge1 - edge0)));
    return t * t * (3 - 2 * t);
  }

  function fmt(value) {
    return Math.round(value * 100) / 100;
  }

  function cupTarget() {
    var minX = VIEW_INSET;
    var maxX = Math.max(minX, window.innerWidth - BODY_RIGHT - VIEW_INSET);
    var minY = VIEW_INSET;
    var maxY = Math.max(minY, window.innerHeight - BODY_HEIGHT - VIEW_INSET);
    return {
      x: Math.max(minX, Math.min(maxX, pointer.x + BODY_OFFSET_X)),
      y: Math.max(minY, Math.min(maxY, pointer.y + BODY_OFFSET_Y))
    };
  }

  function moveArt() {
    if (!trackingArt || !pointer) return;
    var target = cupTarget();
    var rect = trackingArt.rect;
    var scale = 60 / rect.width;
    var centerX = rect.left + rect.width / 2;
    var centerY = rect.top + rect.height / 2;
    var cupOffsetY = scale * rect.height * (CUP_CENTER_Y / 170 - 0.5);
    var x = target.x + BODY_WIDTH / 2 - centerX;
    var y = target.y + BODY_HEIGHT / 2 - centerY - cupOffsetY;
    trackingArt.art.style.transform = 'translate(' + x + 'px, ' + y + 'px) scale(' + scale + ')';
  }

  function placePointer() {
    if (!pointer) return;
    cursor.style.setProperty('--pointer-x', pointer.x + 'px');
    cursor.style.setProperty('--pointer-y', pointer.y + 'px');
  }

  function writeMotionVars(target, angle, liquidTilt, surge, targetAngle, targetLiquid) {
    cursor.style.setProperty('--rig-x', (motion.x - CUP_LEFT).toFixed(2) + 'px');
    cursor.style.setProperty('--rig-y', (motion.y - CUP_TOP).toFixed(2) + 'px');
    cursor.style.setProperty('--cup-angle', angle + 'deg');
    cursor.style.setProperty('--liquid-tilt', liquidTilt + 'deg');

    var level = smoothstep(0.02, 0.48, surge);
    var low = smoothstep(0.22, 0.62, surge);
    var high = smoothstep(0.42, 0.88, surge);
    var spray = smoothstep(0.55, 0.92, surge);
    cursor.style.setProperty('--liquid-scroll', (-35 * level).toFixed(2) + 'px');
    cursor.style.setProperty('--overflow-low-opacity', low > 0.002 ? '1' : '0');
    cursor.style.setProperty('--overflow-low-y', ((1 - low) * 22).toFixed(2) + 'px');
    cursor.style.setProperty('--overflow-low-scale', (0.55 + 0.45 * low).toFixed(3));
    cursor.style.setProperty('--overflow-high-opacity', high > 0.002 ? '1' : '0');
    cursor.style.setProperty('--overflow-high-y', ((1 - high) * 26).toFixed(2) + 'px');
    cursor.style.setProperty('--overflow-high-scale', (0.55 + 0.45 * high).toFixed(3));
    cursor.style.setProperty('--overflow-spray-opacity', spray.toFixed(3));
    cursor.classList.toggle('is-overflowing', surge > 0.02);

    return Math.abs(target.x - motion.x) > 0.2 || Math.abs(target.y - motion.y) > 0.2 ||
      Math.abs(motion.vx) > 1 || Math.abs(motion.vy) > 1 ||
      Math.abs(targetAngle - motion.angle) > 0.25 || Math.abs(motion.angleVelocity) > 1.5 ||
      Math.abs(targetLiquid - motion.liquid) > 0.25 || Math.abs(motion.liquidVelocity) > 1.5 ||
      surge > 0.003 || Math.abs(motion.surgeVelocity) > 0.03 ||
      motion.surgeTarget > 0 || motion.surgeHold > 0;
  }

  function animateCursor(now) {
    motionFrame = 0;
    if (!pointer || !motion || !cursor.classList.contains('is-visible')) {
      lastFrame = 0;
      return;
    }
    var dt = lastFrame ? Math.min((now - lastFrame) / 1000, 0.032) : 1 / 60;
    lastFrame = now;
    var target = cupTarget();

    var ax = (target.x - motion.x) * 220 - motion.vx * 25;
    var ay = (target.y - motion.y) * 220 - motion.vy * 25;
    motion.vx += ax * dt;
    motion.vy += ay * dt;
    motion.x += motion.vx * dt;
    motion.y += motion.vy * dt;

    var targetAngle = clamp(motion.vx * 0.025, 12);
    motion.angleVelocity += ((targetAngle - motion.angle) * 240 - motion.angleVelocity * 25) * dt;
    motion.angle += motion.angleVelocity * dt;

    var targetLiquid = -motion.angle - clamp(ax * 0.004, 8);
    motion.liquidVelocity += ((targetLiquid - motion.liquid) * 95 - motion.liquidVelocity * 17) * dt;
    motion.liquid += motion.liquidVelocity * dt;

    if (motion.surgeHold > 0) {
      motion.surgeHold = Math.max(0, motion.surgeHold - dt);
      if (motion.surgeHold === 0) motion.surgeTarget = 0;
    }
    motion.surgeVelocity += ((motion.surgeTarget - motion.surge) * 140 - motion.surgeVelocity * 16) * dt;
    motion.surge += motion.surgeVelocity * dt;
    if (motion.surge > 1) {
      motion.surge = 1;
      if (motion.surgeVelocity > 0) motion.surgeVelocity *= 0.25;
    }
    if (motion.surge < 0) {
      motion.surge = 0;
      if (motion.surgeVelocity < 0) motion.surgeVelocity = 0;
    }

    var moving = writeMotionVars(target, motion.angle, motion.liquid, motion.surge, targetAngle, targetLiquid);

    cursor.classList.toggle('is-moving', moving);
    if (moving) {
      motionFrame = requestAnimationFrame(animateCursor);
    } else {
      lastFrame = 0;
    }
  }

  function startMotion() {
    if (!motionFrame && pointer && motion && cursor.classList.contains('is-visible')) {
      cursor.classList.add('is-moving');
      motionFrame = requestAnimationFrame(animateCursor);
    }
  }

  /* Every press (left or right button) takes a little sip: the cup dips and
     springs back while a burst of smoke puffs briefly takes the next shape in
     cat face -> benzene ring -> protein symbol -> light bulb. */
  function triggerSip() {
    clearTimeout(puffTimer);
    clearTimeout(sipTimer);
    cursor.classList.remove('is-sipping', 'is-puffing');
    cursor.setAttribute('data-puff', puffShapes[puffIndex % puffShapes.length]);
    puffIndex += 1;
    void cursor.offsetWidth;
    cursor.classList.add('is-sipping', 'is-puffing');
    sipTimer = setTimeout(function () { cursor.classList.remove('is-sipping'); }, 560);
    puffTimer = setTimeout(function () { cursor.classList.remove('is-puffing'); }, 1640);
  }

  function startStirring() {
    holdTimer = 0;
    if (activeButton === null || !cursor.classList.contains('is-visible')) return;
    cursor.classList.add('is-stirring');
    startMotion();
  }

  function stopStirring() {
    clearTimeout(holdTimer);
    holdTimer = 0;
    activeButton = null;
    cursor.classList.remove('is-stirring');
    startMotion();
  }

  function deactivate() {
    root.classList.remove('has-coffee-cursor');
    cursor.classList.remove('is-visible', 'is-clickable', 'is-moving', 'is-stirring', 'is-sipping', 'is-puffing', 'is-scrolling-up', 'is-scrolling-down', 'is-overflowing');
    cursor.removeAttribute('data-puff');
    cancelAnimationFrame(motionFrame);
    motionFrame = 0;
    lastFrame = 0;
    clearTimeout(holdTimer);
    clearTimeout(sipTimer);
    clearTimeout(puffTimer);
    clearTimeout(scrollTimer);
    holdTimer = 0;
    activeButton = null;
  }

  function activate() {
    if (!ready || !pointer || !allowed() || textEntry(pointer.target)) {
      deactivate();
      return;
    }
    pointer.target = document.elementFromPoint(pointer.x, pointer.y) || pointer.target;
    if (textEntry(pointer.target)) {
      deactivate();
      return;
    }
    var target = cupTarget();
    motion = {
      x: target.x, y: target.y, vx: 0, vy: 0,
      angle: 0, angleVelocity: 0,
      liquid: 0, liquidVelocity: 0,
      surge: 0, surgeVelocity: 0, surgeTarget: 0, surgeHold: 0
    };
    placePointer();
    writeMotionVars(target, 0, 0, 0, 0, 0);
    updateTarget(pointer.target);
    root.classList.add('has-coffee-cursor');
    cursor.classList.add('is-visible');
  }

  function scrollEffect(direction) {
    if (!cursor.classList.contains('is-visible') || !motion) return;
    var now = performance.now();
    cursor.classList.toggle('is-scrolling-down', direction > 0);
    cursor.classList.toggle('is-scrolling-up', direction < 0);
    if (direction > 0) {
      motion.surgeTarget = 1;
      motion.surgeHold = 0.22;
      if (now - lastScrollImpulse > 40) {
        motion.surgeVelocity = Math.max(motion.surgeVelocity, Math.min(5.5, 2.6 + Math.abs(direction) / 140));
        lastScrollImpulse = now;
      }
      startMotion();
    } else {
      motion.surgeTarget = 0;
      motion.surgeHold = 0;
      if (now - lastScrollImpulse > 30) {
        motion.surgeVelocity = Math.min(motion.surgeVelocity, 0) - 2.5;
        lastScrollImpulse = now;
      }
      startMotion();
    }
    clearTimeout(scrollTimer);
    scrollTimer = setTimeout(function () {
      cursor.classList.remove('is-scrolling-down', 'is-scrolling-up');
    }, 650);
  }

  document.addEventListener('coffeeloaderexit', function (event) {
    if (event.detail && event.detail.instant) {
      ready = true;
      activate();
      return;
    }
    if (pointer && allowed() && !textEntry(pointer.target)) {
      trackingArt = event.detail;
      trackingArt.art.classList.add('is-tracking');
      moveArt();
    }
    setTimeout(function () {
      trackingArt = null;
      ready = true;
      activate();
    }, 600);
  });

  /* Only the Home page has a loading screen (page-loader.js runs before this
     script). Every other page can show the cursor straight away. */
  if (!document.querySelector('.page-loader') && !root.classList.contains('page-loading')) {
    ready = true;
  }

  document.addEventListener('pointermove', function (event) {
    if (event.pointerType !== 'mouse') return;
    pointer = { x: event.clientX, y: event.clientY, target: event.target };
    if (trackingArt) moveArt();
    if (!ready) return;
    if (!allowed() || textEntry(event.target)) {
      deactivate();
      return;
    }
    if (!cursor.classList.contains('is-visible')) activate();
    placePointer();
    updateTarget(event.target);
    startMotion();
  });

  document.addEventListener('pointerdown', function (event) {
    if (event.pointerType !== 'mouse') {
      pointer = null;
      deactivate();
      return;
    }
    if (!cursor.classList.contains('is-visible') || (event.button !== 0 && event.button !== 2)) return;
    /* A click only sips and puffs; the spoon starts after the button has
       been held for HOLD_DELAY, and stops as soon as it is released. */
    clearTimeout(holdTimer);
    activeButton = event.button;
    cursor.classList.remove('is-stirring');
    triggerSip();
    holdTimer = setTimeout(startStirring, HOLD_DELAY);
  });

  document.addEventListener('pointerup', function (event) {
    if (event.pointerType !== 'mouse' || event.button !== activeButton) return;
    clearTimeout(holdTimer);
    holdTimer = 0;
    activeButton = null;
    if (cursor.classList.contains('is-stirring')) {
      cursor.classList.remove('is-stirring');
      startMotion();
    }
  });
  document.addEventListener('pointercancel', stopStirring);
  document.addEventListener('contextmenu', function () {
    if (activeButton === 2) setTimeout(function () {
      if (activeButton === 2) stopStirring();
    }, 220);
  });
  document.addEventListener('pointerout', function (event) {
    if (event.pointerType === 'mouse' && !event.relatedTarget) {
      pointer = null;
      deactivate();
    }
  });
  window.addEventListener('blur', function () {
    pointer = null;
    deactivate();
  });
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) {
      pointer = null;
      deactivate();
    }
  });
  window.addEventListener('resize', function () {
    if (cursor.classList.contains('is-visible')) startMotion();
  });
  [pointerDevice, reducedMotion, forcedColors].forEach(function (media) {
    media.addEventListener('change', function () {
      if (!allowed()) {
        if (trackingArt) trackingArt.art.classList.remove('is-tracking');
        trackingArt = null;
        deactivate();
      } else if (ready) {
        activate();
      }
    });
  });
  window.addEventListener('wheel', function (event) {
    if (event.deltaY) scrollEffect(event.deltaY);
  }, { passive: true });
  document.addEventListener('scroll', function (event) {
    var target = event.target;
    var top = target === document ? window.scrollY : target.scrollTop;
    if (typeof top !== 'number') return;
    var previous = scrollPositions.get(target);
    scrollPositions.set(target, top);
    if (pointer && ready) {
      pointer.target = document.elementFromPoint(pointer.x, pointer.y) || pointer.target;
      if (textEntry(pointer.target)) {
        deactivate();
      } else if (cursor.classList.contains('is-visible')) {
        updateTarget(pointer.target);
      } else if (allowed()) {
        activate();
      }
    }
    if (previous !== undefined && top !== previous) scrollEffect(top - previous);
  }, true);
  document.addEventListener('DOMContentLoaded', function () {
    scrollPositions.set(document, window.scrollY);
    document.querySelectorAll('.slide-deck, .deck-slide').forEach(function (element) {
      scrollPositions.set(element, element.scrollTop);
    });
  });

  document.dispatchEvent(new Event('coffeecursorready'));
})();
