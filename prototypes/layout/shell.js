/* MovieRecord Prototype Studio v3 — Shared Shell Runtime
 * Manages:
 * - Versioned localStorage preferences (mr.proto.*) with tolerant comfy -> compact migration
 * - Capability-driven navigation from capabilities.mock.json using a closed allow-list
 * - Sticky header height sync (--mr-header-h) + scroll-shrink
 * - Sticky left sidebar (desktop collapse) & mobile overlay sidebar (from avatar menu)
 * - Live-SVG 20-effect MovieRecord Glitch Logo mount & quick-controls avatar menu
 * - Shared synthetic job queue (mr.proto.jobs) connecting Storage Hub -> Jobs page
 * Zero external requests. Safe DOM/textContent usage for dynamic data.
 */
(function (global) {
  'use strict';

  const PREFS_KEY = 'mr.proto.preferences';
  const LEGACY_PREFS_KEY = 'mr.prototype.preferences';
  const FIXTURE_KEY = 'mr.proto.capFixture';
  const JOBS_KEY = 'mr.proto.jobs';
  const CUSTOM_THEMES_KEY = 'mr.proto.customThemes.v1';

  const ALLOWED_THEMES = new Set([
    'dark',
    'dark-gray',
    'light',
    'light-gray',
    'light-atelier',
    'office-daylight',
    'nordic-paper',
    'swiss-grid',
    'slate-dusk',
    'system',
  ]);
  const ALLOWED_DENSITIES = new Set(['compact', 'standard', 'spacious']);
  const ALLOWED_HEADERS = new Set(['tall', 'short']);
  const ALLOWED_LANGS = new Set(['es', 'en', 'ca']);
  const ALLOWED_ROLES = new Set(['admin', 'curator', 'viewer']);

  const ALLOWED_ROUTES = Object.freeze({
    DashboardPage: 'panel.html',
    StoragePage: 'storage.html',
    JobsPage: 'jobs.html',
    LibrariesPage: 'libraries.html',
    CollectionsPage: 'collections.html',
    ViewerPage: 'viewer.html',
    ViewerDetailPage: 'viewer-detail.html',
    ViewerProfilesPage: 'viewer-profiles.html',
    MastersPage: 'masters.html',
    SystemHealthPage: 'system-health.html',
    UsersPage: 'users.html',
    ProfilePage: 'profile.html',
    DesignSystemPage: 'design-system.html',
    ThemeStudioPage: 'theme-studio.html',
    KeycloakLoginPage: 'keycloak-login.html',
  });

  const FALLBACK_CAPS = [
    {
      id: 'dashboard',
      labelKey: 'navHome',
      icon: 'home',
      href: 'panel.html',
      group: 'ops',
      order: 10,
      moduleState: 'active',
      component: 'DashboardPage',
    },
    {
      id: 'storage',
      labelKey: 'navStorage',
      icon: 'storage',
      href: 'storage.html',
      group: 'ops',
      order: 20,
      moduleState: 'active',
      component: 'StoragePage',
    },
    {
      id: 'jobs',
      labelKey: 'navJobs',
      icon: 'jobs',
      href: 'jobs.html',
      group: 'ops',
      order: 30,
      moduleState: 'active',
      component: 'JobsPage',
    },
    {
      id: 'libraries',
      labelKey: 'navLibraries',
      icon: 'libraries',
      href: 'libraries.html',
      group: 'ops',
      order: 40,
      moduleState: 'active',
      component: 'LibrariesPage',
    },
    {
      id: 'users',
      labelKey: 'navUsers',
      icon: 'users',
      href: 'users.html',
      group: 'admin',
      order: 50,
      moduleState: 'active',
      component: 'UsersPage',
    },
    {
      id: 'profile',
      labelKey: 'navProfile',
      icon: 'profile',
      href: 'profile.html',
      group: 'admin',
      order: 60,
      moduleState: 'active',
      component: 'ProfilePage',
    },
    {
      id: 'design-system',
      labelKey: 'navDs',
      icon: 'palette',
      href: 'design-system.html',
      group: 'design',
      order: 70,
      moduleState: 'active',
      component: 'DesignSystemPage',
    },
    {
      id: 'keycloak-login',
      labelKey: 'navKeycloak',
      icon: 'lock',
      href: 'keycloak-login.html',
      group: 'hidden',
      order: 99,
      moduleState: 'active',
      component: 'KeycloakLoginPage',
    },
  ];

  const ICONS = {
    home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V20h14V9.5"/></svg>',
    storage:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 1.66 3.58 3 8 3s8-1.34 8-3V5"/><path d="M4 12c0 1.66 3.58 3 8 3s8-1.34 8-3"/></svg>',
    jobs: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12h4l3-7 4 14 3-7h4"/></svg>',
    libraries:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5V5a2 2 0 0 1 2-2h12v18H6a2 2 0 0 1-2-1.5Z"/><path d="M8 7h6"/><path d="M8 11h6"/></svg>',
    users:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8" r="3"/><path d="M3 19c0-3 2.7-5 6-5s6 2 6 5"/><circle cx="17" cy="9" r="2.2"/><path d="M16 19c0-2 1.5-3.6 3.5-4"/></svg>',
    profile:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M4 20c0-4 3.6-6.5 8-6.5s8 2.5 8 6.5"/></svg>',
    palette:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><circle cx="9" cy="10" r="1"/><circle cx="13" cy="8" r="1"/><circle cx="16" cy="12" r="1"/></svg>',
    lock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>',
    collapse:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16"/><path d="m14 9-3 3 3 3"/></svg>',
    expand:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16"/><path d="m13 9 3 3-3 3"/></svg>',
  };

  const DEFAULT_PREFS = {
    theme: 'dark',
    density: 'standard',
    headerSize: 'tall',
    headerScrollShrink: true,
    sidebarCollapsed: false,
    language: 'es',
    avatar: 'MR-1',
    role: 'admin',
    glitchAuto: true,
    glitchEffect: 'auto',
  };

  const DEFAULT_JOBS = [
    {
      id: 'JOB-2053',
      type: 'QUARANTINE_PURGE',
      title: 'Borrado definitivo desde Cuarentena (Triple verificación)',
      source: 'Cuarentena → 3 duplicados exactos verificados',
      status: 'done',
      progress: 100,
      stage: 4,
      createdAt: '2026-12-24T00:25:00Z',
      leaseOwner: 'completed (fence #426)',
      itemsTotal: 3,
      itemsDone: 3,
      warnings: 0,
      errors: 0,
      logs: [
        '[00:25:01] INFO  Step-up triple verification passed (CAPTCHA + phrase + sum)',
        '[00:25:02] INFO  Removed 3 quarantined exact duplicates (audit record persisted)',
      ],
    },
    {
      id: 'JOB-2052',
      type: 'METADATA_ENRICH',
      title: 'Enriquecimiento de metadatos externos (opt-in)',
      source: 'Películas · 42 obras (sin rutas privadas)',
      status: 'review',
      progress: 100,
      stage: 3,
      createdAt: '2026-12-24T00:18:00Z',
      leaseOwner: 'released (fence #424)',
      itemsTotal: 42,
      itemsDone: 42,
      warnings: 6,
      errors: 0,
      logs: [
        '[00:18:01] INFO  Sanitized title/year/type tokens only (zero local paths sent)',
        '[00:18:09] INFO  Applied precedence: Manual > Local .nfo > External provider',
        '[00:18:10] WARN  6 title conflicts queued for review',
      ],
    },
    {
      id: 'JOB-2051',
      type: 'COLLECTION_REFRESH',
      title: 'Materializar colección · Cine Sci-Fi',
      source: 'Colección personal → Rev #2 → #3',
      status: 'done',
      progress: 100,
      stage: 4,
      createdAt: '2026-12-24T00:12:00Z',
      leaseOwner: 'completed (fence #422)',
      itemsTotal: 38,
      itemsDone: 38,
      warnings: 0,
      errors: 0,
      logs: [
        '[00:12:01] INFO  Evaluating saved filter rules over granted Libraries',
        '[00:12:02] INFO  Materialized Rev #3 (+4 added, -1 removed)',
      ],
    },
    {
      id: 'JOB-2049',
      type: 'SERIES_GAP_REPORT',
      title: 'Reporte de episodios faltantes · Series y Anime',
      source: 'Catalog → S01+ gaps (S00/OVAs separate)',
      status: 'done',
      progress: 100,
      stage: 4,
      createdAt: '2026-12-23T23:10:00Z',
      leaseOwner: 'completed (fence #421)',
      itemsTotal: 3,
      itemsDone: 3,
      warnings: 2,
      errors: 0,
      logs: [
        '[23:10:01] INFO  Scanning sequence gaps across Series and Anime',
        '[23:10:03] WARN  One Piece S20: missing E1018, E1019 (S00/OVAs excluded)',
        '[23:10:03] WARN  Andor S01: missing E04',
        '[23:10:04] INFO  Tree report ready',
      ],
    },
    {
      id: 'JOB-2050',
      type: 'LOG_PURGE',
      title: 'Purga configurable de logs rutinarios',
      source: 'PostgreSQL job logs (> 90 días)',
      status: 'queued',
      progress: 0,
      stage: 0,
      olderThanDays: 90,
      createdAt: '2026-12-24T00:05:00Z',
      leaseOwner: 'pending',
      itemsTotal: 1240,
      itemsDone: 0,
      warnings: 0,
      errors: 0,
      logs: ['[00:05:00] INFO  Scheduled manual log purge preview (> 90 days, audit logs kept)'],
    },
    {
      id: 'JOB-2048',
      title: 'Escaneo + Normalización · NAS-MEDIA',
      source: 'NAS-MEDIA (/media/peliculas, /media/series)',
      status: 'running',
      progress: 64,
      stage: 2,
      createdAt: '2026-12-22T00:40:00Z',
      leaseOwner: 'runner-01 (fence #418)',
      itemsTotal: 1420,
      itemsDone: 909,
      warnings: 14,
      errors: 0,
      logs: [
        '[00:40:01] INFO  Lease acquired: runner-01 fence=#418',
        '[00:40:04] INFO  Mounted source NAS-MEDIA (read-only discovery)',
        '[00:41:12] INFO  Indexed 909/1420 files (sha256 partial fingerprint)',
        '[00:42:08] WARN  14 ambiguous titles queued for human review',
      ],
    },
    {
      id: 'JOB-2047',
      title: 'Detección de duplicados · USB-BACKUP',
      source: 'USB-BACKUP (/archivo)',
      status: 'review',
      progress: 100,
      stage: 3,
      createdAt: '2026-12-21T22:15:00Z',
      leaseOwner: 'released (fence #415)',
      itemsTotal: 380,
      itemsDone: 380,
      warnings: 9,
      errors: 0,
      logs: [
        '[22:15:02] INFO  Started duplicate detection on USB-BACKUP',
        '[22:18:45] INFO  Found 4 exact matches and 5 probable matches',
        '[22:18:46] INFO  Waiting for human resolution — zero files deleted',
      ],
    },
    {
      id: 'JOB-2046',
      title: 'Publicar Biblioteca · Familia',
      source: 'Catalog → Rev #14 → #15',
      status: 'done',
      progress: 100,
      stage: 4,
      createdAt: '2026-12-21T19:00:00Z',
      leaseOwner: 'completed (fence #410)',
      itemsTotal: 612,
      itemsDone: 612,
      warnings: 0,
      errors: 0,
      logs: [
        '[19:00:01] INFO  Staging immutable revision #15',
        '[19:00:03] INFO  Applied pinned inclusions (12) and exclusions (3)',
        '[19:00:03] INFO  Atomic pointer switch complete',
      ],
    },
    {
      id: 'JOB-2045',
      title: 'Escaneo · DISCO-OFFLINE',
      source: 'DISCO-OFFLINE (E:/anime)',
      status: 'error',
      progress: 28,
      stage: 1,
      createdAt: '2026-12-21T15:30:00Z',
      leaseOwner: 'released (fence #404)',
      itemsTotal: 220,
      itemsDone: 61,
      warnings: 1,
      errors: 1,
      logs: [
        '[15:30:01] INFO  Scanning removable source DISCO-OFFLINE',
        '[15:31:10] ERROR Mount unavailable — marked offline (NOT deleted)',
      ],
    },
  ];

  function migratePrefs(raw) {
    const out = Object.assign({}, DEFAULT_PREFS);
    if (!raw || typeof raw !== 'object') return out;
    if (
      ALLOWED_THEMES.has(raw.theme) ||
      (typeof raw.theme === 'string' && raw.theme.startsWith('custom:'))
    ) {
      out.theme = raw.theme;
    }
    if (raw.density === 'comfy') {
      out.density = 'compact';
    } else if (ALLOWED_DENSITIES.has(raw.density)) {
      out.density = raw.density;
    }
    if (ALLOWED_HEADERS.has(raw.headerSize)) out.headerSize = raw.headerSize;
    if (typeof raw.headerScrollShrink === 'boolean')
      out.headerScrollShrink = raw.headerScrollShrink;
    if (typeof raw.sidebarCollapsed === 'boolean') out.sidebarCollapsed = raw.sidebarCollapsed;
    if (ALLOWED_LANGS.has(raw.language)) out.language = raw.language;
    if (typeof raw.avatar === 'string' && raw.avatar.trim()) out.avatar = raw.avatar.trim();
    if (ALLOWED_ROLES.has(raw.role)) out.role = raw.role;
    if (typeof raw.glitchAuto === 'boolean') out.glitchAuto = raw.glitchAuto;
    if (typeof raw.glitchEffect === 'string') out.glitchEffect = raw.glitchEffect;
    return out;
  }

  function readPrefs() {
    try {
      const saved = global.localStorage.getItem(PREFS_KEY);
      if (saved) return migratePrefs(JSON.parse(saved));
      const legacy = global.localStorage.getItem(LEGACY_PREFS_KEY);
      if (legacy) {
        const migrated = migratePrefs(JSON.parse(legacy));
        global.localStorage.setItem(PREFS_KEY, JSON.stringify(migrated));
        return migrated;
      }
    } catch (_e) {
      // Ignore storage errors in sandboxed/private contexts
    }
    return Object.assign({}, DEFAULT_PREFS);
  }

  let currentPrefs = readPrefs();
  const listeners = new Set();

  function readCustomThemes() {
    try {
      const raw = global.localStorage.getItem(CUSTOM_THEMES_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch (_e) {
      return [];
    }
  }

  function applyCustomThemeStyle(themeId) {
    const STYLE_ID = 'mr-custom-theme-style';
    let styleEl = document.getElementById(STYLE_ID);
    if (!themeId || !themeId.startsWith('custom:')) {
      if (styleEl) styleEl.textContent = '';
      return null;
    }
    const id = themeId.slice('custom:'.length);
    const list = readCustomThemes();
    const found = list.find((item) => item && (item.id === id || item.id === themeId));
    if (!found) {
      if (styleEl) styleEl.textContent = '';
      return null;
    }
    if (!styleEl) {
      styleEl = document.createElement('style');
      styleEl.id = STYLE_ID;
      document.head.appendChild(styleEl);
    }
    const vars = found.vars && typeof found.vars === 'object' ? found.vars : {};
    const decls = Object.keys(vars)
      .filter((k) => k.startsWith('--'))
      .map((k) => `  ${k}: ${vars[k]};`)
      .join('\n');
    const scheme = found.colorScheme === 'light' ? 'light' : 'dark';
    const extraCss = typeof found.css === 'string' ? found.css : '';
    styleEl.textContent = `:root[data-theme='${themeId}'] {\n  color-scheme: ${scheme};\n${decls}\n}\n${extraCss}`;
    return found;
  }

  function applyPrefsToDocument(prefs) {
    const root = document.documentElement;
    root.dataset.theme = prefs.theme;
    root.dataset.density = prefs.density;
    root.dataset.headerSize = prefs.headerSize;
    root.lang = prefs.language;

    const customTheme = applyCustomThemeStyle(prefs.theme);

    let bsTheme = prefs.theme;
    if (customTheme) {
      bsTheme = customTheme.colorScheme === 'light' ? 'light' : 'dark';
    } else if (bsTheme === 'dark-gray' || bsTheme === 'slate-dusk') {
      bsTheme = 'dark';
    } else if (
      bsTheme === 'light-gray' ||
      bsTheme === 'light-atelier' ||
      bsTheme === 'office-daylight' ||
      bsTheme === 'nordic-paper' ||
      bsTheme === 'swiss-grid'
    ) {
      bsTheme = 'light';
    } else if (bsTheme === 'system') {
      bsTheme =
        global.matchMedia && global.matchMedia('(prefers-color-scheme: light)').matches
          ? 'light'
          : 'dark';
    }
    root.dataset.bsTheme = bsTheme;
    syncHeaderHeight();
  }

  function saveAndNotifyPrefs(next) {
    currentPrefs = migratePrefs(next);
    try {
      global.localStorage.setItem(PREFS_KEY, JSON.stringify(currentPrefs));
    } catch (_e) {
      // ignore
    }
    applyPrefsToDocument(currentPrefs);
    listeners.forEach((fn) => {
      try {
        fn(Object.assign({}, currentPrefs));
      } catch (_e) {
        // ignore listener errors
      }
    });
    document.dispatchEvent(
      new CustomEvent('mr:prefs-changed', { detail: Object.assign({}, currentPrefs) }),
    );
  }

  const prefsApi = {
    get() {
      return Object.assign({}, currentPrefs);
    },
    set(patch) {
      saveAndNotifyPrefs(Object.assign({}, currentPrefs, patch));
    },
    reset() {
      saveAndNotifyPrefs(DEFAULT_PREFS);
    },
    subscribe(fn) {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    migrate: migratePrefs,
  };

  function t(key) {
    const dict =
      (global.MovieRecordShellI18n && global.MovieRecordShellI18n[currentPrefs.language]) ||
      (global.MovieRecordShellI18n && global.MovieRecordShellI18n.es) ||
      {};
    return dict[key] || key;
  }

  function readFixture() {
    try {
      return global.localStorage.getItem(FIXTURE_KEY) || 'all';
    } catch (_e) {
      return 'all';
    }
  }

  function applyFixture(caps, fixture) {
    const list = caps.map((c) => Object.assign({}, c));
    if (fixture === 'no-libraries') {
      const lib = list.find((c) => c.id === 'libraries');
      if (lib) lib.moduleState = 'inactive';
    } else if (fixture === 'deny-users') {
      const usr = list.find((c) => c.id === 'users');
      if (usr) usr.moduleState = 'denied';
    } else if (fixture === 'offline') {
      const st = list.find((c) => c.id === 'storage');
      if (st) st.moduleState = 'blocked';
    }
    return list;
  }

  let cachedCaps = [];
  let cachedCapsError = false;

  async function loadCapabilities(fixtureOverride) {
    const fixture = fixtureOverride || readFixture();
    cachedCapsError = false;
    if (fixture === 'error') {
      cachedCapsError = true;
      cachedCaps = FALLBACK_CAPS.filter((c) => c.id === 'dashboard' || c.id === 'profile');
      document.dispatchEvent(
        new CustomEvent('mr:capabilities-changed', {
          detail: { fixture, items: cachedCaps, error: true },
        }),
      );
      return { fixture, items: cachedCaps, error: true };
    }

    let raw = FALLBACK_CAPS;
    try {
      const res = await fetch('core/capabilities.mock.json', { cache: 'no-store' });
      if (res.ok) {
        const json = await res.json();
        if (Array.isArray(json)) raw = json;
      }
    } catch (_e) {
      // File protocol or offline fallback uses embedded synthetic list
    }

    const valid = raw
      .filter((item) => {
        if (!item || !ALLOWED_ROUTES[item.component]) {
          console.warn(
            '[MovieRecordShell] Ignored unknown capability/component:',
            item && item.id,
            item && item.component,
          );
          return false;
        }
        return true;
      })
      .map((item) => Object.assign({}, item, { href: ALLOWED_ROUTES[item.component] }))
      .sort((a, b) => (a.order || 0) - (b.order || 0));

    cachedCaps = applyFixture(valid, fixture);
    document.dispatchEvent(
      new CustomEvent('mr:capabilities-changed', {
        detail: { fixture, items: cachedCaps, error: false },
      }),
    );
    return { fixture, items: cachedCaps, error: false };
  }

  const capabilitiesApi = {
    ALLOWED_ROUTES,
    load: loadCapabilities,
    getFixture: readFixture,
    async setFixture(next) {
      try {
        global.localStorage.setItem(FIXTURE_KEY, next);
      } catch (_e) {
        // ignore
      }
      const res = await loadCapabilities(next);
      renderSidebar(activePageId);
      renderCapAlert(res.fixture, res.error);
      return res;
    },
    list() {
      return cachedCaps.slice();
    },
  };

  function readJobs() {
    try {
      const raw = global.localStorage.getItem(JOBS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length) {
          const seen = new Set(parsed.map((j) => j && j.id));
          const merged = parsed.slice();
          DEFAULT_JOBS.forEach((dj) => {
            if (!seen.has(dj.id)) {
              merged.push(Object.assign({}, dj, { logs: dj.logs.slice() }));
            }
          });
          return merged;
        }
      }
    } catch (_e) {
      // ignore
    }
    return DEFAULT_JOBS.map((j) => Object.assign({}, j, { logs: j.logs.slice() }));
  }

  function writeJobs(list) {
    try {
      global.localStorage.setItem(JOBS_KEY, JSON.stringify(list));
    } catch (_e) {
      // ignore
    }
    document.dispatchEvent(new CustomEvent('mr:jobs-changed', { detail: list }));
  }

  const jobsApi = {
    list: readJobs,
    get(id) {
      return readJobs().find((j) => j.id === id) || null;
    },
    add(job) {
      const list = readJobs();
      const id = job.id || 'JOB-' + (2049 + list.length);
      const entry = Object.assign(
        {
          id,
          title: 'Trabajo simulado',
          source: 'Simulated catalog',
          status: 'queued',
          progress: 0,
          stage: 0,
          createdAt: new Date().toISOString(),
          leaseOwner: 'pending',
          itemsTotal: 100,
          itemsDone: 0,
          warnings: 0,
          errors: 0,
          logs: [
            '[' + new Date().toISOString().slice(11, 19) + '] INFO  Job queued from prototype',
          ],
        },
        job,
        { id },
      );
      list.unshift(entry);
      writeJobs(list);
      return entry;
    },
    update(id, patch) {
      const list = readJobs();
      const idx = list.findIndex((j) => j.id === id);
      if (idx === -1) return null;
      list[idx] = Object.assign({}, list[idx], patch);
      writeJobs(list);
      return list[idx];
    },
  };

  function toast(message, kind) {
    let stack = document.getElementById('mr-shell-toasts');
    if (!stack) {
      stack = document.createElement('div');
      stack.id = 'mr-shell-toasts';
      stack.className = 'mr-shell-toasts';
      stack.setAttribute('aria-live', 'polite');
      document.body.appendChild(stack);
    }
    const el = document.createElement('div');
    el.className = 'mr-shell-toast' + (kind ? ' mr-shell-toast--' + kind : '');
    el.textContent = message;
    stack.appendChild(el);
    setTimeout(() => {
      el.remove();
    }, 3600);
  }

  function syncHeaderHeight() {
    const header = document.getElementById('mr-shell-header');
    if (!header) return;
    const h = Math.round(header.getBoundingClientRect().height);
    if (h > 0) {
      document.documentElement.style.setProperty('--mr-header-h', h + 'px');
    }
  }

  const FOOTER_VERSION_LABEL = 'v1.0b · proto 6.9';

  function getFooterText() {
    const raw = t('footerCopy');
    if (raw && raw !== 'footerCopy') {
      return raw.replace(/proto\s*\d+(?:\.\d+)?/i, 'proto 6.9');
    }
    return '© 2026 MovieRecord · ' + FOOTER_VERSION_LABEL;
  }

  function getHomeLabel() {
    if (currentPrefs.language === 'en') return 'Home';
    if (currentPrefs.language === 'ca') return 'Inici';
    return 'Inicio';
  }

  function setBreadcrumb(items) {
    const main = document.getElementById('main-content');
    if (!main) return null;
    let nav = main.querySelector('nav.mr-breadcrumbs');
    if (!nav) {
      nav = document.createElement('nav');
      nav.className = 'mr-breadcrumbs';
      nav.setAttribute('aria-label', 'Breadcrumb');
      main.insertBefore(nav, main.firstChild);
    }
    nav.textContent = '';

    const rawList = Array.isArray(items) ? items : [];
    const normalized = rawList.map((it) =>
      typeof it === 'string' ? { label: it } : it || { label: '' },
    );
    const hasRoot =
      normalized.length > 0 &&
      (normalized[0].href === 'panel.html' ||
        /^(inicio|home|inici)$/i.test(String(normalized[0].label || '').trim()));
    const list = hasRoot
      ? normalized
      : [{ label: getHomeLabel(), href: 'panel.html' }].concat(normalized);

    list.forEach((item, idx) => {
      if (idx > 0) {
        const sep = document.createElement('span');
        sep.className = 'mr-breadcrumbs__sep';
        sep.setAttribute('aria-hidden', 'true');
        sep.textContent = '/';
        nav.appendChild(sep);
      }
      const isLast = idx === list.length - 1;
      if (!isLast && (item.href || typeof item.onClick === 'function')) {
        const a = document.createElement('a');
        a.href = item.href || '#';
        a.textContent = item.label || '';
        if (typeof item.onClick === 'function') {
          a.addEventListener('click', (ev) => {
            if (!item.href || item.href === '#') ev.preventDefault();
            item.onClick(ev);
          });
        }
        nav.appendChild(a);
      } else {
        const span = document.createElement('span');
        span.textContent = item.label || '';
        if (isLast) span.setAttribute('aria-current', 'page');
        nav.appendChild(span);
      }
    });
    return nav;
  }

  let activePageId = 'dashboard';
  let lastMobileTrigger = null;

  function setMobileSidebarOpen(open) {
    const sidebar = document.getElementById('mr-sidebar');
    const backdrop = document.getElementById('mr-sidebar-backdrop');
    if (!sidebar || !backdrop) return;
    sidebar.classList.toggle('is-mobile-open', open);
    backdrop.hidden = !open;
    if (open) {
      const first = sidebar.querySelector('a, button');
      if (first) first.focus();
    } else if (lastMobileTrigger) {
      lastMobileTrigger.focus();
      lastMobileTrigger = null;
    }
  }

  function showShellTooltip(target, text) {
    if (!currentPrefs.sidebarCollapsed || !text) return;
    let tip = document.getElementById('mr-shell-tooltip');
    if (!tip) {
      tip = document.createElement('div');
      tip.id = 'mr-shell-tooltip';
      tip.className = 'mr-shell-tooltip';
      tip.setAttribute('role', 'tooltip');
      document.body.appendChild(tip);
    }
    const r = target.getBoundingClientRect();
    tip.textContent = text;
    tip.style.left = Math.round(r.right + 10) + 'px';
    tip.style.top = Math.round(r.top + r.height / 2) + 'px';
    tip.style.transform = 'translateY(-50%)';
    tip.hidden = false;
  }

  function hideShellTooltip() {
    const tip = document.getElementById('mr-shell-tooltip');
    if (tip) tip.hidden = true;
  }

  function renderSidebar(pageId) {
    const sidebar = document.getElementById('mr-sidebar');
    if (!sidebar) return;
    sidebar.textContent = '';
    hideShellTooltip();

    const groups = [
      { id: 'ops', title: t('groupOps') },
      { id: 'activity', title: t('navActivity') },
      { id: 'profile', title: t('groupProfile') },
      { id: 'admin', title: t('groupAdmin') },
      { id: 'design', title: t('groupDesign') },
    ];

    // Restructure sidebar: move Jobs to dedicated Activity group, add Theme Studio under Design
    const sidebarCaps = cachedCaps.map((c) => {
      if (c.id === 'jobs') return Object.assign({}, c, { group: 'activity' });
      return c;
    });
    if (!sidebarCaps.some((c) => c.id === 'theme-studio')) {
      sidebarCaps.push({
        id: 'theme-studio',
        labelKey: 'navThemeStudio',
        icon: 'palette',
        href: 'theme-studio.html',
        group: 'design',
        order: 75,
        moduleState: 'active',
        component: 'ThemeStudioPage',
      });
    }

    const scrollArea = document.createElement('div');
    scrollArea.className = 'mr-sidebar__scroll';

    groups.forEach((g) => {
      if (g.id === 'admin' && currentPrefs.role !== 'admin') return;
      const items = sidebarCaps.filter((c) => {
        if (c.group !== g.id) return false;
        if (c.requiresRole && c.requiresRole !== currentPrefs.role) return false;
        return true;
      });
      if (!items.length) return;
      const wrap = document.createElement('div');
      wrap.className = 'mr-nav-group';
      const title = document.createElement('div');
      title.className = 'mr-nav-group__title';
      title.textContent = g.title;
      wrap.appendChild(title);

      items.forEach((item) => {
        const disabled = item.moduleState !== 'active';
        const link = document.createElement(disabled ? 'span' : 'a');
        link.className = 'mr-nav-item' + (disabled ? ' is-disabled' : '');
        if (!disabled) link.href = item.href;
        if (item.id === pageId) link.setAttribute('aria-current', 'page');
        if (disabled) link.setAttribute('aria-disabled', 'true');
        const labelText = t(item.labelKey);
        link.setAttribute('aria-label', labelText);
        link.addEventListener('mouseenter', () => showShellTooltip(link, labelText));
        link.addEventListener('mouseleave', hideShellTooltip);
        link.addEventListener('focusin', () => showShellTooltip(link, labelText));
        link.addEventListener('focusout', hideShellTooltip);

        const icon = document.createElement('span');
        icon.className = 'mr-nav-item__icon';
        icon.innerHTML = ICONS[item.icon] || ICONS.home;
        link.appendChild(icon);

        const lbl = document.createElement('span');
        lbl.className = 'mr-nav-item__label';
        lbl.textContent = labelText;
        link.appendChild(lbl);

        if (disabled) {
          const st = document.createElement('span');
          st.className =
            'mr-nav-item__state' +
            (item.moduleState === 'denied'
              ? ' mr-nav-item__state--denied'
              : item.moduleState === 'blocked'
                ? ' mr-nav-item__state--blocked'
                : '');
          st.textContent =
            item.moduleState === 'denied'
              ? t('stateDenied')
              : item.moduleState === 'blocked'
                ? t('stateBlocked')
                : t('stateInactive');
          link.appendChild(st);
        }
        wrap.appendChild(link);
      });
      scrollArea.appendChild(wrap);
    });
    sidebar.appendChild(scrollArea);

    const toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.className = 'mr-sidebar__toggle';
    const toggleLbl = currentPrefs.sidebarCollapsed ? t('expand') : t('collapse');
    toggle.setAttribute('aria-expanded', String(!currentPrefs.sidebarCollapsed));
    toggle.setAttribute('aria-label', toggleLbl);
    toggle.innerHTML =
      '<span class="mr-nav-item__icon">' +
      (currentPrefs.sidebarCollapsed ? ICONS.expand : ICONS.collapse) +
      '</span><span class="mr-sidebar__toggle-lbl"></span>';
    toggle.querySelector('.mr-sidebar__toggle-lbl').textContent = toggleLbl;
    toggle.addEventListener('mouseenter', () => showShellTooltip(toggle, toggleLbl));
    toggle.addEventListener('mouseleave', hideShellTooltip);
    toggle.addEventListener('focusin', () => showShellTooltip(toggle, toggleLbl));
    toggle.addEventListener('focusout', hideShellTooltip);
    toggle.addEventListener('click', () => {
      hideShellTooltip();
      if (global.innerWidth < 768) {
        setMobileSidebarOpen(false);
      } else {
        prefsApi.set({ sidebarCollapsed: !currentPrefs.sidebarCollapsed });
      }
    });
    sidebar.appendChild(toggle);

    const workspace = document.getElementById('mr-workspace');
    if (workspace) workspace.classList.toggle('is-collapsed', currentPrefs.sidebarCollapsed);
  }

  function renderCapAlert(fixture, isError) {
    let slot = document.getElementById('mr-cap-alert');
    const workspace = document.getElementById('mr-workspace');
    if (!workspace) return;
    if (!isError && fixture !== 'offline') {
      if (slot) slot.remove();
      return;
    }
    if (!slot) {
      slot = document.createElement('div');
      slot.id = 'mr-cap-alert';
      workspace.parentNode.insertBefore(slot, workspace);
    }
    slot.className = 'mr-cap-alert' + (isError ? ' mr-cap-alert--error' : '');
    slot.textContent = isError ? t('stateErrorMsg') : t('stateOfflineMsg');
  }

  function buildAvatarMenu(menuEl, triggerBtn, glitchController) {
    menuEl.textContent = '';

    const navMobile = document.createElement('button');
    navMobile.type = 'button';
    navMobile.className = 'mr-account-menu__link mr-account-menu__mobile-only';
    navMobile.textContent = '☰ ' + t('navMenuBtn');
    navMobile.addEventListener('click', () => {
      menuEl.hidden = true;
      triggerBtn.setAttribute('aria-expanded', 'false');
      lastMobileTrigger = triggerBtn;
      setMobileSidebarOpen(true);
    });
    menuEl.appendChild(navMobile);

    const makeSegSection = (label, current, options, onPick) => {
      const sec = document.createElement('div');
      sec.className = 'mr-account-menu__sec';
      const lbl = document.createElement('div');
      lbl.className = 'mr-account-menu__lbl';
      lbl.textContent = label;
      sec.appendChild(lbl);
      const seg = document.createElement('div');
      seg.className = 'mr-account-menu__seg';
      options.forEach(([val, txt]) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'mr-seg-btn';
        b.textContent = txt;
        b.setAttribute('aria-pressed', String(current === val));
        b.addEventListener('click', () => onPick(val));
        seg.appendChild(b);
      });
      sec.appendChild(seg);
      return sec;
    };

    const themeOptions = [
      ['dark', t('dark')],
      ['dark-gray', t('darkGray')],
      ['light', t('light')],
      ['light-gray', t('lightGray')],
      ['light-atelier', t('lightAtelier')],
      ['office-daylight', t('officeDaylight')],
      ['nordic-paper', t('nordicPaper')],
      ['swiss-grid', t('swissGrid')],
      ['slate-dusk', t('slateDusk')],
      ['system', t('system')],
    ];
    readCustomThemes().forEach((ct) => {
      if (ct && ct.id) {
        const val = ct.id.startsWith('custom:') ? ct.id : 'custom:' + ct.id;
        themeOptions.push([val, ct.name || ct.id]);
      }
    });

    menuEl.appendChild(
      makeSegSection(t('theme'), currentPrefs.theme, themeOptions, (v) =>
        prefsApi.set({ theme: v }),
      ),
    );

    menuEl.appendChild(
      makeSegSection(
        t('role'),
        currentPrefs.role,
        [
          ['admin', t('roleAdmin')],
          ['curator', t('roleCurator')],
          ['viewer', t('roleViewer')],
        ],
        (v) => prefsApi.set({ role: v }),
      ),
    );

    menuEl.appendChild(
      makeSegSection(
        t('density'),
        currentPrefs.density,
        [
          ['compact', t('compact')],
          ['standard', t('standard')],
          ['spacious', t('spacious')],
        ],
        (v) => prefsApi.set({ density: v }),
      ),
    );

    menuEl.appendChild(
      makeSegSection(
        t('header'),
        currentPrefs.headerSize,
        [
          ['tall', t('tall')],
          ['short', t('short')],
        ],
        (v) => prefsApi.set({ headerSize: v }),
      ),
    );

    const shrinkLbl = document.createElement('label');
    shrinkLbl.className = 'mr-account-menu__check';
    const shrinkCb = document.createElement('input');
    shrinkCb.type = 'checkbox';
    shrinkCb.checked = currentPrefs.headerScrollShrink;
    shrinkCb.addEventListener('change', () =>
      prefsApi.set({ headerScrollShrink: shrinkCb.checked }),
    );
    shrinkLbl.appendChild(shrinkCb);
    shrinkLbl.appendChild(document.createTextNode(t('shrink')));
    menuEl.appendChild(shrinkLbl);

    menuEl.appendChild(
      makeSegSection(
        t('lang'),
        currentPrefs.language,
        [
          ['es', 'ES'],
          ['en', 'EN'],
          ['ca', 'CA'],
        ],
        (v) => prefsApi.set({ language: v }),
      ),
    );

    const fxList =
      glitchController && typeof glitchController.getEffects === 'function'
        ? glitchController.getEffects()
        : (global.MovieRecordLogoGlitch && global.MovieRecordLogoGlitch.EFFECTS) || [];
    if (glitchController && fxList.length) {
      const gSec = document.createElement('div');
      gSec.className = 'mr-account-menu__sec';
      const gLbl = document.createElement('div');
      gLbl.className = 'mr-account-menu__lbl';
      gLbl.textContent = t('glitch');
      gSec.appendChild(gLbl);
      const row = document.createElement('div');
      row.className = 'mr-account-menu__row';
      const sel = document.createElement('select');
      sel.className = 'mr-account-menu__select';
      fxList.forEach((fx) => {
        const o = document.createElement('option');
        o.value = fx.id || fx;
        o.textContent = fx.label || fx.name || fx.id || fx;
        sel.appendChild(o);
      });
      const play = document.createElement('button');
      play.type = 'button';
      play.className = 'mr-seg-btn';
      play.textContent = '▶';
      play.addEventListener('click', () => {
        if (typeof glitchController.trigger === 'function') glitchController.trigger(sel.value);
      });
      row.appendChild(sel);
      row.appendChild(play);
      gSec.appendChild(row);
      menuEl.appendChild(gSec);
    }

    const capSec = document.createElement('div');
    capSec.className = 'mr-account-menu__sec';
    const capLbl = document.createElement('div');
    capLbl.className = 'mr-account-menu__lbl';
    capLbl.textContent = t('capFixture');
    capSec.appendChild(capLbl);
    const capSel = document.createElement('select');
    capSel.className = 'mr-account-menu__select';
    [
      ['all', t('capAll')],
      ['no-libraries', t('capNoLibs')],
      ['deny-users', t('capDenyUsers')],
      ['error', t('capError')],
      ['offline', t('capOffline')],
    ].forEach(([val, txt]) => {
      const o = document.createElement('option');
      o.value = val;
      o.textContent = txt;
      if (readFixture() === val) o.selected = true;
      capSel.appendChild(o);
    });
    capSel.addEventListener('change', () => {
      capabilitiesApi.setFixture(capSel.value);
      toast(t('capFixture') + ': ' + capSel.options[capSel.selectedIndex].text);
    });
    capSec.appendChild(capSel);
    menuEl.appendChild(capSec);

    const links = document.createElement('div');
    links.className = 'mr-account-menu__links';
    const prof = document.createElement('a');
    prof.className = 'mr-account-menu__link';
    prof.href = 'profile.html';
    prof.textContent = t('openProfile');
    const kc = document.createElement('a');
    kc.className = 'mr-account-menu__link';
    kc.href = 'keycloak-login.html';
    kc.textContent = t('openKeycloak');
    const out = document.createElement('a');
    out.className = 'mr-account-menu__link mr-account-menu__link--danger';
    out.href = 'keycloak-login.html';
    out.textContent = t('logout');
    links.appendChild(prof);
    links.appendChild(kc);
    links.appendChild(out);
    menuEl.appendChild(links);
  }

  async function mountShell(opts) {
    const options = typeof opts === 'string' ? { page: opts } : opts || {};
    activePageId = options.page || 'dashboard';
    document.body.classList.add('mr-shell-body');
    applyPrefsToDocument(currentPrefs);

    const mainTarget = options.mainEl || document.getElementById('main-content');
    const existingChildren = [];
    if (mainTarget) {
      while (mainTarget.firstChild) existingChildren.push(mainTarget.firstChild);
    }

    const skip = document.createElement('a');
    skip.className = 'mr-skip-link';
    skip.href = '#main-content';
    skip.textContent = t('skip');

    const header = document.createElement('header');
    header.className = 'mr-shell-header';
    header.id = 'mr-shell-header';

    const brand = document.createElement('a');
    brand.className = 'mr-shell-brand';
    brand.href = 'panel.html';
    brand.setAttribute('aria-label', 'MovieRecord');
    const logoBox = document.createElement('span');
    logoBox.className = 'mr-brand-logo mr-shell-brand__logo';
    const logoImg = document.createElement('img');
    logoImg.className = 'mr-brand-logo__fallback';
    logoImg.src = 'brand/movierecord.svg';
    logoImg.alt = 'MovieRecord';
    logoBox.appendChild(logoImg);
    const cmd = document.createElement('span');
    cmd.className = 'mr-shell-brand__command';
    const cmdTitle = document.createElement('span');
    cmdTitle.className = 'mr-shell-brand__title';
    cmdTitle.textContent = t('cmdTitle');
    const cmdSub = document.createElement('span');
    cmdSub.className = 'mr-shell-brand__sub';
    cmdSub.textContent = t('cmdSub');
    const glitchPill = document.createElement('span');
    glitchPill.className = 'mr-shell-glitch-pill';
    glitchPill.hidden = true;
    cmdSub.appendChild(glitchPill);
    cmd.appendChild(cmdTitle);
    cmd.appendChild(cmdSub);
    brand.appendChild(logoBox);
    brand.appendChild(cmd);

    const right = document.createElement('div');
    right.className = 'mr-shell-header__right';

    const agentLink = document.createElement('a');
    agentLink.href = 'agent-ui.html';
    agentLink.className = 'mr-header__agent-link';
    agentLink.textContent = t('localAgentLink');
    const syncAgentLink = () => {
      const isAdmin = currentPrefs.role === 'admin';
      agentLink.textContent = t('localAgentLink');
      agentLink.hidden = !isAdmin;
      agentLink.style.display = isAdmin ? 'inline-flex' : 'none';
    };
    agentLink.style.cssText =
      'align-items:center;gap:6px;padding:4px 10px;border-radius:var(--mr-radius-pill, 999px);' +
      'border:1px solid var(--mr-border-strong);background:var(--mr-surface-raised);' +
      'color:var(--mr-text);font-family:var(--mr-font-mono);font-size:11px;' +
      'text-decoration:none;white-space:nowrap;line-height:1.2;';
    syncAgentLink();
    right.appendChild(agentLink);

    const account = document.createElement('div');
    account.className = 'mr-account';
    const avatarBtn = document.createElement('button');
    avatarBtn.type = 'button';
    avatarBtn.className = 'mr-avatar-btn';
    avatarBtn.setAttribute('aria-label', t('accountMenuLabel'));
    avatarBtn.setAttribute('aria-haspopup', 'true');
    avatarBtn.setAttribute('aria-expanded', 'false');
    avatarBtn.textContent = currentPrefs.avatar.slice(-2);
    const menuEl = document.createElement('div');
    menuEl.className = 'mr-account-menu';
    menuEl.setAttribute('role', 'dialog');
    menuEl.setAttribute('aria-label', t('accountMenuLabel'));
    menuEl.hidden = true;
    account.appendChild(avatarBtn);
    account.appendChild(menuEl);
    right.appendChild(account);

    header.appendChild(brand);
    header.appendChild(right);

    const workspace = document.createElement('div');
    workspace.className = 'mr-workspace';
    workspace.id = 'mr-workspace';
    const sidebar = document.createElement('aside');
    sidebar.className = 'mr-sidebar';
    sidebar.id = 'mr-sidebar';
    sidebar.setAttribute('aria-label', 'Primary navigation');

    const main = document.createElement('main');
    main.className = 'mr-main';
    main.id = 'main-content';
    main.tabIndex = -1;
    existingChildren.forEach((n) => main.appendChild(n));

    workspace.appendChild(sidebar);
    workspace.appendChild(main);

    const backdrop = document.createElement('div');
    backdrop.className = 'mr-sidebar-backdrop';
    backdrop.id = 'mr-sidebar-backdrop';
    backdrop.hidden = true;
    backdrop.addEventListener('click', () => setMobileSidebarOpen(false));

    const footer = document.createElement('footer');
    footer.className = 'mr-shell-footer';
    footer.textContent = getFooterText();

    document.body.textContent = '';
    document.body.appendChild(skip);
    document.body.appendChild(header);
    document.body.appendChild(workspace);
    document.body.appendChild(backdrop);
    document.body.appendChild(footer);

    let glitchController = null;
    if (global.MovieRecordLogoGlitch && typeof global.MovieRecordLogoGlitch.mount === 'function') {
      try {
        glitchController = global.MovieRecordLogoGlitch.mount(logoBox, {
          autoPlay: currentPrefs.glitchAuto,
          onStateChange(st) {
            if (st && st.running && st.effect) {
              glitchPill.textContent = 'FX: ' + (st.effect.label || st.effect.id);
              glitchPill.hidden = false;
            } else {
              glitchPill.hidden = true;
            }
          },
        });
      } catch (_e) {
        // Fallback SVG img stays visible
      }
    }

    const rebuildMenu = () => buildAvatarMenu(menuEl, avatarBtn, glitchController);
    rebuildMenu();

    avatarBtn.addEventListener('click', (ev) => {
      ev.stopPropagation();
      const willOpen = menuEl.hidden;
      menuEl.hidden = !willOpen;
      avatarBtn.setAttribute('aria-expanded', String(willOpen));
      if (willOpen) rebuildMenu();
    });
    document.addEventListener('click', (ev) => {
      if (!menuEl.hidden && !account.contains(ev.target)) {
        menuEl.hidden = true;
        avatarBtn.setAttribute('aria-expanded', 'false');
      }
    });
    document.addEventListener('keydown', (ev) => {
      if (ev.key === 'Escape') {
        if (!menuEl.hidden) {
          menuEl.hidden = true;
          avatarBtn.setAttribute('aria-expanded', 'false');
          avatarBtn.focus();
        }
        setMobileSidebarOpen(false);
      }
    });

    const onScroll = () => {
      if (currentPrefs.headerSize === 'tall' && currentPrefs.headerScrollShrink) {
        header.classList.toggle('is-shrunk', global.scrollY > 36);
      } else {
        header.classList.remove('is-shrunk');
      }
      syncHeaderHeight();
    };
    global.addEventListener('scroll', onScroll, { passive: true });
    global.addEventListener('resize', syncHeaderHeight);
    if (typeof ResizeObserver !== 'undefined') {
      new ResizeObserver(syncHeaderHeight).observe(header);
    }

    prefsApi.subscribe(() => {
      avatarBtn.textContent = currentPrefs.avatar.slice(-2);
      cmdTitle.textContent = t('cmdTitle');
      cmdSub.firstChild.textContent = t('cmdSub');
      footer.textContent = getFooterText();
      skip.textContent = t('skip');
      syncAgentLink();
      renderSidebar(activePageId);
      renderCapAlert(readFixture(), cachedCapsError);
      rebuildMenu();
      onScroll();
    });

    const capResult = await loadCapabilities();
    renderSidebar(activePageId);
    renderCapAlert(capResult.fixture, capResult.error);
    syncHeaderHeight();

    return { main, sidebar, header, capabilities: capResult, setBreadcrumb };
  }

  global.MovieRecordShell = {
    version: '1.0b-proto-6.9',
    prefs: prefsApi,
    capabilities: capabilitiesApi,
    jobs: jobsApi,
    t,
    toast,
    setBreadcrumb,
    mountShell,
    navigate(href) {
      const raw = String(href || '').trim();
      const base = raw.split(/[?#]/)[0];
      const allowed = Object.values(ALLOWED_ROUTES);
      if (!allowed.includes(base)) {
        console.warn('[MovieRecordShell] Blocked navigation to disallowed route:', raw);
        return false;
      }
      global.location.href = raw;
      return true;
    },
  };
})(window);
