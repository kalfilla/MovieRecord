export type LogoGlitchFamily = 'Glyph' | 'Text-Swap' | 'Signal' | 'CRT';

export type LogoGlitchId =
  | 'character-swap'
  | 'sequential-flip'
  | 'single-flip'
  | 'text-scramble'
  | 'rgb-split'
  | 'vhs-skew'
  | 'crt-flicker'
  | 'slice-tear'
  | 'mirror-wave'
  | 'double-mirror-wave'
  | 'crt-scanlines'
  | 'crt-turnoff'
  | 'crt-degauss'
  | 'binary-pulse'
  | 'zalgo-corrupt'
  | 'hologram-drift'
  | 'neon-buzz'
  | 'inverted-strobe'
  | 'ghost-echo'
  | 'pixel-block';

export interface LogoGlitchEffect {
  readonly id: LogoGlitchId;
  readonly label: string;
  readonly family: LogoGlitchFamily;
  readonly durationMs: number;
}

export const LOGO_GLITCH_FAMILIES: readonly LogoGlitchFamily[] = [
  'Glyph',
  'Text-Swap',
  'Signal',
  'CRT',
];

export const LOGO_GLITCH_EFFECTS: readonly LogoGlitchEffect[] = [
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

export const ROOT_GLITCH_CLASSES: readonly string[] = [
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

export const TARGET_GLITCH_CLASSES: readonly string[] = [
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

export const GLITCH_TIMINGS = {
  flipStepDelayMs: 140,
  flipHoldMs: 450,
  singleFlipHoldMs: 500,
  resetGlitchMs: 360,
  characterSwapDurationMs: 360,
  scrambleFrameMs: 55,
  scrambleTotalFrames: 16,
  rgbSplitDurationMs: 760,
  vhsSkewDurationMs: 840,
  crtFlickerDurationMs: 760,
  crtFlickerSwapMs: 340,
  sliceBurstMs: 240,
  sliceBurstCount: 3,
  mirrorWaveStepMs: 95,
  mirrorWaveHoldMs: 190,
  crtScanlinesDurationMs: 2750,
  crtTurnoffDurationMs: 1500,
  crtDegaussDurationMs: 1050,
  crtDegaussFlipMs: 280,
  binaryFrameMs: 65,
  binaryScrambleFrames: 8,
  binaryRecoverStepMs: 65,
  zalgoBurstMs: 240,
  zalgoBurstCount: 3,
  hologramDurationMs: 1600,
  neonBuzzStepMs: 175,
  neonBuzzSteps: 8,
  invertStrobeDurationMs: 680,
  ghostEchoDurationMs: 1150,
  pixelBlockStepMs: 230,
  pixelBlockSteps: 4,
} as const;

export const GLITCH_CHARS: readonly string[] = ['#', '/', '\\', '0', '1', '?', 'X'];
export const SCRAMBLE_GLYPHS = '!<>-_\\/[]{}—=+*^?#01';
export const ZALGO_MARKS: readonly string[] = [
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
const BRAND_SLOT_CHARS: readonly string[] = ['o', 'v', 'i', 'e', 'R', 'e', 'c', 'o', 'r', 'd'];

const SVG_NS = 'http://www.w3.org/2000/svg';
const XLINK_NS = 'http://www.w3.org/1999/xlink';
const LOGO_URL = '/brand/movierecord.svg';
const URL_REF_ATTRS: readonly string[] = [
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

export interface PixelEntry {
  readonly el: SVGElement;
  readonly rect: SVGRectElement;
}

export interface TextSlot {
  readonly textEl: SVGTextElement;
  readonly owner: SVGElement;
  fallbackChar: string;
}

export interface HydratedLogo {
  readonly svg: SVGSVGElement;
  readonly allTargets: SVGElement[];
  readonly flipTargets: SVGElement[];
  readonly pixelEntries: PixelEntry[];
  readonly textSlots: TextSlot[];
}

let svgTextCache: Promise<string> | null = null;
let instanceCounter = 0;

export function fetchBrandLogoSvg(): Promise<string> {
  if (svgTextCache) {
    return svgTextCache;
  }

  svgTextCache = fetch(LOGO_URL, { cache: 'default' })
    .then((res) => {
      if (!res.ok) {
        throw new Error(`Failed to fetch brand logo: HTTP ${res.status}`);
      }
      return res.text();
    })
    .catch((err: unknown) => {
      svgTextCache = null;
      throw err;
    });

  return svgTextCache;
}

function createSvgEl<K extends keyof SVGElementTagNameMap>(
  tag: K,
  attrs?: Record<string, string | number>,
): SVGElementTagNameMap[K] {
  const el = document.createElementNS(SVG_NS, tag);
  if (attrs) {
    for (const [key, value] of Object.entries(attrs)) {
      el.setAttribute(key, String(value));
    }
  }
  return el;
}

function createTintFilter(id: string, r: number, g: number, b: number): SVGFilterElement {
  const filter = createSvgEl('filter', {
    id,
    'color-interpolation-filters': 'sRGB',
    x: '-20%',
    y: '-20%',
    width: '140%',
    height: '140%',
  });
  filter.appendChild(
    createSvgEl('feColorMatrix', {
      type: 'matrix',
      values: `0 0 0 0 ${r} 0 0 0 0 ${g} 0 0 0 0 ${b} 0 0 0 1 0`,
    }),
  );
  return filter;
}

function safeBBox(el: Element): DOMRect | null {
  try {
    const graphics = el as SVGGraphicsElement;
    if (typeof graphics.getBBox !== 'function') {
      return null;
    }
    const box = graphics.getBBox();
    if (Number.isFinite(box.x) && Number.isFinite(box.y) && box.width > 0 && box.height > 0) {
      return box;
    }
  } catch {
    // Hidden or non-renderable element
  }
  return null;
}

function rewriteElementRefs(el: Element, idMap: Map<string, string>): void {
  for (const attr of URL_REF_ATTRS) {
    const val = el.getAttribute(attr);
    if (val && val.includes('url(#')) {
      const next = val.replace(/url\(#([^)]+)\)/g, (match, oldId: string) => {
        const mapped = idMap.get(oldId);
        return mapped ? `url(#${mapped})` : match;
      });
      if (next !== val) {
        el.setAttribute(attr, next);
      }
    }
  }

  const href = el.getAttribute('href');
  if (href && href.startsWith('#')) {
    const mapped = idMap.get(href.slice(1));
    if (mapped) {
      el.setAttribute('href', `#${mapped}`);
    }
  }

  const xlinkHref = el.getAttributeNS(XLINK_NS, 'href');
  if (xlinkHref && xlinkHref.startsWith('#')) {
    const mapped = idMap.get(xlinkHref.slice(1));
    if (mapped) {
      el.setAttributeNS(XLINK_NS, 'xlink:href', `#${mapped}`);
    }
  }
}

export function hydrateBrandLogoSvg(container: HTMLElement, rawSvgText: string): HydratedLogo {
  const parser = new DOMParser();
  const doc = parser.parseFromString(rawSvgText, 'image/svg+xml');
  if (doc.querySelector('parsererror')) {
    throw new Error('Invalid brand logo SVG XML.');
  }

  const sourceSvg = doc.querySelector('svg');
  if (!sourceSvg) {
    throw new Error('Missing <svg> root in brand logo.');
  }

  for (const child of Array.from(sourceSvg.childNodes)) {
    if (
      child.nodeType === Node.ELEMENT_NODE &&
      ['namedview', 'metadata', 'script'].includes((child as Element).localName)
    ) {
      child.remove();
    }
  }
  for (const node of Array.from(sourceSvg.querySelectorAll('metadata, script'))) {
    node.remove();
  }
  for (const el of Array.from(sourceSvg.querySelectorAll('*'))) {
    for (const attr of Array.from(el.attributes)) {
      if (/^on/i.test(attr.name)) {
        el.removeAttribute(attr.name);
      }
    }
  }

  instanceCounter += 1;
  const uid = `mr-ng-logo-${instanceCounter}`;
  const idMap = new Map<string, string>();

  for (const el of Array.from(sourceSvg.querySelectorAll('[id]'))) {
    const oldId = el.getAttribute('id');
    if (oldId) {
      const newId = `${uid}-${oldId}`;
      idMap.set(oldId, newId);
      el.setAttribute('id', newId);
    }
  }

  for (const el of Array.from(sourceSvg.querySelectorAll('*'))) {
    rewriteElementRefs(el, idMap);
  }

  const viewBox = sourceSvg.getAttribute('viewBox') || '0 0 580 124';
  const vbParts = viewBox.trim().split(/[\s,]+/);
  const vbWidth = Number.parseFloat(vbParts[2] ?? '') || 580;
  const svg = createSvgEl('svg', {
    viewBox,
    class: 'mr-logo__svg',
    role: 'img',
    'aria-label': 'MovieRecord',
    focusable: 'false',
    preserveAspectRatio: 'xMinYMid meet',
  });

  const defs = createSvgEl('defs');
  const existingDefs = sourceSvg.querySelector('defs');
  if (existingDefs) {
    for (const node of Array.from(existingDefs.childNodes)) {
      defs.appendChild(document.importNode(node, true));
    }
  }

  const cyanFilterId = `${uid}-tint-cyan`;
  const magentaFilterId = `${uid}-tint-magenta`;
  const emeraldFilterId = `${uid}-tint-emerald`;
  defs.appendChild(createTintFilter(cyanFilterId, 0, 0.95, 1));
  defs.appendChild(createTintFilter(magentaFilterId, 1, 0, 0.33));
  defs.appendChild(createTintFilter(emeraldFilterId, 0, 1, 0.53));
  svg.appendChild(defs);

  // Layer 1 (behind core): pixel blocks
  const pixelLayer = createSvgEl('g', {
    class: 'mr-logo__pixel-layer',
    'aria-hidden': 'true',
  });
  svg.appendChild(pixelLayer);

  // Layer 2: live artwork core
  const coreId = `${uid}-core`;
  const coreGroup = createSvgEl('g', {
    id: coreId,
    class: 'mr-logo__core',
  });
  for (const node of Array.from(sourceSvg.childNodes)) {
    if (node.nodeType !== Node.ELEMENT_NODE) continue;
    const local = (node as Element).localName;
    if (local === 'defs' || local === 'title' || local === 'desc') continue;
    coreGroup.appendChild(document.importNode(node, true));
  }
  svg.appendChild(coreGroup);

  // Layer 3 (in front of core): text overlay slots
  const textLayer = createSvgEl('g', {
    class: 'mr-logo__text-layer',
    'aria-hidden': 'true',
  });
  svg.appendChild(textLayer);

  // Layer 4: dual/triple ghost clones
  const ghostLayer = createSvgEl('g', {
    class: 'mr-logo__ghosts',
    'aria-hidden': 'true',
  });
  const ghostDefs: ReadonlyArray<{ cls: string; filterId: string }> = [
    { cls: 'mr-logo__ghost mr-logo__ghost--a', filterId: magentaFilterId },
    { cls: 'mr-logo__ghost mr-logo__ghost--b', filterId: cyanFilterId },
    { cls: 'mr-logo__ghost mr-logo__ghost--c', filterId: emeraldFilterId },
  ];
  for (const gd of ghostDefs) {
    const useEl = createSvgEl('use', {
      class: gd.cls,
      href: `#${coreId}`,
      filter: `url(#${gd.filterId})`,
    });
    useEl.setAttributeNS(XLINK_NS, 'xlink:href', `#${coreId}`);
    ghostLayer.appendChild(useEl);
  }
  svg.appendChild(ghostLayer);

  container.appendChild(svg);

  interface DiscoveredItem {
    el: SVGElement;
    box: DOMRect;
    role: 'ribbon' | 'glyph' | 'sparkle';
    glyphChar?: string | null;
  }

  const applyTransformOrigin = (item: DiscoveredItem): void => {
    const cx = item.box.x + item.box.width * 0.5;
    const cy = item.box.y + item.box.height * 0.5;
    item.el.style.transformBox = 'view-box';
    item.el.style.transformOrigin = `${cx.toFixed(2)}px ${cy.toFixed(2)}px`;
  };

  let ribbonTarget: DiscoveredItem | null = null;
  let sparkleTarget: DiscoveredItem | null = null;
  const wordmarkItems: DiscoveredItem[] = [];

  for (const child of Array.from(coreGroup.children)) {
    const explicitRole = child.getAttribute('data-role');
    const box = safeBBox(child);
    if (!box) continue;

    if (
      explicitRole === 'ribbon' ||
      (!explicitRole && child.localName === 'g' && box.x < vbWidth * 0.25)
    ) {
      child.classList.add('mr-logo__target');
      child.setAttribute('data-role', 'ribbon');
      ribbonTarget = { el: child as SVGElement, box, role: 'ribbon' };
    } else if (
      explicitRole === 'wordmark' ||
      (!explicitRole && child.localName === 'g' && box.x >= vbWidth * 0.25)
    ) {
      for (const glyph of Array.from(child.children)) {
        if (glyph.localName !== 'path' && glyph.localName !== 'use') continue;
        const gBox = safeBBox(glyph);
        if (!gBox) continue;
        glyph.classList.add('mr-logo__target');
        glyph.setAttribute('data-role', 'glyph');
        wordmarkItems.push({
          el: glyph as SVGElement,
          box: gBox,
          role: 'glyph',
          glyphChar: glyph.getAttribute('data-glyph'),
        });
      }
    } else if (explicitRole === 'sparkle' || (!explicitRole && child.localName === 'path')) {
      child.classList.add('mr-logo__target');
      child.setAttribute('data-role', 'sparkle');
      sparkleTarget = { el: child as SVGElement, box, role: 'sparkle' };
    }
  }

  wordmarkItems.sort((a, b) => a.box.x - b.box.x);

  // Anchor every target transform strictly at its live view-box center
  if (ribbonTarget) applyTransformOrigin(ribbonTarget);
  for (const item of wordmarkItems) applyTransformOrigin(item);
  if (sparkleTarget) applyTransformOrigin(sparkleTarget);

  const flipTargets: SVGElement[] = wordmarkItems.map((item) => item.el);
  if (sparkleTarget) {
    flipTargets.push(sparkleTarget.el);
  }

  const allTargets: SVGElement[] = [...flipTargets];
  if (ribbonTarget) {
    allTargets.unshift(ribbonTarget.el);
  }

  const pixelPool: DiscoveredItem[] = [...wordmarkItems];
  if (ribbonTarget) pixelPool.unshift(ribbonTarget);
  if (sparkleTarget) pixelPool.push(sparkleTarget);

  const pixelEntries: PixelEntry[] = pixelPool.map((item) => {
    const pad = item.role === 'ribbon' ? 6 : 4;
    const rect = createSvgEl('rect', {
      class: 'mr-logo__pixel-rect',
      x: (item.box.x - pad).toFixed(1),
      y: (item.box.y - pad).toFixed(1),
      width: (item.box.width + pad * 2).toFixed(1),
      height: (item.box.height + pad * 2).toFixed(1),
      rx: 2,
    });
    pixelLayer.appendChild(rect);
    return { el: item.el, rect };
  });

  const textSlots: TextSlot[] = [];
  const hasExplicitGlyphs =
    wordmarkItems.length > 0 && wordmarkItems.every((item) => Boolean(item.glyphChar));

  for (const item of wordmarkItems) {
    const b = item.box;
    if (hasExplicitGlyphs && item.glyphChar) {
      const cxSingle = b.x + b.width * 0.5;
      const fontSizeSingle = Math.max(24, Math.min(b.height * 0.94, b.width * 1.25));
      const textElSingle = createSvgEl('text', {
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
      continue;
    }

    const isWide = b.width > b.height * 1.15;
    const positions = isWide ? [b.x + b.width * 0.27, b.x + b.width * 0.73] : [b.x + b.width * 0.5];
    const fontSize = isWide
      ? Math.max(24, b.height * 0.88)
      : Math.max(24, Math.min(b.height * 0.94, b.width * 1.25));

    for (const cx of positions) {
      const textEl = createSvgEl('text', {
        class: 'mr-logo__slot',
        x: cx.toFixed(1),
        y: (b.y + b.height * 0.54).toFixed(1),
        'font-size': fontSize.toFixed(1),
        'text-anchor': 'middle',
        'dominant-baseline': 'central',
      });
      textLayer.appendChild(textEl);
      textSlots.push({
        textEl,
        owner: item.el,
        fallbackChar: '#',
      });
    }
  }

  if (!hasExplicitGlyphs && textSlots.length === BRAND_SLOT_CHARS.length) {
    textSlots.forEach((slot, idx) => {
      slot.fallbackChar = BRAND_SLOT_CHARS[idx] ?? '#';
    });
  }

  container.classList.add('is-hydrated');

  return { svg, allTargets, flipTargets, pixelEntries, textSlots };
}

export function pickRandomItems<T>(pool: readonly T[], count: number): T[] {
  const targetCount = Math.min(pool.length, count);
  const picked: T[] = [];
  let guard = 0;
  while (picked.length < targetCount && guard < 200) {
    guard += 1;
    const candidate = pool[Math.floor(Math.random() * pool.length)];
    if (candidate !== undefined && !picked.includes(candidate)) {
      picked.push(candidate);
    }
  }
  return picked;
}

export function findLogoGlitchById(id: LogoGlitchId): LogoGlitchEffect | null {
  return LOGO_GLITCH_EFFECTS.find((fx) => fx.id === id) ?? null;
}
