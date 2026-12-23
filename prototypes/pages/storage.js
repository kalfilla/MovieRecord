/* MovieRecord Prototype Studio v4 — Storage Hub (5-Step Guided Pipeline)
 * Tab 1: Units / Drives (mr.proto.units + Register unit modal)
 * Tab 2: Scan & CRON Scheduler (multi-unit parallel scan, ffprobe/mediainfo, Audio, CRON builder)
 * Tab 3: Explorer (DataGrid table w/ drawer, inline-expandable recursive TreeSize, Baobab Heatmap)
 * Tab 4: Normalization & Duplicates (rules incl. audio template, duplicates, resolution queue)
 * Tab 5: Plan & Storage Jobs (Before -> After diff + launch STORAGE_NORMALIZE + embedded jobs list)
 *
 * Privacy invariant: NEVER inline mockdata-filesystem.json. At browser runtime only, attempt
 * fetch('/movierecord/tests/mockdata-filesystem.json'), offer local <input type="file" accept=".json">
 * triggered by a real <button type="button">, and fall back to a synthetic tree offline.
 */
(function () {
  'use strict';

  const UNITS_KEY = 'mr.proto.units';

  const DEFAULT_UNITS = [
    {
      id: 'NAS-MEDIA',
      name: 'NAS-MEDIA',
      kind: 'local/SMB',
      path: '//nas-local/media (synthetic placeholder)',
      access: 'ro',
      usedGiB: 6420,
      totalGiB: 10240,
      mediaFocus: 'mixed',
      status: 'online',
      lastScan: '2026-12-22 00:40',
    },
    {
      id: 'USB-BACKUP',
      name: 'USB-BACKUP',
      kind: 'usb',
      path: '/mnt/usb-backup (synthetic placeholder)',
      access: 'ro',
      usedGiB: 2180,
      totalGiB: 4096,
      mediaFocus: 'mixed',
      status: 'online',
      lastScan: '2026-12-21 22:15',
    },
    {
      id: 'AUDIO-FLAC',
      name: 'AUDIO-FLAC',
      kind: 'local',
      path: '/mnt/audio-flac (synthetic placeholder)',
      access: 'ro',
      usedGiB: 412,
      totalGiB: 1024,
      mediaFocus: 'audio',
      status: 'online',
      lastScan: '2026-12-21 18:05',
    },
    {
      id: 'DISCO-OFFLINE',
      name: 'DISCO-OFFLINE',
      kind: 'usb',
      path: 'E:/anime (synthetic placeholder)',
      access: 'ro',
      usedGiB: 1850,
      totalGiB: 2048,
      mediaFocus: 'video',
      status: 'offline',
      lastScan: '2026-12-21 15:30',
    },
  ];

  const DAYS = {
    es: ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'],
    en: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    ca: ['Dl', 'Dt', 'Dc', 'Dj', 'Dv', 'Ds', 'Dg'],
  };
  const CRON_DOW = ['1', '2', '3', '4', '5', '6', '0'];

  const TXT = {
    es: {
      crumbHome: 'Inicio',
      crumb: 'Almacenamiento',
      title: 'Almacenamiento y normalización',
      sub: 'Pipeline guiado de 5 pasos: unidades, escaneo programado, explorador, reglas/duplicados y plan revisable.',
      simBadge: 'SIMULATION · browser-only',
      tabUnits: 'Unidades',
      tabScan: 'Escaneo',
      tabExplorer: 'Explorador',
      tabNormalize: 'Normalización',
      tabPlan: 'Plan y trabajos',
      // Units
      unitsTitle: 'Unidades y discos sintéticos',
      unitsSub:
        'Persisted en localStorage (mr.proto.units). Rutas son marcadores de posición nunca ejecutados.',
      registerUnit: '+ Registrar unidad',
      accessRo: 'Solo lectura',
      accessRw: 'Escritura autorizada',
      focusVideo: 'Video',
      focusAudio: 'Audio',
      focusMixed: 'Mixto',
      statusOnline: 'En línea',
      statusOffline: 'Desconectado',
      lastScanLbl: 'Último escaneo:',
      modalTitle: 'Registrar unidad sintética',
      fName: 'Nombre de unidad',
      fKind: 'Tipo',
      fPath: 'Ruta (marcador de posición)',
      fAccess: 'Modo de acceso',
      fFocus: 'Enfoque multimedia',
      fTotal: 'Capacidad total (GiB)',
      cancel: 'Cancelar',
      saveUnit: 'Guardar unidad',
      unitAdded: 'Unidad registrada: ',
      unitInvalid: 'Introduce un nombre válido para la unidad.',
      // Scan
      scanTitle: 'Escaneo paralelo y planificador CRON',
      scanSub: 'Selecciona una o varias unidades, opciones de inspección profunda y programación.',
      targetUnits: 'Unidades destino (paralelo)',
      scopeTitle: 'Alcance del escaneo',
      scopeFull: 'Completo (Full)',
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
      ctAudio: 'Audio (FLAC/MP3/M4A)',
      schedTitle: 'Planificador visual / CRON',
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
      launchScan: 'Lanzar escaneo',
      selectOneUnit: 'Selecciona al menos una unidad para escanear.',
      scanCreated: 'Trabajo de escaneo creado: ',
      // Explorer
      loadJson: 'Cargar JSON local',
      retryFetch: 'Reintentar fetch',
      srcFallback: 'Fuente: árbol sintético integrado (offline)',
      srcFetch: 'Fuente: /movierecord/tests/mockdata-filesystem.json (runtime)',
      srcLocal: 'Fuente: JSON local cargado por el usuario',
      viewTable: 'Tabla',
      viewTree: 'Árbol TreeSize',
      viewHeatmap: 'Mapa de calor Baobab',
      colName: 'Nombre',
      colType: 'Tipo',
      colSize: 'Tamaño',
      colFiles: 'Archivos',
      colCodec: 'Códec / Info',
      colActions: 'Acciones',
      dir: 'Carpeta',
      file: 'Archivo',
      enterDir: 'Entrar',
      root: 'Raíz',
      goUp: '↑ Subir',
      quickQueue: 'Marcar para plan',
      quickExclude: 'Excluir',
      excludedToast: 'Añadido a exclusiones: ',
      rulesAddedToast: 'Añadido al plan revisable: ',
      emptyDir: 'Carpeta vacía.',
      jsonErr: 'JSON inválido: no se pudo leer el árbol de archivos.',
      searchPlaceholder: 'Filtrar archivos o carpetas…',
      expandAll: 'Expandir todo',
      collapseAll: 'Contraer todo',
      // Detail drawer labels
      drPath: 'Ruta',
      drType: 'Tipo',
      drSize: 'Tamaño',
      drFiles: 'Archivos',
      drCodec: 'Códec',
      drSpec: 'Resolución / Bitrate',
      drDuration: 'Duración',
      drKind: 'Categoría',
      drTip: 'Consejo',
      // Normalize
      normRulesHead: 'Reglas deterministas de normalización',
      normDupesHead: 'Duplicados detectados (exactos y probables)',
      normQueueHead: 'Cola de conflictos y resolución humana',
      rulesLayoutTitle: 'Estructura de salida',
      layoutByWork: 'Por obra (recomendado)',
      layoutFlat: 'Plano (un nivel)',
      rulesMetaTitle: 'Títulos, audio y metadatos',
      esTitles: 'Usar títulos de estreno en español cuando existan',
      keepTech: 'Conservar etiquetas técnicas ([2160p], [HEVC], [HDR10], [Dual])',
      audioTplLbl: 'Plantilla de carpeta para audio',
      sidecarLbl: 'Gestión de sidecars (.srt, .nfo, .ass)',
      sidecarMove: 'Mover junto al vídeo principal',
      sidecarReview: 'Enviar huérfanos a cola de resolución',
      sidecarLeave: 'Dejar en origen (solo lectura)',
      pinnedTitle: 'Alias fijados (protegidos)',
      pinnedNote:
        'Estas series conservan su nombre canónico acordado independientemente de la fuente.',
      exclTitle: 'Exclusiones',
      exclPlaceholder: 'Ej: /sample, *.tmp, @eaDir',
      add: 'Añadir',
      dupesBanner:
        'Seguridad: MovieRecord NUNCA borra archivos automáticamente. Todas las acciones son reversibles o envían a cuarentena.',
      exact: 'Exacto (SHA-256)',
      probable: 'Probable (duración + título)',
      keepBoth: 'Conservar ambos (4K + 1080p)',
      quarantine: 'Cuarentena',
      resetAction: 'Restablecer',
      statusPending: 'Pendiente',
      statusKeepBoth: 'Conservar ambos',
      statusQuarantine: 'Cuarentena',
      queueBanner:
        'Revisión humana obligatoria para ambigüedades, colisiones, sidecars huérfanos y OVAs/especiales.',
      untrustedAi: 'Untrusted AI',
      aiHint: 'Sugerencia no confiable (verificar manualmente):',
      acceptHint: 'Aprobar sugerencia',
      keepManual: 'Mantener nombre actual',
      skipItem: 'Posponer',
      statusApproved: 'Aprobado',
      statusManual: 'Manual',
      statusDeferred: 'Pospuesto',
      // Plan & Jobs
      planTitle: 'Plan revisable (Before → After)',
      planSub:
        'Las reglas aplicadas, exclusiones y bloqueos de seguridad se reflejan antes de lanzar el trabajo.',
      launchJob: 'Crear y lanzar trabajo',
      colBefore: 'Antes (Origen)',
      colAfter: 'Después (Destino propuesto)',
      colRule: 'Regla / Origen',
      colSafety: 'Estado de seguridad',
      safeReady: 'Listo',
      safeBlocked: 'Bloqueado (revisión)',
      safeExcluded: 'Excluido',
      safeQuarantine: 'Cuarentena',
      planOps: 'Operaciones:',
      planReady: 'Listas:',
      planBlocked: 'Bloqueadas:',
      planExcluded: 'Excluidas:',
      jobCreated: 'Trabajo simulado creado: ',
      embeddedJobsTitle: 'Trabajos recientes de almacenamiento',
      viewAllJobs: 'Ver todos en Trabajos →',
      noStorageJobs: 'No hay trabajos de almacenamiento todavía.',
    },
    en: {
      crumbHome: 'Dashboard',
      crumb: 'Storage',
      title: 'Storage & normalization',
      sub: '5-step guided pipeline: units, scheduled scan, explorer, rules/duplicates, and reviewable plan.',
      simBadge: 'SIMULATION · browser-only',
      tabUnits: 'Units',
      tabScan: 'Scan',
      tabExplorer: 'Explorer',
      tabNormalize: 'Normalize',
      tabPlan: 'Plan & jobs',
      unitsTitle: 'Synthetic units & drives',
      unitsSub:
        'Persisted in localStorage (mr.proto.units). Paths are placeholders and never executed.',
      registerUnit: '+ Register unit',
      accessRo: 'Read-only',
      accessRw: 'Write authorized',
      focusVideo: 'Video',
      focusAudio: 'Audio',
      focusMixed: 'Mixed',
      statusOnline: 'Online',
      statusOffline: 'Offline',
      lastScanLbl: 'Last scan:',
      modalTitle: 'Register synthetic unit',
      fName: 'Unit name',
      fKind: 'Type',
      fPath: 'Path (placeholder)',
      fAccess: 'Access mode',
      fFocus: 'Media focus',
      fTotal: 'Total capacity (GiB)',
      cancel: 'Cancel',
      saveUnit: 'Save unit',
      unitAdded: 'Unit registered: ',
      unitInvalid: 'Enter a valid unit name.',
      scanTitle: 'Parallel scan & CRON scheduler',
      scanSub: 'Pick one or more units, deep inspection options, and schedule.',
      targetUnits: 'Target units (parallel)',
      scopeTitle: 'Scan scope',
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
      ctAudio: 'Audio (FLAC/MP3/M4A)',
      schedTitle: 'Visual scheduler / CRON',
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
      launchScan: 'Launch scan',
      selectOneUnit: 'Select at least one unit to scan.',
      scanCreated: 'Scan job created: ',
      loadJson: 'Load local JSON',
      retryFetch: 'Retry fetch',
      srcFallback: 'Source: built-in synthetic tree (offline)',
      srcFetch: 'Source: /movierecord/tests/mockdata-filesystem.json (runtime)',
      srcLocal: 'Source: user-loaded local JSON',
      viewTable: 'Table',
      viewTree: 'TreeSize Tree',
      viewHeatmap: 'Baobab Heatmap',
      colName: 'Name',
      colType: 'Type',
      colSize: 'Size',
      colFiles: 'Files',
      colCodec: 'Codec / Info',
      colActions: 'Actions',
      dir: 'Folder',
      file: 'File',
      enterDir: 'Open',
      root: 'Root',
      goUp: '↑ Up',
      quickQueue: 'Send to plan',
      quickExclude: 'Exclude',
      excludedToast: 'Added to exclusions: ',
      rulesAddedToast: 'Queued for reviewable plan: ',
      emptyDir: 'Empty folder.',
      jsonErr: 'Invalid JSON: could not parse filesystem tree.',
      searchPlaceholder: 'Filter files or folders…',
      expandAll: 'Expand all',
      collapseAll: 'Collapse all',
      drPath: 'Path',
      drType: 'Type',
      drSize: 'Size',
      drFiles: 'Files',
      drCodec: 'Codec',
      drSpec: 'Resolution / Bitrate',
      drDuration: 'Duration',
      drKind: 'Category',
      drTip: 'Tip',
      normRulesHead: 'Deterministic normalization rules',
      normDupesHead: 'Detected duplicates (exact & probable)',
      normQueueHead: 'Conflict & human resolution queue',
      rulesLayoutTitle: 'Output layout',
      layoutByWork: 'By work (recommended)',
      layoutFlat: 'Flat (single level)',
      rulesMetaTitle: 'Titles, audio & metadata',
      esTitles: 'Use Spanish release titles when available',
      keepTech: 'Keep technical tags ([2160p], [HEVC], [HDR10], [Dual])',
      audioTplLbl: 'Audio folder template',
      sidecarLbl: 'Sidecar handling (.srt, .nfo, .ass)',
      sidecarMove: 'Move alongside main video',
      sidecarReview: 'Send orphans to resolution queue',
      sidecarLeave: 'Leave in source (read-only)',
      pinnedTitle: 'Pinned aliases (protected)',
      pinnedNote: 'These series always preserve their canonical alias regardless of source naming.',
      exclTitle: 'Exclusions',
      exclPlaceholder: 'e.g. /sample, *.tmp, @eaDir',
      add: 'Add',
      dupesBanner:
        'Safety: MovieRecord NEVER auto-deletes files. All actions are reversible or move items to quarantine.',
      exact: 'Exact (SHA-256)',
      probable: 'Probable (duration + title)',
      keepBoth: 'Keep both (4K + 1080p)',
      quarantine: 'Quarantine',
      resetAction: 'Reset',
      statusPending: 'Pending',
      statusKeepBoth: 'Keep both',
      statusQuarantine: 'Quarantine',
      queueBanner:
        'Human review required for ambiguous titles, collisions, orphan sidecars, and OVAs/specials.',
      untrustedAi: 'Untrusted AI',
      aiHint: 'Untrusted suggestion (verify manually):',
      acceptHint: 'Approve suggestion',
      keepManual: 'Keep current name',
      skipItem: 'Defer',
      statusApproved: 'Approved',
      statusManual: 'Manual',
      statusDeferred: 'Deferred',
      planTitle: 'Reviewable plan (Before → After)',
      planSub: 'Applied rules, exclusions, and safety blocks are visible before launching the job.',
      launchJob: 'Create & launch job',
      colBefore: 'Before (Source)',
      colAfter: 'After (Proposed target)',
      colRule: 'Rule / Source',
      colSafety: 'Safety status',
      safeReady: 'Ready',
      safeBlocked: 'Blocked (review)',
      safeExcluded: 'Excluded',
      safeQuarantine: 'Quarantine',
      planOps: 'Operations:',
      planReady: 'Ready:',
      planBlocked: 'Blocked:',
      planExcluded: 'Excluded:',
      jobCreated: 'Simulated job created: ',
      embeddedJobsTitle: 'Recent storage jobs',
      viewAllJobs: 'View all in Jobs →',
      noStorageJobs: 'No storage jobs yet.',
    },
    ca: {
      crumbHome: 'Inici',
      crumb: 'Emmagatzematge',
      title: 'Emmagatzematge i normalització',
      sub: 'Pipeline guiat de 5 passos: unitats, escaneig programat, explorador, regles/duplicats i pla revisable.',
      simBadge: 'SIMULATION · browser-only',
      tabUnits: 'Unitats',
      tabScan: 'Escaneig',
      tabExplorer: 'Explorador',
      tabNormalize: 'Normalització',
      tabPlan: 'Pla i treballs',
      unitsTitle: 'Unitats i discs sintètics',
      unitsSub:
        'Desat a localStorage (mr.proto.units). Les rutes són marcadors de posició mai executats.',
      registerUnit: '+ Registra unitat',
      accessRo: 'Només lectura',
      accessRw: 'Escriptura autoritzada',
      focusVideo: 'Vídeo',
      focusAudio: 'Àudio',
      focusMixed: 'Mixt',
      statusOnline: 'En línia',
      statusOffline: 'Desconnectat',
      lastScanLbl: 'Últim escaneig:',
      modalTitle: 'Registra unitat sintètica',
      fName: 'Nom d’unitat',
      fKind: 'Tipus',
      fPath: 'Ruta (marcador de posició)',
      fAccess: 'Mode d’accés',
      fFocus: 'Enfocament multimèdia',
      fTotal: 'Capacitat total (GiB)',
      cancel: 'Cancel·la',
      saveUnit: 'Desa unitat',
      unitAdded: 'Unitat registrada: ',
      unitInvalid: 'Introdueix un nom vàlid per a la unitat.',
      scanTitle: 'Escaneig paral·lel i planificador CRON',
      scanSub: 'Tria una o més unitats, opcions d’inspecció profunda i programació.',
      targetUnits: 'Unitats destí (paral·lel)',
      scopeTitle: 'Abast de l’escaneig',
      scopeFull: 'Complet (Full)',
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
      ctAudio: 'Àudio (FLAC/MP3/M4A)',
      schedTitle: 'Planificador visual / CRON',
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
      launchScan: 'Llança escaneig',
      selectOneUnit: 'Selecciona almenys una unitat per escanejar.',
      scanCreated: 'Treball d’escaneig creat: ',
      loadJson: 'Carrega JSON local',
      retryFetch: 'Reintenta fetch',
      srcFallback: 'Font: arbre sintètic integrat (offline)',
      srcFetch: 'Font: /movierecord/tests/mockdata-filesystem.json (runtime)',
      srcLocal: 'Font: JSON local carregat per l’usuari',
      viewTable: 'Taula',
      viewTree: 'Arbre TreeSize',
      viewHeatmap: 'Mapa de calor Baobab',
      colName: 'Nom',
      colType: 'Tipus',
      colSize: 'Mida',
      colFiles: 'Fitxers',
      colCodec: 'Còdec / Info',
      colActions: 'Accions',
      dir: 'Carpeta',
      file: 'Fitxer',
      enterDir: 'Obre',
      root: 'Arrel',
      goUp: '↑ Puja',
      quickQueue: 'Marca per al pla',
      quickExclude: 'Exclou',
      excludedToast: 'Afegit a exclusions: ',
      rulesAddedToast: 'Afegit al pla revisable: ',
      emptyDir: 'Carpeta buida.',
      jsonErr: 'JSON invàlid: no s’ha pogut llegir l’arbre de fitxers.',
      searchPlaceholder: 'Filtra fitxers o carpetes…',
      expandAll: 'Expandeix tot',
      collapseAll: 'Replega tot',
      drPath: 'Ruta',
      drType: 'Tipus',
      drSize: 'Mida',
      drFiles: 'Fitxers',
      drCodec: 'Còdec',
      drSpec: 'Resolució / Bitrate',
      drDuration: 'Durada',
      drKind: 'Categoria',
      drTip: 'Consell',
      normRulesHead: 'Regles deterministes de normalització',
      normDupesHead: 'Duplicats detectats (exactes i probables)',
      normQueueHead: 'Cua de conflictes i resolució humana',
      rulesLayoutTitle: 'Estructura de sortida',
      layoutByWork: 'Per obra (recomanat)',
      layoutFlat: 'Pla (un nivell)',
      rulesMetaTitle: 'Títols, àudio i metadades',
      esTitles: 'Fes servir títols d’estrena en espanyol quan existeixin',
      keepTech: 'Conserva etiquetes tècniques ([2160p], [HEVC], [HDR10], [Dual])',
      audioTplLbl: 'Plantilla de carpeta per a àudio',
      sidecarLbl: 'Gestió de sidecars (.srt, .nfo, .ass)',
      sidecarMove: 'Mou junt amb el vídeo principal',
      sidecarReview: 'Envia orfes a la cua de resolució',
      sidecarLeave: 'Deixa a l’origen (només lectura)',
      pinnedTitle: 'Àlies fixats (protegits)',
      pinnedNote:
        'Aquestes sèries conserven el seu nom canònic acordat independentment de la font.',
      exclTitle: 'Exclusions',
      exclPlaceholder: 'Ex: /sample, *.tmp, @eaDir',
      add: 'Afegeix',
      dupesBanner:
        'Seguretat: MovieRecord MAI esborra fitxers automàticament. Totes les accions són reversibles o envien a quarantena.',
      exact: 'Exacte (SHA-256)',
      probable: 'Probable (durada + títol)',
      keepBoth: 'Conserva tots dos (4K + 1080p)',
      quarantine: 'Quarantena',
      resetAction: 'Restableix',
      statusPending: 'Pendent',
      statusKeepBoth: 'Conserva tots dos',
      statusQuarantine: 'Quarantena',
      queueBanner:
        'Revisió humana obligatòria per a ambigüitats, col·lisions, sidecars orfes i OVAs/especials.',
      untrustedAi: 'Untrusted AI',
      aiHint: 'Suggeriment no fiable (verifica manualment):',
      acceptHint: 'Aprova suggeriment',
      keepManual: 'Mantén nom actual',
      skipItem: 'Posposa',
      statusApproved: 'Aprovat',
      statusManual: 'Manual',
      statusDeferred: 'Posposat',
      planTitle: 'Pla revisable (Before → After)',
      planSub:
        'Les regles aplicades, exclusions i bloquejos de seguretat es reflecteixen abans de llançar el treball.',
      launchJob: 'Crea i llança treball',
      colBefore: 'Abans (Origen)',
      colAfter: 'Després (Destí proposat)',
      colRule: 'Regla / Origen',
      colSafety: 'Estat de seguretat',
      safeReady: 'Llest',
      safeBlocked: 'Bloquejat (revisió)',
      safeExcluded: 'Exclòs',
      safeQuarantine: 'Quarantena',
      planOps: 'Operacions:',
      planReady: 'Llestes:',
      planBlocked: 'Bloquejades:',
      planExcluded: 'Excloses:',
      jobCreated: 'Treball simulat creat: ',
      embeddedJobsTitle: 'Treballs recents d’emmagatzematge',
      viewAllJobs: 'Veure tots a Treballs →',
      noStorageJobs: 'Encara no hi ha treballs d’emmagatzematge.',
    },
  };

  // Enriched synthetic fallback tree with realistic video, audio (FLAC/MP3) and sidecars (.nfo/.srt)
  const SYNTHETIC_FALLBACK = {
    name: 'NAS-MEDIA',
    type: 'dir',
    children: [
      {
        name: 'peliculas',
        type: 'dir',
        children: [
          {
            name: 'La.Llegada.2016.2160p.HEVC.Dual.mkv',
            type: 'file',
            size: 18400000000,
            meta: {
              kind: 'video',
              codec: 'HEVC / TrueHD',
              spec: '3840×2160 HDR10',
              duration: '1h 56m',
            },
          },
          {
            name: 'La.Llegada.2016.1080p.x264.mkv',
            type: 'file',
            size: 8200000000,
            meta: {
              kind: 'video',
              codec: 'H.264 / DTS',
              spec: '1920×1080 SDR',
              duration: '1h 56m',
            },
          },
          {
            name: 'El.Viaje.de.Chihiro.2001.1080p.mkv',
            type: 'file',
            size: 9400000000,
            meta: {
              kind: 'video',
              codec: 'H.264 / FLAC',
              spec: '1920×1080 10-bit',
              duration: '2h 05m',
            },
          },
          {
            name: 'El.Viaje.de.Chihiro.2001.es.srt',
            type: 'file',
            size: 128000,
            meta: { kind: 'sidecar', codec: 'SRT UTF-8', spec: 'Spanish subs', duration: '—' },
          },
          {
            name: 'movie.nfo',
            type: 'file',
            size: 4820,
            meta: { kind: 'sidecar', codec: 'XML / NFO', spec: 'Kodi sidecar', duration: '—' },
          },
        ],
      },
      {
        name: 'anime',
        type: 'dir',
        children: [
          {
            name: 'One Piece',
            type: 'dir',
            children: [
              {
                name: 'One.Piece.E1071.1080p.Dual.mkv',
                type: 'file',
                size: 1520000000,
                meta: {
                  kind: 'video',
                  codec: 'HEVC / AAC',
                  spec: '1920×1080',
                  duration: '24m 10s',
                },
              },
              {
                name: 'One.Piece.E1072.1080p.Dual.mkv',
                type: 'file',
                size: 1490000000,
                meta: {
                  kind: 'video',
                  codec: 'HEVC / AAC',
                  spec: '1920×1080',
                  duration: '24m 05s',
                },
              },
              {
                name: 'One.Piece.Film.Red.OVA.mkv',
                type: 'file',
                size: 2400000000,
                meta: {
                  kind: 'video',
                  codec: 'H.264 / EAC3',
                  spec: '1920×1080',
                  duration: '42m 18s',
                },
              },
            ],
          },
          {
            name: 'Kimetsu no Yaiba',
            type: 'dir',
            children: [
              {
                name: 'KNY.S03E01.2160p.HDR10.mkv',
                type: 'file',
                size: 3200000000,
                meta: {
                  kind: 'video',
                  codec: 'HEVC / Atmos',
                  spec: '3840×2160 HDR10',
                  duration: '48m 12s',
                },
              },
              {
                name: 'KNY.S03E02.2160p.HDR10.mkv',
                type: 'file',
                size: 3150000000,
                meta: {
                  kind: 'video',
                  codec: 'HEVC / Atmos',
                  spec: '3840×2160 HDR10',
                  duration: '23m 55s',
                },
              },
            ],
          },
        ],
      },
      {
        name: 'audio',
        type: 'dir',
        children: [
          {
            name: 'Joe Hisaishi - Spirited Away OST (2001)',
            type: 'dir',
            children: [
              {
                name: '01 - One Summers Day.flac',
                type: 'file',
                size: 24500000,
                meta: {
                  kind: 'audio',
                  codec: 'FLAC 24-bit',
                  spec: '96 kHz / 2140 kbps',
                  duration: '3m 09s',
                },
              },
              {
                name: '06 - The Sixth Station.flac',
                type: 'file',
                size: 29800000,
                meta: {
                  kind: 'audio',
                  codec: 'FLAC 24-bit',
                  spec: '96 kHz / 2210 kbps',
                  duration: '3m 38s',
                },
              },
              {
                name: 'album.nfo',
                type: 'file',
                size: 2150,
                meta: {
                  kind: 'sidecar',
                  codec: 'XML / NFO',
                  spec: 'Audio metadata',
                  duration: '—',
                },
              },
            ],
          },
          {
            name: 'Synthwave Mix (2025)',
            type: 'dir',
            children: [
              {
                name: '01 - Orbital Drift.mp3',
                type: 'file',
                size: 9800000,
                meta: {
                  kind: 'audio',
                  codec: 'MP3 CBR',
                  spec: '320 kbps / 44.1 kHz',
                  duration: '4m 05s',
                },
              },
              {
                name: '02 - Starfield Echo.mp3',
                type: 'file',
                size: 11200000,
                meta: {
                  kind: 'audio',
                  codec: 'MP3 CBR',
                  spec: '320 kbps / 44.1 kHz',
                  duration: '4m 40s',
                },
              },
            ],
          },
        ],
      },
      {
        name: 'documentales',
        type: 'dir',
        children: [
          {
            name: 'Planeta.Azul.S01E01.2160p.mkv',
            type: 'file',
            size: 12800000000,
            meta: {
              kind: 'video',
              codec: 'HEVC / Atmos',
              spec: '3840×2160 DV',
              duration: '58m 14s',
            },
          },
          {
            name: 'sample_preview.tmp',
            type: 'file',
            size: 42000000,
            meta: { kind: 'other', codec: 'TEMP', spec: 'Excluded temp', duration: '—' },
          },
        ],
      },
      {
        name: 'series',
        type: 'dir',
        children: [
          {
            name: 'Archivo.Misterio.S01E01.1080p.mkv',
            type: 'file',
            size: 2100000000,
            meta: { kind: 'video', codec: 'H.264 / AC3', spec: '1920×1080', duration: '51m 20s' },
          },
          {
            name: 'huerfano_sin_video.srt',
            type: 'file',
            size: 84000,
            meta: { kind: 'sidecar', codec: 'SRT UTF-8', spec: 'Orphan subtitle', duration: '—' },
          },
        ],
      },
    ],
  };

  function readUnits() {
    try {
      const raw = window.localStorage.getItem(UNITS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length) return parsed;
      }
    } catch (_e) {
      // ignore
    }
    return DEFAULT_UNITS.map((u) => Object.assign({}, u));
  }

  function writeUnits(list) {
    try {
      window.localStorage.setItem(UNITS_KEY, JSON.stringify(list));
    } catch (_e) {
      // ignore
    }
  }

  const state = {
    activeTab: 'units', // 'units' | 'scan' | 'explorer' | 'normalize' | 'plan'
    units: readUnits(),
    scan: {
      selectedUnits: ['NAS-MEDIA', 'AUDIO-FLAC'],
      scope: 'full', // 'full' | 'partial' | 'new' | 'subpath'
      subpath: '',
      ffprobe: true,
      mediainfo: true,
      contentTypes: {
        movies: true,
        series: true,
        anime: true,
        docs: true,
        audio: true,
      },
      schedule: {
        freq: 'daily', // 'manual' | 'daily' | 'weekly' | 'monthly'
        days: [0, 3], // 0=Mon..6=Sun
        hour: '03',
        minute: '30',
        dayOfMonth: '1',
      },
    },
    sourceMode: 'fallback', // 'fallback' | 'fetch' | 'local'
    rootTree: normalizeNode(SYNTHETIC_FALLBACK),
    pathStack: [],
    expandedPaths: new Set(['NAS-MEDIA', 'NAS-MEDIA/audio']),
    explorerView: 'table', // 'table' | 'treesize' | 'heatmap'
    rules: {
      layout: 'by-work', // 'by-work' | 'flat'
      spanishTitles: true,
      keepTechTags: true,
      audioTemplate: 'audio/{artist}/{year} - {album}/',
      sidecars: 'move', // 'move' | 'review' | 'leave'
      pinnedAliases: ['One Piece', 'Kimetsu no Yaiba'],
      exclusions: ['*.tmp', '@eaDir', 'sample_preview.tmp'],
    },
    duplicates: [
      {
        id: 'DUP-01',
        kind: 'exact',
        title: 'El.Viaje.de.Chihiro.2001.1080p.mkv',
        hash: 'sha256:9f2a…c41b',
        files: [
          'NAS-MEDIA/peliculas/El.Viaje.de.Chihiro.2001.1080p.mkv (8.75 GiB)',
          'USB-BACKUP/archivo/Chihiro_2001.mkv (8.75 GiB)',
        ],
        decision: 'pending',
      },
      {
        id: 'DUP-02',
        kind: 'probable',
        title: 'La Llegada / Arrival (2016)',
        hash: 'dur:01h56m · Δ title 0.89',
        files: [
          'NAS-MEDIA/peliculas/La.Llegada.2016.2160p.HEVC.Dual.mkv (17.14 GiB)',
          'NAS-MEDIA/peliculas/La.Llegada.2016.1080p.x264.mkv (7.64 GiB)',
        ],
        decision: 'keep-both',
      },
    ],
    queue: [
      {
        id: 'RES-101',
        kind: 'ambiguous',
        untrustedAi: true,
        path: 'NAS-MEDIA/series/Archivo.Misterio.S01E01.1080p.mkv',
        suggestion: 'Archivo del Misterio (2024) · S01E01',
        detail: 'Match confidence 0.61 — verify year and language edition.',
        status: 'pending',
      },
      {
        id: 'RES-102',
        kind: 'collision',
        untrustedAi: false,
        path: 'NAS-MEDIA/peliculas/El.Viaje.de.Chihiro.2001.1080p.mkv',
        suggestion: 'El viaje de Chihiro (2001) [copy-2]',
        detail: 'Target filename already exists in curated library.',
        status: 'pending',
      },
      {
        id: 'RES-103',
        kind: 'orphan',
        untrustedAi: false,
        path: 'NAS-MEDIA/series/huerfano_sin_video.srt',
        suggestion: 'Keep in quarantine/sidecars/',
        detail: 'Subtitle file has no matching video sibling.',
        status: 'pending',
      },
      {
        id: 'RES-104',
        kind: 'ova',
        untrustedAi: false,
        path: 'NAS-MEDIA/anime/One Piece/One.Piece.Film.Red.OVA.mkv',
        suggestion: 'One Piece / Specials / S00E15 — Film Red OVA',
        detail: 'OVA/specials require manual season/special numbering.',
        status: 'pending',
      },
    ],
  };

  function inferMeta(name) {
    const low = String(name || '').toLowerCase();
    if (low.endsWith('.flac'))
      return { kind: 'audio', codec: 'FLAC', spec: 'Lossless', duration: '—' };
    if (low.endsWith('.mp3'))
      return { kind: 'audio', codec: 'MP3', spec: 'Lossy audio', duration: '—' };
    if (low.endsWith('.m4a'))
      return { kind: 'audio', codec: 'AAC/M4A', spec: 'Audio', duration: '—' };
    if (low.endsWith('.srt') || low.endsWith('.ass') || low.endsWith('.nfo')) {
      return {
        kind: 'sidecar',
        codec: low.split('.').pop().toUpperCase(),
        spec: 'Sidecar',
        duration: '—',
      };
    }
    if (low.endsWith('.mkv') || low.endsWith('.mp4') || low.endsWith('.avi')) {
      return { kind: 'video', codec: 'Video', spec: 'Container', duration: '—' };
    }
    return { kind: 'other', codec: '—', spec: '—', duration: '—' };
  }

  function normalizeNode(raw) {
    if (!raw || typeof raw !== 'object') {
      return { name: 'root', type: 'dir', size: 0, files: 0, children: [], meta: null };
    }
    const name = String(raw.name || raw.label || raw.path || 'root');
    const childrenRaw = Array.isArray(raw.children)
      ? raw.children
      : Array.isArray(raw.folders)
        ? raw.folders.concat(Array.isArray(raw.files) ? raw.files : [])
        : null;
    const isDir = raw.type === 'dir' || raw.type === 'folder' || Array.isArray(childrenRaw);
    if (isDir) {
      const children = (childrenRaw || []).map(normalizeNode);
      let size = 0;
      let files = 0;
      children.forEach((c) => {
        size += c.size;
        files += c.files;
      });
      if (children.length === 0 && typeof raw.size === 'number') size = raw.size;
      return { name, type: 'dir', size, files, children, meta: null };
    }
    const size = Math.max(0, Number(raw.size) || Number(raw.bytes) || 0);
    const meta = raw.meta && typeof raw.meta === 'object' ? raw.meta : inferMeta(name);
    return { name, type: 'file', size, files: 1, children: [], meta };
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

  function formatGiB(gib) {
    const n = Number(gib) || 0;
    if (n >= 1024) return (n / 1024).toFixed(2) + ' TiB';
    return Math.round(n) + ' GiB';
  }

  function getCurrentNode() {
    let cur = state.rootTree;
    for (const seg of state.pathStack) {
      const next = cur.children.find((c) => c.type === 'dir' && c.name === seg);
      if (!next) break;
      cur = next;
    }
    return cur;
  }

  function isExcluded(pathStr) {
    const lower = pathStr.toLowerCase();
    return state.rules.exclusions.some((pat) => {
      const p = pat.trim().toLowerCase();
      if (!p) return false;
      if (p.startsWith('*.')) return lower.endsWith(p.slice(1));
      return lower.includes(p);
    });
  }

  function buildCronInfo(l, lang) {
    const s = state.scan.schedule;
    const hh = String(s.hour).padStart(2, '0');
    const mm = String(s.minute).padStart(2, '0');
    const minN = String(Number(s.minute) || 0);
    const hrN = String(Number(s.hour) || 0);
    if (s.freq === 'manual') {
      return { expr: 'MANUAL', summary: l.summaryManual };
    }
    if (s.freq === 'daily') {
      return { expr: minN + ' ' + hrN + ' * * *', summary: l.summaryDaily(hh, mm) };
    }
    if (s.freq === 'weekly') {
      const selected = s.days.length ? s.days.slice().sort((a, b) => a - b) : [0];
      const dowExpr = selected.map((d) => CRON_DOW[d] || '1').join(',');
      const names = DAYS[lang] || DAYS.es;
      const dayLabels = selected.map((d) => names[d]).join(', ');
      return {
        expr: minN + ' ' + hrN + ' * * ' + dowExpr,
        summary: l.summaryWeekly(dayLabels, hh, mm),
      };
    }
    const dom = String(Math.max(1, Math.min(28, Number(s.dayOfMonth) || 1)));
    return {
      expr: minN + ' ' + hrN + ' ' + dom + ' * *',
      summary: l.summaryMonthly(dom, hh, mm),
    };
  }

  function buildPlanRows() {
    const byWork = state.rules.layout === 'by-work';
    const tags = state.rules.keepTechTags;
    const es = state.rules.spanishTitles;
    const rows = [
      {
        before: 'NAS-MEDIA/peliculas/La.Llegada.2016.2160p.HEVC.Dual.mkv',
        after:
          (byWork ? 'peliculas/La llegada (2016)/' : 'peliculas/') +
          (es ? 'La llegada (2016)' : 'Arrival (2016)') +
          (tags ? ' [2160p][HEVC][Dual]' : '') +
          '.mkv',
        rule: 'Release title + DUP-02 keep-both',
        safety: state.duplicates[1].decision === 'quarantine' ? 'quarantine' : 'ready',
      },
      {
        before: 'NAS-MEDIA/anime/One Piece/One.Piece.E1071.1080p.Dual.mkv',
        after:
          (byWork ? 'anime/One Piece/S01/' : 'anime/') +
          'One Piece - E1071' +
          (tags ? ' [1080p][Dual]' : '') +
          '.mkv',
        rule: 'Pinned alias: One Piece',
        safety: 'ready',
      },
      {
        before: 'NAS-MEDIA/anime/Kimetsu no Yaiba/KNY.S03E01.2160p.HDR10.mkv',
        after:
          (byWork ? 'anime/Kimetsu no Yaiba/S03/' : 'anime/') +
          'Kimetsu no Yaiba - S03E01' +
          (tags ? ' [2160p][HDR10]' : '') +
          '.mkv',
        rule: 'Pinned alias: Kimetsu no Yaiba',
        safety: 'ready',
      },
      {
        before: 'AUDIO-FLAC/Joe Hisaishi/01 - One Summers Day.flac',
        after:
          state.rules.audioTemplate
            .replace('{artist}', 'Joe Hisaishi')
            .replace('{year}', '2001')
            .replace('{album}', 'Spirited Away OST') + '01 - One Summers Day.flac',
        rule: 'Audio folder template',
        safety: 'ready',
      },
      {
        before: 'NAS-MEDIA/peliculas/El.Viaje.de.Chihiro.2001.es.srt',
        after:
          state.rules.sidecars === 'leave'
            ? '(unchanged in source)'
            : state.rules.sidecars === 'review'
              ? 'resolution-queue/El.Viaje.de.Chihiro.2001.es.srt'
              : (byWork ? 'peliculas/El viaje de Chihiro (2001)/' : 'peliculas/') +
                'El viaje de Chihiro (2001).es.srt',
        rule: 'Sidecar policy: ' + state.rules.sidecars,
        safety: state.rules.sidecars === 'review' ? 'blocked' : 'ready',
      },
      {
        before: 'NAS-MEDIA/documentales/sample_preview.tmp',
        after: '(skipped — excluded)',
        rule: 'Exclusion rule',
        safety: 'excluded',
      },
      {
        before: 'NAS-MEDIA/series/Archivo.Misterio.S01E01.1080p.mkv',
        after:
          state.queue[0].status === 'approved'
            ? 'series/Archivo del Misterio (2024)/S01E01.mkv'
            : '(blocked awaiting human review)',
        rule: 'RES-101 · Untrusted AI',
        safety: state.queue[0].status === 'approved' ? 'ready' : 'blocked',
      },
      {
        before: 'NAS-MEDIA/series/huerfano_sin_video.srt',
        after:
          state.queue[2].status === 'approved'
            ? 'quarantine/sidecars/huerfano_sin_video.srt'
            : '(blocked orphan sidecar)',
        rule: 'RES-103 · Orphan sidecar',
        safety: state.queue[2].status === 'approved' ? 'quarantine' : 'blocked',
      },
    ];
    rows.forEach((r) => {
      if (isExcluded(r.before)) r.safety = 'excluded';
    });
    return rows;
  }

  async function tryRuntimeFetch(main) {
    try {
      const res = await fetch('/movierecord/tests/mockdata-filesystem.json', { cache: 'no-store' });
      if (!res.ok) return false;
      const json = await res.json();
      state.rootTree = normalizeNode(
        Array.isArray(json) ? { name: 'mockdata', children: json } : json,
      );
      state.sourceMode = 'fetch';
      state.pathStack = [];
      state.expandedPaths = new Set([state.rootTree.name]);
      render(main);
      return true;
    } catch (_e) {
      return false;
    }
  }

  function safetyPill(safety, l) {
    const span = document.createElement('span');
    if (safety === 'ready') {
      span.className = 'mr-st-pill mr-st-pill--ok';
      span.textContent = l.safeReady;
    } else if (safety === 'quarantine') {
      span.className = 'mr-st-pill mr-st-pill--warn';
      span.textContent = l.safeQuarantine;
    } else if (safety === 'excluded') {
      span.className = 'mr-st-pill';
      span.textContent = l.safeExcluded;
    } else {
      span.className = 'mr-st-pill mr-st-pill--error';
      span.textContent = l.safeBlocked;
    }
    return span;
  }

  /* ---------- Tab 1: Units / Drives ---------- */
  function openRegisterUnitModal(l, main) {
    const close = () => {
      const b = document.getElementById('mr-st-unit-backdrop');
      const m = document.getElementById('mr-st-unit-modal');
      if (b) b.remove();
      if (m) m.remove();
      document.removeEventListener('keydown', onKey);
    };
    const onKey = (ev) => {
      if (ev.key === 'Escape') close();
    };
    close();

    const backdrop = document.createElement('div');
    backdrop.id = 'mr-st-unit-backdrop';
    backdrop.className = 'mr-st-modal-backdrop';
    backdrop.addEventListener('click', close);

    const modal = document.createElement('div');
    modal.id = 'mr-st-unit-modal';
    modal.className = 'mr-st-modal';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-label', l.modalTitle);

    const head = document.createElement('div');
    head.className = 'mr-st-modal__head';
    const title = document.createElement('h3');
    title.className = 'mr-st-modal__title';
    title.textContent = l.modalTitle;
    const xBtn = document.createElement('button');
    xBtn.type = 'button';
    xBtn.className = 'btn btn-sm btn-outline-secondary';
    xBtn.textContent = '✕';
    xBtn.addEventListener('click', close);
    head.append(title, xBtn);

    const form = document.createElement('form');
    form.className = 'mr-st-form-grid';

    const makeField = (labelText, el) => {
      const wrap = document.createElement('label');
      wrap.className = 'd-grid gap-1 small';
      const span = document.createElement('span');
      span.className = 'text-body-secondary';
      span.textContent = labelText;
      wrap.append(span, el);
      return wrap;
    };

    const nameInp = document.createElement('input');
    nameInp.type = 'text';
    nameInp.className = 'form-control form-control-sm';
    nameInp.placeholder = 'NAS-ARCHIVE-2';
    nameInp.required = true;

    const kindSel = document.createElement('select');
    kindSel.className = 'form-select form-select-sm';
    ['local/SMB', 'local', 'usb', 'nfs'].forEach((k) => {
      const o = document.createElement('option');
      o.value = k;
      o.textContent = k;
      kindSel.appendChild(o);
    });

    const pathInp = document.createElement('input');
    pathInp.type = 'text';
    pathInp.className = 'form-control form-control-sm mr-mono';
    pathInp.placeholder = '/mnt/archive (synthetic placeholder)';

    const accessSel = document.createElement('select');
    accessSel.className = 'form-select form-select-sm';
    [
      ['ro', l.accessRo],
      ['rw', l.accessRw],
    ].forEach(([v, txt]) => {
      const o = document.createElement('option');
      o.value = v;
      o.textContent = txt;
      accessSel.appendChild(o);
    });

    const focusSel = document.createElement('select');
    focusSel.className = 'form-select form-select-sm';
    [
      ['mixed', l.focusMixed],
      ['video', l.focusVideo],
      ['audio', l.focusAudio],
    ].forEach(([v, txt]) => {
      const o = document.createElement('option');
      o.value = v;
      o.textContent = txt;
      focusSel.appendChild(o);
    });

    const totalInp = document.createElement('input');
    totalInp.type = 'number';
    totalInp.min = '10';
    totalInp.max = '65536';
    totalInp.value = '2048';
    totalInp.className = 'form-control form-control-sm';

    const foot = document.createElement('div');
    foot.className = 'd-flex justify-content-end gap-2 mt-2';
    const cancelBtn = document.createElement('button');
    cancelBtn.type = 'button';
    cancelBtn.className = 'btn btn-sm btn-outline-secondary';
    cancelBtn.textContent = l.cancel;
    cancelBtn.addEventListener('click', close);
    const saveBtn = document.createElement('button');
    saveBtn.type = 'submit';
    saveBtn.className = 'btn btn-sm btn-primary';
    saveBtn.textContent = l.saveUnit;
    foot.append(cancelBtn, saveBtn);

    form.append(
      makeField(l.fName, nameInp),
      makeField(l.fKind, kindSel),
      makeField(l.fPath, pathInp),
      makeField(l.fAccess, accessSel),
      makeField(l.fFocus, focusSel),
      makeField(l.fTotal, totalInp),
      foot,
    );

    form.addEventListener('submit', (ev) => {
      ev.preventDefault();
      const rawName = nameInp.value.trim();
      if (!rawName) {
        window.MovieRecordShell.toast(l.unitInvalid, 'warn');
        return;
      }
      const id = rawName.toUpperCase().replace(/[^A-Z0-9_-]+/g, '-');
      const totalGiB = Math.max(10, Number(totalInp.value) || 1024);
      const unit = {
        id,
        name: rawName,
        kind: kindSel.value,
        path: pathInp.value.trim() || '/mnt/' + id.toLowerCase() + ' (synthetic placeholder)',
        access: accessSel.value,
        usedGiB: 0,
        totalGiB,
        mediaFocus: focusSel.value,
        status: 'online',
        lastScan: '—',
      };
      state.units.push(unit);
      writeUnits(state.units);
      window.MovieRecordShell.toast(l.unitAdded + rawName, '');
      close();
      render(main);
    });

    modal.append(head, form);
    document.body.append(backdrop, modal);
    document.addEventListener('keydown', onKey);
    nameInp.focus();
  }

  function renderUnits(container, l, main) {
    const head = document.createElement('div');
    head.className = 'mr-st-card__head';
    const info = document.createElement('div');
    const h = document.createElement('h2');
    h.className = 'mr-st-card__title';
    h.textContent = l.unitsTitle;
    const p = document.createElement('p');
    p.className = 'small text-body-secondary mb-0';
    p.textContent = l.unitsSub;
    info.append(h, p);

    const addBtn = document.createElement('button');
    addBtn.type = 'button';
    addBtn.className = 'btn btn-sm btn-primary';
    addBtn.textContent = l.registerUnit;
    addBtn.addEventListener('click', () => openRegisterUnitModal(l, main));
    head.append(info, addBtn);
    container.appendChild(head);

    const grid = document.createElement('div');
    grid.className = 'mr-st-units-grid';

    state.units.forEach((u) => {
      const card = document.createElement('div');
      card.className =
        'mr-st-unit-card' + (u.status === 'offline' ? ' mr-st-unit-card--offline' : '');

      const ch = document.createElement('div');
      ch.className = 'mr-st-unit-card__head';
      const nameEl = document.createElement('span');
      nameEl.className = 'mr-st-unit-card__name';
      nameEl.textContent = u.name;
      const stPill = document.createElement('span');
      stPill.className =
        'mr-st-pill ' + (u.status === 'online' ? 'mr-st-pill--ok' : 'mr-st-pill--error');
      stPill.textContent = u.status === 'online' ? l.statusOnline : l.statusOffline;
      ch.append(nameEl, stPill);

      const pathEl = document.createElement('div');
      pathEl.className = 'mr-st-unit-card__path';
      pathEl.textContent = u.path;

      const meta = document.createElement('div');
      meta.className = 'mr-st-unit-meta';
      const kindPill = document.createElement('span');
      kindPill.className = 'mr-st-pill mr-st-pill--info';
      kindPill.textContent = u.kind;
      const accessPill = document.createElement('span');
      accessPill.className = 'mr-st-pill';
      accessPill.textContent = u.access === 'rw' ? l.accessRw : l.accessRo;
      const focusPill = document.createElement('span');
      focusPill.className = 'mr-st-pill ' + (u.mediaFocus === 'audio' ? 'mr-st-pill--warn' : '');
      focusPill.textContent =
        u.mediaFocus === 'audio'
          ? l.focusAudio
          : u.mediaFocus === 'video'
            ? l.focusVideo
            : l.focusMixed;
      meta.append(kindPill, accessPill, focusPill);

      const pct = Math.max(
        0,
        Math.min(
          100,
          Math.round(((Number(u.usedGiB) || 0) / Math.max(1, Number(u.totalGiB) || 1)) * 100),
        ),
      );
      const qLbl = document.createElement('div');
      qLbl.className = 'mr-st-quota-label';
      const qLeft = document.createElement('span');
      qLeft.textContent = formatGiB(u.usedGiB) + ' / ' + formatGiB(u.totalGiB);
      const qRight = document.createElement('span');
      qRight.textContent = pct + '%';
      qLbl.append(qLeft, qRight);

      const track = document.createElement('div');
      track.className = 'mr-st-quota-track';
      const fill = document.createElement('div');
      fill.className =
        'mr-st-quota-fill' +
        (u.status === 'offline'
          ? ' mr-st-quota-fill--offline'
          : pct >= 80
            ? ' mr-st-quota-fill--high'
            : '');
      fill.style.width = pct + '%';
      track.appendChild(fill);

      const foot = document.createElement('div');
      foot.className = 'small text-body-secondary mr-mono';
      foot.textContent = l.lastScanLbl + ' ' + (u.lastScan || '—');

      card.append(ch, pathEl, meta, qLbl, track, foot);
      grid.appendChild(card);
    });

    container.appendChild(grid);
  }

  /* ---------- Tab 2: Scan & Visual CRON Scheduler ---------- */
  function renderScan(container, l, lang, main) {
    const shell = window.MovieRecordShell;
    const head = document.createElement('div');
    head.className = 'mr-st-card__head';
    const info = document.createElement('div');
    const h = document.createElement('h2');
    h.className = 'mr-st-card__title';
    h.textContent = l.scanTitle;
    const p = document.createElement('p');
    p.className = 'small text-body-secondary mb-0';
    p.textContent = l.scanSub;
    info.append(h, p);

    const launchBtn = document.createElement('button');
    launchBtn.type = 'button';
    launchBtn.className = 'btn btn-primary';
    launchBtn.textContent = l.launchScan;
    launchBtn.addEventListener('click', () => {
      const selected = state.scan.selectedUnits.slice();
      if (!selected.length) {
        shell.toast(l.selectOneUnit, 'warn');
        return;
      }
      const cron = buildCronInfo(l, lang);
      const unitProgress = selected.map((uId, idx) => ({
        unit: uId,
        progress: Math.max(2, 10 - idx * 3),
        status: 'running',
        speed: 140 + idx * 35 + ' files/s',
        itemsDone: 18 + idx * 6,
        itemsTotal: 420 + idx * 180,
      }));
      const totalItems = unitProgress.reduce((acc, up) => acc + up.itemsTotal, 0);
      const doneItems = unitProgress.reduce((acc, up) => acc + up.itemsDone, 0);
      const now = new Date().toISOString().slice(11, 19);
      const job = shell.jobs.add({
        type: 'STORAGE_SCAN',
        title: 'Escaneo paralelo · ' + selected.join(', '),
        source: selected.join(', ') + ' (' + state.scan.scope + ')',
        units: selected,
        scope: state.scan.scope,
        ffprobe: state.scan.ffprobe,
        mediainfo: state.scan.mediainfo,
        contentTypes: Object.assign({}, state.scan.contentTypes),
        schedule: cron.expr,
        unitProgress,
        status: 'running',
        progress: Math.round((doneItems / Math.max(1, totalItems)) * 100),
        stage: 1,
        leaseOwner: 'runner-01 (fence #430)',
        itemsTotal: totalItems,
        itemsDone: doneItems,
        warnings: 0,
        errors: 0,
        logs: [
          '[' + now + '] INFO  STORAGE_SCAN queued for units: ' + selected.join(', '),
          '[' +
            now +
            '] INFO  scope=' +
            state.scan.scope +
            ' ffprobe=' +
            state.scan.ffprobe +
            ' mediainfo=' +
            state.scan.mediainfo +
            ' audio=' +
            state.scan.contentTypes.audio,
          '[' + now + '] INFO  schedule=' + cron.expr + ' (' + cron.summary + ')',
        ],
      });
      shell.toast(l.scanCreated + job.id, '');
      shell.navigate('jobs.html?type=storage&job=' + encodeURIComponent(job.id));
    });
    head.append(info, launchBtn);
    container.appendChild(head);

    const grid = document.createElement('div');
    grid.className = 'mr-st-scan-grid';

    // Target Units multi-select
    const uBox = document.createElement('div');
    uBox.className = 'mr-st-rule-box';
    const uTitle = document.createElement('h3');
    uTitle.className = 'mr-st-rule-box__title';
    uTitle.textContent = l.targetUnits;
    const uList = document.createElement('div');
    uList.className = 'mr-st-unit-pick';
    state.units.forEach((u) => {
      const checked = state.scan.selectedUnits.includes(u.id);
      const row = document.createElement('label');
      row.className = 'mr-st-unit-pick-row' + (checked ? ' is-selected' : '');
      const left = document.createElement('span');
      left.className = 'd-flex align-items-center gap-2';
      const cb = document.createElement('input');
      cb.type = 'checkbox';
      cb.className = 'form-check-input mt-0';
      cb.checked = checked;
      cb.disabled = u.status === 'offline';
      cb.addEventListener('change', () => {
        if (cb.checked) {
          if (!state.scan.selectedUnits.includes(u.id)) state.scan.selectedUnits.push(u.id);
        } else {
          state.scan.selectedUnits = state.scan.selectedUnits.filter((x) => x !== u.id);
        }
        render(main);
      });
      const nEl = document.createElement('span');
      nEl.className = 'mr-mono fw-semibold small';
      nEl.textContent = u.name;
      left.append(cb, nEl);
      const badge = document.createElement('span');
      badge.className =
        'mr-st-pill ' + (u.status === 'offline' ? 'mr-st-pill--error' : 'mr-st-pill--info');
      badge.textContent = u.status === 'offline' ? l.statusOffline : u.kind;
      row.append(left, badge);
      uList.appendChild(row);
    });
    uBox.append(uTitle, uList);
    grid.appendChild(uBox);

    // Scope & Deep Inspection
    const sBox = document.createElement('div');
    sBox.className = 'mr-st-rule-box';
    const sTitle = document.createElement('h3');
    sTitle.className = 'mr-st-rule-box__title';
    sTitle.textContent = l.scopeTitle;
    sBox.appendChild(sTitle);
    const scopeSel = document.createElement('select');
    scopeSel.className = 'form-select form-select-sm';
    [
      ['full', l.scopeFull],
      ['partial', l.scopePartial],
      ['new', l.scopeNew],
      ['subpath', l.scopeSubpath],
    ].forEach(([val, txt]) => {
      const o = document.createElement('option');
      o.value = val;
      o.textContent = txt;
      if (state.scan.scope === val) o.selected = true;
      scopeSel.appendChild(o);
    });
    scopeSel.addEventListener('change', () => {
      state.scan.scope = scopeSel.value;
      render(main);
    });
    sBox.appendChild(scopeSel);
    if (state.scan.scope === 'subpath') {
      const spInp = document.createElement('input');
      spInp.type = 'text';
      spInp.className = 'form-control form-control-sm mr-mono';
      spInp.placeholder = l.subpathPlaceholder;
      spInp.value = state.scan.subpath;
      spInp.addEventListener('input', () => {
        state.scan.subpath = spInp.value;
      });
      sBox.appendChild(spInp);
    }

    const dTitle = document.createElement('h3');
    dTitle.className = 'mr-st-rule-box__title mt-2';
    dTitle.textContent = l.deepTitle;
    sBox.appendChild(dTitle);

    const makeCheck = (checked, text, onChange) => {
      const lbl = document.createElement('label');
      lbl.className = 'form-check d-flex align-items-start gap-2';
      const cb = document.createElement('input');
      cb.type = 'checkbox';
      cb.className = 'form-check-input mt-1';
      cb.checked = checked;
      cb.addEventListener('change', () => onChange(cb.checked));
      const sp = document.createElement('span');
      sp.className = 'small';
      sp.textContent = text;
      lbl.append(cb, sp);
      return lbl;
    };

    sBox.appendChild(
      makeCheck(state.scan.ffprobe, l.ffprobeLbl, (v) => {
        state.scan.ffprobe = v;
      }),
    );
    sBox.appendChild(
      makeCheck(state.scan.mediainfo, l.mediainfoLbl, (v) => {
        state.scan.mediainfo = v;
      }),
    );
    grid.appendChild(sBox);

    // Content Types
    const ctBox = document.createElement('div');
    ctBox.className = 'mr-st-rule-box';
    const ctTitle = document.createElement('h3');
    ctTitle.className = 'mr-st-rule-box__title';
    ctTitle.textContent = l.contentTitle;
    ctBox.appendChild(ctTitle);
    [
      ['movies', l.ctMovies],
      ['series', l.ctSeries],
      ['anime', l.ctAnime],
      ['docs', l.ctDocs],
      ['audio', l.ctAudio],
    ].forEach(([key, txt]) => {
      ctBox.appendChild(
        makeCheck(state.scan.contentTypes[key], txt, (v) => {
          state.scan.contentTypes[key] = v;
        }),
      );
    });
    grid.appendChild(ctBox);

    container.appendChild(grid);

    // Visual CRON / Daily Scheduler
    const cronBox = document.createElement('div');
    cronBox.className = 'mr-st-rule-box';
    const cTitle = document.createElement('h3');
    cTitle.className = 'mr-st-rule-box__title';
    cTitle.textContent = l.schedTitle;
    cronBox.appendChild(cTitle);

    const freqGrp = document.createElement('div');
    freqGrp.className = 'd-flex flex-wrap gap-2';
    [
      ['manual', l.freqManual],
      ['daily', l.freqDaily],
      ['weekly', l.freqWeekly],
      ['monthly', l.freqMonthly],
    ].forEach(([val, txt]) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className =
        'btn btn-sm ' +
        (state.scan.schedule.freq === val ? 'btn-primary' : 'btn-outline-secondary');
      b.textContent = txt;
      b.addEventListener('click', () => {
        state.scan.schedule.freq = val;
        render(main);
      });
      freqGrp.appendChild(b);
    });
    cronBox.appendChild(freqGrp);

    if (state.scan.schedule.freq === 'weekly') {
      const dayRow = document.createElement('div');
      dayRow.className = 'mr-st-day-pills';
      const names = DAYS[lang] || DAYS.es;
      names.forEach((dn, idx) => {
        const active = state.scan.schedule.days.includes(idx);
        const pill = document.createElement('button');
        pill.type = 'button';
        pill.className = 'mr-st-day-pill';
        pill.setAttribute('aria-pressed', String(active));
        pill.textContent = dn;
        pill.addEventListener('click', () => {
          if (active) {
            state.scan.schedule.days = state.scan.schedule.days.filter((d) => d !== idx);
          } else {
            state.scan.schedule.days.push(idx);
          }
          render(main);
        });
        dayRow.appendChild(pill);
      });
      cronBox.appendChild(dayRow);
    }

    if (state.scan.schedule.freq !== 'manual') {
      const timeRow = document.createElement('div');
      timeRow.className = 'd-flex flex-wrap align-items-center gap-3';

      if (state.scan.schedule.freq === 'monthly') {
        const domWrap = document.createElement('label');
        domWrap.className = 'd-flex align-items-center gap-2 small';
        domWrap.appendChild(document.createTextNode(l.domLbl));
        const domSel = document.createElement('select');
        domSel.className = 'form-select form-select-sm w-auto mr-mono';
        for (let d = 1; d <= 28; d += 1) {
          const o = document.createElement('option');
          o.value = String(d);
          o.textContent = String(d);
          if (String(state.scan.schedule.dayOfMonth) === String(d)) o.selected = true;
          domSel.appendChild(o);
        }
        domSel.addEventListener('change', () => {
          state.scan.schedule.dayOfMonth = domSel.value;
          render(main);
        });
        domWrap.appendChild(domSel);
        timeRow.appendChild(domWrap);
      }

      const hWrap = document.createElement('label');
      hWrap.className = 'd-flex align-items-center gap-2 small';
      hWrap.appendChild(document.createTextNode(l.hourLbl));
      const hSel = document.createElement('select');
      hSel.className = 'form-select form-select-sm w-auto mr-mono';
      for (let i = 0; i < 24; i += 1) {
        const v = String(i).padStart(2, '0');
        const o = document.createElement('option');
        o.value = v;
        o.textContent = v;
        if (state.scan.schedule.hour === v) o.selected = true;
        hSel.appendChild(o);
      }
      hSel.addEventListener('change', () => {
        state.scan.schedule.hour = hSel.value;
        render(main);
      });
      hWrap.appendChild(hSel);

      const mWrap = document.createElement('label');
      mWrap.className = 'd-flex align-items-center gap-2 small';
      mWrap.appendChild(document.createTextNode(l.minLbl));
      const mSel = document.createElement('select');
      mSel.className = 'form-select form-select-sm w-auto mr-mono';
      ['00', '15', '30', '45'].forEach((v) => {
        const o = document.createElement('option');
        o.value = v;
        o.textContent = v;
        if (state.scan.schedule.minute === v) o.selected = true;
        mSel.appendChild(o);
      });
      mSel.addEventListener('change', () => {
        state.scan.schedule.minute = mSel.value;
        render(main);
      });
      mWrap.appendChild(mSel);

      timeRow.append(hWrap, mWrap);
      cronBox.appendChild(timeRow);
    }

    const cronInfo = buildCronInfo(l, lang);
    const preview = document.createElement('div');
    preview.className = 'mr-st-cron-preview';
    const sumEl = document.createElement('span');
    sumEl.className = 'small fw-semibold';
    sumEl.textContent = cronInfo.summary;
    const exprWrap = document.createElement('span');
    exprWrap.className = 'd-flex align-items-center gap-2 small';
    const eLbl = document.createElement('span');
    eLbl.className = 'text-body-secondary';
    eLbl.textContent = l.cronLbl;
    const expr = document.createElement('code');
    expr.className = 'mr-st-cron-expr mr-mono';
    expr.textContent = cronInfo.expr;
    exprWrap.append(eLbl, expr);
    preview.append(sumEl, exprWrap);
    cronBox.appendChild(preview);

    container.appendChild(cronBox);
  }

  /* ---------- Tab 3: Explorer ---------- */
  function collectAllDirPaths(node, prefix, set) {
    const p = prefix ? prefix + '/' + node.name : node.name;
    if (node.type === 'dir') {
      set.add(p);
      (node.children || []).forEach((c) => collectAllDirPaths(c, p, set));
    }
  }

  function renderExplorer(container, l, main) {
    const shell = window.MovieRecordShell;
    const dg = window.MovieRecordDataGrid;
    const node = getCurrentNode();
    const items = (node.children || []).slice();

    const toolbar = document.createElement('div');
    toolbar.className = 'mr-st-toolbar';

    const viewGrp = document.createElement('div');
    viewGrp.className = 'mr-st-toolbar__group';
    [
      ['table', l.viewTable],
      ['treesize', l.viewTree],
      ['heatmap', l.viewHeatmap],
    ].forEach(([val, lbl]) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className =
        'btn btn-sm ' + (state.explorerView === val ? 'btn-primary' : 'btn-outline-secondary');
      b.textContent = lbl;
      b.addEventListener('click', () => {
        state.explorerView = val;
        render(main);
      });
      viewGrp.appendChild(b);
    });

    const srcGrp = document.createElement('div');
    srcGrp.className = 'mr-st-toolbar__group';
    const srcPill = document.createElement('span');
    srcPill.className = 'mr-st-pill mr-st-pill--info';
    srcPill.textContent =
      state.sourceMode === 'fetch'
        ? l.srcFetch
        : state.sourceMode === 'local'
          ? l.srcLocal
          : l.srcFallback;

    const fileInput = document.createElement('input');
    fileInput.type = 'file';
    fileInput.accept = '.json,application/json';
    fileInput.className = 'mr-st-file-input';
    fileInput.id = 'mr-st-json-input';
    fileInput.addEventListener('change', () => {
      const f = fileInput.files && fileInput.files[0];
      if (!f) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const json = JSON.parse(String(reader.result || '{}'));
          state.rootTree = normalizeNode(
            Array.isArray(json) ? { name: f.name, children: json } : json,
          );
          state.sourceMode = 'local';
          state.pathStack = [];
          state.expandedPaths = new Set([state.rootTree.name]);
          shell.toast(l.srcLocal, '');
          render(main);
        } catch (_err) {
          shell.toast(l.jsonErr, 'error');
        }
      };
      reader.readAsText(f);
    });

    // Real <button type="button"> triggering hidden fileInput so height/alignment matches Reintentar fetch
    const loadBtn = document.createElement('button');
    loadBtn.type = 'button';
    loadBtn.className = 'btn btn-sm btn-outline-secondary';
    loadBtn.textContent = l.loadJson;
    loadBtn.addEventListener('click', () => fileInput.click());

    const retryBtn = document.createElement('button');
    retryBtn.type = 'button';
    retryBtn.className = 'btn btn-sm btn-outline-secondary';
    retryBtn.textContent = l.retryFetch;
    retryBtn.addEventListener('click', () => tryRuntimeFetch(main));

    srcGrp.append(srcPill, fileInput, loadBtn, retryBtn);
    toolbar.append(viewGrp, srcGrp);
    container.appendChild(toolbar);

    // Path breadcrumb bar (for Table & Baobab drill-down)
    if (state.explorerView !== 'treesize') {
      const pathBar = document.createElement('div');
      pathBar.className = 'mr-st-path';
      const rootBtn = document.createElement('button');
      rootBtn.type = 'button';
      rootBtn.className = 'mr-st-path__btn';
      rootBtn.textContent = state.rootTree.name || l.root;
      rootBtn.addEventListener('click', () => {
        state.pathStack = [];
        render(main);
      });
      pathBar.appendChild(rootBtn);
      state.pathStack.forEach((seg, idx) => {
        const sep = document.createElement('span');
        sep.className = 'mr-st-path__sep';
        sep.textContent = '/';
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'mr-st-path__btn';
        b.textContent = seg;
        b.addEventListener('click', () => {
          state.pathStack = state.pathStack.slice(0, idx + 1);
          render(main);
        });
        pathBar.append(sep, b);
      });
      if (state.pathStack.length) {
        const up = document.createElement('button');
        up.type = 'button';
        up.className = 'btn btn-sm btn-outline-secondary ms-auto';
        up.textContent = l.goUp;
        up.addEventListener('click', () => {
          state.pathStack.pop();
          render(main);
        });
        pathBar.appendChild(up);
      }
      container.appendChild(pathBar);
    }

    const openItemDrawer = (item, fullPath) => {
      if (!dg || !dg.openDetailDrawer) return;
      const meta = item.meta || {};
      const fields = [
        { label: l.drPath, value: fullPath, mono: true },
        { label: l.drType, value: item.type === 'dir' ? l.dir : l.file },
        { label: l.drSize, value: formatBytes(item.size), mono: true },
        { label: l.drFiles, value: String(item.files), mono: true },
      ];
      if (item.type === 'file') {
        fields.push({ label: l.drKind, value: meta.kind || '—' });
        fields.push({ label: l.drCodec, value: meta.codec || '—', mono: true });
        fields.push({ label: l.drSpec, value: meta.spec || '—', mono: true });
        fields.push({ label: l.drDuration, value: meta.duration || '—', mono: true });
      }
      dg.openDetailDrawer(item.name, fields);
    };

    if (state.explorerView === 'table') {
      if (!items.length) {
        const empty = document.createElement('p');
        empty.className = 'text-body-secondary mb-0';
        empty.textContent = l.emptyDir;
        container.appendChild(empty);
        return;
      }
      const prefix = [state.rootTree.name].concat(state.pathStack).join('/');
      const gridWrap = document.createElement('div');
      container.appendChild(gridWrap);

      dg.create(gridWrap, {
        rows: items,
        pageSize: 25,
        sortKey: 'size',
        sortDir: 'desc',
        showSearch: true,
        getRowId: (r) => r.name,
        labels: { searchPlaceholder: l.searchPlaceholder },
        onRowClick: (item) => openItemDrawer(item, prefix + '/' + item.name),
        columns: [
          {
            key: 'name',
            label: l.colName,
            mono: true,
            render: (item) => {
              const b = document.createElement('button');
              b.type = 'button';
              b.className = 'mr-st-name-btn';
              b.textContent = (item.type === 'dir' ? '▸ ' : '• ') + item.name;
              if (item.type === 'dir') {
                b.addEventListener('click', (ev) => {
                  ev.stopPropagation();
                  state.pathStack.push(item.name);
                  render(main);
                });
              } else {
                b.addEventListener('click', (ev) => {
                  ev.stopPropagation();
                  openItemDrawer(item, prefix + '/' + item.name);
                });
              }
              return b;
            },
          },
          {
            key: 'type',
            label: l.colType,
            render: (item) => {
              const sp = document.createElement('span');
              const isAudio = item.meta && item.meta.kind === 'audio';
              sp.className =
                'mr-st-pill ' +
                (item.type === 'dir' ? 'mr-st-pill--info' : isAudio ? 'mr-st-pill--warn' : '');
              sp.textContent =
                item.type === 'dir'
                  ? l.dir
                  : item.meta && item.meta.kind === 'audio'
                    ? 'Audio'
                    : item.meta && item.meta.kind === 'sidecar'
                      ? 'Sidecar'
                      : l.file;
              return sp;
            },
          },
          {
            key: 'codec',
            label: l.colCodec,
            mono: true,
            sortValue: (item) => (item.meta ? item.meta.codec : ''),
            render: (item) => (item.type === 'dir' ? '—' : (item.meta && item.meta.codec) || '—'),
          },
          {
            key: 'size',
            label: l.colSize,
            align: 'end',
            mono: true,
            sortValue: (item) => item.size,
            render: (item) => formatBytes(item.size),
          },
          {
            key: 'files',
            label: l.colFiles,
            align: 'end',
            mono: true,
            sortValue: (item) => item.files,
            render: (item) => String(item.files),
          },
          {
            key: 'actions',
            label: l.colActions,
            sortable: false,
            render: (item) => {
              const grp = document.createElement('div');
              grp.className = 'd-flex flex-wrap gap-1';
              if (item.type === 'dir') {
                const enterBtn = document.createElement('button');
                enterBtn.type = 'button';
                enterBtn.className = 'btn btn-sm btn-outline-info';
                enterBtn.textContent = l.enterDir;
                enterBtn.addEventListener('click', (ev) => {
                  ev.stopPropagation();
                  state.pathStack.push(item.name);
                  render(main);
                });
                grp.appendChild(enterBtn);
              }
              const qBtn = document.createElement('button');
              qBtn.type = 'button';
              qBtn.className = 'btn btn-sm btn-outline-primary';
              qBtn.textContent = l.quickQueue;
              qBtn.addEventListener('click', (ev) => {
                ev.stopPropagation();
                shell.toast(l.rulesAddedToast + item.name, '');
                state.activeTab = 'plan';
                render(main);
              });
              const exBtn = document.createElement('button');
              exBtn.type = 'button';
              exBtn.className = 'btn btn-sm btn-outline-secondary';
              exBtn.textContent = l.quickExclude;
              exBtn.addEventListener('click', (ev) => {
                ev.stopPropagation();
                if (!state.rules.exclusions.includes(item.name)) {
                  state.rules.exclusions.push(item.name);
                }
                shell.toast(l.excludedToast + item.name, 'warn');
                render(main);
              });
              grp.append(qBtn, exBtn);
              return grp;
            },
          },
        ],
      });
      return;
    }

    if (state.explorerView === 'treesize') {
      const tsBar = document.createElement('div');
      tsBar.className = 'd-flex flex-wrap gap-2';
      const expAll = document.createElement('button');
      expAll.type = 'button';
      expAll.className = 'btn btn-sm btn-outline-secondary';
      expAll.textContent = l.expandAll;
      expAll.addEventListener('click', () => {
        const next = new Set();
        collectAllDirPaths(state.rootTree, '', next);
        state.expandedPaths = next;
        render(main);
      });
      const colAll = document.createElement('button');
      colAll.type = 'button';
      colAll.className = 'btn btn-sm btn-outline-secondary';
      colAll.textContent = l.collapseAll;
      colAll.addEventListener('click', () => {
        state.expandedPaths = new Set([state.rootTree.name]);
        render(main);
      });
      tsBar.append(expAll, colAll);
      container.appendChild(tsBar);

      const rootTotal = Math.max(1, state.rootTree.size);

      function renderTreeNode(cur, pathKey, parentSize, depth) {
        const wrap = document.createElement('div');
        wrap.className = 'mr-st-ts-node';

        const isDir = cur.type === 'dir';
        const isExpanded = isDir && state.expandedPaths.has(pathKey);
        const pct = Math.max(
          cur.size > 0 ? 1 : 0,
          Math.min(100, Math.round((cur.size / Math.max(1, parentSize)) * 100)),
        );

        const row = document.createElement('div');
        row.className = 'mr-st-ts-row' + (isDir ? '' : ' mr-st-ts-row--file');

        const nameCol = document.createElement('div');
        nameCol.className = 'mr-st-ts-name';

        if (isDir) {
          const tBtn = document.createElement('button');
          tBtn.type = 'button';
          tBtn.className = 'mr-st-ts-toggle';
          tBtn.setAttribute('aria-expanded', String(isExpanded));
          tBtn.setAttribute('aria-label', (isExpanded ? 'Collapse ' : 'Expand ') + cur.name);
          tBtn.textContent = isExpanded ? '▾' : '▸';
          tBtn.addEventListener('click', () => {
            if (state.expandedPaths.has(pathKey)) {
              state.expandedPaths.delete(pathKey);
            } else {
              state.expandedPaths.add(pathKey);
            }
            render(main);
          });
          nameCol.appendChild(tBtn);
        } else {
          const sp = document.createElement('span');
          sp.className = 'mr-st-ts-spacer';
          nameCol.appendChild(sp);
        }

        const labelBtn = document.createElement('button');
        labelBtn.type = 'button';
        labelBtn.className = 'mr-st-ts-label';
        labelBtn.textContent = cur.name;
        labelBtn.addEventListener('click', () => {
          if (isDir) {
            if (state.expandedPaths.has(pathKey)) state.expandedPaths.delete(pathKey);
            else state.expandedPaths.add(pathKey);
            render(main);
          } else {
            openItemDrawer(cur, pathKey);
          }
        });
        nameCol.appendChild(labelBtn);

        const barWrap = document.createElement('div');
        barWrap.className = 'mr-st-ts-barwrap';
        const track = document.createElement('div');
        track.className = 'mr-st-ts-track';
        const fill = document.createElement('div');
        const isAudio = cur.meta && cur.meta.kind === 'audio';
        fill.className =
          'mr-st-ts-fill ' +
          (pct > 75 && isDir
            ? 'mr-st-ts-fill--heavy'
            : isAudio
              ? 'mr-st-ts-fill--audio'
              : isDir
                ? 'mr-st-ts-fill--dir'
                : '');
        fill.style.width = pct + '%';
        track.appendChild(fill);
        const pctEl = document.createElement('span');
        pctEl.className = 'mr-st-ts-pct';
        pctEl.textContent = pct + '%';
        barWrap.append(track, pctEl);

        const sizeCol = document.createElement('div');
        sizeCol.className = 'mr-mono mr-tabular text-end';
        sizeCol.textContent = formatBytes(cur.size);

        const filesCol = document.createElement('div');
        filesCol.className = 'mr-st-ts-files mr-mono mr-tabular text-end text-body-secondary';
        filesCol.textContent = cur.files + ' f';

        const act = document.createElement('button');
        act.type = 'button';
        act.className = 'btn btn-sm btn-outline-secondary';
        act.textContent = depth === 0 ? 'Info' : l.quickExclude;
        act.addEventListener('click', () => {
          if (depth === 0) {
            openItemDrawer(cur, pathKey);
            return;
          }
          if (!state.rules.exclusions.includes(cur.name)) state.rules.exclusions.push(cur.name);
          shell.toast(l.excludedToast + cur.name, 'warn');
          render(main);
        });

        row.append(nameCol, barWrap, sizeCol, filesCol, act);
        wrap.appendChild(row);

        if (isExpanded && cur.children && cur.children.length) {
          const kidsWrap = document.createElement('div');
          kidsWrap.className = 'mr-st-ts-children';
          const sortedKids = cur.children.slice().sort((a, b) => b.size - a.size);
          sortedKids.forEach((child) => {
            kidsWrap.appendChild(
              renderTreeNode(child, pathKey + '/' + child.name, Math.max(1, cur.size), depth + 1),
            );
          });
          wrap.appendChild(kidsWrap);
        }
        return wrap;
      }

      const treeWrap = document.createElement('div');
      treeWrap.className = 'mr-st-treesize';
      treeWrap.appendChild(renderTreeNode(state.rootTree, state.rootTree.name, rootTotal, 0));
      container.appendChild(treeWrap);
      return;
    }

    // Baobab heatmap view
    if (!items.length) {
      const empty = document.createElement('p');
      empty.className = 'text-body-secondary mb-0';
      empty.textContent = l.emptyDir;
      container.appendChild(empty);
      return;
    }
    const map = document.createElement('div');
    map.className = 'mr-st-baobab';
    const total = Math.max(
      1,
      items.reduce((acc, i) => acc + i.size, 0),
    );
    const prefix = [state.rootTree.name].concat(state.pathStack).join('/');
    items
      .slice()
      .sort((a, b) => b.size - a.size)
      .forEach((item, idx) => {
        const share = Math.max(1, Math.round((item.size / total) * 100));
        const tile = document.createElement('button');
        tile.type = 'button';
        tile.className = 'mr-st-tile mr-st-tile--c' + ((idx % 6) + 1);
        tile.style.flex = Math.max(1, share) + ' 1 ' + (140 + Math.min(200, share * 3)) + 'px';
        tile.title = item.name + ' · ' + formatBytes(item.size) + ' (' + share + '%)';
        tile.addEventListener('click', () => {
          if (item.type === 'dir') {
            state.pathStack.push(item.name);
            render(main);
          } else {
            openItemDrawer(item, prefix + '/' + item.name);
          }
        });
        const name = document.createElement('div');
        name.className = 'mr-st-tile__name';
        name.textContent = (item.type === 'dir' ? '▸ ' : '') + item.name;
        const meta = document.createElement('div');
        meta.className = 'mr-st-tile__meta';
        const sz = document.createElement('span');
        sz.textContent = formatBytes(item.size);
        const pct = document.createElement('span');
        pct.textContent = share + '% · ' + item.files + ' f';
        meta.append(sz, pct);
        tile.append(name, meta);
        map.appendChild(tile);
      });
    container.appendChild(map);
  }

  /* ---------- Tab 4: Normalize (Rules + Duplicates + Resolution Queue) ---------- */
  function renderNormalize(container, l, main) {
    // Rules Section
    const rulesHead = document.createElement('h2');
    rulesHead.className = 'mr-st-card__title';
    rulesHead.textContent = l.normRulesHead;
    container.appendChild(rulesHead);

    const grid = document.createElement('div');
    grid.className = 'mr-st-rules-grid';

    // Layout box
    const layoutBox = document.createElement('div');
    layoutBox.className = 'mr-st-rule-box';
    const lTitle = document.createElement('h3');
    lTitle.className = 'mr-st-rule-box__title';
    lTitle.textContent = l.rulesLayoutTitle;
    layoutBox.appendChild(lTitle);
    [
      ['by-work', l.layoutByWork],
      ['flat', l.layoutFlat],
    ].forEach(([val, txt]) => {
      const lbl = document.createElement('label');
      lbl.className = 'form-check d-flex align-items-center gap-2';
      const r = document.createElement('input');
      r.type = 'radio';
      r.name = 'mr-layout';
      r.className = 'form-check-input mt-0';
      r.checked = state.rules.layout === val;
      r.addEventListener('change', () => {
        state.rules.layout = val;
        render(main);
      });
      const sp = document.createElement('span');
      sp.textContent = txt;
      lbl.append(r, sp);
      layoutBox.appendChild(lbl);
    });
    grid.appendChild(layoutBox);

    // Titles, audio template & sidecars box
    const metaBox = document.createElement('div');
    metaBox.className = 'mr-st-rule-box';
    const mTitle = document.createElement('h3');
    mTitle.className = 'mr-st-rule-box__title';
    mTitle.textContent = l.rulesMetaTitle;
    metaBox.appendChild(mTitle);

    const makeCheck = (checked, text, onChange) => {
      const lbl = document.createElement('label');
      lbl.className = 'form-check d-flex align-items-start gap-2';
      const cb = document.createElement('input');
      cb.type = 'checkbox';
      cb.className = 'form-check-input mt-1';
      cb.checked = checked;
      cb.addEventListener('change', () => onChange(cb.checked));
      const sp = document.createElement('span');
      sp.textContent = text;
      lbl.append(cb, sp);
      return lbl;
    };

    metaBox.appendChild(
      makeCheck(state.rules.spanishTitles, l.esTitles, (v) => {
        state.rules.spanishTitles = v;
        render(main);
      }),
    );
    metaBox.appendChild(
      makeCheck(state.rules.keepTechTags, l.keepTech, (v) => {
        state.rules.keepTechTags = v;
        render(main);
      }),
    );

    const atLbl = document.createElement('label');
    atLbl.className = 'form-label mt-1 mb-0 small';
    atLbl.textContent = l.audioTplLbl;
    const atInp = document.createElement('input');
    atInp.type = 'text';
    atInp.className = 'form-control form-control-sm mr-mono';
    atInp.value = state.rules.audioTemplate;
    atInp.addEventListener('input', () => {
      state.rules.audioTemplate = atInp.value || 'audio/{artist}/{year} - {album}/';
    });

    const scLbl = document.createElement('label');
    scLbl.className = 'form-label mt-1 mb-0 small';
    scLbl.textContent = l.sidecarLbl;
    const scSel = document.createElement('select');
    scSel.className = 'form-select form-select-sm';
    [
      ['move', l.sidecarMove],
      ['review', l.sidecarReview],
      ['leave', l.sidecarLeave],
    ].forEach(([val, txt]) => {
      const o = document.createElement('option');
      o.value = val;
      o.textContent = txt;
      if (state.rules.sidecars === val) o.selected = true;
      scSel.appendChild(o);
    });
    scSel.addEventListener('change', () => {
      state.rules.sidecars = scSel.value;
      render(main);
    });
    metaBox.append(atLbl, atInp, scLbl, scSel);
    grid.appendChild(metaBox);

    // Pinned aliases box
    const pinBox = document.createElement('div');
    pinBox.className = 'mr-st-rule-box';
    const pTitle = document.createElement('h3');
    pTitle.className = 'mr-st-rule-box__title';
    pTitle.textContent = l.pinnedTitle;
    const pNote = document.createElement('p');
    pNote.className = 'small text-body-secondary mb-0';
    pNote.textContent = l.pinnedNote;
    const pChips = document.createElement('div');
    pChips.className = 'mr-st-chips';
    state.rules.pinnedAliases.forEach((alias) => {
      const chip = document.createElement('span');
      chip.className = 'mr-st-chip';
      chip.textContent = '★ ' + alias;
      pChips.appendChild(chip);
    });
    pinBox.append(pTitle, pNote, pChips);
    grid.appendChild(pinBox);

    // Exclusions box
    const exBox = document.createElement('div');
    exBox.className = 'mr-st-rule-box';
    const eTitle = document.createElement('h3');
    eTitle.className = 'mr-st-rule-box__title';
    eTitle.textContent = l.exclTitle;
    const eChips = document.createElement('div');
    eChips.className = 'mr-st-chips';
    state.rules.exclusions.forEach((ex, idx) => {
      const chip = document.createElement('span');
      chip.className = 'mr-st-chip';
      const txt = document.createElement('span');
      txt.textContent = ex;
      const rm = document.createElement('button');
      rm.type = 'button';
      rm.setAttribute('aria-label', 'Remove ' + ex);
      rm.textContent = '×';
      rm.addEventListener('click', () => {
        state.rules.exclusions.splice(idx, 1);
        render(main);
      });
      chip.append(txt, rm);
      eChips.appendChild(chip);
    });
    const addRow = document.createElement('div');
    addRow.className = 'd-flex gap-2';
    const inp = document.createElement('input');
    inp.type = 'text';
    inp.className = 'form-control form-control-sm';
    inp.placeholder = l.exclPlaceholder;
    const addBtn = document.createElement('button');
    addBtn.type = 'button';
    addBtn.className = 'btn btn-sm btn-primary';
    addBtn.textContent = l.add;
    addBtn.addEventListener('click', () => {
      const v = inp.value.trim();
      if (!v) return;
      if (!state.rules.exclusions.includes(v)) state.rules.exclusions.push(v);
      render(main);
    });
    addRow.append(inp, addBtn);
    exBox.append(eTitle, eChips, addRow);
    grid.appendChild(exBox);

    container.appendChild(grid);

    // Duplicates Section
    const dupHead = document.createElement('h3');
    dupHead.className = 'mr-st-section-title';
    dupHead.textContent = l.normDupesHead;
    container.appendChild(dupHead);

    const dAlert = document.createElement('div');
    dAlert.className = 'alert alert-warning mb-0';
    dAlert.textContent = l.dupesBanner;
    container.appendChild(dAlert);

    const dList = document.createElement('div');
    dList.className = 'mr-st-group-list';
    state.duplicates.forEach((g) => {
      const card = document.createElement('div');
      card.className =
        'mr-st-group ' +
        (g.decision !== 'pending'
          ? 'mr-st-group--done'
          : g.kind === 'exact'
            ? 'mr-st-group--exact'
            : '');

      const top = document.createElement('div');
      top.className = 'd-flex flex-wrap align-items-center justify-content-between gap-2';
      const titleWrap = document.createElement('div');
      titleWrap.className = 'd-flex flex-wrap align-items-center gap-2';
      const idEl = document.createElement('span');
      idEl.className = 'mr-mono fw-semibold';
      idEl.textContent = g.id;
      const tEl = document.createElement('strong');
      tEl.textContent = g.title;
      const kPill = document.createElement('span');
      kPill.className =
        'mr-st-pill ' + (g.kind === 'exact' ? 'mr-st-pill--warn' : 'mr-st-pill--info');
      kPill.textContent = g.kind === 'exact' ? l.exact : l.probable;
      titleWrap.append(idEl, tEl, kPill);

      const stPill = document.createElement('span');
      stPill.className =
        'mr-st-pill ' +
        (g.decision === 'keep-both'
          ? 'mr-st-pill--ok'
          : g.decision === 'quarantine'
            ? 'mr-st-pill--warn'
            : '');
      stPill.textContent =
        g.decision === 'keep-both'
          ? l.statusKeepBoth
          : g.decision === 'quarantine'
            ? l.statusQuarantine
            : l.statusPending;
      top.append(titleWrap, stPill);

      const files = document.createElement('div');
      files.className = 'mr-st-group__files';
      const hashLine = document.createElement('div');
      hashLine.className = 'text-body-secondary';
      hashLine.textContent = g.hash;
      files.appendChild(hashLine);
      g.files.forEach((f) => {
        const line = document.createElement('div');
        line.textContent = f;
        files.appendChild(line);
      });

      const acts = document.createElement('div');
      acts.className = 'mr-st-group__actions';
      const keepBtn = document.createElement('button');
      keepBtn.type = 'button';
      keepBtn.className =
        'btn btn-sm ' + (g.decision === 'keep-both' ? 'btn-success' : 'btn-outline-success');
      keepBtn.textContent = l.keepBoth;
      keepBtn.addEventListener('click', () => {
        g.decision = 'keep-both';
        render(main);
      });
      const qBtn = document.createElement('button');
      qBtn.type = 'button';
      qBtn.className =
        'btn btn-sm ' + (g.decision === 'quarantine' ? 'btn-warning' : 'btn-outline-warning');
      qBtn.textContent = l.quarantine;
      qBtn.addEventListener('click', () => {
        g.decision = 'quarantine';
        render(main);
      });
      const rst = document.createElement('button');
      rst.type = 'button';
      rst.className = 'btn btn-sm btn-outline-secondary';
      rst.textContent = l.resetAction;
      rst.addEventListener('click', () => {
        g.decision = 'pending';
        render(main);
      });
      acts.append(keepBtn, qBtn, rst);

      card.append(top, files, acts);
      dList.appendChild(card);
    });
    container.appendChild(dList);

    // Resolution Queue Section
    const qHead = document.createElement('h3');
    qHead.className = 'mr-st-section-title';
    qHead.textContent = l.normQueueHead;
    container.appendChild(qHead);

    const qAlert = document.createElement('div');
    qAlert.className = 'alert alert-info mb-0';
    qAlert.textContent = l.queueBanner;
    container.appendChild(qAlert);

    const qList = document.createElement('div');
    qList.className = 'mr-st-group-list';
    state.queue.forEach((item) => {
      const card = document.createElement('div');
      card.className =
        'mr-st-group ' +
        (item.status === 'approved'
          ? 'mr-st-group--done'
          : item.kind === 'collision' || item.kind === 'orphan'
            ? 'mr-st-group--error'
            : '');

      const top = document.createElement('div');
      top.className = 'd-flex flex-wrap align-items-center justify-content-between gap-2';
      const left = document.createElement('div');
      left.className = 'd-flex flex-wrap align-items-center gap-2';
      const idEl = document.createElement('span');
      idEl.className = 'mr-mono fw-semibold';
      idEl.textContent = item.id;
      const kPill = document.createElement('span');
      kPill.className = 'mr-st-pill mr-st-pill--info';
      kPill.textContent = item.kind.toUpperCase();
      left.append(idEl, kPill);
      if (item.untrustedAi) {
        const ai = document.createElement('span');
        ai.className = 'mr-st-pill mr-st-pill--untrusted';
        ai.textContent = l.untrustedAi;
        left.appendChild(ai);
      }

      const st = document.createElement('span');
      st.className =
        'mr-st-pill ' +
        (item.status === 'approved'
          ? 'mr-st-pill--ok'
          : item.status === 'deferred'
            ? 'mr-st-pill--warn'
            : '');
      st.textContent =
        item.status === 'approved'
          ? l.statusApproved
          : item.status === 'manual'
            ? l.statusManual
            : item.status === 'deferred'
              ? l.statusDeferred
              : l.statusPending;
      top.append(left, st);

      const box = document.createElement('div');
      box.className = 'mr-st-group__files';
      const pLine = document.createElement('div');
      pLine.textContent = item.path;
      const sLine = document.createElement('div');
      sLine.className = 'text-body-secondary';
      sLine.textContent = (item.untrustedAi ? l.aiHint + ' ' : '→ ') + item.suggestion;
      const dLine = document.createElement('div');
      dLine.className = 'text-body-secondary';
      dLine.textContent = item.detail;
      box.append(pLine, sLine, dLine);

      const acts = document.createElement('div');
      acts.className = 'mr-st-group__actions';
      const approve = document.createElement('button');
      approve.type = 'button';
      approve.className = 'btn btn-sm btn-outline-success';
      approve.textContent = l.acceptHint;
      approve.addEventListener('click', () => {
        item.status = 'approved';
        render(main);
      });
      const manual = document.createElement('button');
      manual.type = 'button';
      manual.className = 'btn btn-sm btn-outline-secondary';
      manual.textContent = l.keepManual;
      manual.addEventListener('click', () => {
        item.status = 'manual';
        render(main);
      });
      const defer = document.createElement('button');
      defer.type = 'button';
      defer.className = 'btn btn-sm btn-outline-warning';
      defer.textContent = l.skipItem;
      defer.addEventListener('click', () => {
        item.status = 'deferred';
        render(main);
      });
      acts.append(approve, manual, defer);

      card.append(top, box, acts);
      qList.appendChild(card);
    });
    container.appendChild(qList);
  }

  /* ---------- Tab 5: Plan & Storage Jobs ---------- */
  function renderPlan(container, l) {
    const shell = window.MovieRecordShell;
    const rows = buildPlanRows();
    const readyCount = rows.filter((r) => r.safety === 'ready' || r.safety === 'quarantine').length;
    const blockedCount = rows.filter((r) => r.safety === 'blocked').length;
    const exclCount = rows.filter((r) => r.safety === 'excluded').length;

    const head = document.createElement('div');
    head.className = 'mr-st-card__head';
    const info = document.createElement('div');
    const h = document.createElement('h2');
    h.className = 'mr-st-card__title';
    h.textContent = l.planTitle;
    const p = document.createElement('p');
    p.className = 'small text-body-secondary mb-0';
    p.textContent = l.planSub;
    info.append(h, p);

    const launch = document.createElement('button');
    launch.type = 'button';
    launch.className = 'btn btn-primary';
    launch.textContent = l.launchJob;
    launch.addEventListener('click', () => {
      const now = new Date().toISOString().slice(11, 19);
      const job = shell.jobs.add({
        type: 'STORAGE_NORMALIZE',
        title: 'Normalización + Plan revisable (' + readyCount + ' ops)',
        source: state.rootTree.name + ' (' + state.rules.layout + ')',
        status: 'running',
        progress: 8,
        stage: 0,
        leaseOwner: 'runner-01 (fence #421)',
        itemsTotal: rows.length * 40,
        itemsDone: 12,
        warnings: blockedCount,
        errors: 0,
        logs: [
          '[' + now + '] INFO  STORAGE_NORMALIZE created from Storage Hub',
          '[' +
            now +
            '] INFO  Staging -> Verify -> Journal pipeline initialized (layout=' +
            state.rules.layout +
            ')',
          '[' + now + '] WARN  ' + blockedCount + ' items held back by safety blocks',
        ],
      });
      shell.toast(l.jobCreated + job.id, '');
      shell.navigate('jobs.html?type=storage&job=' + encodeURIComponent(job.id));
    });
    head.append(info, launch);
    container.appendChild(head);

    const strip = document.createElement('div');
    strip.className = 'mr-st-summary-strip';
    [
      [l.planOps, String(rows.length)],
      [l.planReady, String(readyCount)],
      [l.planBlocked, String(blockedCount)],
      [l.planExcluded, String(exclCount)],
    ].forEach(([lbl, val]) => {
      const sp = document.createElement('span');
      sp.textContent = lbl + ' ' + val;
      strip.appendChild(sp);
    });
    container.appendChild(strip);

    const wrap = document.createElement('div');
    wrap.className = 'table-responsive';
    const table = document.createElement('table');
    table.className = 'table table-sm align-middle mb-0';
    const thead = document.createElement('thead');
    const hr = document.createElement('tr');
    [l.colBefore, l.colAfter, l.colRule, l.colSafety].forEach((txt) => {
      const th = document.createElement('th');
      th.textContent = txt;
      hr.appendChild(th);
    });
    thead.appendChild(hr);
    const tbody = document.createElement('tbody');
    rows.forEach((r) => {
      const tr = document.createElement('tr');
      const tdB = document.createElement('td');
      tdB.className = 'mr-st-diff-old';
      tdB.textContent = r.before;
      const tdA = document.createElement('td');
      tdA.className = r.safety === 'blocked' ? 'mr-st-diff-blocked' : 'mr-st-diff-new';
      tdA.textContent = r.after;
      const tdR = document.createElement('td');
      tdR.className = 'small';
      tdR.textContent = r.rule;
      const tdS = document.createElement('td');
      tdS.appendChild(safetyPill(r.safety, l));
      tr.append(tdB, tdA, tdR, tdS);
      tbody.appendChild(tr);
    });
    table.append(thead, tbody);
    wrap.appendChild(table);
    container.appendChild(wrap);

    // Embedded storage-filtered jobs list
    const jHead = document.createElement('div');
    jHead.className =
      'd-flex flex-wrap align-items-center justify-content-between gap-2 pt-3 border-top';
    const jTitle = document.createElement('h3');
    jTitle.className = 'mr-st-card__title mb-0';
    jTitle.textContent = l.embeddedJobsTitle;
    const allLink = document.createElement('a');
    allLink.href = 'jobs.html?type=storage';
    allLink.className = 'btn btn-sm btn-outline-secondary';
    allLink.textContent = l.viewAllJobs;
    jHead.append(jTitle, allLink);
    container.appendChild(jHead);

    const storageJobs = shell.jobs
      .list()
      .filter((j) => !j.type || String(j.type).startsWith('STORAGE_'));

    if (!storageJobs.length) {
      const empty = document.createElement('p');
      empty.className = 'small text-body-secondary mb-0';
      empty.textContent = l.noStorageJobs;
      container.appendChild(empty);
      return;
    }

    const jWrap = document.createElement('div');
    jWrap.className = 'mr-st-jobs-mini';
    storageJobs.slice(0, 6).forEach((j) => {
      const a = document.createElement('a');
      a.className = 'mr-st-job-mini';
      a.href = 'jobs.html?type=storage&job=' + encodeURIComponent(j.id);

      const top = document.createElement('div');
      top.className = 'mr-st-job-mini__top';
      const left = document.createElement('span');
      left.className = 'd-flex flex-wrap align-items-center gap-2';
      const idEl = document.createElement('span');
      idEl.className = 'mr-mono fw-semibold small';
      idEl.textContent = j.id;
      const tEl = document.createElement('span');
      tEl.className = 'small fw-semibold';
      tEl.textContent = j.title;
      left.append(idEl, tEl);

      const stPill = document.createElement('span');
      stPill.className =
        'mr-st-pill ' +
        (j.status === 'done'
          ? 'mr-st-pill--ok'
          : j.status === 'running'
            ? 'mr-st-pill--info'
            : j.status === 'error' || j.status === 'cancelled'
              ? 'mr-st-pill--error'
              : 'mr-st-pill--warn');
      stPill.textContent =
        String(j.status || 'queued').toUpperCase() + ' · ' + (Number(j.progress) || 0) + '%';
      top.append(left, stPill);

      const pct = Math.max(0, Math.min(100, Number(j.progress) || 0));
      const prog = document.createElement('div');
      prog.className = 'progress';
      prog.style.height = '6px';
      const bar = document.createElement('div');
      bar.className =
        'progress-bar ' +
        (j.status === 'done'
          ? 'mr-st-prog-bar--success'
          : j.status === 'error' || j.status === 'cancelled'
            ? 'mr-st-prog-bar--error'
            : j.status === 'running'
              ? 'mr-st-prog-bar--accent'
              : 'mr-st-prog-bar--warn');
      bar.style.width = pct + '%';
      prog.appendChild(bar);

      a.append(top, prog);
      jWrap.appendChild(a);
    });
    container.appendChild(jWrap);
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
    hRight.className = 'mr-page-head__actions';
    const simBadge = document.createElement('span');
    simBadge.className = 'mr-st-pill mr-st-pill--warn';
    simBadge.textContent = l.simBadge;
    hRight.appendChild(simBadge);
    head.append(hLeft, hRight);
    main.appendChild(head);

    const normPending =
      state.duplicates.filter((d) => d.decision === 'pending').length +
      state.queue.filter((q) => q.status === 'pending').length;

    const tabs = document.createElement('div');
    tabs.className = 'mr-st-tabs';
    tabs.setAttribute('role', 'tablist');
    [
      ['1', 'units', l.tabUnits, String(state.units.length)],
      ['2', 'scan', l.tabScan, String(state.scan.selectedUnits.length)],
      ['3', 'explorer', l.tabExplorer, String((getCurrentNode().children || []).length)],
      ['4', 'normalize', l.tabNormalize, String(normPending)],
      ['5', 'plan', l.tabPlan, String(buildPlanRows().length)],
    ].forEach(([stepNum, id, lbl, count]) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'mr-st-tab';
      btn.setAttribute('role', 'tab');
      btn.setAttribute('aria-selected', String(state.activeTab === id));
      const num = document.createElement('span');
      num.className = 'mr-st-tab__step';
      num.textContent = stepNum;
      const txt = document.createElement('span');
      txt.textContent = lbl;
      const cnt = document.createElement('span');
      cnt.className = 'mr-st-tab__count';
      cnt.textContent = count;
      btn.append(num, txt, cnt);
      btn.addEventListener('click', () => {
        state.activeTab = id;
        render(main);
      });
      tabs.appendChild(btn);
    });
    main.appendChild(tabs);

    const panel = document.createElement('section');
    panel.className = 'mr-st-card';
    panel.setAttribute('role', 'tabpanel');
    if (state.activeTab === 'units') renderUnits(panel, l, main);
    else if (state.activeTab === 'scan') renderScan(panel, l, lang, main);
    else if (state.activeTab === 'explorer') renderExplorer(panel, l, main);
    else if (state.activeTab === 'normalize') renderNormalize(panel, l, main);
    else renderPlan(panel, l);
    main.appendChild(panel);
  }

  document.addEventListener('DOMContentLoaded', async () => {
    const res = await window.MovieRecordShell.mountShell({ page: 'storage' });
    render(res.main);
    window.MovieRecordShell.prefs.subscribe(() => render(res.main));
    tryRuntimeFetch(res.main);
  });
})();
