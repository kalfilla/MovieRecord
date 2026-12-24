/* MovieRecord v1.0b — Dedicated Full-Page Viewer Detail
 * Reads ?item=<id> and optional ?from=<url>.
 * Renders per-type player stage, enriched metadata, technical stream table, and related items strip.
 * Zero external CDNs. Strict textContent / createElementNS DOM construction.
 */
(function () {
  'use strict';

  const SVG_NS = 'http://www.w3.org/2000/svg';
  const PROFILES_KEY = 'mr.proto.viewerProfiles';
  const ACTIVE_PROFILE_KEY = 'mr.proto.activeViewerProfile';
  const SHARED_WATCH_KEY = 'mr.proto.sharedPlaylistWatch';
  const PERSONAL_WATCH_KEY = 'mr.proto.personalWatch';

  const TXT = {
    es: {
      crumbHome: 'Inicio',
      crumbViewer: 'Visor',
      back: '← Volver',
      notFoundTitle: 'Elemento no encontrado',
      notFoundSub: 'No se encontró el recurso solicitado en el catálogo actual.',
      play: 'Reproducir',
      pause: 'Pausar',
      audioTrackLbl: 'Audio',
      subTrackLbl: 'Subtítulos',
      noSubs: 'Ninguno',
      platformLbl: 'Consola / Plataforma',
      regionLbl: 'Región',
      formatLbl: 'Formato',
      hashLbl: 'Hash SHA-256',
      launchBtn: 'Iniciar',
      launchMsg: 'Iniciando: ',
      imgFitBtn: 'Ajustar',
      imgZoomBtn: '100%',
      imgDims: 'Dimensiones:',
      imgSpace: 'Espacio:',
      imgCam: 'EXIF:',
      synopsisTitle: 'Sinopsis',
      directorLbl: 'Dirección',
      castLbl: 'Reparto',
      genresLbl: 'Géneros',
      techTitle: 'Ficha técnica',
      dtContainer: 'Contenedor',
      dtRes: 'Resolución',
      dtVideo: 'Códec de vídeo',
      dtAudio: 'Códec de audio',
      dtSubs: 'Subtítulos',
      dtDuration: 'Duración',
      dtSize: 'Tamaño',
      dtPath: 'Ruta',
      relatedTitle: 'Relacionados',
      favAdd: 'Favorito',
      favRemove: 'En favoritos',
      favAddedToast: 'Añadido a favoritos del perfil activo.',
      favRemovedToast: 'Eliminado de favoritos del perfil activo.',
      watchedInList: (name) => 'Visto en lista: "' + name + '"',
      markInProfile: 'Marcar también en mi perfil',
      markedInProfileToast: 'Marcado como visto en tu perfil.',
      watchedPersonalBadge: 'Visto en tu perfil',
      mediaLabels: {
        movie: 'Película',
        series: 'Serie',
        anime: 'Anime',
        doc: 'Documental',
        audio: 'Audio',
        game: 'Juego',
        rom: 'Juego',
        image: 'Imagen',
      },
    },
    en: {
      crumbHome: 'Dashboard',
      crumbViewer: 'Viewer',
      back: '← Back',
      notFoundTitle: 'Item not found',
      notFoundSub: 'The requested item was not found in the current catalog.',
      play: 'Play',
      pause: 'Pause',
      audioTrackLbl: 'Audio',
      subTrackLbl: 'Subtitles',
      noSubs: 'None',
      platformLbl: 'Console / Platform',
      regionLbl: 'Region',
      formatLbl: 'Format',
      hashLbl: 'SHA-256 Hash',
      launchBtn: 'Launch',
      launchMsg: 'Launching: ',
      imgFitBtn: 'Fit',
      imgZoomBtn: '100%',
      imgDims: 'Dimensions:',
      imgSpace: 'Color:',
      imgCam: 'EXIF:',
      synopsisTitle: 'Synopsis',
      directorLbl: 'Director',
      castLbl: 'Cast',
      genresLbl: 'Genres',
      techTitle: 'Technical streams',
      dtContainer: 'Container',
      dtRes: 'Resolution',
      dtVideo: 'Video codec',
      dtAudio: 'Audio codec',
      dtSubs: 'Subtitles',
      dtDuration: 'Duration',
      dtSize: 'Size',
      dtPath: 'Path',
      relatedTitle: 'Related items',
      favAdd: 'Favorite',
      favRemove: 'In favorites',
      favAddedToast: 'Added to active profile favorites.',
      favRemovedToast: 'Removed from active profile favorites.',
      watchedInList: (name) => 'Watched in list: "' + name + '"',
      markInProfile: 'Mark in my profile too',
      markedInProfileToast: 'Marked as watched in your profile.',
      watchedPersonalBadge: 'Watched in your profile',
      mediaLabels: {
        movie: 'Movie',
        series: 'Series',
        anime: 'Anime',
        doc: 'Documentary',
        audio: 'Audio',
        game: 'Game',
        rom: 'Game',
        image: 'Image',
      },
    },
    ca: {
      crumbHome: 'Inici',
      crumbViewer: 'Visor',
      back: '← Torna',
      notFoundTitle: 'Element no trobat',
      notFoundSub: 'No s’ha trobat el recurs sol·licitat al catàleg actual.',
      play: 'Reprodueix',
      pause: 'Pausa',
      audioTrackLbl: 'Àudio',
      subTrackLbl: 'Subtítols',
      noSubs: 'Cap',
      platformLbl: 'Consola / Plataforma',
      regionLbl: 'Regió',
      formatLbl: 'Format',
      hashLbl: 'Hash SHA-256',
      launchBtn: 'Inicia',
      launchMsg: 'Iniciant: ',
      imgFitBtn: 'Ajusta',
      imgZoomBtn: '100%',
      imgDims: 'Dimensions:',
      imgSpace: 'Espai:',
      imgCam: 'EXIF:',
      synopsisTitle: 'Sinopsi',
      directorLbl: 'Direcció',
      castLbl: 'Repartiment',
      genresLbl: 'Gèneres',
      techTitle: 'Fitxa tècnica',
      dtContainer: 'Contenidor',
      dtRes: 'Resolució',
      dtVideo: 'Còdec de vídeo',
      dtAudio: 'Còdec d’àudio',
      dtSubs: 'Subtítols',
      dtDuration: 'Durada',
      dtSize: 'Mida',
      dtPath: 'Ruta',
      relatedTitle: 'Relacionats',
      favAdd: 'Preferit',
      favRemove: 'A preferits',
      favAddedToast: 'Afegit a preferits del perfil actiu.',
      favRemovedToast: 'Eliminat de preferits del perfil actiu.',
      watchedInList: (name) => 'Vist a la llista: "' + name + '"',
      markInProfile: 'Marca també al meu perfil',
      markedInProfileToast: 'Marcat com a vist al teu perfil.',
      watchedPersonalBadge: 'Vist al teu perfil',
      mediaLabels: {
        movie: 'Pel·lícula',
        series: 'Sèrie',
        anime: 'Anime',
        doc: 'Documental',
        audio: 'Àudio',
        game: 'Joc',
        rom: 'Joc',
        image: 'Imatge',
      },
    },
  };

  const CHART_TOKENS = [
    'var(--mr-chart-1)',
    'var(--mr-chart-2)',
    'var(--mr-chart-3)',
    'var(--mr-chart-4)',
    'var(--mr-chart-5)',
    'var(--mr-chart-6)',
  ];

  const params = new URLSearchParams(window.location.search);
  const itemId = params.get('item') || '';
  const rawFrom = params.get('from') || '';

  const playerState = {
    timer: null,
    playing: false,
    progress: 0,
  };

  function safeBackHref(raw) {
    if (!raw) return 'viewer.html';
    const trimmed = String(raw).trim();
    if (/^[a-z0-9_-]+\.html(\?[a-zA-Z0-9_=&%.-]*)?$/i.test(trimmed)) {
      return trimmed;
    }
    return 'viewer.html';
  }

  function loadJson(key, fallback) {
    try {
      const raw = window.localStorage.getItem(key);
      if (raw) return JSON.parse(raw);
    } catch (_e) {
      // ignore
    }
    return fallback;
  }

  function saveJson(key, value) {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch (_e) {
      // ignore
    }
  }

  function getActiveProfileInfo() {
    const list = loadJson(PROFILES_KEY, []);
    const profiles =
      Array.isArray(list) && list.length
        ? list
        : [{ id: 'vp-adult', name: 'Adulto (Principal)', favorites: [], playlists: [] }];
    let activeId = '';
    try {
      activeId = window.localStorage.getItem(ACTIVE_PROFILE_KEY) || '';
    } catch (_e) {
      activeId = '';
    }
    const profile = profiles.find((p) => p.id === activeId) || profiles[0];
    return { profiles, profile };
  }

  function getSharedWatchMatches(workId) {
    const map = loadJson(SHARED_WATCH_KEY, {});
    if (!map || typeof map !== 'object') return [];
    const seen = new Set();
    const matches = [];
    Object.values(map).forEach((entry) => {
      if (entry && entry.watched && entry.workId === workId && entry.playlistName) {
        if (!seen.has(entry.playlistName)) {
          seen.add(entry.playlistName);
          matches.push(entry);
        }
      }
    });
    return matches;
  }

  function personalWatchKey(profileId, workId) {
    return profileId + '::' + workId;
  }

  const backHref = safeBackHref(rawFrom);

  function stopTimer() {
    if (playerState.timer) {
      window.clearInterval(playerState.timer);
      playerState.timer = null;
    }
    playerState.playing = false;
  }

  function hashSeed(str) {
    const store = window.MovieRecordCatalogStore;
    if (store && typeof store.hashString === 'function') return store.hashString(str);
    let h = 2166136261;
    const s = String(str || '');
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function fakeHexHash(seedStr) {
    const parts = [];
    for (let i = 0; i < 8; i++) {
      parts.push(
        hashSeed(seedStr + '#' + i)
          .toString(16)
          .padStart(8, '0'),
      );
    }
    return parts.join('');
  }

  function initialsOf(title) {
    const words = String(title || '?')
      .replace(/[^a-zA-Z0-9\s]/g, ' ')
      .trim()
      .split(/\s+/)
      .filter(Boolean);
    if (!words.length) return 'MR';
    if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
    return (words[0][0] + words[1][0]).toUpperCase();
  }

  function formatClock(sec) {
    const total = Math.max(0, Math.floor(Number(sec) || 0));
    const h = Math.floor(total / 3600);
    const m = Math.floor((total % 3600) / 60);
    const s = total % 60;
    if (h > 0) return h + ':' + String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
    return String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
  }

  function formatDuration(sec) {
    if (window.MovieRecordPreviewDrawer && window.MovieRecordPreviewDrawer.formatDuration) {
      return window.MovieRecordPreviewDrawer.formatDuration(sec);
    }
    return formatClock(sec);
  }

  function buildSquareCoverSvg(work) {
    const h = hashSeed('cover|' + work.id + '|' + work.title);
    const c1 = CHART_TOKENS[h % CHART_TOKENS.length];
    const c2 = CHART_TOKENS[(h >>> 3) % CHART_TOKENS.length];
    const svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('viewBox', '0 0 160 160');
    svg.setAttribute('aria-hidden', 'true');
    const bg = document.createElementNS(SVG_NS, 'rect');
    bg.setAttribute('width', '160');
    bg.setAttribute('height', '160');
    bg.setAttribute('fill', 'var(--mr-surface-sunken)');
    svg.appendChild(bg);
    const ring = document.createElementNS(SVG_NS, 'circle');
    ring.setAttribute('cx', '80');
    ring.setAttribute('cy', '80');
    ring.setAttribute('r', '56');
    ring.setAttribute('fill', c1);
    ring.setAttribute('fill-opacity', '0.28');
    ring.setAttribute('stroke', c2);
    ring.setAttribute('stroke-width', '2');
    svg.appendChild(ring);
    const txt = document.createElementNS(SVG_NS, 'text');
    txt.setAttribute('x', '80');
    txt.setAttribute('y', '91');
    txt.setAttribute('text-anchor', 'middle');
    txt.setAttribute('font-family', 'var(--mr-font-display)');
    txt.setAttribute('font-size', '36');
    txt.setAttribute('fill', 'var(--mr-text)');
    txt.textContent = initialsOf(work.title);
    svg.appendChild(txt);
    return svg;
  }

  function buildPosterSvg(work, className) {
    const h = hashSeed(work.id + '|' + work.title);
    const c1 = CHART_TOKENS[h % CHART_TOKENS.length];
    const c2 = CHART_TOKENS[(h >>> 3) % CHART_TOKENS.length];
    const gradId = 'mr-vdp-' + (h & 0xffffff).toString(16);

    const svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('viewBox', '0 0 200 300');
    svg.setAttribute('class', className || 'mr-vd-rel__svg');
    svg.setAttribute('aria-hidden', 'true');

    const defs = document.createElementNS(SVG_NS, 'defs');
    const lg = document.createElementNS(SVG_NS, 'linearGradient');
    lg.setAttribute('id', gradId);
    lg.setAttribute('x1', '0%');
    lg.setAttribute('y1', '0%');
    lg.setAttribute('x2', '100%');
    lg.setAttribute('y2', '100%');
    const s1 = document.createElementNS(SVG_NS, 'stop');
    s1.setAttribute('offset', '0%');
    s1.setAttribute('stop-color', 'var(--mr-surface-sunken)');
    const s2 = document.createElementNS(SVG_NS, 'stop');
    s2.setAttribute('offset', '100%');
    s2.setAttribute('stop-color', c1);
    s2.setAttribute('stop-opacity', '0.35');
    lg.append(s1, s2);
    defs.appendChild(lg);
    svg.appendChild(defs);

    const bg = document.createElementNS(SVG_NS, 'rect');
    bg.setAttribute('width', '200');
    bg.setAttribute('height', '300');
    bg.setAttribute('fill', 'url(#' + gradId + ')');
    svg.appendChild(bg);

    const ring = document.createElementNS(SVG_NS, 'circle');
    ring.setAttribute('cx', String(70 + (h % 60)));
    ring.setAttribute('cy', String(110 + ((h >>> 4) % 40)));
    ring.setAttribute('r', '40');
    ring.setAttribute('fill', 'none');
    ring.setAttribute('stroke', c2);
    ring.setAttribute('stroke-opacity', '0.5');
    ring.setAttribute('stroke-width', '1.5');
    svg.appendChild(ring);

    const mono = document.createElementNS(SVG_NS, 'text');
    mono.setAttribute('x', '100');
    mono.setAttribute('y', '165');
    mono.setAttribute('text-anchor', 'middle');
    mono.setAttribute('font-family', 'var(--mr-font-display)');
    mono.setAttribute('font-size', '42');
    mono.setAttribute('fill', 'var(--mr-text)');
    mono.textContent = initialsOf(work.title);
    svg.appendChild(mono);

    return svg;
  }

  function buildImagePreviewSvg(work) {
    const h = hashSeed('img|' + work.id + '|' + work.title);
    const c1 = CHART_TOKENS[h % CHART_TOKENS.length];
    const c2 = CHART_TOKENS[(h >>> 4) % CHART_TOKENS.length];
    const svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('viewBox', '0 0 960 540');
    svg.setAttribute('class', 'mr-vd-image__svg');
    svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', work.title);

    const bg = document.createElementNS(SVG_NS, 'rect');
    bg.setAttribute('width', '960');
    bg.setAttribute('height', '540');
    bg.setAttribute('fill', 'var(--mr-surface-raised)');
    svg.appendChild(bg);

    const sun = document.createElementNS(SVG_NS, 'circle');
    sun.setAttribute('cx', String(240 + (h % 480)));
    sun.setAttribute('cy', String(130 + ((h >>> 5) % 120)));
    sun.setAttribute('r', '76');
    sun.setAttribute('fill', c1);
    sun.setAttribute('fill-opacity', '0.5');
    svg.appendChild(sun);

    const ridge = document.createElementNS(SVG_NS, 'polygon');
    ridge.setAttribute('points', '0,540 240,280 510,410 740,230 960,380 960,540');
    ridge.setAttribute('fill', c2);
    ridge.setAttribute('fill-opacity', '0.35');
    svg.appendChild(ridge);

    const lbl = document.createElementNS(SVG_NS, 'text');
    lbl.setAttribute('x', '480');
    lbl.setAttribute('y', '495');
    lbl.setAttribute('text-anchor', 'middle');
    lbl.setAttribute('font-family', 'var(--mr-font-mono)');
    lbl.setAttribute('font-size', '22');
    lbl.setAttribute('fill', 'var(--mr-text)');
    lbl.textContent = work.title;
    svg.appendChild(lbl);

    return svg;
  }

  function makePlayButton(l) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'mr-vd-playbtn';
    const icons = window.MovieRecordIcons;
    const sync = (isPlaying) => {
      btn.textContent = '';
      if (icons && typeof icons.svg === 'function') {
        btn.appendChild(icons.svg(isPlaying ? 'pause' : 'play', 16));
      }
      const sp = document.createElement('span');
      sp.textContent = isPlaying ? l.pause : l.play;
      btn.appendChild(sp);
    };
    sync(false);
    btn._syncPlayState = sync;
    return btn;
  }

  function buildVideoStage(work, l, durationSec) {
    const wrap = document.createElement('div');
    wrap.className = 'mr-vd-player';

    const stage = document.createElement('div');
    stage.className = 'mr-vd-player__stage';

    const center = document.createElement('div');
    center.className = 'mr-vd-player__center';
    const playBtn = makePlayButton(l);
    const metaTag = document.createElement('span');
    metaTag.className = 'mr-vd-player__meta';
    metaTag.textContent = [work.resolution, work.videoCodec, work.audioCodec]
      .filter(Boolean)
      .join(' · ');
    center.append(playBtn);
    if (metaTag.textContent) center.appendChild(metaTag);
    stage.appendChild(center);

    const controls = document.createElement('div');
    controls.className = 'mr-vd-player__controls';
    const curTime = document.createElement('span');
    curTime.className = 'mr-vd-player__time';
    curTime.textContent = '00:00';
    const scrubber = document.createElement('input');
    scrubber.type = 'range';
    scrubber.className = 'mr-vd-player__scrubber';
    scrubber.min = '0';
    scrubber.max = String(durationSec);
    scrubber.value = '0';
    scrubber.setAttribute('aria-label', work.title);
    const totalTime = document.createElement('span');
    totalTime.className = 'mr-vd-player__time';
    totalTime.textContent = formatClock(durationSec);
    controls.append(curTime, scrubber, totalTime);

    const tracks = document.createElement('div');
    tracks.className = 'mr-vd-player__tracks';

    const audioLbl = document.createElement('label');
    audioLbl.className = 'mr-vd-track';
    audioLbl.textContent = l.audioTrackLbl;
    const audioSel = document.createElement('select');
    audioSel.className = 'form-select form-select-sm';
    ['ES · ' + (work.audioCodec || 'EAC3'), 'EN · TrueHD', 'JA · FLAC'].forEach((t) => {
      const o = document.createElement('option');
      o.textContent = t;
      audioSel.appendChild(o);
    });
    audioLbl.appendChild(audioSel);

    const subLbl = document.createElement('label');
    subLbl.className = 'mr-vd-track';
    subLbl.textContent = l.subTrackLbl;
    const subSel = document.createElement('select');
    subSel.className = 'form-select form-select-sm';
    const subOptions = [l.noSubs].concat(
      Array.isArray(work.subtitles) && work.subtitles.length
        ? work.subtitles
        : ['es (SRT)', 'en (SRT)', 'ca (SRT)'],
    );
    subOptions.forEach((t) => {
      const o = document.createElement('option');
      o.textContent = t;
      subSel.appendChild(o);
    });
    subLbl.appendChild(subSel);
    tracks.append(audioLbl, subLbl);

    function syncClock() {
      scrubber.value = String(playerState.progress);
      curTime.textContent = formatClock(playerState.progress);
    }

    playBtn.addEventListener('click', () => {
      if (playerState.playing) {
        stopTimer();
        playBtn._syncPlayState(false);
      } else {
        playerState.playing = true;
        playBtn._syncPlayState(true);
        const reduced =
          window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const stepMs = reduced ? 1000 : 250;
        const inc = Math.max(1, Math.round(durationSec / 60));
        playerState.timer = window.setInterval(() => {
          playerState.progress = (playerState.progress + inc) % durationSec;
          syncClock();
        }, stepMs);
      }
    });

    scrubber.addEventListener('input', () => {
      playerState.progress = Number(scrubber.value) || 0;
      curTime.textContent = formatClock(playerState.progress);
    });

    wrap.append(stage, controls, tracks);
    return wrap;
  }

  function buildAudioDeck(work, l, durationSec) {
    const deck = document.createElement('div');
    deck.className = 'mr-vd-audio';

    const top = document.createElement('div');
    top.className = 'mr-vd-audio__top';

    const cover = document.createElement('div');
    cover.className = 'mr-vd-audio__cover';
    cover.appendChild(buildSquareCoverSvg(work));

    const info = document.createElement('div');
    info.className = 'mr-vd-audio__info';
    const trackTitle = document.createElement('div');
    trackTitle.className = 'mr-vd-audio__title';
    trackTitle.textContent = work.title;
    const trackMeta = document.createElement('div');
    trackMeta.className = 'mr-vd-audio__meta mr-mono';
    trackMeta.textContent = [work.container, work.audioCodec, formatClock(durationSec)]
      .filter(Boolean)
      .join(' · ');
    const playBtn = makePlayButton(l);
    info.append(trackTitle, trackMeta, playBtn);
    top.append(cover, info);

    const h = hashSeed('wave|' + work.id);
    const wave = document.createElement('div');
    wave.className = 'mr-vd-waveform';
    const bars = [];
    for (let i = 0; i < 48; i++) {
      const bar = document.createElement('span');
      bar.className = 'mr-vd-waveform__bar';
      const pct = 20 + (((h ^ (i * 2654435761)) >>> 0) % 80);
      bar.style.height = pct + '%';
      bar.style.background = CHART_TOKENS[i % CHART_TOKENS.length];
      wave.appendChild(bar);
      bars.push(bar);
    }

    const controls = document.createElement('div');
    controls.className = 'mr-vd-player__controls';
    const curTime = document.createElement('span');
    curTime.className = 'mr-vd-player__time';
    curTime.textContent = '00:00';
    const scrubber = document.createElement('input');
    scrubber.type = 'range';
    scrubber.className = 'mr-vd-player__scrubber';
    scrubber.min = '0';
    scrubber.max = String(durationSec);
    scrubber.value = '0';
    scrubber.setAttribute('aria-label', work.title);
    const totalTime = document.createElement('span');
    totalTime.className = 'mr-vd-player__time';
    totalTime.textContent = formatClock(durationSec);
    controls.append(curTime, scrubber, totalTime);

    function syncWave() {
      const ratio = durationSec > 0 ? playerState.progress / durationSec : 0;
      const activeCount = Math.floor(ratio * bars.length);
      bars.forEach((b, idx) => b.classList.toggle('is-active', idx <= activeCount));
      scrubber.value = String(playerState.progress);
      curTime.textContent = formatClock(playerState.progress);
    }

    playBtn.addEventListener('click', () => {
      if (playerState.playing) {
        stopTimer();
        playBtn._syncPlayState(false);
      } else {
        playerState.playing = true;
        playBtn._syncPlayState(true);
        const inc = Math.max(1, Math.round(durationSec / 48));
        playerState.timer = window.setInterval(() => {
          playerState.progress = (playerState.progress + inc) % durationSec;
          syncWave();
        }, 280);
      }
    });

    scrubber.addEventListener('input', () => {
      playerState.progress = Number(scrubber.value) || 0;
      syncWave();
    });

    deck.append(top, wave, controls);
    return deck;
  }

  function buildGameCard(work, l) {
    const card = document.createElement('div');
    card.className = 'mr-vd-game';

    const head = document.createElement('div');
    head.className = 'mr-vd-game__head';

    const h = hashSeed('game|' + work.id);
    const regions = ['EUR', 'USA', 'JPN', 'WORLD'];
    const platforms = ['SNES', 'NES', 'GBA', 'N64', 'PS1'];

    const heading = document.createElement('div');
    heading.className = 'mr-vd-game__title';
    heading.textContent = work.platform || platforms[h % platforms.length];

    const launchBtn = document.createElement('button');
    launchBtn.type = 'button';
    launchBtn.className = 'mr-vd-playbtn';
    const icons = window.MovieRecordIcons;
    if (icons && typeof icons.svg === 'function') {
      launchBtn.appendChild(icons.svg('play', 16));
    }
    const lbl = document.createElement('span');
    lbl.textContent = l.launchBtn;
    launchBtn.appendChild(lbl);
    launchBtn.addEventListener('click', () => {
      if (window.MovieRecordShell && typeof window.MovieRecordShell.toast === 'function') {
        window.MovieRecordShell.toast(l.launchMsg + work.title, 'info');
      }
    });
    head.append(heading, launchBtn);

    const meta = document.createElement('div');
    meta.className = 'mr-vd-game__meta';
    [
      [l.platformLbl, work.platform || platforms[h % platforms.length]],
      [l.regionLbl, work.region || regions[(h >>> 3) % regions.length]],
      [l.formatLbl, (work.container || 'ROM').toUpperCase()],
    ].forEach(([k, v]) => {
      const st = document.createElement('div');
      st.className = 'mr-vd-game__stat';
      const kl = document.createElement('span');
      kl.className = 'mr-vd-game__stat-lbl';
      kl.textContent = k;
      const vl = document.createElement('span');
      vl.className = 'mr-vd-game__stat-val';
      vl.textContent = String(v);
      st.append(kl, vl);
      meta.appendChild(st);
    });

    const hashWrap = document.createElement('div');
    hashWrap.className = 'mr-vd-game__hashwrap';
    const hashLbl = document.createElement('span');
    hashLbl.className = 'mr-vd-game__stat-lbl';
    hashLbl.textContent = l.hashLbl;
    const hashBox = document.createElement('div');
    hashBox.className = 'mr-mono mr-vd-game__hash';
    hashBox.textContent = work.hash || fakeHexHash(work.id + '|' + (work.rawPath || ''));
    hashWrap.append(hashLbl, hashBox);

    card.append(head, meta, hashWrap);
    return card;
  }

  function buildImageStage(work, l) {
    const box = document.createElement('div');
    box.className = 'mr-vd-image';

    const bar = document.createElement('div');
    bar.className = 'mr-vd-image__toolbar';
    const titleSpan = document.createElement('span');
    titleSpan.className = 'mr-vd-image__name mr-mono';
    titleSpan.textContent = (work.container || 'IMG').toUpperCase() + ' · 3840×2160';

    const btns = document.createElement('div');
    btns.className = 'd-flex gap-1';
    const fitBtn = document.createElement('button');
    fitBtn.type = 'button';
    fitBtn.className = 'btn btn-sm btn-primary';
    fitBtn.textContent = l.imgFitBtn;
    const zoomBtn = document.createElement('button');
    zoomBtn.type = 'button';
    zoomBtn.className = 'btn btn-sm btn-outline-secondary';
    zoomBtn.textContent = l.imgZoomBtn;
    btns.append(fitBtn, zoomBtn);
    bar.append(titleSpan, btns);

    const stage = document.createElement('div');
    stage.className = 'mr-vd-image__stage';
    const svg = buildImagePreviewSvg(work);
    stage.appendChild(svg);

    fitBtn.addEventListener('click', () => {
      svg.classList.remove('is-zoomed');
      fitBtn.className = 'btn btn-sm btn-primary';
      zoomBtn.className = 'btn btn-sm btn-outline-secondary';
    });
    zoomBtn.addEventListener('click', () => {
      svg.classList.add('is-zoomed');
      zoomBtn.className = 'btn btn-sm btn-primary';
      fitBtn.className = 'btn btn-sm btn-outline-secondary';
    });

    const exif = document.createElement('div');
    exif.className = 'mr-vd-image__exif';
    [
      l.imgDims + ' 3840×2160 px',
      l.imgSpace + ' sRGB (8-bit)',
      l.imgCam + ' f/2.8 · 1/250s · ISO 100',
    ].forEach((t) => {
      const sp = document.createElement('span');
      sp.textContent = t;
      exif.appendChild(sp);
    });

    box.append(bar, stage, exif);
    return box;
  }

  function getRelatedWorks(current, allWorks) {
    const others = allWorks.filter((w) => w.id !== current.id);
    const sameType = others.filter((w) => w.mediaType === current.mediaType);
    const diffType = others.filter((w) => w.mediaType !== current.mediaType);
    return sameType.concat(diffType).slice(0, 6);
  }

  function detailUrlFor(id) {
    const base = 'viewer-detail.html?item=' + encodeURIComponent(id);
    return rawFrom ? base + '&from=' + encodeURIComponent(rawFrom) : base;
  }

  function render(main) {
    stopTimer();
    playerState.progress = 0;

    const shell = window.MovieRecordShell;
    const store = window.MovieRecordCatalogStore;
    const lang = shell.prefs.get().language;
    const l = TXT[lang] || TXT.es;

    main.textContent = '';

    const works = store ? store.getWorks() : [];
    const work = works.find((w) => w.id === itemId) || null;

    // Breadcrumbs
    const bc = document.createElement('nav');
    bc.className = 'mr-breadcrumbs';
    bc.setAttribute('aria-label', 'Breadcrumb');
    const homeA = document.createElement('a');
    homeA.href = 'panel.html';
    homeA.textContent = l.crumbHome;
    const sep1 = document.createElement('span');
    sep1.textContent = ' / ';
    const vwA = document.createElement('a');
    vwA.href = backHref;
    vwA.textContent = l.crumbViewer;
    const sep2 = document.createElement('span');
    sep2.textContent = ' / ';
    const cur = document.createElement('span');
    cur.textContent = work ? work.title : itemId || l.notFoundTitle;
    bc.append(homeA, sep1, vwA, sep2, cur);
    main.appendChild(bc);

    if (!work) {
      const emptyCard = document.createElement('section');
      emptyCard.className = 'mr-vd-empty';
      const h1 = document.createElement('h1');
      h1.className = 'mr-vd-empty__title';
      h1.textContent = l.notFoundTitle;
      const p = document.createElement('p');
      p.className = 'mr-vd-empty__sub';
      p.textContent = l.notFoundSub;
      const backBtn = document.createElement('a');
      backBtn.className = 'mr-vd-back';
      backBtn.href = backHref;
      backBtn.textContent = l.back;
      emptyCard.append(h1, p, backBtn);
      main.appendChild(emptyCard);
      return;
    }

    const enriched =
      window.MovieRecordPreviewDrawer && window.MovieRecordPreviewDrawer.enrichDetails
        ? window.MovieRecordPreviewDrawer.enrichDetails(work)
        : {
            genres: [],
            director: '—',
            cast: [],
            rating: '—',
            synopsis: '',
            subtitles: Array.isArray(work.subtitles) ? work.subtitles : [],
          };

    document.title = 'MovieRecord · ' + work.title;

    // Top bar: Back + title + year + rating + genre badges
    const topBar = document.createElement('header');
    topBar.className = 'mr-vd-topbar';

    const backA = document.createElement('a');
    backA.className = 'mr-vd-back';
    backA.href = backHref;
    backA.textContent = l.back;

    const headMain = document.createElement('div');
    headMain.className = 'mr-vd-topbar__main';
    const h1 = document.createElement('h1');
    h1.className = 'mr-vd-title';
    h1.textContent = work.title;

    const badges = document.createElement('div');
    badges.className = 'mr-vd-badges';
    if (work.year) {
      const yBadge = document.createElement('span');
      yBadge.className = 'mr-vd-pill';
      yBadge.textContent = String(work.year);
      badges.appendChild(yBadge);
    }
    if (enriched.rating && enriched.rating !== '—') {
      const rBadge = document.createElement('span');
      rBadge.className = 'mr-vd-pill mr-vd-pill--accent';
      rBadge.textContent = '★ ' + enriched.rating;
      badges.appendChild(rBadge);
    }
    const typeBadge = document.createElement('span');
    typeBadge.className = 'mr-vd-pill mr-vd-pill--info';
    typeBadge.textContent = (l.mediaLabels && l.mediaLabels[work.mediaType]) || work.mediaType;
    badges.appendChild(typeBadge);
    (enriched.genres || []).forEach((g) => {
      const gb = document.createElement('span');
      gb.className = 'mr-vd-pill';
      gb.textContent = g;
      badges.appendChild(gb);
    });

    headMain.append(h1, badges);

    // Active profile Favorite toggle + Shared playlist watched status
    const actionWrap = document.createElement('div');
    actionWrap.className = 'd-flex flex-wrap align-items-center gap-2 ms-auto';

    const { profiles, profile } = getActiveProfileInfo();
    const favList = Array.isArray(profile.favorites) ? profile.favorites : [];
    const isFav = favList.includes(work.id);

    const favBtn = document.createElement('button');
    favBtn.type = 'button';
    favBtn.className = isFav ? 'btn btn-sm btn-warning' : 'btn btn-sm btn-outline-secondary';
    favBtn.setAttribute('aria-pressed', String(isFav));
    favBtn.textContent = isFav ? '★ ' + l.favRemove : '☆ ' + l.favAdd;
    favBtn.addEventListener('click', () => {
      const next = getActiveProfileInfo();
      const target = next.profile;
      target.favorites = Array.isArray(target.favorites) ? target.favorites : [];
      if (target.favorites.includes(work.id)) {
        target.favorites = target.favorites.filter((id) => id !== work.id);
        shell.toast(l.favRemovedToast, 'warn');
      } else {
        target.favorites.push(work.id);
        shell.toast(l.favAddedToast);
      }
      saveJson(PROFILES_KEY, next.profiles);
      render(main);
    });
    actionWrap.appendChild(favBtn);

    const personalWatch = loadJson(PERSONAL_WATCH_KEY, {});
    const pKey = personalWatchKey(profile.id, work.id);
    const isPersonalWatched = !!personalWatch[pKey];
    const sharedMatches = getSharedWatchMatches(work.id);

    if (isPersonalWatched) {
      const pwBadge = document.createElement('span');
      pwBadge.className = 'mr-vd-pill mr-vd-pill--accent';
      pwBadge.textContent = l.watchedPersonalBadge;
      actionWrap.appendChild(pwBadge);
    } else if (sharedMatches.length) {
      const badge = document.createElement('span');
      badge.className = 'mr-vd-pill mr-vd-pill--info';
      badge.textContent = l.watchedInList(sharedMatches[0].playlistName);
      const syncBtn = document.createElement('button');
      syncBtn.type = 'button';
      syncBtn.className = 'btn btn-sm btn-primary';
      syncBtn.textContent = l.markInProfile;
      syncBtn.addEventListener('click', () => {
        const pw = loadJson(PERSONAL_WATCH_KEY, {});
        pw[pKey] = { watched: true, updatedAt: new Date().toISOString() };
        saveJson(PERSONAL_WATCH_KEY, pw);
        shell.toast(l.markedInProfileToast);
        render(main);
      });
      actionWrap.append(badge, syncBtn);
    }

    topBar.append(backA, headMain, actionWrap);
    main.appendChild(topBar);

    // Per-type player stage
    const stageSection = document.createElement('section');
    stageSection.className = 'mr-vd-stage';
    const durationSec = Number(work.durationSec) || 120;
    let stageEl;
    switch (work.mediaType) {
      case 'audio':
        stageEl = buildAudioDeck(work, l, durationSec);
        break;
      case 'game':
      case 'rom':
        stageEl = buildGameCard(work, l);
        break;
      case 'image':
        stageEl = buildImageStage(work, l);
        break;
      case 'movie':
      case 'series':
      case 'anime':
      case 'doc':
      default:
        stageEl = buildVideoStage(work, l, durationSec);
        break;
    }
    stageSection.appendChild(stageEl);
    main.appendChild(stageSection);

    // Full metadata section: synopsis + credits + technical stream table
    const metaGrid = document.createElement('div');
    metaGrid.className = 'mr-vd-meta-grid';

    const descCard = document.createElement('section');
    descCard.className = 'mr-vd-card';
    const synH = document.createElement('h2');
    synH.className = 'mr-vd-card__title';
    synH.textContent = l.synopsisTitle;
    const synP = document.createElement('p');
    synP.className = 'mr-vd-synopsis';
    synP.textContent = enriched.synopsis || '—';
    descCard.append(synH, synP);

    const credits = document.createElement('dl');
    credits.className = 'mr-vd-credits';
    const dirDt = document.createElement('dt');
    dirDt.textContent = l.directorLbl;
    const dirDd = document.createElement('dd');
    dirDd.textContent = enriched.director || '—';
    credits.append(dirDt, dirDd);

    const castDt = document.createElement('dt');
    castDt.textContent = l.castLbl;
    const castDd = document.createElement('dd');
    const castChips = document.createElement('div');
    castChips.className = 'mr-vd-chips';
    (enriched.cast || []).forEach((person) => {
      const chip = document.createElement('span');
      chip.className = 'mr-vd-pill';
      chip.textContent = person;
      castChips.appendChild(chip);
    });
    castDd.appendChild(castChips);
    credits.append(castDt, castDd);

    const genDt = document.createElement('dt');
    genDt.textContent = l.genresLbl;
    const genDd = document.createElement('dd');
    const genChips = document.createElement('div');
    genChips.className = 'mr-vd-chips';
    (enriched.genres || []).forEach((g) => {
      const chip = document.createElement('span');
      chip.className = 'mr-vd-pill mr-vd-pill--accent';
      chip.textContent = g;
      genChips.appendChild(chip);
    });
    genDd.appendChild(genChips);
    credits.append(genDt, genDd);
    descCard.appendChild(credits);

    const techCard = document.createElement('section');
    techCard.className = 'mr-vd-card';
    const techH = document.createElement('h2');
    techH.className = 'mr-vd-card__title';
    techH.textContent = l.techTitle;

    const table = document.createElement('table');
    table.className = 'mr-vd-tech-table';
    const tbody = document.createElement('tbody');
    const rows = [
      [l.dtContainer, work.container || enriched.container || '—', true],
      [l.dtRes, work.resolution || enriched.resolution || '—', true],
      [l.dtVideo, work.videoCodec || enriched.videoCodec || '—', true],
      [l.dtAudio, work.audioCodec || enriched.audioCodec || '—', true],
      [
        l.dtSubs,
        Array.isArray(enriched.subtitles) && enriched.subtitles.length
          ? enriched.subtitles.join(', ')
          : l.noSubs,
        true,
      ],
      [l.dtDuration, formatDuration(work.durationSec || enriched.durationSec), true],
      [l.dtSize, store ? store.formatBytes(work.size || enriched.size) : String(work.size), true],
      [l.dtPath, work.rawPath || enriched.path || '—', true, true],
    ];
    rows.forEach(([k, v, mono, breakAll]) => {
      const tr = document.createElement('tr');
      const th = document.createElement('th');
      th.scope = 'row';
      th.textContent = k;
      const td = document.createElement('td');
      if (mono) td.classList.add('mr-mono');
      if (breakAll) td.classList.add('mr-vd-path');
      td.textContent = String(v);
      tr.append(th, td);
      tbody.appendChild(tr);
    });
    table.appendChild(tbody);
    techCard.append(techH, table);

    metaGrid.append(descCard, techCard);
    main.appendChild(metaGrid);

    // Related items strip
    const related = getRelatedWorks(work, works);
    if (related.length) {
      const relSection = document.createElement('section');
      relSection.className = 'mr-vd-card';
      const relH = document.createElement('h2');
      relH.className = 'mr-vd-card__title';
      relH.textContent = l.relatedTitle;

      const strip = document.createElement('div');
      strip.className = 'mr-vd-related';
      related.forEach((rel) => {
        const card = document.createElement('a');
        card.className = 'mr-vd-rel';
        card.href = detailUrlFor(rel.id);

        const art = document.createElement('div');
        art.className = 'mr-vd-rel__art';
        art.appendChild(buildPosterSvg(rel, 'mr-vd-rel__svg'));

        const body = document.createElement('div');
        body.className = 'mr-vd-rel__body';
        const rt = document.createElement('span');
        rt.className = 'mr-vd-rel__title';
        rt.textContent = rel.title;
        const rm = document.createElement('span');
        rm.className = 'mr-vd-rel__meta';
        rm.textContent = [rel.year, rel.resolution].filter(Boolean).join(' · ');
        body.append(rt, rm);

        card.append(art, body);
        strip.appendChild(card);
      });

      relSection.append(relH, strip);
      main.appendChild(relSection);
    }
  }

  document.addEventListener('DOMContentLoaded', async () => {
    const res = await window.MovieRecordShell.mountShell({ page: 'viewer' });
    if (window.MovieRecordCatalogStore && window.MovieRecordCatalogStore.ensureRuntimeLoaded) {
      await window.MovieRecordCatalogStore.ensureRuntimeLoaded();
    }
    render(res.main);

    window.MovieRecordShell.prefs.subscribe(() => {
      render(res.main);
    });

    window.addEventListener('beforeunload', stopTimer);
  });
})();
