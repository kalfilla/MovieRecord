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
      pageTitle: 'Design System · MovieRecord v1.0b (proto 6.2)',
      pageSub:
        'Catálogo vivo estilo PrimeNG/Bootstrap · Starfield × MovieRecord. Cada bloque incluye Vista previa, Código generado y Props / Uso.',
      tabFoundations: 'Fundamentos y Marca',
      tabControls: 'Controles y Estados',
      tabForms: 'Formularios MovieRecord',
      tabGrids: 'Grids, Listas y Overlays',
      miniPreview: 'Vista previa',
      miniCode: 'Código',
      miniUsage: 'Props y Uso',
      sidebarSearch: 'Filtrar componentes…',
      sidebarEmpty: 'Sin coincidencias.',
      propsHeading: 'Props / Options',
      propColName: 'Prop / Option',
      propColType: 'Tipo',
      propColDefault: 'Defecto',
      propColDesc: 'Descripción',
      copy: 'Copiar',
      copied: 'Copiado',
      progressTitle: 'Progreso (barra rayada, apilada, indeterminada y simulación)',
      simProgress: 'Simular 0→100%',
      codeHtml: 'HTML',
      codeCss: 'CSS / tokens',
      codeJs: 'JS (opcional)',
      uWhen: 'Cuándo usarlo',
      uWhenNot: 'Cuándo NO usarlo',
      uVariants: 'Variantes y estados',
      uTokens: 'Tokens y clases usadas',
      uDensity: 'Densidad',
      uKeys: 'Teclado y foco',
      uMistakes: 'Errores comunes',
      uCompose: 'Ejemplo de composición',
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
      datagridTitle: 'DataGrid estándar (filas clicables, cajón de detalle y 10/25/50/100)',
      datagridSub:
        'Contrato reutilizable window.MovieRecordDataGrid con ordenación ASC/DESC, foco de teclado y selector de tamaño de página.',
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
      pageTitle: 'Design System · MovieRecord v1.0b (proto 6.2)',
      pageSub:
        'PrimeNG/Bootstrap-style living catalog · Starfield × MovieRecord. Every block ships with Preview, live-generated Code, and Props / Usage.',
      tabFoundations: 'Foundations & Brand',
      tabControls: 'Controls & States',
      tabForms: 'MovieRecord Forms',
      tabGrids: 'Grids, Lists & Overlays',
      miniPreview: 'Preview',
      miniCode: 'Code',
      miniUsage: 'Props & Usage',
      sidebarSearch: 'Filter components…',
      sidebarEmpty: 'No matches.',
      propsHeading: 'Props / Options',
      propColName: 'Prop / Option',
      propColType: 'Type',
      propColDefault: 'Default',
      propColDesc: 'Description',
      copy: 'Copy',
      copied: 'Copied',
      progressTitle: 'Progress (striped, stacked, indeterminate & simulation)',
      simProgress: 'Simulate 0→100%',
      codeHtml: 'HTML',
      codeCss: 'CSS / tokens',
      codeJs: 'JS (optional)',
      uWhen: 'When to use it',
      uWhenNot: 'When NOT to use it',
      uVariants: 'Variants & states',
      uTokens: 'Tokens & classes used',
      uDensity: 'Density',
      uKeys: 'Keyboard & focus',
      uMistakes: 'Common mistakes',
      uCompose: 'Composition example',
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
      datagridTitle: 'Standard DataGrid (clickable rows, detail drawer & 10/25/50/100)',
      datagridSub:
        'Reusable window.MovieRecordDataGrid contract with ASC/DESC sorting, keyboard focus, and page-size selector.',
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
      pageTitle: 'Design System · MovieRecord v1.0b (proto 6.2)',
      pageSub:
        'Catàleg viu estil PrimeNG/Bootstrap · Starfield × MovieRecord. Cada bloc inclou Vista prèvia, Codi generat i Props / Ús.',
      tabFoundations: 'Fonaments i Marca',
      tabControls: 'Controls i Estats',
      tabForms: 'Formularis MovieRecord',
      tabGrids: 'Grids, Llistes i Overlays',
      miniPreview: 'Vista prèvia',
      miniCode: 'Codi',
      miniUsage: 'Props i Ús',
      sidebarSearch: 'Filtrar components…',
      sidebarEmpty: 'Sense coincidències.',
      propsHeading: 'Props / Options',
      propColName: 'Prop / Option',
      propColType: 'Tipus',
      propColDefault: 'Defecte',
      propColDesc: 'Descripció',
      copy: 'Copiar',
      copied: 'Copiat',
      progressTitle: 'Progrés (barra ratllada, apilada, indeterminada i simulació)',
      simProgress: 'Simular 0→100%',
      codeHtml: 'HTML',
      codeCss: 'CSS / tokens',
      codeJs: 'JS (opcional)',
      uWhen: 'Quan usar-ho',
      uWhenNot: 'Quan NO usar-ho',
      uVariants: 'Variants i estats',
      uTokens: 'Tokens i classes usades',
      uDensity: 'Densitat',
      uKeys: 'Teclat i focus',
      uMistakes: 'Errors comuns',
      uCompose: 'Exemple de composició',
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
      datagridTitle: 'DataGrid estàndard (files clicables, calaix de detall i 10/25/50/100)',
      datagridSub:
        'Contracte reutilitzable window.MovieRecordDataGrid amb ordenació ASC/DESC, focus de teclat i selector de mida de pàgina.',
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

  function copyToClipboard(text) {
    function fallback() {
      return new Promise(function (resolve, reject) {
        var ta = document.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.top = '-1000px';
        document.body.appendChild(ta);
        ta.select();
        var ok = false;
        try {
          ok = document.execCommand('copy');
        } catch (err) {
          ok = false;
        }
        document.body.removeChild(ta);
        if (ok) resolve();
        else reject(new Error('copy failed'));
      });
    }
    if (navigator.clipboard && navigator.clipboard.writeText && window.isSecureContext) {
      return navigator.clipboard.writeText(text).catch(fallback);
    }
    return fallback();
  }

  function safeCopy(ctx, text, btnEl) {
    var label = S(ctx).copied;
    copyToClipboard(text).then(
      function () {
        if (ctx && typeof ctx.showToast === 'function') {
          ctx.showToast({ tone: 'info', title: label, message: text.slice(0, 64) });
        }
        if (btnEl) {
          if (!btnEl.hasAttribute('data-label'))
            btnEl.setAttribute('data-label', btnEl.textContent);
          btnEl.textContent = '✓ ' + label;
          setTimeout(function () {
            btnEl.textContent = btnEl.getAttribute('data-label');
          }, 1200);
        }
      },
      function () {
        if (btnEl) btnEl.textContent = '✕';
      },
    );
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

  /* ---------- Single-source markup → code (no dependencies) ---------- */

  var VOID_TAGS = {
    area: 1,
    base: 1,
    br: 1,
    col: 1,
    embed: 1,
    hr: 1,
    img: 1,
    input: 1,
    link: 1,
    meta: 1,
    source: 1,
    track: 1,
    wbr: 1,
  };
  var RAW_TAGS = { pre: 1, textarea: 1, script: 1, style: 1 };

  /* Handlers shown verbatim in the "JS (optional)" block. They are also the functions
   * that bind() calls, so the documented code is the code that runs. */
  function readToken(name) {
    return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  }

  function simulateProgress(bar, label, button, durationMs) {
    var start = null;
    var frame = 0;
    button.disabled = true;
    function step(now) {
      if (start === null) start = now;
      var pct = Math.min(100, Math.round(((now - start) / durationMs) * 100));
      bar.style.width = pct + '%';
      bar.setAttribute('aria-valuenow', String(pct));
      label.textContent = pct + '%';
      if (pct < 100) {
        frame = requestAnimationFrame(step);
      } else {
        button.disabled = false;
      }
    }
    frame = requestAnimationFrame(step);
    return function cancel() {
      cancelAnimationFrame(frame);
      button.disabled = false;
    };
  }

  function toggleDropdown(toggle, menu) {
    var open = menu.classList.toggle('show');
    toggle.setAttribute('aria-expanded', String(open));
    return open;
  }

  function fnSource(fn) {
    return String(fn).replace(/\n {2}/g, '\n');
  }

  function parseFragment(html) {
    var tpl = document.createElement('template');
    tpl.innerHTML = html;
    return tpl.content;
  }

  /* Remove showroom-only wiring so the copied markup is what a feature would write. */
  function cleanFragment(html) {
    var frag = parseFragment(html);
    frag.querySelectorAll('[data-code-ignore]').forEach(function (n) {
      n.remove();
    });
    frag.querySelectorAll('*').forEach(function (el) {
      if (el.id && el.id.indexOf('ds-') === 0) el.removeAttribute('id');
      Array.prototype.slice.call(el.attributes).forEach(function (a) {
        if (/^data-(ds|grid|f2|doc)-/.test(a.name)) el.removeAttribute(a.name);
      });
    });
    return frag;
  }

  function fragmentToString(frag) {
    var holder = document.createElement('div');
    holder.appendChild(frag.cloneNode(true));
    return holder.innerHTML;
  }

  function openTagOf(el) {
    var html = el.cloneNode(false).outerHTML;
    if (VOID_TAGS[el.tagName.toLowerCase()]) return html;
    return html.slice(0, html.lastIndexOf('</'));
  }

  function textOf(node) {
    var holder = document.createElement('div');
    holder.appendChild(node.cloneNode(false));
    return holder.innerHTML;
  }

  function formatNode(node, depth, out) {
    var pad = new Array(depth + 1).join('  ');
    if (node.nodeType === 3) {
      var t = node.nodeValue.replace(/\s+/g, ' ').trim();
      if (t) out.push(pad + textOf(document.createTextNode(t)));
      return;
    }
    if (node.nodeType === 8) {
      out.push(pad + '<!-- ' + node.nodeValue.trim() + ' -->');
      return;
    }
    if (node.nodeType !== 1) return;
    var tag = node.tagName.toLowerCase();
    if (VOID_TAGS[tag]) {
      out.push(pad + openTagOf(node));
      return;
    }
    if (RAW_TAGS[tag]) {
      out.push(pad + node.outerHTML);
      return;
    }
    var oneLine = node.outerHTML.replace(/\s+/g, ' ');
    if (pad.length + oneLine.length <= 96 && !node.querySelector('pre,textarea,script,style')) {
      out.push(pad + oneLine);
      return;
    }
    out.push(pad + openTagOf(node));
    Array.prototype.forEach.call(node.childNodes, function (child) {
      formatNode(child, depth + 1, out);
    });
    out.push(pad + '</' + tag + '>');
  }

  /* Pretty-print (2-space indent) the cleaned preview markup. */
  function markupToCode(html) {
    var frag = cleanFragment(html);
    var out = [];
    Array.prototype.forEach.call(frag.childNodes, function (n) {
      formatNode(n, 0, out);
    });
    return out.join('\n');
  }

  function squash(s) {
    return String(s).replace(/\s+/g, '');
  }

  /* Pure helper: does the displayed code equal the (normalized) serialized preview markup? */
  function codeMatchesMarkup(html, code) {
    return squash(code) === squash(fragmentToString(cleanFragment(html)));
  }

  var cardRegistry = {};
  var codeStore = {};

  function usageSection(heading, items) {
    if (!items || !items.length) return '';
    return (
      '<h4 class="h6 mr-mono text-uppercase text-secondary mt-3 mb-1">' +
      esc(heading) +
      '</h4><ul class="mb-2">' +
      items
        .map(function (it) {
          return '<li>' + it + '</li>';
        })
        .join('') +
      '</ul>'
    );
  }

  function codeList(items) {
    return (items || [])
      .map(function (t) {
        return '<code>' + esc(t) + '</code>';
      })
      .join(' · ');
  }

  var SIDEBAR_GROUPS = [
    {
      label: { es: 'Fundamentos', en: 'Foundations', ca: 'Fonaments' },
      items: [
        { id: 'f-glitch', label: 'Glitch Logo', hash: 'f-glitch' },
        { id: 'f-palette', label: 'Palette', hash: 'f-palette' },
        { id: 'f-surfaces', label: 'Surfaces', hash: 'f-surfaces' },
        { id: 'f-charts', label: 'Charts', hash: 'f-charts' },
        { id: 'f-type', label: 'Typography', hash: 'f-type' },
        { id: 'f-tokens', label: 'Tokens', hash: 'f-tokens' },
      ],
    },
    {
      label: { es: 'Navegación', en: 'Navigation', ca: 'Navegació' },
      items: [
        { id: 'c-nav', label: 'Tabs rounded-top', hash: 'tabs' },
        { id: 'g-overlays', label: 'Sidebar Footer + Tooltips', hash: 'tooltips' },
        { id: 'c-nav', label: 'Breadcrumbs', hash: 'breadcrumbs' },
      ],
    },
    {
      label: { es: 'Datos y Tablas', en: 'Data & Tables', ca: 'Dades i Taules' },
      items: [
        { id: 'c-datagrid', label: 'DataGrid', hash: 'datagrid' },
        { id: 'g-grid', label: 'TreeTable flat', hash: 'treetable' },
        { id: 'g-grid', label: 'Sorter Windows', hash: 'sorter' },
        { id: 'g-grid', label: 'Pagination', hash: 'pagination' },
      ],
    },
    {
      label: { es: 'Formularios y Entradas', en: 'Forms & Inputs', ca: 'Formularis i Entrades' },
      items: [
        { id: 'c-buttons', label: 'Buttons', hash: 'buttons' },
        { id: 'c-inputs', label: 'Inputs', hash: 'inputs' },
        { id: 'c-selects', label: 'Selects', hash: 'selects' },
        { id: 'c-selects', label: 'TagPicker InputTags', hash: 'tagpicker' },
        { id: 'g-grid', label: 'FilterBar 3-group', hash: 'filterbar' },
        { id: 'fm-1', label: 'Form 1 · Storage', hash: 'fm-1' },
        { id: 'fm-2', label: 'Form 2 · Metadata', hash: 'fm-2' },
        { id: 'fm-3', label: 'Form 3 · Account', hash: 'fm-3' },
      ],
    },
    {
      label: { es: 'Feedback y Overlays', en: 'Feedback & Overlays', ca: 'Feedback i Overlays' },
      items: [
        { id: 'c-progress', label: 'Progress / Meter', hash: 'progress' },
        { id: 'c-feedback', label: 'Feedback', hash: 'feedback' },
        { id: 'g-overlays', label: 'Modals', hash: 'modals' },
        { id: 'g-overlays', label: 'TripleConfirm', hash: 'tripleconfirm' },
        { id: 'c-nav', label: 'Accordion', hash: 'accordion' },
      ],
    },
    {
      label: { es: 'Dominio MovieRecord', en: 'MovieRecord Domain', ca: 'Domini MovieRecord' },
      items: [{ id: 'c-feedback', label: 'Icons', hash: 'icons' }],
    },
    {
      label: {
        es: 'Optimus UI (propuestos)',
        en: 'Optimus UI (proposed)',
        ca: 'Optimus UI (proposats)',
      },
      items: [
        { id: 'c-optimus', label: 'Splitter', hash: 'opt-splitter' },
        { id: 'c-optimus', label: 'Timeline', hash: 'opt-timeline' },
        { id: 'c-optimus', label: 'PickList', hash: 'opt-picklist' },
        { id: 'c-optimus', label: 'Knob', hash: 'opt-knob' },
        { id: 'c-optimus', label: 'Rating', hash: 'opt-rating' },
        { id: 'c-optimus', label: 'Fieldset', hash: 'opt-fieldset' },
        { id: 'c-optimus', label: 'Toolbar', hash: 'opt-toolbar' },
      ],
    },
  ];

  var PROPS_TABLES = {
    'c-optimus': [
      {
        title: 'Optimus UI — Splitter / Timeline / PickList / Knob / Rating / Fieldset / Toolbar',
        rows: [
          [
            'Splitter',
            'layout',
            '50% / 50%',
            'Two-pane split preview for Explorer + Preview Drawer',
          ],
          [
            'Timeline',
            'event[]',
            'vertical',
            'Chronological steps for durable jobs & Library revisions',
          ],
          [
            'PickList',
            'source[] / target[]',
            'dual-list',
            'Transfer & reorder items for Access Groups or Playlists',
          ],
          [
            'Knob',
            'number (0..100)',
            '64',
            'Circular SVG gauge for Stack Health CPU / RAM / disk quota',
          ],
          [
            'Rating',
            'number (1..5)',
            '4',
            'Interactive star rating for Movies, Series, Anime, Games',
          ],
          ['Fieldset', 'toggleable', 'true', 'Collapsible grouped container for Advanced Filters'],
          [
            'Toolbar',
            'start / center / end',
            'flex',
            'Standardized action bar with consistent button height',
          ],
        ],
      },
    ],
    'c-nav': [
      {
        title: 'Tabs (rounded-top)',
        rows: [
          ['role', 'string', '"tablist" / "tab"', 'ARIA semantics for keyboard navigation'],
          ['aria-selected', 'boolean', 'false', 'Marks the active tab panel trigger'],
          ['data-doc-tab', 'string', '—', 'Format "<cardId>:<preview|code|usage>"'],
        ],
      },
      {
        title: 'Accordion',
        rows: [
          ['aria-expanded', 'boolean', 'false', 'Tracks open/closed state of the header trigger'],
          ['data-ds-acc', 'string', '—', 'Unique panel identifier toggled on click'],
          ['open', 'boolean', 'false', 'Only one panel expands in single-open mode'],
        ],
      },
    ],
    'c-selects': [
      {
        title: 'TagPicker (InputTags)',
        rows: [
          ['tags', 'string[]', '[]', 'Selected normalized tag values'],
          ['placeholder', 'string', '""', 'Hint shown when input is empty'],
          ['allowCustom', 'boolean', 'true', 'Allows creating tags with Enter'],
          ['onChange(tags)', 'function', '—', 'Callback fired on add/remove'],
        ],
      },
    ],
    'c-feedback': [
      {
        title: 'Icons',
        rows: [
          ['name', 'string', 'required', 'Key from window.MovieRecordIcons registry'],
          ['size', 'number', '16', 'Width/height in px (scales with density)'],
          ['aria-hidden', 'boolean', 'true', 'Decorative unless paired with aria-label'],
        ],
      },
    ],
    'g-grid': [
      {
        title: 'TreeTable (flat)',
        rows: [
          ['rows', 'Array<Row>', '[]', 'Flat list ordered with parentId / depth'],
          ['expandedKeys', 'Set<string>', 'new Set()', 'Controls visible child branches'],
          ['onToggle(id)', 'function', '—', 'Expands or collapses a node row'],
        ],
      },
      {
        title: 'Sorter (Windows)',
        rows: [
          ['sortKey', 'string', '"title"', 'Active column key for comparison'],
          ['sortDir', '"asc"|"desc"', '"asc"', 'Natural Windows-style alphanumeric order'],
          ['onSort(key,dir)', 'function', '—', 'Triggered on header click or Enter'],
        ],
      },
      {
        title: 'FilterBar (3-group Advanced)',
        rows: [
          ['query', 'string', '""', 'Free-text filter for title, path, or rule'],
          ['statusFilter', 'string', '"all"', 'Facet chip group (ready, review, done, blocked)'],
          ['originFilter', 'string', '"all"', 'Secondary facet group (rule, ai, blocked)'],
          ['onReset()', 'function', '—', 'Clears all 3 filter groups to defaults'],
        ],
      },
      {
        title: 'Pagination (0-based wire / 1-based UI)',
        rows: [
          ['page', 'number', '0', 'Zero-based wire index sent to backend API'],
          ['pageSize', 'number', '25', 'Allowed values: 10, 25, 50, 100'],
          ['total', 'number', '0', 'Total matching records from server'],
          ['uiPage', 'number', 'page + 1', 'One-based page number displayed in UI'],
        ],
      },
    ],
    'g-overlays': [
      {
        title: 'TripleConfirm',
        rows: [
          ['step', '1 | 2 | 3', '1', 'Progressive confirmation gate for destructive ops'],
          ['expectedText', 'string', '""', 'Exact identifier user must type on step 3'],
          ['onConfirm()', 'function', '—', 'Executed only after all 3 gates pass'],
        ],
      },
      {
        title: 'Tooltips (Sidebar Footer + Collapsed)',
        rows: [
          [
            'title / data-tooltip',
            'string',
            '""',
            'Accessible label displayed when sidebar is collapsed',
          ],
          [
            'placement',
            '"right"|"top"',
            '"right"',
            'Preferred anchor side relative to icon trigger',
          ],
          ['delayMs', 'number', '150', 'Hover/focus delay before showing tooltip'],
        ],
      },
    ],
  };

  function renderPropsTables(ctx, id) {
    var tables = PROPS_TABLES[id];
    if (!tables || !tables.length) return '';
    var s = S(ctx);
    return tables
      .map(function (tbl) {
        return (
          '<div class="mr-ds-props-wrap">' +
          '<h4 class="h6 mr-mono text-uppercase text-secondary mt-3 mb-1">' +
          esc(s.propsHeading + ' · ' + tbl.title) +
          '</h4>' +
          '<table class="mr-ds-props-table"><thead><tr>' +
          '<th>' +
          esc(s.propColName) +
          '</th><th>' +
          esc(s.propColType) +
          '</th><th>' +
          esc(s.propColDefault) +
          '</th><th>' +
          esc(s.propColDesc) +
          '</th></tr></thead><tbody>' +
          tbl.rows
            .map(function (r) {
              return (
                '<tr><td><code>' +
                esc(r[0]) +
                '</code></td><td><code>' +
                esc(r[1]) +
                '</code></td><td><code>' +
                esc(r[2]) +
                '</code></td><td>' +
                esc(r[3]) +
                '</td></tr>'
              );
            })
            .join('') +
          '</tbody></table></div>'
        );
      })
      .join('');
  }

  function renderUsage(ctx, id) {
    var s = S(ctx);
    var u = USAGE[id];
    if (!u) return renderPropsTables(ctx, id);
    var t = u[langOf(ctx)] || u.es;
    var composeTitle = u.compose ? s[TITLE_KEYS[u.compose]] || u.compose : '';
    return (
      '<div class="doc-usage" style="max-width:68ch;">' +
      usageSection(s.uWhen, t.when) +
      usageSection(s.uWhenNot, t.whenNot) +
      usageSection(s.uVariants, t.variants) +
      usageSection(s.uTokens, [codeList(u.tokens)]) +
      usageSection(s.uDensity, t.density) +
      usageSection(s.uKeys, t.keys) +
      usageSection(s.uMistakes, t.mistakes) +
      (u.compose
        ? usageSection(s.uCompose, [
            t.compose +
              ' → <a href="#" data-ds-goto="' +
              esc(u.compose) +
              '">' +
              esc(composeTitle) +
              '</a>',
          ])
        : '') +
      renderPropsTables(ctx, id) +
      '</div>'
    );
  }

  function codeBlockHtml(ctx, id, kind, label) {
    var s = S(ctx);
    return (
      '<div class="doc-block__code-wrap mb-3">' +
      '<div class="d-flex align-items-center justify-content-between gap-2 mb-1">' +
      '<span class="mr-mono small text-secondary">' +
      esc(label) +
      '</span>' +
      '<button type="button" class="btn btn-sm btn-outline-primary doc-block__copy" data-ds-copy-code="' +
      esc(id + ':' + kind) +
      '">' +
      esc(s.copy) +
      '</button></div>' +
      '<pre class="doc-block__code mr-mono"><code data-ds-code="' +
      esc(id + ':' + kind) +
      '"></code></pre></div>'
    );
  }

  function renderDocBlock(ctx, opts) {
    var s = S(ctx);
    var active = localState.docTabs[opts.id] || 'preview';
    var escFn = (ctx && ctx.escapeHtml) || esc;
    var bodyHtml = '';

    // Single source of truth: opts.html feeds both the preview and the code tab.
    var code = markupToCode(opts.html);
    var extraCss = CARD_CSS[opts.id] || '';
    var extraJs = CARD_JS[opts.id];
    var jsText = typeof extraJs === 'function' ? extraJs() : extraJs || '';
    cardRegistry[opts.id] = { html: opts.html, code: code };
    codeStore[opts.id + ':html'] = code;
    if (extraCss) codeStore[opts.id + ':css'] = extraCss;
    if (jsText) codeStore[opts.id + ':js'] = jsText;
    if (!codeMatchesMarkup(opts.html, code)) {
      console.warn('[ds-showroom] code/preview mismatch in card: ' + opts.id);
    }

    if (active === 'preview') {
      bodyHtml = '<div class="doc-block__preview">' + opts.html + '</div>';
    } else if (active === 'code') {
      bodyHtml =
        codeBlockHtml(ctx, opts.id, 'html', s.codeHtml) +
        (extraCss ? codeBlockHtml(ctx, opts.id, 'css', s.codeCss) : '') +
        (jsText ? codeBlockHtml(ctx, opts.id, 'js', s.codeJs) : '');
    } else {
      bodyHtml = renderUsage(ctx, opts.id);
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

  var TITLE_KEYS = {
    'f-glitch': 'glitchTitle',
    'f-palette': 'paletteTitle',
    'f-surfaces': 'surfaceTitle',
    'f-charts': 'chartTitle',
    'f-type': 'typeTitle',
    'f-tokens': 'tokensTitle',
    'c-buttons': 'btnTitle',
    'c-inputs': 'inputTitle',
    'c-selects': 'selectTitle',
    'c-nav': 'navTitle',
    'c-progress': 'progressTitle',
    'c-feedback': 'feedbackTitle',
    'fm-1': 'form1Title',
    'fm-2': 'form2Title',
    'fm-3': 'form3Title',
    'g-grid': 'gridTitle',
    'c-datagrid': 'datagridTitle',
    'c-optimus': 'optimusTitle',
    'g-overlays': 'overlaysTitle',
  };

  function tabOfCard(id) {
    if (id === 'c-datagrid' || id === 'c-optimus') return 'grids';
    if (id.indexOf('c-') === 0) return 'controls';
    if (id.indexOf('fm-') === 0) return 'forms';
    if (id.indexOf('g-') === 0) return 'grids';
    return 'foundations';
  }

  /* Secondary code blocks. The HTML block is NEVER stored here: it is derived from the
   * same markup string that feeds the preview (see renderDocBlock). */
  var CARD_CSS = {
    'f-glitch':
      '/* Per-theme calibration of the glitch effects (tokens.css, dark values) */\n' +
      ':root {\n' +
      '  --mr-glitch-cyan: #00f3ff;\n' +
      '  --mr-glitch-magenta: #ff0055;\n' +
      '  --mr-glitch-green: #00ff88;\n' +
      '  --mr-glitch-blend: screen;\n' +
      '  --mr-glitch-scanline: rgb(0 0 0 / 58%);\n' +
      '}',
    'f-palette':
      '/* Example consumer: semantic tokens only, no raw hex */\n' +
      '.my-accent {\n' +
      '  color: var(--mr-accent);\n' +
      '  background-color: var(--mr-accent-soft);\n' +
      '  border: 1px solid var(--mr-accent-border);\n' +
      '}\n' +
      '.my-error {\n' +
      '  color: var(--mr-error);\n' +
      '  background-color: var(--mr-error-soft);\n' +
      '}\n' +
      '/* Solid fill + matching ink */\n' +
      '.my-solid {\n' +
      '  background-color: var(--mr-accent);\n' +
      '  color: var(--mr-on-accent);\n' +
      '}',
    'f-surfaces':
      '/* Real rules from bootstrap-starfield.css */\n' +
      '.surface-ladder {\n' +
      '  display: grid;\n' +
      '  grid-template-columns: repeat(auto-fit, minmax(calc(140px * var(--density-scale)), 1fr));\n' +
      '  gap: var(--mr-space-2);\n' +
      '}\n' +
      '.surface-step {\n' +
      '  padding: var(--mr-space-3);\n' +
      '  border: 1px solid var(--mr-border);\n' +
      '  border-radius: var(--mr-radius-sm);\n' +
      '}\n' +
      '/* Example consumer: state layers sit on top of any surface */\n' +
      '.row:hover {\n' +
      '  background-color: var(--mr-state-hover);\n' +
      '}\n' +
      '.row:active {\n' +
      '  background-color: var(--mr-state-pressed);\n' +
      '}\n' +
      '.row.is-selected {\n' +
      '  background-color: var(--mr-state-selected);\n' +
      '}\n' +
      '.row:disabled {\n' +
      '  opacity: var(--mr-state-disabled-opacity);\n' +
      '}',
    'f-charts':
      '/* Example consumer */\n' +
      '.series-1 { color: var(--mr-chart-1); }\n' +
      '.series-2 { color: var(--mr-chart-2); }\n' +
      '.series-3 { color: var(--mr-chart-3); }\n' +
      '.series-4 { color: var(--mr-chart-4); }\n' +
      '.series-5 { color: var(--mr-chart-5); }\n' +
      '.series-6 { color: var(--mr-chart-6); }\n' +
      '/* Bars: use background-color so striped/animated variants keep working */\n' +
      '.progress-bar.series-1 { background-color: var(--mr-chart-1); }',
    'f-type':
      '/* tokens.css / bootstrap-starfield.css */\n' +
      '.mr-display {\n' +
      '  font-family: var(--mr-font-display);\n' +
      '  font-weight: 400;\n' +
      '  letter-spacing: 0.04em;\n' +
      '}\n' +
      '.mr-mono,\n' +
      'code,\n' +
      'pre {\n' +
      '  font-family: var(--mr-font-mono);\n' +
      '  font-variant-ligatures: none;\n' +
      "  font-feature-settings: 'liga' 0, 'calt' 0;\n" +
      '}\n' +
      '.mr-tabular {\n' +
      '  font-variant-numeric: tabular-nums;\n' +
      '}\n' +
      '.mr-prose {\n' +
      '  max-width: 68ch;\n' +
      '}',
    'f-tokens':
      '/* tokens.css: every size multiplies --density-scale (never transform: scale()) */\n' +
      ':root {\n' +
      '  --density-scale: 1; /* compact 0.75 · standard 1.0 · spacious 1.15 */\n' +
      '  --mr-minimum-target: 24px;\n' +
      '  --mr-space-1: calc(4px * var(--density-scale));\n' +
      '  --mr-space-2: calc(8px * var(--density-scale));\n' +
      '  --mr-space-4: calc(16px * var(--density-scale));\n' +
      '  --mr-space-12: calc(48px * var(--density-scale));\n' +
      '  --mr-radius-xs: calc(3px * var(--density-scale));\n' +
      '  --mr-radius-sm: calc(5px * var(--density-scale));\n' +
      '  --mr-radius: calc(8px * var(--density-scale));\n' +
      '  --mr-radius-lg: calc(10px * var(--density-scale));\n' +
      '  --mr-radius-xl: calc(14px * var(--density-scale));\n' +
      '  --mr-z-header: 20;\n' +
      '  --mr-z-dropdown: 40;\n' +
      '  --mr-z-drawer: 60;\n' +
      '  --mr-z-modal: 100;\n' +
      '  --mr-z-toast: 200;\n' +
      '  --mr-z-tooltip: 1200;\n' +
      '}',
    'c-buttons':
      '/* Real rules from bootstrap-starfield.css */\n' +
      '.btn-ghost {\n' +
      '  --bs-btn-color: var(--mr-text-muted);\n' +
      '  --bs-btn-bg: transparent;\n' +
      '  --bs-btn-border-color: transparent;\n' +
      '  --bs-btn-hover-color: var(--mr-text);\n' +
      '  --bs-btn-hover-bg: var(--mr-state-hover);\n' +
      '  --bs-btn-hover-border-color: var(--mr-border);\n' +
      '}\n' +
      '.btn-icon {\n' +
      '  display: inline-flex;\n' +
      '  align-items: center;\n' +
      '  justify-content: center;\n' +
      '  width: var(--mr-control-height-sm);\n' +
      '  height: var(--mr-control-height-sm);\n' +
      '  padding: 0;\n' +
      '}\n' +
      '.btn:focus-visible {\n' +
      '  outline: 2px solid var(--mr-focus);\n' +
      '  outline-offset: 2px;\n' +
      '}',
    'c-inputs':
      '/* Real rules from bootstrap-starfield.css */\n' +
      '.form-control,\n' +
      '.form-select {\n' +
      '  min-height: var(--mr-control-height);\n' +
      '  padding: var(--mr-space-1-5) var(--mr-space-3);\n' +
      '  font-size: var(--mr-font-base);\n' +
      '  color: var(--mr-text);\n' +
      '  background-color: var(--mr-surface-sunken);\n' +
      '  border-color: var(--mr-border-strong);\n' +
      '  border-radius: var(--mr-radius-sm);\n' +
      '}\n' +
      '.form-control:focus,\n' +
      '.form-select:focus {\n' +
      '  border-color: var(--mr-accent);\n' +
      '  box-shadow: 0 0 0 2px var(--mr-accent-soft);\n' +
      '}\n' +
      '.form-control.is-invalid {\n' +
      '  border-color: var(--mr-error);\n' +
      '}\n' +
      '/* Technical values (paths, UNC shares, IDs): ligatures off (tokens.css) */\n' +
      '.mr-mono {\n' +
      '  font-family: var(--mr-font-mono);\n' +
      '  font-variant-ligatures: none;\n' +
      '}',
    'c-selects':
      '/* Chip (bootstrap-starfield.css) */\n' +
      '.mr-chip {\n' +
      '  display: inline-flex;\n' +
      '  align-items: center;\n' +
      '  gap: var(--mr-space-1-5);\n' +
      '  min-height: max(var(--mr-minimum-target), calc(28px * var(--density-scale)));\n' +
      '  padding: 0 var(--mr-space-2-5);\n' +
      '  border: 1px solid var(--mr-border-strong);\n' +
      '  border-radius: var(--mr-radius-pill);\n' +
      '  background: var(--mr-surface-sunken);\n' +
      '  color: var(--mr-text-muted);\n' +
      '}\n' +
      ".mr-chip[aria-pressed='true'],\n" +
      '.mr-chip.is-active {\n' +
      '  background: var(--mr-state-selected);\n' +
      '  border-color: var(--mr-accent);\n' +
      '  color: var(--mr-accent);\n' +
      '  font-weight: 600;\n' +
      '}',
    'c-nav':
      '/* Metric card accent strip uses inline tokens; no extra class needed */\n' +
      '.nav-link {\n' +
      '  color: var(--mr-text-muted);\n' +
      '  min-height: var(--mr-control-height-sm);\n' +
      '  display: inline-flex;\n' +
      '  align-items: center;\n' +
      '  gap: var(--mr-space-1-5);\n' +
      '}\n' +
      '.nav-link:hover {\n' +
      '  color: var(--mr-text);\n' +
      '}',
    'c-progress':
      '/* bootstrap-starfield.css */\n' +
      '.progress {\n' +
      '  --bs-progress-height: max(8px, calc(10px * var(--density-scale)));\n' +
      '  --bs-progress-bg: var(--mr-surface-sunken);\n' +
      '  --bs-progress-bar-bg: var(--mr-accent);\n' +
      '  --bs-progress-bar-color: var(--mr-on-accent);\n' +
      '  display: flex;\n' +
      '  width: 100%;\n' +
      '  overflow: hidden;\n' +
      '}\n' +
      '.progress-bar {\n' +
      '  background-color: var(--bs-progress-bar-bg); /* never the background shorthand */\n' +
      '  transition: width var(--mr-dur-normal) var(--mr-ease-standard);\n' +
      '}\n' +
      '.progress-bar-striped {\n' +
      '  background-image: linear-gradient(45deg, rgb(255 255 255 / 22%) 25%, transparent 25%, transparent 50%, rgb(255 255 255 / 22%) 50%, rgb(255 255 255 / 22%) 75%, transparent 75%, transparent);\n' +
      '  background-size: var(--bs-progress-height) var(--bs-progress-height);\n' +
      '}\n' +
      '.progress-bar-animated {\n' +
      '  animation: mr-progress-stripes 1s linear infinite;\n' +
      '}\n' +
      '.progress-bar-indeterminate {\n' +
      '  width: 40% !important;\n' +
      '  animation: mr-progress-indeterminate 1.4s ease-in-out infinite;\n' +
      '}\n' +
      '@media (prefers-reduced-motion: reduce) {\n' +
      '  .progress-bar-animated { animation: mr-progress-stripes 4s linear infinite; }\n' +
      '  .progress-bar-indeterminate { animation: mr-progress-indeterminate 4s ease-in-out infinite; }\n' +
      '}\n' +
      '/* Compact table meter (panel.css) */\n' +
      '.mr-meter { display: inline-flex; align-items: center; gap: var(--mr-space-2); }\n' +
      '.mr-meter__track { width: calc(96px * var(--density-scale)); height: max(4px, calc(6px * var(--density-scale))); border-radius: 999px; background: var(--mr-border); overflow: hidden; }\n' +
      '.mr-meter__fill { height: 100%; background: var(--bar-color, var(--mr-accent)); }',
    'c-feedback':
      '/* Pills and badges (panel.css / bootstrap-starfield.css) */\n' +
      '.status-pill {\n' +
      '  display: inline-flex;\n' +
      '  align-items: center;\n' +
      '  gap: var(--mr-space-1);\n' +
      '  padding: var(--mr-space-1) var(--mr-space-2);\n' +
      '  border-radius: 999px;\n' +
      '  border: 1px solid var(--mr-border-strong);\n' +
      '  font-family: var(--mr-font-mono);\n' +
      '  font-size: var(--mr-font-xs);\n' +
      '}\n' +
      '.status--info {\n' +
      '  border-color: var(--mr-info);\n' +
      '  background: var(--mr-info-soft);\n' +
      '  color: var(--mr-info);\n' +
      '}\n' +
      '.origin-badge--ai {\n' +
      '  color: var(--mr-warn);\n' +
      '  background: var(--mr-warn-soft);\n' +
      '  border-color: var(--mr-warn);\n' +
      '}\n' +
      '.origin-badge--blocked {\n' +
      '  color: var(--mr-error);\n' +
      '  background: var(--mr-error-soft);\n' +
      '  border-color: var(--mr-error);\n' +
      '}',
    'fm-1':
      '/* Real rules from panel.css: columns reflow with --mr-field-min-width */\n' +
      '.form-grid {\n' +
      '  display: grid;\n' +
      '  grid-template-columns: repeat(auto-fit, minmax(min(100%, var(--mr-field-min-width)), 1fr));\n' +
      '  gap: var(--mr-space-3);\n' +
      '  align-items: start;\n' +
      '}\n' +
      '.field {\n' +
      '  display: grid;\n' +
      '  gap: var(--mr-space-1);\n' +
      '  min-width: 0;\n' +
      '}',
    'fm-2':
      '.lib-revision-box {\n' +
      '  display: flex;\n' +
      '  flex-wrap: wrap;\n' +
      '  align-items: center;\n' +
      '  justify-content: space-between;\n' +
      '  gap: var(--mr-space-3);\n' +
      '  padding: var(--mr-space-3);\n' +
      '  background: var(--mr-surface-raised);\n' +
      '  border: 1px solid var(--mr-border-strong);\n' +
      '  border-radius: var(--mr-radius-sm);\n' +
      '}',
    'c-datagrid':
      '/* Reusable DataGrid classes from prototypes/components/data-grid.js */\n' +
      '.mr-dg__table tbody tr.mr-dg__row--clickable { cursor: pointer; }\n' +
      '.mr-dg__table tbody tr.mr-dg__row--selected { background: var(--mr-state-selected); }\n' +
      '.mr-dg__footer { display: flex; flex-wrap: wrap; justify-content: space-between; gap: var(--mr-space-2); }',
    'g-overlays':
      '/* Stacking order tokens (tokens.css). Example consumer: */\n' +
      ':root {\n' +
      '  --mr-z-dropdown: 40;\n' +
      '  --mr-z-drawer: 60;\n' +
      '  --mr-z-modal: 100;\n' +
      '  --mr-z-toast: 200;\n' +
      '  --mr-z-tooltip: 1200;\n' +
      '}\n' +
      '.my-popover {\n' +
      '  z-index: var(--mr-z-dropdown);\n' +
      '}',
  };

  var CARD_JS = {
    'f-glitch': function () {
      return (
        '// Mount once per hero element; hydrates brand/movierecord.svg (no hard-coded paths)\n' +
        "const hero = window.MovieRecordLogoGlitch.mount(document.querySelector('.mr-brand-logo--hero'));\n" +
        "hero.trigger('rgb-split'); // any of the 20 effect ids"
      );
    },
    'f-palette': function () {
      return (
        fnSource(readToken) + "\n\nreadToken('--mr-accent'); // computed value for the active theme"
      );
    },
    'c-selects': function () {
      return (
        '// Indeterminate is a property, not an attribute\n' +
        "document.querySelector('#ctrl-chk-ind').indeterminate = true;\n\n" +
        '// Range with live readout\n' +
        "range.addEventListener('input', () => {\n" +
        "  readout.textContent = range.value + ' GiB';\n" +
        '});\n\n' +
        '// Toggle chip\n' +
        "chip.addEventListener('click', () => {\n" +
        "  const on = chip.getAttribute('aria-pressed') !== 'true';\n" +
        "  chip.setAttribute('aria-pressed', String(on));\n" +
        '});'
      );
    },
    'c-nav': function () {
      return (
        '// Tabs: one active at a time\n' +
        "tabs.forEach((tab) => tab.addEventListener('click', () => {\n" +
        "  tabs.forEach((t) => t.classList.toggle('active', t === tab));\n" +
        '}));\n\n' +
        '// Accordion: toggle collapsed state and aria-expanded\n' +
        "button.addEventListener('click', () => {\n" +
        "  const open = button.classList.toggle('collapsed') === false;\n" +
        "  button.setAttribute('aria-expanded', String(open));\n" +
        "  panel.classList.toggle('show', open);\n" +
        '});'
      );
    },
    'c-progress': function () {
      return (
        fnSource(simulateProgress) +
        '\n\n' +
        "const cancel = simulateProgress(\n  document.querySelector('#scan-bar'),\n  document.querySelector('#scan-pct'),\n  document.querySelector('#scan-sim'),\n  6000,\n);\n" +
        '// Call cancel() when the view is destroyed'
      );
    },
    'fm-1':
      "// Mirror of the server rule: never trust it, the backend revalidates\nconst invalid = value.includes('..') || /(^|[\\\\/])(CON|PRN|AUX|NUL|COM[1-9]|LPT[1-9])([\\\\/]|$)/i.test(value);\ninput.classList.toggle('is-invalid', invalid);\ninput.classList.toggle('is-valid', !invalid);",
    'fm-3':
      '// Preferences are plain data-attributes on <html>; CSS tokens do the rest\n' +
      'const root = document.documentElement;\n' +
      'root.dataset.theme = prefs.theme; // dark | light | system\n' +
      'root.dataset.density = prefs.density; // sets --density-scale\n' +
      'root.dataset.headerSize = prefs.headerSize; // tall | short\n' +
      'root.lang = prefs.language; // es | en | ca',
    'g-grid':
      '// Wire contract is 0-based; the UI shows 1-based page numbers\n' +
      'const query = `?page=${state.page}&size=${state.pageSize}`;\n' +
      'const uiLabel = `${state.page + 1} / ${totalPages}`;\n\n' +
      '// Every async grid renders one of: data | loading | empty | error | offline\n' +
      "const viewState = 'data';",
    'c-datagrid':
      '// Reusable DataGrid API (prototypes/components/data-grid.js)\n' +
      'const grid = window.MovieRecordDataGrid.create(container, {\n' +
      '  columns: [{ key: "name", label: "Name" }, { key: "role", label: "Role" }],\n' +
      '  rows: items,\n' +
      '  pageSize: 25, // PAGE_SIZES: [10, 25, 50, 100]\n' +
      '  onRowClick: (row) => {\n' +
      '    window.MovieRecordDataGrid.openDetailDrawer(row.name, [\n' +
      '      { label: "ID", value: row.id, mono: true },\n' +
      '      { label: "Role", value: row.role },\n' +
      '    ]);\n' +
      '  },\n' +
      '});',
    'g-overlays': function () {
      return (
        fnSource(toggleDropdown) +
        '\n\n' +
        "toggle.addEventListener('click', (e) => {\n  e.stopPropagation();\n  toggleDropdown(toggle, menu);\n});\n\n" +
        '// Panel helpers used by the buttons above\n' +
        "ctx.openModal({ title: 'Confirm batch', body: '4 diffs staged' });\n" +
        "ctx.openOffcanvas({ title: 'Inspector', body: 'SHA-256 & sidecars' });\n" +
        "ctx.showToast({ tone: 'success', title: 'Saved', message: 'Rev #15 live' });"
      );
    },
  };

  /* Usage guidance per card (es / en / ca). `tokens` and class names are language-neutral. */
  var USAGE = {
    'f-glitch': {
      tokens: [
        '.mr-brand-logo',
        '.mr-brand-logo--hero',
        '--mr-glitch-cyan',
        '--mr-glitch-magenta',
        '--mr-glitch-green',
        '--mr-glitch-blend',
        '--mr-glitch-scanline',
      ],
      compose: 'c-buttons',
      es: {
        when: [
          'Logo de marca en cabecera (<code>header</code>) y portadas (<code>hero</code>).',
          'Como ambiente puntual: un solo efecto al cargar o al pulsar, nunca en bucle sobre contenido.',
        ],
        whenNot: [
          'No lo uses como icono repetido en listas o tablas: usa el <code>&lt;img&gt;</code> estático.',
          'No pegues el SVG a mano: se hidrata desde <code>brand/movierecord.svg</code>.',
        ],
        variants: [
          'Dos tamaños: <code>header</code> y <code>hero</code>. 20 efectos en 4 familias (Glyph, Text-Swap, Signal, CRT).',
          'Estados: reposo (imagen de respaldo), animando, y pausado por pestaña oculta o <code>prefers-reduced-motion</code>.',
        ],
        density: [
          'compact 0.75 / standard 1.0 / spacious 1.15: el logo escala con la altura de cabecera (tall ~88px, short ~54px), no con transform global.',
        ],
        keys: [
          'El logo es decorativo con <code>alt="MovieRecord"</code>; no recibe foco. Los chips del playground son botones normales (Tab / Enter / Espacio).',
        ],
        mistakes: [
          'Montar <code>mount()</code> varias veces sobre el mismo nodo: hazlo una vez por render.',
          'Quitar el <code>&lt;img&gt;</code> de respaldo: sin él no hay logo si falla el JS.',
        ],
        compose: 'Combina el hero con un botón de acción',
      },
      en: {
        when: [
          'Brand logo in the header (<code>header</code>) and landing areas (<code>hero</code>).',
          'As an occasional accent: one effect on load or on click, never looping over content.',
        ],
        whenNot: [
          'Do not use it as a repeated icon in lists or tables: use the static <code>&lt;img&gt;</code>.',
          'Do not paste the SVG by hand: it is hydrated from <code>brand/movierecord.svg</code>.',
        ],
        variants: [
          'Two sizes: <code>header</code> and <code>hero</code>. 20 effects in 4 families (Glyph, Text-Swap, Signal, CRT).',
          'States: idle (fallback image), animating, and paused on hidden tab or <code>prefers-reduced-motion</code>.',
        ],
        density: [
          'compact 0.75 / standard 1.0 / spacious 1.15: the logo follows the header height (tall ~88px, short ~54px), never a global transform.',
        ],
        keys: [
          'The logo is decorative with <code>alt="MovieRecord"</code> and takes no focus. Playground chips are plain buttons (Tab / Enter / Space).',
        ],
        mistakes: [
          'Calling <code>mount()</code> several times on the same node: do it once per render.',
          'Removing the fallback <code>&lt;img&gt;</code>: without it there is no logo if JS fails.',
        ],
        compose: 'Pair the hero with an action button',
      },
      ca: {
        when: [
          'Logo de marca a la capçalera (<code>header</code>) i portades (<code>hero</code>).',
          'Com a accent puntual: un sol efecte en carregar o en prémer, mai en bucle sobre contingut.',
        ],
        whenNot: [
          'No l’usis com a icona repetida en llistes o taules: fes servir l’<code>&lt;img&gt;</code> estàtic.',
          'No enganxis l’SVG a mà: s’hidrata des de <code>brand/movierecord.svg</code>.',
        ],
        variants: [
          'Dues mides: <code>header</code> i <code>hero</code>. 20 efectes en 4 famílies (Glyph, Text-Swap, Signal, CRT).',
          'Estats: repòs (imatge de reserva), animant, i pausat per pestanya oculta o <code>prefers-reduced-motion</code>.',
        ],
        density: [
          'compact 0.75 / standard 1.0 / spacious 1.15: el logo segueix l’alçada de la capçalera (tall ~88px, short ~54px), mai un transform global.',
        ],
        keys: [
          'El logo és decoratiu amb <code>alt="MovieRecord"</code> i no rep focus. Els xips del playground són botons normals (Tab / Enter / Espai).',
        ],
        mistakes: [
          'Cridar <code>mount()</code> diverses vegades sobre el mateix node: fes-ho un cop per render.',
          'Treure l’<code>&lt;img&gt;</code> de reserva: sense ell no hi ha logo si falla el JS.',
        ],
        compose: 'Combina el hero amb un botó d’acció',
      },
    },
    'f-palette': {
      tokens: [
        '--mr-accent',
        '--mr-accent-soft',
        '--mr-accent-border',
        '--mr-success',
        '--mr-warn',
        '--mr-error',
        '--mr-focus',
        '--mr-on-accent',
        '.swatch-grid',
        '.swatch-btn',
      ],
      compose: 'f-surfaces',
      es: {
        when: [
          'Siempre que necesites color: elige un token semántico, nunca un hex.',
          'Relleno sólido + tinta <code>--mr-on-*</code>; o tinte <code>-soft</code> + borde para avisos.',
        ],
        whenNot: [
          'No uses color como único indicador de estado: añade icono y texto.',
          'No copies el hex resuelto a una hoja de estilos: cambia con el tema.',
        ],
        variants: [
          'Acento, secundario, éxito, info, aviso, precaución, error, foco, texto y bordes.',
          'Cada token tiene valor oscuro y claro; <code>system</code> sigue al SO.',
        ],
        density: [
          'Los colores no cambian con la densidad (compact 0.75 / standard 1.0 / spacious 1.15); solo cambian tamaños de las muestras.',
        ],
        keys: [
          'Cada muestra es un <code>&lt;button&gt;</code>: Tab para llegar, Enter/Espacio para copiar el valor.',
        ],
        mistakes: [
          'Escribir <code>#00ff88</code> en una hoja de feature: rompe el tema claro.',
          'Usar <code>--mr-accent</code> como fondo con texto blanco: usa <code>--mr-on-accent</code>.',
        ],
        compose: 'Aplica la paleta sobre la escalera de superficies',
      },
      en: {
        when: [
          'Whenever you need color: pick a semantic token, never a hex.',
          'Solid fill + <code>--mr-on-*</code> ink; or <code>-soft</code> tint + border for notices.',
        ],
        whenNot: [
          'Never use color as the only status signal: add an icon and text.',
          'Do not copy the resolved hex into a stylesheet: it changes with the theme.',
        ],
        variants: [
          'Accent, secondary, success, info, warning, caution, error, focus, text and borders.',
          'Every token has a dark and a light value; <code>system</code> follows the OS.',
        ],
        density: [
          'Colors do not change with density (compact 0.75 / standard 1.0 / spacious 1.15); only the swatch sizes do.',
        ],
        keys: [
          'Each swatch is a <code>&lt;button&gt;</code>: Tab to reach it, Enter/Space to copy the value.',
        ],
        mistakes: [
          'Writing <code>#00ff88</code> in a feature stylesheet: it breaks the light theme.',
          'Using <code>--mr-accent</code> as a background with white text: use <code>--mr-on-accent</code>.',
        ],
        compose: 'Apply the palette on top of the surface ladder',
      },
      ca: {
        when: [
          'Sempre que necessitis color: tria un token semàntic, mai un hex.',
          'Farciment sòlid + tinta <code>--mr-on-*</code>; o tint <code>-soft</code> + vora per a avisos.',
        ],
        whenNot: [
          'No usis el color com a únic indicador d’estat: afegeix icona i text.',
          'No copiïs l’hex resolt a un full d’estils: canvia amb el tema.',
        ],
        variants: [
          'Accent, secundari, èxit, info, avís, precaució, error, focus, text i vores.',
          'Cada token té valor fosc i clar; <code>system</code> segueix el SO.',
        ],
        density: [
          'Els colors no canvien amb la densitat (compact 0.75 / standard 1.0 / spacious 1.15); només canvien les mides de les mostres.',
        ],
        keys: [
          'Cada mostra és un <code>&lt;button&gt;</code>: Tab per arribar-hi, Enter/Espai per copiar el valor.',
        ],
        mistakes: [
          'Escriure <code>#00ff88</code> en un full de feature: trenca el tema clar.',
          'Usar <code>--mr-accent</code> com a fons amb text blanc: usa <code>--mr-on-accent</code>.',
        ],
        compose: 'Aplica la paleta sobre l’escala de superfícies',
      },
    },
    'f-surfaces': {
      tokens: [
        '--mr-surface-sunken',
        '--mr-bg',
        '--mr-surface',
        '--mr-surface-raised',
        '--mr-surface-overlay',
        '--mr-state-hover',
        '--mr-state-pressed',
        '--mr-state-selected',
        '--mr-state-disabled-opacity',
        '.surface-ladder',
      ],
      compose: 'c-nav',
      es: {
        when: [
          'Para dar profundidad: hundido (inputs, código) → lienzo → superficie (cards) → elevado (cabeceras) → overlay (menús).',
          'Las capas de estado (<code>hover</code>, <code>pressed</code>, <code>selected</code>) van encima de cualquier superficie.',
        ],
        whenNot: [
          'No apiles sombras fuertes en oscuro: sube un peldaño de la escalera.',
          'No uses <code>opacity</code> para atenuar filas: usa <code>--mr-state-disabled-opacity</code> solo en deshabilitado.',
        ],
        variants: ['5 peldaños (0 sunken … 4 overlay) y 4 capas de estado.'],
        density: [
          'compact 0.75 / standard 1.0 / spacious 1.15: cambian paddings y radios de los peldaños; los colores no.',
        ],
        keys: [
          'Las capas de estado no sustituyen al anillo de foco (<code>--mr-focus</code>); ambos deben verse.',
        ],
        mistakes: [
          'Usar el mismo peldaño para card y página: se pierde la jerarquía.',
          'Pintar “seleccionado” con el color de acento sólido en filas largas: usa <code>--mr-state-selected</code>.',
        ],
        compose: 'Las tarjetas y pestañas usan estos peldaños',
      },
      en: {
        when: [
          'To add depth: sunken (inputs, code) → canvas → surface (cards) → raised (headers) → overlay (menus).',
          'State layers (<code>hover</code>, <code>pressed</code>, <code>selected</code>) sit on top of any surface.',
        ],
        whenNot: [
          'Do not stack heavy shadows in dark mode: move up one step of the ladder.',
          'Do not use raw <code>opacity</code> to dim rows: use <code>--mr-state-disabled-opacity</code> only for disabled.',
        ],
        variants: ['5 steps (0 sunken … 4 overlay) and 4 state layers.'],
        density: [
          'compact 0.75 / standard 1.0 / spacious 1.15: paddings and radii of the steps change; colors do not.',
        ],
        keys: [
          'State layers never replace the focus ring (<code>--mr-focus</code>); both must be visible.',
        ],
        mistakes: [
          'Using the same step for card and page: hierarchy is lost.',
          'Painting “selected” with solid accent on long rows: use <code>--mr-state-selected</code>.',
        ],
        compose: 'Cards and tabs use these steps',
      },
      ca: {
        when: [
          'Per donar profunditat: enfonsat (inputs, codi) → llenç → superfície (cards) → elevat (capçaleres) → overlay (menús).',
          'Les capes d’estat (<code>hover</code>, <code>pressed</code>, <code>selected</code>) van a sobre de qualsevol superfície.',
        ],
        whenNot: [
          'No apilis ombres fortes en fosc: puja un graó de l’escala.',
          'No usis <code>opacity</code> per atenuar files: fes servir <code>--mr-state-disabled-opacity</code> només en deshabilitat.',
        ],
        variants: ['5 graons (0 sunken … 4 overlay) i 4 capes d’estat.'],
        density: [
          'compact 0.75 / standard 1.0 / spacious 1.15: canvien paddings i radis dels graons; els colors no.',
        ],
        keys: [
          'Les capes d’estat no substitueixen l’anell de focus (<code>--mr-focus</code>); tots dos s’han de veure.',
        ],
        mistakes: [
          'Usar el mateix graó per a card i pàgina: es perd la jerarquia.',
          'Pintar “seleccionat” amb accent sòlid en files llargues: usa <code>--mr-state-selected</code>.',
        ],
        compose: 'Les cards i pestanyes usen aquests graons',
      },
    },
    'f-charts': {
      tokens: ['--mr-chart-1 … --mr-chart-6', '.progress', '.progress-bar', '.mr-tabular'],
      compose: 'c-progress',
      es: {
        when: ['Series de telemetría, treemaps y barras de salud con hasta 6 series.'],
        whenNot: [
          'No inventes colores de serie: si necesitas más de 6, agrupa en “Otros”.',
          'No uses el orden de series para significar gravedad: para eso están éxito/aviso/error.',
        ],
        variants: [
          'Serie 1 actividad, 2 lectura, 3 cola/metadatos, 4 revisión, 5 reintento, 6 bloqueado/error.',
        ],
        density: [
          'compact 0.75 / standard 1.0 / spacious 1.15: cambia el alto de la barra (<code>--bs-progress-height</code>), no los colores.',
        ],
        keys: [
          'Acompaña cada barra con etiqueta y porcentaje en texto (<code>.mr-tabular</code>).',
        ],
        mistakes: [
          'Usar <code>background:</code> abreviado en la barra: borra las rayas; usa <code>background-color</code>.',
          'Cambiar el orden de series entre pantallas.',
        ],
        compose: 'Para barras de progreso reales mira Progreso',
      },
      en: {
        when: ['Telemetry series, treemaps and health bars with up to 6 series.'],
        whenNot: [
          'Do not invent series colors: if you need more than 6, group into “Other”.',
          'Do not use series order to imply severity: that is what success/warn/error are for.',
        ],
        variants: [
          'Series 1 active, 2 read, 3 queued/metadata, 4 review, 5 retry, 6 blocked/error.',
        ],
        density: [
          'compact 0.75 / standard 1.0 / spacious 1.15: the bar height changes (<code>--bs-progress-height</code>), not the colors.',
        ],
        keys: ['Pair every bar with a text label and percentage (<code>.mr-tabular</code>).'],
        mistakes: [
          'Using the <code>background:</code> shorthand on the bar: it wipes stripes; use <code>background-color</code>.',
          'Changing series order between screens.',
        ],
        compose: 'For real progress bars see Progress',
      },
      ca: {
        when: ['Sèries de telemetria, treemaps i barres de salut amb fins a 6 sèries.'],
        whenNot: [
          'No inventis colors de sèrie: si en necessites més de 6, agrupa en “Altres”.',
          'No usis l’ordre de sèries per indicar gravetat: per això hi ha èxit/avís/error.',
        ],
        variants: [
          'Sèrie 1 activitat, 2 lectura, 3 cua/metadades, 4 revisió, 5 reintent, 6 bloquejat/error.',
        ],
        density: [
          'compact 0.75 / standard 1.0 / spacious 1.15: canvia l’alçada de la barra (<code>--bs-progress-height</code>), no els colors.',
        ],
        keys: [
          'Acompanya cada barra amb etiqueta i percentatge en text (<code>.mr-tabular</code>).',
        ],
        mistakes: [
          'Usar <code>background:</code> abreujat a la barra: esborra les ratlles; usa <code>background-color</code>.',
          'Canviar l’ordre de sèries entre pantalles.',
        ],
        compose: 'Per a barres de progrés reals mira Progrés',
      },
    },
    'f-type': {
      tokens: [
        '--mr-font-display',
        '--mr-font-mono',
        '--mr-font-sans',
        '--mr-font-h1',
        '--mr-font-kpi',
        '--mr-font-md',
        '.mr-display',
        '.mr-mono',
        '.mr-tabular',
        '.mr-prose',
      ],
      compose: 'c-inputs',
      es: {
        when: [
          '<code>.mr-display</code> (Allerta Stencil) solo en títulos de comando y hero.',
          '<code>.mr-mono</code> (Cascadia Code) en rutas, hashes, IDs, métricas, tablas y badges.',
          'Prosa y formularios en <code>system-ui</code>, con <code>.mr-prose</code> (68ch).',
        ],
        whenNot: [
          'No uses Allerta Stencil en párrafos: es ilegible en largo.',
          'No actives ligaduras en valores literales: <code>!=</code> o <code>-&gt;</code> engañan.',
        ],
        variants: ['Display, mono (ligaduras OFF), sans. Números con <code>.mr-tabular</code>.'],
        density: [
          'compact 0.75 / standard 1.0 / spacious 1.15: todos los <code>--mr-font-*</code> multiplican <code>--density-scale</code>; la altura de línea pasa de 1.5 a 1.35 en compact.',
        ],
        keys: ['Texto seleccionable y copiable: no uses imágenes de texto.'],
        mistakes: [
          'Olvidar <code>.mr-mono</code> en una ruta UNC.',
          'Prosa sin <code>max-width: 68ch</code> en pantallas anchas.',
        ],
        compose: 'Los campos de ruta usan .mr-mono',
      },
      en: {
        when: [
          '<code>.mr-display</code> (Allerta Stencil) only for command headings and hero.',
          '<code>.mr-mono</code> (Cascadia Code) for paths, hashes, IDs, metrics, tables and badges.',
          'Prose and forms in <code>system-ui</code>, with <code>.mr-prose</code> (68ch).',
        ],
        whenNot: [
          'Do not use Allerta Stencil in paragraphs: it is hard to read at length.',
          'Do not enable ligatures on literal values: <code>!=</code> or <code>-&gt;</code> mislead.',
        ],
        variants: ['Display, mono (ligatures OFF), sans. Numbers with <code>.mr-tabular</code>.'],
        density: [
          'compact 0.75 / standard 1.0 / spacious 1.15: every <code>--mr-font-*</code> multiplies <code>--density-scale</code>; line height goes from 1.5 to 1.35 in compact.',
        ],
        keys: ['Text stays selectable and copyable: never use images of text.'],
        mistakes: [
          'Forgetting <code>.mr-mono</code> on a UNC path.',
          'Prose without <code>max-width: 68ch</code> on wide screens.',
        ],
        compose: 'Path fields use .mr-mono',
      },
      ca: {
        when: [
          '<code>.mr-display</code> (Allerta Stencil) només en títols de comandament i hero.',
          '<code>.mr-mono</code> (Cascadia Code) en rutes, hashes, IDs, mètriques, taules i badges.',
          'Prosa i formularis en <code>system-ui</code>, amb <code>.mr-prose</code> (68ch).',
        ],
        whenNot: [
          'No usis Allerta Stencil en paràgrafs: és il·legible en llarg.',
          'No activis lligadures en valors literals: <code>!=</code> o <code>-&gt;</code> enganyen.',
        ],
        variants: ['Display, mono (lligadures OFF), sans. Números amb <code>.mr-tabular</code>.'],
        density: [
          'compact 0.75 / standard 1.0 / spacious 1.15: tots els <code>--mr-font-*</code> multipliquen <code>--density-scale</code>; l’alçada de línia passa d’1.5 a 1.35 en compact.',
        ],
        keys: ['El text continua seleccionable i copiable: mai imatges de text.'],
        mistakes: [
          'Oblidar <code>.mr-mono</code> en una ruta UNC.',
          'Prosa sense <code>max-width: 68ch</code> en pantalles amples.',
        ],
        compose: 'Els camps de ruta usen .mr-mono',
      },
    },
    'f-tokens': {
      tokens: [
        '--density-scale',
        '--mr-minimum-target',
        '--mr-space-1 … --mr-space-12',
        '--mr-radius-xs',
        '--mr-radius-sm',
        '--mr-radius',
        '--mr-radius-lg',
        '--mr-radius-xl',
        '--mr-z-header',
        '--mr-z-dropdown',
        '--mr-z-modal',
        '--mr-z-toast',
        '--mr-z-tooltip',
      ],
      compose: 'c-buttons',
      es: {
        when: ['Siempre que necesites un margen, radio o capa: toma el token, no un número.'],
        whenNot: [
          'No uses <code>transform: scale()</code> global para la densidad.',
          'No hardcodees <code>z-index: 9999</code>: usa la escala <code>--mr-z-*</code>.',
        ],
        variants: ['Espaciado 1–12, radios xs…xl y pill, z-index por capa.'],
        density: [
          'compact 0.75 / standard 1.0 / spacious 1.15: <code>--density-scale</code> se fija en <code>:root[data-density]</code> y todo se recalcula. Mínimo de objetivo táctil: <code>--mr-minimum-target</code> (24px).',
        ],
        keys: ['Ningún token cambia el orden de tabulación; solo tamaño y espacio.'],
        mistakes: [
          'Multiplicar dos veces por <code>--density-scale</code> (el token ya lo incluye).',
          'Bajar controles por debajo de 24px.',
        ],
        compose: 'Los botones consumen estos tokens',
      },
      en: {
        when: ['Whenever you need a margin, radius or layer: take the token, not a number.'],
        whenNot: [
          'Do not use a global <code>transform: scale()</code> for density.',
          'Do not hardcode <code>z-index: 9999</code>: use the <code>--mr-z-*</code> scale.',
        ],
        variants: ['Spacing 1–12, radii xs…xl and pill, z-index per layer.'],
        density: [
          'compact 0.75 / standard 1.0 / spacious 1.15: <code>--density-scale</code> is set on <code>:root[data-density]</code> and everything recomputes. Minimum target: <code>--mr-minimum-target</code> (24px).',
        ],
        keys: ['No token changes tab order; they only change size and space.'],
        mistakes: [
          'Multiplying by <code>--density-scale</code> twice (the token already includes it).',
          'Shrinking controls below 24px.',
        ],
        compose: 'Buttons consume these tokens',
      },
      ca: {
        when: ['Sempre que necessitis un marge, radi o capa: pren el token, no un número.'],
        whenNot: [
          'No usis <code>transform: scale()</code> global per a la densitat.',
          'No hardcodegis <code>z-index: 9999</code>: usa l’escala <code>--mr-z-*</code>.',
        ],
        variants: ['Espaiat 1–12, radis xs…xl i pill, z-index per capa.'],
        density: [
          'compact 0.75 / standard 1.0 / spacious 1.15: <code>--density-scale</code> es fixa a <code>:root[data-density]</code> i tot es recalcula. Mínim d’objectiu tàctil: <code>--mr-minimum-target</code> (24px).',
        ],
        keys: ['Cap token canvia l’ordre de tabulació; només mida i espai.'],
        mistakes: [
          'Multiplicar dues vegades per <code>--density-scale</code> (el token ja l’inclou).',
          'Baixar controls per sota de 24px.',
        ],
        compose: 'Els botons consumeixen aquests tokens',
      },
    },
    'c-buttons': {
      tokens: [
        '.btn',
        '.btn-primary',
        '.btn-outline-*',
        '.btn-ghost',
        '.btn-icon',
        '.btn-sm',
        '.btn-lg',
        '.btn-group',
        '.spinner-border',
        '--mr-control-height',
        '--mr-control-height-sm',
        '--mr-focus',
      ],
      compose: 'g-overlays',
      es: {
        when: [
          '<code>.btn-primary</code>: la acción principal de la región (una sola).',
          '<code>.btn-outline-*</code> / <code>.btn-secondary</code>: acciones alternativas. <code>.btn-ghost</code>: acciones discretas en barras y filas.',
          'Acción en curso: <code>disabled</code> + <code>.spinner-border</code> y texto “Trabajando…”.',
        ],
        whenNot: [
          'No uses un botón para navegar: usa <code>&lt;a&gt;</code> o la nav.',
          'No pongas dos primarios en la misma región.',
        ],
        variants: [
          'Sólido, outline, ghost, icono; tamaños sm / default / lg; grupo (<code>.btn-group</code>).',
          'Estados: hover, focus-visible, activo, deshabilitado, cargando.',
        ],
        density: [
          'compact 0.75 / standard 1.0 / spacious 1.15: alto por <code>--mr-control-height</code> (sm: <code>--mr-control-height-sm</code>), nunca por debajo de 24px.',
        ],
        keys: [
          'Tab, Enter y Espacio activan. Con foco ves el anillo <code>--mr-focus</code>. Icono solo: <code>aria-label</code> obligatorio.',
        ],
        mistakes: [
          'Botón de icono sin <code>aria-label</code>.',
          'Deshabilitar sin explicar el motivo (usa texto o tooltip).',
          'Olvidar <code>type="button"</code> dentro de un formulario.',
        ],
        compose: 'Los botones abren overlays y modales',
      },
      en: {
        when: [
          '<code>.btn-primary</code>: the single main action of a region.',
          '<code>.btn-outline-*</code> / <code>.btn-secondary</code>: alternative actions. <code>.btn-ghost</code>: quiet actions in bars and rows.',
          'Action in progress: <code>disabled</code> + <code>.spinner-border</code> and “Working…” text.',
        ],
        whenNot: [
          'Do not use a button to navigate: use <code>&lt;a&gt;</code> or the nav.',
          'Do not put two primaries in the same region.',
        ],
        variants: [
          'Solid, outline, ghost, icon; sizes sm / default / lg; group (<code>.btn-group</code>).',
          'States: hover, focus-visible, active, disabled, loading.',
        ],
        density: [
          'compact 0.75 / standard 1.0 / spacious 1.15: height from <code>--mr-control-height</code> (sm: <code>--mr-control-height-sm</code>), never below 24px.',
        ],
        keys: [
          'Tab, Enter and Space activate. Focus shows the <code>--mr-focus</code> ring. Icon-only: <code>aria-label</code> is required.',
        ],
        mistakes: [
          'Icon button without <code>aria-label</code>.',
          'Disabling without explaining why (use text or a tooltip).',
          'Forgetting <code>type="button"</code> inside a form.',
        ],
        compose: 'Buttons open overlays and modals',
      },
      ca: {
        when: [
          '<code>.btn-primary</code>: l’acció principal de la regió (només una).',
          '<code>.btn-outline-*</code> / <code>.btn-secondary</code>: accions alternatives. <code>.btn-ghost</code>: accions discretes en barres i files.',
          'Acció en curs: <code>disabled</code> + <code>.spinner-border</code> i text “Treballant…”.',
        ],
        whenNot: [
          'No usis un botó per navegar: usa <code>&lt;a&gt;</code> o la nav.',
          'No posis dos primaris a la mateixa regió.',
        ],
        variants: [
          'Sòlid, outline, ghost, icona; mides sm / default / lg; grup (<code>.btn-group</code>).',
          'Estats: hover, focus-visible, actiu, deshabilitat, carregant.',
        ],
        density: [
          'compact 0.75 / standard 1.0 / spacious 1.15: alçada per <code>--mr-control-height</code> (sm: <code>--mr-control-height-sm</code>), mai per sota de 24px.',
        ],
        keys: [
          'Tab, Enter i Espai activen. Amb focus veus l’anell <code>--mr-focus</code>. Només icona: <code>aria-label</code> obligatori.',
        ],
        mistakes: [
          'Botó d’icona sense <code>aria-label</code>.',
          'Deshabilitar sense explicar el motiu (usa text o tooltip).',
          'Oblidar <code>type="button"</code> dins d’un formulari.',
        ],
        compose: 'Els botons obren overlays i modals',
      },
    },
    'c-inputs': {
      tokens: [
        '.form-label',
        '.form-control',
        '.input-group',
        '.form-floating',
        '.is-valid',
        '.is-invalid',
        '.valid-feedback',
        '.invalid-feedback',
        '.mr-mono',
        '--mr-control-height',
        '--mr-surface-sunken',
        '--mr-accent-soft',
      ],
      compose: 'fm-1',
      es: {
        when: [
          'Texto corto, búsquedas y valores técnicos (rutas, UNC, IDs con <code>.mr-mono</code>).',
          'Etiqueta flotante solo en formularios compactos donde el espacio es escaso.',
        ],
        whenNot: [
          'No uses placeholder como etiqueta: desaparece al escribir.',
          'No uses un input para elegir entre pocas opciones: usa select, radios o chips.',
        ],
        variants: [
          'Estándar, grupo con addon, floating, readonly (borde discontinuo), deshabilitado, válido, inválido.',
        ],
        density: [
          'compact 0.75 / standard 1.0 / spacious 1.15: alto <code>--mr-control-height</code>; el ancho mínimo de campo escala con <code>--mr-field-min-width</code>.',
        ],
        keys: [
          '<code>&lt;label for&gt;</code> enlaza etiqueta e input (clic en la etiqueta da foco). Mensajes de error junto al campo.',
        ],
        mistakes: [
          'Olvidar <code>.mr-mono</code> en rutas: las ligaduras deforman <code>//</code>.',
          'Mostrar solo borde rojo sin mensaje de texto.',
        ],
        compose: 'Los campos se agrupan en el formulario de fuente',
      },
      en: {
        when: [
          'Short text, search and technical values (paths, UNC, IDs with <code>.mr-mono</code>).',
          'Floating labels only in compact forms where space is tight.',
        ],
        whenNot: [
          'Do not use placeholder as a label: it disappears while typing.',
          'Do not use an input to choose among few options: use select, radios or chips.',
        ],
        variants: [
          'Standard, addon group, floating, readonly (dashed border), disabled, valid, invalid.',
        ],
        density: [
          'compact 0.75 / standard 1.0 / spacious 1.15: height <code>--mr-control-height</code>; minimum field width scales with <code>--mr-field-min-width</code>.',
        ],
        keys: [
          '<code>&lt;label for&gt;</code> links label and input (clicking the label focuses it). Error messages next to the field.',
        ],
        mistakes: [
          'Forgetting <code>.mr-mono</code> on paths: ligatures distort <code>//</code>.',
          'Showing only a red border without a text message.',
        ],
        compose: 'Fields are grouped in the source form',
      },
      ca: {
        when: [
          'Text curt, cerques i valors tècnics (rutes, UNC, IDs amb <code>.mr-mono</code>).',
          'Etiqueta flotant només en formularis compactes amb poc espai.',
        ],
        whenNot: [
          'No usis el placeholder com a etiqueta: desapareix en escriure.',
          'No usis un input per triar entre poques opcions: usa select, ràdios o xips.',
        ],
        variants: [
          'Estàndard, grup amb addon, floating, readonly (vora discontínua), deshabilitat, vàlid, invàlid.',
        ],
        density: [
          'compact 0.75 / standard 1.0 / spacious 1.15: alçada <code>--mr-control-height</code>; l’amplada mínima del camp escala amb <code>--mr-field-min-width</code>.',
        ],
        keys: [
          '<code>&lt;label for&gt;</code> enllaça etiqueta i input (clic a l’etiqueta dóna focus). Missatges d’error junt al camp.',
        ],
        mistakes: [
          'Oblidar <code>.mr-mono</code> en rutes: les lligadures deformen <code>//</code>.',
          'Mostrar només vora vermella sense missatge de text.',
        ],
        compose: 'Els camps s’agrupen al formulari de font',
      },
    },
    'c-selects': {
      tokens: [
        '.form-select',
        '.form-check',
        '.form-switch',
        '.form-range',
        '.mr-chip',
        'aria-pressed',
        '--mr-state-selected',
        '--mr-accent',
        '--mr-minimum-target',
      ],
      compose: 'g-grid',
      es: {
        when: [
          'Select: 4+ opciones excluyentes. Radios: 2–3 opciones visibles. Switch: ajuste que se aplica ya (on/off).',
          'Checkbox: varias opciones independientes. Chips: filtros combinables.',
          'Range: valor numérico continuo con lectura en vivo.',
        ],
        whenNot: [
          'No uses un switch para acciones que requieren confirmar con “Guardar”: usa checkbox.',
          'No uses chips para navegar entre secciones: usa tabs.',
        ],
        variants: [
          'Indeterminado (selección parcial, vía JS), inline, deshabilitado; chip activo con <code>aria-pressed="true"</code>.',
        ],
        density: [
          'compact 0.75 / standard 1.0 / spacious 1.15: el chip mide al menos <code>--mr-minimum-target</code> (24px) de alto.',
        ],
        keys: [
          'Espacio marca checkbox/switch/chip; flechas cambian entre radios; flechas ajustan el range.',
        ],
        mistakes: [
          'Chip sin <code>aria-pressed</code>: el estado solo se ve por color.',
          'Range sin valor visible.',
        ],
        compose: 'La selección parcial se usa en la cabecera del grid',
      },
      en: {
        when: [
          'Select: 4+ exclusive options. Radios: 2–3 visible options. Switch: setting applied immediately (on/off).',
          'Checkbox: several independent options. Chips: combinable filters.',
          'Range: continuous numeric value with a live readout.',
        ],
        whenNot: [
          'Do not use a switch for choices that need “Save”: use a checkbox.',
          'Do not use chips to navigate between sections: use tabs.',
        ],
        variants: [
          'Indeterminate (partial selection, via JS), inline, disabled; active chip with <code>aria-pressed="true"</code>.',
        ],
        density: [
          'compact 0.75 / standard 1.0 / spacious 1.15: a chip is at least <code>--mr-minimum-target</code> (24px) tall.',
        ],
        keys: [
          'Space toggles checkbox/switch/chip; arrows move between radios; arrows adjust the range.',
        ],
        mistakes: [
          'Chip without <code>aria-pressed</code>: state is shown by color only.',
          'Range without a visible value.',
        ],
        compose: 'Partial selection is used in the grid header',
      },
      ca: {
        when: [
          'Select: 4+ opcions excloents. Ràdios: 2–3 opcions visibles. Switch: ajust que s’aplica ja (on/off).',
          'Checkbox: diverses opcions independents. Xips: filtres combinables.',
          'Range: valor numèric continu amb lectura en viu.',
        ],
        whenNot: [
          'No usis un switch per a decisions que cal confirmar amb “Desa”: usa checkbox.',
          'No usis xips per navegar entre seccions: usa tabs.',
        ],
        variants: [
          'Indeterminat (selecció parcial, via JS), inline, deshabilitat; xip actiu amb <code>aria-pressed="true"</code>.',
        ],
        density: [
          'compact 0.75 / standard 1.0 / spacious 1.15: el xip fa almenys <code>--mr-minimum-target</code> (24px) d’alt.',
        ],
        keys: [
          'Espai marca checkbox/switch/xip; fletxes canvien entre ràdios; fletxes ajusten el range.',
        ],
        mistakes: [
          'Xip sense <code>aria-pressed</code>: l’estat només es veu pel color.',
          'Range sense valor visible.',
        ],
        compose: 'La selecció parcial s’usa a la capçalera del grid',
      },
    },
    'c-nav': {
      tokens: [
        '.nav-tabs',
        '.nav-pills',
        '.nav-link',
        '.breadcrumb',
        '.accordion',
        '.card',
        '.list-group',
        '--mr-control-height-sm',
        '--mr-accent',
        '--mr-font-kpi',
      ],
      compose: 'g-grid',
      es: {
        when: [
          'Tabs: secciones pares dentro de una vista. Pills: filtros rápidos con contador.',
          'Breadcrumb: ubicación en jerarquías profundas. Accordion: detalle opcional largo. Card: KPI o grupo de contenido.',
        ],
        whenNot: [
          'No anides tabs dentro de tabs.',
          'No uses accordion para contenido imprescindible: ocúltalo solo si es secundario.',
        ],
        variants: [
          'Tab activa, pill activa, breadcrumb actual (<code>aria-current="page"</code>), acordeón abierto/cerrado, card con acento.',
        ],
        density: [
          'compact 0.75 / standard 1.0 / spacious 1.15: <code>.nav-link</code> usa <code>--mr-control-height-sm</code>; el KPI usa <code>--mr-font-kpi</code>.',
        ],
        keys: [
          'Tab llega a cada pestaña/botón; Enter/Espacio activan. Acordeón: <code>aria-expanded</code> refleja el estado.',
        ],
        mistakes: [
          'Tabs sin <code>role="tablist"</code> o sin estado activo claro.',
          'Breadcrumb sin la página actual marcada.',
        ],
        compose: 'Las tarjetas KPI encabezan el grid de datos',
      },
      en: {
        when: [
          'Tabs: peer sections inside a view. Pills: quick filters with counts.',
          'Breadcrumb: location in deep hierarchies. Accordion: long optional detail. Card: KPI or content group.',
        ],
        whenNot: [
          'Do not nest tabs inside tabs.',
          'Do not use an accordion for essential content: hide only secondary detail.',
        ],
        variants: [
          'Active tab, active pill, current breadcrumb (<code>aria-current="page"</code>), accordion open/closed, accent card.',
        ],
        density: [
          'compact 0.75 / standard 1.0 / spacious 1.15: <code>.nav-link</code> uses <code>--mr-control-height-sm</code>; the KPI uses <code>--mr-font-kpi</code>.',
        ],
        keys: [
          'Tab reaches each tab/button; Enter/Space activate. Accordion: <code>aria-expanded</code> mirrors state.',
        ],
        mistakes: [
          'Tabs without <code>role="tablist"</code> or without a clear active state.',
          'Breadcrumb without the current page marked.',
        ],
        compose: 'KPI cards sit above the data grid',
      },
      ca: {
        when: [
          'Tabs: seccions parelles dins d’una vista. Pills: filtres ràpids amb comptador.',
          'Breadcrumb: ubicació en jerarquies profundes. Accordion: detall opcional llarg. Card: KPI o grup de contingut.',
        ],
        whenNot: [
          'No aniuïs tabs dins de tabs.',
          'No usis accordion per a contingut imprescindible: amaga només el secundari.',
        ],
        variants: [
          'Tab activa, pill activa, breadcrumb actual (<code>aria-current="page"</code>), acordió obert/tancat, card amb accent.',
        ],
        density: [
          'compact 0.75 / standard 1.0 / spacious 1.15: <code>.nav-link</code> usa <code>--mr-control-height-sm</code>; el KPI usa <code>--mr-font-kpi</code>.',
        ],
        keys: [
          'Tab arriba a cada pestanya/botó; Enter/Espai activen. Acordió: <code>aria-expanded</code> reflecteix l’estat.',
        ],
        mistakes: [
          'Tabs sense <code>role="tablist"</code> o sense estat actiu clar.',
          'Breadcrumb sense la pàgina actual marcada.',
        ],
        compose: 'Les cards KPI encapçalen el grid de dades',
      },
    },
    'c-progress': {
      tokens: [
        '.progress',
        '.progress-bar',
        '.progress-bar-striped',
        '.progress-bar-animated',
        '.progress-bar-indeterminate',
        '.mr-meter',
        '--mr-chart-1 … --mr-chart-3',
        '--bs-progress-height',
        '--mr-accent',
        '--mr-on-accent',
      ],
      compose: 'c-feedback',
      es: {
        when: [
          'Barra rayada animada: trabajo en curso con porcentaje conocido. Indeterminada: no hay porcentaje todavía.',
          'Barra apilada: reparto por tipo (películas, series, anime). <code>.mr-meter</code>: medidor compacto dentro de tablas.',
        ],
        whenNot: [
          'No uses una barra para valores que no avanzan (usa KPI o badge).',
          'No animes barras terminadas: quita <code>progress-bar-animated</code> al llegar a 100%.',
        ],
        variants: [
          'Sólida, rayada, rayada+animada, apilada, indeterminada, <code>.mr-meter</code>.',
          'Con <code>prefers-reduced-motion</code> las rayas se ralentizan, no desaparecen.',
        ],
        density: [
          'compact 0.75 / standard 1.0 / spacious 1.15: el alto sigue a <code>--bs-progress-height</code> (calculado con <code>--density-scale</code>).',
        ],
        keys: [
          'Barra con <code>role="progressbar"</code>, <code>aria-valuenow/min/max</code> y etiqueta. El botón “Simular” es un botón normal.',
        ],
        mistakes: [
          'Usar <code>style="background: …"</code> en el segmento: borra las rayas; usa <code>background-color</code>.',
          'Poner <code>.progress</code> en un contenedor <code>inline-flex</code>: la barra mide 0 de ancho.',
          'Usar las clases antiguas <code>.progress__track</code>/<code>.progress__fill</code>: ahora son <code>.mr-meter__*</code>.',
        ],
        compose: 'Combina progreso con pills de estado',
      },
      en: {
        when: [
          'Animated striped bar: work in progress with known percentage. Indeterminate: no percentage yet.',
          'Stacked bar: split by type (films, series, anime). <code>.mr-meter</code>: compact meter inside tables.',
        ],
        whenNot: [
          'Do not use a bar for values that never advance (use a KPI or badge).',
          'Do not animate finished bars: drop <code>progress-bar-animated</code> at 100%.',
        ],
        variants: [
          'Solid, striped, striped+animated, stacked, indeterminate, <code>.mr-meter</code>.',
          'With <code>prefers-reduced-motion</code> the stripes slow down, they do not disappear.',
        ],
        density: [
          'compact 0.75 / standard 1.0 / spacious 1.15: height follows <code>--bs-progress-height</code> (computed from <code>--density-scale</code>).',
        ],
        keys: [
          'Bar with <code>role="progressbar"</code>, <code>aria-valuenow/min/max</code> and a label. The “Simulate” button is a normal button.',
        ],
        mistakes: [
          'Using <code>style="background: …"</code> on a segment: it wipes stripes; use <code>background-color</code>.',
          'Putting <code>.progress</code> inside an <code>inline-flex</code> container: the bar collapses to zero width.',
          'Using the old <code>.progress__track</code>/<code>.progress__fill</code> classes: they are now <code>.mr-meter__*</code>.',
        ],
        compose: 'Combine progress with status pills',
      },
      ca: {
        when: [
          'Barra ratllada animada: feina en curs amb percentatge conegut. Indeterminada: encara no hi ha percentatge.',
          'Barra apilada: repartiment per tipus (pel·lícules, sèries, anime). <code>.mr-meter</code>: mesurador compacte dins de taules.',
        ],
        whenNot: [
          'No usis una barra per a valors que no avancen (usa KPI o badge).',
          'No animis barres acabades: treu <code>progress-bar-animated</code> en arribar al 100%.',
        ],
        variants: [
          'Sòlida, ratllada, ratllada+animada, apilada, indeterminada, <code>.mr-meter</code>.',
          'Amb <code>prefers-reduced-motion</code> les ratlles s’alenteixen, no desapareixen.',
        ],
        density: [
          'compact 0.75 / standard 1.0 / spacious 1.15: l’alçada segueix <code>--bs-progress-height</code> (calculada amb <code>--density-scale</code>).',
        ],
        keys: [
          'Barra amb <code>role="progressbar"</code>, <code>aria-valuenow/min/max</code> i etiqueta. El botó “Simular” és un botó normal.',
        ],
        mistakes: [
          'Usar <code>style="background: …"</code> al segment: esborra les ratlles; usa <code>background-color</code>.',
          'Posar <code>.progress</code> en un contenidor <code>inline-flex</code>: la barra fa 0 d’ample.',
          'Usar les classes antigues <code>.progress__track</code>/<code>.progress__fill</code>: ara són <code>.mr-meter__*</code>.',
        ],
        compose: 'Combina el progrés amb pills d’estat',
      },
    },
    'c-feedback': {
      tokens: [
        '.alert-info|success|warning|danger',
        '.status-pill',
        '.status--accent|info|warn|error|success',
        '.origin-badge--rule|ai|blocked',
        '.spinner-border',
        '.mr-skeleton',
        '--mr-info-soft',
        '--mr-warn-soft',
        '--mr-error-soft',
      ],
      compose: 'g-grid',
      es: {
        when: [
          'Alert: mensaje que el usuario debe leer ahora. Pill: estado de un elemento. Origin badge: quién propuso (regla vs IA no fiable).',
          'Spinner: espera breve. Skeleton: carga de contenido con forma conocida.',
        ],
        whenNot: [
          'No uses alert para confirmaciones breves: usa toast.',
          'No uses skeleton si el contenido tarda < 300 ms.',
        ],
        variants: [
          'Info / éxito / aviso / peligro; pills running, queued, review, error, done; origen Determinista / IA no fiable / Bloqueado.',
        ],
        density: [
          'compact 0.75 / standard 1.0 / spacious 1.15: padding y fuente de pills salen de <code>--mr-space-*</code> y <code>--mr-font-xs</code>.',
        ],
        keys: [
          'Spinner con <code>role="status"</code> y texto oculto. Alertas importantes: <code>role="alert"</code>.',
        ],
        mistakes: [
          'Comunicar el estado solo con color: combina tinte + borde + glifo + etiqueta.',
          'Presentar sugerencias de IA sin el badge “IA no fiable”.',
        ],
        compose: 'Las pills se usan en las filas del grid',
      },
      en: {
        when: [
          'Alert: a message the user must read now. Pill: state of an item. Origin badge: who proposed it (rule vs untrusted AI).',
          'Spinner: short wait. Skeleton: loading content with a known shape.',
        ],
        whenNot: [
          'Do not use an alert for brief confirmations: use a toast.',
          'Do not use a skeleton if content arrives in < 300 ms.',
        ],
        variants: [
          'Info / success / warning / danger; pills running, queued, review, error, done; origin Deterministic / Untrusted AI / Blocked.',
        ],
        density: [
          'compact 0.75 / standard 1.0 / spacious 1.15: pill padding and font come from <code>--mr-space-*</code> and <code>--mr-font-xs</code>.',
        ],
        keys: [
          'Spinner with <code>role="status"</code> and hidden text. Important alerts: <code>role="alert"</code>.',
        ],
        mistakes: [
          'Communicating state by color alone: combine tint + border + glyph + label.',
          'Showing AI suggestions without the “Untrusted AI” badge.',
        ],
        compose: 'Pills are used in grid rows',
      },
      ca: {
        when: [
          'Alert: missatge que l’usuari ha de llegir ara. Pill: estat d’un element. Origin badge: qui ho ha proposat (regla vs IA no fiable).',
          'Spinner: espera breu. Skeleton: càrrega de contingut amb forma coneguda.',
        ],
        whenNot: [
          'No usis alert per a confirmacions breus: usa toast.',
          'No usis skeleton si el contingut arriba en < 300 ms.',
        ],
        variants: [
          'Info / èxit / avís / perill; pills running, queued, review, error, done; origen Determinista / IA no fiable / Bloquejat.',
        ],
        density: [
          'compact 0.75 / standard 1.0 / spacious 1.15: padding i font de les pills surten de <code>--mr-space-*</code> i <code>--mr-font-xs</code>.',
        ],
        keys: [
          'Spinner amb <code>role="status"</code> i text ocult. Alertes importants: <code>role="alert"</code>.',
        ],
        mistakes: [
          'Comunicar l’estat només amb color: combina tint + vora + glif + etiqueta.',
          'Mostrar suggeriments d’IA sense el badge “IA no fiable”.',
        ],
        compose: 'Les pills s’usen a les files del grid',
      },
    },
    'fm-1': {
      tokens: [
        '.form-grid',
        '.field',
        '.form-control',
        '.is-invalid',
        '.invalid-feedback',
        '.form-switch',
        '.form-range',
        '.alert-danger',
        '--mr-field-min-width',
        '--mr-surface-sunken',
      ],
      compose: 'g-overlays',
      es: {
        when: [
          'Registrar una fuente de almacenamiento: modo, ruta raíz, permiso de escritura explícito y reserva de capacidad.',
        ],
        whenNot: [
          'No confíes en la validación del cliente: el backend la repite.',
          'No actives escritura por defecto: es un permiso explícito.',
        ],
        variants: [
          'Ruta válida / inválida (traversal, nombres reservados), error RFC 9457 de conflicto, previsualización de carpetas.',
        ],
        density: [
          'compact 0.75 / standard 1.0 / spacious 1.15: las columnas se reparten con <code>--mr-field-min-width</code> y caben más campos en compact.',
        ],
        keys: [
          'Orden de Tab = orden visual. Enter en un campo envía el formulario; el botón se deshabilita si hay error.',
        ],
        mistakes: [
          'Mostrar el error RFC 9457 sin <code>traceId</code>.',
          'Permitir <code>..</code> o nombres como CON/PRN en la ruta.',
        ],
        compose: 'Tras validar, un modal confirma el plan',
      },
      en: {
        when: [
          'Registering a storage source: mode, root path, explicit write grant and capacity reserve.',
        ],
        whenNot: [
          'Do not trust client validation: the backend repeats it.',
          'Do not enable write by default: it is an explicit grant.',
        ],
        variants: [
          'Valid / invalid path (traversal, reserved names), RFC 9457 conflict error, folder preview.',
        ],
        density: [
          'compact 0.75 / standard 1.0 / spacious 1.15: columns split by <code>--mr-field-min-width</code>, so compact fits more fields.',
        ],
        keys: [
          'Tab order = visual order. Enter in a field submits; the button is disabled when there is an error.',
        ],
        mistakes: [
          'Showing the RFC 9457 error without its <code>traceId</code>.',
          'Allowing <code>..</code> or names like CON/PRN in the path.',
        ],
        compose: 'After validating, a modal confirms the plan',
      },
      ca: {
        when: [
          'Registrar una font d’emmagatzematge: mode, ruta arrel, permís d’escriptura explícit i reserva de capacitat.',
        ],
        whenNot: [
          'No confiïs en la validació del client: el backend la repeteix.',
          'No activis l’escriptura per defecte: és un permís explícit.',
        ],
        variants: [
          'Ruta vàlida / invàlida (traversal, noms reservats), error RFC 9457 de conflicte, previsualització de carpetes.',
        ],
        density: [
          'compact 0.75 / standard 1.0 / spacious 1.15: les columnes es reparteixen amb <code>--mr-field-min-width</code>, així en compact caben més camps.',
        ],
        keys: [
          'Ordre de Tab = ordre visual. Enter en un camp envia el formulari; el botó es deshabilita si hi ha error.',
        ],
        mistakes: [
          'Mostrar l’error RFC 9457 sense <code>traceId</code>.',
          'Permetre <code>..</code> o noms com CON/PRN a la ruta.',
        ],
        compose: 'Després de validar, un modal confirma el pla',
      },
    },
    'fm-2': {
      tokens: [
        '.mr-chip',
        '.lib-revision-box',
        '.status--success',
        '.form-control-sm',
        '.form-select',
        '--mr-surface-raised',
        '--mr-border-strong',
      ],
      compose: 'g-grid',
      es: {
        when: [
          'Editar metadatos y construir una biblioteca curada con filtros técnicos e inclusiones/exclusiones fijadas.',
        ],
        whenNot: [
          'No mezcles esquema de clasificación y colección: son campos distintos.',
          'No uses el filtro de edad para dar acceso: no concede permisos.',
        ],
        variants: [
          'Chips técnicos activos/inactivos; fijados incluir (verde) y excluir (rojo); caja de revisión Rev #14 → #15.',
        ],
        density: [
          'compact 0.75 / standard 1.0 / spacious 1.15: los chips conservan ≥ 24px de alto; el grid de campos se reflowa.',
        ],
        keys: ['Cada chip es un botón con <code>aria-pressed</code>; Espacio lo alterna.'],
        mistakes: [
          'Aplicar exclusiones antes que inclusiones (el orden es fijo: incluir → excluir).',
          'Cambiar la biblioteca sin mostrar la revisión resultante.',
        ],
        compose: 'La revisión se revisa en el grid de normalización',
      },
      en: {
        when: [
          'Editing metadata and building a curated library with technical filters and pinned includes/excludes.',
        ],
        whenNot: [
          'Do not mix rating scheme and collection: they are separate fields.',
          'Do not use the age filter to grant access: it grants no permissions.',
        ],
        variants: [
          'Active/inactive technical chips; pinned include (green) and exclude (red); revision box Rev #14 → #15.',
        ],
        density: [
          'compact 0.75 / standard 1.0 / spacious 1.15: chips keep ≥ 24px height; the field grid reflows.',
        ],
        keys: ['Each chip is a button with <code>aria-pressed</code>; Space toggles it.'],
        mistakes: [
          'Applying excludes before includes (order is fixed: include → exclude).',
          'Changing the library without showing the resulting revision.',
        ],
        compose: 'The revision is reviewed in the normalization grid',
      },
      ca: {
        when: [
          'Editar metadades i construir una biblioteca curada amb filtres tècnics i inclusions/exclusions fixades.',
        ],
        whenNot: [
          'No barregis esquema de classificació i col·lecció: són camps diferents.',
          'No usis el filtre d’edat per donar accés: no concedeix permisos.',
        ],
        variants: [
          'Xips tècnics actius/inactius; fixats incloure (verd) i excloure (vermell); caixa de revisió Rev #14 → #15.',
        ],
        density: [
          'compact 0.75 / standard 1.0 / spacious 1.15: els xips conserven ≥ 24px d’alt; el grid de camps es reflueix.',
        ],
        keys: ['Cada xip és un botó amb <code>aria-pressed</code>; Espai l’alterna.'],
        mistakes: [
          'Aplicar exclusions abans que inclusions (l’ordre és fix: incloure → excloure).',
          'Canviar la biblioteca sense mostrar la revisió resultant.',
        ],
        compose: 'La revisió es revisa al grid de normalització',
      },
    },
    'fm-3': {
      tokens: [
        'data-theme',
        'data-density',
        'data-header-size',
        '--density-scale',
        '.form-select',
        '.form-switch',
        '.is-valid',
        '.is-invalid',
      ],
      compose: 'f-tokens',
      es: {
        when: [
          'Cuenta de usuario y preferencias de apariencia: tema, densidad, cabecera e idioma, aplicados al instante.',
        ],
        whenNot: [
          'No guardes preferencias en un campo oculto: viven en atributos de <code>&lt;html&gt;</code>.',
          'No uses la UI para decidir permisos: la autorización viene del backend.',
        ],
        variants: [
          'Tema dark / light / system; densidad (compact 0.75 / standard 1.0 / spacious 1.15); cabecera tall / short; idioma es / en / ca.',
        ],
        density: [
          'Cambiar la densidad actualiza <code>--density-scale</code> en toda la página sin recargar.',
        ],
        keys: ['Los selects cambian con flechas; el cambio se aplica al soltar.'],
        mistakes: [
          'Aplicar la preferencia solo tras recargar.',
          'Validar el usuario solo con color: añade mensaje de texto.',
        ],
        compose: 'Los tokens de densidad se explican en Espaciado y escala',
      },
      en: {
        when: [
          'User account and appearance preferences: theme, density, header and language, applied instantly.',
        ],
        whenNot: [
          'Do not store preferences in a hidden field: they live as attributes on <code>&lt;html&gt;</code>.',
          'Do not use the UI to decide permissions: authorization comes from the backend.',
        ],
        variants: [
          'Theme dark / light / system; density (compact 0.75 / standard 1.0 / spacious 1.15); header tall / short; language es / en / ca.',
        ],
        density: [
          'Changing density updates <code>--density-scale</code> across the whole page without reload.',
        ],
        keys: ['Selects change with arrow keys; the change applies on commit.'],
        mistakes: [
          'Applying the preference only after reload.',
          'Validating the username with color only: add a text message.',
        ],
        compose: 'Density tokens are explained in Spacing & scale',
      },
      ca: {
        when: [
          'Compte d’usuari i preferències d’aparença: tema, densitat, capçalera i idioma, aplicats a l’instant.',
        ],
        whenNot: [
          'No desis preferències en un camp ocult: viuen com a atributs de <code>&lt;html&gt;</code>.',
          'No usis la UI per decidir permisos: l’autorització ve del backend.',
        ],
        variants: [
          'Tema dark / light / system; densitat (compact 0.75 / standard 1.0 / spacious 1.15); capçalera tall / short; idioma es / en / ca.',
        ],
        density: [
          'Canviar la densitat actualitza <code>--density-scale</code> a tota la pàgina sense recarregar.',
        ],
        keys: ['Els selects canvien amb fletxes; el canvi s’aplica en confirmar.'],
        mistakes: [
          'Aplicar la preferència només després de recarregar.',
          'Validar l’usuari només amb color: afegeix missatge de text.',
        ],
        compose: 'Els tokens de densitat s’expliquen a Espaiat i escala',
      },
    },
    'g-grid': {
      tokens: [
        '.table',
        '.table-hover',
        '.table-responsive',
        '.pagination',
        '.page-link',
        '.status-pill',
        '.origin-badge',
        '.mr-chip',
        '.mr-skeleton',
        '--mr-state-selected',
        '--mr-surface-sunken',
      ],
      compose: 'c-feedback',
      es: {
        when: [
          'Listas de datos con orden, filtro, selección múltiple y paginación: normalización, cola de trabajos, inventario.',
        ],
        whenNot: [
          'No uses una tabla para maquetar: es para datos tabulares.',
          'No mezcles paginación 0-based en la UI: en pantalla es 1-based.',
        ],
        variants: [
          'Estados: con datos, cargando (skeleton), vacío (con “Restablecer filtros”), error RFC 9457 (con Reintentar), sin conexión.',
          'Barra masiva al seleccionar filas; cabeceras ordenables con ↑ / ↓.',
        ],
        density: [
          'compact 0.75 / standard 1.0 / spacious 1.15: padding de celda y alto de fila escalan; cifras con <code>.mr-tabular</code>.',
        ],
        keys: [
          'Checkbox por fila con <code>aria-label</code>; cabeceras ordenables son botones; paginación con botones (Tab/Enter).',
        ],
        mistakes: [
          'Enviar <code>page=1</code> al backend para la primera página: el wire es 0-based.',
          'No implementar los 5 estados (data/loading/empty/error/offline).',
          'Rutas sin <code>.mr-mono</code>.',
        ],
        compose: 'Las pills de estado salen de Feedback',
      },
      en: {
        when: [
          'Data lists with sort, filter, multi-select and pagination: normalization, job queue, inventory.',
        ],
        whenNot: [
          'Do not use a table for layout: it is for tabular data.',
          'Do not show 0-based pages in the UI: on screen it is 1-based.',
        ],
        variants: [
          'States: with data, loading (skeleton), empty (with “Reset filters”), RFC 9457 error (with Retry), offline.',
          'Bulk bar when rows are selected; sortable headers with ↑ / ↓.',
        ],
        density: [
          'compact 0.75 / standard 1.0 / spacious 1.15: cell padding and row height scale; numbers use <code>.mr-tabular</code>.',
        ],
        keys: [
          'One checkbox per row with <code>aria-label</code>; sortable headers are buttons; pagination uses buttons (Tab/Enter).',
        ],
        mistakes: [
          'Sending <code>page=1</code> to the backend for the first page: the wire is 0-based.',
          'Not implementing all 5 states (data/loading/empty/error/offline).',
          'Paths without <code>.mr-mono</code>.',
        ],
        compose: 'Status pills come from Feedback',
      },
      ca: {
        when: [
          'Llistes de dades amb ordre, filtre, selecció múltiple i paginació: normalització, cua de treballs, inventari.',
        ],
        whenNot: [
          'No usis una taula per maquetar: és per a dades tabulars.',
          'No mostris pàgines 0-based a la UI: en pantalla és 1-based.',
        ],
        variants: [
          'Estats: amb dades, carregant (skeleton), buit (amb “Restableix filtres”), error RFC 9457 (amb Reintentar), sense connexió.',
          'Barra massiva en seleccionar files; capçaleres ordenables amb ↑ / ↓.',
        ],
        density: [
          'compact 0.75 / standard 1.0 / spacious 1.15: el padding de cel·la i l’alçada de fila escalen; xifres amb <code>.mr-tabular</code>.',
        ],
        keys: [
          'Un checkbox per fila amb <code>aria-label</code>; capçaleres ordenables són botons; paginació amb botons (Tab/Enter).',
        ],
        mistakes: [
          'Enviar <code>page=1</code> al backend per a la primera pàgina: el wire és 0-based.',
          'No implementar els 5 estats (data/loading/empty/error/offline).',
          'Rutes sense <code>.mr-mono</code>.',
        ],
        compose: 'Les pills d’estat surten de Feedback',
      },
    },
    'c-datagrid': {
      tokens: [
        '.mr-dg',
        '.mr-dg__table',
        '.mr-dg__row--clickable',
        '.mr-dg__row--selected',
        '.mr-dg__footer',
        '--mr-state-selected',
        '--mr-surface-raised',
      ],
      compose: 'g-overlays',
      es: {
        when: [
          'Tablas estándar de operación (usuarios, bibliotecas, auditoría) con filas clicables hacia cajón de detalle o navegación.',
          'Paginación uniforme de 10 / 25 / 50 / 100 filas por página.',
        ],
        whenNot: [
          'No uses filas clicables sin soporte de teclado (<code>tabindex="0"</code>, Enter / Espacio).',
        ],
        variants: [
          'Ordenación ASC / DESC por columna, búsqueda local opcional y fila seleccionada.',
        ],
        density: [
          'compact 0.75 / standard 1.0 / spacious 1.15: el padding de celda escala vía tokens.',
        ],
        keys: [
          'Tab para recorrer filas y cabeceras; Enter / Espacio abre el cajón de detalle; Escape lo cierra.',
        ],
        mistakes: [
          'Olvidar propagar <code>stopPropagation</code> o ignorar clics en botones/enlaces internos de la fila.',
        ],
        compose: 'El cajón de detalle sigue los mismos tokens que Overlays',
      },
      en: {
        when: [
          'Standard operational tables (users, libraries, audit logs) with clickable rows opening a detail drawer or route.',
          'Consistent 10 / 25 / 50 / 100 rows-per-page pagination.',
        ],
        whenNot: [
          'Do not make rows clickable without keyboard support (<code>tabindex="0"</code>, Enter / Space).',
        ],
        variants: [
          'Per-column ASC / DESC sorting, optional local search, and active row highlight.',
        ],
        density: ['compact 0.75 / standard 1.0 / spacious 1.15: cell padding scales via tokens.'],
        keys: [
          'Tab across headers and rows; Enter / Space opens the detail drawer; Escape closes it.',
        ],
        mistakes: [
          'Triggering row navigation when the user clicks an inline button or input inside the row.',
        ],
        compose: 'Detail drawer shares the same elevation tokens as Overlays',
      },
      ca: {
        when: [
          'Taules estàndard d’operació (usuaris, biblioteques, auditoria) amb files clicables cap a calaix de detall o navegació.',
          'Paginació uniforme de 10 / 25 / 50 / 100 files per pàgina.',
        ],
        whenNot: [
          'No facis files clicables sense suport de teclat (<code>tabindex="0"</code>, Enter / Espai).',
        ],
        variants: ['Ordenació ASC / DESC per columna, cerca local opcional i fila seleccionada.'],
        density: [
          'compact 0.75 / standard 1.0 / spacious 1.15: el padding de cel·la escala via tokens.',
        ],
        keys: [
          'Tab per recórrer files i capçaleres; Enter / Espai obre el calaix de detall; Escape el tanca.',
        ],
        mistakes: ['Disparar la navegació de fila quan l’usuari prem un botó intern de la fila.'],
        compose: 'El calaix de detall comparteix tokens amb Overlays',
      },
    },
    'g-overlays': {
      tokens: [
        '.dropdown-menu',
        '.show',
        '.btn-sm',
        '--mr-z-dropdown',
        '--mr-z-drawer',
        '--mr-z-modal',
        '--mr-z-toast',
        '--mr-z-tooltip',
        '--mr-surface-overlay',
      ],
      compose: 'c-buttons',
      es: {
        when: [
          'Modal: decisión que bloquea el flujo. Offcanvas: inspector o detalle lateral. Dropdown: acciones rápidas. Toast: confirmación no bloqueante.',
        ],
        whenNot: [
          'No abras un modal desde otro modal.',
          'No uses toast para errores que requieren acción: usa alert con Reintentar.',
        ],
        variants: [
          'Toast éxito / info / aviso / error; dropdown con divisor y acción destructiva en rojo.',
        ],
        density: [
          'compact 0.75 / standard 1.0 / spacious 1.15: paddings de menús y toasts escalan; el orden de capas (<code>--mr-z-*</code>) no cambia.',
        ],
        keys: ['Escape cierra y devuelve el foco al elemento que abrió el overlay.'],
        mistakes: [
          'Olvidar devolver el foco al cerrar.',
          'Un z-index propio por encima de <code>--mr-z-modal</code>.',
        ],
        compose: 'Los botones de Controles abren estos overlays',
      },
      en: {
        when: [
          'Modal: a decision that blocks the flow. Offcanvas: side inspector or detail. Dropdown: quick actions. Toast: non-blocking confirmation.',
        ],
        whenNot: [
          'Do not open a modal from another modal.',
          'Do not use a toast for errors that need action: use an alert with Retry.',
        ],
        variants: [
          'Toast success / info / warning / error; dropdown with divider and a red destructive action.',
        ],
        density: [
          'compact 0.75 / standard 1.0 / spacious 1.15: menu and toast paddings scale; layer order (<code>--mr-z-*</code>) does not change.',
        ],
        keys: ['Escape closes and returns focus to the element that opened the overlay.'],
        mistakes: [
          'Forgetting to return focus on close.',
          'A custom z-index above <code>--mr-z-modal</code>.',
        ],
        compose: 'Buttons from Controls open these overlays',
      },
      ca: {
        when: [
          'Modal: decisió que bloqueja el flux. Offcanvas: inspector o detall lateral. Dropdown: accions ràpides. Toast: confirmació no bloquejant.',
        ],
        whenNot: [
          'No obris un modal des d’un altre modal.',
          'No usis toast per a errors que requereixen acció: usa alert amb Reintentar.',
        ],
        variants: [
          'Toast èxit / info / avís / error; dropdown amb divisor i acció destructiva en vermell.',
        ],
        density: [
          'compact 0.75 / standard 1.0 / spacious 1.15: els paddings de menús i toasts escalen; l’ordre de capes (<code>--mr-z-*</code>) no canvia.',
        ],
        keys: ['Escape tanca i retorna el focus a l’element que ha obert l’overlay.'],
        mistakes: [
          'Oblidar retornar el focus en tancar.',
          'Un z-index propi per sobre de <code>--mr-z-modal</code>.',
        ],
        compose: 'Els botons de Controls obren aquests overlays',
      },
    },
  };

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
      '<div class="d-flex flex-wrap align-items-center justify-content-center gap-2" data-code-ignore="1">' +
      '<button type="button" class="btn btn-primary btn-sm" data-ds-glitch-random="1">⚡ ' +
      esc(s.glitchRandom) +
      '</button>' +
      '<span class="badge rounded-pill border mr-mono" id="ds-glitch-readout" style="color:var(--mr-accent-secondary);border-color:var(--mr-border-strong)!important;background:var(--mr-surface);">' +
      esc(localState.glitchStatus || s.glitchIdle) +
      '</span>' +
      '</div>' +
      '</div>' +
      '<div data-code-ignore="1">' +
      effectGroupsHtml +
      '</div>';

    var swatchGroups = [
      {
        title: 'Brand & Focus',
        items: [
          { tok: '--mr-accent', label: 'Accent Primary' },
          { tok: '--mr-accent-soft', label: 'Accent Soft Tint' },
          { tok: '--mr-accent-border', label: 'Accent Border' },
          { tok: '--mr-accent-secondary', label: 'Accent Secondary' },
          { tok: '--mr-accent-secondary-soft', label: 'Secondary Soft' },
          { tok: '--mr-focus', label: 'Focus Ring' },
        ],
      },
      {
        title: 'Semantic Statuses',
        items: [
          { tok: '--mr-success', label: 'Success' },
          { tok: '--mr-success-soft', label: 'Success Soft' },
          { tok: '--mr-info', label: 'Info' },
          { tok: '--mr-info-soft', label: 'Info Soft' },
          { tok: '--mr-warn', label: 'Warning' },
          { tok: '--mr-warn-soft', label: 'Warning Soft' },
          { tok: '--mr-orange', label: 'Caution / Orange' },
          { tok: '--mr-error', label: 'Error / Danger' },
          { tok: '--mr-error-soft', label: 'Error Soft' },
        ],
      },
      {
        title: 'On-Colors (solid fill + ink pairing)',
        items: [
          { tok: '--mr-on-accent', bg: '--mr-accent', label: 'On Accent' },
          { tok: '--mr-on-success', bg: '--mr-success', label: 'On Success' },
          { tok: '--mr-on-info', bg: '--mr-info', label: 'On Info' },
          { tok: '--mr-on-warn', bg: '--mr-warn', label: 'On Warn' },
          { tok: '--mr-on-error', bg: '--mr-error', label: 'On Error' },
        ],
      },
      {
        title: 'Typography & Borders',
        items: [
          { tok: '--mr-text', label: 'Text Primary' },
          { tok: '--mr-text-muted', label: 'Text Muted' },
          { tok: '--mr-border', label: 'Border Hairline' },
          { tok: '--mr-border-strong', label: 'Border Strong' },
        ],
      },
      {
        title: 'Telemetry / Chart Series (--mr-chart-1..6)',
        items: [
          { tok: '--mr-chart-1', label: 'Chart 1 · Throughput' },
          { tok: '--mr-chart-2', label: 'Chart 2 · Read I/O' },
          { tok: '--mr-chart-3', label: 'Chart 3 · Metadata' },
          { tok: '--mr-chart-4', label: 'Chart 4 · Review' },
          { tok: '--mr-chart-5', label: 'Chart 5 · Caution' },
          { tok: '--mr-chart-6', label: 'Chart 6 · Blocked' },
        ],
      },
    ];
    var swatchHtml =
      swatchGroups
        .map(function (grp) {
          return (
            '<div class="mb-3">' +
            '<div class="mr-mono small text-secondary fw-semibold mb-2">' +
            esc(grp.title) +
            '</div>' +
            '<div class="swatch-grid">' +
            grp.items
              .map(function (sw) {
                var chipStyle = sw.bg
                  ? 'background:var(' +
                    sw.bg +
                    ');color:var(' +
                    sw.tok +
                    ');display:flex;align-items:center;justify-content:center;font-weight:700;'
                  : 'background:var(' + sw.tok + ');';
                return (
                  '<button type="button" class="swatch-btn" data-ds-copy-token="' +
                  sw.tok +
                  '">' +
                  '<span class="swatch-chip" style="' +
                  chipStyle +
                  '">' +
                  (sw.bg ? 'Aa' : '') +
                  '</span>' +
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
            '</div></div>'
          );
        })
        .join('') +
      '<div class="p-3 border rounded-1" style="background:var(--mr-surface-sunken);border-color:var(--mr-border);">' +
      '<div class="mr-mono small text-secondary mb-2">Mini live UI · Telemetry badges, focus ring &amp; chart series</div>' +
      '<div class="d-flex flex-wrap align-items-center gap-2">' +
      '<span class="badge mr-mono" style="background:var(--mr-accent);color:var(--mr-on-accent);">ONLINE</span>' +
      '<span class="badge mr-mono" style="background:var(--mr-success);color:var(--mr-on-success);">SYNCED</span>' +
      '<span class="badge mr-mono" style="background:var(--mr-info);color:var(--mr-on-info);">INDEXING</span>' +
      '<span class="badge mr-mono" style="background:var(--mr-warn);color:var(--mr-on-warn);">REVIEW</span>' +
      '<span class="badge mr-mono" style="background:var(--mr-orange);color:var(--mr-on-warn);">RETRY</span>' +
      '<span class="badge mr-mono" style="background:var(--mr-error);color:var(--mr-on-error);">BLOCKED</span>' +
      '<span class="px-2 py-1 rounded-1 mr-mono small" style="border:2px solid var(--mr-focus);color:var(--mr-text);">focus ring</span>' +
      '<span class="d-inline-flex align-items-center gap-1 ms-auto" aria-label="chart series dots">' +
      ['1', '2', '3', '4', '5', '6']
        .map(function (n) {
          return (
            '<span title="--mr-chart-' +
            n +
            '" style="width:10px;height:10px;border-radius:999px;display:inline-block;background:var(--mr-chart-' +
            n +
            ');"></span>'
          );
        })
        .join('') +
      '</span></div></div>';

    var surfaces = [
      { tok: '--mr-surface-sunken', step: '0 · Sunken', note: 'Code wells / inputs' },
      { tok: '--mr-bg', step: '1 · Canvas', note: 'Main page ground' },
      { tok: '--mr-surface', step: '2 · Surface', note: 'Cards / dialogs' },
      { tok: '--mr-surface-raised', step: '3 · Raised', note: 'Headers / hover rows' },
      { tok: '--mr-surface-overlay', step: '4 · Overlay', note: 'Popovers / menus' },
      { tok: '--mr-header-bg', step: 'Chrome · Header', note: 'Top bar background' },
      { tok: '--mr-sidebar-bg', step: 'Chrome · Sidebar', note: 'Left rail background' },
    ];
    var surfaceHtml =
      '<div class="surface-ladder mb-3">' +
      surfaces
        .map(function (sf) {
          return (
            '<button type="button" class="surface-step text-start" data-ds-copy-token="' +
            sf.tok +
            '" style="background:var(' +
            sf.tok +
            ');color:var(--mr-text);">' +
            '<strong class="mr-mono small">' +
            sf.step +
            '</strong>' +
            '<code class="small">' +
            sf.tok +
            '</code>' +
            '<span class="text-secondary small">' +
            sf.note +
            '</span>' +
            '</button>'
          );
        })
        .join('') +
      '</div>' +
      '<div class="d-flex flex-wrap gap-2 mb-3">' +
      '<span class="px-3 py-2 border rounded-1 mr-mono small" style="background:var(--mr-state-hover);">hover layer</span>' +
      '<span class="px-3 py-2 border rounded-1 mr-mono small" style="background:var(--mr-state-pressed);">pressed layer</span>' +
      '<span class="px-3 py-2 border rounded-1 mr-mono small" style="background:var(--mr-state-selected);color:var(--mr-accent);border-color:var(--mr-accent)!important;">selected layer</span>' +
      '<span class="px-3 py-2 border rounded-1 mr-mono small" style="opacity:var(--mr-state-disabled-opacity);">disabled (0.48)</span>' +
      '</div>' +
      '<div class="border rounded-1 overflow-hidden" style="border-color:var(--mr-border-strong)!important;background:var(--mr-bg);">' +
      '<div class="d-flex align-items-center justify-content-between px-3 py-2 border-bottom" style="background:var(--mr-header-bg);border-color:var(--mr-header-rule)!important;">' +
      '<span class="mr-mono small fw-semibold">header strip (--mr-header-bg)</span>' +
      '<span class="badge mr-mono" style="background:var(--mr-accent);color:var(--mr-on-accent);">telemetry badge</span>' +
      '</div>' +
      '<div class="d-flex flex-wrap">' +
      '<aside class="p-2 border-end mr-mono small" style="min-width:160px;background:var(--mr-sidebar-bg);border-color:var(--mr-border)!important;">' +
      '<div class="text-secondary mb-1">sidebar (--mr-sidebar-bg)</div>' +
      '<div class="px-2 py-1 rounded-1" style="background:var(--mr-state-selected);color:var(--mr-accent);">▸ Catalog</div>' +
      '<div class="px-2 py-1 text-secondary">· Jobs</div>' +
      '</aside>' +
      '<div class="flex-grow-1 p-3 d-grid gap-2">' +
      '<div class="p-2 border rounded-1" style="background:var(--mr-surface);border-color:var(--mr-border)!important;">' +
      '<div class="mr-mono small mb-1">card surface (--mr-surface)</div>' +
      '<div class="p-2 rounded-1 mr-mono small mb-2" style="background:var(--mr-surface-sunken);color:var(--mr-text-muted);">sunken code well (--mr-surface-sunken): //demo-nas/media</div>' +
      '<div class="px-2 py-1 rounded-1 mr-mono small d-flex justify-content-between" style="background:var(--mr-surface-raised);"><span>raised row (--mr-surface-raised)</span><span style="color:var(--mr-accent);">24.6 GiB</span></div>' +
      '</div>' +
      '<div class="p-2 border rounded-1 mr-mono small" style="background:var(--mr-surface-overlay);border-color:var(--mr-border-strong)!important;box-shadow:var(--mr-shadow-elevated);">' +
      'overlay popover (--mr-surface-overlay) · Quick Inspector' +
      '</div>' +
      '</div></div></div>';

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
            '%;background-color:var(' +
            c.tok +
            ');"></div></div>' +
            '</div>'
          );
        })
        .join('') +
      '</div>';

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

    var tokensTable =
      '<div class="table-responsive"><table class="table table-sm mr-mono mr-tabular">' +
      '<thead><tr><th>Token</th><th>Formula / Value</th><th>Category</th></tr></thead>' +
      '<tbody>' +
      '<tr><td>--density-scale</td><td>0.75 / 1.0 / 1.15</td><td>Scale contract (compact / standard / spacious)</td></tr>' +
      '<tr><td>--mr-minimum-target</td><td>24px</td><td>Ergonomics floor</td></tr>' +
      '<tr><td>--mr-space-1..12</td><td>calc(4..48px * var(--density-scale))</td><td>Spacing</td></tr>' +
      '<tr><td>--mr-radius-xs / sm / (base) / lg / xl</td><td>calc(3 / 5 / 8 / 10 / 14px * var(--density-scale))</td><td>Shape</td></tr>' +
      '<tr><td>--mr-z-header / dropdown / drawer</td><td>20 / 40 / 60</td><td>Z-Index</td></tr>' +
      '<tr><td>--mr-z-modal / toast / tooltip</td><td>100 / 200 / 1200</td><td>Z-Index</td></tr>' +
      '</tbody></table></div>';

    return (
      renderDocBlock(ctx, {
        id: 'f-glitch',
        title: s.glitchTitle,
        subtitle: s.glitchSub,
        html: glitchPreview,
      }) +
      renderDocBlock(ctx, {
        id: 'f-palette',
        title: s.paletteTitle,
        subtitle: s.paletteSub,
        html: swatchHtml,
      }) +
      renderDocBlock(ctx, {
        id: 'f-surfaces',
        title: s.surfaceTitle,
        subtitle: s.surfaceSub,
        html: surfaceHtml,
      }) +
      renderDocBlock(ctx, {
        id: 'f-charts',
        title: s.chartTitle,
        html: chartHtml,
      }) +
      renderDocBlock(ctx, {
        id: 'f-type',
        title: s.typeTitle,
        subtitle: s.typeSub,
        html: typeHtml,
      }) +
      renderDocBlock(ctx, {
        id: 'f-tokens',
        title: s.tokensTitle,
        html: tokensTable,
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

    var progressPreview =
      '<div class="mb-3">' +
      '<div class="mb-1 small mr-mono d-flex justify-content-between"><span>Scan progress</span><span class="mr-tabular" id="scan-pct">68%</span></div>' +
      '<div class="progress" role="progressbar" aria-label="Scan progress" aria-valuenow="68" aria-valuemin="0" aria-valuemax="100"><div class="progress-bar progress-bar-striped progress-bar-animated" id="scan-bar" style="width:68%"></div></div>' +
      '<button type="button" class="btn btn-outline-primary btn-sm mt-2" id="scan-sim">' +
      esc(s.simProgress) +
      '</button>' +
      '</div>' +
      '<div class="mb-3">' +
      '<div class="mb-1 small mr-mono d-flex justify-content-between"><span>Library by media type (stacked)</span><span class="mr-tabular">74%</span></div>' +
      '<div class="progress" role="progressbar" aria-label="Library by media type" aria-valuenow="74" aria-valuemin="0" aria-valuemax="100">' +
      '<div class="progress-bar" style="width:38%;background-color:var(--mr-chart-1)" title="Films"></div>' +
      '<div class="progress-bar" style="width:22%;background-color:var(--mr-chart-2)" title="Series"></div>' +
      '<div class="progress-bar" style="width:14%;background-color:var(--mr-chart-3)" title="Anime"></div>' +
      '</div>' +
      '<div class="d-flex flex-wrap gap-3 small mr-mono mt-1">' +
      '<span><span style="color:var(--mr-chart-1)">■</span> Films 38%</span>' +
      '<span><span style="color:var(--mr-chart-2)">■</span> Series 22%</span>' +
      '<span><span style="color:var(--mr-chart-3)">■</span> Anime 14%</span>' +
      '</div>' +
      '</div>' +
      '<div class="mb-3">' +
      '<div class="mb-1 small mr-mono">Waiting for first batch (indeterminate)</div>' +
      '<div class="progress" role="progressbar" aria-label="Waiting for first batch"><div class="progress-bar progress-bar-indeterminate"></div></div>' +
      '</div>' +
      '<div class="mr-meter">' +
      '<div class="mr-meter__track"><div class="mr-meter__fill" style="width:62%;--bar-color:var(--mr-chart-2)"></div></div>' +
      '<span class="mr-mono mr-tabular">62%</span>' +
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
      '<div class="d-flex flex-wrap align-items-center gap-3">' +
      '<div class="spinner-border spinner-border-sm text-primary" role="status"><span class="visually-hidden">Loading</span></div>' +
      '<div class="spinner-grow spinner-grow-sm text-info" role="status"><span class="visually-hidden">Live</span></div>' +
      '<div class="flex-grow-1" style="min-width:180px;"><span class="mr-skeleton mb-1" style="width:72%;"></span><span class="mr-skeleton" style="width:45%;"></span></div>' +
      '</div>';

    return (
      renderDocBlock(ctx, {
        id: 'c-buttons',
        title: s.btnTitle,
        html: btnPreview,
      }) +
      renderDocBlock(ctx, {
        id: 'c-inputs',
        title: s.inputTitle,
        html: inputPreview,
      }) +
      renderDocBlock(ctx, {
        id: 'c-selects',
        title: s.selectTitle,
        html: selectPreview,
      }) +
      renderDocBlock(ctx, {
        id: 'c-nav',
        title: s.navTitle,
        html: navPreview,
      }) +
      renderDocBlock(ctx, {
        id: 'c-progress',
        title: s.progressTitle,
        html: progressPreview,
      }) +
      renderDocBlock(ctx, {
        id: 'c-feedback',
        title: s.feedbackTitle,
        html: feedbackPreview,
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
      ['dark', 'dark-gray', 'light', 'light-gray', 'system']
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
      ['compact', 'standard', 'spacious']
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

    return (
      renderDocBlock(ctx, {
        id: 'fm-1',
        title: s.form1Title,
        subtitle: s.form1Sub,
        html: f1Preview,
      }) +
      renderDocBlock(ctx, {
        id: 'fm-2',
        title: s.form2Title,
        subtitle: s.form2Sub,
        html: f2Preview,
      }) +
      renderDocBlock(ctx, {
        id: 'fm-3',
        title: s.form3Title,
        subtitle: s.form3Sub,
        html: f3Preview,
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

    var datagridPreview =
      '<div class="mr-dg">' +
      '<div class="mr-dg__wrap"><table class="mr-dg__table">' +
      '<thead><tr><th>Account ▲</th><th>Role ↕</th><th>Status ↕</th></tr></thead>' +
      '<tbody>' +
      '<tr class="mr-dg__row--clickable" tabindex="0" data-dg-demo-row="Alex Rivera|admin-ops|Active">' +
      '<td>Alex Rivera <span class="text-secondary small d-block mr-mono">alex.rivera@movierecord.test</span></td>' +
      '<td><span class="mr-mono small">admin-ops</span></td>' +
      '<td><span class="status-pill status--success">Active</span></td>' +
      '</tr>' +
      '<tr class="mr-dg__row--clickable" tabindex="0" data-dg-demo-row="Clara Vidal|curator|Active">' +
      '<td>Clara Vidal <span class="text-secondary small d-block mr-mono">clara.vidal@movierecord.test</span></td>' +
      '<td><span class="mr-mono small">curator</span></td>' +
      '<td><span class="status-pill status--success">Active</span></td>' +
      '</tr>' +
      '</tbody></table></div>' +
      '<div id="ds-dg-detail-note" class="mr-mono small text-secondary p-2 mt-2 border rounded-1" style="background:var(--mr-surface-sunken);">Click any row (or press Enter) to preview the detail drawer note.</div>' +
      '<div class="mr-dg__footer mt-2">' +
      '<label class="mr-dg__pagesize small">Rows:<select class="form-select form-select-sm" style="width:auto;" aria-label="Rows per page">' +
      '<option value="10">10</option><option value="25" selected>25</option><option value="50">50</option><option value="100">100</option>' +
      '</select></label>' +
      '<div class="mr-dg__pager small mr-mono">' +
      '<button type="button" class="btn btn-sm btn-outline-secondary" disabled>Prev</button>' +
      '<span>Page 1 of 1</span>' +
      '<button type="button" class="btn btn-sm btn-outline-secondary" disabled>Next</button>' +
      '</div></div></div>';

    return (
      renderDocBlock(ctx, {
        id: 'g-grid',
        title: s.gridTitle,
        subtitle: s.gridSub,
        html: stateBar + filterBar + bulkBar + tableContent,
      }) +
      renderDocBlock(ctx, {
        id: 'c-datagrid',
        title: s.datagridTitle,
        subtitle: s.datagridSub,
        html: datagridPreview,
      }) +
      renderDocBlock(ctx, {
        id: 'g-overlays',
        title: s.overlaysTitle,
        html: overlaysPreview,
      }) +
      renderDocBlock(ctx, {
        id: 'c-optimus',
        title: 'Optimus UI (propuestos)',
        subtitle: 'Splitter, Timeline, PickList, Knob, Rating, Fieldset y Toolbar',
        html:
          '<div class="d-grid gap-3">' +
          '<div id="opt-splitter" class="d-grid" style="grid-template-columns:1fr 6px 1fr;gap:4px;border:1px solid var(--mr-border);border-radius:var(--mr-radius-sm);overflow:hidden;">' +
          '<div class="p-2" style="background:var(--mr-surface-raised);font-size:var(--mr-font-xs);"><strong>Splitter · Panel A</strong><div class="text-secondary">Explorador</div></div>' +
          '<div style="background:var(--mr-border-strong);"></div>' +
          '<div class="p-2" style="background:var(--mr-surface-sunken);font-size:var(--mr-font-xs);"><strong>Panel B</strong><div class="text-secondary">Preview Drawer</div></div>' +
          '</div>' +
          '<div id="opt-timeline" class="d-grid gap-1" style="border-left:2px solid var(--mr-accent);padding-left:12px;font-size:var(--mr-font-xs);">' +
          '<div><strong>01 · Discovery</strong> — OK</div>' +
          '<div><strong>02 · Scan</strong> — 64%</div>' +
          '<div><strong>03 · Publish</strong> — Pendiente</div>' +
          '</div>' +
          '<div id="opt-picklist" class="d-grid" style="grid-template-columns:1fr auto 1fr;gap:8px;align-items:center;font-size:var(--mr-font-xs);">' +
          '<div class="p-2" style="border:1px solid var(--mr-border);border-radius:var(--mr-radius-sm);background:var(--mr-surface-sunken);">Invitado · Anime</div>' +
          '<span class="mr-mono">⇄</span>' +
          '<div class="p-2" style="border:1px solid var(--mr-accent-border);border-radius:var(--mr-radius-sm);background:var(--mr-accent-soft);">Familia · Infantil</div>' +
          '</div>' +
          '<div id="opt-knob" class="d-flex align-items-center gap-3" style="font-size:var(--mr-font-xs);">' +
          '<svg viewBox="0 0 64 64" width="56" height="56" aria-hidden="true"><circle cx="32" cy="32" r="26" fill="none" stroke="var(--mr-border)" stroke-width="6"/><circle cx="32" cy="32" r="26" fill="none" stroke="var(--mr-accent)" stroke-width="6" stroke-dasharray="108 163" stroke-linecap="round" transform="rotate(-90 32 32)"/><text x="32" y="36" text-anchor="middle" fill="var(--mr-text)" font-size="13" font-family="var(--mr-font-mono)">66%</text></svg>' +
          '<div><strong>Knob</strong><div class="text-secondary">CPU / RAM / Cuota de disco</div></div>' +
          '</div>' +
          '<div id="opt-rating" class="d-flex align-items-center gap-2" style="font-size:var(--mr-font-md);color:var(--mr-warn);">' +
          '<span>★★★★☆</span><span class="small text-secondary mr-mono">4 / 5 · Rating</span>' +
          '</div>' +
          '<fieldset id="opt-fieldset" style="border:1px solid var(--mr-border);border-radius:var(--mr-radius-sm);padding:8px 12px;background:var(--mr-surface-raised);">' +
          '<legend style="font-size:var(--mr-font-xs);font-family:var(--mr-font-mono);color:var(--mr-accent-secondary);margin:0;">Fieldset</legend>' +
          '<div class="small text-secondary">Contenedor agrupado colapsable para filtros avanzados.</div>' +
          '</fieldset>' +
          '<div id="opt-toolbar" class="d-flex flex-wrap justify-content-between align-items-center gap-2 p-2" style="border:1px solid var(--mr-border);border-radius:var(--mr-radius-sm);background:var(--mr-surface-raised);">' +
          '<button type="button" class="btn btn-sm btn-primary">+ Nuevo</button>' +
          '<span class="small text-secondary mr-mono">Toolbar · start / center / end</span>' +
          '<button type="button" class="btn btn-sm btn-outline-secondary">Exportar</button>' +
          '</div>' +
          '</div>',
      })
    );
  }

  function renderSidebar(ctx, activeHash) {
    var s = S(ctx);
    var l = langOf(ctx);
    var query = (localState.sidebarQuery || '').trim().toLowerCase();
    var html =
      '<aside class="mr-ds-sidebar" aria-label="Design System components">' +
      '<input type="search" class="mr-ds-sidebar__search" data-ds-sidebar-search="1" ' +
      'value="' +
      esc(localState.sidebarQuery || '') +
      '" placeholder="' +
      esc(s.sidebarSearch) +
      '" aria-label="' +
      esc(s.sidebarSearch) +
      '" />';
    var totalShown = 0;
    SIDEBAR_GROUPS.forEach(function (grp) {
      var groupLabel = grp.label[l] || grp.label.es;
      var items = grp.items.filter(function (it) {
        if (!query) return true;
        return (
          it.label.toLowerCase().indexOf(query) !== -1 ||
          groupLabel.toLowerCase().indexOf(query) !== -1
        );
      });
      if (!items.length) return;
      totalShown += items.length;
      html +=
        '<div><h3 class="mr-ds-sidebar__group-title">' +
        esc(groupLabel) +
        '</h3><ul class="mr-ds-sidebar__list">' +
        items
          .map(function (it) {
            var isActive = activeHash === it.hash;
            return (
              '<li><a class="mr-ds-sidebar__link' +
              (isActive ? ' is-active' : '') +
              '" href="#' +
              esc(it.hash) +
              '" data-ds-nav-id="' +
              esc(it.id) +
              '" data-ds-nav-hash="' +
              esc(it.hash) +
              '">' +
              esc(it.label) +
              '</a></li>'
            );
          })
          .join('') +
        '</ul></div>';
    });
    if (!totalShown) {
      html += '<p class="small text-secondary mb-0">' + esc(s.sidebarEmpty) + '</p>';
    }
    html += '</aside>';
    return html;
  }

  function render(ctx) {
    var s = S(ctx);
    cardRegistry = {};
    codeStore = {};
    var activeTab = (ctx && ctx.state && ctx.state.dsTab) || 'foundations';
    var activeHash = (location.hash || '').replace(/^#/, '');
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
      '<div class="mr-ds-layout">' +
      renderSidebar(ctx, activeHash) +
      '<div id="ds-showroom-body">' +
      content +
      '</div>' +
      '</div>'
    );
  }

  var simCancel = null;

  /* Console-only self-check: displayed code must equal the serialized preview markup. */
  var selfCheckAll = false;
  function runSelfCheck(root, ctx) {
    if (!selfCheckAll) {
      // Build every card once (strings only) so all tabs are checked, not just the visible one.
      selfCheckAll = true;
      [renderFoundations, renderControls, renderForms, renderGrids].forEach(function (fn) {
        fn(ctx);
      });
    }
    Object.keys(cardRegistry).forEach(function (id) {
      var card = cardRegistry[id];
      if (!codeMatchesMarkup(card.html, card.code)) {
        console.warn('[ds-showroom] self-check: code differs from preview markup in ' + id);
      }
    });
    root.querySelectorAll('[data-ds-code$=":html"]').forEach(function (el) {
      var id = el.getAttribute('data-ds-code').replace(/:html$/, '');
      if (cardRegistry[id] && el.textContent !== cardRegistry[id].code) {
        console.warn('[ds-showroom] self-check: rendered code text differs in ' + id);
      }
    });
  }

  function rerender(root, ctx) {
    if (!root) return;
    root.innerHTML = render(ctx);
    bind(root, ctx);
  }

  function bind(root, ctx) {
    if (!root) return;

    // Secondary sticky sidebar search filter
    var sidebarSearch = root.querySelector('[data-ds-sidebar-search]');
    if (sidebarSearch) {
      sidebarSearch.addEventListener('input', function () {
        localState.sidebarQuery = sidebarSearch.value || '';
        var pos = sidebarSearch.selectionStart || 0;
        rerender(root, ctx);
        var nextInput = root.querySelector('[data-ds-sidebar-search]');
        if (nextInput) {
          nextInput.focus();
          try {
            nextInput.setSelectionRange(pos, pos);
          } catch (e) {}
        }
      });
    }

    // Secondary sticky sidebar #hash deep-links
    root.querySelectorAll('[data-ds-nav-id]').forEach(function (link) {
      link.addEventListener('click', function (ev) {
        ev.preventDefault();
        var cardId = link.getAttribute('data-ds-nav-id');
        var hash = link.getAttribute('data-ds-nav-hash') || cardId;
        var targetTab = tabOfCard(cardId);
        if (ctx && ctx.state) ctx.state.dsTab = targetTab;
        if (window.history && window.history.replaceState) {
          window.history.replaceState(null, '', '#' + hash);
        } else {
          location.hash = '#' + hash;
        }
        rerender(root, ctx);
        var cardEl = root.querySelector('[data-doc-id="' + cardId + '"]');
        if (cardEl && typeof cardEl.scrollIntoView === 'function') {
          cardEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    });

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

    // Copy a code block: copies exactly what is displayed (the <code> text content)
    root.querySelectorAll('[data-ds-copy-code]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var key = btn.getAttribute('data-ds-copy-code');
        safeCopy(ctx, codeStore[key] || '', btn);
      });
    });

    // Fill code blocks via textContent (never innerHTML) so markup is shown escaped
    root.querySelectorAll('[data-ds-code]').forEach(function (el) {
      el.textContent = codeStore[el.getAttribute('data-ds-code')] || '';
    });
    runSelfCheck(root, ctx);

    // Cross-links between cards ("Ejemplo de composición")
    root.querySelectorAll('[data-ds-goto]').forEach(function (a) {
      a.addEventListener('click', function (e) {
        e.preventDefault();
        var target = a.getAttribute('data-ds-goto');
        if (ctx && ctx.state) ctx.state.dsTab = tabOfCard(target);
        localState.docTabs[target] = 'preview';
        rerender(root, ctx);
        var card = root.querySelector('[data-doc-id="' + target + '"]');
        if (card && card.scrollIntoView) card.scrollIntoView({ block: 'start' });
      });
    });

    // Progress simulation (requestAnimationFrame)
    if (simCancel) simCancel();
    simCancel = null;
    var simBtn = root.querySelector('#scan-sim');
    if (simBtn) {
      simBtn.addEventListener('click', function () {
        if (simCancel) simCancel();
        simCancel = simulateProgress(
          root.querySelector('#scan-bar'),
          root.querySelector('#scan-pct'),
          simBtn,
          6000,
        );
      });
    }

    // Copy color token / computed hex
    root.querySelectorAll('[data-ds-copy-token]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var tok = btn.getAttribute('data-ds-copy-token');
        var val = readToken(tok);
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

    // DataGrid living-doc clickable rows demo
    var dgNote = root.querySelector('#ds-dg-detail-note');
    root.querySelectorAll('[data-dg-demo-row]').forEach(function (tr) {
      var activate = function () {
        root.querySelectorAll('[data-dg-demo-row]').forEach(function (r) {
          r.classList.toggle('mr-dg__row--selected', r === tr);
        });
        var parts = (tr.getAttribute('data-dg-demo-row') || '').split('|');
        if (dgNote) {
          dgNote.textContent =
            'Detail drawer → ' +
            (parts[0] || '') +
            ' · role=' +
            (parts[1] || '') +
            ' · status=' +
            (parts[2] || '');
        }
      };
      tr.addEventListener('click', activate);
      tr.addEventListener('keydown', function (ev) {
        if (ev.key === 'Enter' || ev.key === ' ') {
          ev.preventDefault();
          activate();
        }
      });
    });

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
        toggleDropdown(ddToggle, ddMenu);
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
