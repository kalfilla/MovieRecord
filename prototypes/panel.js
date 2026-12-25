/* MovieRecord Command Center Prototype Shell (Wave 3)
 * Integrates live-SVG 20-effect MovieRecord Glitch Logo, Bootstrap 5.3.9 MovieRecord bridge,
 * 4-tab Design System Showroom, TreeSize/Baobab Storage Explorer, and Extra Domain Views.
 * Synthetic data only. Zero external requests. Persists studio preferences in localStorage.
 */

const STORAGE_KEY = 'mr.prototype.preferences';

const DEFAULT_PREFS = {
  theme: 'dark',
  density: 'standard',
  headerSize: 'tall',
  headerScrollShrink: true,
  sidebarCollapsed: false,
  language: 'es',
  avatar: 'MR-1',
};

const AVATAR_COLORS = {
  'MR-1': '#006844',
  'MR-2': '#005f85',
  'MR-3': '#6b4ba3',
  'MR-4': '#9a4300',
  'MR-5': '#a41e38',
  'MR-6': '#3d5955',
};

const I18N = {
  es: {
    skip: 'Saltar al contenido',
    accountMenuLabel: 'Menú de mando',
    theme: 'Tema',
    dark: 'Oscuro',
    light: 'Claro',
    system: 'Sistema',
    scale: 'Densidad',
    standard: 'Standard',
    comfy: 'Comfy',
    compact: 'Compact',
    header: 'Header',
    tall: 'Alto',
    short: 'Bajo',
    shrink: 'Encoger al hacer scroll',
    lang: 'Idioma',
    cmdTitle: 'CENTRO DE MANDO',
    cmdSub: 'GESTOR MULTIMEDIA · V1 PROTO',
    demoBadge: 'DATOS SIMULADOS',
    collapse: 'Contraer menú',
    expand: 'Expandir menú',
    profile: 'Mi perfil',
    logout: 'Cerrar sesión',
    backToManager: '← Volver al Manager',
    groupOps: 'Operaciones',
    groupAdmin: 'Administración y clientes',
    groupDesign: 'Sistema de diseño',
    navHome: 'Inicio',
    navJobs: 'Trabajos',
    navJobDetail: 'Detalle de trabajo',
    navStorage: 'Almacenamiento',
    navNormalization: 'Normalización',
    navLibraries: 'Bibliotecas',
    navUsers: 'Usuarios',
    navProfile: 'Perfil',
    navTv: 'TV',
    navKeycloak: 'Login Keycloak',
    navDs: 'Design System',
    homeTitle: 'Centro de mando',
    homeSub: 'Resumen operativo del gestor MovieRecord con datos sintéticos.',
    openSection: 'Abrir sección',
    jobsTitle: 'Centro de trabajos',
    jobsSub: 'Pulsa cualquier fila para abrir el detalle interactivo del trabajo.',
    simulateScan: '+ Simular escaneo',
    searchPlaceholder: 'Buscar trabajo o ubicación…',
    allStates: 'Todos los estados',
    colId: 'ID',
    colJob: 'Trabajo',
    colLocation: 'Ubicación',
    colStatus: 'Estado',
    colProgress: 'Progreso',
    noResults: 'Sin resultados para los filtros actuales.',
    resultsCount: (n) => `Mostrando ${n} trabajos`,
    stRunning: 'En curso',
    stQueued: 'En cola',
    stReview: 'Revisar',
    stError: 'Error',
    stDone: 'Finalizado',
    storageSub: 'Explorador de solo lectura (Tabla, Árbol TreeSizeFree y Mapa de calor Baobab).',
    normSub: 'Plan Before → After revisable y detección de duplicados.',
    libSub: 'Constructor tipado, revisiones atómicas y permisos por perfil.',
    usersTitle: 'Usuarios y formularios',
    usersSub: 'Prueba la escala Standard → Comfy → Compact en el formulario multiparámetro.',
    addUser: '+ Nuevo usuario',
    formShowcaseTitle: 'Prueba de reflow proporcional (Standard / Comfy / Compact)',
    formShowcaseHint:
      'Al bajar la escala se reducen en consonancia fuente, interlineado, altura de controles y ancho mínimo (--mr-field-min-width), ganando columnas útiles.',
    colUsername: 'Usuario',
    colRole: 'Rol',
    colActions: 'Acciones',
    active: 'Activo',
    inactive: 'Inactivo',
    edit: 'Editar',
    prev: 'Anterior',
    next: 'Siguiente',
    pageOf: (p, t) => `Página ${p} de ${t}`,
    totalItems: (n) => `${n} registros`,
    save: 'Guardar',
    cancel: 'Cancelar',
    close: 'Cerrar',
    ok: 'Aceptar',
    profileTitle: 'Perfil y personalización',
    profileSub: 'Preferencias sincronizadas con localStorage (JSONB en usuario en Fase 2).',
    appearanceTitle: 'Apariencia del centro de mando',
    avatarTitle: 'Avatar de perfil',
    jsonTitle: 'Estructura JSON prevista (Fase 2 · PostgreSQL JSONB)',
    tvTitle: 'Vista previa Android TV (solo lectura)',
    tvSub: 'Simulación por perfil con títulos ficticios. Sin reproducción ni cambios de historial.',
    tvProfile: 'Perfil',
    adult: 'Adulto',
    kids: 'Infantil',
    fullscreen: 'Pantalla completa',
    tvGuide: 'Usa ← → para navegar y pulsa una ficha para ver el detalle.',
    dsSub: 'Showroom vivo de 4 pestañas con tokens MovieRecord × MovieRecord + Bootstrap 5.3.9.',
    glitchFx: 'Glitch FX',
    glitchRandom: 'Aleatorio',
    glitchAuto: 'Auto',
    glitchPlayTitle: 'Lanzar efecto glitch',
    copied: 'Copiado',
    footerStatus: 'MovieRecord Command Center · Sintético',
    yearNote: '2026',
  },
  en: {
    skip: 'Skip to content',
    accountMenuLabel: 'Command menu',
    theme: 'Theme',
    dark: 'Dark',
    light: 'Light',
    system: 'System',
    scale: 'Density',
    standard: 'Standard',
    comfy: 'Comfy',
    compact: 'Compact',
    header: 'Header',
    tall: 'Tall',
    short: 'Short',
    shrink: 'Shrink on scroll',
    lang: 'Language',
    cmdTitle: 'COMMAND CENTER',
    cmdSub: 'MEDIA MANAGER · V1 PROTO',
    demoBadge: 'SYNTHETIC DATA',
    collapse: 'Collapse menu',
    expand: 'Expand menu',
    profile: 'My profile',
    logout: 'Sign out',
    backToManager: '← Back to Manager',
    groupOps: 'Operations',
    groupAdmin: 'Administration & clients',
    groupDesign: 'Design system',
    navHome: 'Home',
    navJobs: 'Jobs',
    navJobDetail: 'Job detail',
    navStorage: 'Storage',
    navNormalization: 'Normalization',
    navLibraries: 'Libraries',
    navUsers: 'Users',
    navProfile: 'Profile',
    navTv: 'TV',
    navKeycloak: 'Keycloak Login',
    navDs: 'Design System',
    homeTitle: 'Command center',
    homeSub: 'MovieRecord Manager operational summary using synthetic data.',
    openSection: 'Open section',
    jobsTitle: 'Job center',
    jobsSub: 'Click any row to open the interactive job detail view.',
    simulateScan: '+ Simulate scan',
    searchPlaceholder: 'Search job or location…',
    allStates: 'All statuses',
    colId: 'ID',
    colJob: 'Job',
    colLocation: 'Location',
    colStatus: 'Status',
    colProgress: 'Progress',
    noResults: 'No results for the active filters.',
    resultsCount: (n) => `Showing ${n} jobs`,
    stRunning: 'Running',
    stQueued: 'Queued',
    stReview: 'Review',
    stError: 'Error',
    stDone: 'Completed',
    storageSub: 'Read-only explorer (Table, TreeSizeFree Tree, and Baobab Heatmap).',
    normSub: 'Reviewable Before → After plan and duplicate detection.',
    libSub: 'Typed filter builder, atomic revisions, and per-profile grants.',
    usersTitle: 'Users & forms',
    usersSub: 'Test Standard → Comfy → Compact scaling inside the multi-field form grid.',
    addUser: '+ New user',
    formShowcaseTitle: 'Proportional reflow test (Standard / Comfy / Compact)',
    formShowcaseHint:
      'Lowering the scale reduces font size, line-height, control height, and --mr-field-min-width together so more columns fit cleanly.',
    colUsername: 'Username',
    colRole: 'Role',
    colActions: 'Actions',
    active: 'Active',
    inactive: 'Inactive',
    edit: 'Edit',
    prev: 'Previous',
    next: 'Next',
    pageOf: (p, t) => `Page ${p} of ${t}`,
    totalItems: (n) => `${n} total`,
    save: 'Save',
    cancel: 'Cancel',
    close: 'Close',
    ok: 'OK',
    profileTitle: 'Profile & customization',
    profileSub: 'Preferences synced with localStorage (user JSONB field in Phase 2).',
    appearanceTitle: 'Command center appearance',
    avatarTitle: 'Profile avatar',
    jsonTitle: 'Planned JSON payload (Phase 2 · PostgreSQL JSONB)',
    tvTitle: 'Android TV preview (read-only)',
    tvSub: 'Per-profile simulation with fictional titles. No playback or history changes.',
    tvProfile: 'Profile',
    adult: 'Adult',
    kids: 'Kids',
    fullscreen: 'Fullscreen',
    tvGuide: 'Use ← → to navigate and select a card to preview details.',
    dsSub: '4-tab living showroom with MovieRecord × MovieRecord + Bootstrap 5.3.9 tokens.',
    glitchFx: 'Glitch FX',
    glitchRandom: 'Random',
    glitchAuto: 'Auto',
    glitchPlayTitle: 'Launch glitch effect',
    copied: 'Copied',
    footerStatus: 'MovieRecord Command Center · Synthetic',
    yearNote: '2026',
  },
  ca: {
    skip: 'Salta al contingut',
    accountMenuLabel: 'Menú de comandament',
    theme: 'Tema',
    dark: 'Fosc',
    light: 'Clar',
    system: 'Sistema',
    scale: 'Densitat',
    standard: 'Standard',
    comfy: 'Comfy',
    compact: 'Compact',
    header: 'Capçalera',
    tall: 'Alta',
    short: 'Baixa',
    shrink: 'Redueix en desplaçar',
    lang: 'Idioma',
    cmdTitle: 'CENTRE DE COMANDAMENT',
    cmdSub: 'GESTOR MULTIMÈDIA · V1 PROTO',
    demoBadge: 'DADES SIMULADES',
    collapse: 'Contraure menú',
    expand: 'Expandir menú',
    profile: 'El meu perfil',
    logout: 'Tanca sessió',
    backToManager: '← Torna al Manager',
    groupOps: 'Operacions',
    groupAdmin: 'Administració i clients',
    groupDesign: 'Sistema de disseny',
    navHome: 'Inici',
    navJobs: 'Tasques',
    navJobDetail: 'Detall de tasca',
    navStorage: 'Emmagatzematge',
    navNormalization: 'Normalització',
    navLibraries: 'Biblioteques',
    navUsers: 'Usuaris',
    navProfile: 'Perfil',
    navTv: 'TV',
    navKeycloak: 'Login Keycloak',
    navDs: 'Design System',
    homeTitle: 'Centre de comandament',
    homeSub: 'Resum operatiu del gestor MovieRecord amb dades sintètiques.',
    openSection: 'Obre secció',
    jobsTitle: 'Centre de tasques',
    jobsSub: 'Prem qualsevol fila per obrir el detall interactiu de la tasca.',
    simulateScan: '+ Simula escaneig',
    searchPlaceholder: 'Cerca tasca o ubicació…',
    allStates: 'Tots els estats',
    colId: 'ID',
    colJob: 'Tasca',
    colLocation: 'Ubicació',
    colStatus: 'Estat',
    colProgress: 'Progrés',
    noResults: 'Sense resultats per als filtres actuals.',
    resultsCount: (n) => `Mostrant ${n} tasques`,
    stRunning: 'En curs',
    stQueued: 'En cua',
    stReview: 'Revisar',
    stError: 'Error',
    stDone: 'Finalitzat',
    storageSub: 'Explorador de només lectura (Taula, Arbre TreeSizeFree i Mapa de calor Baobab).',
    normSub: 'Pla Before → After revisable i detecció de duplicats.',
    libSub: 'Constructor tipat, revisions atòmiques i permisos per perfil.',
    usersTitle: 'Usuaris i formularis',
    usersSub: 'Prova l’escala Standard → Comfy → Compact al formulari multiparàmetre.',
    addUser: '+ Nou usuari',
    formShowcaseTitle: 'Prova de reflow proporcional (Standard / Comfy / Compact)',
    formShowcaseHint:
      'En reduir l’escala baixen proporcionalment font, interlineat, alçada de controls i amplada mínima (--mr-field-min-width).',
    colUsername: 'Usuari',
    colRole: 'Rol',
    colActions: 'Accions',
    active: 'Actiu',
    inactive: 'Inactiu',
    edit: 'Edita',
    prev: 'Anterior',
    next: 'Següent',
    pageOf: (p, t) => `Pàgina ${p} de ${t}`,
    totalItems: (n) => `${n} registres`,
    save: 'Desa',
    cancel: 'Cancel·la',
    close: 'Tanca',
    ok: 'D’acord',
    profileTitle: 'Perfil i personalització',
    profileSub: 'Preferències sincronitzades amb localStorage (JSONB a l’usuari a la Fase 2).',
    appearanceTitle: 'Aparença del centre de comandament',
    avatarTitle: 'Avatar del perfil',
    jsonTitle: 'Estructura JSON prevista (Fase 2 · PostgreSQL JSONB)',
    tvTitle: 'Previsualització Android TV (només lectura)',
    tvSub: 'Simulació per perfil amb títols ficticis. Sense reproducció ni canvis d’historial.',
    tvProfile: 'Perfil',
    adult: 'Adult',
    kids: 'Infantil',
    fullscreen: 'Pantalla completa',
    tvGuide: 'Fes servir ← → per navegar i selecciona una fitxa.',
    dsSub: 'Showroom viu de 4 pestanyes amb tokens MovieRecord × MovieRecord + Bootstrap 5.3.9.',
    glitchFx: 'Glitch FX',
    glitchRandom: 'Aleatori',
    glitchAuto: 'Auto',
    glitchPlayTitle: 'Llança efecte glitch',
    copied: 'Copiat',
    footerStatus: 'MovieRecord Command Center · Sintètic',
    yearNote: '2026',
  },
};

const ICONS = {
  menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 6h16M4 12h16M4 18h16"/></svg>',
  home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 10.5L12 3l9 7.5V21h-6v-6H9v6H3z"/></svg>',
  jobs: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 12h4l3-8 4 16 2-8h3"/></svg>',
  jobDetail:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 9h10M7 13h6M7 17h4"/></svg>',
  storage:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="6" rx="1"/><rect x="3" y="14" width="18" height="6" rx="1"/><path d="M7 7h.01M7 17h.01"/></svg>',
  normalization:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 7h10M14 4l3 3-3 3M20 17H10M10 14l-3 3 3 3"/></svg>',
  libraries:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 5h4v14H4zM10 5h4v14h-4zM16 5l4 1-2.5 13-4-1z"/></svg>',
  users:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="9" cy="8" r="3.5"/><path d="M2 20c0-3.5 3-6 7-6s7 2.5 7 6"/><circle cx="17" cy="9" r="2.5"/><path d="M16 14.5c3 .2 6 2 6 5.5"/></svg>',
  profile:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.5-7 8-7s8 3 8 7"/></svg>',
  tv: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="4" width="20" height="13" rx="2"/><path d="M8 21h8M12 17v4"/></svg>',
  lock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>',
  palette:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><circle cx="8.5" cy="10" r="1.2"/><circle cx="12" cy="7.5" r="1.2"/><circle cx="15.5" cy="10" r="1.2"/><circle cx="14.5" cy="14.5" r="1.2"/></svg>',
  logout:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10 17l5-5-5-5M15 12H3M14 4h5a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-5"/></svg>',
};

const jobs = [
  { id: 2048, name: 'Incremental scan', loc: 'Películas', status: 'running', pct: 74 },
  { id: 2047, name: 'Audio track audit', loc: 'Anime', status: 'running', pct: 39 },
  { id: 2046, name: 'Duplicate detection', loc: 'Series', status: 'queued', pct: 0 },
  { id: 2045, name: 'Publish library rev-14', loc: 'Familia', status: 'queued', pct: 0 },
  { id: 2044, name: 'Normalize release titles', loc: 'Documentales', status: 'review', pct: 85 },
  { id: 2043, name: 'Read sidecar metadata', loc: 'NAS · Archive', status: 'error', pct: 21 },
  { id: 2042, name: 'Refresh poster cache', loc: 'Anime', status: 'done', pct: 100 },
];

const usersData = [
  { id: 'u-001', username: 'admin.demo', name: 'Elena Vidal', role: 'Admin', active: true },
  { id: 'u-002', username: 'curator.es', name: 'Marc Soler', role: 'Curator', active: true },
  { id: 'u-003', username: 'family.living', name: 'Sofía Navarro', role: 'Member', active: true },
  { id: 'u-004', username: 'kids.profile', name: 'Leo Martín', role: 'Kids', active: true },
  { id: 'u-005', username: 'archive.ro', name: 'Pau Ferrer', role: 'Auditor', active: false },
];

const tvFilms = [
  {
    title: 'Luz polar',
    meta: 'Documental · 48 min',
    desc: 'Un observatorio sigue el rastro de una aurora sobre el Ártico.',
    pos: '0% 0%',
    kids: true,
  },
  {
    title: 'El bosque de Ámbar',
    meta: 'Animación · 82 min',
    desc: 'Un pequeño zorro busca el último refugio del otoño.',
    pos: '100% 0%',
    kids: true,
  },
  {
    title: 'Marea azul',
    meta: 'Ciencia ficción · 108 min',
    desc: 'Una estación submarina detecta una señal periódica en el abismo.',
    pos: '0% 100%',
    kids: false,
  },
  {
    title: 'Horizonte cero',
    meta: 'Thriller · 96 min',
    desc: 'Una señal fuera de órbita interrumpe la misión de relevo.',
    pos: '100% 100%',
    kids: false,
  },
];

const ALLOWED_THEMES = new Set(['dark', 'light', 'system']);
const ALLOWED_DENSITIES = new Set(['standard', 'comfy', 'compact']);
const ALLOWED_HEADERS = new Set(['tall', 'short']);
const ALLOWED_LANGS = new Set(['es', 'en', 'ca']);

const EXTRA_VIEW_IDS = new Set(['job-detail', 'normalization', 'libraries', 'keycloak-login']);

const systemLightMql =
  typeof window.matchMedia === 'function'
    ? window.matchMedia('(prefers-color-scheme: light)')
    : null;

function resolveEffectiveTheme(themePref) {
  if (themePref === 'light') return 'light';
  if (themePref === 'dark') return 'dark';
  return systemLightMql && systemLightMql.matches ? 'light' : 'dark';
}

function escapeHtml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function announce(message) {
  const region = $('live-region');
  if (!region) return;
  region.textContent = '';
  requestAnimationFrame(() => {
    region.textContent = message;
  });
}

function attachImageFallback(img, fallbackSrc) {
  if (!img) return;
  img.addEventListener(
    'error',
    () => {
      if (img.dataset.fallbackApplied) return;
      img.dataset.fallbackApplied = 'true';
      img.src = fallbackSrc;
    },
    { once: true },
  );
}

function loadPrefs() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_PREFS };
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return { ...DEFAULT_PREFS };
    return {
      theme: ALLOWED_THEMES.has(parsed.theme) ? parsed.theme : DEFAULT_PREFS.theme,
      density: ALLOWED_DENSITIES.has(parsed.density) ? parsed.density : DEFAULT_PREFS.density,
      headerSize: ALLOWED_HEADERS.has(parsed.headerSize)
        ? parsed.headerSize
        : DEFAULT_PREFS.headerSize,
      headerScrollShrink:
        typeof parsed.headerScrollShrink === 'boolean'
          ? parsed.headerScrollShrink
          : DEFAULT_PREFS.headerScrollShrink,
      sidebarCollapsed:
        typeof parsed.sidebarCollapsed === 'boolean'
          ? parsed.sidebarCollapsed
          : DEFAULT_PREFS.sidebarCollapsed,
      language: ALLOWED_LANGS.has(parsed.language) ? parsed.language : DEFAULT_PREFS.language,
      avatar: Object.hasOwn(AVATAR_COLORS, parsed.avatar) ? parsed.avatar : DEFAULT_PREFS.avatar,
    };
  } catch {
    return { ...DEFAULT_PREFS };
  }
}

function savePrefs() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state.prefs));
  } catch {
    // ignore storage quota errors
  }
}

const state = {
  prefs: loadPrefs(),
  view: 'home',
  menuOpen: false,
  jobQuery: '',
  jobStatus: 'all',
  selectedJobId: 2048,
  dsTab: 'foundations',
  tvProfile: 'adult',
  tvIndex: 0,
  scrolled: false,
  activeUser: null,
  glitchSelected: 'random',
  glitchAuto: true,
};

let headerLogoController = null;
let heroLogoController = null;
let lastOffcanvasOpener = null;

const $ = (id) => document.getElementById(id);
const t = () => I18N[state.prefs.language] || I18N.es;

function statusInfo(status) {
  const dict = t();
  switch (status) {
    case 'running':
      return { label: dict.stRunning, cls: 'status--accent', glyph: '●', bar: 'var(--mr-accent)' };
    case 'queued':
      return { label: dict.stQueued, cls: 'status--info', glyph: '◷', bar: 'var(--mr-info)' };
    case 'review':
      return { label: dict.stReview, cls: 'status--warn', glyph: '▲', bar: 'var(--mr-warn)' };
    case 'error':
      return { label: dict.stError, cls: 'status--error', glyph: '✕', bar: 'var(--mr-error)' };
    default:
      return { label: dict.stDone, cls: 'status--success', glyph: '✓', bar: 'var(--mr-success)' };
  }
}

function applyPrefs() {
  const root = document.documentElement;
  root.dataset.theme = state.prefs.theme;
  root.dataset.bsTheme = resolveEffectiveTheme(state.prefs.theme);
  root.dataset.density = state.prefs.density;
  root.dataset.headerSize = state.prefs.headerSize;
  root.lang = state.prefs.language;

  const workspace = $('workspace');
  workspace.classList.toggle('sidebar-collapsed', state.prefs.sidebarCollapsed);

  const isShrunk =
    state.prefs.headerSize === 'tall' && state.prefs.headerScrollShrink && state.scrolled;
  root.classList.toggle('header-shrunk', isShrunk);
  $('site-header').classList.toggle('is-shrunk', isShrunk);

  const isAuth = state.view === 'keycloak-login';
  document.body.classList.toggle('is-auth-view', isAuth);
  const kcBar = $('kc-return-bar');
  if (kcBar) kcBar.hidden = !isAuth;

  savePrefs();
  updateTelemetry();
}

function getTelemetryText() {
  const styles = getComputedStyle(document.documentElement);
  const scale = styles.getPropertyValue('--density-scale').trim() || '1';
  const effectiveTheme = resolveEffectiveTheme(state.prefs.theme);
  const headerMode =
    state.prefs.headerSize === 'tall' && state.prefs.headerScrollShrink && state.scrolled
      ? 'tall→shrunk'
      : state.prefs.headerSize;
  return `${scale} · ${state.prefs.theme}${state.prefs.theme === 'system' ? `(${effectiveTheme})` : ''} · ${headerMode}`;
}

function updateTelemetry() {
  const el = $('menu-telemetry');
  if (el) {
    el.textContent = getTelemetryText();
  }
}

function setPref(key, value) {
  if (key === 'theme' && !ALLOWED_THEMES.has(value)) return;
  if (key === 'density' && !ALLOWED_DENSITIES.has(value)) return;
  if (key === 'headerSize' && !ALLOWED_HEADERS.has(value)) return;
  if (key === 'language' && !ALLOWED_LANGS.has(value)) return;
  if (key === 'avatar' && !Object.hasOwn(AVATAR_COLORS, value)) return;

  state.prefs[key] = value;
  const activeId = document.activeElement?.id || null;
  const activeMenuBtn = document.activeElement?.closest?.('[data-menu-pref]');
  const activeMenuKey = activeMenuBtn?.dataset.menuPref || null;
  const activeMenuVal = activeMenuBtn?.dataset.val || null;

  applyPrefs();
  renderAll();

  if (state.menuOpen) {
    if (activeId && $(activeId)) {
      $(activeId).focus();
    } else if (activeMenuKey && activeMenuVal) {
      $('account-menu')
        ?.querySelector(`[data-menu-pref="${activeMenuKey}"][data-val="${activeMenuVal}"]`)
        ?.focus();
    }
  }
}

/* ---------- Reusable Shell Context for Feature Modules ---------- */
function copyText(text) {
  const str = String(text ?? '');
  if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
    return navigator.clipboard.writeText(str).catch(() => fallbackCopy(str));
  }
  return Promise.resolve(fallbackCopy(str));
}

function fallbackCopy(str) {
  const ta = document.createElement('textarea');
  ta.value = str;
  ta.setAttribute('readonly', '');
  ta.style.position = 'fixed';
  ta.style.opacity = '0';
  document.body.appendChild(ta);
  ta.select();
  try {
    document.execCommand('copy');
  } catch {
    // ignore
  }
  document.body.removeChild(ta);
}

function showToast(opts) {
  const stack = $('mr-toast-stack');
  if (!stack) return;
  const toneRaw = String((opts && opts.tone) || 'info').toLowerCase();
  const tone =
    toneRaw === 'warning'
      ? 'warn'
      : toneRaw === 'danger'
        ? 'error'
        : ['success', 'info', 'warn', 'error'].includes(toneRaw)
          ? toneRaw
          : 'info';
  const glyphs = { success: '✓', info: 'ℹ', warn: '▲', error: '✕' };
  const title = (opts && opts.title) || 'MovieRecord';
  const message = (opts && opts.message) || '';
  const durationMs = (opts && Number(opts.durationMs)) || 4000;

  // Keep stack compact (max 5 visible toasts)
  while (stack.children.length >= 5) {
    stack.firstElementChild.remove();
  }

  const el = document.createElement('div');
  el.className = `toast show mr-toast mr-toast--${tone}`;
  el.setAttribute('role', tone === 'error' ? 'alert' : 'status');
  el.innerHTML = `
    <div class="toast-header">
      <span class="mr-toast__glyph" aria-hidden="true">${glyphs[tone]}</span>
      <strong class="me-auto">${escapeHtml(title)}</strong>
      <button type="button" class="btn-close" aria-label="${escapeHtml(t().close)}"></button>
    </div>
    ${message ? `<div class="toast-body">${escapeHtml(message)}</div>` : ''}
  `;

  const removeToast = () => {
    if (!el.isConnected) return;
    el.classList.remove('show');
    el.remove();
  };

  el.querySelector('.btn-close').addEventListener('click', removeToast);
  stack.appendChild(el);
  announce(`${title}: ${message}`);
  if (durationMs > 0) {
    setTimeout(removeToast, durationMs);
  }
}

function openModal(opts) {
  const dict = t();
  const dlg = $('sample-dialog');
  if (!dlg) return;
  $('dialog-form').hidden = true;
  $('dialog-custom').hidden = false;
  $('dialog-title').textContent = (opts && opts.title) || 'MovieRecord';
  $('dialog-custom-body').innerHTML = (opts && opts.body) || '';
  const footer = $('dialog-custom-footer');
  if (opts && typeof opts.footer === 'string') {
    footer.innerHTML = opts.footer;
  } else {
    footer.innerHTML = `<button type="button" class="btn btn--primary btn--sm" id="dialog-custom-ok">${escapeHtml(dict.ok)}</button>`;
    $('dialog-custom-ok').onclick = () => dlg.close();
  }
  if (!dlg.open) dlg.showModal();
}

function openDialog(user) {
  const dict = t();
  state.activeUser = user;
  const dlg = $('sample-dialog');
  if (!dlg) return;
  $('dialog-custom').hidden = true;
  $('dialog-form').hidden = false;
  $('dialog-title').textContent = user ? `${dict.edit}: ${user.name}` : dict.addUser;
  $('dialog-username').value = user ? user.username : '';
  $('dialog-name').value = user ? user.name : '';
  $('dialog-role').value = user ? user.role : 'Member';
  $('dialog-active').checked = user ? user.active : true;
  $('dialog-cancel').textContent = dict.cancel;
  $('dialog-save').textContent = dict.save;
  if (!dlg.open) dlg.showModal();
}

function openOffcanvas(opts) {
  const el = $('sample-offcanvas');
  const backdrop = $('sample-offcanvas-backdrop');
  if (!el || !backdrop) return;
  lastOffcanvasOpener =
    document.activeElement instanceof HTMLElement ? document.activeElement : null;
  $('sample-offcanvas-title').textContent = (opts && opts.title) || 'Inspector';
  $('sample-offcanvas-body').innerHTML = (opts && opts.body) || '';
  backdrop.hidden = false;
  el.setAttribute('aria-hidden', 'false');
  requestAnimationFrame(() => {
    backdrop.classList.add('show');
    el.classList.add('show');
    $('sample-offcanvas-close')?.focus();
  });
}

function closeOffcanvas() {
  const el = $('sample-offcanvas');
  const backdrop = $('sample-offcanvas-backdrop');
  if (!el || !backdrop || !el.classList.contains('show')) return;
  el.classList.remove('show');
  backdrop.classList.remove('show');
  el.setAttribute('aria-hidden', 'true');
  setTimeout(() => {
    if (!el.classList.contains('show')) backdrop.hidden = true;
  }, 240);
  if (lastOffcanvasOpener && lastOffcanvasOpener.isConnected) {
    lastOffcanvasOpener.focus();
  }
  lastOffcanvasOpener = null;
}

function disposeHeroGlitch() {
  if (heroLogoController) {
    if (typeof heroLogoController.destroy === 'function') {
      heroLogoController.destroy();
    }
    heroLogoController = null;
  }
}

function mountGlitchHero(containerEl, statusEl) {
  disposeHeroGlitch();
  if (!containerEl || !window.MovieRecordLogoGlitch) return null;
  const fallbackImg = containerEl.querySelector('img');
  if (fallbackImg) attachImageFallback(fallbackImg, '../brand/movierecord.svg');
  heroLogoController = window.MovieRecordLogoGlitch.mount(containerEl, {
    autoPlay: false,
    onStatusChange: (fx) => {
      const target = statusEl || $('ds-glitch-readout');
      if (target) {
        target.textContent = fx ? `[ ${fx.label} ] · ${fx.family}` : 'Ready';
      }
    },
  });
  return heroLogoController;
}

const ctxState = {
  get theme() {
    return state.prefs.theme;
  },
  get density() {
    return state.prefs.density;
  },
  get headerSize() {
    return state.prefs.headerSize;
  },
  get headerScrollShrink() {
    return state.prefs.headerScrollShrink;
  },
  get sidebarCollapsed() {
    return state.prefs.sidebarCollapsed;
  },
  get language() {
    return state.prefs.language;
  },
  get avatar() {
    return state.prefs.avatar;
  },
  get view() {
    return state.view;
  },
  get dsTab() {
    return state.dsTab;
  },
  set dsTab(value) {
    state.dsTab = value;
  },
  get selectedJobId() {
    return state.selectedJobId;
  },
};

function createCtx() {
  return {
    state: ctxState,
    t,
    escapeHtml,
    renderBreadcrumbs,
    onPrefChange: (key, value) => setPref(key, value),
    navigate,
    openModal,
    openOffcanvas,
    showToast,
    copyText,
    mountGlitchHero,
  };
}

/* ---------- Header, Avatar Command Menu & Footer ---------- */
function renderAccountMenu() {
  const dict = t();
  const menu = $('account-menu');
  if (!menu) return;
  menu.hidden = !state.menuOpen;
  menu.setAttribute('aria-label', dict.accountMenuLabel);

  const segBtn = (key, val, label) =>
    `<button type="button" class="account-menu__seg-btn" data-menu-pref="${key}" data-val="${val}" aria-pressed="${state.prefs[key] === val}">${escapeHtml(label)}</button>`;

  const glitchApi = window.MovieRecordLogoGlitch;
  const glitchOptions = glitchApi
    ? [
        `<option value="random"${state.glitchSelected === 'random' ? ' selected' : ''}>${escapeHtml(dict.glitchRandom)}</option>`,
        ...glitchApi.EFFECTS.map(
          (fx) =>
            `<option value="${escapeHtml(fx.id)}"${state.glitchSelected === fx.id ? ' selected' : ''}>${escapeHtml(fx.label)}</option>`,
        ),
      ].join('')
    : '';

  menu.innerHTML = `
    <div class="account-menu__header">
      <span class="account-menu__identity">
        <span class="account-menu__dot" aria-hidden="true"></span>
        <span class="account-menu__name">${escapeHtml(dict.accountMenuLabel)} · ${escapeHtml(state.prefs.avatar)}</span>
      </span>
    </div>

    <div class="account-menu__section">
      <span class="account-menu__label">${escapeHtml(dict.theme)}</span>
      <div class="account-menu__seg" role="group" aria-label="${escapeHtml(dict.theme)}">
        ${segBtn('theme', 'dark', dict.dark)}
        ${segBtn('theme', 'light', dict.light)}
        ${segBtn('theme', 'system', dict.system)}
      </div>
    </div>

    <div class="account-menu__section">
      <span class="account-menu__label">${escapeHtml(dict.scale)}</span>
      <div class="account-menu__seg" role="group" aria-label="${escapeHtml(dict.scale)}">
        ${segBtn('density', 'standard', dict.standard)}
        ${segBtn('density', 'comfy', dict.comfy)}
        ${segBtn('density', 'compact', dict.compact)}
      </div>
    </div>

    <div class="account-menu__section">
      <span class="account-menu__label">${escapeHtml(dict.header)}</span>
      <div class="account-menu__seg" role="group" aria-label="${escapeHtml(dict.header)}">
        ${segBtn('headerSize', 'tall', dict.tall)}
        ${segBtn('headerSize', 'short', dict.short)}
      </div>
      <label class="account-menu__check">
        <input type="checkbox" id="menu-chk-shrink"${state.prefs.headerScrollShrink ? ' checked' : ''} />
        <span>${escapeHtml(dict.shrink)}</span>
      </label>
    </div>

    <div class="account-menu__section">
      <label class="account-menu__label" for="menu-lang-select">${escapeHtml(dict.lang)}</label>
      <select id="menu-lang-select" class="account-menu__select">
        <option value="es"${state.prefs.language === 'es' ? ' selected' : ''}>Español (es)</option>
        <option value="en"${state.prefs.language === 'en' ? ' selected' : ''}>English (en)</option>
        <option value="ca"${state.prefs.language === 'ca' ? ' selected' : ''}>Català (ca)</option>
      </select>
    </div>

    ${
      glitchApi
        ? `<div class="account-menu__section">
            <label class="account-menu__label" for="menu-glitch-select">${escapeHtml(dict.glitchFx)}</label>
            <div class="account-menu__row">
              <select id="menu-glitch-select" class="account-menu__select">${glitchOptions}</select>
              <button type="button" class="account-menu__play-btn" id="menu-glitch-launch" title="${escapeHtml(dict.glitchPlayTitle)}" aria-label="${escapeHtml(dict.glitchPlayTitle)}">▶</button>
            </div>
            <label class="account-menu__check">
              <input type="checkbox" id="menu-chk-glitch-auto"${state.glitchAuto ? ' checked' : ''} />
              <span>${escapeHtml(dict.glitchAuto)}</span>
            </label>
          </div>`
        : ''
    }

    <div class="account-menu__telemetry" id="menu-telemetry">${escapeHtml(getTelemetryText())}</div>

    <div class="account-menu__actions">
      <button type="button" class="account-menu__item" id="menu-profile">
        ${ICONS.profile.replace('<svg', '<svg width="15" height="15"')}
        <span>${escapeHtml(dict.profile)}</span>
      </button>
      <button type="button" class="account-menu__item" id="menu-ds">
        ${ICONS.palette.replace('<svg', '<svg width="15" height="15"')}
        <span>${escapeHtml(dict.navDs)}</span>
      </button>
      <button type="button" class="account-menu__item account-menu__item--danger" id="menu-logout">
        ${ICONS.logout.replace('<svg', '<svg width="15" height="15"')}
        <span>${escapeHtml(dict.logout)}</span>
      </button>
    </div>
  `;

  menu.querySelectorAll('[data-menu-pref]').forEach((el) => {
    el.addEventListener('click', (e) => {
      e.stopPropagation();
      setPref(el.dataset.menuPref, el.dataset.val);
    });
  });

  const chkShrink = $('menu-chk-shrink');
  if (chkShrink) {
    chkShrink.addEventListener('change', (e) => {
      e.stopPropagation();
      setPref('headerScrollShrink', e.target.checked);
    });
  }

  const langSelect = $('menu-lang-select');
  if (langSelect) {
    langSelect.addEventListener('change', (e) => {
      e.stopPropagation();
      setPref('language', e.target.value);
    });
  }

  const glitchSelect = $('menu-glitch-select');
  if (glitchSelect) {
    glitchSelect.addEventListener('change', (e) => {
      e.stopPropagation();
      state.glitchSelected = e.target.value;
    });
  }

  const glitchLaunch = $('menu-glitch-launch');
  if (glitchLaunch) {
    glitchLaunch.addEventListener('click', (e) => {
      e.stopPropagation();
      headerLogoController?.trigger(state.glitchSelected);
    });
  }

  const glitchAuto = $('menu-chk-glitch-auto');
  if (glitchAuto) {
    glitchAuto.addEventListener('change', (e) => {
      e.stopPropagation();
      state.glitchAuto = e.target.checked;
      headerLogoController?.setAutoPlay(state.glitchAuto);
    });
  }

  $('menu-profile').addEventListener('click', () => navigate('profile'));
  $('menu-ds').addEventListener('click', () => navigate('design-system'));
  $('menu-logout').addEventListener('click', () => navigate('keycloak-login'));
}

function renderHeaderAndFooter() {
  const dict = t();
  $('skip-link').textContent = dict.skip;
  $('cmd-title').textContent = dict.cmdTitle;
  $('cmd-sub').textContent = dict.cmdSub;
  $('demo-badge').textContent = dict.demoBadge;
  $('avatar-trigger').style.background = AVATAR_COLORS[state.prefs.avatar] || '#006844';
  $('avatar-trigger').style.color = '#ffffff';
  $('avatar-trigger').textContent = state.prefs.avatar.slice(-2);
  $('avatar-trigger').setAttribute('aria-label', dict.accountMenuLabel);
  $('avatar-trigger').setAttribute('aria-expanded', String(state.menuOpen));
  renderAccountMenu();

  const kcBtn = $('kc-return-btn');
  if (kcBtn) kcBtn.textContent = dict.backToManager;

  $('footer-copy').innerHTML =
    `© ${dict.yearNote} <strong>MovieRecord</strong> · ${escapeHtml(dict.footerStatus)}`;
}

function renderSidebar() {
  const dict = t();
  const sidebar = $('sidebar');

  const groups = [
    {
      title: dict.groupOps,
      items: [
        { id: 'home', label: dict.navHome, icon: 'home' },
        { id: 'jobs', label: dict.navJobs, icon: 'jobs' },
        { id: 'job-detail', label: dict.navJobDetail, icon: 'jobDetail' },
        { id: 'storage', label: dict.navStorage, icon: 'storage' },
        { id: 'normalization', label: dict.navNormalization, icon: 'normalization' },
        { id: 'libraries', label: dict.navLibraries, icon: 'libraries' },
      ],
    },
    {
      title: dict.groupAdmin,
      items: [
        { id: 'users', label: dict.navUsers, icon: 'users' },
        { id: 'profile', label: dict.navProfile, icon: 'profile' },
        { id: 'tv', label: dict.navTv, icon: 'tv' },
        { id: 'keycloak-login', label: dict.navKeycloak, icon: 'lock' },
      ],
    },
    {
      title: dict.groupDesign,
      items: [{ id: 'design-system', label: dict.navDs, icon: 'palette' }],
    },
  ];

  sidebar.innerHTML = `
    <button type="button" class="sidebar-toggle" id="sidebar-collapse-btn" aria-expanded="${!state.prefs.sidebarCollapsed}" title="${escapeHtml(state.prefs.sidebarCollapsed ? dict.expand : dict.collapse)}">
      <span class="nav-icon">${ICONS.menu}</span>
      <span class="nav-label">${escapeHtml(state.prefs.sidebarCollapsed ? dict.expand : dict.collapse)}</span>
    </button>
    ${groups
      .map(
        (g) => `
      <details class="nav-group" open>
        <summary>${escapeHtml(g.title)}</summary>
        <div class="nav-list">
          ${g.items
            .map(
              (item) => `
            <button type="button" class="nav-item ${state.view === item.id ? 'active' : ''}"
              data-nav="${item.id}" title="${escapeHtml(state.prefs.sidebarCollapsed ? item.label : '')}"
              ${state.view === item.id ? 'aria-current="page"' : ''}>
              <span class="nav-icon">${ICONS[item.icon]}</span>
              <span class="nav-label">${escapeHtml(item.label)}</span>
            </button>`,
            )
            .join('')}
        </div>
      </details>`,
      )
      .join('')}
  `;

  $('sidebar-collapse-btn').onclick = () =>
    setPref('sidebarCollapsed', !state.prefs.sidebarCollapsed);
  sidebar.querySelectorAll('[data-nav]').forEach((el) => {
    el.onclick = () => navigate(el.dataset.nav);
  });
}

function navigate(view) {
  state.view = view;
  state.menuOpen = false;
  closeOffcanvas();
  applyPrefs();
  renderAll();
  $('main-content').focus({ preventScroll: true });
}

function renderBreadcrumbs(customItems) {
  const dict = t();
  let parts;
  if (Array.isArray(customItems) && customItems.length) {
    parts = [
      { label: 'MovieRecord', action: () => navigate('home') },
      ...customItems.map((item, idx) => ({
        label: typeof item === 'string' ? item : item.label,
        current: idx === customItems.length - 1,
      })),
    ];
  } else {
    const labels = {
      home: dict.navHome,
      jobs: dict.navJobs,
      'job-detail': dict.navJobDetail,
      storage: dict.navStorage,
      normalization: dict.navNormalization,
      libraries: dict.navLibraries,
      users: dict.navUsers,
      profile: dict.navProfile,
      tv: dict.navTv,
      'keycloak-login': dict.navKeycloak,
      'design-system': dict.navDs,
    };
    parts = [{ label: 'MovieRecord', action: () => navigate('home') }];
    if (state.view === 'home') {
      parts.push({ label: labels.home, current: true });
    } else {
      parts.push({ label: labels[state.view] || state.view, current: true });
    }
  }

  return `<nav class="breadcrumbs" aria-label="Breadcrumb">
    ${parts
      .map((p, i) =>
        p.current
          ? `<span aria-current="page">${escapeHtml(p.label)}</span>`
          : `<button type="button" data-bc="${i}">${escapeHtml(p.label)}</button><span aria-hidden="true">/</span>`,
      )
      .join('')}
  </nav>`;
}

function sparkline(color, d) {
  return `<svg aria-hidden="true" viewBox="0 0 150 28" preserveAspectRatio="none">
    <path fill="none" stroke="${color}" stroke-width="2" d="${d}" />
  </svg>`;
}

function viewHome() {
  const dict = t();
  const count = (s) => jobs.filter((j) => j.status === s).length;
  return `
    ${renderBreadcrumbs()}
    <div class="page-heading">
      <div class="page-heading__titles">
        <div class="page-heading__row">
          <h1>${escapeHtml(dict.homeTitle)}</h1>
          <span class="badge status--accent">● ${escapeHtml(dict.demoBadge)}</span>
        </div>
        <p>${escapeHtml(dict.homeSub)}</p>
      </div>
      <div class="actions-row">
        <button type="button" class="btn btn--secondary btn--sm" data-goto="design-system">${escapeHtml(dict.navDs)}</button>
        <button type="button" class="btn btn--primary btn--sm" data-goto="jobs">${escapeHtml(dict.navJobs)}</button>
      </div>
    </div>
    <div class="stack">
      <div class="kpi-grid">
        <article class="kpi-card" style="--kpi-color: var(--mr-accent)">
          <span class="kpi-card__label">● ${escapeHtml(dict.stRunning)}</span>
          <strong class="kpi-card__value">${count('running')}</strong>
          ${sparkline('var(--mr-accent)', 'M0 22L24 19 48 12 72 15 96 7 120 11 150 6')}
        </article>
        <article class="kpi-card" style="--kpi-color: var(--mr-info)">
          <span class="kpi-card__label">◷ ${escapeHtml(dict.stQueued)}</span>
          <strong class="kpi-card__value">${count('queued')}</strong>
          ${sparkline('var(--mr-info)', 'M0 20H30V13H65V17H105V9H150')}
        </article>
        <article class="kpi-card" style="--kpi-color: var(--mr-warn)">
          <span class="kpi-card__label">▲ ${escapeHtml(dict.stReview)}</span>
          <strong class="kpi-card__value">${count('review')}</strong>
          ${sparkline('var(--mr-warn)', 'M0 22L45 22 62 9 78 22 120 22 135 14 150 14')}
        </article>
        <article class="kpi-card" style="--kpi-color: var(--mr-error)">
          <span class="kpi-card__label">✕ ${escapeHtml(dict.stError)}</span>
          <strong class="kpi-card__value">${count('error')}</strong>
          ${sparkline('var(--mr-error)', 'M0 22H85L98 6 112 22H150')}
        </article>
      </div>
      <div class="card-grid">
        ${[
          { view: 'jobs', icon: 'jobs', title: dict.navJobs, desc: dict.jobsSub },
          { view: 'storage', icon: 'storage', title: dict.navStorage, desc: dict.storageSub },
          {
            view: 'normalization',
            icon: 'normalization',
            title: dict.navNormalization,
            desc: dict.normSub,
          },
          { view: 'libraries', icon: 'libraries', title: dict.navLibraries, desc: dict.libSub },
          { view: 'users', icon: 'users', title: dict.navUsers, desc: dict.usersSub },
          { view: 'design-system', icon: 'palette', title: dict.navDs, desc: dict.dsSub },
        ]
          .map(
            (c) => `
          <article class="panel feature-card">
            <div class="feature-card__icon">${ICONS[c.icon]}</div>
            <h2>${escapeHtml(c.title)}</h2>
            <p class="muted">${escapeHtml(c.desc)}</p>
            <button type="button" class="btn btn--sm" data-goto="${c.view}">${escapeHtml(dict.openSection)}</button>
          </article>`,
          )
          .join('')}
      </div>
    </div>
  `;
}

function viewJobs() {
  const dict = t();
  const q = state.jobQuery.trim().toLowerCase();
  const filtered = jobs.filter(
    (j) =>
      (state.jobStatus === 'all' || j.status === state.jobStatus) &&
      (!q || `${j.name} ${j.loc}`.toLowerCase().includes(q)),
  );
  return `
    ${renderBreadcrumbs()}
    <div class="page-heading">
      <div class="page-heading__titles">
        <h1>${escapeHtml(dict.jobsTitle)}</h1>
        <p>${escapeHtml(dict.jobsSub)}</p>
      </div>
      <div class="actions-row">
        <button type="button" class="btn btn--primary btn--sm" id="btn-sim-scan">${escapeHtml(dict.simulateScan)}</button>
      </div>
    </div>
    <section class="panel">
      <div class="toolbar">
        <input type="search" id="job-query" value="${escapeHtml(state.jobQuery)}" placeholder="${escapeHtml(dict.searchPlaceholder)}" aria-label="${escapeHtml(dict.searchPlaceholder)}" />
        <select id="job-status" aria-label="${escapeHtml(dict.colStatus)}">
          <option value="all" ${state.jobStatus === 'all' ? 'selected' : ''}>${escapeHtml(dict.allStates)}</option>
          <option value="running" ${state.jobStatus === 'running' ? 'selected' : ''}>${escapeHtml(dict.stRunning)}</option>
          <option value="queued" ${state.jobStatus === 'queued' ? 'selected' : ''}>${escapeHtml(dict.stQueued)}</option>
          <option value="review" ${state.jobStatus === 'review' ? 'selected' : ''}>${escapeHtml(dict.stReview)}</option>
          <option value="error" ${state.jobStatus === 'error' ? 'selected' : ''}>${escapeHtml(dict.stError)}</option>
          <option value="done" ${state.jobStatus === 'done' ? 'selected' : ''}>${escapeHtml(dict.stDone)}</option>
        </select>
      </div>
      <div class="grid-card">
        <div class="grid-scroll">
          <table>
            <thead>
              <tr>
                <th>${escapeHtml(dict.colId)}</th>
                <th>${escapeHtml(dict.colJob)}</th>
                <th>${escapeHtml(dict.colLocation)}</th>
                <th>${escapeHtml(dict.colStatus)}</th>
                <th class="num">${escapeHtml(dict.colProgress)}</th>
              </tr>
            </thead>
            <tbody>
              ${
                filtered.length
                  ? filtered
                      .map((j) => {
                        const s = statusInfo(j.status);
                        return `<tr class="job-row" data-job-id="${j.id}" tabindex="0" role="link" aria-label="JOB-${j.id} ${escapeHtml(j.name)}">
                          <td class="mr-mono muted">#${escapeHtml(j.id)}</td>
                          <td>${escapeHtml(j.name)}</td>
                          <td class="mr-mono">${escapeHtml(j.loc)}</td>
                          <td><span class="status-pill ${s.cls}">${s.glyph} ${escapeHtml(s.label)}</span></td>
                          <td class="num"><div class="mr-meter"><div class="mr-meter__track"><div class="mr-meter__fill" style="width:${Number(j.pct)}%;--bar-color:${s.bar}"></div></div><span class="mr-mono">${Number(j.pct)}%</span></div></td>
                        </tr>`;
                      })
                      .join('')
                  : `<tr><td colspan="5" class="empty-cell">${escapeHtml(dict.noResults)}</td></tr>`
              }
            </tbody>
          </table>
        </div>
        <div class="paginator">
          <span>${escapeHtml(dict.resultsCount(filtered.length))}</span>
          <span class="mr-mono">${escapeHtml(dict.pageOf(1, 1))}</span>
        </div>
      </div>
    </section>
  `;
}

function viewUsers() {
  const dict = t();
  return `
    ${renderBreadcrumbs()}
    <div class="page-heading">
      <div class="page-heading__titles">
        <h1>${escapeHtml(dict.usersTitle)}</h1>
        <p>${escapeHtml(dict.usersSub)}</p>
      </div>
      <div class="actions-row">
        <button type="button" class="btn btn--primary btn--sm" id="btn-add-user">${escapeHtml(dict.addUser)}</button>
      </div>
    </div>
    <div class="stack">
      <section class="panel stack-sm">
        <h2>${escapeHtml(dict.formShowcaseTitle)}</h2>
        <p class="muted">${escapeHtml(dict.formShowcaseHint)}</p>
        <div class="form-grid">
          <div class="field"><label for="f-user">Username</label><input id="f-user" class="mr-mono" value="operator.es" /></div>
          <div class="field"><label for="f-name">Display name</label><input id="f-name" value="Elena Vidal" /></div>
          <div class="field"><label for="f-email">Email</label><input id="f-email" type="email" value="elena@synthetic.local" /></div>
          <div class="field"><label for="f-role">Role</label><select id="f-role"><option>Admin</option><option>Curator</option><option>Member</option></select></div>
          <div class="field"><label for="f-scope">Search scope</label><select id="f-scope"><option>GLOBAL</option><option>ASSIGNED</option><option>NONE</option></select></div>
          <div class="field"><label for="f-lang">Language</label><select id="f-lang"><option>es</option><option>en</option><option>ca</option></select></div>
        </div>
      </section>
      <div class="grid-card">
        <div class="grid-scroll">
          <table>
            <thead>
              <tr>
                <th>${escapeHtml(dict.colUsername)}</th>
                <th>Name</th>
                <th>${escapeHtml(dict.colRole)}</th>
                <th>${escapeHtml(dict.colStatus)}</th>
                <th class="num">${escapeHtml(dict.colActions)}</th>
              </tr>
            </thead>
            <tbody>
              ${usersData
                .map(
                  (u) => `<tr>
                    <td class="mr-mono">${escapeHtml(u.username)}</td>
                    <td>${escapeHtml(u.name)}</td>
                    <td class="mr-mono">${escapeHtml(u.role)}</td>
                    <td><span class="status-pill ${u.active ? 'status--success' : 'status--warn'}">${u.active ? '✓ ' + escapeHtml(dict.active) : '▲ ' + escapeHtml(dict.inactive)}</span></td>
                    <td class="num">
                      <button type="button" class="btn btn--ghost btn--sm" data-edit-user="${u.id}">${escapeHtml(dict.edit)}</button>
                    </td>
                  </tr>`,
                )
                .join('')}
            </tbody>
          </table>
        </div>
        <div class="paginator">
          <span>${escapeHtml(dict.totalItems(usersData.length))}</span>
          <div class="actions-row">
            <span>${escapeHtml(dict.pageOf(1, 1))}</span>
            <button type="button" class="btn btn--sm" disabled>${escapeHtml(dict.prev)}</button>
            <button type="button" class="btn btn--sm" disabled>${escapeHtml(dict.next)}</button>
          </div>
        </div>
      </div>
    </div>
  `;
}

function viewProfile() {
  const dict = t();
  const choice = (key, val, label) =>
    `<button type="button" class="btn btn--sm ${state.prefs[key] === val ? 'btn--active' : ''}" data-pref-p="${key}" data-val="${val}" aria-pressed="${state.prefs[key] === val}">${escapeHtml(label)}</button>`;
  const jsonPayload = JSON.stringify(
    {
      theme: state.prefs.theme,
      density: state.prefs.density,
      headerSize: state.prefs.headerSize,
      headerScrollShrink: state.prefs.headerScrollShrink,
      sidebarCollapsed: state.prefs.sidebarCollapsed,
      language: state.prefs.language,
    },
    null,
    2,
  );
  return `
    ${renderBreadcrumbs()}
    <div class="page-heading">
      <div class="page-heading__titles">
        <h1>${escapeHtml(dict.profileTitle)}</h1>
        <p>${escapeHtml(dict.profileSub)}</p>
      </div>
    </div>
    <div class="card-grid" style="grid-template-columns: repeat(auto-fit, minmax(min(100%, 310px), 1fr))">
      <section class="panel stack">
        <h2>${escapeHtml(dict.appearanceTitle)}</h2>
        <div class="field">
          <span class="field-label">${escapeHtml(dict.theme)}</span>
          <div class="actions-row">
            ${choice('theme', 'dark', dict.dark)}
            ${choice('theme', 'light', dict.light)}
            ${choice('theme', 'system', dict.system)}
          </div>
        </div>
        <div class="field">
          <span class="field-label">${escapeHtml(dict.scale)}</span>
          <div class="actions-row">
            ${choice('density', 'standard', `${dict.standard} 1.0`)}
            ${choice('density', 'comfy', `${dict.comfy} 0.85`)}
            ${choice('density', 'compact', `${dict.compact} 0.70`)}
          </div>
        </div>
        <div class="field">
          <span class="field-label">${escapeHtml(dict.header)}</span>
          <div class="actions-row">
            ${choice('headerSize', 'tall', dict.tall)}
            ${choice('headerSize', 'short', dict.short)}
          </div>
          <label class="checkbox-row">
            <input type="checkbox" id="prof-shrink" ${state.prefs.headerScrollShrink ? 'checked' : ''} />
            <span>${escapeHtml(dict.shrink)}</span>
          </label>
        </div>
        <div class="field">
          <label for="prof-lang">${escapeHtml(dict.lang)}</label>
          <select id="prof-lang">
            <option value="es" ${state.prefs.language === 'es' ? 'selected' : ''}>Español</option>
            <option value="en" ${state.prefs.language === 'en' ? 'selected' : ''}>English</option>
            <option value="ca" ${state.prefs.language === 'ca' ? 'selected' : ''}>Català</option>
          </select>
        </div>
      </section>
      <section class="panel stack">
        <h2>${escapeHtml(dict.avatarTitle)}</h2>
        <div class="avatar-presets">
          ${Object.entries(AVATAR_COLORS)
            .map(
              ([id, color]) =>
                `<button type="button" class="avatar-preset" data-avatar="${id}" aria-pressed="${state.prefs.avatar === id}" style="background:${color}">${id.slice(-2)}</button>`,
            )
            .join('')}
        </div>
        <div class="form-section">
          <h3>${escapeHtml(dict.jsonTitle)}</h3>
          <pre class="json-box mr-mono">${escapeHtml(jsonPayload)}</pre>
        </div>
      </section>
    </div>
  `;
}

function viewTv() {
  const dict = t();
  const visible = state.tvProfile === 'kids' ? tvFilms.filter((f) => f.kids) : tvFilms;
  if (state.tvIndex >= visible.length) state.tvIndex = 0;
  const active = visible[state.tvIndex];
  return `
    ${renderBreadcrumbs()}
    <div class="page-heading">
      <div class="page-heading__titles">
        <h1>${escapeHtml(dict.tvTitle)}</h1>
        <p>${escapeHtml(dict.tvSub)}</p>
      </div>
      <div class="actions-row">
        <select id="tv-profile" aria-label="${escapeHtml(dict.tvProfile)}">
          <option value="adult" ${state.tvProfile === 'adult' ? 'selected' : ''}>${escapeHtml(dict.adult)}</option>
          <option value="kids" ${state.tvProfile === 'kids' ? 'selected' : ''}>${escapeHtml(dict.kids)}</option>
        </select>
        <button type="button" class="btn btn--sm" id="tv-fullscreen">${escapeHtml(dict.fullscreen)}</button>
      </div>
    </div>
    <div class="tv-screen" id="tv-screen" aria-label="${escapeHtml(dict.tvTitle)}">
      <div class="tv-hero tv-art" style="--pos:${active.pos}"></div>
      <div class="tv-head">
        <img id="tv-brand-logo" alt="MovieRecord" src="brand/movierecord.svg" />
        <span>${escapeHtml(state.tvProfile === 'kids' ? dict.kids : dict.adult)} · ${visible.length}</span>
      </div>
      <div class="tv-film">
        <b>${escapeHtml(active.meta)}</b>
        <h2>${escapeHtml(active.title)}</h2>
        <p>${escapeHtml(active.desc)}</p>
      </div>
      <div class="tv-strip-label">${escapeHtml(dict.tvGuide)}</div>
      <div class="tv-strip">
        ${visible
          .map(
            (f, i) =>
              `<button type="button" class="tv-art" style="--pos:${f.pos}" data-tv-idx="${i}" aria-pressed="${i === state.tvIndex}"><span>${escapeHtml(f.title)}</span></button>`,
          )
          .join('')}
      </div>
    </div>
  `;
}

function bindShellViewEvents() {
  const main = $('main-content');
  main.querySelectorAll('[data-bc]').forEach((el) => {
    el.onclick = () => {
      if (Number(el.dataset.bc) === 0) navigate('home');
    };
  });
  main.querySelectorAll('[data-goto]').forEach((el) => {
    el.onclick = () => navigate(el.dataset.goto);
  });

  if (state.view === 'jobs') {
    $('btn-sim-scan').onclick = () => {
      jobs.unshift({
        id: 2049 + jobs.length,
        name: 'Synthetic quick scan',
        loc: 'Películas',
        status: 'queued',
        pct: 0,
      });
      state.jobQuery = '';
      state.jobStatus = 'all';
      renderMain();
      showToast({
        tone: 'info',
        title: t().navJobs,
        message: `${t().simulateScan} #${jobs[0].id}`,
      });
    };
    $('job-query').oninput = (e) => {
      state.jobQuery = e.target.value;
      const pos = e.target.selectionStart;
      renderMain();
      const input = $('job-query');
      if (input) {
        input.focus();
        input.setSelectionRange(pos, pos);
      }
    };
    $('job-status').onchange = (e) => {
      state.jobStatus = e.target.value;
      renderMain();
      $('job-status')?.focus();
    };
    main.querySelectorAll('.job-row').forEach((row) => {
      const openDetail = () => {
        state.selectedJobId = Number(row.dataset.jobId) || 2048;
        navigate('job-detail');
      };
      row.addEventListener('click', openDetail);
      row.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openDetail();
        }
      });
    });
  }

  if (state.view === 'users') {
    $('btn-add-user').onclick = () => openDialog(null);
    main.querySelectorAll('[data-edit-user]').forEach((el) => {
      el.onclick = () => {
        const found = usersData.find((u) => u.id === el.dataset.editUser) || null;
        openDialog(found);
      };
    });
  }

  if (state.view === 'profile') {
    main.querySelectorAll('[data-pref-p]').forEach((el) => {
      el.onclick = () => setPref(el.dataset.prefP, el.dataset.val);
    });
    $('prof-shrink').onchange = (e) => setPref('headerScrollShrink', e.target.checked);
    $('prof-lang').onchange = (e) => setPref('language', e.target.value);
    main.querySelectorAll('[data-avatar]').forEach((el) => {
      el.onclick = () => setPref('avatar', el.dataset.avatar);
    });
  }

  if (state.view === 'tv') {
    attachImageFallback($('tv-brand-logo'), '../brand/movierecord.svg');
    $('tv-profile').onchange = (e) => {
      state.tvProfile = e.target.value;
      state.tvIndex = 0;
      renderMain();
    };
    $('tv-fullscreen').onclick = () => {
      const scr = $('tv-screen');
      if (scr && scr.requestFullscreen) scr.requestFullscreen().catch(() => {});
    };
    main.querySelectorAll('[data-tv-idx]').forEach((el) => {
      el.onclick = () => {
        state.tvIndex = Number(el.dataset.tvIdx);
        renderMain();
      };
    });
  }
}

function renderMain() {
  const main = $('main-content');
  const ctx = createCtx();

  disposeHeroGlitch();

  // Ensure any running job timer in extra-views is stopped when leaving job-detail
  if (
    state.view !== 'job-detail' &&
    window.MovieRecordExtraViews &&
    typeof window.MovieRecordExtraViews.bind === 'function'
  ) {
    window.MovieRecordExtraViews.bind(state.view, null, ctx);
  }

  if (state.view === 'storage' && window.MovieRecordStorageExplorer) {
    main.innerHTML = window.MovieRecordStorageExplorer.render(ctx);
    window.MovieRecordStorageExplorer.bind(main, ctx);
    main.querySelectorAll('[data-bc]').forEach((el) => {
      el.onclick = () => {
        if (Number(el.dataset.bc) === 0) navigate('home');
      };
    });
    return;
  }

  if (state.view === 'design-system' && window.MovieRecordDsShowroom) {
    main.innerHTML = window.MovieRecordDsShowroom.render(ctx);
    window.MovieRecordDsShowroom.bind(main, ctx);
    main.querySelectorAll('[data-bc]').forEach((el) => {
      el.onclick = () => {
        if (Number(el.dataset.bc) === 0) navigate('home');
      };
    });
    return;
  }

  if (EXTRA_VIEW_IDS.has(state.view) && window.MovieRecordExtraViews) {
    const extra = window.MovieRecordExtraViews;
    let html = '';
    if (state.view === 'job-detail') html = extra.renderJobDetail(ctx);
    else if (state.view === 'normalization') html = extra.renderNormalization(ctx);
    else if (state.view === 'libraries') html = extra.renderLibraries(ctx);
    else if (state.view === 'keycloak-login') html = extra.renderKeycloakLogin(ctx);

    main.innerHTML = html;
    extra.bind(state.view, main, ctx);
    main.querySelectorAll('[data-bc]').forEach((el) => {
      el.onclick = () => {
        if (Number(el.dataset.bc) === 0) navigate('home');
      };
    });
    return;
  }

  const shellViews = {
    home: viewHome,
    jobs: viewJobs,
    users: viewUsers,
    profile: viewProfile,
    tv: viewTv,
  };
  main.innerHTML = (shellViews[state.view] || viewHome)();
  bindShellViewEvents();
}

function renderAll() {
  renderHeaderAndFooter();
  renderSidebar();
  renderMain();
}

function init() {
  $('brand-btn').onclick = () => navigate('home');
  attachImageFallback($('brand-logo-img'), '../brand/movierecord.svg');

  const kcReturnBtn = $('kc-return-btn');
  if (kcReturnBtn) {
    kcReturnBtn.addEventListener('click', () => navigate('home'));
  }

  const brandLogoEl = $('brand-logo');
  const brandStatusEl = $('brand-glitch-status');
  if (brandLogoEl && window.MovieRecordLogoGlitch) {
    headerLogoController = window.MovieRecordLogoGlitch.mount(brandLogoEl, {
      autoPlay: state.glitchAuto,
      onStatusChange: (fx) => {
        if (!brandStatusEl) return;
        if (!fx) {
          brandStatusEl.textContent = '';
          brandStatusEl.hidden = true;
        } else {
          brandStatusEl.textContent = `[ ${fx.label} ]`;
          brandStatusEl.hidden = false;
        }
      },
    });
  }

  $('avatar-trigger').addEventListener('click', (e) => {
    e.stopPropagation();
    state.menuOpen = !state.menuOpen;
    renderHeaderAndFooter();
    if (state.menuOpen) {
      $('account-menu').querySelector('button, select, input')?.focus();
    }
  });

  // Prevent clicks inside the Avatar Command Menu from bubbling to document outside-click handler
  $('account-menu').addEventListener('click', (e) => {
    e.stopPropagation();
  });

  document.addEventListener('click', (e) => {
    if (state.menuOpen && !e.target.closest('.account')) {
      state.menuOpen = false;
      renderHeaderAndFooter();
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if ($('sample-offcanvas')?.classList.contains('show')) {
        closeOffcanvas();
        return;
      }
      if (state.menuOpen) {
        state.menuOpen = false;
        renderHeaderAndFooter();
        $('avatar-trigger').focus();
        return;
      }
    }
    if (
      state.view === 'tv' &&
      !$('sample-dialog').open &&
      !$('sample-offcanvas')?.classList.contains('show') &&
      !e.altKey &&
      !e.ctrlKey &&
      !e.metaKey &&
      !['INPUT', 'SELECT', 'TEXTAREA'].includes(e.target?.tagName || '')
    ) {
      const visible = state.tvProfile === 'kids' ? tvFilms.filter((f) => f.kids) : tvFilms;
      if (e.key === 'ArrowRight') {
        state.tvIndex = (state.tvIndex + 1) % visible.length;
        renderMain();
      } else if (e.key === 'ArrowLeft') {
        state.tvIndex = (state.tvIndex - 1 + visible.length) % visible.length;
        renderMain();
      }
    }
  });

  if (systemLightMql) {
    const onSchemeChange = () => {
      if (state.prefs.theme === 'system') {
        applyPrefs();
      }
    };
    if (typeof systemLightMql.addEventListener === 'function') {
      systemLightMql.addEventListener('change', onSchemeChange);
    } else if (typeof systemLightMql.addListener === 'function') {
      systemLightMql.addListener(onSchemeChange);
    }
  }

  window.addEventListener(
    'scroll',
    () => {
      const next = window.scrollY > 24;
      if (next !== state.scrolled) {
        state.scrolled = next;
        applyPrefs();
      }
    },
    { passive: true },
  );

  $('dialog-close').onclick = () => $('sample-dialog').close();
  $('dialog-cancel').onclick = () => $('sample-dialog').close();
  $('dialog-form').onsubmit = (e) => {
    e.preventDefault();
    $('sample-dialog').close();
    showToast({
      tone: 'success',
      title: t().navUsers,
      message: `${$('dialog-username').value || 'user'} (${t().save})`,
    });
  };

  $('sample-offcanvas-close').addEventListener('click', closeOffcanvas);
  $('sample-offcanvas-backdrop').addEventListener('click', closeOffcanvas);

  applyPrefs();
  renderAll();
}

init();
