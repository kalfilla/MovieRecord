/* MovieRecord Live-SVG-Hydrated 20-Effect Starfield Glitch Logo Engine
 * Hydrates the official brand/movierecord.svg master dynamically (zero hardcoded paths).
 * Faithfully implements all 20 effects from starfield/files/title-effects.js.
 */
(function () {
  'use strict';

  var SVG_NS = 'http://www.w3.org/2000/svg';
  var XLINK_NS = 'http://www.w3.org/1999/xlink';
  var DEFAULT_SVG_URLS = ['brand/movierecord.svg', '../brand/movierecord.svg'];

  var FLIP_STEP_DELAY_MS = 140;
  var FLIP_HOLD_MS = 450;
  var SINGLE_FLIP_HOLD_MS = 500;
  var RESET_GLITCH_MS = 360;
  var CHARACTER_SWAP_DURATION_MS = 360;
  var SCRAMBLE_FRAME_MS = 55;
  var SCRAMBLE_TOTAL_FRAMES = 16;
  var RGB_SPLIT_DURATION_MS = 760;
  var VHS_SKEW_DURATION_MS = 840;
  var CRT_FLICKER_DURATION_MS = 760;
  var CRT_FLICKER_SWAP_MS = 340;
  var SLICE_BURST_MS = 240;
  var SLICE_BURST_COUNT = 3;
  var MIRROR_WAVE_STEP_MS = 95;
  var MIRROR_WAVE_HOLD_MS = 190;
  var CRT_SCANLINES_DURATION_MS = 2750;
  var CRT_TURNOFF_DURATION_MS = 1500;
  var CRT_DEGAUSS_DURATION_MS = 1050;
  var CRT_DEGAUSS_FLIP_MS = 280;
  var BINARY_FRAME_MS = 65;
  var BINARY_SCRAMBLE_FRAMES = 8;
  var BINARY_RECOVER_STEP_MS = 65;
  var ZALGO_BURST_MS = 240;
  var ZALGO_BURST_COUNT = 3;
  var HOLOGRAM_DURATION_MS = 1600;
  var NEON_BUZZ_STEP_MS = 175;
  var NEON_BUZZ_STEPS = 8;
  var INVERT_STROBE_DURATION_MS = 680;
  var GHOST_ECHO_DURATION_MS = 1150;
  var PIXEL_BLOCK_STEP_MS = 230;
  var PIXEL_BLOCK_STEPS = 4;

  var ROOT_GLITCH_CLASSES = [
    'is-glitching',
    'is-glitch-rgb',
    'is-glitch-vhs',
    'is-glitch-flicker',
    'is-glitch-slice',
    'is-glitch-crt-scan',
    'is-glitch-crt-turnoff',
    'is-glitch-crt-degauss',
    'is-glitch-hologram',
    'is-glitch-neon',
    'is-glitch-invert',
    'is-glitch-echo',
    'is-glitch-pixel',
  ];

  var TARGET_GLITCH_CLASSES = [
    'is-flipped',
    'is-mirrored',
    'is-scrambling',
    'is-dimmed',
    'is-shifted-up',
    'is-shifted-down',
    'is-degauss-up',
    'is-degauss-down',
    'is-binary',
    'is-zalgo',
    'is-neon-dead',
    'is-neon-hot',
    'is-pixel-block',
    'is-slot-hidden',
  ];

  var GLITCH_CHARS = ['#', '/', '\\', '0', '1', '?', 'X'];
  var SCRAMBLE_GLYPHS = '!<>-_\\/[]{}—=+*^?#01';
  var ZALGO_MARKS = [
    '\u0301',
    '\u0303',
    '\u0308',
    '\u030a',
    '\u030d',
    '\u0316',
    '\u0323',
    '\u0329',
    '\u0336',
    '\u0338',
  ];
  var BRAND_SLOT_CHARS = ['o', 'v', 'i', 'e', 'R', 'e', 'c', 'o', 'r', 'd'];

  var FAMILIES = ['Glyph', 'Text-Swap', 'Signal', 'CRT'];

  var EFFECTS = [
    { id: 'character-swap', label: 'Character swap', family: 'Text-Swap', durationMs: 360 },
    { id: 'sequential-flip', label: 'Sequential flip', family: 'Glyph', durationMs: 1800 },
    { id: 'single-flip', label: 'Single letter flip', family: 'Glyph', durationMs: 860 },
    { id: 'text-scramble', label: 'Text scramble (decode)', family: 'Text-Swap', durationMs: 880 },
    { id: 'rgb-split', label: 'RGB chromatic split', family: 'Signal', durationMs: 760 },
    { id: 'vhs-skew', label: 'VHS tracking skew', family: 'Signal', durationMs: 840 },
    { id: 'crt-flicker', label: 'CRT signal flicker', family: 'CRT', durationMs: 760 },
    { id: 'slice-tear', label: 'Horizontal slice tear', family: 'Signal', durationMs: 720 },
    { id: 'mirror-wave', label: 'Mirror wave', family: 'Glyph', durationMs: 1100 },
    { id: 'double-mirror-wave', label: 'Double mirror wave', family: 'Glyph', durationMs: 2000 },
    { id: 'crt-scanlines', label: 'CRT scanlines & phosphor', family: 'CRT', durationMs: 2750 },
    { id: 'crt-turnoff', label: 'CRT power collapse', family: 'CRT', durationMs: 1500 },
    { id: 'crt-degauss', label: 'CRT degauss wobble', family: 'CRT', durationMs: 1050 },
    { id: 'binary-pulse', label: 'Binary stream pulse', family: 'Text-Swap', durationMs: 1150 },
    { id: 'zalgo-corrupt', label: 'Zalgo corruption', family: 'Text-Swap', durationMs: 720 },
    { id: 'hologram-drift', label: 'Hologram drift', family: 'Signal', durationMs: 1600 },
    { id: 'neon-buzz', label: 'Neon buzz & surge', family: 'Signal', durationMs: 1400 },
    { id: 'inverted-strobe', label: 'Inverted buffer flash', family: 'Signal', durationMs: 680 },
    { id: 'ghost-echo', label: 'Ghost telemetry echo', family: 'Signal', durationMs: 1150 },
    { id: 'pixel-block', label: 'Pixel block jitter', family: 'Glyph', durationMs: 920 },
  ];

  var URL_REF_ATTRS = [
    'fill',
    'stroke',
    'filter',
    'clip-path',
    'mask',
    'marker-start',
    'marker-mid',
    'marker-end',
    'style',
  ];

  var svgTextCache = null;
  var instanceCounter = 0;

  function fetchSvgOnce(urls) {
    if (svgTextCache) {
      return svgTextCache;
    }

    var list = Array.isArray(urls) && urls.length ? urls : DEFAULT_SVG_URLS;

    function tryIndex(index) {
      if (index >= list.length) {
        return Promise.reject(new Error('Could not load MovieRecord SVG master.'));
      }
      return fetch(list[index], { cache: 'default' })
        .then(function (res) {
          if (!res.ok) {
            throw new Error('HTTP ' + res.status);
          }
          return res.text();
        })
        .catch(function () {
          return tryIndex(index + 1);
        });
    }

    svgTextCache = tryIndex(0).catch(function (err) {
      svgTextCache = null;
      throw err;
    });

    return svgTextCache;
  }

  function createSvgEl(tag, attrs) {
    var el = document.createElementNS(SVG_NS, tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (key) {
        el.setAttribute(key, String(attrs[key]));
      });
    }
    return el;
  }

  function createTintFilter(id, r, g, b) {
    var filter = createSvgEl('filter', {
      id: id,
      'color-interpolation-filters': 'sRGB',
      x: '-20%',
      y: '-20%',
      width: '140%',
      height: '140%',
    });
    var matrix = createSvgEl('feColorMatrix', {
      type: 'matrix',
      values: '0 0 0 0 ' + r + ' ' + '0 0 0 0 ' + g + ' ' + '0 0 0 0 ' + b + ' ' + '0 0 0 1 0',
    });
    filter.appendChild(matrix);
    return filter;
  }

  function safeBBox(el) {
    try {
      var box = el.getBBox();
      if (box && isFinite(box.x) && isFinite(box.y) && box.width > 0 && box.height > 0) {
        return box;
      }
    } catch {
      // Element may be unrendered or hidden
    }
    return null;
  }

  function rewriteRefs(el, idMap) {
    URL_REF_ATTRS.forEach(function (attr) {
      var val = el.getAttribute(attr);
      if (val && val.indexOf('url(#') !== -1) {
        var next = val.replace(/url\(#([^)]+)\)/g, function (match, oldId) {
          return idMap[oldId] ? 'url(#' + idMap[oldId] + ')' : match;
        });
        if (next !== val) {
          el.setAttribute(attr, next);
        }
      }
    });

    var href = el.getAttribute('href');
    if (href && href.charAt(0) === '#') {
      var oldTarget = href.slice(1);
      if (idMap[oldTarget]) {
        el.setAttribute('href', '#' + idMap[oldTarget]);
      }
    }

    var xlinkHref = el.getAttributeNS(XLINK_NS, 'href');
    if (xlinkHref && xlinkHref.charAt(0) === '#') {
      var oldXlink = xlinkHref.slice(1);
      if (idMap[oldXlink]) {
        el.setAttributeNS(XLINK_NS, 'xlink:href', '#' + idMap[oldXlink]);
      }
    }
  }

  function hydrateSvg(container, rawSvgText) {
    var parser = new DOMParser();
    var doc = parser.parseFromString(rawSvgText, 'image/svg+xml');
    if (doc.querySelector('parsererror')) {
      throw new Error('SVG parse error');
    }

    var sourceSvg = doc.querySelector('svg');
    if (!sourceSvg) {
      throw new Error('Missing <svg> root');
    }

    // Strip editor metadata and any scripts
    Array.prototype.slice
      .call(sourceSvg.querySelectorAll('metadata, script, namedview, sodipodi\\:namedview'))
      .forEach(function (node) {
        node.remove();
      });

    // Also remove any namespaced namedview nodes cleanly
    Array.prototype.slice.call(sourceSvg.childNodes).forEach(function (child) {
      if (
        child.nodeType === 1 &&
        (child.localName === 'namedview' ||
          child.localName === 'metadata' ||
          child.localName === 'script')
      ) {
        child.remove();
      }
    });

    // Strip inline event handler attributes if any
    Array.prototype.slice.call(sourceSvg.querySelectorAll('*')).forEach(function (el) {
      Array.prototype.slice.call(el.attributes).forEach(function (attr) {
        if (/^on/i.test(attr.name)) {
          el.removeAttribute(attr.name);
        }
      });
    });

    instanceCounter += 1;
    var uid = 'mr-logo-' + instanceCounter;
    var idMap = Object.create(null);

    Array.prototype.slice.call(sourceSvg.querySelectorAll('[id]')).forEach(function (el) {
      var oldId = el.getAttribute('id');
      if (oldId) {
        var newId = uid + '-' + oldId;
        idMap[oldId] = newId;
        el.setAttribute('id', newId);
      }
    });

    // Rewrite references on all descendants
    Array.prototype.slice.call(sourceSvg.querySelectorAll('*')).forEach(function (el) {
      rewriteRefs(el, idMap);
    });

    var viewBox = sourceSvg.getAttribute('viewBox') || '0 0 580 124';
    var vbParts = viewBox.trim().split(/[\s,]+/);
    var vbWidth = parseFloat(vbParts[2]) || 580;
    var svg = createSvgEl('svg', {
      viewBox: viewBox,
      class: 'mr-logo__svg',
      role: 'img',
      'aria-label': 'MovieRecord',
      focusable: 'false',
      preserveAspectRatio: 'xMinYMid meet',
    });

    var defs = createSvgEl('defs');
    var existingDefs = sourceSvg.querySelector('defs');
    if (existingDefs) {
      Array.prototype.slice.call(existingDefs.childNodes).forEach(function (node) {
        defs.appendChild(document.importNode(node, true));
      });
    }

    // Inject 3 chromatic feColorMatrix tint filters
    var cyanFilterId = uid + '-tint-cyan';
    var magentaFilterId = uid + '-tint-magenta';
    var emeraldFilterId = uid + '-tint-emerald';
    defs.appendChild(createTintFilter(cyanFilterId, 0, 0.95, 1));
    defs.appendChild(createTintFilter(magentaFilterId, 1, 0, 0.33));
    defs.appendChild(createTintFilter(emeraldFilterId, 0, 1, 0.53));
    svg.appendChild(defs);

    // Layer 1 (behind core): pixel-block rectangles
    var pixelLayer = createSvgEl('g', {
      class: 'mr-logo__pixel-layer',
      'aria-hidden': 'true',
    });
    svg.appendChild(pixelLayer);

    // Layer 2: core live artwork group
    var coreId = uid + '-core';
    var coreGroup = createSvgEl('g', {
      id: coreId,
      class: 'mr-logo__core',
    });
    Array.prototype.slice.call(sourceSvg.childNodes).forEach(function (node) {
      if (node.nodeType !== 1) return;
      var local = node.localName;
      if (local === 'defs' || local === 'title' || local === 'desc') return;
      coreGroup.appendChild(document.importNode(node, true));
    });
    svg.appendChild(coreGroup);

    // Layer 3 (in front of core): text overlay slots
    var textLayer = createSvgEl('g', {
      class: 'mr-logo__text-layer',
      'aria-hidden': 'true',
    });
    svg.appendChild(textLayer);

    // Layer 4 (in front): dual chromatic / slice / echo ghost <use> clones
    var ghostLayer = createSvgEl('g', {
      class: 'mr-logo__ghosts',
      'aria-hidden': 'true',
    });
    var ghostA = createSvgEl('use', {
      class: 'mr-logo__ghost mr-logo__ghost--a',
      href: '#' + coreId,
      filter: 'url(#' + magentaFilterId + ')',
    });
    ghostA.setAttributeNS(XLINK_NS, 'xlink:href', '#' + coreId);
    var ghostB = createSvgEl('use', {
      class: 'mr-logo__ghost mr-logo__ghost--b',
      href: '#' + coreId,
      filter: 'url(#' + cyanFilterId + ')',
    });
    ghostB.setAttributeNS(XLINK_NS, 'xlink:href', '#' + coreId);
    var ghostC = createSvgEl('use', {
      class: 'mr-logo__ghost mr-logo__ghost--c',
      href: '#' + coreId,
      filter: 'url(#' + emeraldFilterId + ')',
    });
    ghostC.setAttributeNS(XLINK_NS, 'xlink:href', '#' + coreId);
    ghostLayer.appendChild(ghostA);
    ghostLayer.appendChild(ghostB);
    ghostLayer.appendChild(ghostC);
    svg.appendChild(ghostLayer);

    // Attach SVG to DOM so getBBox() measures real coordinates
    container.appendChild(svg);

    function applyTransformOrigin(item) {
      var cx = item.box.x + item.box.width * 0.5;
      var cy = item.box.y + item.box.height * 0.5;
      item.el.style.transformBox = 'view-box';
      item.el.style.transformOrigin = cx.toFixed(2) + 'px ' + cy.toFixed(2) + 'px';
    }

    var ribbonTarget = null;
    var sparkleTarget = null;
    var wordmarkItems = [];

    Array.prototype.slice.call(coreGroup.children).forEach(function (child) {
      var tag = child.localName;
      var explicitRole = child.getAttribute('data-role');
      var box = safeBBox(child);
      if (!box) return;

      if (explicitRole === 'ribbon' || (!explicitRole && tag === 'g' && box.x < vbWidth * 0.25)) {
        child.classList.add('mr-logo__target');
        child.setAttribute('data-role', 'ribbon');
        ribbonTarget = { el: child, box: box, role: 'ribbon' };
      } else if (
        explicitRole === 'wordmark' ||
        (!explicitRole && tag === 'g' && box.x >= vbWidth * 0.25)
      ) {
        Array.prototype.slice.call(child.children).forEach(function (glyph) {
          if (glyph.localName !== 'path' && glyph.localName !== 'use') return;
          var gBox = safeBBox(glyph);
          if (!gBox) return;
          glyph.classList.add('mr-logo__target');
          glyph.setAttribute('data-role', 'glyph');
          wordmarkItems.push({
            el: glyph,
            box: gBox,
            role: 'glyph',
            glyphChar: glyph.getAttribute('data-glyph') || null,
          });
        });
      } else if (explicitRole === 'sparkle' || (!explicitRole && tag === 'path')) {
        child.classList.add('mr-logo__target');
        child.setAttribute('data-role', 'sparkle');
        sparkleTarget = { el: child, box: box, role: 'sparkle' };
      }
    });

    wordmarkItems.sort(function (a, b) {
      return a.box.x - b.box.x;
    });

    // Anchor every target transform strictly at its live view-box center
    if (ribbonTarget) applyTransformOrigin(ribbonTarget);
    wordmarkItems.forEach(applyTransformOrigin);
    if (sparkleTarget) applyTransformOrigin(sparkleTarget);

    var flipTargets = wordmarkItems.map(function (item) {
      return item.el;
    });
    if (sparkleTarget) {
      flipTargets.push(sparkleTarget.el);
    }

    var allTargets = flipTargets.slice();
    if (ribbonTarget) {
      allTargets.unshift(ribbonTarget.el);
    }

    // Build Layer-1 pixel-block rects from live getBBox()
    var pixelEntries = [];
    var pixelPool = wordmarkItems.slice();
    if (ribbonTarget) pixelPool.unshift(ribbonTarget);
    if (sparkleTarget) pixelPool.push(sparkleTarget);

    pixelPool.forEach(function (item) {
      var pad = item.role === 'ribbon' ? 6 : 4;
      var rect = createSvgEl('rect', {
        class: 'mr-logo__pixel-rect',
        x: (item.box.x - pad).toFixed(1),
        y: (item.box.y - pad).toFixed(1),
        width: (item.box.width + pad * 2).toFixed(1),
        height: (item.box.height + pad * 2).toFixed(1),
        rx: 2,
      });
      pixelLayer.appendChild(rect);
      pixelEntries.push({ el: item.el, rect: rect });
    });

    // Build Layer-3 <text> overlay slots (1:1 from data-glyph when available; legacy wide fallback otherwise)
    var textSlots = [];
    var hasExplicitGlyphs =
      wordmarkItems.length > 0 &&
      wordmarkItems.every(function (item) {
        return Boolean(item.glyphChar);
      });

    wordmarkItems.forEach(function (item) {
      var b = item.box;
      if (hasExplicitGlyphs) {
        var cxSingle = b.x + b.width * 0.5;
        var fontSizeSingle = Math.max(24, Math.min(b.height * 0.94, b.width * 1.25));
        var textElSingle = createSvgEl('text', {
          class: 'mr-logo__slot',
          x: cxSingle.toFixed(1),
          y: (b.y + b.height * 0.54).toFixed(1),
          'font-size': fontSizeSingle.toFixed(1),
          'text-anchor': 'middle',
          'dominant-baseline': 'central',
        });
        textLayer.appendChild(textElSingle);
        textSlots.push({
          textEl: textElSingle,
          owner: item.el,
          fallbackChar: item.glyphChar,
        });
        return;
      }

      var isWide = b.width > b.height * 1.15;
      var positions = isWide ? [b.x + b.width * 0.27, b.x + b.width * 0.73] : [b.x + b.width * 0.5];
      var fontSize = isWide
        ? Math.max(24, b.height * 0.88)
        : Math.max(24, Math.min(b.height * 0.94, b.width * 1.25));

      positions.forEach(function (cx) {
        var textEl = createSvgEl('text', {
          class: 'mr-logo__slot',
          x: cx.toFixed(1),
          y: (b.y + b.height * 0.54).toFixed(1),
          'font-size': fontSize.toFixed(1),
          'text-anchor': 'middle',
          'dominant-baseline': 'central',
        });
        textLayer.appendChild(textEl);
        textSlots.push({
          textEl: textEl,
          owner: item.el,
          fallbackChar: '#',
        });
      });
    });

    if (!hasExplicitGlyphs && textSlots.length === BRAND_SLOT_CHARS.length) {
      textSlots.forEach(function (slot, idx) {
        slot.fallbackChar = BRAND_SLOT_CHARS[idx];
      });
    }

    container.classList.add('is-hydrated');

    return {
      svg: svg,
      coreGroup: coreGroup,
      allTargets: allTargets,
      flipTargets: flipTargets,
      pixelEntries: pixelEntries,
      textSlots: textSlots,
    };
  }

  function pickRandom(pool, count) {
    var targetCount = Math.min(pool.length, count);
    var picked = [];
    var guard = 0;
    while (picked.length < targetCount && guard < 200) {
      guard += 1;
      var candidate = pool[Math.floor(Math.random() * pool.length)];
      if (picked.indexOf(candidate) === -1) {
        picked.push(candidate);
      }
    }
    return picked;
  }

  function createEngine(container, options) {
    var opts = options || {};
    var autoPlay = opts.autoPlay !== false;
    var onStatusChange = typeof opts.onStatusChange === 'function' ? opts.onStatusChange : null;
    var onReady = typeof opts.onReady === 'function' ? opts.onReady : null;
    var motionPreference =
      typeof window !== 'undefined' && window.matchMedia
        ? window.matchMedia('(prefers-reduced-motion: reduce)')
        : null;

    var destroyed = false;
    var hydrated = null;
    var activeTimers = [];
    var nextCycleTimer = null;
    var isRunning = false;
    var activeRunId = 0;
    var effectQueue = [];
    var pendingEffectId = null;

    function notifyStatus(effect) {
      if (onStatusChange) {
        onStatusChange(effect || null);
      }
    }

    function scheduleActive(callback, delay) {
      var timerId = window.setTimeout(function () {
        var idx = activeTimers.indexOf(timerId);
        if (idx !== -1) activeTimers.splice(idx, 1);
        if (!destroyed) callback();
      }, delay);
      activeTimers.push(timerId);
      return timerId;
    }

    function clearActiveTimers() {
      activeTimers.forEach(function (id) {
        window.clearTimeout(id);
      });
      activeTimers = [];
    }

    function clearNextCycle() {
      if (nextCycleTimer !== null) {
        window.clearTimeout(nextCycleTimer);
        nextCycleTimer = null;
      }
    }

    function resetVisuals() {
      if (!hydrated) return;
      ROOT_GLITCH_CLASSES.forEach(function (cls) {
        container.classList.remove(cls);
      });
      hydrated.allTargets.forEach(function (el) {
        TARGET_GLITCH_CLASSES.forEach(function (cls) {
          el.classList.remove(cls);
        });
      });
      hydrated.pixelEntries.forEach(function (entry) {
        entry.rect.classList.remove('is-active');
        entry.el.classList.remove('is-pixel-block');
      });
      hydrated.textSlots.forEach(function (slot) {
        slot.textEl.textContent = '';
        slot.textEl.classList.remove('is-active', 'is-scrambling', 'is-binary', 'is-zalgo');
        slot.owner.classList.remove('is-slot-hidden');
      });
      void container.offsetWidth;
    }

    function stopActive() {
      activeRunId += 1;
      clearActiveTimers();
      resetVisuals();
      isRunning = false;
      notifyStatus(null);
    }

    function scheduleNext(delayMs) {
      clearNextCycle();
      if (!autoPlay || destroyed) return;
      var delay = typeof delayMs === 'number' ? delayMs : 5500 + Math.random() * 4500;
      nextCycleTimer = window.setTimeout(function () {
        nextCycleTimer = null;
        if (
          destroyed ||
          !autoPlay ||
          isRunning ||
          document.visibilityState !== 'visible' ||
          (motionPreference && motionPreference.matches)
        ) {
          scheduleNext();
          return;
        }
        runEffect(dequeueNext());
      }, delay);
    }

    function refillQueue() {
      var list = EFFECTS.slice();
      for (var i = list.length - 1; i > 0; i -= 1) {
        var j = Math.floor(Math.random() * (i + 1));
        var tmp = list[i];
        list[i] = list[j];
        list[j] = tmp;
      }
      return list;
    }

    function dequeueNext() {
      if (effectQueue.length === 0) {
        effectQueue = refillQueue();
      }
      return effectQueue.shift();
    }

    function findEffect(id) {
      for (var i = 0; i < EFFECTS.length; i += 1) {
        if (EFFECTS[i].id === id) return EFFECTS[i];
      }
      return null;
    }

    function syncOwnerHidden() {
      if (!hydrated) return;
      var hiddenMap = new Map();
      hydrated.textSlots.forEach(function (slot) {
        if (slot.textEl.classList.contains('is-active')) {
          hiddenMap.set(slot.owner, true);
        }
      });
      hydrated.textSlots.forEach(function (slot) {
        slot.owner.classList.toggle('is-slot-hidden', hiddenMap.get(slot.owner) === true);
      });
    }

    function runMirrorSequence(sequence, onComplete) {
      var targets = hydrated.flipTargets;
      if (targets.length === 0 || sequence.length === 0) {
        onComplete();
        return;
      }
      var counts = targets.map(function () {
        return 0;
      });
      function stepAt(stepIndex) {
        var charIndex = sequence[stepIndex];
        var el = targets[charIndex];
        var isLast = stepIndex + 1 >= sequence.length;
        counts[charIndex] += 1;
        el.classList.add('is-mirrored');
        scheduleActive(function () {
          counts[charIndex] -= 1;
          if (counts[charIndex] <= 0) {
            el.classList.remove('is-mirrored');
          }
          if (isLast) {
            targets.forEach(function (t) {
              t.classList.remove('is-mirrored');
            });
            clearActiveTimers();
            onComplete();
          }
        }, MIRROR_WAVE_HOLD_MS);

        if (!isLast) {
          scheduleActive(function () {
            stepAt(stepIndex + 1);
          }, MIRROR_WAVE_STEP_MS);
        }
      }
      stepAt(0);
    }

    var RUNNERS = {
      'character-swap': function (done) {
        var slots = hydrated.textSlots;
        if (slots.length === 0) return done();
        var picked = pickRandom(slots, Math.random() < 0.35 ? 2 : 1);
        picked.forEach(function (slot) {
          slot.textEl.textContent = GLITCH_CHARS[Math.floor(Math.random() * GLITCH_CHARS.length)];
          slot.textEl.classList.add('is-active');
        });
        syncOwnerHidden();
        container.classList.add('is-glitching');
        scheduleActive(function () {
          picked.forEach(function (slot) {
            slot.textEl.textContent = '';
            slot.textEl.classList.remove('is-active');
          });
          syncOwnerHidden();
          container.classList.remove('is-glitching');
          done();
        }, CHARACTER_SWAP_DURATION_MS);
      },

      'sequential-flip': function (done) {
        var targets = hydrated.flipTargets;
        if (targets.length === 0) return done();
        function step(idx) {
          targets[idx].classList.add('is-flipped');
          if (idx + 1 < targets.length) {
            scheduleActive(function () {
              step(idx + 1);
            }, FLIP_STEP_DELAY_MS);
            return;
          }
          scheduleActive(function () {
            targets.forEach(function (el) {
              el.classList.remove('is-flipped');
            });
            container.classList.add('is-glitching');
            scheduleActive(function () {
              container.classList.remove('is-glitching');
              done();
            }, RESET_GLITCH_MS);
          }, FLIP_HOLD_MS);
        }
        step(0);
      },

      'single-flip': function (done) {
        var targets = hydrated.flipTargets;
        if (targets.length === 0) return done();
        var target = targets[Math.floor(Math.random() * targets.length)];
        target.classList.add('is-flipped');
        scheduleActive(function () {
          target.classList.remove('is-flipped');
          container.classList.add('is-glitching');
          scheduleActive(function () {
            container.classList.remove('is-glitching');
            done();
          }, RESET_GLITCH_MS);
        }, SINGLE_FLIP_HOLD_MS);
      },

      'text-scramble': function (done) {
        var slots = hydrated.textSlots;
        if (slots.length === 0) return done();
        var queue = slots.map(function (slot) {
          var startFrame = Math.floor(Math.random() * 4);
          var endFrame = Math.min(
            SCRAMBLE_TOTAL_FRAMES - 1,
            startFrame + 6 + Math.floor(Math.random() * 6),
          );
          return { slot: slot, startFrame: startFrame, endFrame: endFrame };
        });
        function runFrame(frame) {
          queue.forEach(function (entry) {
            if (frame >= entry.endFrame) {
              entry.slot.textEl.textContent = '';
              entry.slot.textEl.classList.remove('is-active', 'is-scrambling');
            } else if (frame >= entry.startFrame) {
              entry.slot.textEl.textContent =
                SCRAMBLE_GLYPHS[Math.floor(Math.random() * SCRAMBLE_GLYPHS.length)];
              entry.slot.textEl.classList.add('is-active', 'is-scrambling');
            }
          });
          syncOwnerHidden();
          if (frame >= SCRAMBLE_TOTAL_FRAMES) {
            return done();
          }
          scheduleActive(function () {
            runFrame(frame + 1);
          }, SCRAMBLE_FRAME_MS);
        }
        runFrame(0);
      },

      'rgb-split': function (done) {
        container.classList.add('is-glitch-rgb');
        scheduleActive(function () {
          container.classList.remove('is-glitch-rgb');
          done();
        }, RGB_SPLIT_DURATION_MS);
      },

      'vhs-skew': function (done) {
        container.classList.add('is-glitch-vhs');
        scheduleActive(function () {
          container.classList.remove('is-glitch-vhs');
          done();
        }, VHS_SKEW_DURATION_MS);
      },

      'crt-flicker': function (done) {
        var targets = hydrated.flipTargets;
        function clearDim() {
          targets.forEach(function (el) {
            el.classList.remove('is-dimmed');
          });
        }
        container.classList.add('is-glitch-flicker');
        pickRandom(targets, 3).forEach(function (el) {
          el.classList.add('is-dimmed');
        });
        scheduleActive(function () {
          clearDim();
          pickRandom(targets, 2).forEach(function (el) {
            el.classList.add('is-dimmed');
          });
          scheduleActive(function () {
            clearDim();
            container.classList.remove('is-glitch-flicker');
            done();
          }, CRT_FLICKER_DURATION_MS - CRT_FLICKER_SWAP_MS);
        }, CRT_FLICKER_SWAP_MS);
      },

      'slice-tear': function (done) {
        var targets = hydrated.flipTargets;
        function clearShifts() {
          targets.forEach(function (el) {
            el.classList.remove('is-shifted-up', 'is-shifted-down');
          });
        }
        function applyBurst(idx) {
          clearShifts();
          if (idx >= SLICE_BURST_COUNT) {
            container.classList.remove('is-glitch-slice');
            return done();
          }
          pickRandom(targets, 3).forEach(function (el) {
            el.classList.add(Math.random() < 0.5 ? 'is-shifted-up' : 'is-shifted-down');
          });
          scheduleActive(function () {
            applyBurst(idx + 1);
          }, SLICE_BURST_MS);
        }
        container.classList.add('is-glitch-slice');
        applyBurst(0);
      },

      'mirror-wave': function (done) {
        var seq = [];
        for (var i = 0; i < hydrated.flipTargets.length; i += 1) seq.push(i);
        runMirrorSequence(seq, done);
      },

      'double-mirror-wave': function (done) {
        var len = hydrated.flipTargets.length;
        if (len === 1) return runMirrorSequence([0, 0], done);
        var seq = [];
        for (var i = 0; i < len; i += 1) seq.push(i);
        for (var j = len - 2; j >= 0; j -= 1) seq.push(j);
        runMirrorSequence(seq, done);
      },

      'crt-scanlines': function (done) {
        container.classList.add('is-glitch-crt-scan');
        scheduleActive(function () {
          container.classList.remove('is-glitch-crt-scan');
          done();
        }, CRT_SCANLINES_DURATION_MS);
      },

      'crt-turnoff': function (done) {
        container.classList.add('is-glitch-crt-turnoff');
        scheduleActive(function () {
          container.classList.remove('is-glitch-crt-turnoff');
          done();
        }, CRT_TURNOFF_DURATION_MS);
      },

      'crt-degauss': function (done) {
        var targets = hydrated.flipTargets;
        function clearWobble() {
          targets.forEach(function (el) {
            el.classList.remove('is-degauss-up', 'is-degauss-down');
          });
        }
        function applyWobble(invert) {
          clearWobble();
          targets.forEach(function (el, idx) {
            var useUp = (idx % 2 === 0) !== invert;
            el.classList.add(useUp ? 'is-degauss-up' : 'is-degauss-down');
          });
        }
        container.classList.add('is-glitch-crt-degauss');
        applyWobble(false);
        scheduleActive(function () {
          applyWobble(true);
          scheduleActive(function () {
            clearWobble();
            scheduleActive(
              function () {
                container.classList.remove('is-glitch-crt-degauss');
                done();
              },
              CRT_DEGAUSS_DURATION_MS - CRT_DEGAUSS_FLIP_MS * 2,
            );
          }, CRT_DEGAUSS_FLIP_MS);
        }, CRT_DEGAUSS_FLIP_MS);
      },

      'binary-pulse': function (done) {
        var slots = hydrated.textSlots;
        if (slots.length === 0) return done();
        function recoverAt(idx) {
          slots[idx].textEl.textContent = '';
          slots[idx].textEl.classList.remove('is-active', 'is-binary');
          syncOwnerHidden();
          if (idx + 1 < slots.length) {
            scheduleActive(function () {
              recoverAt(idx + 1);
            }, BINARY_RECOVER_STEP_MS);
            return;
          }
          done();
        }
        function runScramble(frame) {
          slots.forEach(function (slot) {
            slot.textEl.textContent = Math.random() < 0.5 ? '0' : '1';
            slot.textEl.classList.add('is-active', 'is-binary');
          });
          syncOwnerHidden();
          if (frame + 1 < BINARY_SCRAMBLE_FRAMES) {
            scheduleActive(function () {
              runScramble(frame + 1);
            }, BINARY_FRAME_MS);
            return;
          }
          scheduleActive(function () {
            recoverAt(0);
          }, BINARY_FRAME_MS);
        }
        runScramble(0);
      },

      'zalgo-corrupt': function (done) {
        var slots = hydrated.textSlots;
        if (slots.length === 0) return done();
        var active = [];
        function restore() {
          active.forEach(function (slot) {
            slot.textEl.textContent = '';
            slot.textEl.classList.remove('is-active', 'is-zalgo');
          });
          active = [];
          syncOwnerHidden();
        }
        function applyBurst(idx) {
          restore();
          if (idx >= ZALGO_BURST_COUNT) {
            container.classList.remove('is-glitching');
            return done();
          }
          active = pickRandom(slots, 3);
          active.forEach(function (slot) {
            var count = 2 + Math.floor(Math.random() * 2);
            var text = slot.fallbackChar;
            for (var m = 0; m < count; m += 1) {
              text += ZALGO_MARKS[Math.floor(Math.random() * ZALGO_MARKS.length)];
            }
            slot.textEl.textContent = text;
            slot.textEl.classList.add('is-active', 'is-zalgo');
          });
          syncOwnerHidden();
          scheduleActive(function () {
            applyBurst(idx + 1);
          }, ZALGO_BURST_MS);
        }
        container.classList.add('is-glitching');
        applyBurst(0);
      },

      'hologram-drift': function (done) {
        container.classList.add('is-glitch-hologram');
        scheduleActive(function () {
          container.classList.remove('is-glitch-hologram');
          done();
        }, HOLOGRAM_DURATION_MS);
      },

      'neon-buzz': function (done) {
        var picked = pickRandom(hydrated.allTargets, 2);
        function clearTargets() {
          picked.forEach(function (el) {
            el.classList.remove('is-neon-dead', 'is-neon-hot');
          });
        }
        function stepBuzz(stepIndex) {
          clearTargets();
          if (stepIndex >= NEON_BUZZ_STEPS) {
            container.classList.remove('is-glitch-neon');
            return done();
          }
          var mode = stepIndex % 3;
          if (mode === 0) {
            picked.forEach(function (el) {
              el.classList.add('is-neon-dead');
            });
          } else if (mode === 1) {
            picked.forEach(function (el) {
              el.classList.add('is-neon-hot');
            });
          }
          scheduleActive(function () {
            stepBuzz(stepIndex + 1);
          }, NEON_BUZZ_STEP_MS);
        }
        container.classList.add('is-glitch-neon');
        stepBuzz(0);
      },

      'inverted-strobe': function (done) {
        container.classList.add('is-glitch-invert');
        scheduleActive(function () {
          container.classList.remove('is-glitch-invert');
          done();
        }, INVERT_STROBE_DURATION_MS);
      },

      'ghost-echo': function (done) {
        container.classList.add('is-glitch-echo');
        scheduleActive(function () {
          container.classList.remove('is-glitch-echo');
          done();
        }, GHOST_ECHO_DURATION_MS);
      },

      'pixel-block': function (done) {
        var pool = hydrated.pixelEntries;
        function clearBlocks() {
          pool.forEach(function (entry) {
            entry.rect.classList.remove('is-active');
            entry.el.classList.remove('is-pixel-block');
          });
        }
        function stepBlock(stepIndex) {
          clearBlocks();
          if (stepIndex >= PIXEL_BLOCK_STEPS) {
            container.classList.remove('is-glitch-pixel');
            return done();
          }
          pickRandom(pool, 2).forEach(function (entry) {
            entry.rect.classList.add('is-active');
            entry.el.classList.add('is-pixel-block');
          });
          scheduleActive(function () {
            stepBlock(stepIndex + 1);
          }, PIXEL_BLOCK_STEP_MS);
        }
        container.classList.add('is-glitch-pixel');
        stepBlock(0);
      },
    };

    function runEffect(effect) {
      if (!hydrated || !effect || destroyed) return;
      var runner = RUNNERS[effect.id];
      if (!runner) return;

      clearNextCycle();
      stopActive();

      var runId = activeRunId;
      isRunning = true;
      notifyStatus(effect);

      runner(function () {
        if (destroyed || runId !== activeRunId) return;
        clearActiveTimers();
        resetVisuals();
        isRunning = false;
        notifyStatus(null);
        scheduleNext();
      });
    }

    function trigger(effectId) {
      if (!hydrated) {
        pendingEffectId = effectId || '__random__';
        return;
      }
      if (!effectId || effectId === 'random') {
        runEffect(dequeueNext());
        return;
      }
      var found = findEffect(effectId);
      if (found) runEffect(found);
    }

    function setAutoPlay(enabled) {
      autoPlay = Boolean(enabled);
      if (!autoPlay) {
        clearNextCycle();
      } else if (!isRunning && hydrated) {
        scheduleNext(1800 + Math.random() * 2000);
      }
    }

    function handleVisibilityChange() {
      if (document.visibilityState !== 'visible' && isRunning) {
        stopActive();
        scheduleNext();
      }
    }

    function handleMotionChange() {
      if (motionPreference && motionPreference.matches && isRunning) {
        stopActive();
      }
    }

    document.addEventListener('visibilitychange', handleVisibilityChange);
    if (motionPreference) {
      if (typeof motionPreference.addEventListener === 'function') {
        motionPreference.addEventListener('change', handleMotionChange);
      } else if (typeof motionPreference.addListener === 'function') {
        motionPreference.addListener(handleMotionChange);
      }
    }

    fetchSvgOnce(opts.svgUrls)
      .then(function (svgText) {
        if (destroyed) return;
        hydrated = hydrateSvg(container, svgText);
        if (onReady) onReady();
        if (pendingEffectId) {
          var id = pendingEffectId === '__random__' ? null : pendingEffectId;
          pendingEffectId = null;
          trigger(id);
        } else if (autoPlay) {
          scheduleNext(1800 + Math.random() * 2500);
        }
      })
      .catch(function () {
        // Leave the <img> fallback intact if SVG cannot load
      });

    return {
      trigger: trigger,
      stop: function () {
        stopActive();
      },
      setAutoPlay: setAutoPlay,
      getEffects: function () {
        return EFFECTS.slice();
      },
      destroy: function () {
        destroyed = true;
        clearNextCycle();
        stopActive();
        document.removeEventListener('visibilitychange', handleVisibilityChange);
        if (motionPreference) {
          if (typeof motionPreference.removeEventListener === 'function') {
            motionPreference.removeEventListener('change', handleMotionChange);
          } else if (typeof motionPreference.removeListener === 'function') {
            motionPreference.removeListener(handleMotionChange);
          }
        }
      },
    };
  }

  window.MovieRecordLogoGlitch = {
    EFFECTS: EFFECTS,
    FAMILIES: FAMILIES,
    mount: createEngine,
  };
})();
