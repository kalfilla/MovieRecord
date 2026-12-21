/* MovieRecord Command Center Prototype & Design System Showroom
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
    studioTitle: 'Estudio UX · Starfield × MovieRecord',
    studioHide: 'Ocultar controles',
    studioShow: 'Mostrar controles',
    theme: 'Tema',
    dark: 'Oscuro',
    light: 'Claro',
    system: 'Sistema',
    scale: 'Escala',
    standard: 'Standard 1.0',
    comfy: 'Comfy 0.85',
    compact: 'Compact 0.70',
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
    profile: 'Perfil',
    logout: 'Cerrar sesión (demo)',
    groupOps: 'Operaciones',
    groupAdmin: 'Administración',
    groupDesign: 'Sistema',
    navHome: 'Inicio',
    navJobs: 'Trabajos',
    navStorage: 'Almacenamiento',
    navUsers: 'Usuarios',
    navProfile: 'Perfil y estilo',
    navTv: 'Vista Android TV',
    navDs: 'Design System',
    homeTitle: 'Centro de mando',
    homeSub: 'Resumen operativo del gestor MovieRecord con datos sintéticos.',
    openSection: 'Abrir sección',
    jobsTitle: 'Centro de trabajos',
    jobsSub: 'Seguimiento de escaneos, análisis y normalización revisable.',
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
    storageTitle: 'Almacenamiento virtual',
    storageSub: 'Navegación de solo lectura sobre raíces sintéticas. Ligaduras desactivadas.',
    roots: 'Raíces',
    upDir: 'Subir nivel',
    copyLink: 'Copiar enlace',
    copied: 'Copiado',
    colName: 'Nombre',
    colPath: 'Ruta técnica',
    colType: 'Tipo',
    colSize: 'Tamaño',
    typeDir: 'Carpeta',
    typeFile: 'Archivo',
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
    view: 'Ver',
    prev: 'Anterior',
    next: 'Siguiente',
    pageOf: (p, t) => `Página ${p} de ${t}`,
    totalItems: (n) => `${n} registros`,
    save: 'Guardar',
    cancel: 'Cancelar',
    close: 'Cerrar',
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
    dsTitle: 'Showroom de Design System',
    dsSub: 'Identidad corporativa Starfield × MovieRecord con ratios de contraste en vivo.',
    dsPalette: 'Paleta semántica y legibilidad de contraste',
    dsPaletteHint: 'Pulsa cualquier token para copiar su valor hexadecimal actual.',
    dsGlitchTitle: 'Logo Glitch Starfield · 20 efectos sobre SVG vivo',
    dsGlitchHint:
      'Hidrata brand/movierecord.svg en vivo (sin trazados codificados a mano). Pulsa cualquier chip para disparar el efecto.',
    dsGlitchIdle: 'En espera · Pulsa un efecto para probarlo',
    glitchFx: 'Glitch FX',
    glitchRandom: 'Aleatorio',
    glitchAuto: 'Auto',
    glitchPlayTitle: 'Lanzar efecto glitch',
    dsType: 'Jerarquía tipográfica híbrida local',
    dsLigatures: 'Comparativa de ligaduras en Cascadia Code (rutas, regex e IDs)',
    dsComponents: 'Componentes estándar y estados',
    openDialog: 'Abrir diálogo de ejemplo',
    footerStatus: 'Starfield Command Center · Sintético',
    yearNote: '2026',
  },
  en: {
    skip: 'Skip to content',
    studioTitle: 'UX Studio · Starfield × MovieRecord',
    studioHide: 'Hide controls',
    studioShow: 'Show controls',
    theme: 'Theme',
    dark: 'Dark',
    light: 'Light',
    system: 'System',
    scale: 'Scale',
    standard: 'Standard 1.0',
    comfy: 'Comfy 0.85',
    compact: 'Compact 0.70',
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
    profile: 'Profile',
    logout: 'Sign out (demo)',
    groupOps: 'Operations',
    groupAdmin: 'Administration',
    groupDesign: 'System',
    navHome: 'Home',
    navJobs: 'Jobs',
    navStorage: 'Storage',
    navUsers: 'Users',
    navProfile: 'Profile & style',
    navTv: 'Android TV view',
    navDs: 'Design System',
    homeTitle: 'Command center',
    homeSub: 'MovieRecord Manager operational summary using synthetic data.',
    openSection: 'Open section',
    jobsTitle: 'Job center',
    jobsSub: 'Track scans, inspection, and reviewable normalization runs.',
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
    storageTitle: 'Virtual storage',
    storageSub: 'Read-only browser over synthetic roots. Font ligatures disabled.',
    roots: 'Roots',
    upDir: 'Up directory',
    copyLink: 'Copy link',
    copied: 'Copied',
    colName: 'Name',
    colPath: 'Technical path',
    colType: 'Type',
    colSize: 'Size',
    typeDir: 'Folder',
    typeFile: 'File',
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
    view: 'View',
    prev: 'Previous',
    next: 'Next',
    pageOf: (p, t) => `Page ${p} of ${t}`,
    totalItems: (n) => `${n} total`,
    save: 'Save',
    cancel: 'Cancel',
    close: 'Close',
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
    dsTitle: 'Design System showroom',
    dsSub: 'Starfield × MovieRecord corporate identity with live contrast readability checks.',
    dsPalette: 'Semantic palette & contrast readability',
    dsPaletteHint: 'Click any swatch to copy its computed hex color.',
    dsGlitchTitle: 'Starfield Glitch Logo · 20 Live-SVG Effects',
    dsGlitchHint:
      'Hydrates brand/movierecord.svg live (zero hardcoded paths). Click any chip to trigger the effect.',
    dsGlitchIdle: 'Idle · Click an effect chip to preview',
    glitchFx: 'Glitch FX',
    glitchRandom: 'Random',
    glitchAuto: 'Auto',
    glitchPlayTitle: 'Launch glitch effect',
    dsType: 'Hybrid local typography scale',
    dsLigatures: 'Cascadia Code ligatures check (paths, regex & IDs)',
    dsComponents: 'Standard components & states',
    openDialog: 'Open sample dialog',
    footerStatus: 'Starfield Command Center · Synthetic',
    yearNote: '2026',
  },
  ca: {
    skip: 'Salta al contingut',
    studioTitle: 'Estudi UX · Starfield × MovieRecord',
    studioHide: 'Amaga controls',
    studioShow: 'Mostra controls',
    theme: 'Tema',
    dark: 'Fosc',
    light: 'Clar',
    system: 'Sistema',
    scale: 'Escala',
    standard: 'Standard 1.0',
    comfy: 'Comfy 0.85',
    compact: 'Compact 0.70',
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
    profile: 'Perfil',
    logout: 'Tanca sessió (demo)',
    groupOps: 'Operacions',
    groupAdmin: 'Administració',
    groupDesign: 'Sistema',
    navHome: 'Inici',
    navJobs: 'Tasques',
    navStorage: 'Emmagatzematge',
    navUsers: 'Usuaris',
    navProfile: 'Perfil i estil',
    navTv: 'Vista Android TV',
    navDs: 'Design System',
    homeTitle: 'Centre de comandament',
    homeSub: 'Resum operatiu del gestor MovieRecord amb dades sintètiques.',
    openSection: 'Obre secció',
    jobsTitle: 'Centre de tasques',
    jobsSub: 'Seguiment d’escanejos, anàlisi i normalització revisable.',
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
    storageTitle: 'Emmagatzematge virtual',
    storageSub: 'Navegació de només lectura sobre arrels sintètiques. Lligadures desactivades.',
    roots: 'Arrels',
    upDir: 'Puja un nivell',
    copyLink: 'Copia enllaç',
    copied: 'Copiat',
    colName: 'Nom',
    colPath: 'Ruta tècnica',
    colType: 'Tipus',
    colSize: 'Mida',
    typeDir: 'Carpeta',
    typeFile: 'Fitxer',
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
    view: 'Visualitza',
    prev: 'Anterior',
    next: 'Següent',
    pageOf: (p, t) => `Pàgina ${p} de ${t}`,
    totalItems: (n) => `${n} registres`,
    save: 'Desa',
    cancel: 'Cancel·la',
    close: 'Tanca',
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
    dsTitle: 'Showroom de Design System',
    dsSub: 'Identitat corporativa Starfield × MovieRecord amb ràtios de contrast en directe.',
    dsPalette: 'Paleta semàntica i llegibilitat de contrast',
    dsPaletteHint: 'Prem qualsevol color per copiar el seu valor hexadecimal.',
    dsGlitchTitle: 'Logo Glitch Starfield · 20 efectes sobre SVG viu',
    dsGlitchHint:
      'Hidrata brand/movierecord.svg en directe (sense traçats codificats a mà). Prem qualsevol xip per llançar l’efecte.',
    dsGlitchIdle: 'En espera · Prem un efecte per provar-lo',
    glitchFx: 'Glitch FX',
    glitchRandom: 'Aleatori',
    glitchAuto: 'Auto',
    glitchPlayTitle: 'Llança efecte glitch',
    dsType: 'Jerarquia tipogràfica híbrida local',
    dsLigatures: 'Comparativa de lligadures a Cascadia Code (rutes, regex i IDs)',
    dsComponents: 'Components estàndard i estats',
    openDialog: 'Obre diàleg d’exemple',
    footerStatus: 'Starfield Command Center · Sintètic',
    yearNote: '2026',
  },
};

const ICONS = {
  menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 6h16M4 12h16M4 18h16"/></svg>',
  home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 10.5L12 3l9 7.5V21h-6v-6H9v6H3z"/></svg>',
  jobs: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 12h4l3-8 4 16 2-8h3"/></svg>',
  storage:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="6" rx="1"/><rect x="3" y="14" width="18" height="6" rx="1"/><path d="M7 7h.01M7 17h.01"/></svg>',
  users:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="9" cy="8" r="3.5"/><path d="M2 20c0-3.5 3-6 7-6s7 2.5 7 6"/><circle cx="17" cy="9" r="2.5"/><path d="M16 14.5c3 .2 6 2 6 5.5"/></svg>',
  profile:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.5-7 8-7s8 3 8 7"/></svg>',
  tv: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="4" width="20" height="13" rx="2"/><path d="M8 21h8M12 17v4"/></svg>',
  palette:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><circle cx="8.5" cy="10" r="1.2"/><circle cx="12" cy="7.5" r="1.2"/><circle cx="15.5" cy="10" r="1.2"/><circle cx="14.5" cy="14.5" r="1.2"/></svg>',
  folder:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 6h6l2 2h10v11H3z"/></svg>',
  file: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 2h9l5 5v15H6z"/><path d="M14 2v6h6"/></svg>',
  copy: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>',
  logout:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10 17l5-5-5-5M15 12H3M14 4h5a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-5"/></svg>',
};

const jobs = [
  { id: 248, name: 'Incremental scan', loc: 'Películas', status: 'running', pct: 74 },
  { id: 247, name: 'Audio track audit', loc: 'Anime', status: 'running', pct: 39 },
  { id: 246, name: 'Duplicate detection', loc: 'Series', status: 'queued', pct: 0 },
  { id: 245, name: 'Publish library rev-14', loc: 'Familia', status: 'queued', pct: 0 },
  { id: 244, name: 'Normalize release titles', loc: 'Documentales', status: 'review', pct: 85 },
  { id: 243, name: 'Read sidecar metadata', loc: 'NAS · Archive', status: 'error', pct: 21 },
  { id: 242, name: 'Refresh poster cache', loc: 'Anime', status: 'done', pct: 100 },
];

const storageRoots = [
  {
    id: 'root-main',
    label: 'Synthetic Media Pool A',
    path: 'vol://media-a',
    entries: {
      '': [
        { name: 'Películas', path: 'Películas', type: 'dir', size: '—' },
        { name: 'Series', path: 'Series', type: 'dir', size: '—' },
        { name: 'Anime', path: 'Anime', type: 'dir', size: '—' },
      ],
      Películas: [
        {
          name: 'Luz Polar (2025) [1080p].mkv',
          path: 'Películas/Luz Polar (2025) [1080p].mkv',
          type: 'file',
          size: '4.2 GB',
        },
        {
          name: 'Marea Azul (2024) [2160p].mkv',
          path: 'Películas/Marea Azul (2024) [2160p].mkv',
          type: 'file',
          size: '11.8 GB',
        },
      ],
      Series: [
        { name: 'Horizonte Norte', path: 'Series/Horizonte Norte', type: 'dir', size: '—' },
        { name: 'series-index.nfo', path: 'Series/series-index.nfo', type: 'file', size: '4.1 KB' },
      ],
      'Series/Horizonte Norte': [
        {
          name: 'S01E01 - Signal.mkv',
          path: 'Series/Horizonte Norte/S01E01 - Signal.mkv',
          type: 'file',
          size: '1.6 GB',
        },
        {
          name: 'S01E02 - Echo.mkv',
          path: 'Series/Horizonte Norte/S01E02 - Echo.mkv',
          type: 'file',
          size: '1.5 GB',
        },
      ],
      Anime: [
        { name: 'Kimetsu no Yaiba', path: 'Anime/Kimetsu no Yaiba', type: 'dir', size: '—' },
        { name: 'One Piece', path: 'Anime/One Piece', type: 'dir', size: '—' },
      ],
      'Anime/Kimetsu no Yaiba': [
        {
          name: 'EP01 [Dual-Subs].mkv',
          path: 'Anime/Kimetsu no Yaiba/EP01 [Dual-Subs].mkv',
          type: 'file',
          size: '940 MB',
        },
      ],
      'Anime/One Piece': [
        {
          name: 'EP001 [1080p].mkv',
          path: 'Anime/One Piece/EP001 [1080p].mkv',
          type: 'file',
          size: '820 MB',
        },
      ],
    },
  },
  {
    id: 'root-backup',
    label: 'Staging Reserve (Mock)',
    path: 'vol://staging-b',
    entries: {
      '': [
        {
          name: 'verify-manifest.json',
          path: 'verify-manifest.json',
          type: 'file',
          size: '12.4 KB',
        },
      ],
    },
  },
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

const TOKEN_SWATCHES = [
  { token: '--mr-bg', name: 'Canvas / bg', against: '--mr-text' },
  { token: '--mr-surface', name: 'Surface / panel', against: '--mr-text' },
  { token: '--mr-surface-raised', name: 'Raised surface', against: '--mr-text' },
  { token: '--mr-header-bg', name: 'Header bg', against: '--mr-text' },
  { token: '--mr-sidebar-bg', name: 'Sidebar bg', against: '--mr-text' },
  { token: '--mr-border', name: 'Border hairline', against: null },
  { token: '--mr-border-strong', name: 'Border strong', against: null },
  { token: '--mr-text', name: 'Primary text', against: '--mr-surface' },
  { token: '--mr-text-muted', name: 'Muted text (AA)', against: '--mr-surface' },
  { token: '--mr-accent', name: 'Accent primary', against: '--mr-ink' },
  { token: '--mr-accent-secondary', name: 'Accent cyan', against: '--mr-surface' },
  { token: '--mr-info', name: 'Info', against: '--mr-surface' },
  { token: '--mr-warn', name: 'Warning', against: '--mr-surface' },
  { token: '--mr-error', name: 'Error', against: '--mr-surface' },
  { token: '--mr-success', name: 'Success', against: '--mr-surface' },
  { token: '--mr-focus', name: 'Focus ring', against: '--mr-surface' },
];

const ALLOWED_THEMES = new Set(['dark', 'light', 'system']);
const ALLOWED_DENSITIES = new Set(['standard', 'comfy', 'compact']);
const ALLOWED_HEADERS = new Set(['tall', 'short']);
const ALLOWED_LANGS = new Set(['es', 'en', 'ca']);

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
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state.prefs));
}

const state = {
  prefs: loadPrefs(),
  view: 'home',
  studioOpen: true,
  menuOpen: false,
  mobileMenuOpen: false,
  jobQuery: '',
  jobStatus: 'all',
  storageRootId: null,
  storagePath: '',
  usersPage: 0,
  tvProfile: 'adult',
  tvIndex: 0,
  scrolled: false,
  copiedMsg: '',
  activeUser: null,
  glitchSelected: 'random',
  glitchAuto: true,
};

let headerLogoController = null;
let heroLogoController = null;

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

/* ---------- Contrast Ratio Math ---------- */
function parseHex(color) {
  const hex = color.trim().replace('#', '');
  if (/^[0-9a-f]{3}$/i.test(hex)) {
    return [0, 1, 2].map((i) => parseInt(hex[i] + hex[i], 16));
  }
  if (/^[0-9a-f]{6}$/i.test(hex)) {
    return [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16));
  }
  const m = color.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
  return m ? [Number(m[1]), Number(m[2]), Number(m[3])] : [0, 0, 0];
}

function luminance([r, g, b]) {
  const toLinear = (c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

function contrastRatio(c1, c2) {
  const l1 = luminance(parseHex(c1));
  const l2 = luminance(parseHex(c2));
  const [hi, lo] = l1 > l2 ? [l1, l2] : [l2, l1];
  return (hi + 0.05) / (lo + 0.05);
}

function applyPrefs() {
  const root = document.documentElement;
  root.dataset.theme = state.prefs.theme;
  root.dataset.density = state.prefs.density;
  root.dataset.headerSize = state.prefs.headerSize;
  root.lang = state.prefs.language;

  const workspace = $('workspace');
  workspace.classList.toggle('sidebar-collapsed', state.prefs.sidebarCollapsed);

  const header = $('site-header');
  header.classList.toggle(
    'is-shrunk',
    state.prefs.headerSize === 'tall' && state.prefs.headerScrollShrink && state.scrolled,
  );

  savePrefs();
  updateTelemetry();
}

function updateTelemetry() {
  const styles = getComputedStyle(document.documentElement);
  const scale = styles.getPropertyValue('--density-scale').trim();
  const baseFont = getComputedStyle(document.body).fontSize;
  const headerH = `${Math.round($('site-header').getBoundingClientRect().height)}px`;
  const fieldMin = Math.round(parseFloat(styles.getPropertyValue('--mr-field-min-width')) || 0);
  const ctrlH = Math.round(parseFloat(styles.getPropertyValue('--mr-control-height')) || 0);
  $('studio-telemetry').textContent =
    `scale=${scale} · font=${baseFont} · ctrl=${ctrlH}px · field≥${fieldMin}px · hdr=${headerH}`;
}

function setPref(key, value) {
  state.prefs[key] = value;
  applyPrefs();
  renderAll();
}

function renderStudioBar() {
  const dict = t();
  $('studio-title').textContent = dict.studioTitle;
  $('studio-toggle').textContent = state.studioOpen ? dict.studioHide : dict.studioShow;
  $('studio-toggle').setAttribute('aria-expanded', String(state.studioOpen));
  $('studio-controls').hidden = !state.studioOpen;

  const btn = (key, val, label) =>
    `<button type="button" class="studio-btn" data-pref="${key}" data-val="${val}" aria-pressed="${state.prefs[key] === val}">${label}</button>`;

  const glitchApi = window.MovieRecordLogoGlitch;
  const glitchOptions = glitchApi
    ? [
        `<option value="random" ${state.glitchSelected === 'random' ? 'selected' : ''}>${dict.glitchRandom}</option>`,
        ...glitchApi.EFFECTS.map(
          (fx) =>
            `<option value="${fx.id}" ${state.glitchSelected === fx.id ? 'selected' : ''}>${escapeHtml(fx.label)}</option>`,
        ),
      ].join('')
    : '';

  $('studio-controls').innerHTML = `
    <div class="studio-group"><span class="studio-label">${dict.theme}</span>
      ${btn('theme', 'dark', dict.dark)}
      ${btn('theme', 'light', dict.light)}
      ${btn('theme', 'system', dict.system)}
    </div>
    <div class="studio-group"><span class="studio-label">${dict.scale}</span>
      ${btn('density', 'standard', dict.standard)}
      ${btn('density', 'comfy', dict.comfy)}
      ${btn('density', 'compact', dict.compact)}
    </div>
    <div class="studio-group"><span class="studio-label">${dict.header}</span>
      ${btn('headerSize', 'tall', dict.tall)}
      ${btn('headerSize', 'short', dict.short)}
      <label class="studio-check"><input type="checkbox" id="chk-shrink" ${state.prefs.headerScrollShrink ? 'checked' : ''} /> ${dict.shrink}</label>
    </div>
    <div class="studio-group"><span class="studio-label">${dict.lang}</span>
      ${btn('language', 'es', 'ES')}
      ${btn('language', 'en', 'EN')}
      ${btn('language', 'ca', 'CA')}
    </div>
    ${
      glitchApi
        ? `<div class="studio-group"><span class="studio-label">${dict.glitchFx}</span>
            <select id="studio-glitch-select" class="studio-select" aria-label="${dict.glitchFx}">${glitchOptions}</select>
            <button type="button" class="studio-btn" id="studio-glitch-launch" title="${dict.glitchPlayTitle}" aria-label="${dict.glitchPlayTitle}">▶</button>
            <label class="studio-check"><input type="checkbox" id="chk-glitch-auto" ${state.glitchAuto ? 'checked' : ''} /> ${dict.glitchAuto}</label>
          </div>`
        : ''
    }
    <span class="studio-telemetry" id="studio-telemetry"></span>
  `;

  $('studio-controls')
    .querySelectorAll('[data-pref]')
    .forEach((el) => {
      el.onclick = () => setPref(el.dataset.pref, el.dataset.val);
    });
  $('chk-shrink').onchange = (e) => setPref('headerScrollShrink', e.target.checked);
  const glitchSelect = $('studio-glitch-select');
  const glitchLaunch = $('studio-glitch-launch');
  const glitchAuto = $('chk-glitch-auto');
  if (glitchSelect) {
    glitchSelect.onchange = (e) => {
      state.glitchSelected = e.target.value;
    };
  }
  if (glitchLaunch) {
    glitchLaunch.onclick = () => {
      headerLogoController?.trigger(state.glitchSelected);
    };
  }
  if (glitchAuto) {
    glitchAuto.onchange = (e) => {
      state.glitchAuto = e.target.checked;
      headerLogoController?.setAutoPlay(state.glitchAuto);
    };
  }
  updateTelemetry();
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
  $('avatar-trigger').setAttribute('aria-expanded', String(state.menuOpen));
  $('account-menu').hidden = !state.menuOpen;
  $('account-menu').innerHTML = `
    <button type="button" role="menuitem" id="menu-profile">${ICONS.profile.replace('<svg', '<svg width="15" height="15"')} <span>${dict.profile}</span></button>
    <button type="button" role="menuitem" id="menu-logout">${ICONS.logout.replace('<svg', '<svg width="15" height="15"')} <span>${dict.logout}</span></button>
  `;
  $('menu-profile').onclick = () => navigate('profile');
  $('menu-logout').onclick = () => {
    state.menuOpen = false;
    renderHeaderAndFooter();
  };
  $('footer-copy').innerHTML =
    `© ${dict.yearNote} <strong>MovieRecord</strong> · ${dict.footerStatus}`;
}

function renderSidebar() {
  const dict = t();
  const sidebar = $('sidebar');
  sidebar.classList.toggle('mobile-open', state.mobileMenuOpen);
  $('mobile-menu-btn').setAttribute('aria-expanded', String(state.mobileMenuOpen));

  const groups = [
    {
      title: dict.groupOps,
      items: [
        { id: 'home', label: dict.navHome, icon: 'home' },
        { id: 'jobs', label: dict.navJobs, icon: 'jobs' },
        { id: 'storage', label: dict.navStorage, icon: 'storage' },
      ],
    },
    {
      title: dict.groupAdmin,
      items: [
        { id: 'users', label: dict.navUsers, icon: 'users' },
        { id: 'profile', label: dict.navProfile, icon: 'profile' },
        { id: 'tv', label: dict.navTv, icon: 'tv' },
      ],
    },
    {
      title: dict.groupDesign,
      items: [{ id: 'design-system', label: dict.navDs, icon: 'palette' }],
    },
  ];

  sidebar.innerHTML = `
    <button type="button" class="sidebar-toggle" id="sidebar-collapse-btn" aria-expanded="${!state.prefs.sidebarCollapsed}" title="${state.prefs.sidebarCollapsed ? dict.expand : dict.collapse}">
      <span class="nav-icon">${ICONS.menu}</span>
      <span class="nav-label">${state.prefs.sidebarCollapsed ? dict.expand : dict.collapse}</span>
    </button>
    ${groups
      .map(
        (g) => `
      <details class="nav-group" open>
        <summary>${g.title}</summary>
        <div class="nav-list">
          ${g.items
            .map(
              (item) => `
            <button type="button" class="nav-item ${state.view === item.id ? 'active' : ''}"
              data-nav="${item.id}" title="${state.prefs.sidebarCollapsed ? item.label : ''}"
              ${state.view === item.id ? 'aria-current="page"' : ''}>
              <span class="nav-icon">${ICONS[item.icon]}</span>
              <span class="nav-label">${item.label}</span>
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
  state.mobileMenuOpen = false;
  renderAll();
  $('main-content').focus({ preventScroll: true });
}

function renderBreadcrumbs() {
  const dict = t();
  const labels = {
    home: dict.navHome,
    jobs: dict.navJobs,
    storage: dict.navStorage,
    users: dict.navUsers,
    profile: dict.navProfile,
    tv: dict.navTv,
    'design-system': dict.navDs,
  };
  const parts = [{ label: 'MovieRecord', action: () => navigate('home') }];
  if (state.view === 'home') {
    parts.push({ label: labels.home, current: true });
  } else {
    parts.push({
      label: labels[state.view],
      current: !state.storageRootId || state.view !== 'storage',
    });
    if (state.view === 'storage' && state.storageRootId) {
      const root = storageRoots.find((r) => r.id === state.storageRootId);
      if (root) parts.push({ label: root.label, current: !state.storagePath });
      if (state.storagePath) parts.push({ label: state.storagePath, current: true });
    }
  }
  return `<nav class="breadcrumbs" aria-label="Breadcrumb">
    ${parts
      .map((p, i) =>
        p.current
          ? `<span aria-current="page">${p.label}</span>`
          : `<button type="button" data-bc="${i}">${p.label}</button><span aria-hidden="true">/</span>`,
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
          <h1>${dict.homeTitle}</h1>
          <span class="badge status--accent">● ${dict.demoBadge}</span>
        </div>
        <p>${dict.homeSub}</p>
      </div>
      <div class="actions-row">
        <button type="button" class="btn btn--secondary btn--sm" data-goto="design-system">${dict.navDs}</button>
        <button type="button" class="btn btn--primary btn--sm" data-goto="jobs">${dict.navJobs}</button>
      </div>
    </div>
    <div class="stack">
      <div class="kpi-grid">
        <article class="kpi-card" style="--kpi-color: var(--mr-accent)">
          <span class="kpi-card__label">● ${dict.stRunning}</span>
          <strong class="kpi-card__value">${count('running')}</strong>
          ${sparkline('var(--mr-accent)', 'M0 22L24 19 48 12 72 15 96 7 120 11 150 6')}
        </article>
        <article class="kpi-card" style="--kpi-color: var(--mr-info)">
          <span class="kpi-card__label">◷ ${dict.stQueued}</span>
          <strong class="kpi-card__value">${count('queued')}</strong>
          ${sparkline('var(--mr-info)', 'M0 20H30V13H65V17H105V9H150')}
        </article>
        <article class="kpi-card" style="--kpi-color: var(--mr-warn)">
          <span class="kpi-card__label">▲ ${dict.stReview}</span>
          <strong class="kpi-card__value">${count('review')}</strong>
          ${sparkline('var(--mr-warn)', 'M0 22L45 22 62 9 78 22 120 22 135 14 150 14')}
        </article>
        <article class="kpi-card" style="--kpi-color: var(--mr-error)">
          <span class="kpi-card__label">✕ ${dict.stError}</span>
          <strong class="kpi-card__value">${count('error')}</strong>
          ${sparkline('var(--mr-error)', 'M0 22H85L98 6 112 22H150')}
        </article>
      </div>
      <div class="card-grid">
        ${[
          { view: 'jobs', icon: 'jobs', title: dict.navJobs, desc: dict.jobsSub },
          { view: 'storage', icon: 'storage', title: dict.navStorage, desc: dict.storageSub },
          { view: 'users', icon: 'users', title: dict.navUsers, desc: dict.usersSub },
          { view: 'design-system', icon: 'palette', title: dict.navDs, desc: dict.dsSub },
        ]
          .map(
            (c) => `
          <article class="panel feature-card">
            <div class="feature-card__icon">${ICONS[c.icon]}</div>
            <h2>${c.title}</h2>
            <p class="muted">${c.desc}</p>
            <button type="button" class="btn btn--sm" data-goto="${c.view}">${dict.openSection}</button>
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
        <h1>${dict.jobsTitle}</h1>
        <p>${dict.jobsSub}</p>
      </div>
      <div class="actions-row">
        <button type="button" class="btn btn--primary btn--sm" id="btn-sim-scan">${dict.simulateScan}</button>
      </div>
    </div>
    <section class="panel">
      <div class="toolbar">
        <input type="search" id="job-query" value="${escapeHtml(state.jobQuery)}" placeholder="${escapeHtml(dict.searchPlaceholder)}" aria-label="${escapeHtml(dict.searchPlaceholder)}" />
        <select id="job-status" aria-label="${dict.colStatus}">
          <option value="all" ${state.jobStatus === 'all' ? 'selected' : ''}>${dict.allStates}</option>
          <option value="running" ${state.jobStatus === 'running' ? 'selected' : ''}>${dict.stRunning}</option>
          <option value="queued" ${state.jobStatus === 'queued' ? 'selected' : ''}>${dict.stQueued}</option>
          <option value="review" ${state.jobStatus === 'review' ? 'selected' : ''}>${dict.stReview}</option>
          <option value="error" ${state.jobStatus === 'error' ? 'selected' : ''}>${dict.stError}</option>
          <option value="done" ${state.jobStatus === 'done' ? 'selected' : ''}>${dict.stDone}</option>
        </select>
      </div>
      <div class="grid-card">
        <div class="grid-scroll">
          <table>
            <thead>
              <tr>
                <th>${dict.colId}</th>
                <th>${dict.colJob}</th>
                <th>${dict.colLocation}</th>
                <th>${dict.colStatus}</th>
                <th class="num">${dict.colProgress}</th>
              </tr>
            </thead>
            <tbody>
              ${
                filtered.length
                  ? filtered
                      .map((j) => {
                        const s = statusInfo(j.status);
                        return `<tr>
                          <td class="mr-mono muted">#${escapeHtml(j.id)}</td>
                          <td>${escapeHtml(j.name)}</td>
                          <td class="mr-mono">${escapeHtml(j.loc)}</td>
                          <td><span class="status-pill ${s.cls}">${s.glyph} ${escapeHtml(s.label)}</span></td>
                          <td class="num"><div class="progress"><div class="progress__track"><div class="progress__fill" style="width:${Number(j.pct)}%;--bar-color:${s.bar}"></div></div><span class="mr-mono">${Number(j.pct)}%</span></div></td>
                        </tr>`;
                      })
                      .join('')
                  : `<tr><td colspan="5" class="empty-cell">${dict.noResults}</td></tr>`
              }
            </tbody>
          </table>
        </div>
        <div class="paginator">
          <span>${dict.resultsCount(filtered.length)}</span>
          <span class="mr-mono">${dict.pageOf(1, 1)}</span>
        </div>
      </div>
    </section>
  `;
}

function viewStorage() {
  const dict = t();
  const root = storageRoots.find((r) => r.id === state.storageRootId);
  const entries = root ? root.entries[state.storagePath] || [] : [];
  const parentPath = state.storagePath.includes('/')
    ? state.storagePath.slice(0, state.storagePath.lastIndexOf('/'))
    : '';
  return `
    ${renderBreadcrumbs()}
    <div class="page-heading">
      <div class="page-heading__titles">
        <div class="page-heading__row">
          <h1>${dict.storageTitle}</h1>
          <span class="badge status--warn">▲ ${dict.demoBadge}</span>
        </div>
        <p>${dict.storageSub}</p>
      </div>
      <div class="actions-row">
        <button type="button" class="btn btn--sm" id="btn-copy-link">${ICONS.copy} <span>${state.copiedMsg || dict.copyLink}</span></button>
      </div>
    </div>
    ${
      !root
        ? `<div class="card-grid">
            ${storageRoots
              .map(
                (r) => `
              <button type="button" class="panel feature-card" data-open-root="${r.id}" style="text-align:left;cursor:pointer">
                <div class="feature-card__icon">${ICONS.storage}</div>
                <h2>${r.label}</h2>
                <span class="path-pill mr-mono">${r.path}</span>
              </button>`,
              )
              .join('')}
          </div>`
        : `<section class="stack-sm">
            <div class="toolbar">
              <button type="button" class="btn btn--sm" id="btn-back-roots">← ${dict.roots}</button>
              ${
                state.storagePath
                  ? `<button type="button" class="btn btn--sm" data-open-dir="${parentPath}">↑ ${dict.upDir}</button>`
                  : ''
              }
              <span class="path-pill mr-mono">${root.path}/${state.storagePath}</span>
            </div>
            <div class="grid-card">
              <div class="grid-scroll">
                <table>
                  <thead>
                    <tr>
                      <th>${dict.colName}</th>
                      <th>${dict.colPath}</th>
                      <th>${dict.colType}</th>
                      <th class="num">${dict.colSize}</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${entries
                      .map(
                        (e) => `<tr>
                          <td>${
                            e.type === 'dir'
                              ? `<button type="button" class="entry-link" data-open-dir="${e.path}">${ICONS.folder.replace('<svg', '<svg width="15" height="15"')} <span>${e.name}</span></button>`
                              : `<span class="mr-mono">${ICONS.file.replace('<svg', '<svg width="15" height="15"')} ${e.name}</span>`
                          }</td>
                          <td class="mr-mono muted">${e.path}</td>
                          <td><span class="status-pill">${e.type === 'dir' ? dict.typeDir : dict.typeFile}</span></td>
                          <td class="num mr-mono">${e.size}</td>
                        </tr>`,
                      )
                      .join('')}
                  </tbody>
                </table>
              </div>
            </div>
          </section>`
    }
  `;
}

function viewUsers() {
  const dict = t();
  return `
    ${renderBreadcrumbs()}
    <div class="page-heading">
      <div class="page-heading__titles">
        <h1>${dict.usersTitle}</h1>
        <p>${dict.usersSub}</p>
      </div>
      <div class="actions-row">
        <button type="button" class="btn btn--primary btn--sm" id="btn-add-user">${dict.addUser}</button>
      </div>
    </div>
    <div class="stack">
      <section class="panel stack-sm">
        <h2>${dict.formShowcaseTitle}</h2>
        <p class="muted">${dict.formShowcaseHint}</p>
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
                <th>${dict.colUsername}</th>
                <th>Name</th>
                <th>${dict.colRole}</th>
                <th>${dict.colStatus}</th>
                <th class="num">${dict.colActions}</th>
              </tr>
            </thead>
            <tbody>
              ${usersData
                .map(
                  (u) => `<tr>
                    <td class="mr-mono">${u.username}</td>
                    <td>${u.name}</td>
                    <td class="mr-mono">${u.role}</td>
                    <td><span class="status-pill ${u.active ? 'status--success' : 'status--warn'}">${u.active ? '✓ ' + dict.active : '▲ ' + dict.inactive}</span></td>
                    <td class="num">
                      <button type="button" class="btn btn--ghost btn--sm" data-edit-user="${u.id}">${dict.edit}</button>
                    </td>
                  </tr>`,
                )
                .join('')}
            </tbody>
          </table>
        </div>
        <div class="paginator">
          <span>${dict.totalItems(usersData.length)}</span>
          <div class="actions-row">
            <span>${dict.pageOf(1, 1)}</span>
            <button type="button" class="btn btn--sm" disabled>${dict.prev}</button>
            <button type="button" class="btn btn--sm" disabled>${dict.next}</button>
          </div>
        </div>
      </div>
    </div>
  `;
}

function viewProfile() {
  const dict = t();
  const choice = (key, val, label) =>
    `<button type="button" class="btn btn--sm ${state.prefs[key] === val ? 'btn--active' : ''}" data-pref-p="${key}" data-val="${val}" aria-pressed="${state.prefs[key] === val}">${label}</button>`;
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
        <h1>${dict.profileTitle}</h1>
        <p>${dict.profileSub}</p>
      </div>
    </div>
    <div class="card-grid" style="grid-template-columns: repeat(auto-fit, minmax(min(100%, 310px), 1fr))">
      <section class="panel stack">
        <h2>${dict.appearanceTitle}</h2>
        <div class="field">
          <span class="field-label">${dict.theme}</span>
          <div class="actions-row">
            ${choice('theme', 'dark', dict.dark)}
            ${choice('theme', 'light', dict.light)}
            ${choice('theme', 'system', dict.system)}
          </div>
        </div>
        <div class="field">
          <span class="field-label">${dict.scale}</span>
          <div class="actions-row">
            ${choice('density', 'standard', dict.standard)}
            ${choice('density', 'comfy', dict.comfy)}
            ${choice('density', 'compact', dict.compact)}
          </div>
        </div>
        <div class="field">
          <span class="field-label">${dict.header}</span>
          <div class="actions-row">
            ${choice('headerSize', 'tall', dict.tall)}
            ${choice('headerSize', 'short', dict.short)}
          </div>
          <label class="checkbox-row">
            <input type="checkbox" id="prof-shrink" ${state.prefs.headerScrollShrink ? 'checked' : ''} />
            <span>${dict.shrink}</span>
          </label>
        </div>
        <div class="field">
          <label for="prof-lang">${dict.lang}</label>
          <select id="prof-lang">
            <option value="es" ${state.prefs.language === 'es' ? 'selected' : ''}>Español</option>
            <option value="en" ${state.prefs.language === 'en' ? 'selected' : ''}>English</option>
            <option value="ca" ${state.prefs.language === 'ca' ? 'selected' : ''}>Català</option>
          </select>
        </div>
      </section>
      <section class="panel stack">
        <h2>${dict.avatarTitle}</h2>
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
        <h1>${dict.tvTitle}</h1>
        <p>${dict.tvSub}</p>
      </div>
      <div class="actions-row">
        <select id="tv-profile" aria-label="${dict.tvProfile}">
          <option value="adult" ${state.tvProfile === 'adult' ? 'selected' : ''}>${dict.adult}</option>
          <option value="kids" ${state.tvProfile === 'kids' ? 'selected' : ''}>${dict.kids}</option>
        </select>
        <button type="button" class="btn btn--sm" id="tv-fullscreen">${dict.fullscreen}</button>
      </div>
    </div>
    <div class="tv-screen" id="tv-screen" aria-label="${dict.tvTitle}">
      <div class="tv-hero tv-art" style="--pos:${active.pos}"></div>
      <div class="tv-head">
        <img id="tv-brand-logo" alt="MovieRecord" src="brand/movierecord.svg" />
        <span>${escapeHtml(state.tvProfile === 'kids' ? dict.kids : dict.adult)} · ${visible.length}</span>
      </div>
      <div class="tv-film">
        <b>${active.meta}</b>
        <h2>${active.title}</h2>
        <p>${active.desc}</p>
      </div>
      <div class="tv-strip-label">${dict.tvGuide}</div>
      <div class="tv-strip">
        ${visible
          .map(
            (f, i) =>
              `<button type="button" class="tv-art" style="--pos:${f.pos}" data-tv-idx="${i}" aria-pressed="${i === state.tvIndex}"><span>${f.title}</span></button>`,
          )
          .join('')}
      </div>
    </div>
  `;
}

function viewDesignSystem() {
  const dict = t();
  const styles = getComputedStyle(document.documentElement);
  const swatchHtml = TOKEN_SWATCHES.map((sw) => {
    const val = styles.getPropertyValue(sw.token).trim();
    let badge = '';
    if (sw.against) {
      const other = styles.getPropertyValue(sw.against).trim();
      const ratio = contrastRatio(val, other);
      const grade = ratio >= 7 ? 'AAA' : ratio >= 4.5 ? 'AA' : ratio >= 3 ? 'AA-lg' : 'UI';
      const cls = ratio >= 4.5 ? 'status--success' : ratio >= 3 ? 'status--warn' : 'status--error';
      badge = `<span class="status-pill ${cls}" style="padding:2px 6px">${ratio.toFixed(1)}:1 ${grade}</span>`;
    }
    return `
      <button type="button" class="swatch-btn" data-copy-hex="${val}">
        <span class="swatch-chip" style="background:${val}"></span>
        <span class="swatch-meta"><strong>${sw.name}</strong>${badge}</span>
        <span class="swatch-token">${sw.token}: ${val}</span>
      </button>`;
  }).join('');

  const glitchApi = window.MovieRecordLogoGlitch;
  const glitchPlaygroundHtml = glitchApi
    ? `<section class="panel glitch-playground">
        <div class="stack-sm">
          <h2>${dict.dsGlitchTitle}</h2>
          <p class="muted">${dict.dsGlitchHint}</p>
        </div>
        <div class="glitch-stage">
          <span class="mr-brand-logo mr-brand-logo--hero" id="ds-glitch-hero">
            <img class="mr-brand-logo__fallback" id="ds-glitch-hero-img" src="brand/movierecord.svg" alt="MovieRecord" />
          </span>
          <span class="glitch-stage__status" id="ds-glitch-status" aria-live="polite">${dict.dsGlitchIdle}</span>
        </div>
        <div class="glitch-family-grid">
          ${glitchApi.FAMILIES.map(
            (family) => `
            <div class="glitch-family-card">
              <h3>${escapeHtml(family)}</h3>
              <div class="glitch-chip-list">
                ${glitchApi.EFFECTS.filter((fx) => fx.family === family)
                  .map(
                    (fx) =>
                      `<button type="button" class="glitch-chip" data-glitch-fx="${fx.id}">${escapeHtml(fx.label)}</button>`,
                  )
                  .join('')}
              </div>
            </div>`,
          ).join('')}
        </div>
      </section>`
    : '';

  return `
    ${renderBreadcrumbs()}
    <div class="page-heading">
      <div class="page-heading__titles">
        <h1>${dict.dsTitle}</h1>
        <p>${dict.dsSub}</p>
      </div>
      <div class="actions-row">
        <button type="button" class="btn btn--primary btn--sm" id="btn-open-demo-dialog">${dict.openDialog}</button>
      </div>
    </div>
    <div class="stack">
      ${glitchPlaygroundHtml}
      <section class="panel stack-sm">
        <h2>${dict.dsPalette}</h2>
        <p class="muted" id="swatch-hint" aria-live="polite">${dict.dsPaletteHint}</p>
        <div class="swatch-grid">${swatchHtml}</div>
      </section>
      <section class="panel stack-sm">
        <h2>${dict.dsType}</h2>
        <div class="mr-display" style="font-size:var(--mr-font-h1);color:var(--mr-accent)">ALLERTA STENCIL · COMMAND CENTER</div>
        <div class="mr-mono" style="font-size:var(--mr-font-md)">Cascadia Code · 0123456789 · /storage/Anime/One Piece</div>
        <p>System UI sans-serif keeps long forms, descriptions, and localization strings readable across English, Español, and Català.</p>
        <div class="form-section">
          <h3>${dict.dsLigatures}</h3>
          <div class="form-grid">
            <div class="panel"><span class="muted">Ligatures ON:</span><div class="liga-on">!= === => <= >= -> // /* */</div></div>
            <div class="panel"><span class="muted">Ligatures OFF (required on paths/IDs):</span><div class="liga-off">!= === => <= >= -> // /* */</div></div>
          </div>
        </div>
      </section>
      <section class="panel stack-sm">
        <h2>${dict.dsComponents}</h2>
        <div class="actions-row">
          <button type="button" class="btn btn--primary">Primary</button>
          <button type="button" class="btn btn--secondary">Secondary</button>
          <button type="button" class="btn">Default</button>
          <button type="button" class="btn btn--ghost">Ghost</button>
          <button type="button" class="btn btn--danger">Danger</button>
          <button type="button" class="btn" disabled>Disabled</button>
        </div>
        <div class="actions-row">
          <span class="status-pill status--accent">● ${dict.stRunning}</span>
          <span class="status-pill status--info">◷ ${dict.stQueued}</span>
          <span class="status-pill status--warn">▲ ${dict.stReview}</span>
          <span class="status-pill status--error">✕ ${dict.stError}</span>
          <span class="status-pill status--success">✓ ${dict.stDone}</span>
        </div>
        <div class="form-grid">
          <div class="feedback feedback--info"><span>ℹ</span><span>Informational notice with semantic accent bar.</span></div>
          <div class="feedback feedback--success"><span>✓</span><span>Operation completed and verified.</span></div>
          <div class="feedback feedback--warn"><span>▲</span><span>Manual review required before moving files.</span></div>
          <div class="feedback feedback--error"><span>✕</span><span>Recoverable validation failure. Entered values preserved.</span></div>
        </div>
        <div class="form-grid">
          <div class="field">
            <label for="ds-invalid">Field with error state</label>
            <input id="ds-invalid" value="invalid::path" aria-invalid="true" aria-describedby="ds-invalid-msg" />
            <span class="field-error" id="ds-invalid-msg">✕ Reserved characters are not permitted.</span>
          </div>
          <div class="field">
            <span class="field-label">Loading skeleton</span>
            <div class="skeleton"></div>
            <div class="skeleton" style="width:68%"></div>
          </div>
        </div>
      </section>
    </div>
  `;
}

function bindViewEvents() {
  const main = $('main-content');
  main.querySelectorAll('[data-bc]').forEach((el) => {
    el.onclick = () => {
      const idx = Number(el.dataset.bc);
      if (idx === 0) navigate('home');
      else if (state.view === 'storage') {
        if (idx === 1) {
          state.storageRootId = null;
          state.storagePath = '';
        } else {
          state.storagePath = '';
        }
        renderMain();
      }
    };
  });
  main.querySelectorAll('[data-goto]').forEach((el) => {
    el.onclick = () => navigate(el.dataset.goto);
  });

  if (state.view === 'jobs') {
    $('btn-sim-scan').onclick = () => {
      jobs.unshift({
        id: 249 + jobs.length,
        name: 'Synthetic quick scan',
        loc: 'Películas',
        status: 'queued',
        pct: 0,
      });
      state.jobQuery = '';
      state.jobStatus = 'all';
      renderMain();
      announce(`${t().simulateScan} #${jobs[0].id}`);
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
  }

  if (state.view === 'storage') {
    main.querySelectorAll('[data-open-root]').forEach((el) => {
      el.onclick = () => {
        state.storageRootId = el.dataset.openRoot;
        state.storagePath = '';
        renderMain();
      };
    });
    main.querySelectorAll('[data-open-dir]').forEach((el) => {
      el.onclick = () => {
        state.storagePath = el.dataset.openDir;
        renderMain();
      };
    });
    const back = $('btn-back-roots');
    if (back)
      back.onclick = () => {
        state.storageRootId = null;
        state.storagePath = '';
        renderMain();
      };
    const copy = $('btn-copy-link');
    if (copy) {
      copy.onclick = async () => {
        const url = `${location.origin}${location.pathname}#storage?root=${encodeURIComponent(state.storageRootId || '')}&path=${encodeURIComponent(state.storagePath)}`;
        try {
          await navigator.clipboard.writeText(url);
        } catch {
          // ignore clipboard denial in non-HTTPS contexts
        }
        state.copiedMsg = t().copied;
        announce(t().copied);
        renderMain();
        setTimeout(() => {
          state.copiedMsg = '';
          if (state.view === 'storage') renderMain();
        }, 1600);
      };
    }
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

  if (state.view === 'design-system') {
    $('btn-open-demo-dialog').onclick = () => openDialog(usersData[0]);
    main.querySelectorAll('[data-copy-hex]').forEach((el) => {
      el.onclick = async () => {
        const hex = el.dataset.copyHex;
        try {
          await navigator.clipboard.writeText(hex);
        } catch {
          // ignore
        }
        $('swatch-hint').textContent = `${t().copied}: ${hex}`;
      };
    });
    const heroEl = $('ds-glitch-hero');
    const heroImg = $('ds-glitch-hero-img');
    const heroStatus = $('ds-glitch-status');
    attachImageFallback(heroImg, '../brand/movierecord.svg');
    if (heroEl && window.MovieRecordLogoGlitch) {
      heroLogoController = window.MovieRecordLogoGlitch.mount(heroEl, {
        autoPlay: false,
        onStatusChange: (fx) => {
          if (heroStatus) {
            heroStatus.textContent = fx ? `[ ${fx.label} ] · ${fx.family}` : t().dsGlitchIdle;
          }
          main.querySelectorAll('[data-glitch-fx]').forEach((chip) => {
            chip.classList.toggle('is-active', Boolean(fx && chip.dataset.glitchFx === fx.id));
          });
        },
      });
      main.querySelectorAll('[data-glitch-fx]').forEach((chip) => {
        chip.onclick = () => {
          heroLogoController?.trigger(chip.dataset.glitchFx);
        };
      });
    }
  }
}

function openDialog(user) {
  const dict = t();
  state.activeUser = user;
  const dlg = $('sample-dialog');
  $('dialog-title').textContent = user ? `${dict.edit}: ${user.name}` : dict.addUser;
  $('dialog-username').value = user ? user.username : '';
  $('dialog-name').value = user ? user.name : '';
  $('dialog-role').value = user ? user.role : 'Member';
  $('dialog-active').checked = user ? user.active : true;
  $('dialog-cancel').textContent = dict.cancel;
  $('dialog-save').textContent = dict.save;
  dlg.showModal();
}

function renderMain() {
  if (heroLogoController) {
    heroLogoController.destroy();
    heroLogoController = null;
  }
  const views = {
    home: viewHome,
    jobs: viewJobs,
    storage: viewStorage,
    users: viewUsers,
    profile: viewProfile,
    tv: viewTv,
    'design-system': viewDesignSystem,
  };
  $('main-content').innerHTML = (views[state.view] || viewHome)();
  bindViewEvents();
}

function renderAll() {
  renderStudioBar();
  renderHeaderAndFooter();
  renderSidebar();
  renderMain();
}

function init() {
  $('studio-toggle').onclick = () => {
    state.studioOpen = !state.studioOpen;
    renderStudioBar();
  };
  $('brand-btn').onclick = () => navigate('home');
  attachImageFallback($('brand-logo-img'), '../brand/movierecord.svg');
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
  $('avatar-trigger').onclick = (e) => {
    e.stopPropagation();
    state.menuOpen = !state.menuOpen;
    renderHeaderAndFooter();
    if (state.menuOpen) {
      $('account-menu').querySelector('button')?.focus();
    }
  };
  $('mobile-menu-btn').onclick = () => {
    state.mobileMenuOpen = !state.mobileMenuOpen;
    renderSidebar();
  };
  document.addEventListener('click', (e) => {
    if (state.menuOpen && !e.target.closest('.account')) {
      state.menuOpen = false;
      renderHeaderAndFooter();
    }
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && state.menuOpen) {
      state.menuOpen = false;
      renderHeaderAndFooter();
      $('avatar-trigger').focus();
      return;
    }
    if (
      state.view === 'tv' &&
      !$('sample-dialog').open &&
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
  };

  applyPrefs();
  renderAll();
}

init();
