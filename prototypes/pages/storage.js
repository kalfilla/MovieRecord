/* MovieRecord Prototype Studio V6 — Decoupled Storage Hub + 4-Step Guided Wizard
 * View modes:
 *   - hub (default): open horizontal role="tablist" (zero locks) with 3 tabs:
 *       1. units        — KPI ribbon + Drives/USB/UNC CRUD + Launch wizard CTA
 *       2. explorer     — Explorer strictly from MovieRecordCatalogStore (Table / TreeSize / Baobab)
 *       3. jobs         — Filtered STORAGE_* queue linking to jobs.html?type=storage
 *     Header actions open dedicated modal dialogs:
 *       - Reglas generales (mr.proto.globalRules + stackable mr.proto.ruleChain)
 *       - Detección de duplicados (mr.proto.dupConfig)
 *   - wizard (focused): MovieRecordStepper with 4 steps:
 *       1. scan         — Selection, multi-select FolderTreePicker & CRON scheduler (queues STORAGE_SCAN)
 *       2. rules        — Per-run Inherited / Override rules + stackable mr.proto.ruleChain
 *       3. suggestions  — Server / Untrusted AI suggestions inbox & Duplicates/Collisions
 *       4. plan         — Before -> After reviewable plan & Launch (queues STORAGE_NORMALIZE)
 *
 * Privacy invariant: NEVER read, copy, inline, or log tests/mockdata-filesystem.json from disk.
 * Calls MovieRecordCatalogStore.ensureRuntimeLoaded() at browser runtime and offers a real
 * <button type="button"> local JSON loader calling fileInput.click().
 */
(function () {
  'use strict';

  const UNITS_KEY = 'mr.proto.units';
  const GLOBAL_RULES_KEY = 'mr.proto.globalRules';
  const DUP_CONFIG_KEY = 'mr.proto.dupConfig';
  const RULE_CHAIN_KEY = 'mr.proto.ruleChain';
  const MASTERS_KEY = 'mr.proto.masters';
  const FLOW_KEY = 'mr.proto.storageFlow.v5';
  const HUB_TABS = ['units', 'explorer', 'jobs'];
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

  const TXT = {
    es: {
      crumbHome: 'Inicio',
      crumb: 'Almacenamiento',
      title: 'Almacenamiento y normalización',
      sub: 'Panel abierto de unidades, explorador, reglas generales y duplicados, con asistente guiado independiente de 4 pasos.',
      simBadge: 'SIMULATION · browser-only',
      // Quick actions & hub tabs
      qaAddUnit: '+ Añadir unidad',
      qaGlobalRules: 'Reglas generales',
      qaDupConfig: 'Detección de duplicados',
      qaLaunchWizard: '✨ Lanzar asistente guiado',
      tabUnits: 'Unidades y Resumen',
      tabExplorer: 'Explorador',
      tabGlobalRules: 'Reglas generales',
      tabDupConfig: 'Detección de duplicados',
      tabJobs: 'Trabajos',
      close: 'Cerrar',
      adminOnlyTitle: 'Sección solo para administradores (UI visibility ≠ server authorization)',
      adminOnlyDesc:
        'Tu rol simulado actual no es admin. En producción el servidor exige autorización explícita independientemente de lo visible en pantalla.',
      switchAdminBtn: 'Cambiar rol simulado a admin',
      // KPI ribbon
      kpiUnits: 'Unidades',
      kpiOnlineOffline: 'En línea / Offline',
      kpiCapacity: 'Capacidad total',
      kpiPending: 'Pendiente revisión',
      kpiUnknownHint: (n) => n + ' sin cuota',
      kpiPendingHint: (s, d) => s + ' sugerencias · ' + d + ' duplicados',
      // Post-add banner
      postAddPrompt: (name) => '¿Escanear y organizar "' + name + '" ahora?',
      postAddCta: 'Abrir asistente guiado →',
      dismiss: 'Descartar',
      // Wizard chrome
      wizardBack: '← Volver al panel de almacenamiento',
      wizardUnitsLbl: 'Unidades seleccionadas:',
      wizardNoUnits: 'Ninguna unidad en línea seleccionada',
      demoUnlock: 'Demo: desbloquear pasos',
      prevStep: '← Anterior',
      nextStep: 'Siguiente →',
      stepScan: 'Selección y Escaneo',
      stepRules: 'Reglas de ejecución',
      stepSuggestions: 'Sugerencias y Duplicados',
      stepPlan: 'Plan Before → After',
      // Units
      unitsTitle: 'Unidades, discos y rutas UNC/SMB',
      unitsSub: 'Gestión de discos locales, unidades USB y rutas UNC/SMB.',
      addUnit: '+ Añadir unidad',
      launchWizardShort: 'Lanzar asistente',
      editUnit: 'Editar',
      deleteUnit: 'Eliminar',
      testConn: 'Probar conexión',
      connOk: (ms) => 'Conexión OK (' + ms + ' ms)',
      connFail: 'Error de conexión (offline / timeout)',
      accessRo: 'Solo lectura',
      accessRw: 'Escritura autorizada',
      focusVideo: 'Video',
      focusAudio: 'Audio',
      focusMixed: 'Mixto',
      statusOnline: 'En línea',
      statusOffline: 'Desconectado',
      unknownQuota: 'Cuota desconocida',
      unknownQuotaWarn: 'Advertencia: la cuota total no está informada.',
      typeLocal: 'Local',
      typeUsb: 'USB',
      typeUnc: 'UNC / SMB',
      filesLbl: 'archivos',
      modalAddTitle: 'Registrar unidad',
      modalEditTitle: 'Editar unidad',
      fName: 'Nombre',
      fType: 'Tipo',
      fPath: 'Ruta (Local, USB o UNC/SMB)',
      fAccess: 'Modo de acceso',
      fStatus: 'Estado',
      fTotal: 'Capacidad total (GiB, vacío = desconocida)',
      fUsed: 'Espacio usado (GiB)',
      cancel: 'Cancelar',
      save: 'Guardar',
      unitSaved: 'Unidad guardada: ',
      unitDeleted: 'Unidad eliminada: ',
      unitInvalid: 'Introduce nombre y ruta válidos.',
      confirmDelete: (n) => '¿Eliminar la unidad "' + n + '"?',
      // Scan
      scanTitle: 'Escaneo paralelo y planificador CRON',
      scanSub:
        'Selecciona unidades activas (offline deshabilitadas), alcance, inspección profunda y programación.',
      targetUnits: 'Unidades destino (paralelo)',
      scopeTitle: 'Alcance',
      scopeFull: 'Full (completo)',
      scopePartial: 'Parcial (metadatos cambiados)',
      scopeNew: 'Solo nuevos',
      scopeSubpath: 'Subruta específica',
      subpathPlaceholder: 'Ej: /peliculas/2026',
      deepTitle: 'Inspección profunda',
      ffprobeLbl: 'ffprobe (códecs, streams, duración)',
      mediainfoLbl: 'mediainfo (HDR, bitrates, etiquetas)',
      contentTitle: 'Tipos de contenido',
      ctMovies: 'Películas',
      ctSeries: 'Series',
      ctAnime: 'Anime',
      ctDocs: 'Documentales',
      ctAudio: 'Audio (FLAC / MP3 / M4A)',
      ctGames: 'Juegos (SNES/NES/GBA/N64)',
      folderTreeLbl: 'Árbol de carpetas (multi-selección)',
      folderTreeHint: 'Marca una o varias carpetas en cualquier raíz registrada.',
      folderTreeSelected: (n) =>
        n + (n === 1 ? ' carpeta seleccionada' : ' carpetas seleccionadas'),
      folderTreeUnavailable: 'Selector de árbol no disponible en esta vista.',
      ruleChainTitle: 'Cadena de reglas apilables (mr.proto.ruleChain)',
      ruleChainSub:
        'Se ejecutan en orden de arriba a abajo. La generación de sugerencias es determinista en servidor.',
      ruleChainAdd: '+ Añadir regla',
      ruleChainMoveUp: 'Subir',
      ruleChainMoveDown: 'Bajar',
      ruleChainDelete: 'Eliminar',
      ruleChainEmpty: 'No hay reglas en la cadena.',
      ruleChainDetNote: 'Determinista en servidor (sin borrado automático).',
      ruleChainUntrustedBadge: 'Untrusted AI',
      ruleChainLabelPh: 'Nombre de la regla',
      ruleChainParamsPh: 'Parámetros (opcional)',
      ruleChainTypes: {
        EXCLUSION_SIDECAR: 'Exclusiones y sidecars',
        NAME_STANDARDIZATION: 'Estandarización de nombres',
        FOLDER_LAYOUT: 'Estructura de carpetas',
        DUPLICATE_DETECTION: 'Detección de duplicados',
        METADATA_ENRICHMENT: 'Enriquecimiento metadatos',
      },
      schedTitle: 'Planificador visual CRON',
      freqManual: 'Manual',
      freqDaily: 'Diario',
      freqWeekly: 'Semanal',
      freqMonthly: 'Mensual',
      hourLbl: 'Hora',
      minLbl: 'Minuto',
      domLbl: 'Día del mes',
      cronLbl: 'Expresión CRON:',
      summaryManual: 'Ejecución manual (bajo demanda)',
      summaryDaily: (hh, mm) => 'Todos los días a las ' + hh + ':' + mm,
      summaryWeekly: (days, hh, mm) => 'Cada ' + days + ' a las ' + hh + ':' + mm,
      summaryMonthly: (dom, hh, mm) => 'El día ' + dom + ' de cada mes a las ' + hh + ':' + mm,
      runScan: 'Ejecutar escaneo →',
      selectOneUnit: 'Selecciona al menos una unidad en línea para escanear.',
      scanCreated: 'Escaneo en cola: ',
      jumpToJob: 'Ver trabajo en vivo →',
      // Explorer
      explorerTitle: 'Explorador de catálogo',
      explorerSub: 'Navega carpetas, previsualiza detalles y excluye rutas del inventario.',
      srcLabel: 'Fuente:',
      entriesLbl: 'entradas',
      estimatedNote: ' (~ estimado)',
      loadJson: 'Cargar JSON local',
      retryFetch: 'Reintentar fetch',
      jsonLoaded: 'JSON cargado en memoria: ',
      jsonErr: 'JSON inválido: no se pudo leer el catálogo.',
      viewTable: 'Tabla',
      viewTree: 'Árbol TreeSize',
      viewHeatmap: 'Mapa de calor Baobab',
      allUnits: 'Unidades',
      goUp: '↑ Subir',
      expandAll: 'Expandir todo',
      collapseAll: 'Contraer todo',
      searchPlaceholder: 'Filtrar archivos o carpetas…',
      colName: 'Nombre',
      colType: 'Tipo',
      colSize: 'Tamaño',
      colFiles: 'Archivos',
      colCodec: 'Códec / Info',
      colActions: 'Acciones',
      dir: 'Carpeta',
      file: 'Archivo',
      openDir: 'Entrar',
      viewInViewer: 'Ver en visor',
      previewItem: 'Vista rápida',
      excludeItem: 'Excluir ruta',
      excludedToast: 'Ruta añadida a exclusiones: ',
      jumpToFolder: 'Árbol de carpetas de la unidad',
      emptyFolder: 'Sin elementos en esta carpeta.',
      // Drawer
      drPath: 'Ruta',
      drType: 'Tipo',
      drSize: 'Tamaño',
      drFiles: 'Archivos',
      drCodec: 'Vídeo / Audio',
      drRes: 'Resolución',
      drDuration: 'Duración',
      drSubs: 'Subtítulos',
      drEst: 'Estimado',
      yes: 'Sí',
      no: 'No',
      // Global Rules tab & Wizard Rules step
      globalRulesTitle: 'Reglas generales por defecto',
      globalRulesSub:
        'Las ejecuciones del asistente heredan estos valores salvo override explícito.',
      overridesActiveBadge: (n) => n + (n === 1 ? ' override activo' : ' overrides activos'),
      noOverridesBadge: '0 overrides activos',
      resetAllOverrides: 'Restablecer overrides de ejecución',
      resetDefaults: 'Restaurar predeterminados',
      savedNotice: 'Preferencias guardadas.',
      rulesTitle: 'Reglas de ejecución (Heredada / Override)',
      rulesSub:
        'Heredan de mr.proto.globalRules. Cualquier cambio aquí crea un override exclusivo para esta ejecución.',
      editGlobalLink: 'Editar reglas generales →',
      inheritedBadge: 'Heredada',
      overrideBadge: 'Override',
      resetToGlobal: 'Restablecer a global',
      layoutLbl: 'Estructura de salida',
      layoutWork: 'Por obra (recomendado)',
      layoutFlat: 'Plano (un nivel)',
      esTitlesLbl: 'Usar títulos de estreno en español cuando existan',
      keepTechLbl: 'Conservar etiquetas técnicas ([2160p], [HEVC], [HDR10])',
      audioTplLbl: 'Plantilla de carpeta para audio',
      sidecarLbl: 'Gestión de sidecars (.srt, .nfo, .ass)',
      sidecarMove: 'Mover junto al vídeo principal',
      sidecarReview: 'Enviar huérfanos a revisión',
      sidecarLeave: 'Dejar en origen (solo lectura)',
      pinnedTitle: 'Alias fijados (protegidos)',
      exclTitle: 'Exclusiones',
      add: 'Añadir',
      aliasPh: 'Ej: Attack on Titan',
      exclPh: 'Ej: /extras, *.part',
      // Duplicate Detection config tab
      dupCfgTitle: 'Configuración de detección de duplicados',
      dupCfgSub:
        'Persistida en mr.proto.dupConfig. Define cómo el escáner agrupa copias exactas, probables y variantes.',
      dupLockedTitle: 'Regla de seguridad bloqueada: nunca borrar automáticamente',
      dupLockedDesc:
        'MovieRecord jamás elimina archivos sin revisión humana explícita. Solo conserva ambos o envía a cuarentena.',
      dupLockedCheck: 'Never auto-delete (obligatorio)',
      dupHashingTitle: 'Huellas y comparación',
      dupExactLbl: 'Hash exacto (SHA-256)',
      dupExactDesc: 'Comparación byte a byte del payload completo.',
      dupPartialLbl: 'Hash parcial (huella cabecera/cola)',
      dupPartialDesc: 'Pre-filtro rápido leyendo bloques inicial y final.',
      dupMatchingTitle: 'Coincidencia difusa y variantes',
      dupFuzzyLbl: 'Similitud difusa de título (50–100%)',
      dupDurationLbl: 'Tolerancia de duración (± segundos)',
      dupKeepVariantsLbl: 'Preservar variantes (4K + 1080p / HDR + SDR)',
      dupIgnoreSidecarsLbl: 'Ignorar sidecars (.srt, .nfo, .ass) al agrupar',
      dupQuarantineTitle: 'Cuarentena',
      dupQuarantineLbl: 'Ruta de cuarentena',
      // Suggestions & Duplicates step
      sugDupTitle: 'Sugerencias (Servidor / Untrusted AI) y Duplicados',
      sugDupSub:
        'Revisa propuestas automáticas y resuelve duplicados o colisiones antes de generar el plan final.',
      inboxTitle: 'Bandeja de sugerencias (Servidor vs Untrusted AI)',
      dupsSectionTitle: 'Duplicados y colisiones detectados',
      serverBadge: 'Regla del servidor',
      aiBadge: 'Untrusted AI',
      bulkApproveDet: 'Aprobar deterministas',
      bulkDeferAi: 'Posponer IA',
      approve: 'Aprobar',
      reject: 'Rechazar',
      edit: 'Editar',
      defer: 'Posponer',
      saveEdit: 'Guardar destino',
      stPending: 'Pendiente',
      stApproved: 'Aprobada',
      stRejected: 'Rechazada',
      stDeferred: 'Pospuesta',
      bulkDone: 'Acción masiva aplicada.',
      // Plan
      planTitle: 'Plan Before → After y lanzamiento',
      planSub:
        'MovieRecord NUNCA borra archivos automáticamente. Verifica cada operación antes de crear el trabajo.',
      safetyBanner:
        'Seguridad: sin borrado automático. Las resoluciones conservan ambos archivos o mueven a cuarentena.',
      exactBadge: 'Exacto (SHA-256)',
      probableBadge: 'Probable',
      collisionBadge: 'Colisión',
      keepBoth: 'Conservar ambos',
      quarantine: 'Cuarentena',
      resolve: 'Resolver',
      reset: 'Restablecer',
      diffTitle: 'Plan Before → After',
      colBefore: 'Antes (Origen)',
      colAfter: 'Después (Destino propuesto)',
      colOrigin: 'Origen de regla',
      colSafety: 'Seguridad',
      safeReady: 'Listo',
      safeBlocked: 'Bloqueado (revisión)',
      safeExcluded: 'Excluido',
      safeQuarantine: 'Cuarentena',
      originGlobal: 'Global',
      originRun: 'Run',
      originAi: 'AI-approved',
      originServer: 'Servidor',
      opsLbl: 'Operaciones:',
      readyLbl: 'Listas:',
      blockedLbl: 'Bloqueadas:',
      excludedLbl: 'Excluidas:',
      quarLbl: 'Cuarentena:',
      launchNormalize: 'Aprobar y lanzar normalización →',
      normCreated: 'Normalización en cola: ',
      // Jobs tab
      jobsStepTitle: 'Trabajos de almacenamiento',
      jobsStepSub:
        'Cola filtrada STORAGE_*. Consulta leases, progreso por unidad y consola de logs en la vista completa.',
      openJobsConsole: 'Abrir cola completa de Trabajos →',
      noStorageJobs: 'No hay trabajos de almacenamiento todavía.',
    },
    en: {
      crumbHome: 'Dashboard',
      crumb: 'Storage',
      title: 'Storage & normalization',
      sub: 'Open hub for units, explorer, global rules, and duplicate config, with a decoupled 4-step guided wizard.',
      simBadge: 'SIMULATION · browser-only',
      qaAddUnit: '+ Add unit',
      qaGlobalRules: 'Global rules',
      qaDupConfig: 'Duplicate detection',
      qaLaunchWizard: '✨ Launch guided wizard',
      tabUnits: 'Units & Summary',
      tabExplorer: 'Explorer',
      tabGlobalRules: 'Global rules',
      tabDupConfig: 'Duplicate detection',
      tabJobs: 'Jobs',
      close: 'Close',
      adminOnlyTitle: 'Admin-only section (UI visibility ≠ server authorization)',
      adminOnlyDesc:
        'Your current simulated role is not admin. In production, the server enforces authorization regardless of UI visibility.',
      switchAdminBtn: 'Switch simulated role to admin',
      kpiUnits: 'Units',
      kpiOnlineOffline: 'Online / Offline',
      kpiCapacity: 'Total capacity',
      kpiPending: 'Pending review',
      kpiUnknownHint: (n) => n + ' unknown quota',
      kpiPendingHint: (s, d) => s + ' suggestions · ' + d + ' duplicates',
      postAddPrompt: (name) => 'Scan and organize "' + name + '" now?',
      postAddCta: 'Open guided wizard →',
      dismiss: 'Dismiss',
      wizardBack: '← Back to storage hub',
      wizardUnitsLbl: 'Selected units:',
      wizardNoUnits: 'No online units selected',
      demoUnlock: 'Demo: unlock steps',
      prevStep: '← Previous',
      nextStep: 'Next →',
      stepScan: 'Selection & Scan',
      stepRules: 'Run Rules',
      stepSuggestions: 'Suggestions & Duplicates',
      stepPlan: 'Before → After Plan',
      unitsTitle: 'Units, drives & UNC/SMB paths',
      unitsSub: 'Manage local drives, USB volumes, and UNC/SMB shares.',
      addUnit: '+ Add unit',
      launchWizardShort: 'Launch wizard',
      editUnit: 'Edit',
      deleteUnit: 'Delete',
      testConn: 'Test connection',
      connOk: (ms) => 'Connection OK (' + ms + ' ms)',
      connFail: 'Connection failed (offline / timeout)',
      accessRo: 'Read-only',
      accessRw: 'Write authorized',
      focusVideo: 'Video',
      focusAudio: 'Audio',
      focusMixed: 'Mixed',
      statusOnline: 'Online',
      statusOffline: 'Offline',
      unknownQuota: 'Unknown quota',
      unknownQuotaWarn: 'Warning: total quota is not reported.',
      typeLocal: 'Local',
      typeUsb: 'USB',
      typeUnc: 'UNC / SMB',
      filesLbl: 'files',
      modalAddTitle: 'Register unit',
      modalEditTitle: 'Edit unit',
      fName: 'Name',
      fType: 'Type',
      fPath: 'Path (Local, USB or UNC/SMB)',
      fAccess: 'Access mode',
      fFocus: 'Media focus',
      fStatus: 'Status',
      fTotal: 'Total capacity (GiB, blank = unknown)',
      fUsed: 'Used space (GiB)',
      cancel: 'Cancel',
      save: 'Save',
      unitSaved: 'Unit saved: ',
      unitDeleted: 'Unit deleted: ',
      unitInvalid: 'Enter a valid name and path.',
      confirmDelete: (n) => 'Delete unit "' + n + '"?',
      scanTitle: 'Parallel scan & CRON scheduler',
      scanSub: 'Pick active units (offline disabled), scope, deep inspection, and schedule.',
      targetUnits: 'Target units (parallel)',
      scopeTitle: 'Scope',
      scopeFull: 'Full',
      scopePartial: 'Partial (changed metadata)',
      scopeNew: 'New files only',
      scopeSubpath: 'Specific subpath',
      subpathPlaceholder: 'e.g. /movies/2026',
      deepTitle: 'Deep inspection',
      ffprobeLbl: 'ffprobe (codecs, streams, duration)',
      mediainfoLbl: 'mediainfo (HDR, bitrates, container tags)',
      contentTitle: 'Content types',
      ctMovies: 'Movies',
      ctSeries: 'Series',
      ctAnime: 'Anime',
      ctDocs: 'Documentaries',
      ctAudio: 'Audio (FLAC / MP3 / M4A)',
      ctGames: 'Games (SNES/NES/GBA/N64)',
      folderTreeLbl: 'Folder tree (multi-select)',
      folderTreeHint: 'Check one or more folders across any registered root.',
      folderTreeSelected: (n) => n + (n === 1 ? ' folder selected' : ' folders selected'),
      folderTreeUnavailable: 'Folder tree picker is unavailable in this view.',
      ruleChainTitle: 'Stackable rules chain (mr.proto.ruleChain)',
      ruleChainSub:
        'Executed in order from top to bottom. Suggestion generation is deterministic server-side.',
      ruleChainAdd: '+ Add rule',
      ruleChainMoveUp: 'Move up',
      ruleChainMoveDown: 'Move down',
      ruleChainDelete: 'Delete',
      ruleChainEmpty: 'No rules in the chain.',
      ruleChainDetNote: 'Deterministic server-side (never auto-deletes).',
      ruleChainUntrustedBadge: 'Untrusted AI',
      ruleChainLabelPh: 'Rule label',
      ruleChainParamsPh: 'Parameters (optional)',
      ruleChainTypes: {
        EXCLUSION_SIDECAR: 'Exclusions & sidecars',
        NAME_STANDARDIZATION: 'Name standardization',
        FOLDER_LAYOUT: 'Folder layout',
        DUPLICATE_DETECTION: 'Duplicate detection',
        METADATA_ENRICHMENT: 'Metadata enrichment',
      },
      schedTitle: 'Visual CRON scheduler',
      freqManual: 'Manual',
      freqDaily: 'Daily',
      freqWeekly: 'Weekly',
      freqMonthly: 'Monthly',
      hourLbl: 'Hour',
      minLbl: 'Minute',
      domLbl: 'Day of month',
      cronLbl: 'CRON expression:',
      summaryManual: 'Manual run (on demand)',
      summaryDaily: (hh, mm) => 'Every day at ' + hh + ':' + mm,
      summaryWeekly: (days, hh, mm) => 'Every ' + days + ' at ' + hh + ':' + mm,
      summaryMonthly: (dom, hh, mm) => 'Day ' + dom + ' of each month at ' + hh + ':' + mm,
      runScan: 'Run scan →',
      selectOneUnit: 'Select at least one online unit to scan.',
      scanCreated: 'Scan queued: ',
      jumpToJob: 'View live job →',
      explorerTitle: 'Catalog explorer',
      explorerSub: 'Browse folders, preview media details, and exclude paths from indexing.',
      srcLabel: 'Source:',
      entriesLbl: 'entries',
      estimatedNote: ' (~ estimated)',
      loadJson: 'Load local JSON',
      retryFetch: 'Retry fetch',
      jsonLoaded: 'JSON loaded in memory: ',
      jsonErr: 'Invalid JSON: could not parse catalog.',
      viewTable: 'Table',
      viewTree: 'TreeSize Tree',
      viewHeatmap: 'Baobab Heatmap',
      allUnits: 'Units',
      goUp: '↑ Up',
      expandAll: 'Expand all',
      collapseAll: 'Collapse all',
      searchPlaceholder: 'Filter files or folders…',
      colName: 'Name',
      colType: 'Type',
      colSize: 'Size',
      colFiles: 'Files',
      colCodec: 'Codec / Info',
      colActions: 'Actions',
      dir: 'Folder',
      file: 'File',
      openDir: 'Open',
      viewInViewer: 'View in viewer',
      previewItem: 'Quick preview',
      excludeItem: 'Exclude path',
      excludedToast: 'Path added to exclusions: ',
      jumpToFolder: 'Unit folder tree',
      emptyFolder: 'No items in this folder.',
      drPath: 'Path',
      drType: 'Type',
      drSize: 'Size',
      drFiles: 'Files',
      drCodec: 'Video / Audio',
      drRes: 'Resolution',
      drDuration: 'Duration',
      drSubs: 'Subtitles',
      drEst: 'Estimated',
      yes: 'Yes',
      no: 'No',
      globalRulesTitle: 'Global default rules',
      globalRulesSub: 'Wizard runs inherit these defaults unless explicitly overridden.',
      overridesActiveBadge: (n) => n + (n === 1 ? ' active override' : ' active overrides'),
      noOverridesBadge: '0 active overrides',
      resetAllOverrides: 'Reset run overrides',
      resetDefaults: 'Restore defaults',
      savedNotice: 'Preferences saved.',
      rulesTitle: 'Run rules (Inherited / Override)',
      rulesSub:
        'Inherited from mr.proto.globalRules. Changes here create an override scoped to this wizard run.',
      editGlobalLink: 'Edit global rules →',
      inheritedBadge: 'Inherited',
      overrideBadge: 'Override',
      resetToGlobal: 'Reset to global',
      layoutLbl: 'Output layout',
      layoutWork: 'By work (recommended)',
      layoutFlat: 'Flat (single level)',
      esTitlesLbl: 'Use Spanish release titles when available',
      keepTechLbl: 'Keep technical tags ([2160p], [HEVC], [HDR10])',
      audioTplLbl: 'Audio folder template',
      sidecarLbl: 'Sidecar handling (.srt, .nfo, .ass)',
      sidecarMove: 'Move alongside main video',
      sidecarReview: 'Send orphans to review',
      sidecarLeave: 'Leave in source (read-only)',
      pinnedTitle: 'Pinned aliases (protected)',
      exclTitle: 'Exclusions',
      add: 'Add',
      aliasPh: 'e.g. Attack on Titan',
      exclPh: 'e.g. /extras, *.part',
      dupCfgTitle: 'Duplicate detection configuration',
      dupCfgSub:
        'Persisted in mr.proto.dupConfig. Controls how the scanner groups exact, probable, and variant matches.',
      dupLockedTitle: 'Locked safety rule: never auto-delete',
      dupLockedDesc:
        'MovieRecord never deletes files without explicit human review. Conflicts either keep both or move to quarantine.',
      dupLockedCheck: 'Never auto-delete (enforced)',
      dupHashingTitle: 'Hashing & fingerprints',
      dupExactLbl: 'Exact hash (SHA-256)',
      dupExactDesc: 'Byte-for-byte full payload comparison.',
      dupPartialLbl: 'Partial hash (head/tail fingerprint)',
      dupPartialDesc: 'Fast pre-filter reading start and end chunks.',
      dupMatchingTitle: 'Fuzzy matching & variants',
      dupFuzzyLbl: 'Fuzzy title similarity (50–100%)',
      dupDurationLbl: 'Duration tolerance (± seconds)',
      dupKeepVariantsLbl: 'Preserve variants (4K + 1080p / HDR + SDR)',
      dupIgnoreSidecarsLbl: 'Ignore sidecars (.srt, .nfo, .ass) when grouping',
      dupQuarantineTitle: 'Quarantine',
      dupQuarantineLbl: 'Quarantine path',
      sugDupTitle: 'Suggestions (Server / Untrusted AI) & Duplicates',
      sugDupSub:
        'Review automated proposals and resolve duplicates or collisions before building the final plan.',
      inboxTitle: 'Suggestions inbox (Server vs Untrusted AI)',
      dupsSectionTitle: 'Detected duplicates & collisions',
      serverBadge: 'Server rule',
      aiBadge: 'Untrusted AI',
      bulkApproveDet: 'Approve deterministic',
      bulkDeferAi: 'Defer AI',
      approve: 'Approve',
      reject: 'Reject',
      edit: 'Edit',
      defer: 'Defer',
      saveEdit: 'Save target',
      stPending: 'Pending',
      stApproved: 'Approved',
      stRejected: 'Rejected',
      stDeferred: 'Deferred',
      bulkDone: 'Bulk action applied.',
      planTitle: 'Before → After plan & launch',
      planSub:
        'MovieRecord NEVER auto-deletes files. Review each operation before creating the job.',
      safetyBanner:
        'Safety: zero auto-delete. Resolutions keep both files or move items to quarantine.',
      exactBadge: 'Exact (SHA-256)',
      probableBadge: 'Probable',
      collisionBadge: 'Collision',
      keepBoth: 'Keep both',
      quarantine: 'Quarantine',
      resolve: 'Resolve',
      reset: 'Reset',
      diffTitle: 'Before → After plan',
      colBefore: 'Before (Source)',
      colAfter: 'After (Proposed target)',
      colOrigin: 'Rule origin',
      colSafety: 'Safety',
      safeReady: 'Ready',
      safeBlocked: 'Blocked (review)',
      safeExcluded: 'Excluded',
      safeQuarantine: 'Quarantine',
      originGlobal: 'Global',
      originRun: 'Run',
      originAi: 'AI-approved',
      originServer: 'Server',
      opsLbl: 'Operations:',
      readyLbl: 'Ready:',
      blockedLbl: 'Blocked:',
      excludedLbl: 'Excluded:',
      quarLbl: 'Quarantine:',
      launchNormalize: 'Approve & launch normalization →',
      normCreated: 'Normalization queued: ',
      jobsStepTitle: 'Storage jobs',
      jobsStepSub:
        'Filtered STORAGE_* queue. Inspect detailed leases, per-unit progress, and logs in the full Jobs view.',
      openJobsConsole: 'Open full Jobs queue →',
      noStorageJobs: 'No storage jobs yet.',
    },
    ca: {
      crumbHome: 'Inici',
      crumb: 'Emmagatzematge',
      title: 'Emmagatzematge i normalització',
      sub: 'Panell obert d’unitats, explorador, regles generals i duplicats, amb assistent guiat independent de 4 passos.',
      simBadge: 'SIMULATION · browser-only',
      qaAddUnit: '+ Afegeix unitat',
      qaGlobalRules: 'Regles generals',
      qaDupConfig: 'Detecció de duplicats',
      qaLaunchWizard: '✨ Llança assistent guiat',
      tabUnits: 'Unitats i Resum',
      tabExplorer: 'Explorador',
      tabGlobalRules: 'Regles generals',
      tabDupConfig: 'Detecció de duplicats',
      tabJobs: 'Treballs',
      close: 'Tanca',
      adminOnlyTitle: 'Secció només per a administradors (UI visibility ≠ server authorization)',
      adminOnlyDesc:
        'El rol simulat actual no és admin. A producció el servidor exigeix autorització explícita independentment de la UI.',
      switchAdminBtn: 'Canvia rol simulat a admin',
      kpiUnits: 'Unitats',
      kpiOnlineOffline: 'En línia / Offline',
      kpiCapacity: 'Capacitat total',
      kpiPending: 'Pendent revisió',
      kpiUnknownHint: (n) => n + ' sense quota',
      kpiPendingHint: (s, d) => s + ' suggeriments · ' + d + ' duplicats',
      postAddPrompt: (name) => 'Escanejar i organitzar "' + name + '" ara?',
      postAddCta: 'Obre assistent guiat →',
      dismiss: 'Descarta',
      wizardBack: '← Torna al panell d’emmagatzematge',
      wizardUnitsLbl: 'Unitats seleccionades:',
      wizardNoUnits: 'Cap unitat en línia seleccionada',
      demoUnlock: 'Demo: desbloqueja passos',
      prevStep: '← Anterior',
      nextStep: 'Següent →',
      stepScan: 'Selecció i Escaneig',
      stepRules: 'Regles d’execució',
      stepSuggestions: 'Suggeriments i Duplicats',
      stepPlan: 'Pla Before → After',
      unitsTitle: 'Unitats, discs i rutes UNC/SMB',
      unitsSub: 'Gestió de discs locals, unitats USB i rutes UNC/SMB.',
      addUnit: '+ Afegeix unitat',
      launchWizardShort: 'Llança assistent',
      editUnit: 'Edita',
      deleteUnit: 'Elimina',
      testConn: 'Prova connexió',
      connOk: (ms) => 'Connexió OK (' + ms + ' ms)',
      connFail: 'Error de connexió (offline / timeout)',
      accessRo: 'Només lectura',
      accessRw: 'Escriptura autoritzada',
      focusVideo: 'Vídeo',
      focusAudio: 'Àudio',
      focusMixed: 'Mixt',
      statusOnline: 'En línia',
      statusOffline: 'Desconnectat',
      unknownQuota: 'Quota desconeguda',
      unknownQuotaWarn: 'Avís: la quota total no està informada.',
      typeLocal: 'Local',
      typeUsb: 'USB',
      typeUnc: 'UNC / SMB',
      filesLbl: 'fitxers',
      modalAddTitle: 'Registra unitat',
      modalEditTitle: 'Edita unitat',
      fName: 'Nom',
      fType: 'Tipus',
      fPath: 'Ruta (Local, USB o UNC/SMB)',
      fAccess: 'Mode d’accés',
      fFocus: 'Enfocament multimèdia',
      fStatus: 'Estat',
      fTotal: 'Capacitat total (GiB, buit = desconeguda)',
      fUsed: 'Espai usat (GiB)',
      cancel: 'Cancel·la',
      save: 'Desa',
      unitSaved: 'Unitat desada: ',
      unitDeleted: 'Unitat eliminada: ',
      unitInvalid: 'Introdueix nom i ruta vàlids.',
      confirmDelete: (n) => 'Eliminar la unitat "' + n + '"?',
      scanTitle: 'Escaneig paral·lel i planificador CRON',
      scanSub: 'Tria unitats actives (offline deshabilitades), abast, inspecció i programació.',
      targetUnits: 'Unitats destí (paral·lel)',
      scopeTitle: 'Abast',
      scopeFull: 'Full (complet)',
      scopePartial: 'Parcial (metadades canviades)',
      scopeNew: 'Només nous',
      scopeSubpath: 'Subruta específica',
      subpathPlaceholder: 'Ex: /pelicules/2026',
      deepTitle: 'Inspecció profunda',
      ffprobeLbl: 'ffprobe (còdecs, streams, durada)',
      mediainfoLbl: 'mediainfo (HDR, bitrates, etiquetes)',
      contentTitle: 'Tipus de contingut',
      ctMovies: 'Pel·lícules',
      ctSeries: 'Sèries',
      ctAnime: 'Anime',
      ctDocs: 'Documentals',
      ctAudio: 'Àudio (FLAC / MP3 / M4A)',
      ctGames: 'Jocs (SNES/NES/GBA/N64)',
      folderTreeLbl: 'Arbre de carpetes (multi-selecció)',
      folderTreeHint: 'Marca una o més carpetes a qualsevol arrel registrada.',
      folderTreeSelected: (n) =>
        n + (n === 1 ? ' carpeta seleccionada' : ' carpetes seleccionades'),
      folderTreeUnavailable: 'Selector d’arbre no disponible en aquesta vista.',
      ruleChainTitle: 'Cadena de regles apilables (mr.proto.ruleChain)',
      ruleChainSub:
        'S’executen en ordre de dalt a baix. La generació de suggeriments és determinista al servidor.',
      ruleChainAdd: '+ Afegeix regla',
      ruleChainMoveUp: 'Puja',
      ruleChainMoveDown: 'Baixa',
      ruleChainDelete: 'Elimina',
      ruleChainEmpty: 'No hi ha regles a la cadena.',
      ruleChainDetNote: 'Determinista al servidor (sense esborrat automàtic).',
      ruleChainUntrustedBadge: 'Untrusted AI',
      ruleChainLabelPh: 'Nom de la regla',
      ruleChainParamsPh: 'Paràmetres (opcional)',
      ruleChainTypes: {
        EXCLUSION_SIDECAR: 'Exclusions i sidecars',
        NAME_STANDARDIZATION: 'Estandarització de noms',
        FOLDER_LAYOUT: 'Estructura de carpetes',
        DUPLICATE_DETECTION: 'Detecció de duplicats',
        METADATA_ENRICHMENT: 'Enriquiment metadades',
      },
      schedTitle: 'Planificador visual CRON',
      freqManual: 'Manual',
      freqDaily: 'Diari',
      freqWeekly: 'Setmanal',
      freqMonthly: 'Mensual',
      hourLbl: 'Hora',
      minLbl: 'Minut',
      domLbl: 'Dia del mes',
      cronLbl: 'Expressió CRON:',
      summaryManual: 'Execució manual (sota demanda)',
      summaryDaily: (hh, mm) => 'Cada dia a les ' + hh + ':' + mm,
      summaryWeekly: (days, hh, mm) => 'Cada ' + days + ' a les ' + hh + ':' + mm,
      summaryMonthly: (dom, hh, mm) => 'El dia ' + dom + ' de cada mes a les ' + hh + ':' + mm,
      runScan: 'Executa escaneig →',
      selectOneUnit: 'Selecciona almenys una unitat en línia per escanejar.',
      scanCreated: 'Escaneig en cua: ',
      jumpToJob: 'Veure treball en viu →',
      explorerTitle: 'Explorador de catàleg',
      explorerSub: 'Navega carpetes, previsualitza detalls i exclou rutes de l’inventari.',
      srcLabel: 'Font:',
      entriesLbl: 'entrades',
      estimatedNote: ' (~ estimat)',
      loadJson: 'Carrega JSON local',
      retryFetch: 'Reintenta fetch',
      jsonLoaded: 'JSON carregat en memòria: ',
      jsonErr: 'JSON invàlid: no s’ha pogut llegir el catàleg.',
      viewTable: 'Taula',
      viewTree: 'Arbre TreeSize',
      viewHeatmap: 'Mapa de calor Baobab',
      allUnits: 'Unitats',
      goUp: '↑ Puja',
      expandAll: 'Expandeix tot',
      collapseAll: 'Replega tot',
      searchPlaceholder: 'Filtra fitxers o carpetes…',
      colName: 'Nom',
      colType: 'Tipus',
      colSize: 'Mida',
      colFiles: 'Fitxers',
      colCodec: 'Còdec / Info',
      colActions: 'Accions',
      dir: 'Carpeta',
      file: 'Fitxer',
      openDir: 'Obre',
      viewInViewer: 'Veure al visor',
      previewItem: 'Vista ràpida',
      excludeItem: 'Exclou ruta',
      excludedToast: 'Ruta afegida a exclusions: ',
      jumpToFolder: 'Arbre de carpetes de la unitat',
      emptyFolder: 'Sense elements en aquesta carpeta.',
      drPath: 'Ruta',
      drType: 'Tipus',
      drSize: 'Mida',
      drFiles: 'Fitxers',
      drCodec: 'Vídeo / Àudio',
      drRes: 'Resolució',
      drDuration: 'Durada',
      drSubs: 'Subtítols',
      drEst: 'Estimat',
      yes: 'Sí',
      no: 'No',
      globalRulesTitle: 'Regles generals per defecte',
      globalRulesSub:
        'Les execucions de l’assistent hereten aquests valors tret d’override explícit.',
      overridesActiveBadge: (n) => n + (n === 1 ? ' override actiu' : ' overrides actius'),
      noOverridesBadge: '0 overrides actius',
      resetAllOverrides: 'Restableix overrides d’execució',
      resetDefaults: 'Restaura valors per defecte',
      savedNotice: 'Preferències desades.',
      rulesTitle: 'Regles d’execució (Heretada / Override)',
      rulesSub:
        'Hereten de mr.proto.globalRules. Qualsevol canvi aquí crea un override exclusiu per a aquesta execució.',
      editGlobalLink: 'Edita regles generals →',
      inheritedBadge: 'Heretada',
      overrideBadge: 'Override',
      resetToGlobal: 'Restableix a global',
      layoutLbl: 'Estructura de sortida',
      layoutWork: 'Per obra (recomanat)',
      layoutFlat: 'Pla (un nivell)',
      esTitlesLbl: 'Fes servir títols d’estrena en espanyol quan existeixin',
      keepTechLbl: 'Conserva etiquetes tècniques ([2160p], [HEVC], [HDR10])',
      audioTplLbl: 'Plantilla de carpeta per a àudio',
      sidecarLbl: 'Gestió de sidecars (.srt, .nfo, .ass)',
      sidecarMove: 'Mou junt amb el vídeo principal',
      sidecarReview: 'Envia orfes a revisió',
      sidecarLeave: 'Deixa a l’origen (només lectura)',
      pinnedTitle: 'Àlies fixats (protegits)',
      exclTitle: 'Exclusions',
      add: 'Afegeix',
      aliasPh: 'Ex: Attack on Titan',
      exclPh: 'Ex: /extras, *.part',
      dupCfgTitle: 'Configuració de detecció de duplicats',
      dupCfgSub:
        'Desada a mr.proto.dupConfig. Defineix com l’escàner agrupa còpies exactes, probables i variants.',
      dupLockedTitle: 'Regla de seguretat bloquejada: mai esborris automàticament',
      dupLockedDesc:
        'MovieRecord mai elimina fitxers sense revisió humana explícita. Només conserva tots dos o envia a quarantena.',
      dupLockedCheck: 'Never auto-delete (obligatori)',
      dupHashingTitle: 'Empremtes i comparació',
      dupExactLbl: 'Hash exacte (SHA-256)',
      dupExactDesc: 'Comparació byte a byte del payload complet.',
      dupPartialLbl: 'Hash parcial (empremta capçalera/cua)',
      dupPartialDesc: 'Prefiltre ràpid llegint blocs inicial i final.',
      dupMatchingTitle: 'Coincidència difusa i variants',
      dupFuzzyLbl: 'Similitud difusa de títol (50–100%)',
      dupDurationLbl: 'Tolerància de durada (± segons)',
      dupKeepVariantsLbl: 'Preserva variants (4K + 1080p / HDR + SDR)',
      dupIgnoreSidecarsLbl: 'Ignora sidecars (.srt, .nfo, .ass) en agrupar',
      dupQuarantineTitle: 'Quarantena',
      dupQuarantineLbl: 'Ruta de quarantena',
      sugDupTitle: 'Suggeriments (Servidor / Untrusted AI) i Duplicats',
      sugDupSub:
        'Revisa propostes automàtiques i resol duplicats o col·lisions abans de generar el pla final.',
      inboxTitle: 'Safata de suggeriments (Servidor vs Untrusted AI)',
      dupsSectionTitle: 'Duplicats i col·lisions detectats',
      serverBadge: 'Regla del servidor',
      aiBadge: 'Untrusted AI',
      bulkApproveDet: 'Aprova deterministes',
      bulkDeferAi: 'Posposa IA',
      approve: 'Aprova',
      reject: 'Rebutja',
      edit: 'Edita',
      defer: 'Posposa',
      saveEdit: 'Desa destí',
      stPending: 'Pendent',
      stApproved: 'Aprovada',
      stRejected: 'Rebutjada',
      stDeferred: 'Posposada',
      bulkDone: 'Acció massiva aplicada.',
      planTitle: 'Pla Before → After i llançament',
      planSub:
        'MovieRecord MAI esborra fitxers automàticament. Verifica cada operació abans de crear el treball.',
      safetyBanner:
        'Seguretat: sense esborrat automàtic. Les resolucions conserven tots dos fitxers o mouen a quarantena.',
      exactBadge: 'Exacte (SHA-256)',
      probableBadge: 'Probable',
      collisionBadge: 'Col·lisió',
      keepBoth: 'Conserva tots dos',
      quarantine: 'Quarantena',
      resolve: 'Resol',
      reset: 'Restableix',
      diffTitle: 'Pla Before → After',
      colBefore: 'Abans (Origen)',
      colAfter: 'Després (Destí proposat)',
      colOrigin: 'Origen de regla',
      colSafety: 'Seguretat',
      safeReady: 'Llest',
      safeBlocked: 'Bloquejat (revisió)',
      safeExcluded: 'Exclòs',
      safeQuarantine: 'Quarantena',
      originGlobal: 'Global',
      originRun: 'Run',
      originAi: 'AI-approved',
      originServer: 'Servidor',
      opsLbl: 'Operacions:',
      readyLbl: 'Llestes:',
      blockedLbl: 'Bloquejades:',
      excludedLbl: 'Excloses:',
      quarLbl: 'Quarantena:',
      launchNormalize: 'Aprova i llança normalització →',
      normCreated: 'Normalització en cua: ',
      jobsStepTitle: 'Treballs d’emmagatzematge',
      jobsStepSub:
        'Cua filtrada STORAGE_*. Consulta leases, progrés per unitat i logs a la vista completa.',
      openJobsConsole: 'Obre cua completa de Treballs →',
      noStorageJobs: 'Encara no hi ha treballs d’emmagatzematge.',
    },
  };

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
    const defaults = [
      { key: 'movies', label: l.ctMovies },
      { key: 'series', label: l.ctSeries },
      { key: 'anime', label: l.ctAnime },
      { key: 'docs', label: l.ctDocs },
      { key: 'audio', label: l.ctAudio },
      { key: 'games', label: l.ctGames },
    ];
    const masters = readJson(MASTERS_KEY, null);
    if (!masters || typeof masters !== 'object') return defaults;
    const rawList = Array.isArray(masters.contentTypes)
      ? masters.contentTypes
      : Array.isArray(masters.mediaTypes)
        ? masters.mediaTypes
        : null;
    if (!rawList || !rawList.length) return defaults;

    const fromMasters = rawList
      .filter(
        (item) =>
          item && typeof item === 'object' && item.active !== false && item.enabled !== false,
      )
      .map((item) => {
        const key = String(item.key || item.id || item.code || '')
          .trim()
          .toLowerCase();
        const label = String(item.label || item.name || key).trim();
        return key ? { key, label } : null;
      })
      .filter(Boolean);

    if (!fromMasters.length) return defaults;
    if (!fromMasters.some((x) => x.key === 'games')) {
      fromMasters.push({ key: 'games', label: l.ctGames });
    }
    return fromMasters;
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
      movies: true,
      series: true,
      anime: true,
      docs: true,
      audio: true,
      games: true,
    },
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

  function l10n() {
    const lang = window.MovieRecordShell.prefs.get().language;
    return TXT[lang] || TXT.es;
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

  function openHubTab(tabId, main) {
    state.viewMode = 'hub';
    state.activeTab = HUB_TABS.includes(tabId) ? tabId : 'units';
    syncUrl();
    render(main);
  }

  function launchWizard(main, preselectUnitId, targetStep) {
    if (preselectUnitId) {
      const match = units.find((u) => u.id === preselectUnitId);
      if (match && match.status === 'online') {
        scanState.selectedUnits = [match.id];
      }
    } else if (!scanState.selectedUnits.length) {
      scanState.selectedUnits = units.filter((u) => u.status === 'online').map((u) => u.id);
    }
    state.viewMode = 'wizard';
    state.wizardStep = WIZARD_STEP_IDS.includes(targetStep) ? targetStep : 'scan';
    state.postAddUnit = null;
    syncUrl();
    render(main);
  }

  function getWizardStepDefinitions(l) {
    const rulesUnlocked = !!flow.completed.scan;
    const suggestionsUnlocked = !!flow.completed.rules;
    const planUnlocked = !!flow.completed.suggestions;

    return [
      {
        id: 'scan',
        label: l.stepScan,
        status: flow.completed.scan ? 'done' : 'active',
      },
      {
        id: 'rules',
        label: l.stepRules,
        status: flow.completed.rules ? 'done' : rulesUnlocked ? 'active' : 'blocked',
      },
      {
        id: 'suggestions',
        label: l.stepSuggestions,
        status: flow.completed.suggestions ? 'done' : suggestionsUnlocked ? 'active' : 'blocked',
      },
      {
        id: 'plan',
        label: l.stepPlan,
        status: flow.completed.plan ? 'done' : planUnlocked ? 'active' : 'blocked',
      },
    ];
  }

  function isWizardStepUnlocked(stepId, l) {
    if (flow.demoFreeJump) return true;
    const match = getWizardStepDefinitions(l).find((d) => d.id === stepId);
    return !!match && match.status !== 'blocked';
  }

  function navigateWizardStep(stepId, main) {
    state.wizardStep = WIZARD_STEP_IDS.includes(stepId) ? stepId : 'scan';
    syncUrl();
    render(main);
  }

  function buildWizardFooter(l, main, opts) {
    const o = opts || {};
    const nav = el('div', 'mr-st-step-nav');
    const idx = WIZARD_STEP_IDS.indexOf(state.wizardStep);

    const prevBtn = el('button', 'btn btn-sm btn-outline-secondary', l.prevStep);
    prevBtn.type = 'button';
    prevBtn.disabled = idx <= 0;
    prevBtn.addEventListener('click', () => {
      if (idx > 0) navigateWizardStep(WIZARD_STEP_IDS[idx - 1], main);
    });
    nav.appendChild(prevBtn);

    if (o.nextLabel || idx < WIZARD_STEP_IDS.length - 1) {
      const nextBtn = el(
        'button',
        'btn btn-sm ' + (o.nextClass || 'btn-primary'),
        o.nextLabel || l.nextStep,
      );
      nextBtn.type = 'button';
      if (o.nextDisabled) nextBtn.disabled = true;
      nextBtn.addEventListener('click', () => {
        if (typeof o.onNext === 'function') {
          o.onNext();
        } else if (idx < WIZARD_STEP_IDS.length - 1) {
          flow.completed[state.wizardStep] = true;
          saveFlow();
          navigateWizardStep(WIZARD_STEP_IDS[idx + 1], main);
        }
      });
      nav.appendChild(nextBtn);
    }

    return nav;
  }

  /* ---------------- Shared Chip Editor Helper ---------------- */

  function makeChipBox(title, placeholder, items, badgeEl, onChange) {
    const box = el('div', 'mr-st-rule-box');
    const bh = el('div', 'mr-st-rule-box__head');
    bh.appendChild(el('h3', 'mr-st-rule-box__title', title));
    if (badgeEl) bh.appendChild(badgeEl);
    box.appendChild(bh);

    const chips = el('div', 'mr-st-chips');
    const list = Array.isArray(items) ? items : [];
    list.forEach((val) => {
      const chip = el('span', 'mr-st-chip');
      chip.appendChild(document.createTextNode(val));
      const rm = el('button', '', '×');
      rm.type = 'button';
      rm.setAttribute('aria-label', 'Remove ' + val);
      rm.addEventListener('click', () => {
        onChange(list.filter((x) => x !== val));
      });
      chip.appendChild(rm);
      chips.appendChild(chip);
    });
    box.appendChild(chips);

    const addRow = el('div', 'd-flex gap-1');
    const inp = el('input', 'form-control form-control-sm mr-mono');
    inp.type = 'text';
    inp.placeholder = placeholder;
    const ab = el('button', 'btn btn-sm btn-outline-primary', l10n().add);
    ab.type = 'button';
    const commit = () => {
      const v = inp.value.trim();
      if (!v || list.includes(v)) return;
      onChange(list.concat([v]));
    };
    ab.addEventListener('click', commit);
    inp.addEventListener('keydown', (ev) => {
      if (ev.key === 'Enter') {
        ev.preventDefault();
        commit();
      }
    });
    addRow.append(inp, ab);
    box.appendChild(addRow);
    return box;
  }

  /* ---------------- Unit CRUD Modal ---------------- */

  function openUnitModal(existingUnit, main) {
    closeUnitModal();
    const l = l10n();
    const isEdit = !!existingUnit;

    const backdrop = el('div', 'mr-st-modal-backdrop');
    backdrop.id = 'mr-st-unit-backdrop';
    const modal = el('div', 'mr-st-modal');
    modal.id = 'mr-st-unit-modal';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-label', isEdit ? l.modalEditTitle : l.modalAddTitle);

    const head = el('div', 'mr-st-modal__head');
    head.appendChild(el('h3', 'mr-st-modal__title', isEdit ? l.modalEditTitle : l.modalAddTitle));
    const xBtn = el('button', 'btn btn-sm btn-outline-secondary', '✕');
    xBtn.type = 'button';
    xBtn.setAttribute('aria-label', l.cancel);
    head.appendChild(xBtn);
    modal.appendChild(head);

    const form = el('form', 'mr-st-form-grid');

    const makeField = (labelText, inputEl) => {
      const wrap = el('div');
      wrap.append(el('label', 'form-label small mb-1', labelText), inputEl);
      return wrap;
    };

    const nameIn = el('input', 'form-control form-control-sm');
    nameIn.type = 'text';
    nameIn.required = true;
    nameIn.placeholder = 'NAS-MEDIA';
    nameIn.value = isEdit ? existingUnit.name : '';

    const typeSel = el('select', 'form-select form-select-sm');
    [
      ['local', l.typeLocal],
      ['usb', l.typeUsb],
      ['unc', l.typeUnc],
    ].forEach(([val, txt]) => {
      const opt = el('option', '', txt);
      opt.value = val;
      if ((isEdit ? existingUnit.type : 'local') === val) opt.selected = true;
      typeSel.appendChild(opt);
    });

    const pathIn = el('input', 'form-control form-control-sm mr-mono');
    pathIn.type = 'text';
    pathIn.required = true;
    pathIn.placeholder = '//nas/media or S:\\media';
    pathIn.value = isEdit ? existingUnit.path : '';

    const accessSel = el('select', 'form-select form-select-sm');
    [
      ['ro', l.accessRo],
      ['rw', l.accessRw],
    ].forEach(([val, txt]) => {
      const opt = el('option', '', txt);
      opt.value = val;
      if ((isEdit ? existingUnit.access : 'ro') === val) opt.selected = true;
      accessSel.appendChild(opt);
    });

    const statusSel = el('select', 'form-select form-select-sm');
    [
      ['online', l.statusOnline],
      ['offline', l.statusOffline],
    ].forEach(([val, txt]) => {
      const opt = el('option', '', txt);
      opt.value = val;
      if ((isEdit ? existingUnit.status : 'online') === val) opt.selected = true;
      statusSel.appendChild(opt);
    });

    const totalIn = el('input', 'form-control form-control-sm mr-mono');
    totalIn.type = 'number';
    totalIn.min = '0';
    totalIn.placeholder = '4096';
    totalIn.value = isEdit && existingUnit.totalGiB !== null ? String(existingUnit.totalGiB) : '';

    const usedIn = el('input', 'form-control form-control-sm mr-mono');
    usedIn.type = 'number';
    usedIn.min = '0';
    usedIn.placeholder = '0';
    usedIn.value = isEdit ? String(existingUnit.usedGiB || 0) : '0';

    form.appendChild(makeField(l.fName, nameIn));
    const r1 = el('div', 'mr-st-form-row');
    r1.append(makeField(l.fType, typeSel), makeField(l.fStatus, statusSel));
    form.appendChild(r1);
    form.appendChild(makeField(l.fPath, pathIn));
    const r2 = el('div', 'mr-st-form-row');
    r2.appendChild(makeField(l.fAccess, accessSel));
    form.appendChild(r2);
    const r3 = el('div', 'mr-st-form-row');
    r3.append(makeField(l.fTotal, totalIn), makeField(l.fUsed, usedIn));
    form.appendChild(r3);

    const actions = el('div', 'd-flex justify-content-end gap-2 pt-2');
    const cancelBtn = el('button', 'btn btn-sm btn-outline-secondary', l.cancel);
    cancelBtn.type = 'button';
    const saveBtn = el('button', 'btn btn-sm btn-primary', l.save);
    saveBtn.type = 'submit';
    actions.append(cancelBtn, saveBtn);
    form.appendChild(actions);

    const onKey = (ev) => {
      if (ev.key === 'Escape') cleanup();
    };
    const cleanup = () => {
      document.removeEventListener('keydown', onKey);
      closeUnitModal();
    };

    xBtn.addEventListener('click', cleanup);
    cancelBtn.addEventListener('click', cleanup);
    backdrop.addEventListener('click', cleanup);
    document.addEventListener('keydown', onKey);

    form.addEventListener('submit', (ev) => {
      ev.preventDefault();
      const name = nameIn.value.trim();
      const path = pathIn.value.trim();
      if (!name || !path) {
        window.MovieRecordShell.toast(l.unitInvalid, 'warn');
        return;
      }
      const nextTotal = totalIn.value.trim() === '' ? null : Number(totalIn.value);
      const nextUnit = normalizeUnit({
        id: isEdit
          ? existingUnit.id
          : name.toUpperCase().replace(/[^A-Z0-9_-]/g, '-') +
            '-' +
            Math.floor(Math.random() * 900 + 100),
        name,
        type: typeSel.value,
        path,
        access: accessSel.value,
        status: statusSel.value,
        totalGiB: nextTotal,
        usedGiB: Number(usedIn.value) || 0,
        fileCount: isEdit ? existingUnit.fileCount : 0,
      });

      const list = units.slice();
      if (isEdit) {
        const idx = list.findIndex((u) => u.id === existingUnit.id);
        if (idx !== -1) list[idx] = nextUnit;
      } else {
        list.push(nextUnit);
        state.postAddUnit = nextUnit;
        state.viewMode = 'hub';
        state.activeTab = 'units';
      }
      saveUnits(list);
      if (nextUnit.status === 'online' && !scanState.selectedUnits.includes(nextUnit.id)) {
        scanState.selectedUnits.push(nextUnit.id);
      }
      window.MovieRecordShell.toast(l.unitSaved + nextUnit.name, '');
      cleanup();
      syncUrl();
      render(main);
    });

    modal.appendChild(form);
    document.body.append(backdrop, modal);
    nameIn.focus();
  }

  function closeUnitModal() {
    const b = document.getElementById('mr-st-unit-backdrop');
    const m = document.getElementById('mr-st-unit-modal');
    if (b) b.remove();
    if (m) m.remove();
  }

  /* ---------------- V6: Config Modals (Global Rules & Duplicate Detection) ---------------- */

  function closeConfigModal() {
    if (typeof configModalCleanup === 'function') {
      const fn = configModalCleanup;
      configModalCleanup = null;
      fn();
      return;
    }
    const b = document.getElementById('mr-st-cfg-backdrop');
    const m = document.getElementById('mr-st-cfg-modal');
    if (b) b.remove();
    if (m) m.remove();
    state.activeModal = null;
  }

  function refreshConfigModal(main) {
    if (!state.activeModal) return;
    const modal = document.getElementById('mr-st-cfg-modal');
    const body = document.getElementById('mr-st-cfg-body');
    const titleEl = document.getElementById('mr-st-cfg-modal-title');
    if (!modal || !body) return;
    const l = l10n();
    if (titleEl) {
      titleEl.textContent = state.activeModal === 'dup-config' ? l.dupCfgTitle : l.globalRulesTitle;
    }
    body.textContent = '';
    body.appendChild(
      state.activeModal === 'dup-config'
        ? renderDupConfigTab(l, main)
        : renderGlobalRulesTab(l, main),
    );
  }

  function openConfigModal(kind, main) {
    const prevFocus = document.activeElement;
    closeConfigModal();
    state.activeModal = kind === 'dup-config' ? 'dup-config' : 'global-rules';
    const l = l10n();

    const backdrop = el('div', 'mr-st-modal-backdrop');
    backdrop.id = 'mr-st-cfg-backdrop';
    const modal = el('div', 'mr-st-modal mr-st-modal--wide');
    modal.id = 'mr-st-cfg-modal';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-labelledby', 'mr-st-cfg-modal-title');

    const head = el('div', 'mr-st-modal__head');
    const title = el(
      'h2',
      'mr-st-modal__title',
      state.activeModal === 'dup-config' ? l.dupCfgTitle : l.globalRulesTitle,
    );
    title.id = 'mr-st-cfg-modal-title';
    const closeBtn = el('button', 'btn btn-sm btn-outline-secondary', '×');
    closeBtn.type = 'button';
    closeBtn.setAttribute('aria-label', l.close);
    head.append(title, closeBtn);

    const body = el('div', 'mr-st-modal__body');
    body.id = 'mr-st-cfg-body';
    body.appendChild(
      state.activeModal === 'dup-config'
        ? renderDupConfigTab(l, main)
        : renderGlobalRulesTab(l, main),
    );

    const foot = el('div', 'd-flex justify-content-end gap-2 pt-2 border-top');
    const doneBtn = el('button', 'btn btn-sm btn-outline-secondary', l.close);
    doneBtn.type = 'button';
    foot.appendChild(doneBtn);

    function onKey(ev) {
      if (ev.key === 'Escape') {
        ev.preventDefault();
        cleanup();
      }
    }

    function cleanup() {
      document.removeEventListener('keydown', onKey);
      backdrop.remove();
      modal.remove();
      state.activeModal = null;
      configModalCleanup = null;
      if (prevFocus && typeof prevFocus.focus === 'function') {
        try {
          prevFocus.focus();
        } catch (_e) {
          // ignore
        }
      }
    }

    configModalCleanup = cleanup;
    backdrop.addEventListener('click', cleanup);
    closeBtn.addEventListener('click', cleanup);
    doneBtn.addEventListener('click', cleanup);
    document.addEventListener('keydown', onKey);

    modal.append(head, body, foot);
    document.body.append(backdrop, modal);
    closeBtn.focus();
  }

  /* ---------------- V6: Ordered Stackable Rules Chain Editor ---------------- */

  function renderRuleChainEditor(l, main) {
    const box = el('div', 'mr-st-rule-box mt-2');
    const head = el('div', 'mr-st-rule-box__head');
    const hLeft = el('div');
    hLeft.append(el('h3', 'mr-st-rule-box__title', l.ruleChainTitle));
    hLeft.append(el('p', 'small text-body-secondary mb-0', l.ruleChainSub));
    head.append(hLeft, el('span', 'mr-st-pill mr-st-pill--info', l.ruleChainDetNote));
    box.appendChild(head);

    const list = el('div', 'mr-st-rule-chain');
    if (!ruleChain.length) {
      list.appendChild(el('p', 'small text-body-secondary mb-0', l.ruleChainEmpty));
    } else {
      ruleChain.forEach((rule, idx) => {
        const item = el(
          'div',
          'mr-st-rule-chain-item' + (rule.enabled ? '' : ' mr-st-rule-chain-item--disabled'),
        );
        const itemHead = el('div', 'mr-st-rule-chain-item__head');
        const left = el('div', 'd-flex flex-wrap align-items-center gap-2');

        const toggle = el('input', 'form-check-input mt-0');
        toggle.type = 'checkbox';
        toggle.checked = !!rule.enabled;
        toggle.setAttribute('aria-label', rule.label);
        toggle.addEventListener('change', () => {
          const next = ruleChain.slice();
          next[idx] = Object.assign({}, rule, { enabled: toggle.checked });
          saveRuleChain(next);
          render(main);
        });

        const orderPill = el('span', 'mr-st-pill', '#' + (idx + 1));
        const typeLabel = (l.ruleChainTypes && l.ruleChainTypes[rule.type]) || rule.type;
        const typePill = el('span', 'mr-st-pill mr-st-pill--info', typeLabel);
        left.append(toggle, orderPill, el('strong', 'small', rule.label), typePill);

        if (rule.type === 'METADATA_ENRICHMENT') {
          left.appendChild(
            el('span', 'mr-st-pill mr-st-pill--untrusted', l.ruleChainUntrustedBadge),
          );
        }

        const acts = el('div', 'mr-st-rule-chain-item__actions');
        const upBtn = el('button', 'btn btn-sm btn-outline-secondary py-0 px-2', '↑');
        upBtn.type = 'button';
        upBtn.title = l.ruleChainMoveUp;
        upBtn.setAttribute('aria-label', l.ruleChainMoveUp);
        upBtn.disabled = idx === 0;
        upBtn.addEventListener('click', () => {
          if (idx === 0) return;
          const next = ruleChain.slice();
          const tmp = next[idx - 1];
          next[idx - 1] = next[idx];
          next[idx] = tmp;
          saveRuleChain(next);
          render(main);
        });

        const downBtn = el('button', 'btn btn-sm btn-outline-secondary py-0 px-2', '↓');
        downBtn.type = 'button';
        downBtn.title = l.ruleChainMoveDown;
        downBtn.setAttribute('aria-label', l.ruleChainMoveDown);
        downBtn.disabled = idx === ruleChain.length - 1;
        downBtn.addEventListener('click', () => {
          if (idx >= nextLimit()) return;
          const next = ruleChain.slice();
          const tmp = next[idx + 1];
          next[idx + 1] = next[idx];
          next[idx] = tmp;
          saveRuleChain(next);
          render(main);
        });

        function nextLimit() {
          return ruleChain.length - 1;
        }

        const delBtn = el('button', 'btn btn-sm btn-outline-danger py-0 px-2', l.ruleChainDelete);
        delBtn.type = 'button';
        delBtn.addEventListener('click', () => {
          const next = ruleChain.filter((_, i) => i !== idx);
          saveRuleChain(next);
          render(main);
        });

        acts.append(upBtn, downBtn, delBtn);
        itemHead.append(left, acts);
        item.appendChild(itemHead);

        if (rule.params) {
          item.appendChild(el('div', 'mr-mono small text-body-secondary', rule.params));
        }

        list.appendChild(item);
      });
    }
    box.appendChild(list);

    // Add new rule row
    const addRow = el('div', 'mr-st-rule-chain-add pt-2 border-top');
    const typeSel = el('select', 'form-select form-select-sm');
    typeSel.style.maxWidth = '240px';
    RULE_CHAIN_TYPES.forEach((t) => {
      const o = el('option', '', (l.ruleChainTypes && l.ruleChainTypes[t]) || t);
      o.value = t;
      typeSel.appendChild(o);
    });
    const labelIn = el('input', 'form-control form-control-sm');
    labelIn.type = 'text';
    labelIn.placeholder = l.ruleChainLabelPh;
    labelIn.style.maxWidth = '220px';

    const paramsIn = el('input', 'form-control form-control-sm mr-mono');
    paramsIn.type = 'text';
    paramsIn.placeholder = l.ruleChainParamsPh;
    paramsIn.style.maxWidth = '240px';

    const addBtn = el('button', 'btn btn-sm btn-outline-primary', l.ruleChainAdd);
    addBtn.type = 'button';
    addBtn.addEventListener('click', () => {
      const type = typeSel.value;
      const defaultLbl = (l.ruleChainTypes && l.ruleChainTypes[type]) || type;
      const next = ruleChain.slice();
      next.push({
        id: 'rc-' + Date.now() + '-' + Math.floor(Math.random() * 1000),
        type,
        label: labelIn.value.trim() || defaultLbl,
        enabled: true,
        params: paramsIn.value.trim(),
      });
      saveRuleChain(next);
      window.MovieRecordShell.toast(l.savedNotice, '');
      render(main);
    });

    addRow.append(typeSel, labelIn, paramsIn, addBtn);
    box.appendChild(addRow);
    return box;
  }

  /* ---------------- Hub Tab 1: Units & Summary ---------------- */

  function renderUnitsTab(l, main) {
    const card = el('section', 'mr-st-card');

    // KPI Ribbon
    const onlineCount = units.filter((u) => u.status === 'online').length;
    const offlineCount = units.length - onlineCount;
    const totalCapGiB = units.reduce((acc, u) => acc + (u.totalGiB || 0), 0);
    const unknownCount = units.filter((u) => u.totalGiB === null).length;
    const pendingSug = flow.suggestions.filter((s) => s.status === 'pending').length;
    const pendingDup = flow.duplicates.filter((d) => d.resolution === 'pending').length;

    const kpiRibbon = el('div', 'mr-st-kpi-ribbon');
    const addKpi = (label, value, meta) => {
      const k = el('div', 'mr-st-kpi');
      k.append(el('span', 'mr-st-kpi__label', label), el('span', 'mr-st-kpi__value', value));
      if (meta) k.appendChild(el('span', 'mr-st-kpi__meta', meta));
      kpiRibbon.appendChild(k);
    };
    addKpi(l.kpiUnits, String(units.length), unknownCount ? l.kpiUnknownHint(unknownCount) : null);
    addKpi(l.kpiOnlineOffline, onlineCount + ' / ' + offlineCount);
    addKpi(l.kpiCapacity, fmtGiBCapacity(totalCapGiB));
    addKpi(l.kpiPending, String(pendingSug + pendingDup), l.kpiPendingHint(pendingSug, pendingDup));
    card.appendChild(kpiRibbon);

    const head = el('div', 'mr-st-card__head');
    const hLeft = el('div');
    hLeft.append(el('h2', 'mr-st-card__title', l.unitsTitle));
    hLeft.append(el('p', 'small text-body-secondary mb-0', l.unitsSub));
    const hRight = el('div', 'd-flex flex-wrap gap-2');
    const addBtn = el('button', 'btn btn-sm btn-outline-primary', l.addUnit);
    addBtn.type = 'button';
    addBtn.addEventListener('click', () => openUnitModal(null, main));
    const wizBtn = el('button', 'btn btn-sm btn-primary', l.launchWizardShort);
    wizBtn.type = 'button';
    wizBtn.addEventListener('click', () => launchWizard(main, null, 'scan'));
    hRight.append(addBtn, wizBtn);
    head.append(hLeft, hRight);
    card.appendChild(head);

    const grid = el('div', 'mr-st-units-grid');
    units.forEach((u) => {
      const item = el(
        'article',
        'mr-st-unit-card' + (u.status === 'offline' ? ' mr-st-unit-card--offline' : ''),
      );
      const openUnitInExplorer = () => {
        const tree = store().getTree();
        const kids = (tree && tree.children) || [];
        const normDrive = String(u.id || u.path || '')
          .replace(/\\/g, '/')
          .match(/^([A-Za-z]:|\/\/[^/]+\/[^/]+)/);
        const key = normDrive ? normDrive[1].toUpperCase() : String(u.id || '');
        const match =
          kids.find((c) => c.name.toUpperCase() === key) ||
          kids.find((c) => c.name.toUpperCase() === String(u.id || '').toUpperCase());
        explorerState.pathStack = match ? [match.name] : [];
        explorerState.treeJumpOpen = false;
        openHubTab('explorer', main);
      };
      item.addEventListener('click', (ev) => {
        if (ev.target && ev.target.closest('button, a, input, select')) return;
        openUnitInExplorer();
      });
      const uHead = el('div', 'mr-st-unit-card__head');
      uHead.appendChild(el('span', 'mr-st-unit-card__name', u.name));
      uHead.appendChild(
        el(
          'span',
          'mr-st-pill ' + (u.status === 'online' ? 'mr-st-pill--ok' : 'mr-st-pill--error'),
          u.status === 'online' ? l.statusOnline : l.statusOffline,
        ),
      );
      item.appendChild(uHead);
      const pathBtn = el('button', 'mr-st-unit-card__path', u.path);
      pathBtn.type = 'button';
      pathBtn.title = l.jumpToFolder || 'Abrir en Explorador';
      pathBtn.addEventListener('click', (ev) => {
        ev.stopPropagation();
        openUnitInExplorer();
      });
      item.appendChild(pathBtn);

      const meta = el('div', 'mr-st-unit-meta');
      meta.appendChild(
        el(
          'span',
          'mr-st-pill mr-st-pill--info',
          u.type === 'unc' ? l.typeUnc : u.type === 'usb' ? l.typeUsb : l.typeLocal,
        ),
      );
      meta.appendChild(
        el(
          'span',
          'mr-st-pill ' + (u.access === 'rw' ? 'mr-st-pill--warn' : ''),
          u.access === 'rw' ? l.accessRw : l.accessRo,
        ),
      );
      if (u.fileCount > 0) {
        meta.appendChild(el('span', 'mr-st-pill', u.fileCount + ' ' + l.filesLbl));
      }
      item.appendChild(meta);

      const qLabel = el('div', 'mr-st-quota-label');
      const track = el('div', 'mr-st-quota-track');
      const fill = el('div', 'mr-st-quota-fill');
      if (u.totalGiB === null) {
        qLabel.append(
          el('span', '', l.unknownQuota),
          el('span', 'text-warning', u.usedGiB + ' GiB / ?'),
        );
        fill.classList.add('mr-st-quota-fill--unknown');
        track.appendChild(fill);
        item.append(qLabel, track, el('div', 'small text-warning', l.unknownQuotaWarn));
      } else {
        const pct = Math.min(100, Math.round((u.usedGiB / u.totalGiB) * 100));
        qLabel.append(
          el('span', '', u.usedGiB + ' / ' + u.totalGiB + ' GiB'),
          el('span', '', pct + '%'),
        );
        if (u.status === 'offline') fill.classList.add('mr-st-quota-fill--offline');
        else if (pct >= 85) fill.classList.add('mr-st-quota-fill--high');
        fill.style.width = pct + '%';
        track.appendChild(fill);
        item.append(qLabel, track);
      }

      if (lastTestByUnit[u.id]) {
        const tr = lastTestByUnit[u.id];
        item.appendChild(
          el('span', 'mr-st-pill ' + (tr.ok ? 'mr-st-pill--ok' : 'mr-st-pill--error'), tr.msg),
        );
      }

      const acts = el('div', 'mr-st-unit-actions');
      const onTest = () => {
        if (u.status === 'offline') {
          lastTestByUnit[u.id] = { ok: false, msg: l.connFail };
          window.MovieRecordShell.toast(u.name + ' — ' + l.connFail, 'error');
        } else {
          const latency = 18 + (store().hashString(u.path + Date.now()) % 115);
          const msg = l.connOk(latency);
          lastTestByUnit[u.id] = { ok: true, msg };
          window.MovieRecordShell.toast(u.name + ' — ' + msg, '');
        }
        render(main);
      };
      const onEdit = () => openUnitModal(u, main);
      const onDel = () => {
        if (!window.confirm(l.confirmDelete(u.name))) return;
        saveUnits(units.filter((x) => x.id !== u.id));
        scanState.selectedUnits = scanState.selectedUnits.filter((id) => id !== u.id);
        if (state.postAddUnit && state.postAddUnit.id === u.id) state.postAddUnit = null;
        window.MovieRecordShell.toast(l.unitDeleted + u.name, 'warn');
        render(main);
      };

      const testBtn = window.MovieRecordIcons.button({
        icon: 'plug',
        label: l.testConn,
        variant: 'btn-outline-info',
        onClick: onTest,
      });
      const editBtn = window.MovieRecordIcons.button({
        icon: 'edit',
        label: l.editUnit,
        variant: 'btn-outline-secondary',
        onClick: onEdit,
      });
      const delBtn = window.MovieRecordIcons.button({
        icon: 'trash',
        label: l.deleteUnit,
        variant: 'btn-outline-danger ms-auto',
        onClick: onDel,
      });

      acts.append(testBtn, editBtn, delBtn);
      item.appendChild(acts);
      grid.appendChild(item);
    });
    card.appendChild(grid);
    return card;
  }

  /* ---------------- Hub Tab 2: Explorer (CatalogStore strictly) ---------------- */

  function getActiveTreeNode() {
    const root = store().getTree();
    let cur = root;
    const validStack = [];
    for (let i = 0; i < explorerState.pathStack.length; i++) {
      const seg = explorerState.pathStack[i];
      const next = (cur.children || []).find((c) => c.type === 'dir' && c.name === seg);
      if (!next) break;
      cur = next;
      validStack.push(seg);
    }
    explorerState.pathStack = validStack;
    return cur;
  }

  function openNodeDrawer(node, l) {
    if (
      window.MovieRecordPreviewDrawer &&
      typeof window.MovieRecordPreviewDrawer.open === 'function'
    ) {
      window.MovieRecordPreviewDrawer.open(node, { from: 'storage.html?tab=explorer' });
      return;
    }
    const m = node.meta || {};
    const fields = [
      { label: l.drPath, value: node.path || node.name, mono: true },
      { label: l.drType, value: node.type === 'dir' ? l.dir : m.mediaType || l.file },
      {
        label: l.drSize,
        value: (node.estimated ? '~' : '') + fmtBytes(node.size),
        mono: true,
      },
      { label: l.drFiles, value: String(node.files || 1), mono: true },
    ];
    if (node.type === 'file') {
      if (m.videoCodec || m.audioCodec) {
        fields.push({
          label: l.drCodec,
          value: [m.videoCodec, m.audioCodec].filter(Boolean).join(' / '),
          mono: true,
        });
      }
      if (m.resolution) fields.push({ label: l.drRes, value: m.resolution, mono: true });
      if (m.durationSec) {
        const mins = Math.floor(m.durationSec / 60);
        const secs = m.durationSec % 60;
        fields.push({ label: l.drDuration, value: mins + 'm ' + secs + 's', mono: true });
      }
      if (Array.isArray(m.subtitles) && m.subtitles.length) {
        fields.push({ label: l.drSubs, value: m.subtitles.join(', '), mono: true });
      }
      fields.push({ label: l.drEst, value: node.estimated ? l.yes : l.no });
    }
    window.MovieRecordDataGrid.openDetailDrawer(node.name, fields);
  }

  function excludeNode(node, l, main) {
    const target = node.path || node.name;
    const list = Array.isArray(globalRules.exclusions) ? globalRules.exclusions.slice() : [];
    if (!list.includes(target)) {
      list.push(target);
      globalRules.exclusions = list;
      saveGlobalRules(globalRules);
    }
    window.MovieRecordShell.toast(l.excludedToast + target, 'warn');
    render(main);
  }

  function buildInlineUnitTree(rootTree, l, main) {
    const panel = el('div', 'mr-st-tree-jump');
    panel.style.cssText =
      'border:1px solid var(--mr-border);border-radius:var(--mr-radius-sm);background:var(--mr-surface-sunken);padding:var(--mr-space-2) var(--mr-space-3);margin-top:var(--mr-space-2);max-height:280px;overflow:auto;';

    const head = el('div', 'd-flex align-items-center justify-content-between mb-2');
    head.appendChild(el('span', 'small fw-semibold mr-mono', l.jumpToFolder));
    const closeBtn = window.MovieRecordIcons.button({
      icon: 'x',
      label: l.close,
      variant: 'btn-outline-secondary',
      onClick: () => {
        explorerState.treeJumpOpen = false;
        render(main);
      },
    });
    head.appendChild(closeBtn);
    panel.appendChild(head);

    const topDirs = (rootTree.children || []).filter((c) => c.type === 'dir');
    const activeUnitName = explorerState.pathStack.length ? explorerState.pathStack[0] : null;
    const activeUnitNode = activeUnitName ? topDirs.find((d) => d.name === activeUnitName) : null;
    const roots = activeUnitNode ? [activeUnitNode] : topDirs;
    const baseStack = activeUnitNode ? [activeUnitNode.name] : [];

    if (!explorerState.treeJumpExpanded.size) {
      roots.forEach((r) => explorerState.treeJumpExpanded.add(r.path));
    }

    const ulRoot = document.createElement('ul');
    ulRoot.setAttribute('role', 'tree');
    ulRoot.style.cssText = 'list-style:none;margin:0;padding:0;display:grid;gap:2px;';

    const currentKey = explorerState.pathStack.join('/');

    function renderNode(node, parentUl, depth, stack) {
      const dirChildren = (node.children || []).filter(
        (c) => c.type === 'dir' && ((c.children && c.children.length) || (Number(c.size) || 0) > 0),
      );
      const nodeKey = stack.join('/');
      const isExpanded = explorerState.treeJumpExpanded.has(node.path);
      const isCurrent = nodeKey === currentKey;

      const li = document.createElement('li');
      li.setAttribute('role', 'treeitem');
      li.setAttribute('aria-expanded', String(isExpanded));

      const row = document.createElement('div');
      row.style.cssText =
        'display:flex;align-items:center;gap:4px;padding:2px 6px;border-radius:4px;padding-left:' +
        (4 + depth * 18) +
        'px;font-family:var(--mr-font-mono);font-size:var(--mr-font-xs);' +
        (isCurrent ? 'background:var(--mr-surface-raised);font-weight:700;' : '');

      const twist = document.createElement('button');
      twist.type = 'button';
      twist.style.cssText =
        'border:0;background:transparent;color:var(--mr-text-muted);width:18px;padding:0;cursor:pointer;flex:none;';
      twist.textContent = dirChildren.length ? (isExpanded ? '▾' : '▸') : ' ';
      twist.disabled = !dirChildren.length;
      twist.addEventListener('click', (ev) => {
        ev.stopPropagation();
        if (isExpanded) explorerState.treeJumpExpanded.delete(node.path);
        else explorerState.treeJumpExpanded.add(node.path);
        render(main);
      });

      const jumpBtn = document.createElement('button');
      jumpBtn.type = 'button';
      jumpBtn.style.cssText =
        'border:0;background:transparent;color:' +
        (isCurrent ? 'var(--mr-accent)' : 'var(--mr-text)') +
        ';text-align:left;cursor:pointer;display:inline-flex;align-items:center;gap:6px;padding:2px 4px;flex:1;min-width:0;';
      jumpBtn.appendChild(window.MovieRecordIcons.svg('folder', 13));
      const nameSpan = el('span', 'text-truncate', node.name);
      const countSpan = el('span', 'text-body-secondary ms-auto', '(' + (node.files || 0) + ')');
      jumpBtn.append(nameSpan, countSpan);
      jumpBtn.addEventListener('click', () => {
        explorerState.pathStack = stack.slice();
        explorerState.treeJumpOpen = false;
        render(main);
      });

      row.append(twist, jumpBtn);
      li.appendChild(row);

      if (dirChildren.length && isExpanded) {
        const childUl = document.createElement('ul');
        childUl.setAttribute('role', 'group');
        childUl.style.cssText = 'list-style:none;margin:0;padding:0;display:grid;gap:2px;';
        dirChildren.forEach((ch) => renderNode(ch, childUl, depth + 1, stack.concat(ch.name)));
        li.appendChild(childUl);
      }

      parentUl.appendChild(li);
    }

    roots.forEach((r) => renderNode(r, ulRoot, 0, activeUnitNode ? baseStack : [r.name]));
    panel.appendChild(ulRoot);
    return panel;
  }

  function isViewableMedia(node) {
    return (
      node &&
      node.type === 'file' &&
      node.id &&
      MEDIA_TYPES.has(node.mediaType || (node.meta && node.meta.mediaType))
    );
  }

  function renderExplorerTab(l, main) {
    const snap = store().getSnapshot();
    const rootTree = store().getTree();
    const curNode = getActiveTreeNode();
    const children = (curNode.children || []).filter(
      (c) =>
        !(c.type === 'dir' && (!c.children || !c.children.length) && (Number(c.size) || 0) === 0),
    );

    const card = el('section', 'mr-st-card');
    const head = el('div', 'mr-st-card__head');
    const hLeft = el('div');
    hLeft.append(el('h2', 'mr-st-card__title', l.explorerTitle));
    hLeft.append(el('p', 'small text-body-secondary mb-0', l.explorerSub));
    head.appendChild(hLeft);

    const srcBadge = el(
      'span',
      'mr-st-pill ' + (snap.sourceLabel === 'synthetic' ? 'mr-st-pill--warn' : 'mr-st-pill--ok'),
      l.srcLabel +
        ' ' +
        snap.sourceLabel +
        ' · ' +
        snap.entries.length +
        ' ' +
        l.entriesLbl +
        ' · ' +
        (rootTree.estimated ? '~' : '') +
        fmtBytes(rootTree.size) +
        (rootTree.estimated ? l.estimatedNote : ''),
    );
    head.appendChild(srcBadge);
    card.appendChild(head);

    const toolbar = el('div', 'mr-st-toolbar');
    const gLeft = el('div', 'mr-st-toolbar__group');

    const fileInput = el('input', 'mr-st-file-input');
    fileInput.type = 'file';
    fileInput.accept = '.json,application/json';
    fileInput.addEventListener('change', async () => {
      const f = fileInput.files && fileInput.files[0];
      if (!f) return;
      try {
        const text = await f.text();
        const json = JSON.parse(text);
        const loaded = store().loadDataset(json, 'local: ' + f.name);
        explorerState.pathStack = [];
        explorerState.expanded.clear();
        window.MovieRecordShell.toast(
          l.jsonLoaded + loaded.entries.length + ' ' + l.entriesLbl,
          '',
        );
        render(main);
      } catch (_err) {
        window.MovieRecordShell.toast(l.jsonErr, 'error');
      } finally {
        fileInput.value = '';
      }
    });

    const loadBtn = el('button', 'btn btn-sm btn-outline-primary', l.loadJson);
    loadBtn.type = 'button';
    loadBtn.addEventListener('click', () => fileInput.click());

    const retryBtn = el('button', 'btn btn-sm btn-outline-secondary', l.retryFetch);
    retryBtn.type = 'button';
    retryBtn.addEventListener('click', async () => {
      await store().ensureRuntimeLoaded();
      explorerState.pathStack = [];
      render(main);
    });

    gLeft.append(fileInput, loadBtn, retryBtn);

    const gRight = el('div', 'mr-st-toolbar__group');
    [
      ['table', l.viewTable],
      ['tree', l.viewTree],
      ['heatmap', l.viewHeatmap],
    ].forEach(([mode, txt]) => {
      const b = el(
        'button',
        'btn btn-sm ' + (explorerState.view === mode ? 'btn-primary' : 'btn-outline-secondary'),
        txt,
      );
      b.type = 'button';
      b.addEventListener('click', () => {
        explorerState.view = mode;
        if (mode === 'tree' && typeof curNode === 'object' && curNode && curNode.path) {
          explorerState.expanded.add(curNode.path);
          (children || []).forEach((n) => {
            if (n.type === 'dir') explorerState.expanded.add(n.path);
          });
        }
        render(main);
      });
      gRight.appendChild(b);
    });
    toolbar.append(gLeft, gRight);
    card.appendChild(toolbar);

    const pBar = el('div', 'mr-st-path');
    const rootBtn = el('button', 'mr-st-path__btn', l.allUnits);
    rootBtn.type = 'button';
    rootBtn.setAttribute(
      'aria-expanded',
      String(explorerState.treeJumpOpen && !explorerState.pathStack.length),
    );
    rootBtn.addEventListener('click', () => {
      if (!explorerState.pathStack.length) {
        explorerState.treeJumpOpen = !explorerState.treeJumpOpen;
      } else {
        explorerState.pathStack = [];
        explorerState.treeJumpOpen = false;
      }
      render(main);
    });
    pBar.appendChild(rootBtn);
    explorerState.pathStack.forEach((seg, idx) => {
      pBar.appendChild(el('span', 'mr-st-path__sep', '/'));
      const isLast = idx === explorerState.pathStack.length - 1;
      const sb = el('button', 'mr-st-path__btn', seg);
      sb.type = 'button';
      if (isLast) {
        sb.setAttribute('aria-expanded', String(explorerState.treeJumpOpen));
        sb.title = l.jumpToFolder;
      }
      sb.addEventListener('click', () => {
        if (isLast) {
          explorerState.treeJumpOpen = !explorerState.treeJumpOpen;
        } else {
          explorerState.pathStack = explorerState.pathStack.slice(0, idx + 1);
          explorerState.treeJumpOpen = false;
        }
        render(main);
      });
      pBar.appendChild(sb);
    });
    if (explorerState.pathStack.length) {
      const upBtn = el('button', 'btn btn-sm btn-outline-secondary ms-auto', l.goUp);
      upBtn.type = 'button';
      upBtn.addEventListener('click', () => {
        explorerState.pathStack.pop();
        explorerState.treeJumpOpen = false;
        render(main);
      });
      pBar.appendChild(upBtn);
    }
    card.appendChild(pBar);
    if (explorerState.treeJumpOpen) {
      card.appendChild(buildInlineUnitTree(rootTree, l, main));
    }

    if (!children.length) {
      card.appendChild(el('p', 'text-body-secondary mb-0', l.emptyFolder));
    } else if (explorerState.view === 'table') {
      const sortBar = el('div', 'mb-2');
      card.appendChild(sortBar);
      if (window.MovieRecordSorter && typeof window.MovieRecordSorter.render === 'function') {
        window.MovieRecordSorter.render(sortBar, {
          field: explorerState.sortField,
          dir: explorerState.sortDir,
          dirsFirst: explorerState.dirsFirst,
          fields: [
            { value: 'name', label: l.colName },
            { value: 'size', label: l.colSize },
            { value: 'files', label: l.colFiles },
          ],
          onChange: (next) => {
            explorerState.sortField = next.field;
            explorerState.sortDir = next.dir;
            explorerState.dirsFirst = next.dirsFirst;
            render(main);
          },
        });
      }
      const sortedRows =
        window.MovieRecordSorter && typeof window.MovieRecordSorter.sortEntries === 'function'
          ? window.MovieRecordSorter.sortEntries(children, {
              field: explorerState.sortField,
              dir: explorerState.sortDir,
              dirsFirst: explorerState.dirsFirst,
            })
          : children;
      const wrap = el('div');
      card.appendChild(wrap);
      window.MovieRecordDataGrid.create(wrap, {
        rows: sortedRows,
        pageSize: 25,
        dirsFirst: explorerState.dirsFirst,
        sortKey: explorerState.sortField,
        sortDir: explorerState.sortDir,
        showSearch: true,
        getRowId: (n) => n.path || n.name,
        labels: { searchPlaceholder: l.searchPlaceholder },
        onRowClick: (row) => {
          if (row.type === 'dir') {
            explorerState.pathStack.push(row.name);
            explorerState.treeJumpOpen = false;
            render(main);
          } else {
            openNodeDrawer(row, l);
          }
        },
        columns: [
          {
            key: 'name',
            label: l.colName,
            render: (n) => {
              const btn = el('button', 'mr-st-name-btn', (n.type === 'dir' ? '▸ ' : '• ') + n.name);
              btn.type = 'button';
              btn.addEventListener('click', (ev) => {
                ev.stopPropagation();
                if (n.type === 'dir') {
                  explorerState.pathStack.push(n.name);
                  explorerState.treeJumpOpen = false;
                  render(main);
                } else {
                  openNodeDrawer(n, l);
                }
              });
              return btn;
            },
          },
          {
            key: 'type',
            label: l.colType,
            sortValue: (n) => (n.type === 'dir' ? '0-dir' : n.mediaType || 'file'),
            render: (n) =>
              el(
                'span',
                'mr-st-pill ' +
                  (n.type === 'dir'
                    ? 'mr-st-pill--info'
                    : n.mediaType === 'audio'
                      ? 'mr-st-pill--ok'
                      : ''),
                n.type === 'dir' ? l.dir : n.mediaType || l.file,
              ),
          },
          {
            key: 'size',
            label: l.colSize,
            align: 'end',
            mono: true,
            sortValue: (n) => Number(n.size) || 0,
            render: (n) => (n.estimated ? '~' : '') + fmtBytes(n.size),
          },
          {
            key: 'files',
            label: l.colFiles,
            align: 'end',
            mono: true,
            sortValue: (n) => Number(n.files) || 1,
            render: (n) => String(n.files || 1),
          },
          {
            key: 'codec',
            label: l.colCodec,
            mono: true,
            sortValue: (n) => (n.meta && (n.meta.videoCodec || n.meta.audioCodec)) || '',
            render: (n) => {
              if (n.type === 'dir') return '—';
              const m = n.meta || {};
              return (
                [m.resolution, m.videoCodec || m.audioCodec].filter(Boolean).join(' · ') || '—'
              );
            },
          },
          {
            key: 'actions',
            label: l.colActions,
            sortable: false,
            render: (n) => {
              const box = el('div', 'd-flex gap-1 align-items-center');
              const eyeBtn = window.MovieRecordIcons.button({
                icon: 'eye',
                label: l.previewItem,
                variant: 'btn-outline-secondary',
                onClick: () => openNodeDrawer(n, l),
              });
              box.appendChild(eyeBtn);
              if (n.type !== 'dir' && isViewableMedia(n)) {
                const detailLink = window.MovieRecordIcons.link({
                  icon: 'externalLink',
                  label: l.viewInViewer,
                  variant: 'btn-outline-primary',
                  href:
                    'viewer-detail.html?item=' +
                    encodeURIComponent(n.id) +
                    '&from=storage.html%3Ftab%3Dexplorer',
                });
                detailLink.addEventListener('click', (ev) => ev.stopPropagation());
                box.appendChild(detailLink);
              }
              const banBtn = window.MovieRecordIcons.button({
                icon: 'ban',
                label: l.excludeItem,
                variant: 'btn-outline-warning',
                onClick: () => excludeNode(n, l, main),
              });
              box.appendChild(banBtn);
              return box;
            },
          },
        ],
      });
    } else if (explorerState.view === 'tree') {
      const tCtrl = el('div', 'd-flex flex-wrap align-items-center justify-content-between gap-2');
      const tBtns = el('div', 'd-flex gap-2');
      const expAll = el('button', 'btn btn-sm btn-outline-secondary', l.expandAll);
      expAll.type = 'button';
      expAll.addEventListener('click', () => {
        const walk = (nodes) => {
          nodes.forEach((n) => {
            if (n.type === 'dir') {
              explorerState.expanded.add(n.path);
              walk(n.children || []);
            }
          });
        };
        walk(children);
        render(main);
      });
      const colAll = el('button', 'btn btn-sm btn-outline-secondary', l.collapseAll);
      colAll.type = 'button';
      colAll.addEventListener('click', () => {
        explorerState.expanded.clear();
        render(main);
      });
      tBtns.append(expAll, colAll);
      const sortBar = el('div');
      if (window.MovieRecordSorter && typeof window.MovieRecordSorter.render === 'function') {
        window.MovieRecordSorter.render(sortBar, {
          field: explorerState.sortField,
          dir: explorerState.sortDir,
          dirsFirst: explorerState.dirsFirst,
          fields: [
            { value: 'name', label: l.colName },
            { value: 'size', label: l.colSize },
            { value: 'files', label: l.colFiles },
          ],
          onChange: (next) => {
            explorerState.sortField = next.field;
            explorerState.sortDir = next.dir;
            explorerState.dirsFirst = next.dirsFirst;
            render(main);
          },
        });
      }
      tCtrl.append(tBtns, sortBar);
      card.appendChild(tCtrl);

      const dgWrap = el('div', 'mr-dg__wrap');
      const tsRoot = el('div', 'mr-st-treesize');

      const tsHead = el('div', 'mr-st-ts-head');
      const makeSortTh = (field, label, alignClass) => {
        const cell = el('div', alignClass || '');
        const btn = el(
          'button',
          'mr-st-ts-sort-btn' + (explorerState.sortField === field ? ' is-active' : ''),
          label +
            (explorerState.sortField === field
              ? explorerState.sortDir === 'asc'
                ? ' ↑'
                : ' ↓'
              : ''),
        );
        btn.type = 'button';
        btn.addEventListener('click', () => {
          if (explorerState.sortField === field) {
            explorerState.sortDir = explorerState.sortDir === 'asc' ? 'desc' : 'asc';
          } else {
            explorerState.sortField = field;
            explorerState.sortDir = field === 'name' ? 'asc' : 'desc';
          }
          render(main);
        });
        cell.appendChild(btn);
        return cell;
      };
      tsHead.append(
        makeSortTh('name', l.colName),
        el('div', '', 'Uso'),
        makeSortTh('size', l.colSize, 'text-end'),
        makeSortTh('files', l.colFiles, 'text-end'),
        el('div', 'text-end', l.colActions),
      );
      tsRoot.appendChild(tsHead);

      const parentTotal = Math.max(1, Number(curNode.size) || 1);

      const renderBranch = (nodes, totalRef, container) => {
        const sorted =
          window.MovieRecordSorter && typeof window.MovieRecordSorter.sortEntries === 'function'
            ? window.MovieRecordSorter.sortEntries(nodes, {
                field: explorerState.sortField,
                dir: explorerState.sortDir,
                dirsFirst: explorerState.dirsFirst,
              })
            : nodes.slice().sort((a, b) => (Number(b.size) || 0) - (Number(a.size) || 0));
        sorted.forEach((n) => {
          const wrap = el('div', 'mr-st-ts-node');
          const row = el('div', 'mr-st-ts-row' + (n.type === 'file' ? ' mr-st-ts-row--file' : ''));
          const nameCell = el('div', 'mr-st-ts-name');
          const isDir = n.type === 'dir' && Array.isArray(n.children) && n.children.length > 0;
          const isOpen = isDir && explorerState.expanded.has(n.path);

          if (isDir) {
            const tog = el('button', 'mr-st-ts-toggle', isOpen ? '▾' : '▸');
            tog.type = 'button';
            tog.setAttribute('aria-expanded', String(isOpen));
            tog.addEventListener('click', () => {
              if (isOpen) explorerState.expanded.delete(n.path);
              else explorerState.expanded.add(n.path);
              render(main);
            });
            nameCell.appendChild(tog);
          } else {
            nameCell.appendChild(el('span', 'mr-st-ts-spacer'));
          }

          const lblBtn = el('button', 'mr-st-ts-label', n.name);
          lblBtn.type = 'button';
          lblBtn.addEventListener('click', () => {
            if (isDir) {
              if (isOpen) explorerState.expanded.delete(n.path);
              else explorerState.expanded.add(n.path);
              render(main);
            } else {
              openNodeDrawer(n, l);
            }
          });
          nameCell.appendChild(lblBtn);

          const pct = Math.min(100, Math.round(((Number(n.size) || 0) / totalRef) * 100));
          const barWrap = el('div', 'mr-st-ts-barwrap');
          const track = el('div', 'mr-st-ts-track');
          const fill = el(
            'div',
            'mr-st-ts-fill' +
              (n.mediaType === 'audio'
                ? ' mr-st-ts-fill--audio'
                : pct >= 50
                  ? ' mr-st-ts-fill--heavy'
                  : n.type === 'dir'
                    ? ' mr-st-ts-fill--dir'
                    : ''),
          );
          fill.style.width = Math.max(2, pct) + '%';
          track.appendChild(fill);
          barWrap.append(el('span', 'mr-st-ts-pct', pct + '%'), track);

          const sizeCell = el(
            'span',
            'mr-mono small text-end',
            (n.estimated ? '~' : '') + fmtBytes(n.size),
          );
          const filesCell = el(
            'span',
            'mr-st-ts-files mr-mono small text-body-secondary text-end',
            String(n.files || 1),
          );

          const actCell = el('div', 'd-flex gap-1 justify-content-end');
          actCell.appendChild(
            window.MovieRecordIcons.button({
              icon: 'eye',
              label: l.previewItem,
              variant: 'btn-outline-secondary',
              onClick: () => openNodeDrawer(n, l),
            }),
          );
          if (n.type !== 'dir' && isViewableMedia(n)) {
            const vb = window.MovieRecordIcons.link({
              icon: 'externalLink',
              label: l.viewInViewer,
              variant: 'btn-outline-primary',
              href:
                'viewer-detail.html?item=' +
                encodeURIComponent(n.id) +
                '&from=storage.html%3Ftab%3Dexplorer',
            });
            actCell.appendChild(vb);
          }
          actCell.appendChild(
            window.MovieRecordIcons.button({
              icon: 'ban',
              label: l.excludeItem,
              variant: 'btn-outline-warning',
              onClick: () => excludeNode(n, l, main),
            }),
          );

          row.append(nameCell, barWrap, sizeCell, filesCell, actCell);
          wrap.appendChild(row);

          if (isOpen) {
            const childWrap = el('div', 'mr-st-ts-children');
            renderBranch(n.children, Math.max(1, Number(n.size) || 1), childWrap);
            wrap.appendChild(childWrap);
          }
          container.appendChild(wrap);
        });
      };

      const topSorted =
        window.MovieRecordSorter && typeof window.MovieRecordSorter.sortEntries === 'function'
          ? window.MovieRecordSorter.sortEntries(children, {
              field: explorerState.sortField,
              dir: explorerState.sortDir,
              dirsFirst: explorerState.dirsFirst,
            })
          : children.slice();
      const totalTop = topSorted.length;
      const pageSize = explorerState.treePageSize || 25;
      const totalPages = Math.max(1, Math.ceil(totalTop / pageSize));
      if (explorerState.treePage > totalPages) explorerState.treePage = totalPages;
      if (explorerState.treePage < 1) explorerState.treePage = 1;
      const startIdx = (explorerState.treePage - 1) * pageSize;
      const pagedTop = topSorted.slice(startIdx, startIdx + pageSize);

      renderBranch(pagedTop, parentTotal, tsRoot);
      dgWrap.appendChild(tsRoot);
      card.appendChild(dgWrap);

      const footer = el('div', 'mr-dg__footer');
      const sizeWrap = el('label', 'mr-dg__pagesize');
      sizeWrap.appendChild(document.createTextNode('Filas: '));
      const sizeSel = document.createElement('select');
      sizeSel.className = 'form-select form-select-sm';
      [10, 25, 50, 100].forEach((n) => {
        const o = document.createElement('option');
        o.value = String(n);
        o.textContent = String(n);
        if (pageSize === n) o.selected = true;
        sizeSel.appendChild(o);
      });
      sizeSel.addEventListener('change', () => {
        explorerState.treePageSize = Number(sizeSel.value) || 25;
        explorerState.treePage = 1;
        render(main);
      });
      sizeWrap.appendChild(sizeSel);

      const pager = el('div', 'mr-dg__pager');
      const prevBtn = el('button', 'btn btn-sm btn-outline-secondary', 'Anterior');
      prevBtn.type = 'button';
      prevBtn.disabled = explorerState.treePage <= 1;
      prevBtn.addEventListener('click', () => {
        explorerState.treePage -= 1;
        render(main);
      });
      const info = el(
        'span',
        '',
        'Página ' + explorerState.treePage + ' de ' + totalPages + ' (' + totalTop + ')',
      );
      const nextBtn = el('button', 'btn btn-sm btn-outline-secondary', 'Siguiente');
      nextBtn.type = 'button';
      nextBtn.disabled = explorerState.treePage >= totalPages;
      nextBtn.addEventListener('click', () => {
        explorerState.treePage += 1;
        render(main);
      });
      pager.append(prevBtn, info, nextBtn);
      footer.append(sizeWrap, pager);
      card.appendChild(footer);
    } else {
      const sorted = children
        .filter((c) => (Number(c.size) || 0) > 0)
        .slice()
        .sort((a, b) => (Number(b.size) || 0) - (Number(a.size) || 0));
      const total = sorted.reduce((s, it) => s + (Number(it.size) || 0), 0);
      const rects = store().layoutTreemap(sorted, 0, 0, 100, 100, total, []);
      const tm = el('div', 'mr-st-treemap');
      tm.setAttribute('role', 'region');
      tm.setAttribute('aria-label', l.viewHeatmap);

      rects.forEach((r, idx) => {
        const it = r.item;
        const pct = ((Number(it.size) || 0) / Math.max(1, total)) * 100;
        const colorIdx = (idx % 6) + 1;
        const tile = el('button', 'mr-st-tm-tile mr-st-tm-tile--c' + colorIdx);
        tile.type = 'button';
        tile.style.left = r.x + '%';
        tile.style.top = r.y + '%';
        tile.style.width = r.w + '%';
        tile.style.height = r.h + '%';
        tile.title =
          it.name +
          ' — ' +
          (it.estimated ? '~' : '') +
          fmtBytes(it.size) +
          ' (' +
          pct.toFixed(1) +
          '%, ' +
          (it.files || 1) +
          ' ' +
          l.filesLbl +
          ')';

        if (r.w >= 11 && r.h >= 12) {
          tile.appendChild(el('span', 'mr-st-tm-tile__name', it.name));
        }
        if (r.w >= 14 && r.h >= 20) {
          tile.appendChild(
            el(
              'span',
              'mr-st-tm-tile__meta',
              (it.estimated ? '~' : '') + fmtBytes(it.size) + ' · ' + pct.toFixed(1) + '%',
            ),
          );
        }

        tile.addEventListener('click', () => {
          if (it.type === 'dir') {
            explorerState.pathStack.push(it.name);
            render(main);
          } else {
            openNodeDrawer(it, l);
          }
        });
        tm.appendChild(tile);
      });
      card.appendChild(tm);
    }

    return card;
  }

  /* ---------------- Hub Tab 3: Global Rules (mr.proto.globalRules) ---------------- */

  function renderGlobalRulesTab(l, main) {
    const ovCount = activeOverrideCount();
    const card = el('section', 'mr-st-card');
    const head = el('div', 'mr-st-card__head');
    const hLeft = el('div');
    hLeft.append(el('h2', 'mr-st-card__title', l.globalRulesTitle));
    hLeft.append(el('p', 'small text-body-secondary mb-0', l.globalRulesSub));

    const hRight = el('div', 'd-flex flex-wrap align-items-center gap-2');
    hRight.appendChild(
      el(
        'span',
        'mr-st-pill ' + (ovCount > 0 ? 'mr-st-pill--override' : 'mr-st-pill--ok'),
        ovCount > 0 ? l.overridesActiveBadge(ovCount) : l.noOverridesBadge,
      ),
    );
    if (ovCount > 0) {
      const clearOvBtn = el('button', 'btn btn-sm btn-outline-warning', l.resetAllOverrides);
      clearOvBtn.type = 'button';
      clearOvBtn.addEventListener('click', () => {
        flow.runOverrides = {};
        saveFlow();
        window.MovieRecordShell.toast(l.savedNotice, '');
        render(main);
      });
      hRight.appendChild(clearOvBtn);
    }
    const resetDefBtn = el('button', 'btn btn-sm btn-outline-secondary', l.resetDefaults);
    resetDefBtn.type = 'button';
    resetDefBtn.addEventListener('click', () => {
      saveGlobalRules({
        layout: DEFAULT_GLOBAL_RULES.layout,
        esTitles: DEFAULT_GLOBAL_RULES.esTitles,
        keepTech: DEFAULT_GLOBAL_RULES.keepTech,
        audioTemplate: DEFAULT_GLOBAL_RULES.audioTemplate,
        sidecarPolicy: DEFAULT_GLOBAL_RULES.sidecarPolicy,
        pinnedAliases: DEFAULT_GLOBAL_RULES.pinnedAliases.slice(),
        exclusions: DEFAULT_GLOBAL_RULES.exclusions.slice(),
      });
      window.MovieRecordShell.toast(l.savedNotice, '');
      render(main);
    });
    hRight.appendChild(resetDefBtn);
    head.append(hLeft, hRight);
    card.appendChild(head);

    const grid = el('div', 'mr-st-rules-grid');

    // Layout & toggles
    const bLayout = el('div', 'mr-st-rule-box');
    bLayout.appendChild(el('h3', 'mr-st-rule-box__title', l.layoutLbl));
    [
      ['work', l.layoutWork],
      ['flat', l.layoutFlat],
    ].forEach(([v, txt]) => {
      const lbl = el('label', 'form-check d-flex align-items-center gap-2');
      const r = el('input', 'form-check-input mt-0');
      r.type = 'radio';
      r.name = 'mr-global-layout';
      r.checked = globalRules.layout === v;
      r.addEventListener('change', () => {
        globalRules.layout = v;
        saveGlobalRules(globalRules);
        window.MovieRecordShell.toast(l.savedNotice, '');
        render(main);
      });
      lbl.append(r, el('span', 'small', txt));
      bLayout.appendChild(lbl);
    });

    const esLbl = el('label', 'form-check form-switch d-flex align-items-center gap-2 mt-2 mb-0');
    const esCb = el('input', 'form-check-input mt-0');
    esCb.type = 'checkbox';
    esCb.checked = !!globalRules.esTitles;
    esCb.addEventListener('change', () => {
      globalRules.esTitles = esCb.checked;
      saveGlobalRules(globalRules);
    });
    esLbl.append(esCb, el('span', 'small', l.esTitlesLbl));
    bLayout.appendChild(esLbl);

    const tcLbl = el('label', 'form-check form-switch d-flex align-items-center gap-2 mb-0');
    const tcCb = el('input', 'form-check-input mt-0');
    tcCb.type = 'checkbox';
    tcCb.checked = !!globalRules.keepTech;
    tcCb.addEventListener('change', () => {
      globalRules.keepTech = tcCb.checked;
      saveGlobalRules(globalRules);
    });
    tcLbl.append(tcCb, el('span', 'small', l.keepTechLbl));
    bLayout.appendChild(tcLbl);
    grid.appendChild(bLayout);

    // Audio template & sidecar policy
    const bMeta = el('div', 'mr-st-rule-box');
    bMeta.appendChild(el('h3', 'mr-st-rule-box__title', l.audioTplLbl));
    const aIn = el('input', 'form-control form-control-sm mr-mono');
    aIn.type = 'text';
    aIn.value = globalRules.audioTemplate;
    aIn.addEventListener('change', () => {
      globalRules.audioTemplate = aIn.value.trim() || DEFAULT_GLOBAL_RULES.audioTemplate;
      saveGlobalRules(globalRules);
      window.MovieRecordShell.toast(l.savedNotice, '');
    });
    bMeta.appendChild(aIn);

    bMeta.appendChild(el('h3', 'mr-st-rule-box__title mt-2', l.sidecarLbl));
    const sSel = el('select', 'form-select form-select-sm');
    [
      ['move', l.sidecarMove],
      ['review', l.sidecarReview],
      ['leave', l.sidecarLeave],
    ].forEach(([v, txt]) => {
      const o = el('option', '', txt);
      o.value = v;
      if (globalRules.sidecarPolicy === v) o.selected = true;
      sSel.appendChild(o);
    });
    sSel.addEventListener('change', () => {
      globalRules.sidecarPolicy = sSel.value;
      saveGlobalRules(globalRules);
      window.MovieRecordShell.toast(l.savedNotice, '');
    });
    bMeta.appendChild(sSel);
    grid.appendChild(bMeta);

    // Pinned aliases & Exclusions
    grid.appendChild(
      makeChipBox(l.pinnedTitle, l.aliasPh, globalRules.pinnedAliases, null, (next) => {
        globalRules.pinnedAliases = next;
        saveGlobalRules(globalRules);
        render(main);
      }),
    );
    grid.appendChild(
      makeChipBox(l.exclTitle, l.exclPh, globalRules.exclusions, null, (next) => {
        globalRules.exclusions = next;
        saveGlobalRules(globalRules);
        render(main);
      }),
    );

    card.appendChild(grid);
    card.appendChild(renderRuleChainEditor(l, main));
    return card;
  }

  /* ---------------- Duplicate Detection Config (mr.proto.dupConfig) ---------------- */

  function renderDupConfigTab(l, main) {
    const card = el('section', 'mr-st-card');
    const head = el('div', 'mr-st-card__head');
    const hLeft = el('div');
    hLeft.append(el('h2', 'mr-st-card__title', l.dupCfgTitle));
    hLeft.append(el('p', 'small text-body-secondary mb-0', l.dupCfgSub));
    const resetBtn = el('button', 'btn btn-sm btn-outline-secondary', l.resetDefaults);
    resetBtn.type = 'button';
    resetBtn.addEventListener('click', () => {
      saveDupConfig(Object.assign({}, DEFAULT_DUP_CONFIG));
      window.MovieRecordShell.toast(l.savedNotice, '');
      render(main);
    });
    head.append(hLeft, resetBtn);
    card.appendChild(head);

    // Locked safety rule banner
    const locked = el('div', 'mr-st-dup-locked');
    const lockText = el('div');
    lockText.append(
      el('div', 'fw-semibold small', l.dupLockedTitle),
      el('div', 'small text-body-secondary', l.dupLockedDesc),
    );
    const lockToggle = el('label', 'form-check form-switch d-flex align-items-center gap-2 mb-0');
    const lockCb = el('input', 'form-check-input mt-0');
    lockCb.type = 'checkbox';
    lockCb.checked = true;
    lockCb.disabled = true;
    lockCb.setAttribute('aria-readonly', 'true');
    lockToggle.append(lockCb, el('span', 'mr-mono small fw-semibold', l.dupLockedCheck));
    locked.append(lockText, lockToggle);
    card.appendChild(locked);

    const grid = el('div', 'mr-st-dup-cfg-grid');

    // Hashing box
    const hashBox = el('div', 'mr-st-rule-box');
    hashBox.appendChild(el('h3', 'mr-st-rule-box__title', l.dupHashingTitle));

    const makeToggle = (checked, label, desc, onChange) => {
      const wrap = el('div', 'd-grid gap-1');
      const lbl = el('label', 'form-check form-switch d-flex align-items-center gap-2 mb-0');
      const cb = el('input', 'form-check-input mt-0');
      cb.type = 'checkbox';
      cb.checked = !!checked;
      cb.addEventListener('change', () => onChange(cb.checked));
      lbl.append(cb, el('span', 'small fw-semibold', label));
      wrap.appendChild(lbl);
      if (desc) wrap.appendChild(el('span', 'small text-body-secondary ps-4', desc));
      return wrap;
    };

    hashBox.appendChild(
      makeToggle(dupConfig.exactHash, l.dupExactLbl, l.dupExactDesc, (val) => {
        dupConfig.exactHash = val;
        saveDupConfig(dupConfig);
      }),
    );
    hashBox.appendChild(
      makeToggle(dupConfig.partialHash, l.dupPartialLbl, l.dupPartialDesc, (val) => {
        dupConfig.partialHash = val;
        saveDupConfig(dupConfig);
      }),
    );
    grid.appendChild(hashBox);

    // Matching & variants box
    const matchBox = el('div', 'mr-st-rule-box');
    matchBox.appendChild(el('h3', 'mr-st-rule-box__title', l.dupMatchingTitle));

    const fuzzyWrap = el('div', 'd-grid gap-1');
    fuzzyWrap.appendChild(el('label', 'form-label small mb-0', l.dupFuzzyLbl));
    const fuzzyRow = el('div', 'd-flex align-items-center gap-2');
    const fuzzyRange = el('input', 'form-range flex-grow-1');
    fuzzyRange.type = 'range';
    fuzzyRange.min = '50';
    fuzzyRange.max = '100';
    fuzzyRange.step = '1';
    fuzzyRange.value = String(dupConfig.fuzzyTitlePct);
    const fuzzyNum = el('input', 'form-control form-control-sm mr-mono');
    fuzzyNum.type = 'number';
    fuzzyNum.min = '50';
    fuzzyNum.max = '100';
    fuzzyNum.style.width = '76px';
    fuzzyNum.value = String(dupConfig.fuzzyTitlePct);

    const syncFuzzy = (raw) => {
      const n = Math.max(50, Math.min(100, Math.round(Number(raw) || 85)));
      fuzzyRange.value = String(n);
      fuzzyNum.value = String(n);
      dupConfig.fuzzyTitlePct = n;
      saveDupConfig(dupConfig);
    };
    fuzzyRange.addEventListener('input', () => syncFuzzy(fuzzyRange.value));
    fuzzyNum.addEventListener('change', () => syncFuzzy(fuzzyNum.value));
    fuzzyRow.append(fuzzyRange, fuzzyNum, el('span', 'mr-mono small', '%'));
    fuzzyWrap.appendChild(fuzzyRow);
    matchBox.appendChild(fuzzyWrap);

    const durWrap = el('div', 'd-grid gap-1');
    durWrap.appendChild(el('label', 'form-label small mb-0', l.dupDurationLbl));
    const durRow = el('div', 'd-flex align-items-center gap-2');
    const durIn = el('input', 'form-control form-control-sm mr-mono');
    durIn.type = 'number';
    durIn.min = '0';
    durIn.max = '600';
    durIn.style.width = '96px';
    durIn.value = String(dupConfig.durationToleranceSec);
    durIn.addEventListener('change', () => {
      const n = Math.max(0, Math.round(Number(durIn.value) || 0));
      durIn.value = String(n);
      dupConfig.durationToleranceSec = n;
      saveDupConfig(dupConfig);
    });
    durRow.append(el('span', 'mr-mono small', '±'), durIn, el('span', 'mr-mono small', 's'));
    durWrap.appendChild(durRow);
    matchBox.appendChild(durWrap);

    matchBox.appendChild(
      makeToggle(dupConfig.keepVariants, l.dupKeepVariantsLbl, null, (val) => {
        dupConfig.keepVariants = val;
        saveDupConfig(dupConfig);
      }),
    );
    matchBox.appendChild(
      makeToggle(dupConfig.ignoreSidecars, l.dupIgnoreSidecarsLbl, null, (val) => {
        dupConfig.ignoreSidecars = val;
        saveDupConfig(dupConfig);
      }),
    );
    grid.appendChild(matchBox);

    // Quarantine box
    const qBox = el('div', 'mr-st-rule-box');
    qBox.appendChild(el('h3', 'mr-st-rule-box__title', l.dupQuarantineTitle));
    qBox.appendChild(el('label', 'form-label small mb-0', l.dupQuarantineLbl));
    const qIn = el('input', 'form-control form-control-sm mr-mono');
    qIn.type = 'text';
    qIn.value = dupConfig.quarantinePath;
    qIn.addEventListener('change', () => {
      dupConfig.quarantinePath = qIn.value.trim() || DEFAULT_DUP_CONFIG.quarantinePath;
      qIn.value = dupConfig.quarantinePath;
      saveDupConfig(dupConfig);
      window.MovieRecordShell.toast(l.savedNotice, '');
    });
    qBox.appendChild(qIn);
    grid.appendChild(qBox);

    card.appendChild(grid);

    // v1.0b (proto 6.2): Quarantine & Verification Ladder
    const qSection = el('section', 'mr-st-quarantine-section');
    const qHead = el('div', 'd-flex flex-wrap align-items-center justify-content-between gap-2');
    const qHeadLeft = el('div');
    qHeadLeft.append(
      el('h3', 'mr-st-rule-box__title mb-1', 'Cuarentena y escalera de verificación'),
      el(
        'p',
        'small text-body-secondary mb-0',
        'Los pipelines automáticos nunca borran archivos. Cada nivel destructivo requiere verificación humana explícita.',
      ),
    );
    qHead.appendChild(qHeadLeft);
    qSection.appendChild(qHead);

    // Step 1: Unlock Mover a Cuarentena (1-step verification)
    const moveBox = el('div', 'mr-st-verify-box');
    const moveRow = el('div', 'd-flex flex-wrap align-items-center justify-content-between gap-2');
    const moveInfo = el('div');
    moveInfo.append(
      el('div', 'small fw-semibold', 'Nivel 1 · Mover a Cuarentena'),
      el(
        'div',
        'small text-body-secondary',
        quarantineState.moveUnlocked
          ? 'Desbloqueado para esta sesión (no borra archivos).'
          : 'Bloqueado. Requiere frase de confirmación de 1 paso.',
      ),
    );
    const moveBtn = el(
      'button',
      'btn btn-sm ' +
        (quarantineState.moveUnlocked ? 'btn-outline-success' : 'btn-outline-warning'),
      quarantineState.moveUnlocked ? 'Desbloqueado ✓' : 'Desbloquear mover a cuarentena',
    );
    moveBtn.type = 'button';
    moveBtn.addEventListener('click', () => {
      if (quarantineState.moveUnlocked) {
        quarantineState.moveUnlocked = false;
        render(main);
        return;
      }
      openQuarantineMoveModal(l, main);
    });
    moveRow.append(moveInfo, moveBtn);
    moveBox.appendChild(moveRow);
    qSection.appendChild(moveBox);

    // Step 2: Inside Quarantine — Borrado físico definitivo (triple verification)
    const delBox = el('div', 'mr-st-verify-box');
    const delRow = el('div', 'd-flex flex-wrap align-items-center justify-content-between gap-2');
    const delInfo = el('div');
    delInfo.append(
      el(
        'div',
        'small fw-semibold text-danger',
        'Nivel 2 · Borrado físico definitivo (solo Cuarentena)',
      ),
      el(
        'div',
        'small text-body-secondary',
        quarantineState.deleteUnlocked
          ? 'Desbloqueado para esta sesión. Acción irreversible.'
          : 'Bloqueado. Requiere triple verificación (CAPTCHA SVG + frase exacta + suma).',
      ),
    );
    const delBtn = el(
      'button',
      'btn btn-sm ' + (quarantineState.deleteUnlocked ? 'btn-danger' : 'btn-outline-danger'),
      quarantineState.deleteUnlocked ? 'Desbloqueado (sesión)' : 'Desbloquear borrado definitivo',
    );
    delBtn.type = 'button';
    delBtn.addEventListener('click', () => {
      if (quarantineState.deleteUnlocked) {
        quarantineState.deleteUnlocked = false;
        render(main);
        return;
      }
      openTripleDeleteModal(l, main);
    });
    delRow.append(delInfo, delBtn);
    delBox.appendChild(delRow);
    qSection.appendChild(delBox);

    card.appendChild(qSection);
    return card;
  }

  function makeOfflineCaptchaSvg(code) {
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('viewBox', '0 0 180 52');
    svg.setAttribute('class', 'mr-st-captcha-svg');
    svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', 'CAPTCHA code');

    const line1 = document.createElementNS(ns, 'line');
    line1.setAttribute('x1', '8');
    line1.setAttribute('y1', '14');
    line1.setAttribute('x2', '172');
    line1.setAttribute('y2', '38');
    line1.setAttribute('stroke', 'var(--mr-border-strong)');
    line1.setAttribute('stroke-width', '1.5');
    svg.appendChild(line1);

    const line2 = document.createElementNS(ns, 'line');
    line2.setAttribute('x1', '12');
    line2.setAttribute('y1', '42');
    line2.setAttribute('x2', '168');
    line2.setAttribute('y2', '12');
    line2.setAttribute('stroke', 'var(--mr-accent-secondary)');
    line2.setAttribute('stroke-width', '1');
    svg.appendChild(line2);

    const text = document.createElementNS(ns, 'text');
    text.setAttribute('x', '90');
    text.setAttribute('y', '34');
    text.setAttribute('text-anchor', 'middle');
    text.setAttribute('font-family', 'monospace');
    text.setAttribute('font-size', '22');
    text.setAttribute('font-weight', '700');
    text.setAttribute('letter-spacing', '6');
    text.setAttribute('fill', 'var(--mr-accent)');
    text.textContent = code;
    svg.appendChild(text);

    return svg;
  }

  function openQuarantineMoveModal(l, main) {
    const expected = 'MOVER A CUARENTENA';
    const backdrop = el('div', 'mr-st-modal-backdrop');
    const modal = el('div', 'mr-st-modal');
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');

    const head = el('div', 'mr-st-modal__head');
    head.appendChild(el('h3', 'mr-st-modal__title', 'Verificación · Mover a Cuarentena'));
    const xBtn = el('button', 'btn btn-sm btn-outline-secondary', '✕');
    xBtn.type = 'button';
    head.appendChild(xBtn);
    modal.appendChild(head);

    const body = el('div', 'mr-st-modal__body');
    body.appendChild(el('p', 'small mb-0', 'Escribe exactamente: ' + expected));
    const input = el('input', 'form-control form-control-sm mr-mono');
    input.type = 'text';
    input.placeholder = expected;
    body.appendChild(input);

    const actions = el('div', 'd-flex justify-content-end gap-2');
    const cancelBtn = el('button', 'btn btn-sm btn-outline-secondary', l.cancel);
    cancelBtn.type = 'button';
    const confirmBtn = el('button', 'btn btn-sm btn-warning', 'Confirmar desbloqueo');
    confirmBtn.type = 'button';
    confirmBtn.disabled = true;
    input.addEventListener('input', () => {
      confirmBtn.disabled = input.value.trim() !== expected;
    });
    const cleanup = () => {
      backdrop.remove();
      modal.remove();
    };
    xBtn.addEventListener('click', cleanup);
    cancelBtn.addEventListener('click', cleanup);
    backdrop.addEventListener('click', cleanup);
    confirmBtn.addEventListener('click', () => {
      quarantineState.moveUnlocked = true;
      cleanup();
      window.MovieRecordShell.toast('Mover a Cuarentena desbloqueado (sesión).', 'warn');
      render(main);
    });
    actions.append(cancelBtn, confirmBtn);
    body.appendChild(actions);
    modal.appendChild(body);
    document.body.append(backdrop, modal);
    input.focus();
  }

  function openTripleDeleteModal(l, main) {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let code = '';
    for (let i = 0; i < 6; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    const a = Math.floor(Math.random() * 8) + 2;
    const b = Math.floor(Math.random() * 8) + 2;
    const phrase = 'AUTORIZO BORRADO DEFINITIVO';

    const backdrop = el('div', 'mr-st-modal-backdrop');
    const modal = el('div', 'mr-st-modal mr-st-modal--danger');
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');

    const head = el('div', 'mr-st-modal__head');
    head.appendChild(
      el('h3', 'mr-st-modal__title text-danger', 'Triple verificación · Borrado definitivo'),
    );
    const xBtn = el('button', 'btn btn-sm btn-outline-secondary', '✕');
    xBtn.type = 'button';
    head.appendChild(xBtn);
    modal.appendChild(head);

    const body = el('div', 'mr-st-modal__body');

    // Check 1: Offline SVG CAPTCHA
    const c1 = el('div', 'mr-st-verify-box');
    c1.appendChild(el('div', 'small fw-semibold', '1. Código CAPTCHA offline'));
    c1.appendChild(makeOfflineCaptchaSvg(code));
    const captchaIn = el('input', 'form-control form-control-sm mr-mono');
    captchaIn.type = 'text';
    captchaIn.placeholder = 'Introduce el código SVG';
    c1.appendChild(captchaIn);

    // Check 2: Exact phrase
    const c2 = el('div', 'mr-st-verify-box');
    c2.appendChild(el('div', 'small fw-semibold', '2. Frase exacta: ' + phrase));
    const phraseIn = el('input', 'form-control form-control-sm mr-mono');
    phraseIn.type = 'text';
    phraseIn.placeholder = phrase;
    c2.appendChild(phraseIn);

    // Check 3: Arithmetic sum
    const c3 = el('div', 'mr-st-verify-box');
    c3.appendChild(
      el('div', 'small fw-semibold', '3. Suma de control: ¿cuánto es ' + a + ' + ' + b + '?'),
    );
    const sumIn = el('input', 'form-control form-control-sm mr-mono');
    sumIn.type = 'number';
    sumIn.placeholder = 'Resultado';
    c3.appendChild(sumIn);

    const actions = el('div', 'd-flex justify-content-end gap-2');
    const cancelBtn = el('button', 'btn btn-sm btn-outline-secondary', l.cancel);
    cancelBtn.type = 'button';
    const confirmBtn = el('button', 'btn btn-sm btn-danger', 'Desbloquear borrado físico');
    confirmBtn.type = 'button';
    confirmBtn.disabled = true;

    const validate = () => {
      const ok1 = captchaIn.value.trim().toUpperCase() === code;
      const ok2 = phraseIn.value.trim() === phrase;
      const ok3 = Number(sumIn.value.trim()) === a + b;
      confirmBtn.disabled = !(ok1 && ok2 && ok3);
    };
    captchaIn.addEventListener('input', validate);
    phraseIn.addEventListener('input', validate);
    sumIn.addEventListener('input', validate);

    const cleanup = () => {
      backdrop.remove();
      modal.remove();
    };
    xBtn.addEventListener('click', cleanup);
    cancelBtn.addEventListener('click', cleanup);
    backdrop.addEventListener('click', cleanup);
    confirmBtn.addEventListener('click', () => {
      quarantineState.deleteUnlocked = true;
      cleanup();
      window.MovieRecordShell.toast('Borrado físico definitivo desbloqueado (sesión).', 'error');
      render(main);
    });

    actions.append(cancelBtn, confirmBtn);
    body.append(c1, c2, c3, actions);
    modal.appendChild(body);
    document.body.append(backdrop, modal);
    captchaIn.focus();
  }

  /* ---------------- Hub Tab 5: Storage Jobs Queue ---------------- */

  function renderJobsTab(l) {
    const card = el('section', 'mr-st-card');
    const head = el('div', 'mr-st-card__head');
    const hLeft = el('div');
    hLeft.append(el('h2', 'mr-st-card__title', l.jobsStepTitle));
    hLeft.append(el('p', 'small text-body-secondary mb-0', l.jobsStepSub));
    const consoleLink = el('a', 'btn btn-sm btn-primary', l.openJobsConsole);
    consoleLink.href = 'jobs.html?type=storage';
    head.append(hLeft, consoleLink);
    card.appendChild(head);

    const storageJobs = window.MovieRecordShell.jobs
      .list()
      .filter((j) => String(j.type || '').startsWith('STORAGE_'));

    if (!storageJobs.length) {
      card.appendChild(el('p', 'text-body-secondary mb-0', l.noStorageJobs));
    } else {
      const list = el('div', 'mr-st-jobs-mini');
      storageJobs.slice(0, 8).forEach((j) => {
        const a = el('a', 'mr-st-job-mini');
        a.href = 'jobs.html?type=storage&job=' + encodeURIComponent(j.id);
        const top = el('div', 'mr-st-job-mini__top');
        top.append(
          el('span', 'mr-mono fw-semibold small', j.id + ' · ' + j.title),
          el(
            'span',
            'mr-st-pill',
            (j.status || 'queued') + ' · ' + (Number(j.progress) || 0) + '%',
          ),
        );
        const prog = el('div', 'progress');
        const bar = el(
          'div',
          'progress-bar ' +
            (j.status === 'done'
              ? 'mr-st-prog-bar--success'
              : j.status === 'error'
                ? 'mr-st-prog-bar--error'
                : j.status === 'review' || j.status === 'paused'
                  ? 'mr-st-prog-bar--warn'
                  : 'mr-st-prog-bar--accent'),
        );
        bar.style.width = Math.max(0, Math.min(100, Number(j.progress) || 0)) + '%';
        prog.appendChild(bar);
        a.append(top, prog);
        list.appendChild(a);
      });
      card.appendChild(list);
    }

    return card;
  }

  /* ---------------- Wizard Step 1: Selection & Scan ---------------- */

  function renderScanStep(l, main) {
    const card = el('section', 'mr-st-card');
    const head = el('div', 'mr-st-card__head');
    const hLeft = el('div');
    hLeft.append(el('h2', 'mr-st-card__title', l.scanTitle));
    hLeft.append(el('p', 'small text-body-secondary mb-0', l.scanSub));
    head.appendChild(hLeft);
    card.appendChild(head);

    if (flow.lastScanJobId) {
      const callout = el('div', 'mr-st-callout mr-st-callout--ok');
      callout.appendChild(el('span', 'mr-mono', l.scanCreated + flow.lastScanJobId));
      const jump = el('a', 'btn btn-sm btn-outline-success', l.jumpToJob);
      jump.href = 'jobs.html?type=storage&job=' + encodeURIComponent(flow.lastScanJobId);
      callout.appendChild(jump);
      card.appendChild(callout);
    }

    const grid = el('div', 'mr-st-scan-grid');

    // Target units
    const uBox = el('div', 'mr-st-rule-box');
    uBox.appendChild(el('h3', 'mr-st-rule-box__title', l.targetUnits));
    const uList = el('div', 'mr-st-unit-pick');
    units.forEach((u) => {
      const disabled = u.status === 'offline';
      const checked = !disabled && scanState.selectedUnits.includes(u.id);
      const row = el(
        'label',
        'mr-st-unit-pick-row' + (checked ? ' is-selected' : '') + (disabled ? ' is-disabled' : ''),
      );
      const left = el('div', 'd-flex align-items-center gap-2');
      const cb = el('input', 'form-check-input mt-0');
      cb.type = 'checkbox';
      cb.disabled = disabled;
      cb.checked = checked;
      cb.addEventListener('change', () => {
        if (cb.checked) {
          if (!scanState.selectedUnits.includes(u.id)) scanState.selectedUnits.push(u.id);
        } else {
          scanState.selectedUnits = scanState.selectedUnits.filter((id) => id !== u.id);
        }
        render(main);
      });
      left.append(cb, el('span', 'mr-mono small fw-semibold', u.name));
      row.append(
        left,
        el(
          'span',
          'mr-st-pill ' + (disabled ? 'mr-st-pill--error' : 'mr-st-pill--ok'),
          disabled ? l.statusOffline : l.statusOnline,
        ),
      );
      uList.appendChild(row);
    });
    uBox.appendChild(uList);
    grid.appendChild(uBox);

    // Scope & deep inspection
    const sBox = el('div', 'mr-st-rule-box');
    sBox.appendChild(el('h3', 'mr-st-rule-box__title', l.scopeTitle));
    [
      ['full', l.scopeFull],
      ['partial', l.scopePartial],
      ['new', l.scopeNew],
      ['subpath', l.scopeSubpath],
    ].forEach(([val, txt]) => {
      const lbl = el('label', 'form-check d-flex align-items-center gap-2');
      const r = el('input', 'form-check-input mt-0');
      r.type = 'radio';
      r.name = 'mr-scan-scope';
      r.checked = scanState.scope === val;
      r.addEventListener('change', () => {
        scanState.scope = val;
        render(main);
      });
      lbl.append(r, el('span', 'small', txt));
      sBox.appendChild(lbl);
    });
    if (scanState.scope === 'subpath') {
      const spIn = el('input', 'form-control form-control-sm mr-mono');
      spIn.type = 'text';
      spIn.placeholder = l.subpathPlaceholder;
      spIn.value = scanState.subpath;
      spIn.addEventListener('input', () => {
        scanState.subpath = spIn.value;
      });
      sBox.appendChild(spIn);
    }

    sBox.appendChild(el('h3', 'mr-st-rule-box__title mt-2', l.deepTitle));
    [
      ['ffprobe', l.ffprobeLbl],
      ['mediainfo', l.mediainfoLbl],
    ].forEach(([k, txt]) => {
      const lbl = el('label', 'form-check form-switch d-flex align-items-center gap-2');
      const cb = el('input', 'form-check-input mt-0');
      cb.type = 'checkbox';
      cb.checked = !!scanState[k];
      cb.addEventListener('change', () => {
        scanState[k] = cb.checked;
      });
      lbl.append(cb, el('span', 'small', txt));
      sBox.appendChild(lbl);
    });
    grid.appendChild(sBox);

    // Content types (integrated with mr.proto.masters when present)
    const cBox = el('div', 'mr-st-rule-box');
    cBox.appendChild(el('h3', 'mr-st-rule-box__title', l.contentTitle));
    getScanContentTypes(l).forEach(({ key, label }) => {
      const lbl = el('label', 'form-check d-flex align-items-center gap-2');
      const cb = el('input', 'form-check-input mt-0');
      cb.type = 'checkbox';
      cb.checked = scanState.contentTypes[key] !== false;
      cb.addEventListener('change', () => {
        scanState.contentTypes[key] = cb.checked;
      });
      lbl.append(cb, el('span', 'small', label));
      cBox.appendChild(lbl);
    });
    grid.appendChild(cBox);

    // Visual CRON scheduler
    const schBox = el('div', 'mr-st-rule-box');
    schBox.appendChild(el('h3', 'mr-st-rule-box__title', l.schedTitle));
    const freqRow = el('div', 'd-flex flex-wrap gap-1');
    [
      ['manual', l.freqManual],
      ['daily', l.freqDaily],
      ['weekly', l.freqWeekly],
      ['monthly', l.freqMonthly],
    ].forEach(([val, txt]) => {
      const b = el(
        'button',
        'btn btn-sm ' + (scanState.cronFreq === val ? 'btn-primary' : 'btn-outline-secondary'),
        txt,
      );
      b.type = 'button';
      b.addEventListener('click', () => {
        scanState.cronFreq = val;
        render(main);
      });
      freqRow.appendChild(b);
    });
    schBox.appendChild(freqRow);

    if (scanState.cronFreq !== 'manual') {
      const tRow = el('div', 'mr-st-form-row');
      const hIn = el('input', 'form-control form-control-sm mr-mono');
      hIn.type = 'number';
      hIn.min = '0';
      hIn.max = '23';
      hIn.value = scanState.cronHour;
      hIn.addEventListener('input', () => {
        scanState.cronHour = hIn.value;
        updateCronPreview(l);
      });
      const mIn = el('input', 'form-control form-control-sm mr-mono');
      mIn.type = 'number';
      mIn.min = '0';
      mIn.max = '59';
      mIn.value = scanState.cronMin;
      mIn.addEventListener('input', () => {
        scanState.cronMin = mIn.value;
        updateCronPreview(l);
      });
      const hWrap = el('div');
      hWrap.append(el('label', 'form-label small mb-1', l.hourLbl), hIn);
      const mWrap = el('div');
      mWrap.append(el('label', 'form-label small mb-1', l.minLbl), mIn);
      tRow.append(hWrap, mWrap);
      schBox.appendChild(tRow);
    }

    if (scanState.cronFreq === 'weekly') {
      const lang = window.MovieRecordShell.prefs.get().language;
      const dayNames = DAYS[lang] || DAYS.es;
      const pills = el('div', 'mr-st-day-pills');
      CRON_DOW.forEach((dow, idx) => {
        const active = scanState.cronDays.includes(dow);
        const dp = el('button', 'mr-st-day-pill', dayNames[idx]);
        dp.type = 'button';
        dp.setAttribute('aria-pressed', String(active));
        dp.addEventListener('click', () => {
          if (active) {
            if (scanState.cronDays.length > 1) {
              scanState.cronDays = scanState.cronDays.filter((x) => x !== dow);
            }
          } else {
            scanState.cronDays.push(dow);
          }
          render(main);
        });
        pills.appendChild(dp);
      });
      schBox.appendChild(pills);
    }

    if (scanState.cronFreq === 'monthly') {
      const domIn = el('input', 'form-control form-control-sm mr-mono');
      domIn.type = 'number';
      domIn.min = '1';
      domIn.max = '28';
      domIn.value = scanState.cronDom;
      domIn.addEventListener('input', () => {
        scanState.cronDom = domIn.value;
        updateCronPreview(l);
      });
      const dWrap = el('div');
      dWrap.append(el('label', 'form-label small mb-1', l.domLbl), domIn);
      schBox.appendChild(dWrap);
    }

    const preview = el('div', 'mr-st-cron-preview');
    const sumEl = el('span', 'small', buildCronSummary(l));
    sumEl.id = 'mr-st-cron-summary';
    const exprEl = el('code', 'mr-st-cron-expr', 'CRON: ' + buildCronExpression());
    exprEl.id = 'mr-st-cron-expr';
    preview.append(sumEl, exprEl);
    schBox.appendChild(preview);
    grid.appendChild(schBox);

    card.appendChild(grid);

    // Multi-select Folder Tree Picker across registered roots
    const treeBox = el('div', 'mr-st-rule-box');
    const treeHead = el('div', 'mr-st-rule-box__head');
    const treeLeft = el('div');
    treeLeft.append(el('h3', 'mr-st-rule-box__title', l.folderTreeLbl));
    treeLeft.append(el('p', 'small text-body-secondary mb-0', l.folderTreeHint));
    const treeCountPill = el(
      'span',
      'mr-st-pill ' + (scanState.selectedPaths.length ? 'mr-st-pill--info' : ''),
      l.folderTreeSelected(scanState.selectedPaths.length),
    );
    treeCountPill.id = 'mr-st-folder-count';
    treeHead.append(treeLeft, treeCountPill);
    treeBox.appendChild(treeHead);

    const pickerSlot = el('div', 'mr-st-folder-picker-slot');
    if (
      window.MovieRecordFolderTreePicker &&
      typeof window.MovieRecordFolderTreePicker.render === 'function'
    ) {
      window.MovieRecordFolderTreePicker.render(pickerSlot, {
        tree: store().getTree(),
        selectedPaths: scanState.selectedPaths,
        onChange(paths) {
          scanState.selectedPaths = Array.isArray(paths) ? paths.slice() : [];
          const pill = document.getElementById('mr-st-folder-count');
          if (pill) {
            pill.textContent = l.folderTreeSelected(scanState.selectedPaths.length);
            pill.className =
              'mr-st-pill ' + (scanState.selectedPaths.length ? 'mr-st-pill--info' : '');
          }
        },
      });
    } else {
      pickerSlot.appendChild(el('p', 'small text-body-secondary mb-0', l.folderTreeUnavailable));
    }
    treeBox.appendChild(pickerSlot);
    card.appendChild(treeBox);

    card.appendChild(
      buildWizardFooter(l, main, {
        nextLabel: l.runScan,
        onNext: () => launchScanJob(l, main),
      }),
    );

    return card;
  }

  function updateCronPreview(l) {
    const s = document.getElementById('mr-st-cron-summary');
    const e = document.getElementById('mr-st-cron-expr');
    if (s) s.textContent = buildCronSummary(l);
    if (e) e.textContent = 'CRON: ' + buildCronExpression();
  }

  function launchScanJob(l, main) {
    const picked = units.filter(
      (u) => u.status === 'online' && scanState.selectedUnits.includes(u.id),
    );
    if (!picked.length) {
      window.MovieRecordShell.toast(l.selectOneUnit, 'warn');
      return;
    }
    const perUnit = picked.map((u, idx) => {
      const tot = Math.max(80, u.fileCount || 180 + idx * 60);
      return {
        unit: u.name,
        progress: 12 + idx * 4,
        itemsDone: Math.round(tot * 0.12),
        itemsTotal: tot,
        status: 'running',
        speed: 140 - idx * 18 + ' files/s',
      };
    });
    const totalItems = perUnit.reduce((s, p) => s + p.itemsTotal, 0);
    const job = window.MovieRecordShell.jobs.add({
      type: 'STORAGE_SCAN',
      title: 'Escaneo ' + scanState.scope + ' · ' + picked.map((u) => u.name).join(', '),
      source:
        picked.map((u) => u.path).join(' + ') +
        (scanState.cronFreq !== 'manual' ? ' · CRON ' + buildCronExpression() : ''),
      status: 'running',
      progress: 10,
      stage: 1,
      itemsTotal: totalItems,
      itemsDone: Math.round(totalItems * 0.1),
      ffprobe: scanState.ffprobe,
      mediainfo: scanState.mediainfo,
      contentTypes: Object.assign({}, scanState.contentTypes),
      unitProgress: perUnit,
      logs: [
        '[' +
          new Date().toISOString().slice(11, 19) +
          '] INFO  Queued parallel scan on ' +
          picked.length +
          ' unit(s)',
        '[' +
          new Date().toISOString().slice(11, 19) +
          '] INFO  Scope=' +
          scanState.scope +
          ' ffprobe=' +
          scanState.ffprobe +
          ' mediainfo=' +
          scanState.mediainfo,
      ],
    });
    flow.lastScanJobId = job.id;
    flow.completed.scan = true;
    saveFlow();
    window.MovieRecordShell.toast(l.scanCreated + job.id, '');
    navigateWizardStep('rules', main);
  }

  /* ---------------- Wizard Step 2: Run Rules (Inherited / Override) ---------------- */

  function renderRuleBadge(overridden, key, l, main) {
    const grp = el('div', 'd-flex align-items-center gap-1');
    grp.appendChild(
      el(
        'span',
        'mr-st-pill ' + (overridden ? 'mr-st-pill--override' : 'mr-st-pill--info'),
        overridden ? l.overrideBadge : l.inheritedBadge,
      ),
    );
    if (overridden) {
      const rb = el('button', 'btn btn-sm btn-outline-secondary py-0 px-1', l.resetToGlobal);
      rb.type = 'button';
      rb.addEventListener('click', () => {
        resetRunOverride(key);
        render(main);
      });
      grp.appendChild(rb);
    }
    return grp;
  }

  function renderWizardRulesStep(l, main) {
    const card = el('section', 'mr-st-card');
    const head = el('div', 'mr-st-card__head');
    const hLeft = el('div');
    hLeft.append(el('h2', 'mr-st-card__title', l.rulesTitle));
    hLeft.append(el('p', 'small text-body-secondary mb-0', l.rulesSub));
    const gLink = el('button', 'btn btn-sm btn-outline-secondary', l.editGlobalLink);
    gLink.type = 'button';
    gLink.addEventListener('click', () => openConfigModal('global-rules', main));
    head.append(hLeft, gLink);
    card.appendChild(head);

    const rulesGrid = el('div', 'mr-st-rules-grid');

    // Layout & toggles
    const effLayout = effectiveRule('layout');
    const effEs = effectiveRule('esTitles');
    const effTech = effectiveRule('keepTech');
    const bLayout = el(
      'div',
      'mr-st-rule-box' +
        (effLayout.overridden || effEs.overridden || effTech.overridden
          ? ' mr-st-rule-box--override'
          : ''),
    );
    const blHead = el('div', 'mr-st-rule-box__head');
    blHead.append(
      el('h3', 'mr-st-rule-box__title', l.layoutLbl),
      renderRuleBadge(effLayout.overridden, 'layout', l, main),
    );
    bLayout.appendChild(blHead);
    [
      ['work', l.layoutWork],
      ['flat', l.layoutFlat],
    ].forEach(([v, txt]) => {
      const lbl = el('label', 'form-check d-flex align-items-center gap-2');
      const r = el('input', 'form-check-input mt-0');
      r.type = 'radio';
      r.name = 'mr-run-layout';
      r.checked = effLayout.value === v;
      r.addEventListener('change', () => {
        setRunOverride('layout', v);
        render(main);
      });
      lbl.append(r, el('span', 'small', txt));
      bLayout.appendChild(lbl);
    });

    const esRow = el('div', 'd-flex align-items-center justify-content-between gap-2 pt-1');
    const esLbl = el('label', 'form-check form-switch d-flex align-items-center gap-2 mb-0');
    const esCb = el('input', 'form-check-input mt-0');
    esCb.type = 'checkbox';
    esCb.checked = !!effEs.value;
    esCb.addEventListener('change', () => {
      setRunOverride('esTitles', esCb.checked);
      render(main);
    });
    esLbl.append(esCb, el('span', 'small', l.esTitlesLbl));
    esRow.append(esLbl, renderRuleBadge(effEs.overridden, 'esTitles', l, main));
    bLayout.appendChild(esRow);

    const tcRow = el('div', 'd-flex align-items-center justify-content-between gap-2');
    const tcLbl = el('label', 'form-check form-switch d-flex align-items-center gap-2 mb-0');
    const tcCb = el('input', 'form-check-input mt-0');
    tcCb.type = 'checkbox';
    tcCb.checked = !!effTech.value;
    tcCb.addEventListener('change', () => {
      setRunOverride('keepTech', tcCb.checked);
      render(main);
    });
    tcLbl.append(tcCb, el('span', 'small', l.keepTechLbl));
    tcRow.append(tcLbl, renderRuleBadge(effTech.overridden, 'keepTech', l, main));
    bLayout.appendChild(tcRow);
    rulesGrid.appendChild(bLayout);

    // Audio template & sidecars
    const effAudio = effectiveRule('audioTemplate');
    const effSide = effectiveRule('sidecarPolicy');
    const bMeta = el(
      'div',
      'mr-st-rule-box' +
        (effAudio.overridden || effSide.overridden ? ' mr-st-rule-box--override' : ''),
    );
    const baHead = el('div', 'mr-st-rule-box__head');
    baHead.append(
      el('h3', 'mr-st-rule-box__title', l.audioTplLbl),
      renderRuleBadge(effAudio.overridden, 'audioTemplate', l, main),
    );
    bMeta.appendChild(baHead);
    const aIn = el('input', 'form-control form-control-sm mr-mono');
    aIn.type = 'text';
    aIn.value = effAudio.value;
    aIn.addEventListener('change', () => {
      setRunOverride('audioTemplate', aIn.value.trim() || globalRules.audioTemplate);
      render(main);
    });
    bMeta.appendChild(aIn);

    const bsHead = el('div', 'mr-st-rule-box__head pt-2');
    bsHead.append(
      el('h3', 'mr-st-rule-box__title', l.sidecarLbl),
      renderRuleBadge(effSide.overridden, 'sidecarPolicy', l, main),
    );
    bMeta.appendChild(bsHead);
    const sSel = el('select', 'form-select form-select-sm');
    [
      ['move', l.sidecarMove],
      ['review', l.sidecarReview],
      ['leave', l.sidecarLeave],
    ].forEach(([v, txt]) => {
      const o = el('option', '', txt);
      o.value = v;
      if (effSide.value === v) o.selected = true;
      sSel.appendChild(o);
    });
    sSel.addEventListener('change', () => {
      setRunOverride('sidecarPolicy', sSel.value);
      render(main);
    });
    bMeta.appendChild(sSel);
    rulesGrid.appendChild(bMeta);

    // Pinned aliases & Exclusions chips
    const effAlias = effectiveRule('pinnedAliases');
    const aliasBox = makeChipBox(
      l.pinnedTitle,
      l.aliasPh,
      effAlias.value,
      renderRuleBadge(effAlias.overridden, 'pinnedAliases', l, main),
      (next) => {
        setRunOverride('pinnedAliases', next);
        render(main);
      },
    );
    if (effAlias.overridden) aliasBox.classList.add('mr-st-rule-box--override');
    rulesGrid.appendChild(aliasBox);

    const effExcl = effectiveRule('exclusions');
    const exclBox = makeChipBox(
      l.exclTitle,
      l.exclPh,
      effExcl.value,
      renderRuleBadge(effExcl.overridden, 'exclusions', l, main),
      (next) => {
        setRunOverride('exclusions', next);
        render(main);
      },
    );
    if (effExcl.overridden) exclBox.classList.add('mr-st-rule-box--override');
    rulesGrid.appendChild(exclBox);

    card.appendChild(rulesGrid);
    card.appendChild(renderRuleChainEditor(l, main));
    card.appendChild(
      buildWizardFooter(l, main, {
        onNext: () => {
          flow.completed.rules = true;
          saveFlow();
          navigateWizardStep('suggestions', main);
        },
      }),
    );
    return card;
  }

  /* ---------------- Wizard Step 3: Suggestions Inbox & Duplicates ---------------- */

  function renderSuggestionsAndDupsStep(l, main) {
    const card = el('section', 'mr-st-card');
    const head = el('div', 'mr-st-card__head');
    const hLeft = el('div');
    hLeft.append(el('h2', 'mr-st-card__title', l.sugDupTitle));
    hLeft.append(el('p', 'small text-body-secondary mb-0', l.sugDupSub));
    head.appendChild(hLeft);
    card.appendChild(head);

    // Suggestions Inbox
    const inboxHead = el('div', 'mr-st-card__head');
    inboxHead.appendChild(el('h3', 'mr-st-section-title border-0 pt-0 m-0', l.inboxTitle));
    const bulkGrp = el('div', 'd-flex flex-wrap gap-2');
    const bDet = el('button', 'btn btn-sm btn-outline-success', l.bulkApproveDet);
    bDet.type = 'button';
    bDet.addEventListener('click', () => {
      flow.suggestions.forEach((s) => {
        if (s.source === 'server' && s.status === 'pending') s.status = 'approved';
      });
      saveFlow();
      window.MovieRecordShell.toast(l.bulkDone, '');
      render(main);
    });
    const bAi = el('button', 'btn btn-sm btn-outline-warning', l.bulkDeferAi);
    bAi.type = 'button';
    bAi.addEventListener('click', () => {
      flow.suggestions.forEach((s) => {
        if (s.source === 'ai' && s.status === 'pending') s.status = 'deferred';
      });
      saveFlow();
      window.MovieRecordShell.toast(l.bulkDone, 'warn');
      render(main);
    });
    bulkGrp.append(bDet, bAi);
    inboxHead.appendChild(bulkGrp);
    card.appendChild(inboxHead);

    const sList = el('div', 'mr-st-group-list');
    flow.suggestions.forEach((s) => {
      const sc = el(
        'div',
        'mr-st-suggestion-card' +
          (s.source === 'ai' ? ' mr-st-suggestion-card--ai' : '') +
          (s.status === 'approved' ? ' mr-st-suggestion-card--approved' : '') +
          (s.status === 'rejected' ? ' mr-st-suggestion-card--rejected' : ''),
      );
      const top = el('div', 'd-flex flex-wrap align-items-center justify-content-between gap-2');
      const tLeft = el('div', 'd-flex flex-wrap align-items-center gap-2');
      tLeft.appendChild(
        el(
          'span',
          'mr-st-pill ' + (s.source === 'ai' ? 'mr-st-pill--untrusted' : 'mr-st-pill--info'),
          s.source === 'ai' ? l.aiBadge : l.serverBadge,
        ),
      );
      tLeft.appendChild(el('strong', 'small', s.title));
      top.appendChild(tLeft);
      top.appendChild(
        el(
          'span',
          'mr-st-pill ' +
            (s.status === 'approved'
              ? 'mr-st-pill--ok'
              : s.status === 'rejected'
                ? 'mr-st-pill--error'
                : s.status === 'deferred'
                  ? 'mr-st-pill--warn'
                  : ''),
          s.status === 'approved'
            ? l.stApproved
            : s.status === 'rejected'
              ? l.stRejected
              : s.status === 'deferred'
                ? l.stDeferred
                : l.stPending,
        ),
      );
      sc.appendChild(top);

      const diff = el('div', 'mr-st-group__files');
      diff.append(
        el('div', 'mr-st-diff-old', '− ' + s.from),
        el('div', 'mr-st-diff-new', '+ ' + s.to),
      );
      sc.appendChild(diff);
      sc.appendChild(el('div', 'small text-body-secondary', s.note));

      if (editingSuggestionId === s.id) {
        const editRow = el('div', 'd-flex flex-wrap gap-2');
        const eIn = el('input', 'form-control form-control-sm mr-mono flex-grow-1');
        eIn.type = 'text';
        eIn.value = s.to;
        const sv = el('button', 'btn btn-sm btn-primary', l.saveEdit);
        sv.type = 'button';
        sv.addEventListener('click', () => {
          s.to = eIn.value.trim() || s.to;
          s.status = 'approved';
          editingSuggestionId = null;
          saveFlow();
          render(main);
        });
        const cn = el('button', 'btn btn-sm btn-outline-secondary', l.cancel);
        cn.type = 'button';
        cn.addEventListener('click', () => {
          editingSuggestionId = null;
          render(main);
        });
        editRow.append(eIn, sv, cn);
        sc.appendChild(editRow);
      } else {
        const acts = el('div', 'mr-st-group__actions');
        const bApp = el('button', 'btn btn-sm btn-outline-success', l.approve);
        bApp.type = 'button';
        bApp.addEventListener('click', () => {
          s.status = 'approved';
          saveFlow();
          render(main);
        });
        const bRej = el('button', 'btn btn-sm btn-outline-danger', l.reject);
        bRej.type = 'button';
        bRej.addEventListener('click', () => {
          s.status = 'rejected';
          saveFlow();
          render(main);
        });
        const bEd = el('button', 'btn btn-sm btn-outline-secondary', l.edit);
        bEd.type = 'button';
        bEd.addEventListener('click', () => {
          editingSuggestionId = s.id;
          render(main);
        });
        const bDef = el('button', 'btn btn-sm btn-outline-warning', l.defer);
        bDef.type = 'button';
        bDef.addEventListener('click', () => {
          s.status = 'deferred';
          saveFlow();
          render(main);
        });
        acts.append(bApp, bRej, bEd, bDef);
        sc.appendChild(acts);
      }
      sList.appendChild(sc);
    });
    card.appendChild(sList);

    // Duplicates & Collisions
    card.appendChild(el('h3', 'mr-st-section-title', l.dupsSectionTitle));
    card.appendChild(el('div', 'mr-st-callout mr-st-callout--warn', l.safetyBanner));

    const gList = el('div', 'mr-st-group-list');
    flow.duplicates.forEach((d) => {
      const done = d.resolution !== 'pending';
      const grp = el(
        'div',
        'mr-st-group' +
          (d.kind === 'exact' ? ' mr-st-group--exact' : '') +
          (done ? ' mr-st-group--done' : ''),
      );
      const top = el('div', 'd-flex flex-wrap align-items-center justify-content-between gap-2');
      const left = el('div', 'd-flex flex-wrap align-items-center gap-2');
      left.appendChild(
        el(
          'span',
          'mr-st-pill ' +
            (d.kind === 'exact'
              ? 'mr-st-pill--warn'
              : d.kind === 'collision'
                ? 'mr-st-pill--error'
                : 'mr-st-pill--info'),
          d.kind === 'exact'
            ? l.exactBadge
            : d.kind === 'collision'
              ? l.collisionBadge
              : l.probableBadge,
        ),
      );
      left.appendChild(el('strong', 'small', d.label));
      top.append(left, el('span', 'mr-st-pill', d.size));
      grp.appendChild(top);

      const fBox = el('div', 'mr-st-group__files');
      d.files.forEach((fp) => fBox.appendChild(el('div', '', fp)));
      grp.appendChild(fBox);

      const acts = el('div', 'mr-st-group__actions');
      [
        ['keepBoth', l.keepBoth, 'btn-outline-info'],
        ['quarantine', l.quarantine, 'btn-outline-warning'],
        ['resolved', l.resolve, 'btn-outline-success'],
      ].forEach(([val, txt, cls]) => {
        const b = el('button', 'btn btn-sm ' + (d.resolution === val ? 'btn-primary' : cls), txt);
        b.type = 'button';
        b.addEventListener('click', () => {
          d.resolution = val;
          saveFlow();
          render(main);
        });
        acts.appendChild(b);
      });
      if (done) {
        const rb = el('button', 'btn btn-sm btn-outline-secondary ms-auto', l.reset);
        rb.type = 'button';
        rb.addEventListener('click', () => {
          d.resolution = 'pending';
          saveFlow();
          render(main);
        });
        acts.appendChild(rb);
      }
      grp.appendChild(acts);
      gList.appendChild(grp);
    });
    card.appendChild(gList);

    card.appendChild(
      buildWizardFooter(l, main, {
        onNext: () => {
          flow.completed.suggestions = true;
          saveFlow();
          navigateWizardStep('plan', main);
        },
      }),
    );
    return card;
  }

  /* ---------------- Wizard Step 4: Before -> After Plan & Launch ---------------- */

  function buildPlanRows(l) {
    const effLayout = effectiveRule('layout');
    const effExcl = effectiveRule('exclusions');
    const exclList = Array.isArray(effExcl.value) ? effExcl.value : [];
    const rows = [];

    flow.suggestions.forEach((s) => {
      if (s.status === 'rejected') return;
      const isExcluded = exclList.some((pat) => {
        const clean = String(pat).replace(/\*/g, '').toLowerCase();
        return clean && s.from.toLowerCase().includes(clean);
      });
      const safety = isExcluded ? 'excluded' : s.status === 'approved' ? 'ready' : 'blocked';
      const origin =
        s.source === 'ai'
          ? l.originAi
          : s.status === 'approved'
            ? l.originServer
            : effLayout.overridden
              ? l.originRun
              : l.originGlobal;
      rows.push({
        id: s.id,
        before: s.from,
        after: isExcluded ? '—' : s.to,
        origin,
        safety,
      });
    });

    flow.duplicates.forEach((d) => {
      if (d.resolution === 'quarantine') {
        const base = dupConfig.quarantinePath.replace(/\/+$/, '');
        rows.push({
          id: d.id,
          before: d.files[1] || d.files[0],
          after: base + '/' + (d.files[1] || d.files[0]).split(/[\\/]/).pop(),
          origin: effLayout.overridden ? l.originRun : l.originGlobal,
          safety: 'quarantine',
        });
      }
    });

    return rows;
  }

  function renderPlanStep(l, main) {
    const card = el('section', 'mr-st-card');
    const head = el('div', 'mr-st-card__head');
    const hLeft = el('div');
    hLeft.append(el('h2', 'mr-st-card__title', l.planTitle));
    hLeft.append(el('p', 'small text-body-secondary mb-0', l.planSub));
    head.appendChild(hLeft);
    card.appendChild(head);

    card.appendChild(el('div', 'mr-st-callout mr-st-callout--warn', l.safetyBanner));

    const planRows = buildPlanRows(l);
    const counts = {
      ready: planRows.filter((r) => r.safety === 'ready').length,
      blocked: planRows.filter((r) => r.safety === 'blocked').length,
      excluded: planRows.filter((r) => r.safety === 'excluded').length,
      quarantine: planRows.filter((r) => r.safety === 'quarantine').length,
    };

    const strip = el('div', 'mr-st-summary-strip');
    strip.append(
      el('span', '', l.opsLbl + ' ' + planRows.length),
      el('span', 'text-success', l.readyLbl + ' ' + counts.ready),
      el('span', 'text-danger', l.blockedLbl + ' ' + counts.blocked),
      el('span', 'text-body-secondary', l.excludedLbl + ' ' + counts.excluded),
      el('span', 'text-warning', l.quarLbl + ' ' + counts.quarantine),
    );
    card.appendChild(strip);

    const gridWrap = el('div');
    card.appendChild(gridWrap);
    window.MovieRecordDataGrid.create(gridWrap, {
      rows: planRows,
      pageSize: 10,
      showSearch: false,
      getRowId: (r) => r.id,
      columns: [
        {
          key: 'before',
          label: l.colBefore,
          render: (r) => el('span', 'mr-st-diff-old', r.before),
        },
        {
          key: 'after',
          label: l.colAfter,
          render: (r) =>
            el('span', r.safety === 'blocked' ? 'mr-st-diff-blocked' : 'mr-st-diff-new', r.after),
        },
        {
          key: 'origin',
          label: l.colOrigin,
          render: (r) => el('span', 'mr-st-pill mr-st-pill--info', r.origin),
        },
        {
          key: 'safety',
          label: l.colSafety,
          render: (r) =>
            el(
              'span',
              'mr-st-pill ' +
                (r.safety === 'ready'
                  ? 'mr-st-pill--ok'
                  : r.safety === 'quarantine'
                    ? 'mr-st-pill--warn'
                    : r.safety === 'blocked'
                      ? 'mr-st-pill--error'
                      : ''),
              r.safety === 'ready'
                ? l.safeReady
                : r.safety === 'quarantine'
                  ? l.safeQuarantine
                  : r.safety === 'blocked'
                    ? l.safeBlocked
                    : l.safeExcluded,
            ),
        },
      ],
    });

    card.appendChild(
      buildWizardFooter(l, main, {
        nextLabel: l.launchNormalize,
        nextClass: 'btn-success',
        onNext: () => {
          const job = window.MovieRecordShell.jobs.add({
            type: 'STORAGE_NORMALIZE',
            title:
              'Normalización · ' + counts.ready + ' ops (' + counts.quarantine + ' cuarentena)',
            source: 'Plan v5.1 · Global + Overrides',
            status: 'running',
            progress: 8,
            stage: 2,
            itemsTotal: Math.max(1, planRows.length),
            itemsDone: 0,
            warnings: counts.blocked + counts.quarantine,
            errors: 0,
            logs: [
              '[' +
                new Date().toISOString().slice(11, 19) +
                '] INFO  Approved plan queued (' +
                planRows.length +
                ' ops)',
              '[' +
                new Date().toISOString().slice(11, 19) +
                '] INFO  Pipeline: Staging -> Verify (SHA-256) -> Journal',
            ],
          });
          flow.completed.plan = true;
          saveFlow();
          window.MovieRecordShell.toast(l.normCreated + job.id, '');
          window.location.href = 'jobs.html?type=storage&job=' + encodeURIComponent(job.id);
        },
      }),
    );

    return card;
  }

  /* ---------------- Main Render ---------------- */

  function renderHub(l, main) {
    const wrapper = el('div', 'mr-st-flow');

    // Open horizontal role="tablist" bar (zero locks, direct click access)
    const tablist = el('div', 'mr-st-hub-tabs');
    tablist.setAttribute('role', 'tablist');
    tablist.setAttribute('aria-label', l.title);

    const tabDefs = [
      { id: 'units', label: l.tabUnits },
      { id: 'explorer', label: l.tabExplorer },
      { id: 'jobs', label: l.tabJobs },
    ];

    const tabButtons = [];
    tabDefs.forEach((td, idx) => {
      const selected = state.activeTab === td.id;
      const btn = el('button', 'mr-st-hub-tab');
      btn.type = 'button';
      btn.id = 'mr-st-tab-' + td.id;
      btn.setAttribute('role', 'tab');
      btn.setAttribute('aria-selected', String(selected));
      btn.setAttribute('aria-controls', 'mr-st-panel-' + td.id);
      btn.tabIndex = selected ? 0 : -1;
      btn.appendChild(document.createTextNode(td.label));
      if (td.badge) {
        btn.appendChild(el('span', 'mr-st-pill mr-st-pill--override', td.badge));
      }
      btn.addEventListener('click', () => openHubTab(td.id, main));
      btn.addEventListener('keydown', (ev) => {
        let nextIdx = -1;
        if (ev.key === 'ArrowRight') nextIdx = (idx + 1) % tabDefs.length;
        else if (ev.key === 'ArrowLeft') nextIdx = (idx - 1 + tabDefs.length) % tabDefs.length;
        else if (ev.key === 'Home') nextIdx = 0;
        else if (ev.key === 'End') nextIdx = tabDefs.length - 1;
        if (nextIdx >= 0) {
          ev.preventDefault();
          openHubTab(tabDefs[nextIdx].id, main);
          const nextEl = document.getElementById('mr-st-tab-' + tabDefs[nextIdx].id);
          if (nextEl) nextEl.focus();
        }
      });
      tabButtons.push(btn);
      tablist.appendChild(btn);
    });
    wrapper.appendChild(tablist);

    // Post-add inline banner offering immediate guided scan
    if (state.postAddUnit) {
      const added = state.postAddUnit;
      const banner = el('div', 'mr-st-post-add-banner');
      banner.setAttribute('role', 'status');
      banner.appendChild(el('span', 'fw-semibold small', l.postAddPrompt(added.name)));
      const bActs = el('div', 'd-flex flex-wrap gap-2');
      const goBtn = el('button', 'btn btn-sm btn-primary', l.postAddCta);
      goBtn.type = 'button';
      goBtn.addEventListener('click', () => launchWizard(main, added.id, 'scan'));
      const disBtn = el('button', 'btn btn-sm btn-outline-secondary', l.dismiss);
      disBtn.type = 'button';
      disBtn.addEventListener('click', () => {
        state.postAddUnit = null;
        render(main);
      });
      bActs.append(goBtn, disBtn);
      banner.appendChild(bActs);
      wrapper.appendChild(banner);
    }

    const panel = el('div');
    panel.id = 'mr-st-panel-' + state.activeTab;
    panel.setAttribute('role', 'tabpanel');
    panel.setAttribute('aria-labelledby', 'mr-st-tab-' + state.activeTab);

    if (state.activeTab === 'units') panel.appendChild(renderUnitsTab(l, main));
    else if (state.activeTab === 'explorer') panel.appendChild(renderExplorerTab(l, main));
    else panel.appendChild(renderJobsTab(l));

    wrapper.appendChild(panel);
    return wrapper;
  }

  function renderWizard(l, main) {
    if (!isWizardStepUnlocked(state.wizardStep, l)) {
      state.wizardStep = 'scan';
    }

    const panel = el('div', 'mr-st-wizard-panel');

    // Top return bar with selected units badge + back CTA
    const bar = el('div', 'mr-st-wizard-bar');
    const barLeft = el('div', 'd-flex flex-wrap align-items-center gap-2');
    barLeft.appendChild(el('span', 'small fw-semibold', l.wizardUnitsLbl));
    const selectedNames = units
      .filter((u) => u.status === 'online' && scanState.selectedUnits.includes(u.id))
      .map((u) => u.name);
    if (selectedNames.length) {
      selectedNames.forEach((n) =>
        barLeft.appendChild(el('span', 'mr-st-pill mr-st-pill--info', n)),
      );
    } else {
      barLeft.appendChild(el('span', 'mr-st-pill mr-st-pill--warn', l.wizardNoUnits));
    }

    const backBtn = el('button', 'btn btn-sm btn-outline-secondary', l.wizardBack);
    backBtn.type = 'button';
    backBtn.addEventListener('click', () => {
      state.viewMode = 'hub';
      syncUrl();
      render(main);
    });
    bar.append(barLeft, backBtn);
    panel.appendChild(bar);

    const stepperHost = el('div');
    window.MovieRecordStepper.render(stepperHost, {
      steps: getWizardStepDefinitions(l),
      activeId: state.wizardStep,
      demoFreeJump: flow.demoFreeJump,
      demoLabel: l.demoUnlock,
      onSelect: (id) => navigateWizardStep(id, main),
      onToggleDemo: (checked) => {
        flow.demoFreeJump = checked;
        saveFlow();
        render(main);
      },
    });
    panel.appendChild(stepperHost);

    if (state.wizardStep === 'scan') panel.appendChild(renderScanStep(l, main));
    else if (state.wizardStep === 'rules') panel.appendChild(renderWizardRulesStep(l, main));
    else if (state.wizardStep === 'suggestions')
      panel.appendChild(renderSuggestionsAndDupsStep(l, main));
    else panel.appendChild(renderPlanStep(l, main));

    return panel;
  }

  function render(main) {
    const l = l10n();
    main.textContent = '';

    const bc = el('nav', 'mr-breadcrumbs');
    bc.setAttribute('aria-label', 'Breadcrumb');
    const homeA = el('a', '', l.crumbHome);
    homeA.href = 'panel.html';
    bc.append(homeA, el('span', '', ' / '), el('span', '', l.crumb));
    main.appendChild(bc);

    const head = el('div', 'mr-page-head');
    const hLeft = el('div');
    hLeft.append(el('h1', 'mr-page-head__title', l.title), el('p', 'mr-page-head__sub', l.sub));
    const hRight = el('div', 'mr-st-quick-actions');

    if (state.viewMode === 'hub') {
      const qaAdd = el('button', 'btn btn-sm btn-outline-secondary', l.qaAddUnit);
      qaAdd.type = 'button';
      qaAdd.addEventListener('click', () => openUnitModal(null, main));

      const qaRules = el('button', 'btn btn-sm btn-outline-secondary', l.qaGlobalRules);
      qaRules.type = 'button';
      qaRules.addEventListener('click', () => openConfigModal('global-rules', main));

      const qaDup = el('button', 'btn btn-sm btn-outline-secondary', l.qaDupConfig);
      qaDup.type = 'button';
      qaDup.addEventListener('click', () => openConfigModal('dup-config', main));

      const qaWiz = el('button', 'btn btn-sm btn-primary', l.qaLaunchWizard);
      qaWiz.type = 'button';
      qaWiz.addEventListener('click', () => launchWizard(main, null, 'scan'));

      hRight.append(qaAdd, qaRules, qaDup, qaWiz);
    }

    head.append(hLeft, hRight);
    main.appendChild(head);

    // Admin-only UI notice (UI visibility != server authorization)
    const currentRole = window.MovieRecordShell.prefs.get().role;
    if (currentRole !== 'admin') {
      const notice = el('div', 'mr-st-admin-notice mb-3');
      notice.setAttribute('role', 'status');
      const nLeft = el('div');
      nLeft.appendChild(el('strong', 'd-block small', l.adminOnlyTitle));
      nLeft.appendChild(el('span', 'small text-body-secondary', l.adminOnlyDesc));
      const swBtn = el('button', 'btn btn-sm btn-outline-primary', l.switchAdminBtn);
      swBtn.type = 'button';
      swBtn.addEventListener('click', () => {
        window.MovieRecordShell.prefs.set({ role: 'admin' });
      });
      notice.append(nLeft, swBtn);
      main.appendChild(notice);
    }

    if (state.viewMode === 'wizard') {
      main.appendChild(renderWizard(l, main));
    } else {
      main.appendChild(renderHub(l, main));
    }

    if (state.activeModal) {
      refreshConfigModal(main);
    }
  }

  /* ---------------- Boot & Deep-Link Mapping ---------------- */

  function applyDeepLinks() {
    const params = new URLSearchParams(window.location.search);
    const qMode = params.get('mode');
    const qStep = params.get('step');
    const qTab = params.get('tab');

    if (qMode === 'wizard') {
      state.viewMode = 'wizard';
      state.wizardStep = qStep && WIZARD_STEP_IDS.includes(qStep) ? qStep : 'scan';
    } else if (qStep === 'scan' || qStep === 'plan' || qStep === 'suggestions') {
      state.viewMode = 'wizard';
      state.wizardStep = qStep;
    } else if (qStep === 'rules' || qTab === 'global-rules') {
      state.viewMode = 'hub';
      state.activeTab = 'units';
      state.activeModal = 'global-rules';
    } else if (qStep === 'dup-config' || qTab === 'dup-config') {
      state.viewMode = 'hub';
      state.activeTab = 'units';
      state.activeModal = 'dup-config';
    } else if (qStep && HUB_TABS.includes(qStep)) {
      state.viewMode = 'hub';
      state.activeTab = qStep;
    } else if (qTab && HUB_TABS.includes(qTab)) {
      state.viewMode = 'hub';
      state.activeTab = qTab;
    }

    if (state.viewMode === 'wizard') {
      const targetIdx = WIZARD_STEP_IDS.indexOf(state.wizardStep);
      for (let i = 0; i < targetIdx; i++) {
        flow.completed[WIZARD_STEP_IDS[i]] = true;
      }
      saveFlow();
    }
  }

  document.addEventListener('DOMContentLoaded', async () => {
    const res = await window.MovieRecordShell.mountShell({ page: 'storage' });
    await store().ensureRuntimeLoaded();

    units = loadUnits();
    scanState.selectedUnits = units.filter((u) => u.status === 'online').map((u) => u.id);

    applyDeepLinks();
    const initialModal = state.activeModal;
    state.activeModal = null;
    render(res.main);
    if (initialModal) {
      openConfigModal(initialModal, res.main);
    }

    window.MovieRecordShell.prefs.subscribe(() => render(res.main));
    document.addEventListener('mr:catalog-change', () => {
      if (!readJson(UNITS_KEY, null)) {
        units = loadUnits();
      }
      render(res.main);
    });
  });
})();
