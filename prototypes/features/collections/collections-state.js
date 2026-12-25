/* MovieRecord Prototype Studio — Collections state, storage & filter helpers */
(function () {
  'use strict';
  const C = (window.__MR_COLLECTIONS__ = window.__MR_COLLECTIONS__ || {});

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = String(text);
    return node;
  }

  function defaultFilters() {
    const fb = window.MovieRecordFilterBar;
    let base = null;
    if (fb && typeof fb.createDefaultFilters === 'function') {
      base = Object.assign({}, fb.createDefaultFilters());
    } else {
      base = {
        query: '',
        yearFrom: '',
        yearTo: '',
        genre: [],
        genreMode: 'OR',
        cast: [],
        castMode: 'OR',
        director: [],
        directorMode: 'OR',
        folder: '',
        libraryIds: [],
        language: [],
        languageMode: 'OR',
        subtitle: [],
        subtitleMode: 'OR',
        resolution: [],
        videoCodec: [],
        audioCodec: 'all',
        hdr: 'all',
        platform: [],
        enrichedStatus: 'all',
      };
    }
    delete base.mediaType;
    delete base.unitId;
    if (!Array.isArray(base.cast)) base.cast = base.cast ? [String(base.cast)] : [];
    if (!base.castMode) base.castMode = 'OR';
    if (!Array.isArray(base.director)) base.director = base.director ? [String(base.director)] : [];
    if (!base.directorMode) base.directorMode = 'OR';
    if (base.folder == null) base.folder = '';
    if (!Array.isArray(base.libraryIds)) base.libraryIds = [];
    return base;
  }

  const LIBRARIES_STORAGE_KEY = 'mr.proto.libraries';

  function loadLibraries() {
    try {
      const raw = window.localStorage.getItem(LIBRARIES_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (_e) {
      // ignore
    }
    return [
      { id: 'lib-cinema', name: 'Cine Principal', unitId: 'u-nas-01', mediaTypes: ['movie'] },
      { id: 'lib-series', name: 'Series & TV', unitId: 'u-nas-01', mediaTypes: ['series'] },
      { id: 'lib-anime', name: 'Anime', unitId: 'u-ssd-02', mediaTypes: ['anime'] },
      { id: 'lib-4k', name: 'Archivo 4K UHD', unitId: 'u-nas-01', mediaTypes: ['movie', 'series'] },
    ];
  }

  function seedCollections(ownerRole) {
    return [
      {
        id: 'col-4k-night',
        owner: ownerRole,
        scope: 'mine',
        access: 'rw',
        sharedWith: [],
        tags: ['4K', 'Sci-Fi'],
        name: 'Noche Sci-Fi 4K',
        description: 'Películas y series en 4K para sesión de fin de semana.',
        sourceLibraries: [],
        contentMode: 'refined',
        pinnedIncludes: [],
        pinnedExcludes: [],
        filters: Object.assign(defaultFilters(), { resolution: '4K' }),
        revision: 2,
        snapshotCount: 3,
        snapshotIds: [],
        materializedAt: '2026-12-22T20:15:00Z',
      },
      {
        id: 'col-anime-fav',
        owner: 'curator',
        scope: 'shared',
        access: 'ro',
        sharedWith: [ownerRole],
        tags: ['Anime'],
        name: 'Maratón Anime',
        description: 'Selección compartida de anime dentro de las bibliotecas autorizadas.',
        sourceLibraries: ['lib-anime'],
        contentMode: 'library-1to1',
        pinnedIncludes: [],
        pinnedExcludes: [],
        filters: Object.assign(defaultFilters(), {}),
        revision: 1,
        snapshotCount: 5,
        snapshotIds: [],
        materializedAt: '2026-12-20T18:00:00Z',
      },
      {
        id: 'col-classics-sub',
        owner: 'admin',
        scope: 'public',
        access: 'ro',
        sharedWith: [],
        tags: ['Clásicos', 'Sub ES'],
        name: 'Clásicos con subtítulos ES',
        description: 'Obras anteriores al año 2005 con subtítulos en español.',
        sourceLibraries: [],
        contentMode: 'refined',
        pinnedIncludes: [],
        pinnedExcludes: [],
        filters: Object.assign(defaultFilters(), { yearTo: '2005', subtitle: 'es' }),
        revision: 1,
        snapshotCount: 4,
        snapshotIds: [],
        materializedAt: '2026-12-19T11:30:00Z',
      },
    ];
  }

  function loadCollections(ownerRole) {
    try {
      const raw =
        window.localStorage.getItem(C.STORAGE_KEY) || window.localStorage.getItem(C.LEGACY_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch (_e) {
      // ignore
    }
    const seed = seedCollections(ownerRole);
    saveCollections(seed);
    return seed;
  }

  function saveCollections(list) {
    try {
      const serialized = JSON.stringify(list);
      window.localStorage.setItem(C.STORAGE_KEY, serialized);
      window.localStorage.setItem(C.LEGACY_STORAGE_KEY, serialized);
    } catch (_e) {
      // ignore
    }
  }

  function toStringArray(val) {
    if (Array.isArray(val)) {
      return val
        .map((x) => String(x || '').trim())
        .filter(Boolean);
    }
    if (typeof val === 'string' && val.trim()) {
      return val
        .split(',')
        .map((x) => x.trim())
        .filter(Boolean);
    }
    return [];
  }

  function getEnrichedMeta(w) {
    const drawer = window.MovieRecordPreviewDrawer;
    if (drawer && typeof drawer.enrichDetails === 'function') {
      try {
        return drawer.enrichDetails(w) || {};
      } catch (_e) {
        return {};
      }
    }
    return {};
  }

  function extractPeople(w, field, enriched) {
    const out = [];
    const direct = w && w[field];
    if (Array.isArray(direct)) direct.forEach((v) => out.push(String(v)));
    else if (typeof direct === 'string' && direct.trim()) out.push(direct);
    const eVal = enriched && enriched[field];
    if (Array.isArray(eVal)) eVal.forEach((v) => out.push(String(v)));
    else if (typeof eVal === 'string' && eVal.trim()) out.push(eVal);
    return out
      .join(',')
      .split(/[,;|]/)
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean);
  }

  function stripDriveAndLibPrefix(rawPath, library) {
    let p = String(rawPath || '').replace(/\\/g, '/').trim();
    if (!p) return '';
    // Strip Windows drive letter (e.g. G:/, C:\)
    p = p.replace(/^[A-Za-z]:[/\\]+/, '');
    // Strip /mnt/<drive>/
    p = p.replace(/^\/mnt\/[^/]+\/+/, '');
    // Strip UNC share //server/share/
    p = p.replace(/^\/\/[^/]+\/[^/]+\/+/, '');
    // Strip leading slashes
    p = p.replace(/^\/+/, '');
    // Strip library root path prefix if provided
    if (library && typeof library === 'object') {
      const candidates = [library.rootPath, library.path, library.name].filter(Boolean);
      for (let i = 0; i < candidates.length; i += 1) {
        const prefix = String(candidates[i])
          .replace(/\\/g, '/')
          .replace(/^[A-Za-z]:[/\\]+/, '')
          .replace(/^\/mnt\/[^/]+\/+/, '')
          .replace(/^\/\/[^/]+\/[^/]+\/+/, '')
          .replace(/^\/+|\/+$/g, '');
        if (prefix && p.toLowerCase().startsWith(prefix.toLowerCase() + '/')) {
          p = p.slice(prefix.length + 1);
          break;
        }
      }
    }
    return p;
  }

  function matchWorks(works, rawFilters) {
    const f = Object.assign(defaultFilters(), rawFilters || {});
    const q = String(f.query || '')
      .trim()
      .toLowerCase();
    const yFrom = f.yearFrom ? Number(f.yearFrom) : null;
    const yTo = f.yearTo ? Number(f.yearTo) : null;
    const normalizeMulti = (val) => {
      return toStringArray(val)
        .map((s) => s.toLowerCase())
        .filter((s) => s && s !== 'all');
    };
    const matchMulti = (hay, terms, mode) => {
      if (!terms.length) return true;
      return mode === 'AND' ? terms.every((t) => hay.includes(t)) : terms.some((t) => hay.includes(t));
    };

    const genreTerms = normalizeMulti(f.genre);
    const genreMode = String(f.genreMode || 'OR').toUpperCase() === 'AND' ? 'AND' : 'OR';
    const langTerms = normalizeMulti(f.language);
    const langMode = String(f.languageMode || 'OR').toUpperCase() === 'AND' ? 'AND' : 'OR';
    const subTerms = normalizeMulti(f.subtitle);
    const subMode = String(f.subtitleMode || 'OR').toUpperCase() === 'AND' ? 'AND' : 'OR';
    const resTerms = normalizeMulti(f.resolution);
    const vcTerms = normalizeMulti(f.videoCodec);
    const platTerms = normalizeMulti(f.platform);
    const castTerms = toStringArray(f.cast).map((s) => s.toLowerCase());
    const castMode = String(f.castMode || 'OR').toUpperCase() === 'AND' ? 'AND' : 'OR';
    const dirTerms = toStringArray(f.director).map((s) => s.toLowerCase());
    const dirMode = String(f.directorMode || 'OR').toUpperCase() === 'AND' ? 'AND' : 'OR';
    const folder = String(f.folder || '')
      .trim()
      .replace(/\\/g, '/')
      .toLowerCase();
    const libIds = toStringArray(f.libraryIds);

    return works.filter((w) => {
      if (libIds.length > 0 && w.libraryId && !libIds.includes(w.libraryId)) return false;
      if (resTerms.length > 0) {
        const wRes = String(w.resolution || '').toLowerCase();
        if (!resTerms.some((t) => wRes === t || (t === '4k' && (wRes.includes('4k') || wRes.includes('2160'))) || wRes.includes(t))) {
          return false;
        }
      }
      if (vcTerms.length > 0) {
        const wVc = String(w.videoCodec || '').toLowerCase();
        if (!vcTerms.some((t) => wVc.includes(t) || (t === 'hevc' && wVc.includes('265')) || (t === 'h264' && (wVc.includes('264') || wVc.includes('avc'))))) {
          return false;
        }
      }
      if (f.audioCodec !== 'all' && w.audioCodec !== f.audioCodec) return false;
      if (subTerms.length > 0) {
        const subs = (Array.isArray(w.subtitles) ? w.subtitles : []).map((s) => String(s).toLowerCase()).join(' ');
        if (!matchMulti(subs, subTerms, subMode)) return false;
      }
      if (langTerms.length > 0) {
        const langs = (Array.isArray(w.languages) ? w.languages.join(' ') : String(w.language || '')).toLowerCase();
        if (!matchMulti(langs, langTerms, langMode)) return false;
      }
      if (f.hdr !== 'all') {
        const pathLow = String(w.rawPath || '').toLowerCase();
        if (f.hdr === 'hdr10' && !pathLow.includes('hdr')) return false;
        if (f.hdr === 'dv' && !pathLow.includes('dv') && !pathLow.includes('vision')) return false;
        if (f.hdr === 'sdr' && (pathLow.includes('hdr') || pathLow.includes('vision')))
          return false;
      }
      if (platTerms.length > 0) {
        const pLow = [w.platform || '', w.rawPath || ''].join(' ').toLowerCase();
        if (!platTerms.some((t) => pLow.includes(t))) return false;
      }
      if (yFrom && Number(w.year) < yFrom) return false;
      if (yTo && Number(w.year) > yTo) return false;
      if (folder) {
        const cleanRel = stripDriveAndLibPrefix(w.rawPath || w.relativePath || '', null).toLowerCase();
        if (!cleanRel.includes(folder)) return false;
      }
      if (q) {
        const hay = [w.title, w.name, stripDriveAndLibPrefix(w.rawPath, null), w.year]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (genreTerms.length > 0) {
        const enriched = getEnrichedMeta(w);
        const gHay = [
          w.rawPath || '',
          Array.isArray(w.genres) ? w.genres.join(' ') : w.genre || '',
          Array.isArray(enriched.genres) ? enriched.genres.join(' ') : enriched.genre || '',
        ]
          .join(' ')
          .toLowerCase();
        if (!matchMulti(gHay, genreTerms, genreMode)) return false;
      }
      if (castTerms.length > 0) {
        const enriched = getEnrichedMeta(w);
        const people = extractPeople(w, 'cast', enriched);
        const hay = [people.join(' '), String(w.rawPath || '').toLowerCase()].join(' ');
        const matchedCast =
          castMode === 'AND'
            ? castTerms.every((t) => hay.includes(t))
            : castTerms.some((t) => hay.includes(t));
        if (!matchedCast) return false;
      }
      if (dirTerms.length > 0) {
        const enriched = getEnrichedMeta(w);
        const people = extractPeople(w, 'director', enriched);
        const hay = [
          people.join(' '),
          String(enriched.directors || '').toLowerCase(),
          String(w.rawPath || '').toLowerCase(),
        ].join(' ');
        const matchedDir =
          dirMode === 'AND'
            ? dirTerms.every((t) => hay.includes(t))
            : dirTerms.some((t) => hay.includes(t));
        if (!matchedDir) return false;
      }
      return true;
    });
  }

  function sortNaturally(list) {
    if (window.MovieRecordSorter && typeof window.MovieRecordSorter.sortEntries === 'function') {
      try {
        return window.MovieRecordSorter.sortEntries(list, {
          field: 'name',
          dir: 'asc',
          dirsFirst: true,
        });
      } catch (_e) {
        // fallback below
      }
    }
    return list.slice().sort((a, b) => {
      const ad = a.type === 'dir' ? 0 : 1;
      const bd = b.type === 'dir' ? 0 : 1;
      if (ad !== bd) return ad - bd;
      return String(a.name || '').localeCompare(String(b.name || ''), undefined, {
        numeric: true,
        sensitivity: 'base',
      });
    });
  }

  function isSeasonSegment(seg) {
    return /^(season\s*\d+|temporada\s*\d+|s\d{1,2}|t\d{1,2})$/i.test(String(seg || '').trim());
  }

  function resolveWorkLibrary(w, libMap, libList) {
    if (w && w.libraryId && libMap.has(w.libraryId)) return libMap.get(w.libraryId);
    for (let i = 0; i < libList.length; i += 1) {
      const lib = libList[i];
      if (
        lib &&
        Array.isArray(lib.mediaTypes) &&
        lib.mediaTypes.length > 0 &&
        w.mediaType &&
        lib.mediaTypes.includes(w.mediaType)
      ) {
        return lib;
      }
    }
    return { id: 'lib-general', name: 'General' };
  }

  function buildCollectionHierarchyTree(candidates, libraries) {
    const libList = Array.isArray(libraries) ? libraries : loadLibraries();
    const libMap = new Map();
    libList.forEach((l) => {
      if (l && l.id) libMap.set(l.id, l);
    });

    const rootMap = new Map();

    const getOrCreateChild = (parentMap, key, makeNode) => {
      if (!parentMap.has(key)) {
        const node = makeNode();
        node._childMap = new Map();
        parentMap.set(key, node);
      }
      return parentMap.get(key);
    };

    (Array.isArray(candidates) ? candidates : []).forEach((w) => {
      if (!w) return;
      const lib = resolveWorkLibrary(w, libMap, libList);
      const libNode = getOrCreateChild(rootMap, lib.id, () => ({
        id: 'lib:' + lib.id,
        name: lib.name || lib.id,
        type: 'dir',
        nodeType: 'library',
        libraryId: lib.id,
        libraryName: lib.name || lib.id,
        path: lib.name || lib.id,
        size: 0,
        children: [],
      }));

      const rel = stripDriveAndLibPrefix(w.rawPath || w.relativePath || '', lib);
      const parts = rel.split('/').filter(Boolean);
      const dirParts = parts.length > 1 ? parts.slice(0, -1) : [];

      let parentNode = libNode;
      let accPath = lib.name || lib.id;

      if (dirParts.length >= 2 && isSeasonSegment(dirParts[dirParts.length - 1])) {
        const seriesName = dirParts[dirParts.length - 2];
        const seasonName = dirParts[dirParts.length - 1];
        accPath += '/' + seriesName;
        const seriesNode = getOrCreateChild(parentNode._childMap, 'series:' + seriesName, () => ({
          id: 'series:' + lib.id + '/' + seriesName,
          name: seriesName,
          type: 'dir',
          nodeType: 'series',
          libraryId: lib.id,
          libraryName: lib.name || lib.id,
          path: accPath,
          size: 0,
          children: [],
        }));
        accPath += '/' + seasonName;
        parentNode = getOrCreateChild(seriesNode._childMap, 'season:' + seasonName, () => ({
          id: 'season:' + lib.id + '/' + seriesName + '/' + seasonName,
          name: seasonName,
          type: 'dir',
          nodeType: 'season',
          libraryId: lib.id,
          libraryName: lib.name || lib.id,
          path: accPath,
          size: 0,
          children: [],
        }));
      } else if (dirParts.length >= 1) {
        dirParts.forEach((seg) => {
          accPath += '/' + seg;
          const isSeason = isSeasonSegment(seg);
          const kind = isSeason ? 'season' : 'folder';
          parentNode = getOrCreateChild(parentNode._childMap, kind + ':' + seg, () => ({
            id: kind + ':' + accPath,
            name: seg,
            type: 'dir',
            nodeType: kind,
            libraryId: lib.id,
            libraryName: lib.name || lib.id,
            path: accPath,
            size: 0,
            children: [],
          }));
        });
      }

      const workId = w.id;
      const workNode = {
        id: workId,
        workId,
        name: w.title || w.name || workId,
        type: 'file',
        nodeType: 'work',
        libraryId: lib.id,
        libraryName: lib.name || lib.id,
        year: w.year || '',
        resolution: w.resolution || '',
        size: Number(w.size) || 0,
        path: rel || w.title || workId,
        work: w,
      };
      parentNode._childMap.set('work:' + workId, workNode);
    });

    const finalize = (nodeMap) => {
      const nodes = [];
      nodeMap.forEach((node) => {
        if (node._childMap) {
          node.children = finalize(node._childMap);
          delete node._childMap;
          node.size = node.children.reduce((sum, ch) => sum + (Number(ch.size) || 0), 0);
        }
        nodes.push(node);
      });
      return sortNaturally(nodes);
    };

    return finalize(rootMap);
  }

  function summarizeFilters(filters, L) {
    const f = Object.assign(defaultFilters(), filters || {});
    const modePairs = {
      genre: 'genreMode',
      cast: 'castMode',
      director: 'directorMode',
      language: 'languageMode',
      subtitle: 'subtitleMode',
    };
    const skipKeys = new Set(Object.values(modePairs));
    const parts = [];
    Object.keys(f).forEach((k) => {
      if (skipKeys.has(k)) return;
      const v = f[k];
      if (Array.isArray(v)) {
        if (!v.length) return;
        const mKey = modePairs[k];
        const mSuffix = mKey && v.length >= 2 && f[mKey] ? ' (' + f[mKey] + ')' : '';
        parts.push(k + '=' + v.join(', ') + mSuffix);
        return;
      }
      if (v && v !== 'all') {
        parts.push(k + '=' + v);
      }
    });
    return parts.length ? parts.join(' · ') : L.noActiveFilters;
  }


  function filterByLibraries(works, sourceLibraries, libraries) {
    const srcIds = Array.isArray(sourceLibraries) ? sourceLibraries.filter(Boolean) : [];
    if (!srcIds.length) return works;
    const libList = Array.isArray(libraries) ? libraries : loadLibraries();
    const selectedLibs = libList.filter((l) => l && srcIds.includes(l.id));
    if (!selectedLibs.length) return works;
    return works.filter((w) => {
      if (w.libraryId && srcIds.includes(w.libraryId)) return true;
      return selectedLibs.some((lib) => {
        const unitOk = !lib.unitId || lib.unitId === 'all' || w.unitId === lib.unitId;
        const typeOk =
          !Array.isArray(lib.mediaTypes) ||
          lib.mediaTypes.length === 0 ||
          lib.mediaTypes.includes(w.mediaType);
        return unitOk && typeOk;
      });
    });
  }

  function resolveCollectionWorks(works, col, libraries) {
    const safeCol = col || {};
    const scoped = filterByLibraries(works, safeCol.sourceLibraries, libraries);
    const mode = safeCol.contentMode === 'library-1to1' ? 'library-1to1' : 'refined';
    if (mode === 'library-1to1') {
      return {
        candidates: scoped,
        included: scoped,
        excludedCount: 0,
      };
    }
    const excludes = new Set(Array.isArray(safeCol.pinnedExcludes) ? safeCol.pinnedExcludes : []);
    const includes = new Set(Array.isArray(safeCol.pinnedIncludes) ? safeCol.pinnedIncludes : []);
    const filtered = matchWorks(scoped, safeCol.filters);
    const seen = new Set(filtered.map((w) => w.id));
    const candidates = filtered.slice();
    if (includes.size > 0) {
      scoped.forEach((w) => {
        if (includes.has(w.id) && !seen.has(w.id)) {
          candidates.push(w);
          seen.add(w.id);
        }
      });
    }
    const included = candidates.filter((w) => !excludes.has(w.id));
    const excludedCount = candidates.length - included.length;
    return {
      candidates,
      included,
      excludedCount,
    };
  }

  C.el = el;
  C.defaultFilters = defaultFilters;
  C.loadLibraries = loadLibraries;
  C.seedCollections = seedCollections;
  C.loadCollections = loadCollections;
  C.saveCollections = saveCollections;
  C.matchWorks = matchWorks;
  C.stripDriveAndLibPrefix = stripDriveAndLibPrefix;
  C.buildCollectionHierarchyTree = buildCollectionHierarchyTree;
  C.resolveCollectionWorks = resolveCollectionWorks;
  C.summarizeFilters = summarizeFilters;
})();
