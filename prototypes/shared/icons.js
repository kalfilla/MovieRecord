/* MovieRecord v1.0b — Shared 24x24 SVG Icon Registry & Icon-Only Action Buttons */
(function (global) {
  'use strict';

  const SVG_NS = 'http://www.w3.org/2000/svg';

  const PATHS = {
    eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
    edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
    trash: '<path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M6 6l1 14h10l1-14"/>',
    play: '<polygon points="6 4 20 12 6 20 6 4"/>',
    pause: '<rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/>',
    folder: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z"/>',
    check: '<path d="m5 12 5 5L20 7"/>',
    x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
    ban: '<circle cx="12" cy="12" r="9"/><path d="m5.7 5.7 12.6 12.6"/>',
    plug: '<path d="M9 3v5"/><path d="M15 3v5"/><path d="M6 8h12v4a6 6 0 0 1-12 0Z"/><path d="M12 18v3"/>',
    arrowUp: '<path d="m18 15-6-6-6 6"/>',
    arrowDown: '<path d="m6 9 6 6 6-6"/>',
    refresh:
      '<path d="M3 12a9 9 0 0 1 15.5-6.2L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-15.5 6.2L3 16"/><path d="M3 21v-5h5"/>',
    externalLink:
      '<path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>',
    layers:
      '<polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/>',
    plus: '<path d="M12 5v14"/><path d="M5 12h14"/>',
    chevronRight: '<path d="m9 18 6-6-6-6"/>',
  };

  function svg(name, size) {
    const el = document.createElementNS(SVG_NS, 'svg');
    const px = size || 16;
    el.setAttribute('viewBox', '0 0 24 24');
    el.setAttribute('width', String(px));
    el.setAttribute('height', String(px));
    el.setAttribute('fill', 'none');
    el.setAttribute('stroke', 'currentColor');
    el.setAttribute('stroke-width', '1.85');
    el.setAttribute('stroke-linecap', 'round');
    el.setAttribute('stroke-linejoin', 'round');
    el.setAttribute('aria-hidden', 'true');
    el.innerHTML = PATHS[name] || PATHS.eye;
    return el;
  }

  function button(opts) {
    const o = opts || {};
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'btn btn-sm ' + (o.variant || 'btn-outline-secondary');
    btn.style.cssText =
      'padding:0;width:max(28px,calc(30px * var(--density-scale)));height:max(28px,calc(30px * var(--density-scale)));display:inline-flex;align-items:center;justify-content:center;flex:none;';
    if (o.label) {
      btn.setAttribute('aria-label', o.label);
      btn.title = o.label;
    }
    if (o.disabled) btn.disabled = true;
    btn.appendChild(svg(o.icon || 'eye', o.size || 15));
    if (typeof o.onClick === 'function') {
      btn.addEventListener('click', (ev) => {
        ev.stopPropagation();
        o.onClick(ev);
      });
    }
    return btn;
  }

  function link(opts) {
    const o = opts || {};
    const a = document.createElement('a');
    a.href = o.href || '#';
    a.className = 'btn btn-sm ' + (o.variant || 'btn-outline-secondary');
    a.style.cssText =
      'padding:0;width:max(28px,calc(30px * var(--density-scale)));height:max(28px,calc(30px * var(--density-scale)));display:inline-flex;align-items:center;justify-content:center;flex:none;';
    if (o.label) {
      a.setAttribute('aria-label', o.label);
      a.title = o.label;
    }
    a.appendChild(svg(o.icon || 'externalLink', o.size || 15));
    return a;
  }

  global.MovieRecordIcons = { svg, button, link, PATHS };
})(window);
