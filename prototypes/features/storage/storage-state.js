/* MovieRecord Storage — Constants, persistence & mutable state */
(function () {
  'use strict';
  const S = (window.__MR_STORAGE__ = window.__MR_STORAGE__ || {});
  const { TXT, lang, l10n } = S;

  const UNITS_KEY = 'mr.proto.units';
  const GLOBAL_RULES_KEY = 'mr.proto.globalRules';
  const DUP_CONFIG_KEY = 'mr.proto.dupConfig';
  const RULE_CHAIN_KEY = 'mr.proto.ruleChain';
  const MASTERS_KEY = 'mr.proto.masters';
  const FLOW_KEY = 'mr.proto.storageFlow.v5';
  const HUB_TABS = ['units', 'explorer', 'agents', 'jobs'];
  const LOCAL_AGENTS_KEY = 'mr.proto.localAgents.v1';
  const AGENT_PAIRING_KEY = 'mr.proto.agentPairing.v1';
  const WIZARD_STEP_IDS = ['scan', 'rules', 'suggestions', 'plan'];
  const MEDIA_TYPES = new Set(['movie', 'series', 'anime', 'doc', 'audio']);
  const CRON_DOW = ['1', '2', '3', '4', '5', '6', '0'];
  const RULE_CHAIN_TYPES = [
    'EXCLUSION_SIDECAR',
    'NAME_STANDARDIZATION',
    'FOLDER_LAYOUT',
    'DUPLICATE_DETECTION',
    'METADATA_ENRICHMENT',
  ];

  const DEFAULT_RULE_CHAIN = [
    {
      id: 'rc-1',
      type: 'EXCLUSION_SIDECAR',
      label: 'Sidecars & exclusions',
      enabled: true,
      params: '/sample, *.tmp, @eaDir · move .srt/.nfo/.ass',
    },
    {
      id: 'rc-2',
      type: 'NAME_STANDARDIZATION',
      label: 'Canonical naming',
      enabled: true,
      params: 'esTitles=true · keepTech=true',
    },
    {
      id: 'rc-3',
      type: 'FOLDER_LAYOUT',
      label: 'Work-based folders',
      enabled: true,
      params: 'layout=work',
    },
    {
      id: 'rc-4',
      type: 'DUPLICATE_DETECTION',
      label: 'Hash + fuzzy dedup',
      enabled: true,
      params: 'sha256 + fuzzy>=85% · never auto-delete',
    },
    {
      id: 'rc-5',
      type: 'METADATA_ENRICHMENT',
      label: 'Optional metadata hints',
      enabled: false,
      params: 'untrusted-ai · review required',
    },
  ];

  const DAYS = {
    es: ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'],
    en: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    ca: ['Dl', 'Dt', 'Dc', 'Dj', 'Dv', 'Ds', 'Dg'],
  };

  const DEFAULT_GLOBAL_RULES = {
    layout: 'work', // 'work' | 'flat'
    esTitles: true,
    keepTech: true,
    audioTemplate: '{artist}/{album} ({year})/{track:02d} - {title}.{ext}',
    sidecarPolicy: 'move', // 'move' | 'review' | 'leave'
    pinnedAliases: ['One Piece', 'Kimetsu no Yaiba'],
    exclusions: ['/sample', '*.tmp', '@eaDir'],
  };

  const DEFAULT_DUP_CONFIG = {
    exactHash: true,
    partialHash: true,
    fuzzyTitlePct: 85,
    durationToleranceSec: 15,
    keepVariants: true,
    ignoreSidecars: true,
    quarantinePath: '/_quarantine/duplicates',
  };

  const DEFAULT_DUPLICATES = [
    {
      id: 'dup-1',
      kind: 'exact',
      label: 'SHA-256 · identical payload',
      files: [
        'E:\\peliculas\\Clasicos\\El Padrino (1972)\\El.Padrino.1972.1080p.mkv',
        '//nas-media/archivo/El.Padrino.1972.1080p.copy.mkv',
      ],
      size: '13.89 GiB',
      resolution: 'pending', // 'pending' | 'keepBoth' | 'quarantine' | 'resolved'
    },
    {
      id: 'dup-2',
      kind: 'probable',
      label: 'Duration + title match (4K vs 1080p)',
      files: [
        'E:\\peliculas\\Ciencia Ficcion\\Dune Parte Dos (2024)\\Dune.Parte.Dos.2024.2160p.HDR.mkv',
        '//nas-media/peliculas/Dune.Parte.Dos.2024.1080p.WEB-DL.mkv',
      ],
      size: '24.03 GiB / 8.12 GiB',
      resolution: 'pending',
    },
    {
      id: 'dup-3',
      kind: 'collision',
      label: 'Filename collision (target already exists)',
      files: [
        'J:\\peliculas\\Anime\\Kimetsu no Yaiba\\Mugen Train (2020)\\Kimetsu.no.Yaiba.Mugen.2160p.mkv',
        '//nas-media/anime/Kimetsu no Yaiba/Mugen Train (2020).mkv',
      ],
      size: '18.49 GiB',
      resolution: 'pending',
    },
  ];

  const DEFAULT_SUGGESTIONS = [
    {
      id: 'sug-1',
      source: 'server',
      title: 'Canonical alias protection · One Piece',
      from: 'J:\\peliculas\\Anime\\One Piece\\Season 20\\One.Piece.S20E1015.1080p.mkv',
      to: 'Anime/One Piece/Season 20/One Piece - S20E1015 [1080p].mkv',
      status: 'pending', // 'pending' | 'approved' | 'rejected' | 'deferred'
      note: 'Deterministic pinned alias rule',
    },
    {
      id: 'sug-2',
      source: 'server',
      title: 'Sidecar pairing · Dune Parte Dos',
      from: 'E:\\peliculas\\Ciencia Ficcion\\Dune Parte Dos (2024)\\Dune.Parte.Dos.2024.es.srt',
      to: 'Peliculas/Dune Parte Dos (2024)/Dune Parte Dos (2024).es.srt',
      status: 'pending',
      note: 'Sidecar policy: move alongside main video',
    },
    {
      id: 'sug-3',
      source: 'ai',
      title: 'Unmatched OVA naming proposal',
      from: 'J:\\peliculas\\Anime\\El viaje de Chihiro (2001)\\Chihiro.2001.1080p.x265.mkv',
      to: 'Peliculas/El viaje de Chihiro (2001)/El viaje de Chihiro (2001) [1080p].mkv',
      status: 'pending',
      note: 'Model confidence 0.78 — verify release title manually',
    },
    {
      id: 'sug-4',
      source: 'ai',
      title: 'Orphan audio folder suggestion',
      from: 'G:\\Audio\\BSO\\Interstellar OST\\02.Cornfield.Chase.flac',
      to: 'Audio/Hans Zimmer/Interstellar OST (2014)/02 - Cornfield Chase.flac',
      status: 'pending',
      note: 'Artist inferred from OST metadata — verify manually',
    },
  ];



  /* ---------------- Persistence Helpers ---------------- */

  function readJson(key, fallback) {
    try {
      const raw = window.localStorage.getItem(key);
      if (raw) return JSON.parse(raw);
    } catch (_e) {
      // ignore
    }
    return fallback;
  }

  function writeJson(key, val) {
    try {
      window.localStorage.setItem(key, JSON.stringify(val));
    } catch (_e) {
      // ignore
    }
  }

  function normalizeUnit(u) {
    const rawType = String(u.type || u.kind || 'local').toLowerCase();
    const type =
      rawType.includes('unc') || rawType.includes('smb')
        ? 'unc'
        : rawType.includes('usb')
          ? 'usb'
          : 'local';
    const totalGiB =
      u.totalGiB === null || u.totalGiB === undefined || u.totalGiB === ''
        ? null
        : Number(u.totalGiB);
    return {
      id: String(u.id || u.name || 'UNIT-' + Date.now()),
      name: String(u.name || u.id || 'Unit'),
      type,
      kind: u.kind ? String(u.kind) : rawType.includes('local_agent') ? 'local_agent' : type,
      agentId: u.agentId ? String(u.agentId) : null,
      reachable: u.reachable === false ? false : true,
      path: String(u.path || u.id || '/'),
      access: u.access === 'rw' ? 'rw' : 'ro',
      status: u.status === 'offline' ? 'offline' : 'online',
      totalGiB: Number.isFinite(totalGiB) && totalGiB > 0 ? Math.round(totalGiB) : null,
      usedGiB: Math.max(0, Math.round(Number(u.usedGiB) || 0)),
      fileCount: Math.max(0, Number(u.fileCount) || 0),
    };
  }

  function loadUnits() {
    const stored = readJson(UNITS_KEY, null);
    if (Array.isArray(stored) && stored.length) {
      return stored.map(normalizeUnit);
    }
    const cat = window.MovieRecordCatalogStore;
    const seeded = (cat && typeof cat.getUnits === 'function' ? cat.getUnits() : []).map(
      normalizeUnit,
    );
    if (seeded.length) {
      writeJson(UNITS_KEY, seeded);
      return seeded;
    }
    return [];
  }

  function saveUnits(list) {
    units = list;
    writeJson(UNITS_KEY, list);
  }

  function loadGlobalRules() {
    const raw = readJson(GLOBAL_RULES_KEY, null);
    return Object.assign({}, DEFAULT_GLOBAL_RULES, raw && typeof raw === 'object' ? raw : {}, {
      pinnedAliases:
        raw && Array.isArray(raw.pinnedAliases)
          ? raw.pinnedAliases.slice()
          : DEFAULT_GLOBAL_RULES.pinnedAliases.slice(),
      exclusions:
        raw && Array.isArray(raw.exclusions)
          ? raw.exclusions.slice()
          : DEFAULT_GLOBAL_RULES.exclusions.slice(),
    });
  }

  function saveGlobalRules(rules) {
    globalRules = rules;
    writeJson(GLOBAL_RULES_KEY, rules);
  }

  function loadDupConfig() {
    const raw = readJson(DUP_CONFIG_KEY, null);
    const merged = Object.assign({}, DEFAULT_DUP_CONFIG, raw && typeof raw === 'object' ? raw : {});
    merged.exactHash = Boolean(merged.exactHash);
    merged.partialHash = Boolean(merged.partialHash);
    merged.keepVariants = Boolean(merged.keepVariants);
    merged.ignoreSidecars = Boolean(merged.ignoreSidecars);
    const pct = Number(merged.fuzzyTitlePct);
    merged.fuzzyTitlePct = Number.isFinite(pct) ? Math.max(50, Math.min(100, Math.round(pct))) : 85;
    const tol = Number(merged.durationToleranceSec);
    merged.durationToleranceSec = Number.isFinite(tol) ? Math.max(0, Math.round(tol)) : 15;
    merged.quarantinePath =
      typeof merged.quarantinePath === 'string' && merged.quarantinePath.trim()
        ? merged.quarantinePath.trim()
        : DEFAULT_DUP_CONFIG.quarantinePath;
    return merged;
  }

  function saveDupConfig(cfg) {
    dupConfig = cfg;
    writeJson(DUP_CONFIG_KEY, cfg);
  }

  function loadRuleChain() {
    const raw = readJson(RULE_CHAIN_KEY, null);
    if (!Array.isArray(raw)) {
      return DEFAULT_RULE_CHAIN.map((r) => Object.assign({}, r));
    }
    return raw
      .filter((r) => r && typeof r === 'object')
      .map((r, idx) => ({
        id: String(r.id || 'rc-' + (idx + 1)),
        type: RULE_CHAIN_TYPES.includes(r.type) ? r.type : 'NAME_STANDARDIZATION',
        label: String(r.label || r.type || 'Rule ' + (idx + 1)),
        enabled: r.enabled !== false,
        params: typeof r.params === 'string' ? r.params : '',
      }));
  }

  function saveRuleChain(chain) {
    ruleChain = chain;
    writeJson(RULE_CHAIN_KEY, chain);
  }

  function getScanContentTypes(l) {
    return [
      { key: 'video', label: l.ctVideo },
      { key: 'audio', label: l.ctAudio },
      { key: 'roms', label: l.ctRoms },
      { key: 'sidecars', label: l.ctSidecars },
    ];
  }

  function loadFlow() {
    const raw = readJson(FLOW_KEY, null);
    const base = {
      demoFreeJump: false,
      completed: {
        scan: false,
        rules: false,
        suggestions: false,
        plan: false,
      },
      lastScanJobId: null,
      runOverrides: {}, // keys matching DEFAULT_GLOBAL_RULES
      suggestions: DEFAULT_SUGGESTIONS.map((s) => Object.assign({}, s)),
      duplicates: DEFAULT_DUPLICATES.map((d) => Object.assign({}, d, { files: d.files.slice() })),
    };
    if (!raw || typeof raw !== 'object') return base;
    return Object.assign(base, raw, {
      completed: Object.assign({}, base.completed, raw.completed || {}),
      runOverrides: Object.assign({}, raw.runOverrides || {}),
      suggestions: Array.isArray(raw.suggestions) ? raw.suggestions : base.suggestions,
      duplicates: Array.isArray(raw.duplicates) ? raw.duplicates : base.duplicates,
    });
  }

  function saveFlow() {
    writeJson(FLOW_KEY, flow);
  }

  /* ---------------- Mutable Runtime State ---------------- */

  const state = {
    viewMode: 'hub', // 'hub' | 'wizard'
    activeTab: 'units', // 'units' | 'explorer' | 'jobs'
    wizardStep: 'scan', // 'scan' | 'rules' | 'suggestions' | 'plan'
    postAddUnit: null, // recently created unit for inline scan CTA
    activeModal: null, // null | 'global-rules' | 'dup-config'
  };

  let units = [];
  let globalRules = loadGlobalRules();
  let dupConfig = loadDupConfig();
  let ruleChain = loadRuleChain();
  let flow = loadFlow();
  let lastTestByUnit = Object.create(null);
  let editingSuggestionId = null;
  let configModalCleanup = null;

  let scanState = {
    selectedUnits: [],
    selectedPaths: [],
    scope: 'full',
    subpath: '',
    ffprobe: true,
    mediainfo: true,
    contentTypes: {
      video: true,
      audio: true,
      roms: true,
      sidecars: true,
    },
    generateKodiNfo: true,
    cronFreq: 'weekly', // 'manual' | 'daily' | 'weekly' | 'monthly'
    cronHour: '03',
    cronMin: '00',
    cronDom: '1',
    cronDays: ['1', '4'],
  };

  let explorerState = {
    view: 'table', // 'table' | 'tree' | 'heatmap'
    pathStack: [],
    expanded: new Set(),
    treeJumpOpen: false,
    treeJumpExpanded: new Set(),
    sortField: 'name',
    sortDir: 'asc',
    dirsFirst: true,
    treePage: 1,
    treePageSize: 25,
  };

  let quarantineState = {
    moveUnlocked: false,
    deleteUnlocked: false,
  };

  /* ---------------- Utility Helpers ---------------- */

  function store() {
    return window.MovieRecordCatalogStore;
  }

  function fmtBytes(n) {
    return store().formatBytes(n);
  }

  function fmtGiBCapacity(gib) {
    if (gib >= 1024) return (gib / 1024).toFixed(2) + ' TiB';
    return gib + ' GiB';
  }


  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = String(text);
    return node;
  }

  function pad2(v) {
    return String(v).padStart(2, '0');
  }

  function activeOverrideCount() {
    return Object.keys(flow.runOverrides || {}).length;
  }

  function sortCronDays(days) {
    return (Array.isArray(days) ? days.slice() : []).sort(
      (a, b) => CRON_DOW.indexOf(a) - CRON_DOW.indexOf(b),
    );
  }

  function buildCronExpression() {
    const mm = pad2(Number(scanState.cronMin) || 0);
    const hh = pad2(Number(scanState.cronHour) || 0);
    if (scanState.cronFreq === 'manual') return '— (manual)';
    if (scanState.cronFreq === 'daily') return mm + ' ' + hh + ' * * *';
    if (scanState.cronFreq === 'monthly') {
      const dom = Math.max(1, Math.min(28, Number(scanState.cronDom) || 1));
      return mm + ' ' + hh + ' ' + dom + ' * *';
    }
    const sorted = sortCronDays(scanState.cronDays);
    const dow = sorted.length ? sorted.join(',') : '1';
    return mm + ' ' + hh + ' * * ' + dow;
  }

  function buildCronSummary(l) {
    const hh = pad2(Number(scanState.cronHour) || 0);
    const mm = pad2(Number(scanState.cronMin) || 0);
    if (scanState.cronFreq === 'manual') return l.summaryManual;
    if (scanState.cronFreq === 'daily') return l.summaryDaily(hh, mm);
    if (scanState.cronFreq === 'monthly') {
      const dom = Math.max(1, Math.min(28, Number(scanState.cronDom) || 1));
      return l.summaryMonthly(dom, hh, mm);
    }
    const lang = window.MovieRecordShell.prefs.get().language;
    const names = DAYS[lang] || DAYS.es;
    const selected = sortCronDays(scanState.cronDays)
      .map((d) => names[CRON_DOW.indexOf(d)] || d)
      .filter(Boolean);
    return l.summaryWeekly(selected.join(', ') || names[0], hh, mm);
  }

  function effectiveRule(key) {
    if (Object.prototype.hasOwnProperty.call(flow.runOverrides, key)) {
      return { value: flow.runOverrides[key], overridden: true };
    }
    return { value: globalRules[key], overridden: false };
  }

  function setRunOverride(key, value) {
    flow.runOverrides[key] = value;
    saveFlow();
  }

  function resetRunOverride(key) {
    delete flow.runOverrides[key];
    saveFlow();
  }

  function syncUrl() {
    try {
      const url = new URL(window.location.href);
      if (state.viewMode === 'wizard') {
        url.searchParams.set('mode', 'wizard');
        url.searchParams.set('step', state.wizardStep);
        url.searchParams.delete('tab');
      } else {
        url.searchParams.delete('mode');
        url.searchParams.set('step', state.activeTab);
        url.searchParams.delete('tab');
      }
      window.history.replaceState({}, '', url.toString());
    } catch (_e) {
      // ignore
    }
  }


  S.UNITS_KEY = UNITS_KEY;
  S.GLOBAL_RULES_KEY = GLOBAL_RULES_KEY;
  S.DUP_CONFIG_KEY = DUP_CONFIG_KEY;
  S.RULE_CHAIN_KEY = RULE_CHAIN_KEY;
  S.MASTERS_KEY = MASTERS_KEY;
  S.FLOW_KEY = FLOW_KEY;
  S.HUB_TABS = HUB_TABS;
  S.LOCAL_AGENTS_KEY = LOCAL_AGENTS_KEY;
  S.AGENT_PAIRING_KEY = AGENT_PAIRING_KEY;
  S.WIZARD_STEP_IDS = WIZARD_STEP_IDS;
  S.MEDIA_TYPES = MEDIA_TYPES;
  S.CRON_DOW = CRON_DOW;
  S.RULE_CHAIN_TYPES = RULE_CHAIN_TYPES;
  S.DEFAULT_RULE_CHAIN = DEFAULT_RULE_CHAIN;
  S.DAYS = DAYS;
  S.DEFAULT_GLOBAL_RULES = DEFAULT_GLOBAL_RULES;
  S.DEFAULT_DUP_CONFIG = DEFAULT_DUP_CONFIG;
  S.DEFAULT_DUPLICATES = DEFAULT_DUPLICATES;
  S.DEFAULT_SUGGESTIONS = DEFAULT_SUGGESTIONS;
  S.readJson = readJson;
  S.writeJson = writeJson;
  S.normalizeUnit = normalizeUnit;
  S.loadUnits = loadUnits;
  S.saveUnits = saveUnits;
  S.loadGlobalRules = loadGlobalRules;
  S.saveGlobalRules = saveGlobalRules;
  S.loadDupConfig = loadDupConfig;
  S.saveDupConfig = saveDupConfig;
  S.loadRuleChain = loadRuleChain;
  S.saveRuleChain = saveRuleChain;
  S.getScanContentTypes = getScanContentTypes;
  S.loadFlow = loadFlow;
  S.saveFlow = saveFlow;
  S.state = state;
  Object.defineProperty(S, 'units', { get: () => units, set: (v) => { units = v; }, configurable: true });
  Object.defineProperty(S, 'globalRules', { get: () => globalRules, set: (v) => { globalRules = v; }, configurable: true });
  Object.defineProperty(S, 'dupConfig', { get: () => dupConfig, set: (v) => { dupConfig = v; }, configurable: true });
  Object.defineProperty(S, 'ruleChain', { get: () => ruleChain, set: (v) => { ruleChain = v; }, configurable: true });
  Object.defineProperty(S, 'flow', { get: () => flow, set: (v) => { flow = v; }, configurable: true });
  Object.defineProperty(S, 'lastTestByUnit', { get: () => lastTestByUnit, set: (v) => { lastTestByUnit = v; }, configurable: true });
  Object.defineProperty(S, 'editingSuggestionId', { get: () => editingSuggestionId, set: (v) => { editingSuggestionId = v; }, configurable: true });
  Object.defineProperty(S, 'configModalCleanup', { get: () => configModalCleanup, set: (v) => { configModalCleanup = v; }, configurable: true });
  Object.defineProperty(S, 'scanState', { get: () => scanState, set: (v) => { scanState = v; }, configurable: true });
  Object.defineProperty(S, 'explorerState', { get: () => explorerState, set: (v) => { explorerState = v; }, configurable: true });
  Object.defineProperty(S, 'quarantineState', { get: () => quarantineState, set: (v) => { quarantineState = v; }, configurable: true });
  S.store = store;
  S.fmtBytes = fmtBytes;
  S.fmtGiBCapacity = fmtGiBCapacity;
  S.el = el;
  S.pad2 = pad2;
  S.activeOverrideCount = activeOverrideCount;
  S.sortCronDays = sortCronDays;
  S.buildCronExpression = buildCronExpression;
  S.buildCronSummary = buildCronSummary;
  S.effectiveRule = effectiveRule;
  S.setRunOverride = setRunOverride;
  S.resetRunOverride = resetRunOverride;
  S.syncUrl = syncUrl;
})();
