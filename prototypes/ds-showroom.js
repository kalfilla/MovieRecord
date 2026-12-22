/* MovieRecord Self-Documenting Design System Showroom (4-Tab Module)
 * Attaches window.MovieRecordDsShowroom = { render(ctx), bind(root, ctx) }.
 * Synthetic data only. Zero external requests. Localized in es / en / ca.
 */
(function () {
  'use strict';

  var FALLBACK_EFFECTS = [
    { id: 'character-swap', label: 'Character swap', family: 'Text-Swap', durationMs: 360 },
    { id: 'sequential-flip', label: 'Sequential flip', family: 'Glyph', durationMs: 1800 },
    { id: 'single-flip', label: 'Single letter flip', family: 'Glyph', durationMs: 860 },
    { id: 'text-scramble', label: 'Text scramble (decode)', family: 'Text-Swap', durationMs: 880 },
    { id: 'rgb-split', label: 'RGB chromatic split', family: 'Signal', durationMs: 760 },
    { id: 'vhs-skew', label: 'VHS tracking skew', family: 'Signal', durationMs: 840 },
    { id: 'crt-flicker', label: 'CRT signal flicker', family: 'CRT', durationMs: 760 },
    { id: 'slice-tear', label: 'Horizontal slice tear', family: 'Signal', durationMs: 720 },
    { id: 'mirror-wave', label: 'Mirror wave', family: 'Glyph', durationMs: 1100 },
    { id: 'double-mirror-wave', label: 'Double mirror wave', family: 'Glyph', durationMs: 2000 },
    { id: 'crt-scanlines', label: 'CRT scanlines & phosphor', family: 'CRT', durationMs: 2750 },
    { id: 'crt-turnoff', label: 'CRT power collapse', family: 'CRT', durationMs: 1500 },
    { id: 'crt-degauss', label: 'CRT degauss wobble', family: 'CRT', durationMs: 1050 },
    { id: 'binary-pulse', label: 'Binary stream pulse', family: 'Text-Swap', durationMs: 1150 },
    { id: 'zalgo-corrupt', label: 'Zalgo corruption', family: 'Text-Swap', durationMs: 720 },
    { id: 'hologram-drift', label: 'Hologram drift', family: 'Signal', durationMs: 1600 },
    { id: 'neon-buzz', label: 'Neon buzz & surge', family: 'Signal', durationMs: 1400 },
    { id: 'inverted-strobe', label: 'Inverted buffer flash', family: 'Signal', durationMs: 680 },
    { id: 'ghost-echo', label: 'Ghost telemetry echo', family: 'Signal', durationMs: 1150 },
    { id: 'pixel-block', label: 'Pixel block jitter', family: 'Glyph', durationMs: 920 },
  ];

  var STRINGS = {
    es: {
      pageTitle: 'Design System · Showroom Vivo',
      pageSub:
        'Starfield × MovieRecord + Bootstrap 5.3.9. Cada bloque incluye Vista previa, Código copiable y Uso.',
      tabFoundations: 'Fundamentos y Marca',
      tabControls: 'Controles y Estados',
      tabForms: 'Formularios MovieRecord',
      tabGrids: 'Grids, Listas y Overlays',
      miniPreview: 'Vista previa',
      miniCode: 'Código',
      miniUsage: 'Uso y notas',
      copy: 'Copiar',
      copied: 'Copiado',
      glitchTitle: 'Playground · Logo Glitch Starfield (20 efectos sobre SVG vivo)',
      glitchSub: 'Hidrata brand/movierecord.svg sin trazados codificados a mano.',
      glitchRandom: 'Efecto aleatorio',
      glitchIdle: 'Listo · Pulsa cualquier chip para disparar el efecto en el logo hero',
      paletteTitle: 'Paleta semántica y colores de telemetría',
      paletteSub: 'Pulsa cualquier muestra para copiar el token o su hex resuelto.',
      surfaceTitle: 'Escalera de superficies (5 niveles) y capas de estado',
      surfaceSub: 'Jerarquía de profundidad calibrated para temas dark, light y system.',
      chartTitle: 'Serie de gráficos y telemetría (--mr-chart-1..6)',
      typeTitle: 'Tipografía híbrida local y comparativa de ligaduras',
      typeSub: 'Allerta Stencil · Cascadia Code (ligaduras OFF en rutas/IDs) · system-ui (68ch).',
      ligOff: 'Ligaduras OFF (.mr-mono — rutas, regex, IDs)',
      ligOn: 'Ligaduras ON (prosa/código ilustrativo)',
      tokensTitle: 'Espaciado, radios y escala Z-Index',
      btnTitle: 'Botones (sólidos, outline, ghost, tamaños, grupos y estados)',
      inputTitle: 'Inputs, grupos de entrada y etiquetas flotantes',
      selectTitle: 'Selects, checkboxes, radios, switches, slider y chips',
      navTitle: 'Navegación y contenedores (tabs, pills, breadcrumb, accordion, cards)',
      feedbackTitle: 'Feedback, badges, progreso, spinners y skeletons',
      form1Title: 'Formulario 1 · Registrar fuente de almacenamiento y normalización',
      form1Sub:
        'Validación en vivo de traversal (..), nombres reservados, permiso explícito de escritura y RFC 9457.',
      form2Title: 'Formulario 2 · Metadatos y constructor de biblioteca curada',
      form2Sub:
        'Colección, esquema de clasificación separado, filtros técnicos e inclusiones/exclusiones fijadas.',
      form3Title: 'Formulario 3 · Cuenta de usuario y preferencias de apariencia',
      form3Sub: 'Conectado en vivo al tema, densidad, cabecera e idioma del shell.',
      gridTitle: 'Grid de datos con estados (Normalización y cola de trabajos)',
      gridSub:
        'Paginación 0-based en wire / 1-based en UI, ordenación, selección múltiple y estados.',
      overlaysTitle: 'Overlays, modales, offcanvas, dropdown, tooltips y toasts',
      stData: 'Con datos',
      stLoading: 'Cargando',
      stEmpty: 'Vacío',
      stError: 'Error RFC 9457',
      stOffline: 'Sin conexión',
      retry: 'Reintentar',
      searchPlaceholder: 'Filtrar obra, ruta o regla…',
      all: 'Todos',
      selectedCount: function (n) {
        return n + ' seleccionados';
      },
      approveSelected: 'Aprobar plan',
      clearSelection: 'Limpiar',
      openModalBtn: 'Abrir Modal',
      openOffcanvasBtn: 'Abrir Offcanvas',
      dropdownBtn: 'Acciones rápidas',
      toastSuccess: 'Toast éxito',
      toastInfo: 'Toast info',
      toastWarn: 'Toast aviso',
      toastError: 'Toast error',
      simRfcError: 'Simular error RFC 9457',
      wirePage: 'Wire (0-based)',
      uiPage: 'UI (1-based)',
    },
    en: {
      pageTitle: 'Design System · Living Showroom',
      pageSub:
        'Starfield × MovieRecord + Bootstrap 5.3.9. Every block ships with Preview, copyable Code, and Usage.',
      tabFoundations: 'Foundations & Brand',
      tabControls: 'Controls & States',
      tabForms: 'MovieRecord Forms',
      tabGrids: 'Grids, Lists & Overlays',
      miniPreview: 'Preview',
      miniCode: 'Code',
      miniUsage: 'Usage & notes',
      copy: 'Copy',
      copied: 'Copied',
      glitchTitle: 'Playground · Starfield Glitch Logo (20 Live-SVG Effects)',
      glitchSub: 'Hydrates brand/movierecord.svg dynamically with zero hardcoded SVG paths.',
      glitchRandom: 'Random effect',
      glitchIdle: 'Ready · Click any chip to trigger the effect on the hero logo',
      paletteTitle: 'Semantic palette & telemetry colors',
      paletteSub: 'Click any swatch to copy the token or its computed hex value.',
      surfaceTitle: '5-step surface ladder & interactive state layers',
      surfaceSub: 'Depth hierarchy calibrated for dark, light, and system themes.',
      chartTitle: 'Telemetry & chart series (--mr-chart-1..6)',
      typeTitle: 'Hybrid local typography & ligature comparison',
      typeSub: 'Allerta Stencil · Cascadia Code (ligatures OFF for paths/IDs) · system-ui (68ch).',
      ligOff: 'Ligatures OFF (.mr-mono — paths, regex, IDs)',
      ligOn: 'Ligatures ON (illustrative prose/code)',
      tokensTitle: 'Spacing, radius & Z-Index token table',
      btnTitle: 'Buttons (solid, outline, ghost, sizes, groups & states)',
      inputTitle: 'Inputs, input groups & floating labels',
      selectTitle: 'Selects, checkboxes, radios, switches, range & chips',
      navTitle: 'Navigation & containers (tabs, pills, breadcrumb, accordion, cards)',
      feedbackTitle: 'Feedback, badges, progress, spinners & skeletons',
      form1Title: 'Form 1 · Register storage source & normalization policy',
      form1Sub:
        'Live validation for traversal (..), reserved names, explicit write grant, and RFC 9457 preview.',
      form2Title: 'Form 2 · Media metadata & curated library builder',
      form2Sub: 'Collection, distinct rating scheme, technical filter chips, and pinned overrides.',
      form3Title: 'Form 3 · User account & appearance preferences',
      form3Sub: 'Live-wired to shell theme, density, header mode, and language.',
      gridTitle: 'Stateful Data Grid (Normalization & Jobs queue)',
      gridSub: '0-based wire / 1-based UI pagination, sorting, bulk selection, and full states.',
      overlaysTitle: 'Overlays, modal, offcanvas, dropdown, tooltips & toasts',
      stData: 'With data',
      stLoading: 'Loading',
      stEmpty: 'Empty',
      stError: 'RFC 9457 Error',
      stOffline: 'Offline',
      retry: 'Retry',
      searchPlaceholder: 'Filter title, path or rule…',
      all: 'All',
      selectedCount: function (n) {
        return n + ' selected';
      },
      approveSelected: 'Approve plan',
      clearSelection: 'Clear',
      openModalBtn: 'Open Modal',
      openOffcanvasBtn: 'Open Offcanvas',
      dropdownBtn: 'Quick actions',
      toastSuccess: 'Success toast',
      toastInfo: 'Info toast',
      toastWarn: 'Warn toast',
      toastError: 'Error toast',
      simRfcError: 'Simulate RFC 9457 error',
      wirePage: 'Wire (0-based)',
      uiPage: 'UI (1-based)',
    },
    ca: {
      pageTitle: 'Design System · Showroom Viu',
      pageSub:
        'Starfield × MovieRecord + Bootstrap 5.3.9. Cada bloc inclou Vista prèvia, Codi copiable i Ús.',
      tabFoundations: 'Fonaments i Marca',
      tabControls: 'Controls i Estats',
      tabForms: 'Formularis MovieRecord',
      tabGrids: 'Grids, Llistes i Overlays',
      miniPreview: 'Vista prèvia',
      miniCode: 'Codi',
      miniUsage: 'Ús i notes',
      copy: 'Copiar',
      copied: 'Copiat',
      glitchTitle: 'Playground · Logo Glitch Starfield (20 efectes sobre SVG viu)',
      glitchSub: 'Hidrata brand/movierecord.svg sense traçats codificats a mà.',
      glitchRandom: 'Efecte aleatori',
      glitchIdle: 'Llest · Prem qualsevol xip per disparar l’efecte al logo hero',
      paletteTitle: 'Paleta semàntica i colors de telemetria',
      paletteSub: 'Prem qualsevol mostra per copiar el token o el seu hex resolt.',
      surfaceTitle: 'Escala de superfícies (5 nivells) i capes d’estat',
      surfaceSub: 'Jerarquia de profunditat calibrada per a dark, light i system.',
      chartTitle: 'Sèrie de gràfics i telemetria (--mr-chart-1..6)',
      typeTitle: 'Tipografia híbrida local i comparativa de lligadures',
      typeSub: 'Allerta Stencil · Cascadia Code (lligadures OFF en rutes/IDs) · system-ui (68ch).',
      ligOff: 'Lligadures OFF (.mr-mono — rutes, regex, IDs)',
      ligOn: 'Lligadures ON (codi il·lustratiu)',
      tokensTitle: 'Espaiat, radis i escala Z-Index',
      btnTitle: 'Botons (sòlids, outline, ghost, mides, grups i estats)',
      inputTitle: 'Inputs, grups d’entrada i etiquetes flotants',
      selectTitle: 'Selects, checkboxes, ràdios, switches, slider i xips',
      navTitle: 'Navegació i contenidors (tabs, pills, breadcrumb, accordion, cards)',
      feedbackTitle: 'Feedback, badges, progrés, spinners i skeletons',
      form1Title: 'Formulari 1 · Registrar font d’emmagatzematge i normalització',
      form1Sub:
        'Validació en viu de traversal (..), noms reservats, permís explícit d’escriptura i RFC 9457.',
      form2Title: 'Formulari 2 · Metadades i constructor de biblioteca curada',
      form2Sub:
        'Col·lecció, esquema de classificació separat, filtres tècnics i inclusions/exclusions fixades.',
      form3Title: 'Formulari 3 · Compte d’usuari i preferències d’aparença',
      form3Sub: 'Connectat en viu al tema, densitat, capçalera i idioma del shell.',
      gridTitle: 'Grid de dades amb estats (Normalització i cua de treballs)',
      gridSub: 'Paginació 0-based a wire / 1-based a UI, ordenació, selecció múltiple i estats.',
      overlaysTitle: 'Overlays, modal, offcanvas, dropdown, tooltips i toasts',
      stData: 'Amb dades',
      stLoading: 'Carregant',
      stEmpty: 'Buit',
      stError: 'Error RFC 9457',
      stOffline: 'Sense connexió',
      retry: 'Reintentar',
      searchPlaceholder: 'Filtrar obra, ruta o regla…',
      all: 'Tots',
      selectedCount: function (n) {
        return n + ' seleccionats';
      },
      approveSelected: 'Aprovar pla',
      clearSelection: 'Netejar',
      openModalBtn: 'Obrir Modal',
      openOffcanvasBtn: 'Obrir Offcanvas',
      dropdownBtn: 'Accions ràpides',
      toastSuccess: 'Toast èxit',
      toastInfo: 'Toast info',
      toastWarn: 'Toast avís',
      toastError: 'Toast error',
      simRfcError: 'Simular error RFC 9457',
      wirePage: 'Wire (0-based)',
      uiPage: 'UI (1-based)',
    },
  };

  var GRID_ROWS = [
    {
      id: 'norm-101',
      title: 'El viaje de Chihiro (2001)',
      path: 'S:\\Anime\\Chihiro_1080p_x265.mkv',
      origin: 'rule',
      status: 'ready',
      sizeMiB: 6420,
      durationMin: 125,
    },
    {
      id: 'norm-102',
      title: 'One Piece · Ep. 1015',
      path: 'S:\\Anime\\One Piece\\S20\\OP_1015_RAW.mkv',
      origin: 'rule',
      status: 'ready',
      sizeMiB: 1480,
      durationMin: 24,
    },
    {
      id: 'norm-103',
      title: 'Kimetsu no Yaiba · Tren Infinito',
      path: '//demo-nas/media/Anime/KnY_Mugen_4K.mkv',
      origin: 'ai',
      status: 'review',
      sizeMiB: 18940,
      durationMin: 117,
    },
    {
      id: 'norm-104',
      title: 'Dune: Parte Dos (2024)',
      path: '//demo-nas/media/Peliculas/Dune2_HDR.mkv',
      origin: 'rule',
      status: 'done',
      sizeMiB: 24610,
      durationMin: 166,
    },
    {
      id: 'norm-105',
      title: 'CON_collision_sample.mkv',
      path: 'S:\\Incoming\\CON\\movie.mkv',
      origin: 'blocked',
      status: 'blocked',
      sizeMiB: 4120,
      durationMin: 98,
    },
    {
      id: 'norm-106',
      title: 'Blade Runner 2049 (2017)',
      path: '//demo-nas/media/Peliculas/BR2049_UHD.mkv',
      origin: 'rule',
      status: 'ready',
      sizeMiB: 31200,
      durationMin: 163,
    },
    {
      id: 'norm-107',
      title: 'Planeta Tierra III · E01',
      path: 'S:\\Documentales\\PT3_E01_2160p.mkv',
      origin: 'ai',
      status: 'review',
      sizeMiB: 9850,
      durationMin: 58,
    },
    {
      id: 'norm-108',
      title: 'Akira (1988) · Remaster',
      path: '//demo-nas/media/Anime/Akira_1988_4K.mkv',
      origin: 'rule',
      status: 'done',
      sizeMiB: 16720,
      durationMin: 124,
    },
    {
      id: 'norm-109',
      title: 'El Padrino (1972)',
      path: 'S:\\Clasicos\\ElPadrino_1972_BD.mkv',
      origin: 'rule',
      status: 'ready',
      sizeMiB: 14230,
      durationMin: 175,
    },
  ];

  var localState = {
    docTabs: {},
    ctrlTab: 'tab-a',
    ctrlRange: 35,
    ctrlChips: { hdr: true, hevc: false, atmos: true },
    accordionOpen: 'acc-1',
    glitchStatus: '',
    form1: {
      mode: 'unc',
      path: '//demo-nas/media',
      writeGrant: false,
      spanishTitles: true,
      layout: 'per-work',
      reserveGiB: 120,
      rfcError: false,
    },
    form2: {
      title: 'One Piece',
      originalTitle: 'ワンピース',
      year: '1999',
      collection: 'anime',
      ratingScheme: 'ES-ICAA',
      ratingValue: 'NR-12',
      chips: { '4k': true, hdr: true, esAudio: true, subs: false },
      pinnedInclude: 'Kimetsu no Yaiba',
      pinnedExclude: 'Extras sin clasificar',
    },
    form3: {
      username: 'kalfilla.admin',
      displayName: 'Operador Demo',
      role: 'Admin',
      active: true,
    },
    grid: {
      viewState: 'data',
      search: '',
      statusFilter: 'all',
      sortKey: 'title',
      sortDir: 'asc',
      selected: {},
      page: 0,
      pageSize: 4,
    },
  };

  var glitchHeroHandle = null;

  function esc(val) {
    return String(val == null ? '' : val)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function langOf(ctx) {
    var l = (ctx && ctx.state && ctx.state.language) || 'es';
    return STRINGS[l] ? l : 'es';
  }

  function S(ctx) {
    return STRINGS[langOf(ctx)];
  }

  function safeCopy(ctx, text, btnEl) {
    var label = S(ctx).copied;
    if (ctx && typeof ctx.copyText === 'function') {
      ctx.copyText(text);
    } else if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).catch(function () {});
    }
    if (ctx && typeof ctx.showToast === 'function') {
      ctx.showToast({ tone: 'info', title: label, message: text.slice(0, 64) });
    }
    if (btnEl) {
      var prev = btnEl.textContent;
      btnEl.textContent = '✓ ' + label;
      setTimeout(function () {
        btnEl.textContent = prev;
      }, 1200);
    }
  }

  function formatGiB(mib) {
    if (mib >= 1024) {
      return (mib / 1024).toFixed(2) + ' GiB';
    }
    return Math.round(mib) + ' MiB';
  }

  function formatDuration(mins) {
    var h = Math.floor(mins / 60);
    var m = mins % 60;
    return h > 0 ? h + 'h ' + m + 'm' : m + 'm';
  }

  function renderDocBlock(ctx, opts) {
    var s = S(ctx);
    var active = localState.docTabs[opts.id] || 'preview';
    var escFn = (ctx && ctx.escapeHtml) || esc;
    var bodyHtml = '';
    if (active === 'preview') {
      bodyHtml = '<div class="doc-block__preview">' + opts.previewHtml + '</div>';
    } else if (active === 'code') {
      bodyHtml =
        '<div class="doc-block__code-wrap">' +
        '<button type="button" class="btn btn-sm btn-outline-primary doc-block__copy" data-ds-copy-code="' +
        escFn(opts.id) +
        '">' +
        escFn(s.copy) +
        '</button>' +
        '<pre class="doc-block__code mr-mono"><code>' +
        escFn(opts.codeSnippet) +
        '</code></pre>' +
        '</div>';
    } else {
      bodyHtml = '<div class="doc-block__usage">' + opts.usageHtml + '</div>';
    }

    return (
      '<section class="card doc-block" data-doc-id="' +
      escFn(opts.id) +
      '">' +
      '<div class="doc-block__header">' +
      '<div>' +
      '<h2 class="doc-block__title">' +
      escFn(opts.title) +
      '</h2>' +
      (opts.subtitle ? '<p class="doc-block__subtitle">' + escFn(opts.subtitle) + '</p>' : '') +
      '</div>' +
      '<div class="doc-block__tabs" role="tablist" aria-label="' +
      escFn(opts.title) +
      '">' +
      '<button type="button" role="tab" class="doc-block__tab" data-doc-tab="' +
      escFn(opts.id) +
      ':preview" aria-selected="' +
      (active === 'preview') +
      '">' +
      escFn(s.miniPreview) +
      '</button>' +
      '<button type="button" role="tab" class="doc-block__tab" data-doc-tab="' +
      escFn(opts.id) +
      ':code" aria-selected="' +
      (active === 'code') +
      '">' +
      escFn(s.miniCode) +
      '</button>' +
      '<button type="button" role="tab" class="doc-block__tab" data-doc-tab="' +
      escFn(opts.id) +
      ':usage" aria-selected="' +
      (active === 'usage') +
      '">' +
      escFn(s.miniUsage) +
      '</button>' +
      '</div>' +
      '</div>' +
      '<div class="doc-block__body">' +
      bodyHtml +
      '</div>' +
      '</section>'
    );
  }

  var CODE_SNIPPETS = {};

  function getEffects() {
    if (window.MovieRecordLogoGlitch && Array.isArray(window.MovieRecordLogoGlitch.EFFECTS)) {
      return window.MovieRecordLogoGlitch.EFFECTS;
    }
    return FALLBACK_EFFECTS;
  }

  function renderFoundations(ctx) {
    var s = S(ctx);
    var effects = getEffects();
    var families = ['Glyph', 'Text-Swap', 'Signal', 'CRT'];
    var effectGroupsHtml = families
      .map(function (fam) {
        var list = effects.filter(function (e) {
          return e.family === fam;
        });
        return (
          '<div class="mb-2">' +
          '<div class="mr-mono text-secondary small text-uppercase mb-1">' +
          esc(fam) +
          ' (' +
          list.length +
          ')</div>' +
          '<div class="d-flex flex-wrap gap-1">' +
          list
            .map(function (e) {
              return (
                '<button type="button" class="mr-chip" data-ds-glitch="' +
                esc(e.id) +
                '">' +
                esc(e.label) +
                ' <span class="text-secondary">' +
                e.durationMs +
                'ms</span></button>'
              );
            })
            .join('') +
          '</div></div>'
        );
      })
      .join('');

    var glitchPreview =
      '<div class="ds-glitch-stage">' +
      '<span class="mr-brand-logo mr-brand-logo--hero" id="ds-glitch-hero">' +
      '<img class="brand-logo mr-brand-logo__fallback" src="brand/movierecord.svg" alt="MovieRecord" />' +
      '</span>' +
      '<div class="d-flex flex-wrap align-items-center justify-content-center gap-2">' +
      '<button type="button" class="btn btn-primary btn-sm" data-ds-glitch-random="1">⚡ ' +
      esc(s.glitchRandom) +
      '</button>' +
      '<span class="badge rounded-pill border mr-mono" id="ds-glitch-readout" style="color:var(--mr-accent-secondary);border-color:var(--mr-border-strong)!important;background:var(--mr-surface);">' +
      esc(localState.glitchStatus || s.glitchIdle) +
      '</span>' +
      '</div>' +
      '</div>' +
      effectGroupsHtml;

    CODE_SNIPPETS['f-glitch'] =
      '<span class="mr-brand-logo mr-brand-logo--hero" id="ds-glitch-hero">\n' +
      '  <img class="brand-logo mr-brand-logo__fallback" src="brand/movierecord.svg" alt="MovieRecord" />\n' +
      '</span>\n' +
      '<script>\n' +
      "  const hero = window.MovieRecordLogoGlitch.mount(document.getElementById('ds-glitch-hero'));\n" +
      "  hero.trigger('rgb-split');\n" +
      '</script>';

    var swatches = [
      { tok: '--mr-accent', label: 'Accent Primary' },
      { tok: '--mr-accent-secondary', label: 'Accent Secondary' },
      { tok: '--mr-success', label: 'Success' },
      { tok: '--mr-info', label: 'Info' },
      { tok: '--mr-warn', label: 'Warning' },
      { tok: '--mr-orange', label: 'Caution / Orange' },
      { tok: '--mr-error', label: 'Error / Danger' },
      { tok: '--mr-focus', label: 'Focus Ring' },
      { tok: '--mr-text', label: 'Text Primary' },
      { tok: '--mr-text-muted', label: 'Text Muted' },
      { tok: '--mr-border', label: 'Border Hairline' },
      { tok: '--mr-border-strong', label: 'Border Strong' },
    ];
    var swatchHtml =
      '<div class="swatch-grid">' +
      swatches
        .map(function (sw) {
          return (
            '<button type="button" class="swatch-btn" data-ds-copy-token="' +
            sw.tok +
            '">' +
            '<span class="swatch-chip" style="background:var(' +
            sw.tok +
            ');"></span>' +
            '<span class="mr-mono small fw-semibold">' +
            sw.tok +
            '</span>' +
            '<span class="text-secondary small">' +
            sw.label +
            '</span>' +
            '</button>'
          );
        })
        .join('') +
      '</div>';
    CODE_SNIPPETS['f-palette'] =
      '.my-accent { color: var(--mr-accent); background: var(--mr-accent-soft); border: 1px solid var(--mr-accent-border); }\n' +
      '.my-error  { color: var(--mr-error);  background: var(--mr-error-soft); }';

    var surfaces = [
      { tok: '--mr-surface-sunken', step: '0 · Sunken', note: 'Code wells / inputs' },
      { tok: '--mr-bg', step: '1 · Canvas', note: 'Main page ground' },
      { tok: '--mr-surface', step: '2 · Surface', note: 'Cards / dialogs' },
      { tok: '--mr-surface-raised', step: '3 · Raised', note: 'Headers / hover' },
      { tok: '--mr-surface-overlay', step: '4 · Overlay', note: 'Popovers / menus' },
    ];
    var surfaceHtml =
      '<div class="surface-ladder mb-3">' +
      surfaces
        .map(function (sf) {
          return (
            '<div class="surface-step" style="background:var(' +
            sf.tok +
            ');">' +
            '<strong class="mr-mono small">' +
            sf.step +
            '</strong>' +
            '<code class="small">' +
            sf.tok +
            '</code>' +
            '<span class="text-secondary small">' +
            sf.note +
            '</span>' +
            '</div>'
          );
        })
        .join('') +
      '</div>' +
      '<div class="d-flex flex-wrap gap-2">' +
      '<span class="px-3 py-2 border rounded-1 mr-mono small" style="background:var(--mr-state-hover);">hover layer</span>' +
      '<span class="px-3 py-2 border rounded-1 mr-mono small" style="background:var(--mr-state-pressed);">pressed layer</span>' +
      '<span class="px-3 py-2 border rounded-1 mr-mono small" style="background:var(--mr-state-selected);color:var(--mr-accent);border-color:var(--mr-accent)!important;">selected layer</span>' +
      '<span class="px-3 py-2 border rounded-1 mr-mono small" style="opacity:var(--mr-state-disabled-opacity);">disabled (0.48)</span>' +
      '</div>';
    CODE_SNIPPETS['f-surfaces'] =
      'background: var(--mr-surface);\nborder: 1px solid var(--mr-border);\n/* Hover wash */\n.row:hover { background: var(--mr-state-hover); }\n.row.is-selected { background: var(--mr-state-selected); }';

    var chartHtml =
      '<div class="row g-2">' +
      [
        { tok: '--mr-chart-1', name: 'chart-1 · Active / Throughput' },
        { tok: '--mr-chart-2', name: 'chart-2 · Read I/O' },
        { tok: '--mr-chart-3', name: 'chart-3 · Queued / Metadata' },
        { tok: '--mr-chart-4', name: 'chart-4 · Review Pending' },
        { tok: '--mr-chart-5', name: 'chart-5 · Retry / Caution' },
        { tok: '--mr-chart-6', name: 'chart-6 · Blocked / Error' },
      ]
        .map(function (c, i) {
          var pct = [88, 64, 52, 40, 28, 16][i];
          return (
            '<div class="col-md-6">' +
            '<div class="d-flex justify-content-between small mr-mono mb-1"><span>' +
            c.name +
            '</span><span class="mr-tabular">' +
            pct +
            '%</span></div>' +
            '<div class="progress"><div class="progress-bar" style="width:' +
            pct +
            '%;background:var(' +
            c.tok +
            ');"></div></div>' +
            '</div>'
          );
        })
        .join('') +
      '</div>';
    CODE_SNIPPETS['f-charts'] =
      '.series-1 { color: var(--mr-chart-1); }\n.series-2 { color: var(--mr-chart-2); }\n.series-3 { color: var(--mr-chart-3); }\n.series-4 { color: var(--mr-chart-4); }\n.series-5 { color: var(--mr-chart-5); }\n.series-6 { color: var(--mr-chart-6); }';

    var typeHtml =
      '<div class="mb-3 pb-3 border-bottom">' +
      '<div class="mr-mono small text-secondary mb-1">Allerta Stencil · --mr-font-h1</div>' +
      '<div class="mr-display" style="font-size:var(--mr-font-h1);line-height:var(--mr-line-height-heading);">STARFIELD COMMAND CENTER 2026</div>' +
      '</div>' +
      '<div class="mb-3 pb-3 border-bottom">' +
      '<div class="mr-mono small text-secondary mb-1">Cascadia Code · --mr-font-kpi · tabular-nums</div>' +
      '<div class="mr-mono mr-tabular fw-bold" style="font-size:var(--mr-font-kpi);color:var(--mr-accent);">14,820 · 4.82 TiB · 01:48:12</div>' +
      '</div>' +
      '<div class="mb-3 pb-3 border-bottom">' +
      '<div class="mr-mono small text-secondary mb-1">system-ui · --mr-font-base · max-width: 68ch</div>' +
      '<p class="mr-prose mb-0">Operations that move, rename, or normalize media always present deterministic previews before mutation. Untrusted AI suggestions are clearly labeled and have zero direct write access.</p>' +
      '</div>' +
      '<div class="row g-2">' +
      '<div class="col-md-6"><div class="p-2 border rounded-1" style="background:var(--mr-surface-sunken);">' +
      '<div class="small text-secondary mb-1">' +
      esc(s.ligOff) +
      '</div>' +
      '<div class="mr-mono" style="font-size:var(--mr-font-md);">//server/share != => <= /* */ -></div>' +
      '</div></div>' +
      '<div class="col-md-6"><div class="p-2 border rounded-1" style="background:var(--mr-surface-sunken);">' +
      '<div class="small text-secondary mb-1">' +
      esc(s.ligOn) +
      '</div>' +
      "<div style=\"font-family:var(--mr-font-mono);font-variant-ligatures:normal;font-feature-settings:'liga' 1,'calt' 1;font-size:var(--mr-font-md);\">//server/share != => <= /* */ -></div>" +
      '</div></div>' +
      '</div>';
    CODE_SNIPPETS['f-type'] =
      '.mr-display { font-family: var(--mr-font-display); letter-spacing: 0.04em; }\n' +
      ".mr-mono { font-family: var(--mr-font-mono); font-variant-ligatures: none; font-feature-settings: 'liga' 0, 'calt' 0; }\n" +
      '.mr-prose { max-width: 68ch; font-family: var(--mr-font-sans); }';

    var tokensTable =
      '<div class="table-responsive"><table class="table table-sm mr-mono mr-tabular">' +
      '<thead><tr><th>Token</th><th>Formula / Value</th><th>Category</th></tr></thead>' +
      '<tbody>' +
      '<tr><td>--density-scale</td><td>1.0 / 0.85 / 0.70</td><td>Scale contract</td></tr>' +
      '<tr><td>--mr-minimum-target</td><td>24px</td><td>Ergonomics floor</td></tr>' +
      '<tr><td>--mr-space-1..12</td><td>calc(4..48px * var(--density-scale))</td><td>Spacing</td></tr>' +
      '<tr><td>--mr-radius-sm / md / lg</td><td>calc(5 / 8 / 10px * var(--density-scale))</td><td>Shape</td></tr>' +
      '<tr><td>--mr-z-header / dropdown / drawer</td><td>20 / 40 / 60</td><td>Z-Index</td></tr>' +
      '<tr><td>--mr-z-modal / toast / tooltip</td><td>100 / 200 / 1200</td><td>Z-Index</td></tr>' +
      '</tbody></table></div>';
    CODE_SNIPPETS['f-tokens'] =
      ':root[data-density="comfy"]   { --density-scale: 0.85; --mr-line-height: 1.4; }\n' +
      ':root[data-density="compact"] { --density-scale: 0.70; --mr-line-height: 1.35; }';

    return (
      renderDocBlock(ctx, {
        id: 'f-glitch',
        title: s.glitchTitle,
        subtitle: s.glitchSub,
        previewHtml: glitchPreview,
        codeSnippet: CODE_SNIPPETS['f-glitch'],
        usageHtml:
          '<ul><li>Mount <code>MovieRecordLogoGlitch.mount(el)</code> on the hero container only once per render.</li><li>Ambient auto-cycle pauses automatically on hidden tabs and <code>prefers-reduced-motion: reduce</code>.</li><li>All 20 effects adapt across dark and light <code>--mr-glitch-*</code> tokens.</li></ul>',
      }) +
      renderDocBlock(ctx, {
        id: 'f-palette',
        title: s.paletteTitle,
        subtitle: s.paletteSub,
        previewHtml: swatchHtml,
        codeSnippet: CODE_SNIPPETS['f-palette'],
        usageHtml:
          '<p>Never place raw hex colors inside feature stylesheets. Pair semantic fills with matching <code>--mr-on-*</code> ink tokens and always include an icon + text label alongside color.</p>',
      }) +
      renderDocBlock(ctx, {
        id: 'f-surfaces',
        title: s.surfaceTitle,
        subtitle: s.surfaceSub,
        previewHtml: surfaceHtml,
        codeSnippet: CODE_SNIPPETS['f-surfaces'],
        usageHtml:
          '<p>Use the 5-step ladder from sunken code cavities (<code>--mr-surface-sunken</code>) up to floating overlays (<code>--mr-surface-overlay</code>). Avoid stacking heavy drop shadows in dark mode.</p>',
      }) +
      renderDocBlock(ctx, {
        id: 'f-charts',
        title: s.chartTitle,
        previewHtml: chartHtml,
        codeSnippet: CODE_SNIPPETS['f-charts'],
        usageHtml:
          '<p>Keep telemetry series order consistent across job progress bars, storage treemaps, and health charts.</p>',
      }) +
      renderDocBlock(ctx, {
        id: 'f-type',
        title: s.typeTitle,
        subtitle: s.typeSub,
        previewHtml: typeHtml,
        codeSnippet: CODE_SNIPPETS['f-type'],
        usageHtml:
          '<ul><li>Disable ligatures strictly on paths, regexes, hashes, and IDs via <code>.mr-mono</code>.</li><li>Always enable <code>tabular-nums</code> on metrics, durations, sizes, and table numbers.</li></ul>',
      }) +
      renderDocBlock(ctx, {
        id: 'f-tokens',
        title: s.tokensTitle,
        previewHtml: tokensTable,
        codeSnippet: CODE_SNIPPETS['f-tokens'],
        usageHtml:
          '<p>Never use global <code>transform: scale()</code> for density. Scale tokens multiply cleanly at <code>:root</code> while honoring <code>--mr-minimum-target: 24px</code>.</p>',
      })
    );
  }

  function renderControls(ctx) {
    var s = S(ctx);

    var btnPreview =
      '<div class="d-flex flex-wrap gap-2 mb-3">' +
      '<button type="button" class="btn btn-primary">Primary</button>' +
      '<button type="button" class="btn btn-secondary">Secondary</button>' +
      '<button type="button" class="btn btn-success">Success</button>' +
      '<button type="button" class="btn btn-info">Info</button>' +
      '<button type="button" class="btn btn-warning">Warning</button>' +
      '<button type="button" class="btn btn-danger">Danger</button>' +
      '<button type="button" class="btn btn-ghost">Ghost</button>' +
      '</div>' +
      '<div class="d-flex flex-wrap gap-2 mb-3">' +
      '<button type="button" class="btn btn-outline-primary">Outline Primary</button>' +
      '<button type="button" class="btn btn-outline-secondary">Outline Secondary</button>' +
      '<button type="button" class="btn btn-outline-success">Outline Success</button>' +
      '<button type="button" class="btn btn-outline-info">Outline Info</button>' +
      '<button type="button" class="btn btn-outline-warning">Outline Warning</button>' +
      '<button type="button" class="btn btn-outline-danger">Outline Danger</button>' +
      '</div>' +
      '<div class="d-flex flex-wrap align-items-center gap-2">' +
      '<button type="button" class="btn btn-primary btn-sm">Small</button>' +
      '<button type="button" class="btn btn-primary">Default</button>' +
      '<button type="button" class="btn btn-primary btn-lg">Large</button>' +
      '<button type="button" class="btn btn-secondary btn-icon" aria-label="Settings">⚙</button>' +
      '<div class="btn-group" role="group" aria-label="Group"><button type="button" class="btn btn-outline-secondary btn-sm">Day</button><button type="button" class="btn btn-outline-secondary btn-sm active">Week</button><button type="button" class="btn btn-outline-secondary btn-sm">Month</button></div>' +
      '<button type="button" class="btn btn-primary btn-sm" disabled><span class="spinner-border spinner-border-sm me-1" aria-hidden="true"></span>Loading…</button>' +
      '<button type="button" class="btn btn-secondary btn-sm" disabled>Disabled</button>' +
      '</div>';
    CODE_SNIPPETS['c-buttons'] =
      '<button class="btn btn-primary">Save</button>\n' +
      '<button class="btn btn-outline-danger">Cancel job</button>\n' +
      '<button class="btn btn-ghost btn-icon" aria-label="Refresh">↻</button>\n' +
      '<button class="btn btn-primary" disabled><span class="spinner-border spinner-border-sm me-1"></span>Working…</button>';

    var inputPreview =
      '<div class="row g-3">' +
      '<div class="col-md-6"><label class="form-label" for="ctrl-text">Standard input</label><input id="ctrl-text" type="text" class="form-control" placeholder="El viaje de Chihiro (2001)" /></div>' +
      '<div class="col-md-6"><label class="form-label" for="ctrl-search">Search input group</label><div class="input-group"><span class="input-group-text">⌕</span><input id="ctrl-search" type="search" class="form-control" placeholder="One Piece…" /><button type="button" class="btn btn-outline-secondary">Go</button></div></div>' +
      '<div class="col-md-6"><label class="form-label" for="ctrl-path">Technical path (.mr-mono)</label><input id="ctrl-path" type="text" class="form-control mr-mono" value="//demo-nas/media/Anime/One Piece" /></div>' +
      '<div class="col-md-3"><label class="form-label" for="ctrl-ro">Readonly</label><input id="ctrl-ro" type="text" class="form-control mr-mono" value="rev-14" readonly /></div>' +
      '<div class="col-md-3"><label class="form-label" for="ctrl-dis">Disabled</label><input id="ctrl-dis" type="text" class="form-control" value="Locked" disabled /></div>' +
      '<div class="col-md-6"><label class="form-label" for="ctrl-valid">Valid state</label><input id="ctrl-valid" type="text" class="form-control is-valid mr-mono" value="S:\\Peliculas" /><div class="valid-feedback">Reachable · read-only verified</div></div>' +
      '<div class="col-md-6"><label class="form-label" for="ctrl-inv">Invalid state</label><input id="ctrl-inv" type="text" class="form-control is-invalid mr-mono" value="S:\\..\\escape" /><div class="invalid-feedback">Path traversal (..) is blocked.</div></div>' +
      '<div class="col-md-6"><div class="form-floating"><input type="text" class="form-control" id="ctrl-float" placeholder="Collection" value="Anime HD" /><label for="ctrl-float">Floating label · Collection</label></div></div>' +
      '</div>';
    CODE_SNIPPETS['c-inputs'] =
      '<div class="input-group">\n' +
      '  <span class="input-group-text">⌕</span>\n' +
      '  <input type="search" class="form-control mr-mono" placeholder="//demo-nas/media" />\n' +
      '</div>\n' +
      '<input class="form-control is-invalid" value=".." />\n' +
      '<div class="invalid-feedback">Path traversal is blocked.</div>';

    var selectPreview =
      '<div class="row g-3">' +
      '<div class="col-md-4"><label class="form-label" for="ctrl-sel">Select</label><select id="ctrl-sel" class="form-select"><option>Local volume</option><option>Removable disk</option><option selected>UNC / SMB Share</option></select></div>' +
      '<div class="col-md-4"><div class="form-label">Checkboxes & indeterminate</div>' +
      '<div class="form-check"><input class="form-check-input" type="checkbox" id="ctrl-chk1" checked /><label class="form-check-label" for="ctrl-chk1">Keep original tags</label></div>' +
      '<div class="form-check"><input class="form-check-input" type="checkbox" id="ctrl-chk-ind" /><label class="form-check-label" for="ctrl-chk-ind">Partial selection (indeterminate)</label></div>' +
      '</div>' +
      '<div class="col-md-4"><div class="form-label">Radios & switch</div>' +
      '<div class="form-check form-check-inline"><input class="form-check-input" type="radio" name="ctrl-rad" id="ctrl-r1" checked /><label class="form-check-label" for="ctrl-r1">Per-work</label></div>' +
      '<div class="form-check form-check-inline"><input class="form-check-input" type="radio" name="ctrl-rad" id="ctrl-r2" /><label class="form-check-label" for="ctrl-r2">Flat</label></div>' +
      '<div class="form-check form-switch mt-1"><input class="form-check-input" type="checkbox" id="ctrl-sw" checked /><label class="form-check-label" for="ctrl-sw">Read-only dry run</label></div>' +
      '</div>' +
      '<div class="col-md-6"><label class="form-label d-flex justify-content-between" for="ctrl-range"><span>Minimum free space reserve</span><span class="mr-mono mr-tabular" id="ctrl-range-val">' +
      localState.ctrlRange +
      ' GiB</span></label><input id="ctrl-range" type="range" class="form-range" min="10" max="500" step="5" value="' +
      localState.ctrlRange +
      '" /></div>' +
      '<div class="col-md-6"><div class="form-label">Interactive filter chips</div><div class="d-flex flex-wrap gap-2">' +
      ['hdr', 'hevc', 'atmos']
        .map(function (k) {
          var lbl = k === 'hdr' ? 'HDR10+' : k === 'hevc' ? 'HEVC / x265' : 'Dolby Atmos';
          return (
            '<button type="button" class="mr-chip" data-ds-ctrl-chip="' +
            k +
            '" aria-pressed="' +
            Boolean(localState.ctrlChips[k]) +
            '">' +
            (localState.ctrlChips[k] ? '✓ ' : '+ ') +
            lbl +
            '</button>'
          );
        })
        .join('') +
      '</div></div></div>';
    CODE_SNIPPETS['c-selects'] =
      '<div class="form-check form-switch">\n' +
      '  <input class="form-check-input" type="checkbox" id="dryRun" checked />\n' +
      '  <label class="form-check-label" for="dryRun">Read-only dry run</label>\n' +
      '</div>\n' +
      '<button class="mr-chip" aria-pressed="true">✓ HDR10+</button>';

    var navPreview =
      '<ul class="nav nav-tabs mb-3" role="tablist">' +
      '<li class="nav-item"><button type="button" class="nav-link' +
      (localState.ctrlTab === 'tab-a' ? ' active' : '') +
      '" data-ds-ctrl-tab="tab-a">Overview</button></li>' +
      '<li class="nav-item"><button type="button" class="nav-link' +
      (localState.ctrlTab === 'tab-b' ? ' active' : '') +
      '" data-ds-ctrl-tab="tab-b">Sidecars</button></li>' +
      '<li class="nav-item"><button type="button" class="nav-link' +
      (localState.ctrlTab === 'tab-c' ? ' active' : '') +
      '" data-ds-ctrl-tab="tab-c">History</button></li>' +
      '</ul>' +
      '<ul class="nav nav-pills mb-3">' +
      '<li class="nav-item"><span class="nav-link active">All (12)</span></li>' +
      '<li class="nav-item"><span class="nav-link">Films (6)</span></li>' +
      '<li class="nav-item"><span class="nav-link">Anime (6)</span></li>' +
      '</ul>' +
      '<nav aria-label="breadcrumb" class="mb-3"><ol class="breadcrumb mr-mono small mb-0"><li class="breadcrumb-item"><a href="#storage">Storage</a></li><li class="breadcrumb-item"><a href="#storage">Anime</a></li><li class="breadcrumb-item active" aria-current="page">One Piece</li></ol></nav>' +
      '<div class="row g-3">' +
      '<div class="col-md-6"><div class="accordion" id="ds-acc">' +
      ['acc-1', 'acc-2']
        .map(function (aid, i) {
          var open = localState.accordionOpen === aid;
          return (
            '<div class="accordion-item">' +
            '<h3 class="accordion-header"><button class="accordion-button' +
            (open ? '' : ' collapsed') +
            '" type="button" data-ds-acc="' +
            aid +
            '" aria-expanded="' +
            open +
            '">' +
            (i === 0 ? 'Deterministic naming rule' : 'Cross-volume safety policy') +
            '</button></h3>' +
            '<div class="accordion-collapse collapse' +
            (open ? ' show' : '') +
            '"><div class="accordion-body small">' +
            (i === 0
              ? 'Prefers Spanish release titles while pinning aliases such as One Piece and Kimetsu no Yaiba.'
              : 'Copies to staging, verifies SHA-256 checksum, confirms move, and journals recovery. Never auto-deletes.') +
            '</div></div></div>'
          );
        })
        .join('') +
      '</div></div>' +
      '<div class="col-md-3"><div class="card h-100" style="border-top:3px solid var(--mr-accent);"><div class="card-body"><div class="text-secondary small mr-mono">Indexed Works</div><div class="mr-mono mr-tabular fw-bold" style="font-size:var(--mr-font-kpi);">1,428</div><div class="small text-secondary mt-1">▲ +12% this scan</div></div></div></div>' +
      '<div class="col-md-3"><div class="list-group">' +
      '<div class="list-group-item d-flex justify-content-between align-items-center"><span>Films</span><span class="badge rounded-pill text-bg-primary mr-tabular">684</span></div>' +
      '<div class="list-group-item d-flex justify-content-between align-items-center"><span>Series</span><span class="badge rounded-pill text-bg-info mr-tabular">412</span></div>' +
      '<div class="list-group-item d-flex justify-content-between align-items-center"><span>Anime</span><span class="badge rounded-pill text-bg-success mr-tabular">332</span></div>' +
      '</div></div></div>';
    CODE_SNIPPETS['c-nav'] =
      '<div class="card" style="border-top:3px solid var(--mr-accent);">\n' +
      '  <div class="card-body">\n' +
      '    <div class="text-secondary small mr-mono">Indexed Works</div>\n' +
      '    <div class="mr-mono mr-tabular fw-bold">1,428</div>\n' +
      '  </div>\n' +
      '</div>';

    var feedbackPreview =
      '<div class="alert alert-info"><strong>ℹ Info:</strong><span>Synthetic fixture loaded in memory only.</span></div>' +
      '<div class="alert alert-success"><strong>✓ Ready:</strong><span>All deterministic naming rules passed collision check.</span></div>' +
      '<div class="alert alert-warning"><strong>⚠ Review:</strong><span>2 proposals come from Untrusted AI suggestions.</span></div>' +
      '<div class="alert alert-danger"><strong>✕ Blocked:</strong><span>Destination quota unknown; cross-volume move paused.</span></div>' +
      '<div class="d-flex flex-wrap align-items-center gap-2 mb-3">' +
      '<span class="status-pill status--accent">● Running</span>' +
      '<span class="status-pill status--info">◷ Queued</span>' +
      '<span class="status-pill status--warn">⚠ Review</span>' +
      '<span class="status-pill status--error">✕ Error</span>' +
      '<span class="status-pill status--success">✓ Done</span>' +
      '<span class="origin-badge origin-badge--rule">⚙ Deterministic</span>' +
      '<span class="origin-badge origin-badge--ai">✦ Untrusted AI</span>' +
      '</div>' +
      '<div class="mb-2 small mr-mono d-flex justify-content-between"><span>Scan progress</span><span class="mr-tabular">68%</span></div>' +
      '<div class="progress mb-2"><div class="progress-bar progress-bar-striped progress-bar-animated" style="width:68%;"></div></div>' +
      '<div class="mb-2 small mr-mono d-flex justify-content-between"><span>Storage quota (multi-segment)</span><span class="mr-tabular">7.4 / 10 TiB</span></div>' +
      '<div class="progress mb-3">' +
      '<div class="progress-bar" style="width:38%;background:var(--mr-chart-1);" title="Films"></div>' +
      '<div class="progress-bar" style="width:22%;background:var(--mr-chart-2);" title="Series"></div>' +
      '<div class="progress-bar" style="width:14%;background:var(--mr-chart-3);" title="Anime"></div>' +
      '</div>' +
      '<div class="d-flex flex-wrap align-items-center gap-3">' +
      '<div class="spinner-border spinner-border-sm text-primary" role="status"><span class="visually-hidden">Loading</span></div>' +
      '<div class="spinner-grow spinner-grow-sm text-info" role="status"><span class="visually-hidden">Live</span></div>' +
      '<div class="flex-grow-1" style="min-width:180px;"><span class="mr-skeleton mb-1" style="width:72%;"></span><span class="mr-skeleton" style="width:45%;"></span></div>' +
      '</div>';
    CODE_SNIPPETS['c-feedback'] =
      '<div class="alert alert-warning"><strong>⚠ Review:</strong> 2 AI suggestions require approval.</div>\n' +
      '<span class="origin-badge origin-badge--ai">✦ Untrusted AI</span>\n' +
      '<div class="progress"><div class="progress-bar" style="width:68%"></div></div>';

    return (
      renderDocBlock(ctx, {
        id: 'c-buttons',
        title: s.btnTitle,
        previewHtml: btnPreview,
        codeSnippet: CODE_SNIPPETS['c-buttons'],
        usageHtml:
          '<p>Reserve <code>.btn-primary</code> for the single primary action per region. Icon-only buttons must include <code>aria-label</code>.</p>',
      }) +
      renderDocBlock(ctx, {
        id: 'c-inputs',
        title: s.inputTitle,
        previewHtml: inputPreview,
        codeSnippet: CODE_SNIPPETS['c-inputs'],
        usageHtml:
          '<p>Always apply <code>.mr-mono</code> to filesystem paths, UNC shares, regexes, and IDs so ligatures remain disabled.</p>',
      }) +
      renderDocBlock(ctx, {
        id: 'c-selects',
        title: s.selectTitle,
        previewHtml: selectPreview,
        codeSnippet: CODE_SNIPPETS['c-selects'],
        usageHtml:
          '<p>Indeterminate checkboxes signal partial row selection inside data grids. Pair range sliders with a live <code>tabular-nums</code> readout.</p>',
      }) +
      renderDocBlock(ctx, {
        id: 'c-nav',
        title: s.navTitle,
        previewHtml: navPreview,
        codeSnippet: CODE_SNIPPETS['c-nav'],
        usageHtml:
          '<p>Use tabs for peer sections inside a view; use pills for quick count filters.</p>',
      }) +
      renderDocBlock(ctx, {
        id: 'c-feedback',
        title: s.feedbackTitle,
        previewHtml: feedbackPreview,
        codeSnippet: CODE_SNIPPETS['c-feedback'],
        usageHtml:
          '<p>Never communicate status by color alone. Combine semantic tint + border + glyph + localized label.</p>',
      })
    );
  }

  function validateSourcePath(p) {
    var v = String(p || '').trim();
    if (!v) return 'Required path.';
    if (v.indexOf('..') !== -1) return 'Path traversal (..) is strictly blocked.';
    if (/(^|[\\/])(CON|PRN|AUX|NUL|COM[1-9]|LPT[1-9])([\\/]|$)/i.test(v)) {
      return 'Reserved OS device name detected (CON/PRN/AUX/NUL).';
    }
    if (!/^([A-Za-z]:[\\/]|\/\/[^/]+\/[^/]+)/.test(v)) {
      return 'Use a drive root (S:\\Media) or UNC share (//server/share).';
    }
    return '';
  }

  function renderForms(ctx) {
    var s = S(ctx);
    var f1 = localState.form1;
    var f1Err = validateSourcePath(f1.path);
    var f1Preview =
      '<form id="ds-form-1" novalidate>' +
      (f1.rfcError
        ? '<div class="alert alert-danger mb-3"><div><strong>409 Conflict · RFC 9457 ProblemDetail</strong><div class="small mr-mono">type: https://movierecord.local/problems/overlapping-root · traceId: mr-8f21a9</div><div class="small mt-1">Registered source overlaps with existing root <code class="mr-mono">//demo-nas/media</code>. Adjust scope or cancel.</div></div></div>'
        : '') +
      '<div class="form-grid mb-3">' +
      '<div class="field"><label class="form-label" for="f1-mode">Discovery mode</label><select id="f1-mode" class="form-select"><option value="local"' +
      (f1.mode === 'local' ? ' selected' : '') +
      '>Local volume</option><option value="removable"' +
      (f1.mode === 'removable' ? ' selected' : '') +
      '>Removable disk</option><option value="unc"' +
      (f1.mode === 'unc' ? ' selected' : '') +
      '>UNC / SMB Network</option></select></div>' +
      '<div class="field"><label class="form-label" for="f1-path">Root path (.mr-mono)</label><input id="f1-path" class="form-control mr-mono' +
      (f1Err ? ' is-invalid' : ' is-valid') +
      '" value="' +
      esc(f1.path) +
      '" />' +
      (f1Err
        ? '<div class="invalid-feedback d-block">' + esc(f1Err) + '</div>'
        : '<div class="valid-feedback d-block">Syntax OK · No traversal or reserved names.</div>') +
      '</div>' +
      '<div class="field"><label class="form-label" for="f1-layout">Target layout</label><select id="f1-layout" class="form-select"><option value="per-work"' +
      (f1.layout === 'per-work' ? ' selected' : '') +
      '>Por obra (Work folder)</option><option value="flat"' +
      (f1.layout === 'flat' ? ' selected' : '') +
      '>Plano (Flat)</option></select></div>' +
      '</div>' +
      '<div class="row g-3 mb-3 align-items-center">' +
      '<div class="col-md-5"><div class="form-check form-switch"><input class="form-check-input" type="checkbox" id="f1-write"' +
      (f1.writeGrant ? ' checked' : '') +
      ' /><label class="form-check-label" for="f1-write">Explicit write grant (required to create folders)</label></div>' +
      '<div class="form-check form-switch mt-1"><input class="form-check-input" type="checkbox" id="f1-es"' +
      (f1.spanishTitles ? ' checked' : '') +
      ' /><label class="form-check-label" for="f1-es">Spanish release titles + pinned aliases (One Piece, Kimetsu no Yaiba)</label></div></div>' +
      '<div class="col-md-7"><label class="form-label d-flex justify-content-between" for="f1-reserve"><span>Reserve capacity threshold</span><span class="mr-mono mr-tabular">' +
      f1.reserveGiB +
      ' GiB</span></label><input id="f1-reserve" type="range" class="form-range" min="20" max="500" step="10" value="' +
      f1.reserveGiB +
      '" /></div>' +
      '</div>' +
      '<div class="p-2 rounded-1 border mb-3 mr-mono small" style="background:var(--mr-surface-sunken);">' +
      '<div class="text-secondary mb-1">Folder preview ' +
      (f1.writeGrant ? '(write grant ENABLED)' : '(read-only preview)') +
      ':</div>' +
      '<div>' +
      esc(f1.path) +
      '/<strong>Películas</strong> · ' +
      esc(f1.path) +
      '/<strong>Series</strong> · ' +
      esc(f1.path) +
      '/<strong>Anime</strong></div></div>' +
      '<div class="d-flex flex-wrap gap-2">' +
      '<button type="submit" class="btn btn-primary btn-sm"' +
      (f1Err ? ' disabled' : '') +
      '>Validate & Preview Plan</button>' +
      '<button type="button" class="btn btn-outline-danger btn-sm" id="f1-rfc-btn">' +
      esc(s.simRfcError) +
      '</button>' +
      '</div></form>';
    CODE_SNIPPETS['fm-1'] =
      '<input class="form-control mr-mono is-invalid" value="//demo-nas/../escape" />\n' +
      '<div class="invalid-feedback">Path traversal (..) is strictly blocked.</div>\n' +
      '<!-- RFC 9457 ProblemDetail banner -->\n' +
      '<div class="alert alert-danger">409 Conflict · traceId: mr-8f21a9</div>';

    var f2 = localState.form2;
    var f2Preview =
      '<div class="form-grid mb-3">' +
      '<div class="field"><label class="form-label" for="f2-title">Display title (ES)</label><input id="f2-title" class="form-control" value="' +
      esc(f2.title) +
      '" /></div>' +
      '<div class="field"><label class="form-label" for="f2-orig">Original title</label><input id="f2-orig" class="form-control" value="' +
      esc(f2.originalTitle) +
      '" /></div>' +
      '<div class="field"><label class="form-label" for="f2-year">Year</label><input id="f2-year" class="form-control mr-mono mr-tabular" value="' +
      esc(f2.year) +
      '" /></div>' +
      '<div class="field"><label class="form-label" for="f2-col">Collection</label><select id="f2-col" class="form-select"><option value="films"' +
      (f2.collection === 'films' ? ' selected' : '') +
      '>Films</option><option value="series"' +
      (f2.collection === 'series' ? ' selected' : '') +
      '>Series</option><option value="anime"' +
      (f2.collection === 'anime' ? ' selected' : '') +
      '>Anime</option><option value="documentaries"' +
      (f2.collection === 'documentaries' ? ' selected' : '') +
      '>Documentaries</option></select></div>' +
      '<div class="field"><label class="form-label" for="f2-scheme">Rating scheme (distinct)</label><select id="f2-scheme" class="form-select"><option>ES-ICAA</option><option>US-MPAA</option><option>TV-PG</option><option>UNKNOWN</option></select></div>' +
      '</div>' +
      '<div class="mb-3"><div class="form-label">Technical filter chips</div><div class="d-flex flex-wrap gap-2">' +
      [
        ['4k', '2160p / 4K'],
        ['hdr', 'HDR10'],
        ['esAudio', 'Audio ES'],
        ['subs', 'Subs ES/CA'],
      ]
        .map(function (pair) {
          var active = Boolean(f2.chips[pair[0]]);
          return (
            '<button type="button" class="mr-chip" data-f2-chip="' +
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
      '</div></div>' +
      '<div class="row g-2 mb-3">' +
      '<div class="col-md-6"><label class="form-label small text-success">Pinned include</label><input class="form-control form-control-sm mr-mono" value="' +
      esc(f2.pinnedInclude) +
      '" /></div>' +
      '<div class="col-md-6"><label class="form-label small text-danger">Pinned exclude</label><input class="form-control form-control-sm mr-mono" value="' +
      esc(f2.pinnedExclude) +
      '" /></div>' +
      '</div>' +
      '<div class="lib-revision-box mb-0"><div><div class="mr-mono small fw-semibold">Atomic revision preview · Rev #14 → #15</div><div class="small text-secondary">Applies pinned inclusions then exclusions before swapping the active pointer.</div></div><span class="status-pill status--success">✓ Ready to stage</span></div>';
    CODE_SNIPPETS['fm-2'] =
      '<div class="lib-revision-box">\n' +
      '  <div>Rev #14 → #15 · atomic pointer switch</div>\n' +
      '  <span class="status-pill status--success">✓ Ready to stage</span>\n' +
      '</div>';

    var f3 = localState.form3;
    var uValid = /^[a-z0-9._-]{3,32}$/.test(f3.username);
    var prefs = (ctx && ctx.state) || {};
    var f3Preview =
      '<div class="form-grid mb-3">' +
      '<div class="field"><label class="form-label" for="f3-user">Username</label><input id="f3-user" class="form-control mr-mono' +
      (uValid ? ' is-valid' : ' is-invalid') +
      '" value="' +
      esc(f3.username) +
      '" />' +
      (uValid
        ? ''
        : '<div class="invalid-feedback d-block">3–32 chars: lowercase letters, digits, . _ -</div>') +
      '</div>' +
      '<div class="field"><label class="form-label" for="f3-name">Display name</label><input id="f3-name" class="form-control" value="' +
      esc(f3.displayName) +
      '" /></div>' +
      '<div class="field"><label class="form-label" for="f3-role">Role</label><select id="f3-role" class="form-select"><option>Admin</option><option>Curator</option><option>Member</option><option>Kids</option></select></div>' +
      '</div>' +
      '<div class="form-check form-switch mb-3"><input class="form-check-input" type="checkbox" id="f3-active"' +
      (f3.active ? ' checked' : '') +
      ' /><label class="form-check-label" for="f3-active">Active account (Keycloak sync)</label></div>' +
      '<hr />' +
      '<div class="form-grid">' +
      '<div class="field"><label class="form-label" for="f3-theme">Theme</label><select id="f3-theme" class="form-select" data-ds-pref="theme">' +
      ['dark', 'light', 'system']
        .map(function (v) {
          return (
            '<option value="' +
            v +
            '"' +
            (prefs.theme === v ? ' selected' : '') +
            '>' +
            v +
            '</option>'
          );
        })
        .join('') +
      '</select></div>' +
      '<div class="field"><label class="form-label" for="f3-density">Density scale</label><select id="f3-density" class="form-select" data-ds-pref="density">' +
      ['standard', 'comfy', 'compact']
        .map(function (v) {
          return (
            '<option value="' +
            v +
            '"' +
            (prefs.density === v ? ' selected' : '') +
            '>' +
            v +
            '</option>'
          );
        })
        .join('') +
      '</select></div>' +
      '<div class="field"><label class="form-label" for="f3-header">Header size</label><select id="f3-header" class="form-select" data-ds-pref="headerSize">' +
      ['tall', 'short']
        .map(function (v) {
          return (
            '<option value="' +
            v +
            '"' +
            (prefs.headerSize === v ? ' selected' : '') +
            '>' +
            v +
            '</option>'
          );
        })
        .join('') +
      '</select></div>' +
      '<div class="field"><label class="form-label" for="f3-lang">Language</label><select id="f3-lang" class="form-select" data-ds-pref="language">' +
      ['es', 'en', 'ca']
        .map(function (v) {
          return (
            '<option value="' +
            v +
            '"' +
            (prefs.language === v ? ' selected' : '') +
            '>' +
            v.toUpperCase() +
            '</option>'
          );
        })
        .join('') +
      '</select></div>' +
      '</div>';
    CODE_SNIPPETS['fm-3'] =
      '{\n' +
      '  "theme": "' +
      (prefs.theme || 'dark') +
      '",\n' +
      '  "density": "' +
      (prefs.density || 'standard') +
      '",\n' +
      '  "headerSize": "' +
      (prefs.headerSize || 'tall') +
      '",\n' +
      '  "language": "' +
      (prefs.language || 'es') +
      '"\n' +
      '}';

    return (
      renderDocBlock(ctx, {
        id: 'fm-1',
        title: s.form1Title,
        subtitle: s.form1Sub,
        previewHtml: f1Preview,
        codeSnippet: CODE_SNIPPETS['fm-1'],
        usageHtml:
          '<p>Form columns reflow proportionally via <code>--mr-field-min-width</code> when switching between Standard, Comfy, and Compact scales.</p>',
      }) +
      renderDocBlock(ctx, {
        id: 'fm-2',
        title: s.form2Title,
        subtitle: s.form2Sub,
        previewHtml: f2Preview,
        codeSnippet: CODE_SNIPPETS['fm-2'],
        usageHtml:
          '<p>Keep rating schemes distinct (for example <code>ES-ICAA</code> vs <code>US-MPAA</code>). Age filters never grant access outside the published library.</p>',
      }) +
      renderDocBlock(ctx, {
        id: 'fm-3',
        title: s.form3Title,
        subtitle: s.form3Sub,
        previewHtml: f3Preview,
        codeSnippet: CODE_SNIPPETS['fm-3'],
        usageHtml:
          '<p>Preferences persist optimistically in <code>localStorage</code> and sync with PostgreSQL JSONB (<code>manager_user.preferences</code>) in Phase 2.</p>',
      })
    );
  }

  function filteredGridRows() {
    var g = localState.grid;
    var q = g.search.trim().toLowerCase();
    var out = GRID_ROWS.filter(function (r) {
      if (g.statusFilter !== 'all' && r.status !== g.statusFilter) return false;
      if (q && (r.title + ' ' + r.path + ' ' + r.origin).toLowerCase().indexOf(q) === -1) {
        return false;
      }
      return true;
    });
    out.sort(function (a, b) {
      var av = a[g.sortKey];
      var bv = b[g.sortKey];
      var cmp = typeof av === 'number' ? av - bv : String(av).localeCompare(String(bv));
      return g.sortDir === 'asc' ? cmp : -cmp;
    });
    return out;
  }

  function renderGrids(ctx) {
    var s = S(ctx);
    var g = localState.grid;
    var rows = filteredGridRows();
    var totalPages = Math.max(1, Math.ceil(rows.length / g.pageSize));
    if (g.page >= totalPages) g.page = totalPages - 1;
    var pageRows = rows.slice(g.page * g.pageSize, (g.page + 1) * g.pageSize);
    var selectedIds = Object.keys(g.selected).filter(function (k) {
      return g.selected[k];
    });

    var stateBar =
      '<div class="d-flex flex-wrap align-items-center gap-1 mb-3">' +
      [
        ['data', s.stData],
        ['loading', s.stLoading],
        ['empty', s.stEmpty],
        ['error', s.stError],
        ['offline', s.stOffline],
      ]
        .map(function (st) {
          return (
            '<button type="button" class="mr-chip" data-grid-state="' +
            st[0] +
            '" aria-pressed="' +
            (g.viewState === st[0]) +
            '">' +
            esc(st[1]) +
            '</button>'
          );
        })
        .join('') +
      '</div>';

    var filterBar =
      '<div class="d-flex flex-wrap align-items-center gap-2 mb-3">' +
      '<input type="search" class="form-control form-control-sm" id="ds-grid-search" style="max-width:260px;" placeholder="' +
      esc(s.searchPlaceholder) +
      '" value="' +
      esc(g.search) +
      '" />' +
      ['all', 'ready', 'review', 'blocked', 'done']
        .map(function (st) {
          return (
            '<button type="button" class="mr-chip" data-grid-filter="' +
            st +
            '" aria-pressed="' +
            (g.statusFilter === st) +
            '">' +
            esc(st === 'all' ? s.all : st) +
            '</button>'
          );
        })
        .join('') +
      '</div>';

    var bulkBar =
      selectedIds.length > 0 && g.viewState === 'data'
        ? '<div class="d-flex flex-wrap align-items-center justify-content-between gap-2 p-2 px-3 mb-2 border rounded-1" style="background:var(--mr-state-selected);border-color:var(--mr-accent)!important;">' +
          '<span class="mr-mono small fw-semibold">' +
          esc(s.selectedCount(selectedIds.length)) +
          '</span>' +
          '<div class="d-flex gap-2"><button type="button" class="btn btn-primary btn-sm" id="ds-bulk-approve">' +
          esc(s.approveSelected) +
          '</button><button type="button" class="btn btn-ghost btn-sm" id="ds-bulk-clear">' +
          esc(s.clearSelection) +
          '</button></div></div>'
        : '';

    var tableContent = '';
    if (g.viewState === 'loading') {
      tableContent =
        '<div class="p-3 border rounded-1" style="background:var(--mr-surface-sunken);">' +
        [1, 2, 3, 4]
          .map(function () {
            return '<div class="mr-skeleton mb-2" style="height:22px;"></div>';
          })
          .join('') +
        '</div>';
    } else if (g.viewState === 'empty' || (g.viewState === 'data' && rows.length === 0)) {
      tableContent =
        '<div class="p-4 text-center border rounded-1" style="background:var(--mr-surface-sunken);">' +
        '<div class="mr-mono mb-2">∅ No matching items</div>' +
        '<button type="button" class="btn btn-outline-primary btn-sm" id="ds-grid-reset">Reset filters</button>' +
        '</div>';
    } else if (g.viewState === 'error') {
      tableContent =
        '<div class="alert alert-danger mb-0"><div><strong>503 Service Unavailable · RFC 9457</strong><div class="small mr-mono">traceId: mr-c4092e · detail: Catalog index temporarily locked.</div><button type="button" class="btn btn-outline-danger btn-sm mt-2" data-grid-retry="1">↻ ' +
        esc(s.retry) +
        '</button></div></div>';
    } else if (g.viewState === 'offline') {
      tableContent =
        '<div class="alert alert-warning mb-0"><div><strong>⚡ Offline mode</strong><div class="small">Showing cached metadata only. Network mutations are paused until connection returns.</div><button type="button" class="btn btn-outline-warning btn-sm mt-2" data-grid-retry="1">↻ ' +
        esc(s.retry) +
        '</button></div></div>';
    } else {
      var sortIcon = function (k) {
        if (g.sortKey !== k) return '↕';
        return g.sortDir === 'asc' ? '↑' : '↓';
      };
      tableContent =
        '<div class="table-responsive border rounded-1"><table class="table table-hover align-middle">' +
        '<thead><tr>' +
        '<th style="width:36px;"><input type="checkbox" class="form-check-input" id="ds-grid-all" aria-label="Select all" /></th>' +
        '<th><button type="button" class="btn btn-ghost btn-sm p-0 mr-mono" data-grid-sort="title">Title ' +
        sortIcon('title') +
        '</button></th>' +
        '<th>Path (.mr-mono)</th>' +
        '<th>Origin</th>' +
        '<th><button type="button" class="btn btn-ghost btn-sm p-0 mr-mono" data-grid-sort="sizeMiB">Size ' +
        sortIcon('sizeMiB') +
        '</button></th>' +
        '<th>Duration</th>' +
        '<th>Status</th>' +
        '</tr></thead><tbody>' +
        pageRows
          .map(function (r) {
            var checked = Boolean(g.selected[r.id]);
            var badge =
              r.origin === 'ai'
                ? '<span class="origin-badge origin-badge--ai">✦ AI (untrusted)</span>'
                : r.origin === 'blocked'
                  ? '<span class="origin-badge origin-badge--blocked">✕ Blocked</span>'
                  : '<span class="origin-badge origin-badge--rule">⚙ Rule</span>';
            var stCls =
              r.status === 'done'
                ? 'status--success'
                : r.status === 'review'
                  ? 'status--warn'
                  : r.status === 'blocked'
                    ? 'status--error'
                    : 'status--accent';
            return (
              '<tr class="' +
              (checked ? 'table-active' : '') +
              '">' +
              '<td><input type="checkbox" class="form-check-input" data-grid-check="' +
              r.id +
              '"' +
              (checked ? ' checked' : '') +
              ' aria-label="Select ' +
              esc(r.title) +
              '" /></td>' +
              '<td class="fw-medium">' +
              esc(r.title) +
              '</td>' +
              '<td class="mr-mono small text-secondary">' +
              esc(r.path) +
              '</td>' +
              '<td>' +
              badge +
              '</td>' +
              '<td class="mr-mono mr-tabular text-end">' +
              formatGiB(r.sizeMiB) +
              '</td>' +
              '<td class="mr-mono mr-tabular">' +
              formatDuration(r.durationMin) +
              '</td>' +
              '<td><span class="status-pill ' +
              stCls +
              '">' +
              esc(r.status) +
              '</span></td>' +
              '</tr>'
            );
          })
          .join('') +
        '</tbody></table></div>' +
        '<div class="d-flex flex-wrap align-items-center justify-content-between gap-2 mt-2">' +
        '<span class="mr-mono mr-tabular small text-secondary">' +
        esc(s.wirePage) +
        ': <code>page=' +
        g.page +
        '&amp;size=' +
        g.pageSize +
        '</code> · ' +
        esc(s.uiPage) +
        ': ' +
        (g.page + 1) +
        ' / ' +
        totalPages +
        ' (' +
        rows.length +
        ' items)</span>' +
        '<ul class="pagination pagination-sm">' +
        '<li class="page-item' +
        (g.page === 0 ? ' disabled' : '') +
        '"><button type="button" class="page-link" data-grid-page="' +
        (g.page - 1) +
        '">«</button></li>' +
        Array.apply(null, Array(totalPages))
          .map(function (_, idx) {
            return (
              '<li class="page-item' +
              (idx === g.page ? ' active' : '') +
              '"><button type="button" class="page-link" data-grid-page="' +
              idx +
              '">' +
              (idx + 1) +
              '</button></li>'
            );
          })
          .join('') +
        '<li class="page-item' +
        (g.page >= totalPages - 1 ? ' disabled' : '') +
        '"><button type="button" class="page-link" data-grid-page="' +
        (g.page + 1) +
        '">»</button></li>' +
        '</ul></div>';
    }

    CODE_SNIPPETS['g-grid'] =
      '// Wire contract is 0-based; UI displays 1-based page number\n' +
      'const query = `?page=${state.page}&size=${state.pageSize}`;\n' +
      'const uiLabel = `${state.page + 1} / ${totalPages}`;';

    var overlaysPreview =
      '<div class="d-flex flex-wrap align-items-center gap-2">' +
      '<button type="button" class="btn btn-primary btn-sm" id="ds-open-modal">' +
      esc(s.openModalBtn) +
      '</button>' +
      '<button type="button" class="btn btn-outline-primary btn-sm" id="ds-open-offcanvas">' +
      esc(s.openOffcanvasBtn) +
      '</button>' +
      '<div class="dropdown position-relative">' +
      '<button type="button" class="btn btn-secondary btn-sm dropdown-toggle" id="ds-dd-toggle" aria-expanded="false">' +
      esc(s.dropdownBtn) +
      '</button>' +
      '<ul class="dropdown-menu" id="ds-dd-menu" style="position:absolute;top:100%;left:0;margin-top:4px;">' +
      '<li><button type="button" class="dropdown-item" data-ds-dd="scan">Start synthetic scan</button></li>' +
      '<li><button type="button" class="dropdown-item" data-ds-dd="diff">Preview normalization</button></li>' +
      '<li><hr class="dropdown-divider" /></li>' +
      '<li><button type="button" class="dropdown-item text-danger" data-ds-dd="cancel">Cancel pending queue</button></li>' +
      '</ul></div>' +
      '<button type="button" class="btn btn-ghost btn-sm" title="Tooltip: Ligatures are disabled on .mr-mono paths">Hover tooltip ⓘ</button>' +
      '<div class="vr mx-1"></div>' +
      '<button type="button" class="btn btn-outline-success btn-sm" data-ds-toast="success">' +
      esc(s.toastSuccess) +
      '</button>' +
      '<button type="button" class="btn btn-outline-info btn-sm" data-ds-toast="info">' +
      esc(s.toastInfo) +
      '</button>' +
      '<button type="button" class="btn btn-outline-warning btn-sm" data-ds-toast="warn">' +
      esc(s.toastWarn) +
      '</button>' +
      '<button type="button" class="btn btn-outline-danger btn-sm" data-ds-toast="error">' +
      esc(s.toastError) +
      '</button>' +
      '</div>';
    CODE_SNIPPETS['g-overlays'] =
      "ctx.openModal({ title: 'Confirm batch', body: '4 diffs staged' });\n" +
      "ctx.openOffcanvas({ title: 'Inspector', body: 'SHA-256 & sidecars' });\n" +
      "ctx.showToast({ tone: 'success', title: 'Saved', message: 'Rev #15 live' });";

    return (
      renderDocBlock(ctx, {
        id: 'g-grid',
        title: s.gridTitle,
        subtitle: s.gridSub,
        previewHtml: stateBar + filterBar + bulkBar + tableContent,
        codeSnippet: CODE_SNIPPETS['g-grid'],
        usageHtml:
          '<ul><li>Wire pagination is always <strong>0-based</strong> (<code>page=0</code>), UI labels are <strong>1-based</strong> (<code>Page 1</code>).</li><li>Every async grid implements Loading, Empty, Error (RFC 9457 + Retry), and Offline states.</li></ul>',
      }) +
      renderDocBlock(ctx, {
        id: 'g-overlays',
        title: s.overlaysTitle,
        previewHtml: overlaysPreview,
        codeSnippet: CODE_SNIPPETS['g-overlays'],
        usageHtml:
          '<p>All modals, offcanvas drawers, and dropdown menus close on <code>Escape</code> and return keyboard focus to the invoking trigger.</p>',
      })
    );
  }

  function render(ctx) {
    var s = S(ctx);
    var activeTab = (ctx && ctx.state && ctx.state.dsTab) || 'foundations';
    var tabs = [
      { id: 'foundations', label: '◈ ' + s.tabFoundations },
      { id: 'controls', label: '◫ ' + s.tabControls },
      { id: 'forms', label: '✎ ' + s.tabForms },
      { id: 'grids', label: '▤ ' + s.tabGrids },
    ];
    var bc =
      ctx && typeof ctx.renderBreadcrumbs === 'function'
        ? ctx.renderBreadcrumbs([
            s.tabFoundations === 'Foundations & Brand' ? 'System' : 'Sistema',
            'Design System',
          ])
        : '';

    var content = '';
    if (activeTab === 'controls') content = renderControls(ctx);
    else if (activeTab === 'forms') content = renderForms(ctx);
    else if (activeTab === 'grids') content = renderGrids(ctx);
    else content = renderFoundations(ctx);

    return (
      bc +
      '<div class="page-heading"><div><h1 class="mr-display">' +
      esc(s.pageTitle) +
      '</h1><p class="text-secondary mb-0">' +
      esc(s.pageSub) +
      '</p></div></div>' +
      '<div class="ds-subtabs" role="tablist" aria-label="Design System sections">' +
      tabs
        .map(function (tb) {
          return (
            '<button type="button" role="tab" class="ds-subtab" data-ds-main-tab="' +
            tb.id +
            '" aria-selected="' +
            (activeTab === tb.id) +
            '">' +
            esc(tb.label) +
            '</button>'
          );
        })
        .join('') +
      '</div>' +
      '<div id="ds-showroom-body">' +
      content +
      '</div>'
    );
  }

  function rerender(root, ctx) {
    if (!root) return;
    root.innerHTML = render(ctx);
    bind(root, ctx);
  }

  function bind(root, ctx) {
    if (!root) return;

    // 4 main sub-tabs
    root.querySelectorAll('[data-ds-main-tab]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var next = btn.getAttribute('data-ds-main-tab');
        if (ctx && ctx.state) ctx.state.dsTab = next;
        rerender(root, ctx);
      });
    });

    // Living-doc mini-tabs
    root.querySelectorAll('[data-doc-tab]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var parts = btn.getAttribute('data-doc-tab').split(':');
        localState.docTabs[parts[0]] = parts[1];
        rerender(root, ctx);
      });
    });

    // Copy code snippet
    root.querySelectorAll('[data-ds-copy-code]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var id = btn.getAttribute('data-ds-copy-code');
        safeCopy(ctx, CODE_SNIPPETS[id] || '', btn);
      });
    });

    // Copy color token / computed hex
    root.querySelectorAll('[data-ds-copy-token]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var tok = btn.getAttribute('data-ds-copy-token');
        var val = getComputedStyle(document.documentElement).getPropertyValue(tok).trim();
        safeCopy(ctx, val || 'var(' + tok + ')', null);
      });
    });

    // Foundations: mount live 20-effect Glitch Hero
    var heroEl = root.querySelector('#ds-glitch-hero');
    if (heroEl) {
      if (ctx && typeof ctx.mountGlitchHero === 'function') {
        glitchHeroHandle = ctx.mountGlitchHero(heroEl);
      } else if (
        window.MovieRecordLogoGlitch &&
        typeof window.MovieRecordLogoGlitch.mount === 'function'
      ) {
        glitchHeroHandle = window.MovieRecordLogoGlitch.mount(heroEl);
      }
    }
    var readout = root.querySelector('#ds-glitch-readout');
    root.querySelectorAll('[data-ds-glitch]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var id = btn.getAttribute('data-ds-glitch');
        if (glitchHeroHandle && typeof glitchHeroHandle.trigger === 'function') {
          glitchHeroHandle.trigger(id);
        } else if (glitchHeroHandle && typeof glitchHeroHandle.play === 'function') {
          glitchHeroHandle.play(id);
        }
        localState.glitchStatus = 'FX: ' + id;
        if (readout) readout.textContent = localState.glitchStatus;
      });
    });
    var randBtn = root.querySelector('[data-ds-glitch-random]');
    if (randBtn) {
      randBtn.addEventListener('click', function () {
        var effects = getEffects();
        var pick = effects[Math.floor(Math.random() * effects.length)];
        if (glitchHeroHandle && typeof glitchHeroHandle.trigger === 'function') {
          glitchHeroHandle.trigger(pick.id);
        } else if (glitchHeroHandle && typeof glitchHeroHandle.play === 'function') {
          glitchHeroHandle.play(pick.id);
        }
        localState.glitchStatus = 'FX: ' + pick.id + ' (' + pick.durationMs + 'ms)';
        if (readout) readout.textContent = localState.glitchStatus;
      });
    }

    // Controls: indeterminate checkbox, range, chips, tabs, accordion
    var indChk = root.querySelector('#ctrl-chk-ind');
    if (indChk) indChk.indeterminate = true;
    var range = root.querySelector('#ctrl-range');
    var rangeVal = root.querySelector('#ctrl-range-val');
    if (range) {
      range.addEventListener('input', function () {
        localState.ctrlRange = Number(range.value);
        if (rangeVal) rangeVal.textContent = localState.ctrlRange + ' GiB';
      });
    }
    root.querySelectorAll('[data-ds-ctrl-chip]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var k = btn.getAttribute('data-ds-ctrl-chip');
        localState.ctrlChips[k] = !localState.ctrlChips[k];
        rerender(root, ctx);
      });
    });
    root.querySelectorAll('[data-ds-ctrl-tab]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        localState.ctrlTab = btn.getAttribute('data-ds-ctrl-tab');
        rerender(root, ctx);
      });
    });
    root.querySelectorAll('[data-ds-acc]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var id = btn.getAttribute('data-ds-acc');
        localState.accordionOpen = localState.accordionOpen === id ? '' : id;
        rerender(root, ctx);
      });
    });

    // Forms wiring
    var f1 = root.querySelector('#ds-form-1');
    if (f1) {
      f1.addEventListener('submit', function (e) {
        e.preventDefault();
        if (ctx && typeof ctx.showToast === 'function') {
          ctx.showToast({
            tone: 'success',
            title: 'Plan validated',
            message: localState.form1.path + ' ready for preview.',
          });
        }
      });
      var f1Mode = root.querySelector('#f1-mode');
      var f1Path = root.querySelector('#f1-path');
      var f1Layout = root.querySelector('#f1-layout');
      var f1Write = root.querySelector('#f1-write');
      var f1Es = root.querySelector('#f1-es');
      var f1Res = root.querySelector('#f1-reserve');
      var f1Rfc = root.querySelector('#f1-rfc-btn');
      if (f1Mode)
        f1Mode.addEventListener('change', function () {
          localState.form1.mode = f1Mode.value;
        });
      if (f1Path)
        f1Path.addEventListener('change', function () {
          localState.form1.path = f1Path.value;
          rerender(root, ctx);
        });
      if (f1Layout)
        f1Layout.addEventListener('change', function () {
          localState.form1.layout = f1Layout.value;
        });
      if (f1Write)
        f1Write.addEventListener('change', function () {
          localState.form1.writeGrant = f1Write.checked;
          rerender(root, ctx);
        });
      if (f1Es)
        f1Es.addEventListener('change', function () {
          localState.form1.spanishTitles = f1Es.checked;
        });
      if (f1Res)
        f1Res.addEventListener('input', function () {
          localState.form1.reserveGiB = Number(f1Res.value);
          rerender(root, ctx);
        });
      if (f1Rfc)
        f1Rfc.addEventListener('click', function () {
          localState.form1.rfcError = !localState.form1.rfcError;
          rerender(root, ctx);
        });
    }

    root.querySelectorAll('[data-f2-chip]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var k = btn.getAttribute('data-f2-chip');
        localState.form2.chips[k] = !localState.form2.chips[k];
        rerender(root, ctx);
      });
    });

    var f3User = root.querySelector('#f3-user');
    if (f3User) {
      f3User.addEventListener('change', function () {
        localState.form3.username = f3User.value;
        rerender(root, ctx);
      });
    }
    root.querySelectorAll('[data-ds-pref]').forEach(function (sel) {
      sel.addEventListener('change', function () {
        var key = sel.getAttribute('data-ds-pref');
        if (ctx && typeof ctx.onPrefChange === 'function') {
          ctx.onPrefChange(key, sel.value);
        }
      });
    });

    // Grids wiring
    root.querySelectorAll('[data-grid-state]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        localState.grid.viewState = btn.getAttribute('data-grid-state');
        rerender(root, ctx);
      });
    });
    root.querySelectorAll('[data-grid-filter]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        localState.grid.statusFilter = btn.getAttribute('data-grid-filter');
        localState.grid.page = 0;
        rerender(root, ctx);
      });
    });
    root.querySelectorAll('[data-grid-sort]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var key = btn.getAttribute('data-grid-sort');
        if (localState.grid.sortKey === key) {
          localState.grid.sortDir = localState.grid.sortDir === 'asc' ? 'desc' : 'asc';
        } else {
          localState.grid.sortKey = key;
          localState.grid.sortDir = 'asc';
        }
        rerender(root, ctx);
      });
    });
    root.querySelectorAll('[data-grid-page]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var p = Number(btn.getAttribute('data-grid-page'));
        if (p >= 0) {
          localState.grid.page = p;
          rerender(root, ctx);
        }
      });
    });
    root.querySelectorAll('[data-grid-check]').forEach(function (chk) {
      chk.addEventListener('change', function () {
        localState.grid.selected[chk.getAttribute('data-grid-check')] = chk.checked;
        rerender(root, ctx);
      });
    });
    var chkAll = root.querySelector('#ds-grid-all');
    if (chkAll) {
      var vis = filteredGridRows().slice(
        localState.grid.page * localState.grid.pageSize,
        (localState.grid.page + 1) * localState.grid.pageSize,
      );
      var countChecked = vis.filter(function (r) {
        return localState.grid.selected[r.id];
      }).length;
      chkAll.checked = vis.length > 0 && countChecked === vis.length;
      chkAll.indeterminate = countChecked > 0 && countChecked < vis.length;
      chkAll.addEventListener('change', function () {
        vis.forEach(function (r) {
          localState.grid.selected[r.id] = chkAll.checked;
        });
        rerender(root, ctx);
      });
    }
    var gSearch = root.querySelector('#ds-grid-search');
    if (gSearch) {
      gSearch.addEventListener('input', function () {
        localState.grid.search = gSearch.value;
        localState.grid.page = 0;
        var pos = gSearch.selectionStart;
        rerender(root, ctx);
        var nextInput = root.querySelector('#ds-grid-search');
        if (nextInput) {
          nextInput.focus();
          try {
            nextInput.setSelectionRange(pos, pos);
          } catch (err) {}
        }
      });
    }
    var gReset = root.querySelector('#ds-grid-reset');
    if (gReset) {
      gReset.addEventListener('click', function () {
        localState.grid.search = '';
        localState.grid.statusFilter = 'all';
        localState.grid.viewState = 'data';
        rerender(root, ctx);
      });
    }
    root.querySelectorAll('[data-grid-retry]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        localState.grid.viewState = 'data';
        rerender(root, ctx);
      });
    });
    var bulkApprove = root.querySelector('#ds-bulk-approve');
    if (bulkApprove) {
      bulkApprove.addEventListener('click', function () {
        var n = Object.keys(localState.grid.selected).filter(function (k) {
          return localState.grid.selected[k];
        }).length;
        localState.grid.selected = {};
        if (ctx && typeof ctx.showToast === 'function') {
          ctx.showToast({ tone: 'success', title: 'Approved', message: n + ' items queued.' });
        }
        rerender(root, ctx);
      });
    }
    var bulkClear = root.querySelector('#ds-bulk-clear');
    if (bulkClear) {
      bulkClear.addEventListener('click', function () {
        localState.grid.selected = {};
        rerender(root, ctx);
      });
    }

    // Overlays wiring
    var openModalBtn = root.querySelector('#ds-open-modal');
    if (openModalBtn) {
      openModalBtn.addEventListener('click', function () {
        if (ctx && typeof ctx.openModal === 'function') {
          ctx.openModal({
            title: 'Normalization Batch Review',
            body: '<p class="mr-prose">Ready to stage <strong>4 deterministic renames</strong>. Untrusted AI suggestions remain excluded until individually approved.</p><div class="mr-mono small p-2 border rounded-1" style="background:var(--mr-surface-sunken);">Rev #14 → #15 · zero deletions</div>',
          });
        }
      });
    }
    var openOffcanvasBtn = root.querySelector('#ds-open-offcanvas');
    if (openOffcanvasBtn) {
      openOffcanvasBtn.addEventListener('click', function () {
        if (ctx && typeof ctx.openOffcanvas === 'function') {
          ctx.openOffcanvas({
            title: 'Asset Inspector',
            body: '<div class="mr-mono small"><div><strong>Codec:</strong> HEVC 10-bit</div><div><strong>Container:</strong> MKV</div><div><strong>Audio:</strong> EAC3 ES / JA</div><div><strong>SHA-256:</strong> a94f…c12b</div></div>',
          });
        }
      });
    }
    var ddToggle = root.querySelector('#ds-dd-toggle');
    var ddMenu = root.querySelector('#ds-dd-menu');
    if (ddToggle && ddMenu) {
      ddToggle.addEventListener('click', function (e) {
        e.stopPropagation();
        var open = ddMenu.classList.toggle('show');
        ddToggle.setAttribute('aria-expanded', String(open));
      });
      ddMenu.querySelectorAll('[data-ds-dd]').forEach(function (item) {
        item.addEventListener('click', function () {
          ddMenu.classList.remove('show');
          ddToggle.setAttribute('aria-expanded', 'false');
          if (ctx && typeof ctx.showToast === 'function') {
            ctx.showToast({
              tone: item.getAttribute('data-ds-dd') === 'cancel' ? 'warn' : 'info',
              title: 'Quick action',
              message: item.textContent,
            });
          }
        });
      });
    }
    root.querySelectorAll('[data-ds-toast]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var tone = btn.getAttribute('data-ds-toast');
        if (ctx && typeof ctx.showToast === 'function') {
          ctx.showToast({
            tone: tone,
            title: tone.toUpperCase() + ' notification',
            message: 'Starfield × MovieRecord toast sample (' + tone + ').',
          });
        }
      });
    });
  }

  window.MovieRecordDsShowroom = {
    render: render,
    bind: bind,
  };
})();
