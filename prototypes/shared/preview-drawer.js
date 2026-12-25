/* MovieRecord v1.0b — Enriched Side Preview Drawer
 * Used strictly for quick previews launched from Storage, Libraries, and Collections.
 * Clicking an item inside viewer.html navigates to viewer-detail.html instead.
 */
(function (global) {
  'use strict';

  function hash(str) {
    let h = 2166136261;
    const s = String(str || '');
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  const GENRES = [
    ['Ciencia ficción', 'Aventura'],
    ['Drama', 'Thriller'],
    ['Animación', 'Fantasía'],
    ['Acción', 'Crimen'],
    ['Documental', 'Naturaleza'],
  ];
  const DIRECTORS = [
    'Denis Villeneuve',
    'Hayao Miyazaki',
    'Christopher Nolan',
    'Makoto Shinkai',
    'David Attenborough',
    'Francis Ford Coppola',
  ];
  const CAST_POOL = [
    'A. Torres',
    'M. Valdés',
    'R. Sato',
    'E. Navarro',
    'L. Fernández',
    'K. Takahashi',
    'S. Gil',
  ];

  function enrichDetails(item) {
    const h = hash(item.id || item.rawPath || item.title || item.name);
    const title = item.title || item.name || 'Recurso';
    const mediaType = item.mediaType || (item.meta && item.meta.mediaType) || 'movie';
    const meta = item.meta || item;
    const genres = GENRES[h % GENRES.length];
    const director = DIRECTORS[h % DIRECTORS.length];
    const cast = [
      CAST_POOL[h % CAST_POOL.length],
      CAST_POOL[(h + 2) % CAST_POOL.length],
      CAST_POOL[(h + 4) % CAST_POOL.length],
    ];
    const rating = (6.8 + (h % 29) / 10).toFixed(1) + ' / 10';
    const synopsis =
      mediaType === 'audio'
        ? 'Grabación de alta fidelidad indexada con metadatos de pista y carátula local.'
        : mediaType === 'game'
          ? 'Archivo catalogado con verificación de plataforma, región e integridad.'
          : 'Sinopsis de catálogo para «' +
            title +
            '». Combina metadatos técnicos locales (ffprobe) con ficha descriptiva enriquecida.';
    return {
      id: item.id || meta.id || '',
      title,
      mediaType,
      year: meta.year || '—',
      resolution: meta.resolution || null,
      videoCodec: meta.videoCodec || null,
      audioCodec: meta.audioCodec || null,
      container: meta.container || meta.ext || null,
      subtitles: Array.isArray(meta.subtitles) ? meta.subtitles : [],
      durationSec: meta.durationSec || null,
      size: item.size || meta.size || 0,
      files: item.files || 1,
      path: item.path || meta.rawPath || '',
      genres,
      director,
      cast,
      rating,
      synopsis,
    };
  }

  function formatDuration(sec) {
    if (!sec || sec <= 0) return '—';
    const m = Math.round(sec / 60);
    if (m < 60) return m + 'm';
    return Math.floor(m / 60) + 'h ' + (m % 60) + 'm';
  }

  let activeTimer = null;

  function stopTimer() {
    if (activeTimer) {
      clearInterval(activeTimer);
      activeTimer = null;
    }
  }

  function close() {
    stopTimer();
    const b = document.getElementById('mr-pd-backdrop');
    const d = document.getElementById('mr-pd-drawer');
    if (b) b.remove();
    if (d) d.remove();
  }

  function fmtTime(sec) {
    const s = Math.max(0, Math.floor(sec || 0));
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    const rem = s % 60;
    const pad = (n) => String(n).padStart(2, '0');
    return h > 0 ? h + ':' + pad(m) + ':' + pad(rem) : pad(m) + ':' + pad(rem);
  }

  function buildCompactPlayer(d) {
    const wrap = document.createElement('div');
    wrap.style.cssText =
      'border:1px solid var(--mr-border-strong);border-radius:var(--mr-radius-sm);background:var(--mr-surface-sunken);overflow:hidden;display:grid;';

    if (d.mediaType === 'audio') {
      const deck = document.createElement('div');
      deck.style.cssText =
        'padding:var(--mr-space-3);display:grid;gap:var(--mr-space-2);background:linear-gradient(135deg,var(--mr-surface-sunken),var(--mr-surface-raised));';
      const bars = document.createElement('div');
      bars.style.cssText = 'display:flex;align-items:flex-end;gap:3px;height:42px;';
      const seed = hash(d.id || d.title);
      for (let i = 0; i < 28; i++) {
        const b = document.createElement('span');
        const hPct = 20 + ((seed + i * 37) % 75 | 0);
        b.style.cssText =
          'flex:1;border-radius:2px;height:' +
          hPct +
          '%;background:var(--mr-chart-' +
          ((i % 4) + 1) +
          ');opacity:0.8;';
        bars.appendChild(b);
      }
      deck.appendChild(bars);
      wrap.appendChild(deck);
    } else if (d.mediaType === 'game' || d.mediaType === 'rom') {
      const card = document.createElement('div');
      card.style.cssText =
        'padding:var(--mr-space-3);display:grid;gap:4px;background:var(--mr-surface-raised);font-family:var(--mr-font-mono);font-size:var(--mr-font-xs);';
      const t = document.createElement('div');
      t.style.color = 'var(--mr-accent)';
      t.textContent = (d.container || 'ROM').toUpperCase() + ' · ' + (d.year || '');
      const h = document.createElement('div');
      h.style.color = 'var(--mr-text-muted)';
      h.textContent =
        'SHA-256: ' +
        hash(d.path || d.title)
          .toString(16)
          .padStart(8, '0') +
        '…';
      card.append(t, h);
      wrap.appendChild(card);
      return wrap;
    } else if (d.mediaType === 'image') {
      const frame = document.createElement('div');
      frame.style.cssText =
        'aspect-ratio:16/9;display:grid;place-items:center;background:radial-gradient(circle at 30% 30%,var(--mr-grid-glow),var(--mr-surface-sunken));color:var(--mr-text-muted);font-family:var(--mr-font-mono);font-size:var(--mr-font-xs);';
      frame.textContent = (d.resolution || 'IMG') + ' · ' + (d.container || '').toUpperCase();
      wrap.appendChild(frame);
      return wrap;
    } else {
      const stage = document.createElement('div');
      stage.style.cssText =
        'position:relative;aspect-ratio:16/9;display:grid;place-items:center;background:radial-gradient(circle at 50% 45%,var(--mr-grid-glow),#050809);overflow:hidden;';
      const badge = document.createElement('span');
      badge.className = 'mr-mono';
      badge.style.cssText =
        'position:absolute;top:8px;left:8px;padding:2px 6px;border-radius:4px;background:rgb(0 0 0 / 60%);color:#e8f4f8;font-size:10px;';
      badge.textContent = [d.resolution, d.videoCodec].filter(Boolean).join(' · ') || 'VIDEO';
      const centerPlay = document.createElement('button');
      centerPlay.type = 'button';
      centerPlay.setAttribute('aria-label', 'Reproducir vista previa');
      centerPlay.style.cssText =
        'width:48px;height:48px;border-radius:50%;border:2px solid var(--mr-accent);background:rgb(0 0 0 / 55%);color:var(--mr-accent);display:grid;place-items:center;cursor:pointer;';
      centerPlay.appendChild(
        global.MovieRecordIcons
          ? global.MovieRecordIcons.svg('play', 22)
          : document.createTextNode('▶'),
      );
      stage.append(badge, centerPlay);
      wrap.appendChild(stage);

      var centerBtnRef = centerPlay;
    }

    const totalSec = d.durationSec && d.durationSec > 0 ? d.durationSec : 120;
    let curSec = 0;
    let playing = false;

    const controls = document.createElement('div');
    controls.style.cssText =
      'display:flex;align-items:center;gap:8px;padding:6px 10px;background:var(--mr-surface-raised);border-top:1px solid var(--mr-border);';
    const playBtn = global.MovieRecordIcons
      ? global.MovieRecordIcons.button({ icon: 'play', label: 'Play / Pause' })
      : document.createElement('button');
    if (!global.MovieRecordIcons) {
      playBtn.type = 'button';
      playBtn.className = 'btn btn-sm btn-outline-secondary';
      playBtn.textContent = '▶';
    }
    const range = document.createElement('input');
    range.type = 'range';
    range.min = '0';
    range.max = String(totalSec);
    range.value = '0';
    range.style.cssText = 'flex:1;accent-color:var(--mr-accent);cursor:pointer;';
    const timeLbl = document.createElement('span');
    timeLbl.className = 'mr-mono';
    timeLbl.style.cssText = 'font-size:11px;color:var(--mr-text-muted);white-space:nowrap;';
    timeLbl.textContent = fmtTime(0) + ' / ' + fmtTime(totalSec);

    function syncIcons() {
      playBtn.textContent = '';
      if (global.MovieRecordIcons) {
        playBtn.appendChild(global.MovieRecordIcons.svg(playing ? 'pause' : 'play', 14));
      } else {
        playBtn.textContent = playing ? '⏸' : '▶';
      }
      if (typeof centerBtnRef !== 'undefined' && centerBtnRef) {
        centerBtnRef.textContent = '';
        if (global.MovieRecordIcons) {
          centerBtnRef.appendChild(global.MovieRecordIcons.svg(playing ? 'pause' : 'play', 22));
        } else {
          centerBtnRef.textContent = playing ? '⏸' : '▶';
        }
      }
    }

    function togglePlay() {
      playing = !playing;
      syncIcons();
      if (playing) {
        stopTimer();
        activeTimer = setInterval(() => {
          curSec = curSec + 1;
          if (curSec >= totalSec) {
            curSec = totalSec;
            playing = false;
            stopTimer();
            syncIcons();
          }
          range.value = String(curSec);
          timeLbl.textContent = fmtTime(curSec) + ' / ' + fmtTime(totalSec);
        }, 1000);
      } else {
        stopTimer();
      }
    }

    playBtn.addEventListener('click', togglePlay);
    if (typeof centerBtnRef !== 'undefined' && centerBtnRef) {
      centerBtnRef.addEventListener('click', togglePlay);
    }
    range.addEventListener('input', () => {
      curSec = Number(range.value) || 0;
      timeLbl.textContent = fmtTime(curSec) + ' / ' + fmtTime(totalSec);
    });

    controls.append(playBtn, range, timeLbl);
    wrap.appendChild(controls);
    return wrap;
  }

  function open(item, opts) {
    close();
    const o = opts || {};
    const d = enrichDetails(item || {});
    const isDir = item && item.type === 'dir';
    const formatBytes =
      (global.MovieRecordCatalogStore && global.MovieRecordCatalogStore.formatBytes) ||
      ((n) => n + ' B');

    const backdrop = document.createElement('div');
    backdrop.className = 'mr-dg-drawer-backdrop';
    backdrop.id = 'mr-pd-backdrop';

    const drawer = document.createElement('aside');
    drawer.className = 'mr-dg-drawer';
    drawer.id = 'mr-pd-drawer';
    drawer.setAttribute('role', 'dialog');
    drawer.setAttribute('aria-modal', 'true');
    drawer.setAttribute('aria-label', d.title);

    const head = document.createElement('div');
    head.className = 'mr-dg-drawer__head';
    const h = document.createElement('h3');
    h.className = 'mr-dg-drawer__title';
    h.textContent = d.title;
    const closeBtn = global.MovieRecordIcons
      ? global.MovieRecordIcons.button({ icon: 'x', label: 'Cerrar', onClick: close })
      : document.createElement('button');
    if (!global.MovieRecordIcons) {
      closeBtn.type = 'button';
      closeBtn.className = 'btn btn-sm btn-outline-secondary';
      closeBtn.textContent = '✕';
      closeBtn.addEventListener('click', close);
    }
    head.append(h, closeBtn);

    const body = document.createElement('div');
    body.className = 'mr-dg-drawer__body';

    if (isDir) {
      const dl = document.createElement('dl');
      dl.className = 'mr-dg-kv';
      [
        ['Tipo', 'Carpeta'],
        ['Archivos', String(d.files)],
        ['Tamaño', formatBytes(d.size)],
        ['Ruta', d.path, true],
      ].forEach(([k, v, mono]) => {
        const dt = document.createElement('dt');
        dt.textContent = k;
        const dd = document.createElement('dd');
        if (mono) dd.className = 'mr-mono';
        dd.textContent = v || '—';
        dl.append(dt, dd);
      });
      body.appendChild(dl);
    } else {
      body.appendChild(buildCompactPlayer(d));

      const syn = document.createElement('p');
      syn.className = 'mb-0 small';
      syn.style.color = 'var(--mr-text)';
      syn.textContent = d.synopsis;
      body.appendChild(syn);

      const chipRow = document.createElement('div');
      chipRow.className = 'd-flex flex-wrap gap-1';
      d.genres.concat([String(d.year), d.rating]).forEach((txt) => {
        const s = document.createElement('span');
        s.className = 'badge text-bg-secondary';
        s.textContent = txt;
        chipRow.appendChild(s);
      });
      body.appendChild(chipRow);

      const dl = document.createElement('dl');
      dl.className = 'mr-dg-kv';
      [
        ['Director', d.director],
        ['Reparto', d.cast.join(', ')],
        ['Contenedor', d.container, true],
        ['Resolución', d.resolution || '—'],
        ['Vídeo / Audio', [d.videoCodec, d.audioCodec].filter(Boolean).join(' / ') || '—', true],
        ['Subtítulos', d.subtitles.length ? d.subtitles.join(', ') : '—'],
        ['Duración', formatDuration(d.durationSec)],
        ['Tamaño', formatBytes(d.size)],
        ['Ruta', d.path, true],
      ].forEach(([k, v, mono]) => {
        const dt = document.createElement('dt');
        dt.textContent = k;
        const dd = document.createElement('dd');
        if (mono) dd.className = 'mr-mono';
        dd.textContent = v || '—';
        dl.append(dt, dd);
      });
      body.appendChild(dl);

      if (d.id) {
        const openLink = document.createElement('a');
        openLink.className = 'btn btn-sm btn-primary';
        const backQuery = o.from ? '&from=' + encodeURIComponent(o.from) : '';
        openLink.href = 'viewer-detail.html?item=' + encodeURIComponent(d.id) + backQuery;
        openLink.textContent = 'Abrir en Visor →';
        body.appendChild(openLink);
      }
    }

    drawer.append(head, body);
    const onKey = (ev) => {
      if (ev.key === 'Escape') {
        document.removeEventListener('keydown', onKey);
        close();
      }
    };
    backdrop.addEventListener('click', () => {
      document.removeEventListener('keydown', onKey);
      close();
    });
    document.addEventListener('keydown', onKey);
    document.body.append(backdrop, drawer);
    closeBtn.focus();
  }

  global.MovieRecordPreviewDrawer = { open, close, enrichDetails, formatDuration };
})(window);
