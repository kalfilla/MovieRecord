/* MovieRecord Prototype Studio v5 — Shared Synthetic Catalog Store
 * Supports ALL 3 runtime JSON shapes (loaded ONLY in browser memory — never read from disk in repo):
 *   1. Legacy flat array of path strings: ["E:\\peliculas\\...", ...]
 *   2. Flat array of entry objects: [{ path, size, lastWriteUtc?, ext?, root? }, ...]
 *   3. Envelope schemaVersion 2: { schemaVersion: 2, roots: [...], files: [...], probeSamples?: [...] }
 * Reuses the proven flat-path parser, FNV-1a deterministic size estimator, tree builder,
 * and binary slice-and-dice treemap layout from storage-explorer.js.
 */
(function (global) {
  'use strict';

  const STORAGE_KEY = 'mr.proto.catalog.v1';

  const SYNTHETIC_ENTRIES = [
    {
      path: 'E:\\peliculas\\Ciencia Ficcion\\Dune Parte Dos (2024)\\Dune.Parte.Dos.2024.2160p.HDR.mkv',
      size: 25805000000,
    },
    {
      path: 'E:\\peliculas\\Ciencia Ficcion\\Dune Parte Dos (2024)\\Dune.Parte.Dos.2024.es.srt',
      size: 128000,
    },
    {
      path: 'E:\\peliculas\\Ciencia Ficcion\\Blade Runner 2049 (2017)\\BR2049.2160p.HEVC.mkv',
      size: 32715000000,
    },
    {
      path: 'E:\\peliculas\\Ciencia Ficcion\\Interstellar (2014)\\Interstellar.1080p.BD.mkv',
      size: 14200000000,
    },
    {
      path: 'E:\\peliculas\\Clasicos\\El Padrino (1972)\\El.Padrino.1972.1080p.mkv',
      size: 14920000000,
    },
    {
      path: 'E:\\peliculas\\Clasicos\\El Padrino II (1974)\\El.Padrino.II.1974.1080p.mkv',
      size: 17150000000,
    },
    {
      path: 'E:\\peliculas\\Clasicos\\Casablanca (1942)\\Casablanca.1942.720p.mkv',
      size: 5120000000,
    },
    {
      path: 'J:\\peliculas\\Anime\\One Piece\\Season 20\\One.Piece.S20E1015.1080p.mkv',
      size: 1550000000,
    },
    {
      path: 'J:\\peliculas\\Anime\\One Piece\\Season 20\\One.Piece.S20E1016.1080p.mkv',
      size: 1620000000,
    },
    {
      path: 'J:\\peliculas\\Anime\\Kimetsu no Yaiba\\Mugen Train (2020)\\Kimetsu.no.Yaiba.Mugen.2160p.mkv',
      size: 19860000000,
    },
    {
      path: 'J:\\peliculas\\Anime\\El viaje de Chihiro (2001)\\Chihiro.2001.1080p.x265.mkv',
      size: 6730000000,
    },
    {
      path: 'J:\\peliculas\\Anime\\Akira (1988)\\Akira.1988.2160p.Remaster.mkv',
      size: 17530000000,
    },
    {
      path: 'K:\\series\\Andor\\Season 01\\Andor.S01E01.2160p.mkv',
      size: 4210000000,
    },
    {
      path: 'K:\\series\\Andor\\Season 01\\Andor.S01E02.2160p.mkv',
      size: 3980000000,
    },
    {
      path: 'K:\\series\\Severance\\Season 01\\Severance.S01E01.1080p.mkv',
      size: 3120000000,
    },
    {
      path: 'K:\\series\\Documentales\\Planeta Tierra III\\PT3.E01.2160p.mkv',
      size: 10320000000,
    },
    {
      path: 'K:\\series\\Documentales\\Planeta Tierra III\\PT3.E01.nfo',
      size: 48000,
    },
    {
      path: 'G:\\Audio\\BSO\\Interstellar OST\\01.Dreaming.of.the.Crash.flac',
      size: 98400000,
    },
    {
      path: 'G:\\Audio\\BSO\\Interstellar OST\\02.Cornfield.Chase.flac',
      size: 64200000,
    },
    {
      path: '//nas-media/peliculas/Oppenheimer (2023)/Oppenheimer.2023.2160p.mkv',
      size: 28900000000,
    },
  ];

  const EXT_ESTIMATES = {
    mkv: 4800000000,
    mp4: 2600000000,
    avi: 1400000000,
    mov: 3200000000,
    m2ts: 18000000000,
    iso: 25000000000,
    ts: 3500000000,
    webm: 1100000000,
    flac: 320000000,
    mp3: 9500000,
    m4a: 18000000,
    wav: 450000000,
    srt: 110000,
    ass: 240000,
    sub: 12000000,
    nfo: 24000,
    jpg: 850000,
    jpeg: 850000,
    png: 1900000,
    webp: 420000,
    sfc: 4194304,
    smc: 4194304,
    zip: 2500000,
    '7z': 1800000,
  };

  const VIDEO_EXTS = new Set(['mkv', 'mp4', 'avi', 'mov', 'wmv', 'm2ts', 'ts', 'webm', 'iso']);
  const AUDIO_EXTS = new Set(['flac', 'mp3', 'm4a', 'aac', 'ogg', 'opus', 'wav', 'alac']);
  const SUB_EXTS = new Set(['srt', 'ass', 'ssa', 'sub', 'idx', 'vtt']);
  const IMG_EXTS = new Set(['jpg', 'jpeg', 'png', 'webp', 'bmp']);
  const ROM_EXTS = new Set(['sfc', 'smc', 'fig', 'swc', 'nes', 'gba', 'nds', 'n64', 'zip', '7z']);

  function hashString(str) {
    let h = 2166136261;
    const s = String(str || '');
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function estimateSize(filename) {
    const m = String(filename || '')
      .toLowerCase()
      .match(/\.([a-z0-9]{1,6})$/);
    const base = (m && EXT_ESTIMATES[m[1]]) || 150000000;
    const factor = 0.65 + (hashString(filename) % 75) / 100;
    return Math.round(base * factor);
  }

  function inferMediaType(name, ext, fullPath) {
    const p = String(fullPath || '').toLowerCase();
    if (AUDIO_EXTS.has(ext)) return 'audio';
    if (SUB_EXTS.has(ext) || ext === 'nfo' || ext === 'xml') return 'sidecar';
    if (IMG_EXTS.has(ext)) return 'image';
    if (ROM_EXTS.has(ext)) return 'rom';
    if (!VIDEO_EXTS.has(ext)) return 'other';
    if (p.includes('anime') || p.includes('one piece') || p.includes('kimetsu')) return 'anime';
    if (p.includes('documental') || p.includes('planeta tierra')) return 'doc';
    if (/s\d{2}e\d{2}/i.test(name) || p.includes('series') || p.includes('season')) return 'series';
    return 'movie';
  }

  function cleanTitle(name) {
    const withoutExt = String(name || '').replace(/\.[a-z0-9]{1,6}$/i, '');
    return withoutExt
      .replace(/[._]+/g, ' ')
      .replace(/\b(2160p|1080p|720p|4k|hdr|hevc|x265|x264|bd|remaster|web-dl|bluray)\b/gi, '')
      .replace(/\s{2,}/g, ' ')
      .trim();
  }

  function inferResolution(name, h, mediaType) {
    const n = String(name || '').toLowerCase();
    if (mediaType === 'audio' || mediaType === 'sidecar' || mediaType === 'rom') return null;
    if (n.includes('2160p') || n.includes('4k')) return '4K';
    if (n.includes('1080p')) return '1080p';
    if (n.includes('720p')) return '720p';
    return ['4K', '1080p', '1080p', '720p'][h % 4];
  }

  function parseEntry(item) {
    let rawPath = '';
    let size = null;
    let lastWriteUtc = null;
    let explicitExt = '';
    let probe = null;
    let rootHint = null;

    if (typeof item === 'string') {
      rawPath = item;
    } else if (item && typeof item === 'object') {
      rawPath = String(item.path || item.fullPath || item.name || '');
      if (typeof item.size === 'number' && Number.isFinite(item.size) && item.size >= 0) {
        size = item.size;
      } else if (typeof item.bytes === 'number' && Number.isFinite(item.bytes) && item.bytes >= 0) {
        size = item.bytes;
      }
      if (item.lastWriteUtc) lastWriteUtc = String(item.lastWriteUtc);
      if (item.ext) explicitExt = String(item.ext).toLowerCase();
      if (item.root) rootHint = String(item.root);
      if (item.probe && typeof item.probe === 'object') probe = item.probe;
    }

    rawPath = String(rawPath || '').trim();
    if (!rawPath) return null;

    const norm = rawPath.replace(/\\/g, '/').replace(/\/+/g, '/');
    const isUnc = rawPath.replace(/\\/g, '/').startsWith('//');
    let rootKey = 'ROOT';
    let rest = norm;

    if (isUnc) {
      const stripped = norm.replace(/^\/+/, '');
      const parts = stripped.split('/').filter(Boolean);
      if (parts.length >= 2) {
        rootKey = '//' + parts[0] + '/' + parts[1];
        rest = parts.slice(2).join('/');
      } else if (parts.length === 1) {
        rootKey = '//' + parts[0];
        rest = '';
      }
    } else {
      const driveMatch = norm.match(/^([A-Za-z]:)\/?(.*)$/);
      if (driveMatch) {
        rootKey = driveMatch[1].toUpperCase();
        rest = driveMatch[2];
      } else if (norm.startsWith('/')) {
        rootKey = '/';
        rest = norm.slice(1);
      }
    }

    const segments = rest.split('/').filter((seg) => seg && seg !== '.' && seg !== '..');
    if (!segments.length) return null;

    const name = segments[segments.length - 1];
    const extMatch = name.toLowerCase().match(/\.([a-z0-9]{1,6})$/);
    const ext = explicitExt || (extMatch ? extMatch[1] : '');
    const estimated = size === null;
    const finalSize = estimated ? estimateSize(name) : size;

    return {
      rawPath,
      rootKey,
      rootHint: rootHint || rootKey,
      segments,
      name,
      ext,
      size: finalSize,
      estimated,
      lastWriteUtc,
      probe,
    };
  }

  function enrichEntry(parsed, probeSamplesByExt) {
    const h = hashString(parsed.rawPath);
    const mediaType = inferMediaType(parsed.name, parsed.ext, parsed.rawPath);
    const yearMatch = parsed.rawPath.match(/\b(19\d{2}|20\d{2})\b/);
    const year = yearMatch ? Number(yearMatch[1]) : 1995 + (h % 31);
    const sample =
      parsed.probe ||
      (probeSamplesByExt && probeSamplesByExt[parsed.ext]) ||
      (probeSamplesByExt && probeSamplesByExt[mediaType]) ||
      null;

    const resolution =
      sample && sample.height
        ? sample.height >= 2000
          ? '4K'
          : sample.height >= 1000
            ? '1080p'
            : '720p'
        : inferResolution(parsed.name, h, mediaType);

    const videoCodec =
      sample && sample.videoCodec
        ? sample.videoCodec
        : mediaType === 'audio' || mediaType === 'sidecar' || mediaType === 'rom'
          ? null
          : ['hevc', 'h264', 'av1'][h % 3];

    const audioCodec =
      sample && sample.audioCodec
        ? sample.audioCodec
        : mediaType === 'sidecar' || mediaType === 'rom' || mediaType === 'image'
          ? null
          : mediaType === 'audio'
            ? parsed.ext || 'flac'
            : ['eac3', 'truehd', 'aac', 'dts'][h % 4];

    const durationSec =
      sample && sample.durationSec
        ? sample.durationSec
        : mediaType === 'movie'
          ? 5400 + (h % 4200)
          : mediaType === 'series' || mediaType === 'anime' || mediaType === 'doc'
            ? 1400 + (h % 2100)
            : mediaType === 'audio'
              ? 180 + (h % 260)
              : null;

    const subtitles =
      mediaType === 'movie' ||
      mediaType === 'series' ||
      mediaType === 'anime' ||
      mediaType === 'doc'
        ? h % 3 === 0
          ? ['es', 'en', 'ca']
          : ['es', 'en']
        : [];

    return Object.assign({}, parsed, {
      id: 'w-' + h.toString(36),
      unitId: parsed.rootKey,
      title: cleanTitle(parsed.name) || parsed.name,
      year,
      mediaType,
      container: parsed.ext || 'bin',
      videoCodec,
      audioCodec,
      resolution,
      durationSec,
      subtitles,
    });
  }

  function buildTree(entries) {
    const root = {
      name: 'ROOT',
      path: 'ROOT',
      type: 'dir',
      size: 0,
      files: 0,
      estimated: false,
      children: [],
      _map: Object.create(null),
    };

    entries.forEach((ent) => {
      const fullSegs = [ent.rootKey].concat(ent.segments);
      let node = root;
      let pathAcc = '';
      node.size += ent.size;
      node.files += 1;
      if (ent.estimated) node.estimated = true;

      for (let i = 0; i < fullSegs.length; i++) {
        const seg = fullSegs[i];
        pathAcc = pathAcc ? pathAcc + '/' + seg : seg;
        const isLeaf = i === fullSegs.length - 1;
        if (isLeaf) {
          node.children.push({
            id: ent.id,
            name: seg,
            path: ent.rawPath,
            type: 'file',
            size: ent.size,
            files: 1,
            estimated: ent.estimated,
            mediaType: ent.mediaType,
            meta: ent,
            children: [],
          });
        } else {
          let next = node._map[seg];
          if (!next) {
            next = {
              name: seg,
              path: pathAcc,
              type: 'dir',
              size: 0,
              files: 0,
              estimated: false,
              children: [],
              _map: Object.create(null),
            };
            node._map[seg] = next;
            node.children.push(next);
          }
          next.size += ent.size;
          next.files += 1;
          if (ent.estimated) next.estimated = true;
          node = next;
        }
      }
    });

    function stripMaps(n) {
      delete n._map;
      n.children.forEach(stripMaps);
    }
    stripMaps(root);
    return root;
  }

  function layoutTreemap(items, x, y, w, h, total, out) {
    if (!items.length || w <= 0 || h <= 0 || total <= 0) return out;
    if (items.length === 1) {
      out.push({ item: items[0], x, y, w, h, ratio: items[0].size / total });
      return out;
    }
    let acc = 0;
    let split = 0;
    const half = total / 2;
    for (let i = 0; i < items.length; i++) {
      acc += items[i].size;
      split = i + 1;
      if (acc >= half) break;
    }
    if (split >= items.length) split = items.length - 1;
    const left = items.slice(0, split);
    const right = items.slice(split);
    const leftSum = left.reduce((s, it) => s + it.size, 0);
    const rightSum = Math.max(0, total - leftSum);
    const frac = leftSum / total;
    if (w >= h) {
      const lw = w * frac;
      layoutTreemap(left, x, y, lw, h, leftSum, out);
      layoutTreemap(right, x + lw, y, w - lw, h, rightSum, out);
    } else {
      const lh = h * frac;
      layoutTreemap(left, x, y, w, lh, leftSum, out);
      layoutTreemap(right, x, y + lh, w, h - lh, rightSum, out);
    }
    return out;
  }

  function parseDataset(jsonInput, sourceLabel) {
    let rawFiles = [];
    let rawRoots = [];
    let probeSamples = [];

    if (Array.isArray(jsonInput)) {
      rawFiles = jsonInput;
    } else if (jsonInput && typeof jsonInput === 'object') {
      if (Array.isArray(jsonInput.files)) rawFiles = jsonInput.files;
      if (Array.isArray(jsonInput.roots)) rawRoots = jsonInput.roots;
      if (Array.isArray(jsonInput.probeSamples)) probeSamples = jsonInput.probeSamples;
      if (!rawFiles.length && Array.isArray(jsonInput.children)) {
        // Fallback for nested tree JSON
        const flattened = [];
        const walk = (n, prefix) => {
          const cur = prefix ? prefix + '/' + (n.name || '') : n.name || '';
          if (Array.isArray(n.children) && n.children.length) {
            n.children.forEach((c) => walk(c, cur));
          } else if (n.path || cur) {
            flattened.push({ path: n.path || cur, size: n.size });
          }
        };
        walk(jsonInput, '');
        rawFiles = flattened;
      }
    }

    const probeByExt = Object.create(null);
    probeSamples.forEach((ps) => {
      if (ps && ps.ext && !probeByExt[ps.ext.toLowerCase()]) {
        probeByExt[ps.ext.toLowerCase()] = ps;
      }
    });

    const entries = [];
    for (let i = 0; i < rawFiles.length; i++) {
      const p = parseEntry(rawFiles[i]);
      if (p) entries.push(enrichEntry(p, probeByExt));
    }

    function normalizeRootKey(rawRoot) {
      const s = String(rawRoot || '').trim();
      if (!s) return '';
      const norm = s.replace(/\\/g, '/').replace(/\/+/g, '/');
      if (s.replace(/\\/g, '/').startsWith('//')) {
        const parts = norm.replace(/^\/+/, '').split('/').filter(Boolean);
        return parts.length >= 2 ? '//' + parts[0] + '/' + parts[1] : '//' + (parts[0] || '');
      }
      const dm = norm.match(/^([A-Za-z]:)/);
      return dm ? dm[1].toUpperCase() : s;
    }

    const unitMap = Object.create(null);
    rawRoots.forEach((r) => {
      const key = normalizeRootKey(r.root || r.drive || '');
      if (!key) return;
      unitMap[key] = {
        id: key,
        name: r.volumeLabel || r.root || key,
        path: r.root || key,
        type: r.isNetwork ? 'unc' : 'local',
        access: 'ro',
        status: r.available === false ? 'offline' : 'online',
        totalGiB: r.totalBytes ? Math.round(r.totalBytes / 1073741824) : null,
        usedGiB:
          r.totalBytes && r.freeBytes
            ? Math.round((r.totalBytes - r.freeBytes) / 1073741824)
            : Math.round((r.totalFileBytes || 0) / 1073741824),
        fileCount: r.fileCount || 0,
        mediaFocus: String(r.root || '')
          .toLowerCase()
          .includes('audio')
          ? 'Audio'
          : 'Mixto',
      };
    });

    entries.forEach((e) => {
      if (!unitMap[e.rootKey]) {
        unitMap[e.rootKey] = {
          id: e.rootKey,
          name: e.rootKey,
          path: e.rootKey,
          type: e.rootKey.startsWith('//') ? 'unc' : 'local',
          access: 'ro',
          status: 'online',
          totalGiB: 4000,
          usedGiB: 0,
          fileCount: 0,
          mediaFocus: e.mediaType === 'audio' ? 'Audio' : 'Mixto',
        };
      }
      if (!rawRoots.length) unitMap[e.rootKey].fileCount += 1;
    });

    return {
      sourceLabel: sourceLabel || 'synthetic',
      entries,
      tree: buildTree(entries),
      units: Object.values(unitMap),
      probeSamples,
      generatedAt: new Date().toISOString(),
    };
  }

  let cache = parseDataset(SYNTHETIC_ENTRIES, 'synthetic');

  function getWorks() {
    return cache.entries.filter(
      (e) =>
        e.mediaType === 'movie' ||
        e.mediaType === 'series' ||
        e.mediaType === 'anime' ||
        e.mediaType === 'doc' ||
        e.mediaType === 'audio',
    );
  }

  function evaluateLibrary(rule) {
    const r = rule || {};
    const works = getWorks();
    const pinnedIn = new Set(Array.isArray(r.pinnedInclude) ? r.pinnedInclude : []);
    const pinnedOut = new Set(Array.isArray(r.pinnedExclude) ? r.pinnedExclude : []);
    const types = Array.isArray(r.mediaTypes) && r.mediaTypes.length ? new Set(r.mediaTypes) : null;
    const resFilter = r.resolution && r.resolution !== 'all' ? r.resolution : null;
    const unitFilter = r.unitId && r.unitId !== 'all' ? r.unitId : null;
    const q = String(r.query || '')
      .trim()
      .toLowerCase();

    const matched = works.filter((w) => {
      if (pinnedOut.has(w.id)) return false;
      if (pinnedIn.has(w.id)) return true;
      if (types && !types.has(w.mediaType)) return false;
      if (resFilter && w.resolution !== resFilter) return false;
      if (unitFilter && w.unitId !== unitFilter) return false;
      if (q && !w.title.toLowerCase().includes(q) && !w.rawPath.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });

    return {
      count: matched.length,
      works: matched,
      totalBytes: matched.reduce((s, w) => s + w.size, 0),
    };
  }

  function loadDataset(rawJson, sourceLabel) {
    cache = parseDataset(rawJson, sourceLabel);
    try {
      global.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ sourceLabel: cache.sourceLabel, count: cache.entries.length }),
      );
    } catch (_e) {
      // Ignore QuotaExceededError — keep in-memory cache intact
    }
    if (typeof document !== 'undefined') {
      document.dispatchEvent(new CustomEvent('mr:catalog-change', { detail: cache }));
    }
    return cache;
  }

  async function ensureRuntimeLoaded() {
    if (cache.sourceLabel !== 'synthetic') return cache;
    try {
      const res = await fetch('/movierecord/tests/mockdata-filesystem.json', {
        cache: 'no-store',
      });
      if (res.ok) {
        const json = await res.json();
        return loadDataset(json, '/movierecord/tests/mockdata-filesystem.json (runtime)');
      }
    } catch (_e) {
      // Keep synthetic fallback
    }
    return cache;
  }

  function formatBytes(bytes) {
    const n = Number(bytes) || 0;
    const k = 1024;
    if (n < k) return n + ' B';
    if (n < k * k) return (n / k).toFixed(1) + ' KiB';
    if (n < k * k * k) return (n / (k * k)).toFixed(2) + ' MiB';
    if (n < k * k * k * k) return (n / (k * k * k)).toFixed(2) + ' GiB';
    return (n / (k * k * k * k)).toFixed(2) + ' TiB';
  }

  global.MovieRecordCatalogStore = {
    SYNTHETIC_ENTRIES,
    EXT_ESTIMATES,
    hashString,
    estimateSize,
    parseEntry,
    parseDataset,
    buildTree,
    layoutTreemap,
    formatBytes,
    loadDataset,
    ensureRuntimeLoaded,
    getSnapshot() {
      return cache;
    },
    getTree() {
      return cache.tree;
    },
    getEntries() {
      return cache.entries;
    },
    getWorks,
    getUnits() {
      return cache.units;
    },
    evaluateLibrary,
  };
})(window);
