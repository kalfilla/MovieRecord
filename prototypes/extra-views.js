/* MovieRecord Extra Domain Views Prototype Module
 * Attaches window.MovieRecordExtraViews = {
 *   renderJobDetail(ctx), renderNormalization(ctx), renderLibraries(ctx), renderKeycloakLogin(ctx), bind(view, root, ctx)
 * }.
 * Synthetic data only. Zero external requests. Localized in es / en / ca.
 */
(function () {
  'use strict';

  var activeJobTimer = null;

  var STRINGS = {
    es: {
      // Job Detail
      jobTitle: 'Detalle del trabajo · JOB-2048',
      jobSub: 'Escaneo incremental multi-fuente con arrendamiento (lease) y revisión final.',
      start: 'Iniciar',
      pause: 'Pausar',
      cancel: 'Cancelar',
      retry: 'Reintentar',
      goReview: 'Revisar normalización →',
      stages: [
        'Descubrimiento',
        'Inspección',
        'Huellas (SHA-256)',
        'Detección duplicados',
        'Resumen y revisión',
      ],
      overall: 'Progreso global',
      throughput: 'Rendimiento',
      eta: 'ETA estimada',
      logTitle: 'Consola de eventos en vivo (.mr-mono)',
      // Normalization
      normTitle: 'Normalización y duplicados',
      normSub: 'Plan Before → After revisable. Sin cambios en disco hasta aprobación explícita.',
      tabPlan: 'Plan de renombrado',
      tabDups: 'Duplicados',
      layoutWork: 'Por obra',
      layoutFlat: 'Plano',
      aiBadge: '✦ Sugerencia IA (no confiable)',
      ruleBadge: '⚙ Regla determinista',
      blockedBadge: '✕ Bloqueado',
      approveCount: function (n, total) {
        return n + ' de ' + total + ' cambios aprobados';
      },
      // Libraries
      libTitle: 'Bibliotecas curadas y permisos',
      libSub: 'Constructor tipado, publicaciones atómicas y matriz de acceso por perfil.',
      publishRev: 'Publicar revisión atómica',
      simFailRev: 'Simular fallo (rollback)',
      matrixTitle: 'Matriz de permisos por perfil',
      previewMatches: 'Títulos coincidentes (vista previa)',
      // Keycloak
      kcTitle: 'Acceso al Centro de Mando',
      kcSub: 'Autenticación OIDC + PKCE delegada en Keycloak 26.',
      kcUser: 'Usuario',
      kcPass: 'Contraseña',
      kcRemember: 'Recordar sesión en este equipo',
      kcSignIn: 'Iniciar sesión',
      kcDevFill: 'Relleno rápido (dev)',
      kcVerifyOtp: 'Verificar código OTP',
      kcState: 'Simular estado',
    },
    en: {
      jobTitle: 'Job detail · JOB-2048',
      jobSub: 'Incremental multi-source scan with lease fencing and review handoff.',
      start: 'Start',
      pause: 'Pause',
      cancel: 'Cancel',
      retry: 'Retry',
      goReview: 'Review normalization →',
      stages: [
        'Discovery',
        'Inspection',
        'Fingerprints (SHA-256)',
        'Duplicate detection',
        'Summary & review',
      ],
      overall: 'Overall progress',
      throughput: 'Throughput',
      eta: 'Estimated ETA',
      logTitle: 'Live event log (.mr-mono)',
      normTitle: 'Normalization & duplicates',
      normSub: 'Reviewable Before → After plan. Nothing mutates disk without explicit approval.',
      tabPlan: 'Rename plan',
      tabDups: 'Duplicates',
      layoutWork: 'Per-work',
      layoutFlat: 'Flat',
      aiBadge: '✦ AI suggestion (untrusted)',
      ruleBadge: '⚙ Deterministic rule',
      blockedBadge: '✕ Blocked',
      approveCount: function (n, total) {
        return n + ' of ' + total + ' changes approved';
      },
      libTitle: 'Curated libraries & grants',
      libSub: 'Typed filter builder, atomic revision publishes, and per-profile grant matrix.',
      publishRev: 'Publish atomic revision',
      simFailRev: 'Simulate failure (rollback)',
      matrixTitle: 'Per-profile grant matrix',
      previewMatches: 'Matching titles (live preview)',
      kcTitle: 'Command Center Sign In',
      kcSub: 'OIDC + PKCE authentication delegated to Keycloak 26.',
      kcUser: 'Username',
      kcPass: 'Password',
      kcRemember: 'Remember this device',
      kcSignIn: 'Sign in',
      kcDevFill: 'Quick fill (dev)',
      kcVerifyOtp: 'Verify OTP code',
      kcState: 'Simulate state',
    },
    ca: {
      jobTitle: 'Detall del treball · JOB-2048',
      jobSub: 'Escaneig incremental multi-font amb arrendament (lease) i revisió final.',
      start: 'Iniciar',
      pause: 'Pausar',
      cancel: 'Cancel·lar',
      retry: 'Reintentar',
      goReview: 'Revisar normalització →',
      stages: [
        'Descobriment',
        'Inspecció',
        'Empremtes (SHA-256)',
        'Detecció duplicats',
        'Resum i revisió',
      ],
      overall: 'Progrés global',
      throughput: 'Rendiment',
      eta: 'ETA estimada',
      logTitle: 'Consola d’esdeveniments en viu (.mr-mono)',
      normTitle: 'Normalització i duplicats',
      normSub: 'Pla Before → After revisable. Sense canvis al disc fins a aprovació explícita.',
      tabPlan: 'Pla de canvi de nom',
      tabDups: 'Duplicats',
      layoutWork: 'Per obra',
      layoutFlat: 'Pla',
      aiBadge: '✦ Suggeriment IA (no fiable)',
      ruleBadge: '⚙ Regla determinista',
      blockedBadge: '✕ Bloquejat',
      approveCount: function (n, total) {
        return n + ' de ' + total + ' canvis aprovats';
      },
      libTitle: 'Biblioteques curades i permisos',
      libSub: 'Constructor tipat, publicacions atòmiques i matriu d’accés per perfil.',
      publishRev: 'Publicar revisió atòmica',
      simFailRev: 'Simular fallada (rollback)',
      matrixTitle: 'Matriu de permisos per perfil',
      previewMatches: 'Títols coincidents (vista prèvia)',
      kcTitle: 'Accés al Centre de Comandament',
      kcSub: 'Autenticació OIDC + PKCE delegada a Keycloak 26.',
      kcUser: 'Usuari',
      kcPass: 'Contrasenya',
      kcRemember: 'Recordar aquest dispositiu',
      kcSignIn: 'Iniciar sessió',
      kcDevFill: 'Emplenat ràpid (dev)',
      kcVerifyOtp: 'Verificar codi OTP',
      kcState: 'Simular estat',
    },
  };

  var jobState = {
    status: 'paused', // 'idle' | 'running' | 'paused' | 'cancelled' | 'done'
    progress: 42,
    fence: 42,
    sources: [
      { id: 'src-1', label: 'S:\\Peliculas + S:\\Anime', progress: 58, files: 840, speed: 48 },
      { id: 'src-2', label: '//demo-nas/media', progress: 26, files: 620, speed: 34 },
    ],
    logs: [
      { ts: '00:12:01', lvl: 'info', msg: 'Lease acquired · worker-04 fence=#42' },
      { ts: '00:12:03', lvl: 'ok', msg: 'Source S:\\ reachable (read-only verified)' },
      { ts: '00:12:06', lvl: 'info', msg: 'Hashing SHA-256 chunks for One Piece S20…' },
      { ts: '00:12:09', lvl: 'warn', msg: 'Probable duplicate detected: Akira (1988) [4K vs BD]' },
    ],
  };

  var normState = {
    tab: 'plan', // 'plan' | 'dups'
    layout: 'per-work', // 'per-work' | 'flat'
    items: [
      {
        id: 'n1',
        oldName: 'OP_1015_1080p_RAW.mkv',
        workTarget: 'Anime/One Piece/Season 20/One Piece - S20E1015 [1080p].mkv',
        flatTarget: 'One Piece - S20E1015 [1080p].mkv',
        origin: 'rule',
        note: 'Pinned alias preserved: One Piece',
        approved: true,
      },
      {
        id: 'n2',
        oldName: 'KnY_Mugen_Train_4K_ES.mkv',
        workTarget: 'Anime/Kimetsu no Yaiba/Kimetsu no Yaiba - Tren Infinito (2020) [2160p].mkv',
        flatTarget: 'Kimetsu no Yaiba - Tren Infinito (2020) [2160p].mkv',
        origin: 'rule',
        note: 'Pinned alias + Spanish release title',
        approved: true,
      },
      {
        id: 'n3',
        oldName: 'Spirited.Away.2001.x265.mkv',
        workTarget: 'Peliculas/El viaje de Chihiro (2001)/El viaje de Chihiro (2001) [1080p].mkv',
        flatTarget: 'El viaje de Chihiro (2001) [1080p].mkv',
        origin: 'ai',
        note: 'AI suggests Spanish title match (confidence 0.87 — verify)',
        approved: false,
      },
      {
        id: 'n4',
        oldName: 'Dune2_copy_final.mkv',
        workTarget: 'Peliculas/Dune Parte Dos (2024)/Dune Parte Dos (2024) [2160p HDR].mkv',
        flatTarget: 'Dune Parte Dos (2024) [2160p HDR].mkv',
        origin: 'blocked',
        note: 'Collision: target already exists at destination',
        approved: false,
      },
      {
        id: 'n5',
        oldName: '..\\escape\\movie.mkv',
        workTarget: '[BLOCKED]',
        flatTarget: '[BLOCKED]',
        origin: 'blocked',
        note: 'Traversal segment (..) strictly rejected',
        approved: false,
      },
      {
        id: 'n6',
        oldName: 'BR2049_subs.srt',
        workTarget: 'Peliculas/Blade Runner 2049 (2017)/[ambiguous-sidecar].srt',
        flatTarget: '[ambiguous-sidecar].srt',
        origin: 'blocked',
        note: 'Ambiguous sidecar: 2 editions share folder',
        approved: false,
      },
    ],
  };

  var libState = {
    selectedId: 'cine-familiar',
    revision: 14,
    lastNotice: '',
    chips: { '4k': true, esAudio: true, kidSafe: false, animeOnly: false },
    pinnedInclude: ['El viaje de Chihiro (2001)', 'Mi vecino Totoro (1988)'],
    pinnedExclude: ['Extras sin clasificar'],
    libraries: [
      { id: 'cine-familiar', name: 'CineFamiliar', rev: 14, count: 42 },
      { id: 'anime-hd', name: 'Anime HD', rev: 9, count: 18 },
      { id: 'clasicos-4k', name: 'Clásicos 4K', rev: 5, count: 11 },
      { id: 'infantil', name: 'Infantil', rev: 12, count: 16 },
    ],
    grants: {
      'cine-familiar': { Admin: true, Familia: true, Infantil: false },
      'anime-hd': { Admin: true, Familia: true, Infantil: false },
      'clasicos-4k': { Admin: true, Familia: false, Infantil: false },
      infantil: { Admin: true, Familia: true, Infantil: true },
    },
    searchScope: {
      Admin: 'GLOBAL',
      Familia: 'ASSIGNED',
      Infantil: 'NONE',
    },
  };

  var SAMPLE_CATALOG = [
    {
      title: 'Dune: Parte Dos (2024)',
      col: 'films',
      is4k: true,
      esAudio: true,
      kidSafe: false,
      rating: 'ES-ICAA: NR-12',
    },
    {
      title: 'El viaje de Chihiro (2001)',
      col: 'anime',
      is4k: false,
      esAudio: true,
      kidSafe: true,
      rating: 'ES-ICAA: APTA',
    },
    {
      title: 'One Piece',
      col: 'anime',
      is4k: false,
      esAudio: true,
      kidSafe: true,
      rating: 'ES-ICAA: NR-12',
    },
    {
      title: 'Kimetsu no Yaiba · Tren Infinito',
      col: 'anime',
      is4k: true,
      esAudio: true,
      kidSafe: false,
      rating: 'ES-ICAA: NR-16',
    },
    {
      title: 'Mi vecino Totoro (1988)',
      col: 'anime',
      is4k: false,
      esAudio: true,
      kidSafe: true,
      rating: 'ES-ICAA: APTA',
    },
    {
      title: 'Blade Runner 2049 (2017)',
      col: 'films',
      is4k: true,
      esAudio: true,
      kidSafe: false,
      rating: 'ES-ICAA: NR-16',
    },
    {
      title: 'Planeta Tierra III',
      col: 'docs',
      is4k: true,
      esAudio: true,
      kidSafe: true,
      rating: 'ES-ICAA: APTA',
    },
  ];

  var kcState = {
    mode: 'normal', // 'normal' | 'invalid' | 'disabled' | 'expired' | 'mfa'
    username: '',
    password: '',
    showPass: false,
    remember: true,
    otp: '',
  };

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

  function stopTimer() {
    if (activeJobTimer) {
      clearInterval(activeJobTimer);
      activeJobTimer = null;
    }
  }

  function formatNow() {
    var d = new Date();
    return (
      String(d.getHours()).padStart(2, '0') +
      ':' +
      String(d.getMinutes()).padStart(2, '0') +
      ':' +
      String(d.getSeconds()).padStart(2, '0')
    );
  }

  function pushLog(lvl, msg) {
    jobState.logs.push({ ts: formatNow(), lvl: lvl, msg: msg });
    if (jobState.logs.length > 40) jobState.logs.shift();
  }

  /* ================= 1. JOB DETAIL ================= */
  function renderJobDetail(ctx) {
    var s = S(ctx);
    var bc =
      ctx && typeof ctx.renderBreadcrumbs === 'function'
        ? ctx.renderBreadcrumbs(['Operaciones', 'Trabajos', 'JOB-2048'])
        : '';
    var stageIdx = Math.min(4, Math.floor(jobState.progress / 20));
    var speedTotal =
      jobState.status === 'running' ? jobState.sources[0].speed + jobState.sources[1].speed : 0;
    var etaSec =
      speedTotal > 0 ? Math.max(0, Math.round(((100 - jobState.progress) * 14) / 10)) : 0;
    var stBadge =
      jobState.status === 'running'
        ? 'status--accent'
        : jobState.status === 'done'
          ? 'status--success'
          : jobState.status === 'cancelled'
            ? 'status--error'
            : 'status--warn';

    return (
      bc +
      '<div class="page-heading"><div><h1 class="mr-display">' +
      esc(s.jobTitle) +
      '</h1><p class="text-secondary mb-0">' +
      esc(s.jobSub) +
      '</p></div>' +
      '<div class="d-flex flex-wrap gap-2 align-items-center">' +
      '<span class="lease-badge">⚿ lease-04 · fence #' +
      jobState.fence +
      '</span>' +
      '<span class="status-pill ' +
      stBadge +
      '">' +
      esc(jobState.status.toUpperCase()) +
      '</span>' +
      '</div></div>' +
      '<div class="d-flex flex-wrap gap-2 mb-3">' +
      '<button type="button" class="btn btn-primary btn-sm" id="jd-start"' +
      (jobState.status === 'running' || jobState.status === 'done' ? ' disabled' : '') +
      '>▶ ' +
      esc(s.start) +
      '</button>' +
      '<button type="button" class="btn btn-secondary btn-sm" id="jd-pause"' +
      (jobState.status !== 'running' ? ' disabled' : '') +
      '>⏸ ' +
      esc(s.pause) +
      '</button>' +
      '<button type="button" class="btn btn-outline-danger btn-sm" id="jd-cancel"' +
      (jobState.status === 'cancelled' || jobState.status === 'done' ? ' disabled' : '') +
      '>✕ ' +
      esc(s.cancel) +
      '</button>' +
      '<button type="button" class="btn btn-outline-primary btn-sm" id="jd-retry">↻ ' +
      esc(s.retry) +
      '</button>' +
      '<button type="button" class="btn btn-success btn-sm ms-auto" id="jd-go-norm">' +
      esc(s.goReview) +
      '</button></div>' +
      '<div class="pipeline-stepper">' +
      s.stages
        .map(function (stName, idx) {
          var cls =
            jobState.status === 'done' || idx < stageIdx
              ? 'pipeline-step--done'
              : idx === stageIdx && jobState.status === 'cancelled'
                ? 'pipeline-step--error'
                : idx === stageIdx
                  ? 'pipeline-step--active'
                  : '';
          return (
            '<div class="pipeline-step ' +
            cls +
            '">' +
            '<span class="pipeline-step__index">0' +
            (idx + 1) +
            ' / 05</span>' +
            '<span class="pipeline-step__title">' +
            esc(stName) +
            '</span></div>'
          );
        })
        .join('') +
      '</div>' +
      '<div class="card mb-3"><div class="card-body">' +
      '<div class="d-flex flex-wrap justify-content-between align-items-center mb-2 gap-2">' +
      '<strong class="mr-mono">' +
      esc(s.overall) +
      '</strong>' +
      '<div class="d-flex gap-3 mr-mono mr-tabular small text-secondary">' +
      '<span>' +
      esc(s.throughput) +
      ': <strong style="color:var(--mr-accent);">' +
      speedTotal +
      ' files/s</strong></span>' +
      '<span>' +
      esc(s.eta) +
      ': <strong>' +
      (jobState.status === 'done' ? '00s' : etaSec + 's') +
      '</strong></span>' +
      '<span><strong style="color:var(--mr-text);">' +
      Math.round(jobState.progress) +
      '%</strong></span>' +
      '</div></div>' +
      '<div class="progress" style="height:14px;"><div class="progress-bar' +
      (jobState.status === 'running' ? ' progress-bar-striped progress-bar-animated' : '') +
      '" style="width:' +
      Math.round(jobState.progress) +
      '%;"></div></div></div></div>' +
      '<div class="source-progress-grid">' +
      jobState.sources
        .map(function (src) {
          return (
            '<div class="source-progress-card">' +
            '<div class="d-flex justify-content-between mb-1"><code class="mr-mono small fw-semibold">' +
            esc(src.label) +
            '</code><span class="mr-mono mr-tabular small">' +
            Math.round(src.progress) +
            '%</span></div>' +
            '<div class="progress mb-2"><div class="progress-bar" style="width:' +
            Math.round(src.progress) +
            '%;background-color:var(--mr-chart-2);"></div></div>' +
            '<div class="small text-secondary mr-mono mr-tabular">' +
            src.files +
            ' files · ' +
            (jobState.status === 'running' ? src.speed : 0) +
            ' files/s</div></div>'
          );
        })
        .join('') +
      '</div>' +
      '<div class="card"><div class="card-header mr-mono small fw-semibold">' +
      esc(s.logTitle) +
      '</div><div class="card-body p-2"><div class="log-console" id="jd-log">' +
      jobState.logs
        .map(function (ln) {
          return (
            '<div class="log-line">' +
            '<span class="text-secondary">' +
            esc(ln.ts) +
            '</span>' +
            '<span class="log-level--' +
            esc(ln.lvl) +
            ' text-uppercase fw-semibold">' +
            esc(ln.lvl) +
            '</span>' +
            '<span>' +
            esc(ln.msg) +
            '</span></div>'
          );
        })
        .join('') +
      '</div></div></div>'
    );
  }

  /* ================= 2. NORMALIZATION & DUPLICATES ================= */
  function renderNormalization(ctx) {
    var s = S(ctx);
    var bc =
      ctx && typeof ctx.renderBreadcrumbs === 'function'
        ? ctx.renderBreadcrumbs(['Operaciones', s.normTitle])
        : '';
    var approvedCount = normState.items.filter(function (i) {
      return i.approved && i.origin !== 'blocked';
    }).length;
    var actionableTotal = normState.items.filter(function (i) {
      return i.origin !== 'blocked';
    }).length;

    var planHtml =
      '<div class="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3">' +
      '<div class="btn-group btn-group-sm" role="group" aria-label="Target layout">' +
      '<button type="button" class="btn ' +
      (normState.layout === 'per-work' ? 'btn-primary' : 'btn-outline-secondary') +
      '" data-norm-layout="per-work">' +
      esc(s.layoutWork) +
      '</button>' +
      '<button type="button" class="btn ' +
      (normState.layout === 'flat' ? 'btn-primary' : 'btn-outline-secondary') +
      '" data-norm-layout="flat">' +
      esc(s.layoutFlat) +
      '</button></div>' +
      '<div class="d-flex align-items-center gap-2">' +
      '<span class="mr-mono mr-tabular small text-secondary">' +
      esc(s.approveCount(approvedCount, actionableTotal)) +
      '</span>' +
      '<button type="button" class="btn btn-primary btn-sm" id="norm-queue"' +
      (approvedCount === 0 ? ' disabled' : '') +
      '>Queue approved (' +
      approvedCount +
      ')</button></div></div>' +
      '<div class="table-responsive border rounded-1" style="background:var(--mr-surface);"><table class="table align-middle">' +
      '<thead><tr><th style="width:42px;"></th><th>Before → After (.mr-mono)</th><th>Origin</th><th>Notes</th></tr></thead><tbody>' +
      normState.items
        .map(function (it) {
          var target = normState.layout === 'per-work' ? it.workTarget : it.flatTarget;
          var rowCls =
            it.origin === 'blocked'
              ? 'diff-row diff-row--blocked'
              : it.origin === 'ai'
                ? 'diff-row diff-row--ai'
                : 'diff-row diff-row--rule';
          var badge =
            it.origin === 'blocked'
              ? '<span class="origin-badge origin-badge--blocked">' +
                esc(s.blockedBadge) +
                '</span>'
              : it.origin === 'ai'
                ? '<span class="origin-badge origin-badge--ai">' + esc(s.aiBadge) + '</span>'
                : '<span class="origin-badge origin-badge--rule">' + esc(s.ruleBadge) + '</span>';
          return (
            '<tr class="' +
            rowCls +
            '">' +
            '<td><input type="checkbox" class="form-check-input" data-norm-check="' +
            it.id +
            '"' +
            (it.approved ? ' checked' : '') +
            (it.origin === 'blocked' ? ' disabled' : '') +
            ' aria-label="Approve ' +
            esc(it.oldName) +
            '" /></td>' +
            '<td class="mr-mono small"><span class="diff-old">' +
            esc(it.oldName) +
            '</span><span class="diff-arrow">→</span><span class="' +
            (it.origin === 'blocked' ? 'text-danger fw-semibold' : 'diff-new') +
            '">' +
            esc(target) +
            '</span></td>' +
            '<td>' +
            badge +
            '</td>' +
            '<td class="small text-secondary">' +
            esc(it.note) +
            '</td></tr>'
          );
        })
        .join('') +
      '</tbody></table></div>';

    var dupsHtml =
      '<div class="dup-card">' +
      '<div class="d-flex flex-wrap justify-content-between align-items-center gap-2">' +
      '<strong>Dune: Parte Dos (2024) · Exact byte duplicate</strong>' +
      '<span class="origin-badge origin-badge--blocked">SHA-256 MATCH</span></div>' +
      '<div class="small mr-mono text-secondary mt-1">sha256: 7f9c12ab…84e1 · 24.03 GiB</div>' +
      '<div class="dup-pair">' +
      '<div class="dup-side"><div class="small fw-semibold mb-1">Keep (Primary)</div><div class="mr-mono small">S:\\Peliculas\\Dune Parte Dos (2024)\\Dune.2160p.mkv</div><div class="small text-secondary mt-1">HEVC 10-bit · HDR10 · EAC3 ES/EN</div></div>' +
      '<div class="dup-side"><div class="small fw-semibold mb-1 text-warning">Duplicate candidate</div><div class="mr-mono small">//demo-nas/media/Incoming/Dune2_copy_final.mkv</div><div class="small text-secondary mt-1">Exact hash match · never auto-deleted</div></div>' +
      '</div></div>' +
      '<div class="dup-card">' +
      '<div class="d-flex flex-wrap justify-content-between align-items-center gap-2">' +
      '<strong>Akira (1988) · Probable match (different edition)</strong>' +
      '<span class="origin-badge origin-badge--ai">PROBABLE MATCH</span></div>' +
      '<div class="small text-secondary mt-1">Same title/duration (2h 04m), different bitrate &amp; mastering. Keep both variants visible.</div>' +
      '<div class="dup-pair">' +
      '<div class="dup-side"><div class="small fw-semibold mb-1">Variant A · 4K Remaster</div><div class="mr-mono small">S:\\Anime\\Akira (1988)\\Akira.2160p.Remaster.mkv</div><div class="small text-secondary mt-1">16.33 GiB · HDR · JA TrueHD / ES</div></div>' +
      '<div class="dup-side"><div class="small fw-semibold mb-1">Variant B · Blu-ray 1080p</div><div class="mr-mono small">//demo-nas/media/Anime/Akira_1988_BD.mkv</div><div class="small text-secondary mt-1">8.12 GiB · SDR · JA / ES / CA</div></div>' +
      '</div></div>';

    return (
      bc +
      '<div class="page-heading"><div><h1 class="mr-display">' +
      esc(s.normTitle) +
      '</h1><p class="text-secondary mb-0">' +
      esc(s.normSub) +
      '</p></div></div>' +
      '<div class="ds-subtabs" role="tablist">' +
      '<button type="button" role="tab" class="ds-subtab" data-norm-tab="plan" aria-selected="' +
      (normState.tab === 'plan') +
      '">⇄ ' +
      esc(s.tabPlan) +
      '</button>' +
      '<button type="button" role="tab" class="ds-subtab" data-norm-tab="dups" aria-selected="' +
      (normState.tab === 'dups') +
      '">◫ ' +
      esc(s.tabDups) +
      ' (2)</button></div>' +
      (normState.tab === 'dups' ? dupsHtml : planHtml)
    );
  }

  /* ================= 3. CURATED LIBRARIES ================= */
  function renderLibraries(ctx) {
    var s = S(ctx);
    var bc =
      ctx && typeof ctx.renderBreadcrumbs === 'function'
        ? ctx.renderBreadcrumbs(['Administración', s.libTitle])
        : '';
    var matches = SAMPLE_CATALOG.filter(function (it) {
      if (libState.chips['4k'] && !it.is4k) return false;
      if (libState.chips.esAudio && !it.esAudio) return false;
      if (libState.chips.kidSafe && !it.kidSafe) return false;
      if (libState.chips.animeOnly && it.col !== 'anime') return false;
      return true;
    });

    return (
      bc +
      '<div class="page-heading"><div><h1 class="mr-display">' +
      esc(s.libTitle) +
      '</h1><p class="text-secondary mb-0">' +
      esc(s.libSub) +
      '</p></div></div>' +
      '<div class="d-flex flex-wrap gap-2 mb-3">' +
      libState.libraries
        .map(function (lb) {
          return (
            '<button type="button" class="mr-chip" data-lib-select="' +
            lb.id +
            '" aria-pressed="' +
            (libState.selectedId === lb.id) +
            '">' +
            esc(lb.name) +
            ' <span class="text-secondary">r' +
            lb.rev +
            '</span></button>'
          );
        })
        .join('') +
      '</div>' +
      '<div class="lib-revision-box">' +
      '<div><div class="mr-mono fw-semibold">Active Revision: <span style="color:var(--mr-accent);">Rev #' +
      libState.revision +
      '</span></div>' +
      '<div class="small text-secondary">' +
      esc(
        libState.lastNotice ||
          'Pinned inclusions apply first, then exclusions, before atomic pointer switch.',
      ) +
      '</div></div>' +
      '<div class="d-flex gap-2">' +
      '<button type="button" class="btn btn-primary btn-sm" id="lib-publish">' +
      esc(s.publishRev) +
      ' → #' +
      (libState.revision + 1) +
      '</button>' +
      '<button type="button" class="btn btn-outline-danger btn-sm" id="lib-fail">' +
      esc(s.simFailRev) +
      '</button></div></div>' +
      '<div class="lib-builder-grid mb-4">' +
      '<div class="card"><div class="card-header mr-mono small fw-semibold">Typed filter chips &amp; overrides</div><div class="card-body">' +
      '<div class="d-flex flex-wrap gap-2 mb-3">' +
      [
        ['4k', '2160p / 4K'],
        ['esAudio', 'Audio ES'],
        ['kidSafe', 'Kid-safe (APTA / NR-12)'],
        ['animeOnly', 'Collection: Anime'],
      ]
        .map(function (pair) {
          var active = Boolean(libState.chips[pair[0]]);
          return (
            '<button type="button" class="mr-chip" data-lib-chip="' +
            pair[0] +
            '" aria-pressed="' +
            active +
            '">' +
            (active ? '✓ ' : '+ ') +
            pair[1] +
            '</button>'
          );
        })
        .join('') +
      '</div>' +
      '<div class="small fw-semibold text-success mb-1">Pinned inclusions</div>' +
      '<div class="d-flex flex-wrap gap-1 mb-2">' +
      libState.pinnedInclude
        .map(function (p) {
          return '<span class="origin-badge origin-badge--rule">+ ' + esc(p) + '</span>';
        })
        .join('') +
      '</div>' +
      '<div class="small fw-semibold text-danger mb-1">Pinned exclusions</div>' +
      '<div class="d-flex flex-wrap gap-1">' +
      libState.pinnedExclude
        .map(function (p) {
          return '<span class="origin-badge origin-badge--blocked">− ' + esc(p) + '</span>';
        })
        .join('') +
      '</div></div></div>' +
      '<div class="card"><div class="card-header mr-mono small fw-semibold">' +
      esc(s.previewMatches) +
      ' (' +
      matches.length +
      ')</div><div class="card-body p-0"><div class="list-group list-group-flush">' +
      (matches.length
        ? matches
            .map(function (m) {
              return (
                '<div class="list-group-item d-flex justify-content-between align-items-center gap-2">' +
                '<div><div class="fw-medium small">' +
                esc(m.title) +
                '</div><div class="mr-mono text-secondary" style="font-size:11px;">' +
                esc(m.col) +
                ' · ' +
                esc(m.rating) +
                '</div></div>' +
                '<span class="badge rounded-pill border mr-mono" style="color:var(--mr-accent-secondary);border-color:var(--mr-border-strong)!important;">' +
                (m.is4k ? '4K' : '1080p') +
                '</span></div>'
              );
            })
            .join('')
        : '<div class="p-3 text-secondary small mr-mono">No titles match current filters.</div>') +
      '</div></div></div></div>' +
      '<div class="card"><div class="card-header mr-mono small fw-semibold">' +
      esc(s.matrixTitle) +
      '</div><div class="table-responsive"><table class="table grant-matrix align-middle">' +
      '<thead><tr><th>Library</th><th>Admin<div class="small fw-normal text-secondary">Scope: ' +
      libState.searchScope.Admin +
      '</div></th><th>Familia<div class="small fw-normal text-secondary">Scope: ' +
      libState.searchScope.Familia +
      '</div></th><th>Infantil<div class="small fw-normal text-secondary">Scope: ' +
      libState.searchScope.Infantil +
      '</div></th></tr></thead><tbody>' +
      libState.libraries
        .map(function (lb) {
          var row = libState.grants[lb.id] || {};
          return (
            '<tr><td class="fw-semibold mr-mono">' +
            esc(lb.name) +
            '</td>' +
            ['Admin', 'Familia', 'Infantil']
              .map(function (prof) {
                var on = Boolean(row[prof]);
                return (
                  '<td><button type="button" class="mr-chip" data-lib-grant="' +
                  lb.id +
                  ':' +
                  prof +
                  '" aria-pressed="' +
                  on +
                  '">' +
                  (on ? '✓ Grant' : '—') +
                  '</button></td>'
                );
              })
              .join('') +
            '</tr>'
          );
        })
        .join('') +
      '</tbody></table></div></div>'
    );
  }

  /* ================= 4. KEYCLOAK 26 LOGIN ================= */
  function renderKeycloakLogin(ctx) {
    var s = S(ctx);
    var lang = (ctx && ctx.state && ctx.state.language) || 'es';
    var feedback = '';
    if (kcState.mode === 'invalid') {
      feedback =
        '<div class="alert alert-danger py-2"><strong>✕</strong><span>Invalid username or password.</span></div>';
    } else if (kcState.mode === 'disabled') {
      feedback =
        '<div class="alert alert-danger py-2"><strong>⊘</strong><span>Account is disabled. Contact the MovieRecord administrator.</span></div>';
    } else if (kcState.mode === 'expired') {
      feedback =
        '<div class="alert alert-warning py-2"><strong>◷</strong><span>Your session expired. Sign in again to continue.</span></div>';
    }

    var formBody =
      kcState.mode === 'mfa'
        ? '<div class="mb-3"><label class="form-label" for="kc-otp">Authenticator OTP (6 digits)</label>' +
          '<input id="kc-otp" class="form-control kc-otp-input" maxlength="6" inputmode="numeric" placeholder="000000" value="' +
          esc(kcState.otp) +
          '" /></div>' +
          '<button type="submit" class="btn btn-primary w-100">' +
          esc(s.kcVerifyOtp) +
          '</button>' +
          '<button type="button" class="btn btn-ghost btn-sm w-100 mt-2" data-kc-mode="normal">← Back to password</button>'
        : '<div class="mb-3"><label class="form-label" for="kc-user">' +
          esc(s.kcUser) +
          '</label><input id="kc-user" class="form-control mr-mono" autocomplete="username" value="' +
          esc(kcState.username) +
          '" placeholder="admin" /></div>' +
          '<div class="mb-3"><label class="form-label" for="kc-pass">' +
          esc(s.kcPass) +
          '</label><div class="input-group"><input id="kc-pass" class="form-control" type="' +
          (kcState.showPass ? 'text' : 'password') +
          '" autocomplete="current-password" value="' +
          esc(kcState.password) +
          '" placeholder="••••••" /><button type="button" class="btn btn-outline-secondary" id="kc-eye" aria-label="Toggle password">' +
          (kcState.showPass ? '🙈' : '👁') +
          '</button></div></div>' +
          '<div class="form-check form-switch mb-3"><input class="form-check-input" type="checkbox" id="kc-rem"' +
          (kcState.remember ? ' checked' : '') +
          ' /><label class="form-check-label small" for="kc-rem">' +
          esc(s.kcRemember) +
          '</label></div>' +
          '<button type="submit" class="btn btn-primary w-100">' +
          esc(s.kcSignIn) +
          '</button>' +
          '<div class="kc-divider">' +
          esc(s.kcDevFill) +
          '</div>' +
          '<div class="kc-quickfill">' +
          '<button type="button" class="mr-chip" data-kc-fill="admin">admin / admin</button>' +
          '<button type="button" class="mr-chip" data-kc-fill="user">user / user</button>' +
          '</div>';

    return (
      '<div class="d-flex flex-wrap align-items-center gap-2 mb-3">' +
      '<span class="mr-mono small text-secondary">' +
      esc(s.kcState) +
      ':</span>' +
      [
        ['normal', 'Normal'],
        ['invalid', 'Invalid credentials'],
        ['disabled', 'Disabled'],
        ['expired', 'Expired'],
        ['mfa', 'MFA OTP'],
      ]
        .map(function (st) {
          return (
            '<button type="button" class="mr-chip" data-kc-mode="' +
            st[0] +
            '" aria-pressed="' +
            (kcState.mode === st[0]) +
            '">' +
            st[1] +
            '</button>'
          );
        })
        .join('') +
      '<div class="ms-auto btn-group btn-group-sm">' +
      ['es', 'en', 'ca']
        .map(function (l) {
          return (
            '<button type="button" class="btn ' +
            (lang === l ? 'btn-primary' : 'btn-outline-secondary') +
            '" data-kc-lang="' +
            l +
            '">' +
            l.toUpperCase() +
            '</button>'
          );
        })
        .join('') +
      '</div></div>' +
      '<div class="kc-login-shell">' +
      '<div class="kc-login-card">' +
      '<div class="kc-login-brand">' +
      '<span class="mr-brand-logo mr-brand-logo--hero" id="kc-brand-logo">' +
      '<img class="brand-logo mr-brand-logo__fallback" src="brand/movierecord.svg" alt="MovieRecord" />' +
      '</span>' +
      '<span class="kc-realm-badge">⚿ realm: movierecord-dev</span>' +
      '<h1 class="mr-display h4 mb-0">' +
      esc(s.kcTitle) +
      '</h1>' +
      '<p class="small text-secondary mb-0">' +
      esc(s.kcSub) +
      '</p></div>' +
      feedback +
      '<form id="kc-form" novalidate>' +
      formBody +
      '</form></div>' +
      '<div class="kc-footer">© 2026 <strong>MovieRecord</strong> · Keycloak 26 Theme Prototype</div>' +
      '</div>'
    );
  }

  function rerenderView(view, root, ctx) {
    if (!root) return;
    if (view === 'job-detail') root.innerHTML = renderJobDetail(ctx);
    else if (view === 'normalization') root.innerHTML = renderNormalization(ctx);
    else if (view === 'libraries') root.innerHTML = renderLibraries(ctx);
    else if (view === 'keycloak-login') root.innerHTML = renderKeycloakLogin(ctx);
    bind(view, root, ctx);
  }

  function startJobLoop(root, ctx) {
    stopTimer();
    if (jobState.status !== 'running') return;
    activeJobTimer = setInterval(function () {
      if (!document.body.contains(root) || !root.querySelector('#jd-log')) {
        stopTimer();
        return;
      }
      if (jobState.status !== 'running') {
        stopTimer();
        return;
      }
      jobState.sources[0].progress = Math.min(100, jobState.sources[0].progress + 6);
      jobState.sources[1].progress = Math.min(100, jobState.sources[1].progress + 5);
      jobState.progress = (jobState.sources[0].progress + jobState.sources[1].progress) / 2;
      if (jobState.progress >= 100) {
        jobState.progress = 100;
        jobState.status = 'done';
        pushLog('ok', 'Scan complete · 1,460 files indexed · 6 rename diffs ready for review.');
        stopTimer();
      } else {
        pushLog(
          'info',
          'Processed batch at ' +
            Math.round(jobState.progress) +
            '% · fence #' +
            jobState.fence +
            ' active',
        );
      }
      rerenderView('job-detail', root, ctx);
      var logEl = root.querySelector('#jd-log');
      if (logEl) logEl.scrollTop = logEl.scrollHeight;
    }, 900);
  }

  function bind(view, root, ctx) {
    if (view !== 'job-detail') {
      stopTimer();
    }
    if (!root) return;

    if (view === 'job-detail') {
      var startBtn = root.querySelector('#jd-start');
      var pauseBtn = root.querySelector('#jd-pause');
      var cancelBtn = root.querySelector('#jd-cancel');
      var retryBtn = root.querySelector('#jd-retry');
      var goNormBtn = root.querySelector('#jd-go-norm');
      if (startBtn) {
        startBtn.addEventListener('click', function () {
          jobState.status = 'running';
          pushLog('info', 'Scan resumed · worker-04 holding lease.');
          rerenderView(view, root, ctx);
          startJobLoop(root, ctx);
        });
      }
      if (pauseBtn) {
        pauseBtn.addEventListener('click', function () {
          jobState.status = 'paused';
          stopTimer();
          pushLog('warn', 'Scan paused by operator.');
          rerenderView(view, root, ctx);
        });
      }
      if (cancelBtn) {
        cancelBtn.addEventListener('click', function () {
          jobState.status = 'cancelled';
          stopTimer();
          pushLog('err', 'Scan cancelled · partial catalog preserved.');
          rerenderView(view, root, ctx);
        });
      }
      if (retryBtn) {
        retryBtn.addEventListener('click', function () {
          jobState.fence += 1;
          jobState.progress = 0;
          jobState.sources[0].progress = 0;
          jobState.sources[1].progress = 0;
          jobState.status = 'running';
          pushLog('info', 'Restarted scan · new fence #' + jobState.fence);
          rerenderView(view, root, ctx);
          startJobLoop(root, ctx);
        });
      }
      if (goNormBtn) {
        goNormBtn.addEventListener('click', function () {
          var navTarget = document.querySelector(
            '[data-view="normalization"], [data-route="normalization"]',
          );
          if (navTarget) {
            navTarget.click();
          } else {
            rerenderView('normalization', root, ctx);
          }
        });
      }
      if (jobState.status === 'running' && !activeJobTimer) {
        startJobLoop(root, ctx);
      }
      return;
    }

    if (view === 'normalization') {
      root.querySelectorAll('[data-norm-tab]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          normState.tab = btn.getAttribute('data-norm-tab');
          rerenderView(view, root, ctx);
        });
      });
      root.querySelectorAll('[data-norm-layout]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          normState.layout = btn.getAttribute('data-norm-layout');
          rerenderView(view, root, ctx);
        });
      });
      root.querySelectorAll('[data-norm-check]').forEach(function (chk) {
        chk.addEventListener('change', function () {
          var id = chk.getAttribute('data-norm-check');
          normState.items.forEach(function (it) {
            if (it.id === id) it.approved = chk.checked;
          });
          rerenderView(view, root, ctx);
        });
      });
      var qBtn = root.querySelector('#norm-queue');
      if (qBtn) {
        qBtn.addEventListener('click', function () {
          if (ctx && typeof ctx.showToast === 'function') {
            ctx.showToast({
              tone: 'success',
              title: 'Normalization job queued',
              message: 'Deterministic staging journal created (dry run).',
            });
          }
        });
      }
      return;
    }

    if (view === 'libraries') {
      root.querySelectorAll('[data-lib-select]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          libState.selectedId = btn.getAttribute('data-lib-select');
          rerenderView(view, root, ctx);
        });
      });
      root.querySelectorAll('[data-lib-chip]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var k = btn.getAttribute('data-lib-chip');
          libState.chips[k] = !libState.chips[k];
          rerenderView(view, root, ctx);
        });
      });
      root.querySelectorAll('[data-lib-grant]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var parts = btn.getAttribute('data-lib-grant').split(':');
          libState.grants[parts[0]][parts[1]] = !libState.grants[parts[0]][parts[1]];
          rerenderView(view, root, ctx);
        });
      });
      var pubBtn = root.querySelector('#lib-publish');
      if (pubBtn) {
        pubBtn.addEventListener('click', function () {
          libState.revision += 1;
          libState.lastNotice = 'Published Rev #' + libState.revision + ' atomically.';
          if (ctx && typeof ctx.showToast === 'function') {
            ctx.showToast({
              tone: 'success',
              title: 'Library published',
              message: 'Rev #' + libState.revision + ' is now live.',
            });
          }
          rerenderView(view, root, ctx);
        });
      }
      var failBtn = root.querySelector('#lib-fail');
      if (failBtn) {
        failBtn.addEventListener('click', function () {
          libState.lastNotice =
            'Refresh failed; Rev #' + libState.revision + ' remains active (zero downtime).';
          if (ctx && typeof ctx.showToast === 'function') {
            ctx.showToast({
              tone: 'error',
              title: 'Publish rolled back',
              message: 'Previous revision #' + libState.revision + ' kept live.',
            });
          }
          rerenderView(view, root, ctx);
        });
      }
      return;
    }

    if (view === 'keycloak-login') {
      var logoEl = root.querySelector('#kc-brand-logo');
      if (logoEl) {
        if (ctx && typeof ctx.mountGlitchHero === 'function') {
          ctx.mountGlitchHero(logoEl);
        } else if (
          window.MovieRecordLogoGlitch &&
          typeof window.MovieRecordLogoGlitch.mount === 'function'
        ) {
          window.MovieRecordLogoGlitch.mount(logoEl);
        }
      }
      root.querySelectorAll('[data-kc-mode]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          kcState.mode = btn.getAttribute('data-kc-mode');
          rerenderView(view, root, ctx);
        });
      });
      root.querySelectorAll('[data-kc-lang]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var l = btn.getAttribute('data-kc-lang');
          if (ctx && typeof ctx.onPrefChange === 'function') ctx.onPrefChange('language', l);
          else rerenderView(view, root, ctx);
        });
      });
      root.querySelectorAll('[data-kc-fill]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var u = btn.getAttribute('data-kc-fill');
          kcState.username = u;
          kcState.password = u;
          rerenderView(view, root, ctx);
        });
      });
      var eyeBtn = root.querySelector('#kc-eye');
      if (eyeBtn) {
        eyeBtn.addEventListener('click', function () {
          kcState.showPass = !kcState.showPass;
          rerenderView(view, root, ctx);
        });
      }
      var rem = root.querySelector('#kc-rem');
      if (rem) {
        rem.addEventListener('change', function () {
          kcState.remember = rem.checked;
        });
      }
      var form = root.querySelector('#kc-form');
      if (form) {
        form.addEventListener('submit', function (e) {
          e.preventDefault();
          if (ctx && typeof ctx.showToast === 'function') {
            ctx.showToast({
              tone: 'success',
              title: 'OIDC Demo',
              message:
                kcState.mode === 'mfa'
                  ? 'OTP verified (synthetic).'
                  : 'PKCE login submitted for ' + (kcState.username || 'admin') + '.',
            });
          }
        });
      }
    }
  }

  window.MovieRecordExtraViews = {
    renderJobDetail: renderJobDetail,
    renderNormalization: renderNormalization,
    renderLibraries: renderLibraries,
    renderKeycloakLogin: renderKeycloakLogin,
    bind: bind,
  };
})();
