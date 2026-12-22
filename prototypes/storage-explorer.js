/* MovieRecord Virtual Storage Explorer Prototype
 * Attaches window.MovieRecordStorageExplorer = { render(ctx), bind(root, ctx) }.
 * Privacy-safe: built-in synthetic fixtures only. Never reads tests/mockdata-filesystem.json on disk.
 * At browser runtime, optionally fetches /movierecord/tests/mockdata-filesystem.json (or ../tests/...)
 * into memory, and supports manual <input type="file" accept=".json"> loading.
 */
(function () {
  'use strict';

  var SYNTHETIC_ENTRIES = [
    {
      path: 'S:\\Peliculas\\Ciencia Ficcion\\Dune Parte Dos (2024)\\Dune.Parte.Dos.2024.2160p.HDR.mkv',
      size: 25805000000,
    },
    {
      path: 'S:\\Peliculas\\Ciencia Ficcion\\Dune Parte Dos (2024)\\Dune.Parte.Dos.2024.es.srt',
      size: 128000,
    },
    {
      path: 'S:\\Peliculas\\Ciencia Ficcion\\Blade Runner 2049 (2017)\\BR2049.2160p.HEVC.mkv',
      size: 32715000000,
    },
    {
      path: 'S:\\Peliculas\\Ciencia Ficcion\\Interstellar (2014)\\Interstellar.1080p.BD.mkv',
      size: 14200000000,
    },
    {
      path: 'S:\\Peliculas\\Clasicos\\El Padrino (1972)\\El.Padrino.1972.1080p.mkv',
      size: 14920000000,
    },
    {
      path: 'S:\\Peliculas\\Clasicos\\El Padrino II (1974)\\El.Padrino.II.1974.1080p.mkv',
      size: 17150000000,
    },
    {
      path: 'S:\\Peliculas\\Clasicos\\Casablanca (1942)\\Casablanca.1942.720p.mkv',
      size: 5120000000,
    },
    { path: 'S:\\Anime\\One Piece\\Season 20\\One.Piece.S20E1015.1080p.mkv', size: 1550000000 },
    { path: 'S:\\Anime\\One Piece\\Season 20\\One.Piece.S20E1016.1080p.mkv', size: 1620000000 },
    { path: 'S:\\Anime\\One Piece\\Season 20\\One.Piece.S20E1017.1080p.mkv', size: 1490000000 },
    {
      path: 'S:\\Anime\\Kimetsu no Yaiba\\Mugen Train (2020)\\Kimetsu.no.Yaiba.Mugen.2160p.mkv',
      size: 19860000000,
    },
    {
      path: 'S:\\Anime\\El viaje de Chihiro (2001)\\Chihiro.2001.1080p.x265.mkv',
      size: 6730000000,
    },
    { path: 'S:\\Anime\\Akira (1988)\\Akira.1988.2160p.Remaster.mkv', size: 17530000000 },
    { path: 'S:\\Anime\\Akira (1988)\\poster.jpg', size: 940000 },
    { path: '//demo-nas/media/Series/Andor/Season 01/Andor.S01E01.2160p.mkv', size: 4210000000 },
    { path: '//demo-nas/media/Series/Andor/Season 01/Andor.S01E02.2160p.mkv', size: 3980000000 },
    { path: '//demo-nas/media/Series/Andor/Season 01/Andor.S01E03.2160p.mkv', size: 4450000000 },
    {
      path: '//demo-nas/media/Series/Severance/Season 01/Severance.S01E01.1080p.mkv',
      size: 3120000000,
    },
    {
      path: '//demo-nas/media/Series/Severance/Season 01/Severance.S01E02.1080p.mkv',
      size: 2890000000,
    },
    {
      path: '//demo-nas/media/Documentales/Planeta Tierra III/PT3.E01.2160p.mkv',
      size: 10320000000,
    },
    {
      path: '//demo-nas/media/Documentales/Planeta Tierra III/PT3.E02.2160p.mkv',
      size: 9940000000,
    },
    { path: '//demo-nas/media/Documentales/Planeta Tierra III/PT3.E01.nfo', size: 48000 },
    {
      path: '//demo-nas/media/Infantil/Mi vecino Totoro (1988)/Totoro.1080p.mkv',
      size: 5890000000,
    },
    {
      path: '//demo-nas/media/Infantil/Kiki entregas a domicilio (1989)/Kiki.1080p.mkv',
      size: 5410000000,
    },
    {
      path: '//demo-nas/media/Peliculas/Oppenheimer (2023)/Oppenheimer.2023.2160p.mkv',
      size: 28900000000,
    },
  ];

  var EXT_ESTIMATES = {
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
    srt: 110000,
    ass: 240000,
    sub: 12000000,
    nfo: 24000,
    jpg: 850000,
    jpeg: 850000,
    png: 1900000,
    webp: 420000,
  };

  var STRINGS = {
    es: {
      title: 'Explorador de almacenamiento',
      sub: 'Vista de solo lectura sincronizada: Tabla, Árbol (TreeSizeFree) y Mapa de calor (Baobab). Ligaduras desactivadas.',
      modeTable: 'Tabla',
      modeTree: 'Árbol',
      modeHeatmap: 'Mapa de calor',
      sourceSynth: 'Datos sintéticos',
      sourceMock: 'mockdata-filesystem.json (en memoria)',
      loadJson: 'Cargar JSON…',
      searchPlaceholder: 'Filtrar nombre o ruta…',
      sortName: 'Nombre',
      sortSize: 'Tamaño',
      sortFiles: 'Archivos',
      allRoots: 'Todas las raíces',
      up: 'Subir nivel',
      expandAll: 'Expandir todo',
      collapseAll: 'Contraer todo',
      colName: 'Nombre',
      colBar: 'Uso',
      colPct: '%',
      colSize: 'Tamaño',
      colFiles: 'Archivos',
      colType: 'Tipo',
      colPath: 'Ruta técnica',
      folder: 'Carpeta',
      file: 'Archivo',
      estimated: 'estimado',
      copy: 'Copiar ruta',
      copied: 'Copiado',
      empty: 'Sin elementos en esta ubicación.',
      loadedToast: function (n) {
        return 'Cargadas ' + n + ' rutas en memoria';
      },
      invalidJson: 'JSON inválido. Se espera un array de rutas o { path, size }.',
      heatLegend: 'Intensidad relativa al nodo actual:',
      legendLow: 'Bajo',
      legendMid: 'Medio',
      legendHigh: 'Alto',
      legendMax: 'Crítico',
    },
    en: {
      title: 'Storage explorer',
      sub: 'Synchronized read-only view: Table, Tree (TreeSizeFree), and Heatmap (Baobab). Ligatures disabled.',
      modeTable: 'Table',
      modeTree: 'Tree',
      modeHeatmap: 'Heatmap',
      sourceSynth: 'Synthetic data',
      sourceMock: 'mockdata-filesystem.json (in memory)',
      loadJson: 'Load JSON…',
      searchPlaceholder: 'Filter name or path…',
      sortName: 'Name',
      sortSize: 'Size',
      sortFiles: 'Files',
      allRoots: 'All roots',
      up: 'Up one level',
      expandAll: 'Expand all',
      collapseAll: 'Collapse all',
      colName: 'Name',
      colBar: 'Usage',
      colPct: '%',
      colSize: 'Size',
      colFiles: 'Files',
      colType: 'Type',
      colPath: 'Technical path',
      folder: 'Folder',
      file: 'File',
      estimated: 'estimated',
      copy: 'Copy path',
      copied: 'Copied',
      empty: 'No items at this location.',
      loadedToast: function (n) {
        return 'Loaded ' + n + ' paths in memory';
      },
      invalidJson: 'Invalid JSON. Expected an array of paths or { path, size } objects.',
      heatLegend: 'Heat relative to current folder:',
      legendLow: 'Low',
      legendMid: 'Medium',
      legendHigh: 'High',
      legendMax: 'Critical',
    },
    ca: {
      title: 'Explorador d’emmagatzematge',
      sub: 'Vista de només lectura sincronitzada: Taula, Arbre (TreeSizeFree) i Mapa de calor (Baobab). Lligadures desactivades.',
      modeTable: 'Taula',
      modeTree: 'Arbre',
      modeHeatmap: 'Mapa de calor',
      sourceSynth: 'Dades sintètiques',
      sourceMock: 'mockdata-filesystem.json (en memòria)',
      loadJson: 'Carregar JSON…',
      searchPlaceholder: 'Filtrar nom o ruta…',
      sortName: 'Nom',
      sortSize: 'Mida',
      sortFiles: 'Fitxers',
      allRoots: 'Totes les arrels',
      up: 'Pujar nivell',
      expandAll: 'Expandir tot',
      collapseAll: 'Contraure tot',
      colName: 'Nom',
      colBar: 'Ús',
      colPct: '%',
      colSize: 'Mida',
      colFiles: 'Fitxers',
      colType: 'Tipus',
      colPath: 'Ruta tècnica',
      folder: 'Carpeta',
      file: 'Fitxer',
      estimated: 'estimat',
      copy: 'Copiar ruta',
      copied: 'Copiat',
      empty: 'Sense elements en aquesta ubicació.',
      loadedToast: function (n) {
        return 'Carregades ' + n + ' rutes en memòria';
      },
      invalidJson: 'JSON invàlid. S’espera un array de rutes o { path, size }.',
      heatLegend: 'Intensitat relativa al node actual:',
      legendLow: 'Baix',
      legendMid: 'Mitjà',
      legendHigh: 'Alt',
      legendMax: 'Crític',
    },
  };

  var state = {
    mode: 'table', // 'table' | 'tree' | 'heatmap'
    source: 'synthetic', // 'synthetic' | 'mock'
    mockEntries: null,
    mockLabel: '',
    fetchAttempted: false,
    path: [], // [] = virtual root containing all storage roots
    search: '',
    sortKey: 'size', // 'name' | 'size' | 'files'
    sortDir: 'desc',
    expanded: {}, // pathKey -> true
  };

  var tooltipEl = null;

  function esc(val) {
    return String(val == null ? '' : val)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function S(ctx) {
    var l = (ctx && ctx.state && ctx.state.language) || 'es';
    return STRINGS[l] || STRINGS.es;
  }

  function formatBytes(bytes) {
    var b = Number(bytes) || 0;
    var TiB = 1099511627776;
    var GiB = 1073741824;
    var MiB = 1048576;
    if (b >= TiB) return (b / TiB).toFixed(2) + ' TiB';
    if (b >= GiB) return (b / GiB).toFixed(2) + ' GiB';
    if (b >= MiB) return (b / MiB).toFixed(1) + ' MiB';
    return Math.max(1, Math.round(b / 1024)) + ' KiB';
  }

  function hashString(str) {
    var h = 2166136261;
    for (var i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h += (h << 1) + (h << 4) + (h << 7) + (h << 8) + (h << 24);
    }
    return Math.abs(h >>> 0);
  }

  function estimateSize(filename) {
    var idx = filename.lastIndexOf('.');
    var ext = idx >= 0 ? filename.slice(idx + 1).toLowerCase() : '';
    var base = EXT_ESTIMATES[ext] || 180000000;
    var factor = 0.65 + (hashString(filename) % 75) / 100;
    return Math.round(base * factor);
  }

  // Exact MockStorageRepository path parser + optional { path, size }
  function parseEntry(item) {
    var rawPath = '';
    var explicitSize = null;
    if (typeof item === 'string') {
      rawPath = item;
    } else if (item && typeof item === 'object' && typeof item.path === 'string') {
      rawPath = item.path;
      if (typeof item.size === 'number' && isFinite(item.size) && item.size >= 0) {
        explicitSize = item.size;
      }
    } else {
      return null;
    }
    if (!rawPath.trim()) return null;
    var norm = rawPath.replace(/\\/g, '/');
    var parts = norm.split('/');
    var rootKey = '';
    var start = 0;
    if (/^[A-Za-z]:\//.test(norm)) {
      rootKey = parts[0].toUpperCase();
      start = 1;
    } else if (norm.indexOf('//') === 0 && parts.length >= 5 && parts[2] && parts[3]) {
      rootKey = '//' + parts[2] + '/' + parts[3];
      start = 4;
    } else {
      return null;
    }
    var segs = [];
    for (var i = start; i < parts.length; i++) {
      var seg = parts[i];
      if (!seg || seg === '.' || seg === '..') return null;
      segs.push(seg);
    }
    if (segs.length === 0) return null;
    var leafName = segs[segs.length - 1];
    return {
      rootKey: rootKey,
      segments: segs,
      rawPath: rawPath,
      size: explicitSize != null ? explicitSize : estimateSize(leafName),
      estimated: explicitSize == null,
    };
  }

  function parseDataset(jsonArray) {
    if (!Array.isArray(jsonArray)) return null;
    var out = [];
    for (var i = 0; i < jsonArray.length; i++) {
      var p = parseEntry(jsonArray[i]);
      if (p) out.push(p);
    }
    return out.length > 0 ? out : null;
  }

  function buildTree(entries) {
    var root = {
      name: 'ROOT',
      path: [],
      displayPath: '/',
      isDir: true,
      childrenMap: {},
      children: [],
      size: 0,
      files: 0,
      estimated: false,
    };
    entries.forEach(function (ent) {
      var chain = [ent.rootKey].concat(ent.segments);
      var curr = root;
      for (var i = 0; i < chain.length; i++) {
        var name = chain[i];
        var isLeaf = i === chain.length - 1;
        if (!curr.childrenMap[name]) {
          var nodePath = curr.path.concat([name]);
          curr.childrenMap[name] = {
            name: name,
            path: nodePath,
            displayPath: isLeaf ? ent.rawPath : nodePath.join('/'),
            isDir: !isLeaf,
            childrenMap: {},
            children: [],
            size: 0,
            files: 0,
            estimated: false,
          };
          curr.children.push(curr.childrenMap[name]);
        }
        var child = curr.childrenMap[name];
        child.size += ent.size;
        child.files += 1;
        if (ent.estimated) child.estimated = true;
        curr = child;
      }
      root.size += ent.size;
      root.files += 1;
      if (ent.estimated) root.estimated = true;
    });
    return root;
  }

  function activeEntries() {
    if (state.source === 'mock' && state.mockEntries && state.mockEntries.length > 0) {
      return state.mockEntries;
    }
    return parseDataset(SYNTHETIC_ENTRIES) || [];
  }

  function findNode(root, segs) {
    var curr = root;
    for (var i = 0; i < segs.length; i++) {
      if (!curr.childrenMap || !curr.childrenMap[segs[i]]) return root;
      curr = curr.childrenMap[segs[i]];
    }
    return curr;
  }

  function sortChildren(list) {
    var q = state.search.trim().toLowerCase();
    var filtered = q
      ? list.filter(function (n) {
          return (n.name + ' ' + n.displayPath).toLowerCase().indexOf(q) !== -1;
        })
      : list.slice();
    filtered.sort(function (a, b) {
      var cmp = 0;
      if (state.sortKey === 'name') cmp = a.name.localeCompare(b.name);
      else if (state.sortKey === 'files') cmp = a.files - b.files;
      else cmp = a.size - b.size;
      return state.sortDir === 'asc' ? cmp : -cmp;
    });
    return filtered;
  }

  function heatClass(ratio) {
    if (ratio >= 0.4) return 'treemap-tile--hot';
    if (ratio >= 0.24) return 'treemap-tile--warm';
    if (ratio >= 0.14) return 'treemap-tile--accent';
    if (ratio >= 0.06) return 'treemap-tile--mid';
    return 'treemap-tile--cool';
  }

  function barClass(ratio) {
    if (ratio >= 0.5) return 'tree-bar__fill--hot';
    if (ratio >= 0.25) return 'tree-bar__fill--warm';
    return '';
  }

  // Recursive binary slice-and-dice treemap layout (zero overlaps, deterministic)
  function layoutTreemap(items, x, y, w, h, total, out) {
    if (!items.length || w <= 0 || h <= 0) return;
    if (items.length === 1) {
      out.push({
        node: items[0],
        x: x,
        y: y,
        w: w,
        h: h,
        ratio: total > 0 ? items[0].size / total : 0,
      });
      return;
    }
    var sum = 0;
    for (var i = 0; i < items.length; i++) sum += Math.max(1, items[i].size);
    var half = sum / 2;
    var acc = 0;
    var split = 1;
    for (var j = 0; j < items.length - 1; j++) {
      acc += Math.max(1, items[j].size);
      split = j + 1;
      if (acc >= half) break;
    }
    var left = items.slice(0, split);
    var right = items.slice(split);
    var frac = Math.max(0.05, Math.min(0.95, acc / sum));
    if (w >= h) {
      var lw = w * frac;
      layoutTreemap(left, x, y, lw, h, total, out);
      layoutTreemap(right, x + lw, y, w - lw, h, total, out);
    } else {
      var lh = h * frac;
      layoutTreemap(left, x, y, w, lh, total, out);
      layoutTreemap(right, x, y + lh, w, h - lh, total, out);
    }
  }

  function renderTableMode(s, node, children) {
    if (!children.length) {
      return '<div class="p-4 text-center text-secondary mr-mono">' + esc(s.empty) + '</div>';
    }
    return (
      '<div class="table-responsive border rounded-1" style="background:var(--mr-surface);"><table class="table table-hover align-middle">' +
      '<thead><tr><th>' +
      esc(s.colName) +
      '</th><th>' +
      esc(s.colType) +
      '</th><th style="width:160px;">' +
      esc(s.colBar) +
      '</th><th class="text-end">' +
      esc(s.colSize) +
      '</th><th class="text-end">' +
      esc(s.colFiles) +
      '</th><th>' +
      esc(s.colPath) +
      '</th><th></th></tr></thead><tbody>' +
      children
        .map(function (c) {
          var ratio = node.size > 0 ? c.size / node.size : 0;
          var pct = (ratio * 100).toFixed(1);
          var pathAttr = encodeURIComponent(c.path.join('\0'));
          return (
            '<tr>' +
            '<td>' +
            (c.isDir
              ? '<button type="button" class="btn btn-ghost btn-sm p-0 fw-semibold text-start" data-se-nav="' +
                esc(pathAttr) +
                '">▸ ' +
                esc(c.name) +
                '</button>'
              : '<span>' + esc(c.name) + '</span>') +
            '</td>' +
            '<td><span class="badge rounded-pill border mr-mono" style="color:var(--mr-text-muted);border-color:var(--mr-border-strong)!important;">' +
            esc(c.isDir ? s.folder : s.file) +
            '</span></td>' +
            '<td><div class="tree-bar" title="' +
            pct +
            '%"><span class="tree-bar__fill ' +
            barClass(ratio) +
            '" style="width:' +
            Math.max(2, Math.min(100, ratio * 100)).toFixed(1) +
            '%;"></span></div></td>' +
            '<td class="mr-mono mr-tabular text-end">' +
            formatBytes(c.size) +
            (c.estimated
              ? ' <span class="text-secondary small" title="' + esc(s.estimated) + '">~</span>'
              : '') +
            '</td>' +
            '<td class="mr-mono mr-tabular text-end text-secondary">' +
            c.files +
            '</td>' +
            '<td class="mr-mono small text-secondary" style="max-width:260px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;" title="' +
            esc(c.displayPath) +
            '">' +
            esc(c.displayPath) +
            '</td>' +
            '<td class="text-end"><button type="button" class="btn btn-ghost btn-sm" data-se-copy="' +
            esc(c.displayPath) +
            '" title="' +
            esc(s.copy) +
            '">⧉</button></td>' +
            '</tr>'
          );
        })
        .join('') +
      '</tbody></table></div>'
    );
  }

  function renderTreeRows(s, node, depth, parentSize, out) {
    var kids = sortChildren(node.children || []);
    kids.forEach(function (c) {
      var key = c.path.join('\0');
      var expanded = Boolean(state.expanded[key]);
      var ratio = parentSize > 0 ? c.size / parentSize : 0;
      var pct = (ratio * 100).toFixed(1);
      var pad = depth * 18;
      out.push(
        '<div class="tree-row">' +
          '<div class="tree-row__name" style="padding-left:' +
          pad +
          'px;">' +
          (c.isDir
            ? '<button type="button" class="tree-row__toggle" data-se-toggle="' +
              esc(encodeURIComponent(key)) +
              '" aria-expanded="' +
              expanded +
              '" aria-label="' +
              esc(c.name) +
              '">' +
              (expanded ? '▾' : '▸') +
              '</button>'
            : '<span class="tree-row__toggle" aria-hidden="true">·</span>') +
          '<span class="tree-row__label' +
          (c.isDir ? ' fw-semibold' : ' text-secondary') +
          '" title="' +
          esc(c.displayPath) +
          '">' +
          esc(c.name) +
          '</span></div>' +
          '<div class="tree-col-bar"><div class="tree-bar"><span class="tree-bar__fill ' +
          barClass(ratio) +
          '" style="width:' +
          Math.max(1.5, Math.min(100, ratio * 100)).toFixed(1) +
          '%;"></span></div></div>' +
          '<div class="tree-meta tree-col-pct">' +
          pct +
          '%</div>' +
          '<div class="tree-meta">' +
          formatBytes(c.size) +
          (c.estimated ? ' ~' : '') +
          '</div>' +
          '<div class="tree-meta tree-col-files">' +
          c.files +
          '</div>' +
          '</div>',
      );
      if (c.isDir && expanded) {
        renderTreeRows(s, c, depth + 1, c.size, out);
      }
    });
  }

  function renderTreeMode(s, node) {
    var rows = [];
    renderTreeRows(s, node, 0, node.size, rows);
    if (!rows.length) {
      return '<div class="p-4 text-center text-secondary mr-mono">' + esc(s.empty) + '</div>';
    }
    return (
      '<div class="d-flex gap-2 mb-2">' +
      '<button type="button" class="btn btn-outline-secondary btn-sm" id="se-expand-all">' +
      esc(s.expandAll) +
      '</button>' +
      '<button type="button" class="btn btn-outline-secondary btn-sm" id="se-collapse-all">' +
      esc(s.collapseAll) +
      '</button>' +
      '</div>' +
      '<div class="tree-list">' +
      '<div class="tree-header"><div>' +
      esc(s.colName) +
      '</div><div class="tree-col-bar">' +
      esc(s.colBar) +
      '</div><div class="text-end tree-col-pct">' +
      esc(s.colPct) +
      '</div><div class="text-end">' +
      esc(s.colSize) +
      '</div><div class="text-end tree-col-files">' +
      esc(s.colFiles) +
      '</div></div>' +
      rows.join('') +
      '</div>'
    );
  }

  function renderHeatmapMode(s, node, children) {
    if (!children.length) {
      return '<div class="p-4 text-center text-secondary mr-mono">' + esc(s.empty) + '</div>';
    }
    var sorted = children.slice().sort(function (a, b) {
      return b.size - a.size;
    });
    var tiles = [];
    layoutTreemap(sorted, 0, 0, 100, 100, node.size, tiles);
    var tilesHtml = tiles
      .map(function (tl) {
        var c = tl.node;
        var pct = (tl.ratio * 100).toFixed(1);
        var cls = heatClass(tl.ratio);
        var pathAttr = encodeURIComponent(c.path.join('\0'));
        var showText = tl.w >= 9 && tl.h >= 10;
        var showMeta = tl.w >= 14 && tl.h >= 18;
        return (
          '<button type="button" class="treemap-tile ' +
          cls +
          '" style="left:' +
          tl.x.toFixed(2) +
          '%;top:' +
          tl.y.toFixed(2) +
          '%;width:' +
          tl.w.toFixed(2) +
          '%;height:' +
          tl.h.toFixed(2) +
          '%;" ' +
          (c.isDir ? 'data-se-nav="' + esc(pathAttr) + '" ' : '') +
          'data-se-tip-name="' +
          esc(c.name) +
          '" data-se-tip-path="' +
          esc(c.displayPath) +
          '" data-se-tip-size="' +
          esc(formatBytes(c.size) + (c.estimated ? ' (' + s.estimated + ')' : '')) +
          '" data-se-tip-pct="' +
          pct +
          '%" data-se-tip-files="' +
          c.files +
          '">' +
          (showText ? '<span class="treemap-tile__name">' + esc(c.name) + '</span>' : '') +
          (showMeta
            ? '<span class="treemap-tile__meta">' + formatBytes(c.size) + ' · ' + pct + '%</span>'
            : '') +
          '</button>'
        );
      })
      .join('');

    return (
      '<div class="treemap-wrap">' +
      '<div class="treemap-stage">' +
      tilesHtml +
      '</div>' +
      '<div class="treemap-legend">' +
      '<span>' +
      esc(s.heatLegend) +
      '</span>' +
      '<span><span class="treemap-legend__swatch" style="background:var(--mr-chart-2);"></span>' +
      esc(s.legendLow) +
      '</span>' +
      '<span><span class="treemap-legend__swatch" style="background:var(--mr-chart-1);"></span>' +
      esc(s.legendMid) +
      '</span>' +
      '<span><span class="treemap-legend__swatch" style="background:var(--mr-warn);"></span>' +
      esc(s.legendHigh) +
      '</span>' +
      '<span><span class="treemap-legend__swatch" style="background:var(--mr-error);"></span>' +
      esc(s.legendMax) +
      '</span>' +
      '</div></div>'
    );
  }

  function render(ctx) {
    var s = S(ctx);
    var entries = activeEntries();
    var tree = buildTree(entries);
    var node = findNode(tree, state.path);
    var children = sortChildren(node.children || []);
    var bc =
      ctx && typeof ctx.renderBreadcrumbs === 'function'
        ? ctx.renderBreadcrumbs(['Operaciones', s.title])
        : '';

    var crumbHtml =
      '<div class="se-breadcrumbs" role="navigation" aria-label="Storage path">' +
      '<button type="button" class="se-crumb" data-se-nav="">' +
      esc(s.allRoots) +
      '</button>' +
      state.path
        .map(function (seg, idx) {
          var sub = state.path.slice(0, idx + 1);
          var isLast = idx === state.path.length - 1;
          return (
            '<span class="text-secondary">/</span>' +
            '<button type="button" class="se-crumb" data-se-nav="' +
            esc(encodeURIComponent(sub.join('\0'))) +
            '"' +
            (isLast ? ' aria-current="location"' : '') +
            '>' +
            esc(seg) +
            '</button>'
          );
        })
        .join('') +
      '<span class="ms-auto mr-mono mr-tabular text-secondary">' +
      formatBytes(node.size) +
      (node.estimated ? ' (' + esc(s.estimated) + ')' : '') +
      ' · ' +
      node.files +
      ' ' +
      esc(s.colFiles.toLowerCase()) +
      '</span></div>';

    var bodyHtml = '';
    if (state.mode === 'tree') bodyHtml = renderTreeMode(s, node);
    else if (state.mode === 'heatmap') bodyHtml = renderHeatmapMode(s, node, children);
    else bodyHtml = renderTableMode(s, node, children);

    return (
      bc +
      '<div class="page-heading"><div><h1 class="mr-display">' +
      esc(s.title) +
      '</h1><p class="text-secondary mb-0">' +
      esc(s.sub) +
      '</p></div>' +
      '<div class="d-flex flex-wrap gap-2 align-items-center">' +
      '<button type="button" class="se-source-pill' +
      (state.source === 'mock' ? ' se-source-pill--mock' : '') +
      '" id="se-toggle-source">' +
      (state.source === 'mock' ? '● ' + esc(s.sourceMock) : '○ ' + esc(s.sourceSynth)) +
      '</button>' +
      '<label class="btn btn-outline-primary btn-sm mb-0" style="cursor:pointer;">' +
      esc(s.loadJson) +
      '<input type="file" accept=".json,application/json" id="se-file-input" class="d-none" />' +
      '</label></div></div>' +
      '<div class="se-toolbar">' +
      '<div class="se-mode-switch" role="tablist" aria-label="Explorer mode">' +
      [
        ['table', '▤ ' + s.modeTable],
        ['tree', '⊢ ' + s.modeTree],
        ['heatmap', '▦ ' + s.modeHeatmap],
      ]
        .map(function (m) {
          return (
            '<button type="button" role="tab" class="doc-block__tab" data-se-mode="' +
            m[0] +
            '" aria-selected="' +
            (state.mode === m[0]) +
            '">' +
            esc(m[1]) +
            '</button>'
          );
        })
        .join('') +
      '</div>' +
      (state.path.length > 0
        ? '<button type="button" class="btn btn-secondary btn-sm" id="se-up-btn">↑ ' +
          esc(s.up) +
          '</button>'
        : '') +
      '<input type="search" class="form-control form-control-sm" id="se-search" style="max-width:240px;" placeholder="' +
      esc(s.searchPlaceholder) +
      '" value="' +
      esc(state.search) +
      '" />' +
      '<div class="d-flex align-items-center gap-1 ms-auto">' +
      ['name', 'size', 'files']
        .map(function (k) {
          var lbl = k === 'name' ? s.sortName : k === 'files' ? s.sortFiles : s.sortSize;
          var active = state.sortKey === k;
          return (
            '<button type="button" class="mr-chip" data-se-sort="' +
            k +
            '" aria-pressed="' +
            active +
            '">' +
            esc(lbl) +
            (active ? (state.sortDir === 'asc' ? ' ↑' : ' ↓') : '') +
            '</button>'
          );
        })
        .join('') +
      '</div></div>' +
      crumbHtml +
      bodyHtml
    );
  }

  function ensureTooltip() {
    if (tooltipEl && document.body.contains(tooltipEl)) return tooltipEl;
    tooltipEl = document.createElement('div');
    tooltipEl.className = 'treemap-tooltip';
    tooltipEl.hidden = true;
    document.body.appendChild(tooltipEl);
    return tooltipEl;
  }

  function hideTooltip() {
    if (tooltipEl) tooltipEl.hidden = true;
  }

  function rerender(root, ctx) {
    hideTooltip();
    if (!root) return;
    root.innerHTML = render(ctx);
    bind(root, ctx);
  }

  function tryAutoFetch(root, ctx) {
    if (state.fetchAttempted || typeof fetch !== 'function') return;
    state.fetchAttempted = true;
    var urls = ['/movierecord/tests/mockdata-filesystem.json', '../tests/mockdata-filesystem.json'];
    var tryUrl = function (idx) {
      if (idx >= urls.length) return;
      fetch(urls[idx])
        .then(function (res) {
          if (!res.ok) throw new Error('HTTP ' + res.status);
          return res.json();
        })
        .then(function (data) {
          var parsed = parseDataset(data);
          if (parsed) {
            state.mockEntries = parsed;
            state.mockLabel = urls[idx];
            state.source = 'mock';
            if (document.body.contains(root) && root.querySelector('.se-toolbar')) {
              rerender(root, ctx);
            }
          }
        })
        .catch(function () {
          tryUrl(idx + 1);
        });
    };
    tryUrl(0);
  }

  function bind(root, ctx) {
    if (!root) return;
    tryAutoFetch(root, ctx);

    root.querySelectorAll('[data-se-mode]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.mode = btn.getAttribute('data-se-mode');
        rerender(root, ctx);
      });
    });

    root.querySelectorAll('[data-se-sort]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var key = btn.getAttribute('data-se-sort');
        if (state.sortKey === key) state.sortDir = state.sortDir === 'asc' ? 'desc' : 'asc';
        else {
          state.sortKey = key;
          state.sortDir = key === 'name' ? 'asc' : 'desc';
        }
        rerender(root, ctx);
      });
    });

    root.querySelectorAll('[data-se-nav]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var raw = btn.getAttribute('data-se-nav');
        state.path = raw ? decodeURIComponent(raw).split('\0').filter(Boolean) : [];
        rerender(root, ctx);
      });
    });

    var upBtn = root.querySelector('#se-up-btn');
    if (upBtn) {
      upBtn.addEventListener('click', function () {
        state.path = state.path.slice(0, -1);
        rerender(root, ctx);
      });
    }

    root.querySelectorAll('[data-se-toggle]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var key = decodeURIComponent(btn.getAttribute('data-se-toggle'));
        state.expanded[key] = !state.expanded[key];
        rerender(root, ctx);
      });
    });

    var expAll = root.querySelector('#se-expand-all');
    if (expAll) {
      expAll.addEventListener('click', function () {
        var tree = buildTree(activeEntries());
        var curr = findNode(tree, state.path);
        var walk = function (n) {
          (n.children || []).forEach(function (c) {
            if (c.isDir) {
              state.expanded[c.path.join('\0')] = true;
              walk(c);
            }
          });
        };
        walk(curr);
        rerender(root, ctx);
      });
    }

    var colAll = root.querySelector('#se-collapse-all');
    if (colAll) {
      colAll.addEventListener('click', function () {
        state.expanded = {};
        rerender(root, ctx);
      });
    }

    var searchEl = root.querySelector('#se-search');
    if (searchEl) {
      searchEl.addEventListener('input', function () {
        state.search = searchEl.value;
        var pos = searchEl.selectionStart;
        rerender(root, ctx);
        var next = root.querySelector('#se-search');
        if (next) {
          next.focus();
          try {
            next.setSelectionRange(pos, pos);
          } catch (err) {}
        }
      });
    }

    root.querySelectorAll('[data-se-copy]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var txt = btn.getAttribute('data-se-copy');
        if (ctx && typeof ctx.copyText === 'function') ctx.copyText(txt);
        else if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(txt).catch(function () {});
        }
        if (ctx && typeof ctx.showToast === 'function') {
          ctx.showToast({ tone: 'info', title: S(ctx).copied, message: txt.slice(0, 64) });
        }
      });
    });

    var srcToggle = root.querySelector('#se-toggle-source');
    if (srcToggle) {
      srcToggle.addEventListener('click', function () {
        if (!state.mockEntries) {
          if (ctx && typeof ctx.showToast === 'function') {
            ctx.showToast({
              tone: 'info',
              title: S(ctx).sourceSynth,
              message: S(ctx).loadJson,
            });
          }
          return;
        }
        state.source = state.source === 'mock' ? 'synthetic' : 'mock';
        state.path = [];
        state.expanded = {};
        rerender(root, ctx);
      });
    }

    var fileInput = root.querySelector('#se-file-input');
    if (fileInput) {
      fileInput.addEventListener('change', function () {
        var f = fileInput.files && fileInput.files[0];
        if (!f) return;
        var reader = new FileReader();
        reader.onload = function () {
          try {
            var json = JSON.parse(String(reader.result || ''));
            var parsed = parseDataset(json);
            if (!parsed) throw new Error('empty');
            state.mockEntries = parsed;
            state.mockLabel = f.name;
            state.source = 'mock';
            state.path = [];
            state.expanded = {};
            if (ctx && typeof ctx.showToast === 'function') {
              ctx.showToast({
                tone: 'success',
                title: f.name,
                message: S(ctx).loadedToast(parsed.length),
              });
            }
            rerender(root, ctx);
          } catch (err) {
            if (ctx && typeof ctx.showToast === 'function') {
              ctx.showToast({ tone: 'error', title: 'JSON', message: S(ctx).invalidJson });
            }
          }
        };
        reader.readAsText(f);
      });
    }

    // Treemap hover tooltips
    root.querySelectorAll('.treemap-tile').forEach(function (tile) {
      tile.addEventListener('mouseenter', function () {
        var tip = ensureTooltip();
        tip.innerHTML =
          '<div class="fw-bold mr-mono mb-1">' +
          esc(tile.getAttribute('data-se-tip-name')) +
          '</div>' +
          '<div class="mr-mono text-secondary mb-1" style="word-break:break-all;">' +
          esc(tile.getAttribute('data-se-tip-path')) +
          '</div>' +
          '<div class="mr-mono mr-tabular">' +
          esc(tile.getAttribute('data-se-tip-size')) +
          ' · ' +
          esc(tile.getAttribute('data-se-tip-pct')) +
          ' · ' +
          esc(tile.getAttribute('data-se-tip-files')) +
          ' ' +
          esc(S(ctx).colFiles.toLowerCase()) +
          '</div>';
        tip.hidden = false;
      });
      tile.addEventListener('mousemove', function (e) {
        if (!tooltipEl) return;
        var x = Math.min(window.innerWidth - 360, e.clientX + 14);
        var y = Math.min(window.innerHeight - 120, e.clientY + 14);
        tooltipEl.style.left = Math.max(8, x) + 'px';
        tooltipEl.style.top = Math.max(8, y) + 'px';
      });
      tile.addEventListener('mouseleave', hideTooltip);
    });
  }

  window.MovieRecordStorageExplorer = {
    render: render,
    bind: bind,
  };
})();
