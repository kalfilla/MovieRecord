/* MovieRecord v1.0b — Content Viewer
 * Displays catalog, library, or collection works in Poster Grid or DataGrid List mode.
 * Clicking any poster card or list row navigates directly to viewer-detail.html?item=<id>.
 * Uses MovieRecordFilterBar (default row + collapsible Filtros avanzados) and pagination (10/25/50/100).
 * Zero external CDNs. Strict textContent / createElementNS DOM construction.
 */
(function () {
  'use strict';

  const LIBS_KEY = 'mr.proto.libraries';
  const COLS_KEY = 'mr.proto.collections';
  const PROFILES_KEY = 'mr.proto.viewerProfiles';
  const ACTIVE_PROFILE_KEY = 'mr.proto.activeViewerProfile';
  const PAGE_SIZES = [10, 25, 50, 100];
  const SVG_NS = 'http://www.w3.org/2000/svg';

  const TXT = {
    es: {
      crumbHome: 'Inicio',
      crumb: 'Visor de contenido',
      title: 'Visor de contenido',
      sub: 'Explora bibliotecas publicadas, colecciones y el catálogo completo en cuadrícula de pósters o lista.',
      allCatalogOption: 'Todo el catálogo',
      viewPosters: 'Pósters',
      viewList: 'Lista',
      searchPh: 'Buscar título, actor, códec o ruta…',
      advancedFilters: 'Filtros avanzados',
      resetFilters: 'Limpiar',
      backStorage: '← Volver a Almacenamiento',
      backLibraries: '← Volver a Bibliotecas',
      backCollections: '← Volver a Colecciones',
      collectionBadge: 'Colección',
      profileLbl: 'Perfil',
      quickAll: 'Todos',
      quickFavs: 'Favoritos',
      quickLists: 'Listas',
      empty: 'No hay obras que coincidan con los filtros actuales.',
      showingCount: (n, total) => n + ' de ' + total + ' obras',
      openDetail: 'Ver ficha técnica',
      colTitle: 'Título',
      colType: 'Tipo',
      colYear: 'Año',
      colRes: 'Res.',
      colVideo: 'Vídeo',
      colAudio: 'Audio',
      colSize: 'Tamaño',
      colDuration: 'Duración',
      colActions: 'Acciones',
      dtLibrary: 'Biblioteca',
      rowsPerPage: 'Filas:',
      prev: 'Anterior',
      next: 'Siguiente',
      pageOf: (p, t) => 'Página ' + p + ' de ' + t,
      showingGrid: (f, to, total) => f + '–' + to + ' de ' + total,
      mediaLabels: {
        all: 'Todos',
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
      crumb: 'Content Viewer',
      title: 'Content Viewer',
      sub: 'Browse published libraries, collections, and the full catalog in poster grid or list view.',
      allCatalogOption: 'Full catalog',
      viewPosters: 'Posters',
      viewList: 'List',
      searchPh: 'Search title, cast, codec, or path…',
      advancedFilters: 'Advanced filters',
      resetFilters: 'Clear',
      backStorage: '← Back to Storage',
      backLibraries: '← Back to Libraries',
      backCollections: '← Back to Collections',
      collectionBadge: 'Collection',
      profileLbl: 'Profile',
      quickAll: 'All',
      quickFavs: 'Favorites',
      quickLists: 'Playlists',
      empty: 'No works match the current filters.',
      showingCount: (n, total) => n + ' of ' + total + ' works',
      openDetail: 'Open detail page',
      colTitle: 'Title',
      colType: 'Type',
      colYear: 'Year',
      colRes: 'Res.',
      colVideo: 'Video',
      colAudio: 'Audio',
      colSize: 'Size',
      colDuration: 'Duration',
      colActions: 'Actions',
      dtLibrary: 'Library',
      rowsPerPage: 'Rows:',
      prev: 'Previous',
      next: 'Next',
      pageOf: (p, t) => 'Page ' + p + ' of ' + t,
      showingGrid: (f, to, total) => f + '–' + to + ' of ' + total,
      mediaLabels: {
        all: 'All',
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
      crumb: 'Visor de contingut',
      title: 'Visor de contingut',
      sub: 'Explora biblioteques publicades, col·leccions i el catàleg complet en graella de pòsters o llista.',
      allCatalogOption: 'Tot el catàleg',
      viewPosters: 'Pòsters',
      viewList: 'Llista',
      searchPh: 'Cerca títol, repartiment, còdec o ruta…',
      advancedFilters: 'Filtres avançats',
      resetFilters: 'Neteja',
      backStorage: '← Torna a Emmagatzematge',
      backLibraries: '← Torna a Biblioteques',
      backCollections: '← Torna a Col·leccions',
      collectionBadge: 'Col·lecció',
      profileLbl: 'Perfil',
      quickAll: 'Tots',
      quickFavs: 'Preferits',
      quickLists: 'Llistes',
      empty: 'No hi ha obres que coincideixin amb els filtres actuals.',
      showingCount: (n, total) => n + ' de ' + total + ' obres',
      openDetail: 'Obre la fitxa',
      colTitle: 'Títol',
      colType: 'Tipus',
      colYear: 'Any',
      colRes: 'Res.',
      colVideo: 'Vídeo',
      colAudio: 'Àudio',
      colSize: 'Mida',
      colDuration: 'Durada',
      colActions: 'Accions',
      dtLibrary: 'Biblioteca',
      rowsPerPage: 'Files:',
      prev: 'Anterior',
      next: 'Següent',
      pageOf: (p, t) => 'Pàgina ' + p + ' de ' + t,
      showingGrid: (f, to, total) => f + '–' + to + ' de ' + total,
      mediaLabels: {
        all: 'Tots',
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

  const DEFAULT_LIBS = [
    {
      id: 'LIB-FAM',
      name: 'Familia',
      revision: 14,
      rule: { mediaTypes: ['movie', 'series'], resolution: 'all', unitId: 'all', query: '' },
    },
    {
      id: 'LIB-ANI',
      name: 'Anime 4K',
      revision: 8,
      rule: { mediaTypes: ['anime'], resolution: 'all', unitId: 'all', query: '' },
    },
    {
      id: 'LIB-DOC',
      name: 'Documentales públicos',
      revision: 5,
      rule: { mediaTypes: ['doc'], resolution: 'all', unitId: 'all', query: '' },
    },
  ];

  function loadLibraries() {
    try {
      const raw = window.localStorage.getItem(LIBS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length) return parsed;
      }
    } catch (_e) {
      // ignore
    }
    return DEFAULT_LIBS;
  }

  function loadCollections() {
    try {
      const raw = window.localStorage.getItem(COLS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch (_e) {
      // ignore
    }
    return [];
  }

  function loadViewerProfiles() {
    try {
      const raw = window.localStorage.getItem(PROFILES_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length) return parsed;
      }
    } catch (_e) {
      // ignore
    }
    return [
      { id: 'vp-adult', name: 'Adulto (Principal)', favorites: [], playlists: [] },
      { id: 'vp-kids', name: 'Infantil', favorites: [], playlists: [] },
      { id: 'vp-guest', name: 'Invitado', favorites: [], playlists: [] },
    ];
  }

  function loadActiveProfileId(profiles) {
    try {
      const id = window.localStorage.getItem(ACTIVE_PROFILE_KEY);
      if (id && profiles.some((p) => p.id === id)) return id;
    } catch (_e) {
      // ignore
    }
    return profiles[0] ? profiles[0].id : '';
  }

  function saveActiveProfileId(id) {
    try {
      window.localStorage.setItem(ACTIVE_PROFILE_KEY, id);
    } catch (_e) {
      // ignore
    }
  }

  function formatDuration(sec) {
    if (window.MovieRecordPreviewDrawer && window.MovieRecordPreviewDrawer.formatDuration) {
      return window.MovieRecordPreviewDrawer.formatDuration(sec);
    }
    const n = Number(sec);
    if (!Number.isFinite(n) || n <= 0) return '—';
    const h = Math.floor(n / 3600);
    const m = Math.floor((n % 3600) / 60);
    const s = Math.floor(n % 60);
    if (h > 0) return h + 'h ' + String(m).padStart(2, '0') + 'm';
    return m + ':' + String(s).padStart(2, '0');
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

  function buildPosterSvg(work) {
    const h = hashSeed(work.id + '|' + work.title);
    const chartTokens = [
      'var(--mr-chart-1)',
      'var(--mr-chart-2)',
      'var(--mr-chart-3)',
      'var(--mr-chart-4)',
      'var(--mr-chart-5)',
      'var(--mr-chart-6)',
    ];
    const c1 = chartTokens[h % chartTokens.length];
    const c2 = chartTokens[(h >>> 3) % chartTokens.length];
    const gradId = 'mr-pg-' + (h & 0xffffff).toString(16);
    const radId = 'mr-pr-' + ((h >>> 4) & 0xffffff).toString(16);

    const svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('viewBox', '0 0 200 300');
    svg.setAttribute('class', 'mr-vw-poster__svg');
    svg.setAttribute('aria-hidden', 'true');

    const defs = document.createElementNS(SVG_NS, 'defs');

    const lg = document.createElementNS(SVG_NS, 'linearGradient');
    lg.setAttribute('id', gradId);
    lg.setAttribute('x1', String((h % 2) * 100) + '%');
    lg.setAttribute('y1', '0%');
    lg.setAttribute('x2', String(((h + 1) % 2) * 100) + '%');
    lg.setAttribute('y2', '100%');

    const s1 = document.createElementNS(SVG_NS, 'stop');
    s1.setAttribute('offset', '0%');
    s1.setAttribute('stop-color', 'var(--mr-surface-sunken)');
    const s2 = document.createElementNS(SVG_NS, 'stop');
    s2.setAttribute('offset', '65%');
    s2.setAttribute('stop-color', 'var(--mr-surface-raised)');
    const s3 = document.createElementNS(SVG_NS, 'stop');
    s3.setAttribute('offset', '100%');
    s3.setAttribute('stop-color', c1);
    s3.setAttribute('stop-opacity', '0.32');
    lg.append(s1, s2, s3);

    const rg = document.createElementNS(SVG_NS, 'radialGradient');
    rg.setAttribute('id', radId);
    rg.setAttribute('cx', String(25 + (h % 55)) + '%');
    rg.setAttribute('cy', String(20 + ((h >>> 5) % 45)) + '%');
    rg.setAttribute('r', '65%');
    const rs1 = document.createElementNS(SVG_NS, 'stop');
    rs1.setAttribute('offset', '0%');
    rs1.setAttribute('stop-color', c2);
    rs1.setAttribute('stop-opacity', '0.42');
    const rs2 = document.createElementNS(SVG_NS, 'stop');
    rs2.setAttribute('offset', '100%');
    rs2.setAttribute('stop-color', c2);
    rs2.setAttribute('stop-opacity', '0');
    rg.append(rs1, rs2);

    defs.append(lg, rg);
    svg.appendChild(defs);

    const bg = document.createElementNS(SVG_NS, 'rect');
    bg.setAttribute('width', '200');
    bg.setAttribute('height', '300');
    bg.setAttribute('fill', 'url(#' + gradId + ')');
    svg.appendChild(bg);

    const glow = document.createElementNS(SVG_NS, 'rect');
    glow.setAttribute('width', '200');
    glow.setAttribute('height', '300');
    glow.setAttribute('fill', 'url(#' + radId + ')');
    svg.appendChild(glow);

    const cx = 60 + (h % 80);
    const cy = 95 + ((h >>> 6) % 70);
    const r = 34 + ((h >>> 8) % 28);
    const ring = document.createElementNS(SVG_NS, 'circle');
    ring.setAttribute('cx', String(cx));
    ring.setAttribute('cy', String(cy));
    ring.setAttribute('r', String(r));
    ring.setAttribute('fill', 'none');
    ring.setAttribute('stroke', c1);
    ring.setAttribute('stroke-opacity', '0.45');
    ring.setAttribute('stroke-width', '1.5');
    svg.appendChild(ring);

    const line = document.createElementNS(SVG_NS, 'line');
    line.setAttribute('x1', '18');
    line.setAttribute('y1', String(220 - (h % 35)));
    line.setAttribute('x2', '182');
    line.setAttribute('y2', String(190 + ((h >>> 2) % 40)));
    line.setAttribute('stroke', c2);
    line.setAttribute('stroke-opacity', '0.35');
    line.setAttribute('stroke-width', '1.25');
    svg.appendChild(line);

    const monogram = document.createElementNS(SVG_NS, 'text');
    monogram.setAttribute('x', '100');
    monogram.setAttribute('y', '165');
    monogram.setAttribute('text-anchor', 'middle');
    monogram.setAttribute('font-family', 'var(--mr-font-display)');
    monogram.setAttribute('font-size', '44');
    monogram.setAttribute('fill', 'var(--mr-text)');
    monogram.setAttribute('fill-opacity', '0.82');
    monogram.setAttribute('letter-spacing', '3');
    monogram.textContent = initialsOf(work.title);
    svg.appendChild(monogram);

    const resTag = document.createElementNS(SVG_NS, 'text');
    resTag.setAttribute('x', '100');
    resTag.setAttribute('y', '264');
    resTag.setAttribute('text-anchor', 'middle');
    resTag.setAttribute('font-family', 'var(--mr-font-mono)');
    resTag.setAttribute('font-size', '12');
    resTag.setAttribute('fill', 'var(--mr-text-muted)');
    resTag.textContent =
      (work.resolution || work.container || '').toUpperCase() +
      (work.videoCodec ? ' · ' + work.videoCodec.toUpperCase() : '');
    svg.appendChild(resTag);

    return svg;
  }

  const params = new URLSearchParams(window.location.search);
  const initialCollection = params.get('collection') || '';
  const initialLib = params.get('library') || '__all__';
  const initialSource = params.get('source') || '';
  const initialItem = params.get('item') || '';

  const defaultFilters =
    window.MovieRecordFilterBar && window.MovieRecordFilterBar.createDefaultFilters
      ? window.MovieRecordFilterBar.createDefaultFilters()
      : {
          query: '',
          mediaType: 'all',
          unitId: 'all',
          yearFrom: '',
          yearTo: '',
          genre: '',
          cast: '',
          director: '',
          language: 'all',
          subtitle: 'all',
          resolution: 'all',
          videoCodec: 'all',
          audioCodec: 'all',
          hdr: 'all',
          platform: 'all',
          enrichedStatus: 'all',
        };

  const initialProfiles = loadViewerProfiles();

  const state = {
    libs: loadLibraries(),
    cols: loadCollections(),
    profiles: initialProfiles,
    activeProfileId: loadActiveProfileId(initialProfiles),
    quickScope: 'all', // 'all' | 'favorites' | 'playlists'
    selectedColId: initialCollection,
    selectedLibId: initialLib,
    sourceParam: initialSource,
    viewMode: 'posters', // 'posters' | 'list'
    filters: defaultFilters,
    advancedOpen: false,
    page: 1,
    pageSize: 25,
  };

  function getActiveProfile() {
    return state.profiles.find((p) => p.id === state.activeProfileId) || state.profiles[0] || null;
  }

  function getActiveCollection() {
    if (!state.selectedColId) return null;
    return (
      state.cols.find((c) => c.id === state.selectedColId) || {
        id: state.selectedColId,
        name: state.selectedColId,
        items: [],
      }
    );
  }

  function getActiveLibrary() {
    if (!state.selectedLibId || state.selectedLibId === '__all__') return null;
    return state.libs.find((lb) => lb.id === state.selectedLibId) || null;
  }

  function getBaseWorks() {
    const store = window.MovieRecordCatalogStore;
    if (!store) return [];
    const activeCol = getActiveCollection();
    if (activeCol && Array.isArray(activeCol.items) && activeCol.items.length) {
      const idSet = new Set(activeCol.items);
      return store.getWorks().filter((w) => idSet.has(w.id));
    }
    const activeLib = getActiveLibrary();
    if (activeLib && activeLib.rule) {
      return store.evaluateLibrary(activeLib.rule).works;
    }
    return store.getWorks();
  }

  function getAvailableUnits(works) {
    const seen = new Map();
    works.forEach((w) => {
      if (w.unitId && !seen.has(w.unitId)) {
        seen.set(w.unitId, { id: w.unitId, name: w.unitId });
      }
    });
    return Array.from(seen.values()).sort((a, b) => a.name.localeCompare(b.name));
  }

  function getEnriched(work) {
    if (window.MovieRecordPreviewDrawer && window.MovieRecordPreviewDrawer.enrichDetails) {
      return window.MovieRecordPreviewDrawer.enrichDetails(work);
    }
    return { genres: [], director: '', cast: [] };
  }

  function matchesFilterBar(work, f) {
    const mt = work.mediaType === 'rom' ? 'game' : work.mediaType;
    if (f.mediaType && f.mediaType !== 'all' && mt !== f.mediaType) return false;
    if (f.unitId && f.unitId !== 'all' && work.unitId !== f.unitId) return false;

    const yearNum = Number(work.year);
    if (f.yearFrom) {
      const yf = Number(f.yearFrom);
      if (Number.isFinite(yf) && (!Number.isFinite(yearNum) || yearNum < yf)) return false;
    }
    if (f.yearTo) {
      const yt = Number(f.yearTo);
      if (Number.isFinite(yt) && (!Number.isFinite(yearNum) || yearNum > yt)) return false;
    }

    if (f.resolution && f.resolution !== 'all') {
      const res = String(work.resolution || '').toLowerCase();
      const target = String(f.resolution).toLowerCase();
      if (target === '4k') {
        if (!res.includes('4k') && !res.includes('2160')) return false;
      } else if (!res.includes(target)) {
        return false;
      }
    }

    if (f.videoCodec && f.videoCodec !== 'all') {
      const vc = String(work.videoCodec || '').toLowerCase();
      const target = String(f.videoCodec).toLowerCase();
      if (target === 'hevc') {
        if (!vc.includes('hevc') && !vc.includes('265')) return false;
      } else if (target === 'h264') {
        if (!vc.includes('264') && !vc.includes('avc')) return false;
      } else if (!vc.includes(target)) {
        return false;
      }
    }

    if (f.subtitle && f.subtitle !== 'all') {
      const subs = Array.isArray(work.subtitles)
        ? work.subtitles.map((s) => String(s).toLowerCase())
        : [];
      if (!subs.some((s) => s.includes(f.subtitle.toLowerCase()))) return false;
    }

    if (f.language && f.language !== 'all') {
      const pathAndAudio = (
        String(work.rawPath || '') +
        ' ' +
        String(work.audioCodec || '') +
        ' ' +
        (Array.isArray(work.languages) ? work.languages.join(' ') : '')
      ).toLowerCase();
      if (Array.isArray(work.languages) && work.languages.length) {
        if (!work.languages.some((lg) => String(lg).toLowerCase().includes(f.language))) {
          return false;
        }
      } else if (!pathAndAudio.includes(f.language.toLowerCase())) {
        // Fallback deterministic check so filter remains testable on synthetic rows
        const langs = ['es', 'en', 'ja', 'ca'];
        const assigned = langs[hashSeed('lang|' + work.id) % langs.length];
        if (assigned !== f.language.toLowerCase()) return false;
      }
    }

    if (f.hdr && f.hdr !== 'all') {
      const p = String(work.rawPath || '').toLowerCase();
      const target = f.hdr.toLowerCase();
      if (target === 'hdr10' && !p.includes('hdr')) return false;
      if (target === 'dv' && !p.includes('dv') && !p.includes('dolby')) return false;
      if (target === 'sdr' && (p.includes('hdr') || p.includes('dv') || p.includes('dolby'))) {
        return false;
      }
    }

    if (f.platform && f.platform !== 'all') {
      const plat = String(work.platform || '').toUpperCase();
      const target = String(f.platform).toUpperCase();
      if (mt !== 'game') return false;
      if (plat && plat !== target) return false;
      if (!plat) {
        const platforms = ['SNES', 'NES', 'GBA', 'N64', 'PS1'];
        if (platforms[hashSeed('game|' + work.id) % platforms.length] !== target) return false;
      }
    }

    if (f.enrichedStatus && f.enrichedStatus !== 'all') {
      const statuses = ['matched', 'pending', 'manual'];
      const st = work.enrichedStatus || statuses[hashSeed('enr|' + work.id) % statuses.length];
      if (st !== f.enrichedStatus) return false;
    }

    const q = String(f.query || '')
      .trim()
      .toLowerCase();
    const gQ = String(f.genre || '')
      .trim()
      .toLowerCase();
    const cQ = String(f.cast || '')
      .trim()
      .toLowerCase();
    const dQ = String(f.director || '')
      .trim()
      .toLowerCase();

    if (q || gQ || cQ || dQ) {
      const enr = getEnriched(work);
      const genresStr = (enr.genres || []).join(' ').toLowerCase();
      const castStr = (enr.cast || []).join(' ').toLowerCase();
      const dirStr = String(enr.director || '').toLowerCase();

      if (gQ && !genresStr.includes(gQ)) return false;
      if (cQ && !castStr.includes(cQ)) return false;
      if (dQ && !dirStr.includes(dQ)) return false;

      if (q) {
        const hay = [
          work.title,
          work.rawPath,
          work.videoCodec,
          work.audioCodec,
          work.resolution,
          genresStr,
          castStr,
          dirStr,
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
    }

    return true;
  }

  function getFilteredWorks() {
    let base = getBaseWorks();
    const activeProfile = getActiveProfile();
    if (activeProfile && state.quickScope === 'favorites') {
      const favSet = new Set(Array.isArray(activeProfile.favorites) ? activeProfile.favorites : []);
      base = base.filter((w) => favSet.has(w.id));
    } else if (activeProfile && state.quickScope === 'playlists') {
      const plSet = new Set();
      (Array.isArray(activeProfile.playlists) ? activeProfile.playlists : []).forEach((pl) => {
        (Array.isArray(pl.items) ? pl.items : []).forEach((it) => {
          if (it && it.workId) plSet.add(it.workId);
        });
      });
      base = base.filter((w) => plSet.has(w.id));
    }
    return base.filter((w) => matchesFilterBar(w, state.filters));
  }

  function getBackLinkInfo(l) {
    if (state.selectedColId || params.get('collection')) {
      return { href: 'collections.html', label: l.backCollections };
    }
    if (state.sourceParam === 'storage') {
      return { href: 'storage.html', label: l.backStorage };
    }
    if (getActiveLibrary() || params.get('library')) {
      return { href: 'libraries.html', label: l.backLibraries };
    }
    return null;
  }

  function buildFromParam() {
    const qp = new URLSearchParams();
    if (state.selectedColId) {
      qp.set('collection', state.selectedColId);
    } else if (state.selectedLibId && state.selectedLibId !== '__all__') {
      qp.set('library', state.selectedLibId);
    } else if (state.sourceParam === 'storage') {
      qp.set('source', 'storage');
    }
    const qs = qp.toString();
    return qs ? 'viewer.html?' + qs : '';
  }

  function detailUrlFor(workId) {
    const base = 'viewer-detail.html?item=' + encodeURIComponent(workId);
    const from = buildFromParam();
    return from ? base + '&from=' + encodeURIComponent(from) : base;
  }

  function buildGridPaginationBar(total, totalPages, startIdx, l, onChange) {
    const footer = document.createElement('div');
    footer.className = 'mr-dg__footer mr-vw-pager';

    const left = document.createElement('div');
    left.className = 'd-flex flex-wrap align-items-center gap-3';

    const sizeWrap = document.createElement('label');
    sizeWrap.className = 'mr-dg__pagesize';
    sizeWrap.appendChild(document.createTextNode(l.rowsPerPage));
    const sizeSel = document.createElement('select');
    sizeSel.className = 'form-select form-select-sm';
    sizeSel.setAttribute('aria-label', l.rowsPerPage);
    PAGE_SIZES.forEach((n) => {
      const o = document.createElement('option');
      o.value = String(n);
      o.textContent = String(n);
      if (state.pageSize === n) o.selected = true;
      sizeSel.appendChild(o);
    });
    sizeSel.addEventListener('change', () => {
      state.pageSize = Number(sizeSel.value) || 25;
      state.page = 1;
      onChange();
    });
    sizeWrap.appendChild(sizeSel);

    const range = document.createElement('span');
    range.className = 'mr-vw-stats';
    range.textContent = total
      ? l.showingGrid(startIdx + 1, Math.min(startIdx + state.pageSize, total), total)
      : '0';

    left.append(sizeWrap, range);

    const pager = document.createElement('div');
    pager.className = 'mr-dg__pager';

    const prevBtn = document.createElement('button');
    prevBtn.type = 'button';
    prevBtn.className = 'btn btn-sm btn-outline-secondary';
    prevBtn.textContent = l.prev;
    prevBtn.disabled = state.page <= 1;
    prevBtn.addEventListener('click', () => {
      state.page = Math.max(1, state.page - 1);
      onChange();
    });

    const info = document.createElement('span');
    info.textContent = l.pageOf(state.page, totalPages);

    const nextBtn = document.createElement('button');
    nextBtn.type = 'button';
    nextBtn.className = 'btn btn-sm btn-outline-secondary';
    nextBtn.textContent = l.next;
    nextBtn.disabled = state.page >= totalPages;
    nextBtn.addEventListener('click', () => {
      state.page = Math.min(totalPages, state.page + 1);
      onChange();
    });

    pager.append(prevBtn, info, nextBtn);
    footer.append(left, pager);
    return footer;
  }

  function renderPosterGrid(host, works, l, main) {
    if (!works.length) {
      const empty = document.createElement('div');
      empty.className = 'mr-vw-empty';
      empty.textContent = l.empty;
      host.appendChild(empty);
      return;
    }

    const total = works.length;
    const totalPages = Math.max(1, Math.ceil(total / state.pageSize));
    if (state.page > totalPages) state.page = totalPages;
    if (state.page < 1) state.page = 1;
    const startIdx = (state.page - 1) * state.pageSize;
    const slice = works.slice(startIdx, startIdx + state.pageSize);

    const grid = document.createElement('div');
    grid.className = 'mr-vw-grid';

    slice.forEach((w) => {
      const card = document.createElement('a');
      card.href = detailUrlFor(w.id);
      card.className = 'mr-vw-poster';
      card.setAttribute('aria-label', w.title + ' (' + w.year + ')');

      const art = document.createElement('div');
      art.className = 'mr-vw-poster__art';
      art.appendChild(buildPosterSvg(w));

      const typeBadge = document.createElement('span');
      typeBadge.className = 'mr-vw-poster__type';
      typeBadge.textContent = (l.mediaLabels && l.mediaLabels[w.mediaType]) || w.mediaType;
      const yearBadge = document.createElement('span');
      yearBadge.className = 'mr-vw-poster__year';
      yearBadge.textContent = String(w.year);
      art.append(typeBadge, yearBadge);

      const body = document.createElement('div');
      body.className = 'mr-vw-poster__body';
      const tEl = document.createElement('h3');
      tEl.className = 'mr-vw-poster__title';
      tEl.textContent = w.title;

      const pills = document.createElement('div');
      pills.className = 'mr-vw-pills';
      if (w.resolution) {
        const rp = document.createElement('span');
        rp.className = 'mr-vw-pill mr-vw-pill--accent';
        rp.textContent = w.resolution;
        pills.appendChild(rp);
      }
      if (w.videoCodec) {
        const vp = document.createElement('span');
        vp.className = 'mr-vw-pill';
        vp.textContent = w.videoCodec;
        pills.appendChild(vp);
      }
      if (w.audioCodec) {
        const ap = document.createElement('span');
        ap.className = 'mr-vw-pill mr-vw-pill--info';
        ap.textContent = w.audioCodec;
        pills.appendChild(ap);
      }
      body.append(tEl, pills);
      card.append(art, body);
      grid.appendChild(card);
    });

    host.appendChild(grid);
    host.appendChild(
      buildGridPaginationBar(total, totalPages, startIdx, l, () => {
        render(main);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }),
    );
  }

  function renderListGrid(host, works, l, main) {
    const store = window.MovieRecordCatalogStore;
    const dg = window.MovieRecordDataGrid;
    if (!dg || typeof dg.create !== 'function') {
      renderPosterGrid(host, works, l, main);
      return;
    }

    const icons = window.MovieRecordIcons;
    const columns = [
      { key: 'title', label: l.colTitle },
      {
        key: 'mediaType',
        label: l.colType,
        render: (r) => (l.mediaLabels && l.mediaLabels[r.mediaType]) || r.mediaType,
      },
      { key: 'year', label: l.colYear, align: 'end', mono: true },
      { key: 'resolution', label: l.colRes, mono: true, render: (r) => r.resolution || '—' },
      { key: 'videoCodec', label: l.colVideo, mono: true, render: (r) => r.videoCodec || '—' },
      { key: 'audioCodec', label: l.colAudio, mono: true, render: (r) => r.audioCodec || '—' },
      {
        key: 'durationSec',
        label: l.colDuration,
        align: 'end',
        mono: true,
        sortValue: (r) => Number(r.durationSec) || 0,
        render: (r) => formatDuration(r.durationSec),
      },
      {
        key: 'size',
        label: l.colSize,
        align: 'end',
        mono: true,
        sortValue: (r) => Number(r.size) || 0,
        render: (r) => (store ? store.formatBytes(r.size) : String(r.size)),
      },
      {
        key: '_actions',
        label: l.colActions,
        sortable: false,
        align: 'end',
        render: (r) => {
          const wrap = document.createElement('div');
          wrap.className = 'mr-vw-row-actions';
          const href = detailUrlFor(r.id);
          if (icons && typeof icons.link === 'function') {
            wrap.appendChild(
              icons.link({
                icon: 'eye',
                href,
                label: l.openDetail,
              }),
            );
          } else {
            const a = document.createElement('a');
            a.href = href;
            a.className = 'btn btn-sm btn-outline-secondary';
            a.setAttribute('aria-label', l.openDetail);
            a.title = l.openDetail;
            a.textContent = '→';
            wrap.appendChild(a);
          }
          return wrap;
        },
      },
    ];

    dg.create(host, {
      rows: works,
      pageSize: state.pageSize,
      showSearch: false,
      sortKey: 'title',
      sortDir: 'asc',
      getRowId: (r) => r.id,
      labels: {
        empty: l.empty,
        rowsPerPage: l.rowsPerPage,
        prev: l.prev,
        next: l.next,
        pageOf: l.pageOf,
        showing: l.showingGrid,
      },
      onRowClick: (row) => {
        window.location.href = detailUrlFor(row.id);
      },
      columns,
    });
  }

  function renderResults(contentHost, statsEl, l, main) {
    const baseWorks = getBaseWorks();
    const filteredWorks = getFilteredWorks();
    if (statsEl) {
      statsEl.textContent = l.showingCount(filteredWorks.length, baseWorks.length);
    }
    if (!contentHost) return;
    contentHost.textContent = '';
    if (state.viewMode === 'list') {
      renderListGrid(contentHost, filteredWorks, l, main);
    } else {
      renderPosterGrid(contentHost, filteredWorks, l, main);
    }
  }

  function render(main) {
    const shell = window.MovieRecordShell;
    const lang = shell.prefs.get().language;
    const l = TXT[lang] || TXT.es;

    main.textContent = '';

    const bc = document.createElement('nav');
    bc.className = 'mr-breadcrumbs';
    bc.setAttribute('aria-label', 'Breadcrumb');
    const homeA = document.createElement('a');
    homeA.href = 'panel.html';
    homeA.textContent = l.crumbHome;
    const sep = document.createElement('span');
    sep.textContent = ' / ';
    const cur = document.createElement('span');
    cur.textContent = l.crumb;
    bc.append(homeA, sep, cur);
    main.appendChild(bc);

    const head = document.createElement('div');
    head.className = 'mr-page-head';
    const hLeft = document.createElement('div');
    const h1 = document.createElement('h1');
    h1.className = 'mr-page-head__title';
    h1.textContent = l.title;
    const sub = document.createElement('p');
    sub.className = 'mr-page-head__sub';
    sub.textContent = l.sub;
    hLeft.append(h1, sub);

    const hRight = document.createElement('div');
    hRight.className = 'd-flex flex-wrap align-items-center gap-2';

    const profileSel = document.createElement('select');
    profileSel.className = 'form-select form-select-sm';
    profileSel.style.width = 'auto';
    profileSel.setAttribute('aria-label', l.profileLbl);
    state.profiles.forEach((p) => {
      const o = document.createElement('option');
      o.value = p.id;
      o.textContent = p.name;
      if (p.id === state.activeProfileId) o.selected = true;
      profileSel.appendChild(o);
    });
    profileSel.addEventListener('change', () => {
      state.activeProfileId = profileSel.value;
      saveActiveProfileId(state.activeProfileId);
      state.page = 1;
      render(main);
    });
    hRight.appendChild(profileSel);

    const activeCol = getActiveCollection();
    if (activeCol) {
      const colBadge = document.createElement('span');
      colBadge.className = 'mr-vw-pill mr-vw-pill--accent';
      colBadge.textContent = l.collectionBadge + ': ' + activeCol.name;
      hRight.appendChild(colBadge);
    }
    const backInfo = getBackLinkInfo(l);
    if (backInfo) {
      const backA = document.createElement('a');
      backA.className = 'mr-vw-back';
      backA.href = backInfo.href;
      backA.textContent = backInfo.label;
      hRight.appendChild(backA);
    }
    head.append(hLeft, hRight);
    main.appendChild(head);

    const card = document.createElement('section');
    card.className = 'mr-vw-card';

    // Top controls row: Library selector + count + View toggle
    const controls = document.createElement('div');
    controls.className = 'mr-vw-controls';

    const libSel = document.createElement('select');
    libSel.className = 'form-select form-select-sm mr-vw-select';
    libSel.setAttribute('aria-label', l.dtLibrary);
    const allOpt = document.createElement('option');
    allOpt.value = '__all__';
    allOpt.textContent = l.allCatalogOption;
    if (state.selectedLibId === '__all__') allOpt.selected = true;
    libSel.appendChild(allOpt);
    state.libs.forEach((lb) => {
      const o = document.createElement('option');
      o.value = lb.id;
      o.textContent = lb.name + (lb.revision ? ' (Rev #' + lb.revision + ')' : '');
      if (state.selectedLibId === lb.id) o.selected = true;
      libSel.appendChild(o);
    });
    libSel.addEventListener('change', () => {
      state.selectedLibId = libSel.value;
      state.selectedColId = '';
      state.page = 1;
      render(main);
    });

    const stats = document.createElement('span');
    stats.className = 'mr-vw-stats';

    const viewToggle = document.createElement('div');
    viewToggle.className = 'mr-vw-viewtoggle';
    viewToggle.setAttribute('role', 'group');
    [
      ['posters', l.viewPosters],
      ['list', l.viewList],
    ].forEach(([mode, label]) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'mr-vw-viewbtn';
      btn.setAttribute('aria-pressed', String(state.viewMode === mode));
      btn.textContent = label;
      btn.addEventListener('click', () => {
        state.viewMode = mode;
        render(main);
      });
      viewToggle.appendChild(btn);
    });

    controls.append(libSel, stats, viewToggle);

    const quickRow = document.createElement('div');
    quickRow.className = 'd-flex flex-wrap align-items-center gap-1 mt-2';
    quickRow.setAttribute('role', 'group');
    [
      ['all', l.quickAll],
      ['favorites', l.quickFavs],
      ['playlists', l.quickLists],
    ].forEach(([scope, label]) => {
      const pill = document.createElement('button');
      pill.type = 'button';
      pill.className =
        state.quickScope === scope ? 'btn btn-sm btn-primary' : 'btn btn-sm btn-outline-secondary';
      pill.setAttribute('aria-pressed', String(state.quickScope === scope));
      pill.textContent = label;
      pill.addEventListener('click', () => {
        state.quickScope = scope;
        state.page = 1;
        render(main);
      });
      quickRow.appendChild(pill);
    });

    card.append(controls, quickRow);

    // FilterBar host (default row + collapsible Filtros avanzados)
    const fbHost = document.createElement('div');
    fbHost.className = 'mr-vw-fb-host';
    card.appendChild(fbHost);

    // Results host (updated live on FilterBar changes without losing input focus)
    const contentHost = document.createElement('div');
    card.appendChild(contentHost);
    main.appendChild(card);

    const units = getAvailableUnits(getBaseWorks());
    if (window.MovieRecordFilterBar && typeof window.MovieRecordFilterBar.render === 'function') {
      window.MovieRecordFilterBar.render(fbHost, {
        idPrefix: 'mr-vw-fb',
        value: state.filters,
        advancedOpen: state.advancedOpen,
        units,
        searchPlaceholder: l.searchPh,
        advancedLabel: l.advancedFilters,
        resetLabel: l.resetFilters,
        onToggleAdvanced: (open) => {
          state.advancedOpen = open;
        },
        onChange: (nextFilters, advOpen) => {
          state.filters = nextFilters;
          state.advancedOpen = advOpen;
          state.page = 1;
          renderResults(contentHost, stats, l, main);
        },
      });
    }

    renderResults(contentHost, stats, l, main);
  }

  document.addEventListener('DOMContentLoaded', async () => {
    if (initialItem) {
      window.location.replace(detailUrlFor(initialItem));
      return;
    }

    const res = await window.MovieRecordShell.mountShell({ page: 'viewer' });
    if (window.MovieRecordCatalogStore && window.MovieRecordCatalogStore.ensureRuntimeLoaded) {
      await window.MovieRecordCatalogStore.ensureRuntimeLoaded();
    }
    state.libs = loadLibraries();
    if (state.selectedLibId !== '__all__' && !getActiveLibrary()) {
      state.selectedLibId = '__all__';
    }
    render(res.main);

    document.addEventListener('mr:catalog-change', () => {
      state.page = 1;
      render(res.main);
    });

    window.MovieRecordShell.prefs.subscribe(() => {
      render(res.main);
    });
  });
})();
