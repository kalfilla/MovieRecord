(function () {
  'use strict';
  const NS = (window.__MR_HEALTH__ = window.__MR_HEALTH__ || {});
  const { SVG_NS } = NS;

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = String(text);
    return node;
  }

  function svgEl(tag, attrs) {
    const node = document.createElementNS(SVG_NS, tag);
    if (attrs) {
      Object.keys(attrs).forEach((k) => node.setAttribute(k, String(attrs[k])));
    }
    return node;
  }

  function hashSeed(str) {
    let h = 2166136261;
    const s = String(str || '');
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function buildSeries(seedKey, base, spread, min, max, count, tick) {
    const seed = hashSeed(seedKey);
    const out = [];
    for (let i = 0; i < count; i++) {
      const wave = Math.sin((i + (seed % 7) + tick * 0.6) * 0.62) * (spread * 0.55);
      const micro = (((seed + (i + tick) * 9301) % 100) / 100 - 0.5) * (spread * 0.75);
      const v = Math.max(min, Math.min(max, base + wave + micro));
      out.push(Number(v.toFixed(1)));
    }
    return out;
  }

  function createAreaChartCard(opts) {
    const card = el('article', 'mr-hlth-chart');
    const data = opts.data;
    const current = data[data.length - 1] != null ? data[data.length - 1] : 0;
    const avg = data.reduce((a, b) => a + b, 0) / Math.max(1, data.length);
    const peak = Math.max.apply(null, data);
    const unit = opts.unit || '';
    const formatVal = (n) => (opts.decimals ? n.toFixed(opts.decimals) : Math.round(n)) + unit;

    const head = el('div', 'mr-hlth-chart__head');
    head.appendChild(el('span', 'mr-hlth-chart__title', opts.title));
    head.appendChild(el('span', 'mr-hlth-chart__val', formatVal(current)));
    card.appendChild(head);

    const w = 320;
    const h = 112;
    const padL = 6;
    const padR = 6;
    const padT = 8;
    const padB = 18;
    const plotW = w - padL - padR;
    const plotH = h - padT - padB;
    const maxVal = Math.max(opts.maxVal || 0, peak * 1.15, 1);
    const minVal = opts.minVal != null ? opts.minVal : 0;
    const span = Math.max(0.001, maxVal - minVal);

    const svg = svgEl('svg', {
      viewBox: '0 0 ' + w + ' ' + h,
      class: 'mr-hlth-chart__svg',
      role: 'img',
      'aria-label': opts.title + ': ' + formatVal(current),
    });

    // Horizontal grid lines
    [0, 0.5, 1].forEach((f) => {
      const y = padT + plotH * (1 - f);
      svg.appendChild(
        svgEl('line', {
          x1: padL,
          y1: y,
          x2: w - padR,
          y2: y,
          stroke: 'var(--mr-border)',
          'stroke-width': '1',
          'stroke-dasharray': f === 0 ? '' : '3 3',
        }),
      );
    });

    const pts = data.map((v, i) => {
      const x = padL + (i / Math.max(1, data.length - 1)) * plotW;
      const y = padT + plotH * (1 - (v - minVal) / span);
      return [x, y];
    });

    const linePath = pts
      .map((p, i) => (i === 0 ? 'M' : 'L') + p[0].toFixed(1) + ' ' + p[1].toFixed(1))
      .join(' ');
    const areaPath =
      linePath +
      ' L' +
      pts[pts.length - 1][0].toFixed(1) +
      ' ' +
      (padT + plotH).toFixed(1) +
      ' L' +
      pts[0][0].toFixed(1) +
      ' ' +
      (padT + plotH).toFixed(1) +
      ' Z';

    svg.appendChild(
      svgEl('path', {
        d: areaPath,
        fill: opts.color,
        'fill-opacity': '0.16',
      }),
    );
    svg.appendChild(
      svgEl('path', {
        d: linePath,
        fill: 'none',
        stroke: opts.color,
        'stroke-width': '2',
        'stroke-linejoin': 'round',
        'stroke-linecap': 'round',
      }),
    );

    const last = pts[pts.length - 1];
    svg.appendChild(
      svgEl('circle', {
        cx: last[0].toFixed(1),
        cy: last[1].toFixed(1),
        r: '3.2',
        fill: opts.color,
        stroke: 'var(--mr-surface)',
        'stroke-width': '1.5',
      }),
    );

    // X-axis tick labels
    const labels = opts.labels || [];
    labels.forEach((lbl, idx) => {
      const x = padL + (idx / Math.max(1, labels.length - 1)) * plotW;
      const anchor = idx === 0 ? 'start' : idx === labels.length - 1 ? 'end' : 'middle';
      const t = svgEl('text', {
        x: x.toFixed(1),
        y: h - 3,
        'text-anchor': anchor,
        fill: 'var(--mr-text-muted)',
        'font-size': '9',
        'font-family': 'var(--mr-font-mono)',
      });
      t.textContent = lbl;
      svg.appendChild(t);
    });

    card.appendChild(svg);

    const meta = el('div', 'mr-hlth-chart__meta');
    meta.append(
      el('span', '', opts.avgLbl + ': ' + formatVal(avg)),
      el('span', '', opts.peakLbl + ': ' + formatVal(peak)),
    );
    card.appendChild(meta);
    return card;
  }

  function makeMeter(pct) {
    const meter = el('div', 'mr-meter');
    const track = el('div', 'mr-meter__track');
    const fillClass =
      pct >= 75
        ? 'mr-meter__fill mr-meter__fill--warn'
        : pct <= 35
          ? 'mr-meter__fill mr-meter__fill--ok'
          : 'mr-meter__fill';
    const fill = el('div', fillClass);
    fill.style.width = Math.max(0, Math.min(100, pct)) + '%';
    track.appendChild(fill);
    meter.append(track, el('span', 'mr-meter__val', pct + '%'));
    return meter;
  }

  function jitter(base, spread, min, max) {
    const delta = Math.round((Math.random() - 0.5) * 2 * spread);
    return Math.max(min, Math.min(max, base + delta));
  }


  Object.assign(NS, { el, svgEl, hashSeed, buildSeries, createAreaChartCard, makeMeter, jitter });
})();
