(function () {
  'use strict';
  var NS = (window.__MR_DS__ = window.__MR_DS__ || {});

  var THEMES = [
    { id: 'dark', label: 'Dark (MovieRecord)' },
    { id: 'light', label: 'Light' },
    { id: 'system', label: 'System' },
    { id: 'neutral-dark', label: 'Neutral Dark' },
    { id: 'neutral-light', label: 'Neutral Light' },
    { id: 'light-atelier', label: 'Atelier (light-atelier)' },
    { id: 'office-daylight', label: 'Workspace (office-daylight)' },
    { id: 'nordic-paper', label: 'Nordic Paper (nordic-paper)' },
    { id: 'swiss-grid', label: 'Swiss Grid (swiss-grid)' },
    { id: 'slate-dusk', label: 'Slate Dusk (slate-dusk)' },
  ];

  var STRINGS = {
    es: {
      portalTitle: 'Design System · MovieRecord v1.0b',
      portalSub: 'Portal por componente · MovieRecord × MovieRecord (proto 6.9)',
      overview: 'Overview / Showcase',
      overviewSub:
        'Galería visual de componentes agrupados por familia. Haz clic en cualquier tarjeta para abrir su documentación viva.',
      backShowcase: '← Showcase',
      searchPlaceholder: 'Filtrar componentes…',
      searchEmpty: 'Sin coincidencias.',
      tabPreview: 'Vista previa',
      tabHtml: 'HTML',
      tabJs: 'JS API',
      copy: 'Copiar',
      copied: 'Copiado',
      stageTitle: 'Variantes y estados (en vivo)',
      apiTitle: 'Opciones / Props y Eventos',
      usageTitle: 'Guía de uso',
      colName: 'Prop / Evento',
      colKind: 'Clase',
      colType: 'Tipo',
      colDefault: 'Defecto',
      colDesc: 'Descripción',
      themeSwitcher: 'Tema activo (7 temas · incluye Atelier y Workspace)',
      openThemeStudio: 'Abrir Editor de temas →',
      statusStable: 'Estable',
      statusProto: 'Prototipo',
      statusLive: 'Interactivo',
      componentsCount: function (n) {
        return n + ' componentes';
      },
      bcRoot: 'Design System',
    },
    en: {
      portalTitle: 'Design System · MovieRecord v1.0b',
      portalSub: 'Per-component portal · MovieRecord × MovieRecord (proto 6.9)',
      overview: 'Overview / Showcase',
      overviewSub:
        'Visual gallery grouped by family. Click any card to open its live documentation page.',
      backShowcase: '← Showcase',
      searchPlaceholder: 'Filter components…',
      searchEmpty: 'No matches.',
      tabPreview: 'Preview',
      tabHtml: 'HTML',
      tabJs: 'JS API',
      copy: 'Copy',
      copied: 'Copied',
      stageTitle: 'Variants & States (live)',
      apiTitle: 'Options / Props & Events API',
      usageTitle: 'Usage guidelines',
      colName: 'Prop / Event',
      colKind: 'Kind',
      colType: 'Type',
      colDefault: 'Default',
      colDesc: 'Description',
      themeSwitcher: 'Active theme (7 themes · incl. Atelier & Workspace)',
      openThemeStudio: 'Open Theme Studio →',
      statusStable: 'Stable',
      statusProto: 'Prototype',
      statusLive: 'Interactive',
      componentsCount: function (n) {
        return n + ' components';
      },
      bcRoot: 'Design System',
    },
    ca: {
      portalTitle: 'Design System · MovieRecord v1.0b',
      portalSub: 'Portal per component · MovieRecord × MovieRecord (proto 6.9)',
      overview: 'Overview / Showcase',
      overviewSub:
        'Galeria visual agrupada per família. Fes clic a qualsevol targeta per obrir la seva documentació viva.',
      backShowcase: '← Showcase',
      searchPlaceholder: 'Filtrar components…',
      searchEmpty: 'Sense coincidències.',
      tabPreview: 'Vista prèvia',
      tabHtml: 'HTML',
      tabJs: 'JS API',
      copy: 'Copiar',
      copied: 'Copiat',
      stageTitle: 'Variants i estats (en viu)',
      apiTitle: 'Opcions / Props i Esdeveniments',
      usageTitle: 'Guia d’ús',
      colName: 'Prop / Esdeveniment',
      colKind: 'Classe',
      colType: 'Tipus',
      colDefault: 'Defecte',
      colDesc: 'Descripció',
      themeSwitcher: 'Tema actiu (7 temes · inclou Atelier i Workspace)',
      openThemeStudio: 'Obrir Editor de temes →',
      statusStable: 'Estable',
      statusProto: 'Prototip',
      statusLive: 'Interactiu',
      componentsCount: function (n) {
        return n + ' components';
      },
      bcRoot: 'Design System',
    },
  };

  var FAMILIES = [
    {
      id: 'foundations',
      label: { es: 'Fundamentos', en: 'Foundations', ca: 'Fonaments' },
      items: [
        {
          slug: 'glitch-logo',
          title: 'Glitch Logo',
          status: 'live',
          desc: {
            es: 'Logo ribbon SVG vivo con efectos MovieRecord.',
            en: 'Live SVG ribbon logo with MovieRecord effects.',
            ca: 'Logo ribbon SVG viu amb efectes MovieRecord.',
          },
        },
        {
          slug: 'palette',
          title: 'Palette & Themes',
          status: 'stable',
          desc: {
            es: 'Paleta semántica y 10 temas incluyendo Nordic Paper, Swiss Grid y Slate Dusk.',
            en: 'Semantic palette and 10 themes including Nordic Paper, Swiss Grid and Slate Dusk.',
            ca: 'Paleta semàntica i 10 temes incloent Nordic Paper, Swiss Grid i Slate Dusk.',
          },
        },
        {
          slug: 'surfaces',
          title: 'Surfaces',
          status: 'stable',
          desc: {
            es: 'Escalera de superficies de 5 niveles y capas de estado.',
            en: '5-step surface ladder and interactive state layers.',
            ca: 'Escala de superfícies de 5 nivells i capes d’estat.',
          },
        },
        {
          slug: 'typography',
          title: 'Typography',
          status: 'stable',
          desc: {
            es: 'Allerta Stencil, Cascadia Code y system-ui.',
            en: 'Allerta Stencil, Cascadia Code and system-ui.',
            ca: 'Allerta Stencil, Cascadia Code i system-ui.',
          },
        },
        {
          slug: 'spacing-density',
          title: 'Spacing & Density',
          status: 'stable',
          desc: {
            es: 'Escala proporcional compact / standard / spacious.',
            en: 'Proportional compact / standard / spacious scale.',
            ca: 'Escala proporcional compact / standard / spacious.',
          },
        },
        {
          slug: 'charts',
          title: 'Charts',
          status: 'proto',
          desc: {
            es: 'Serie cromática --mr-chart-1..6 para telemetría.',
            en: '--mr-chart-1..6 telemetry color series.',
            ca: 'Sèrie cromàtica --mr-chart-1..6 per a telemetria.',
          },
        },
        {
          slug: 'icons',
          title: 'Icons',
          status: 'stable',
          desc: {
            es: 'Conjunto de iconos vectoriales locales.',
            en: 'Local vector icon set.',
            ca: 'Conjunt d’icones vectorials locals.',
          },
        },
        {
          slug: 'tokens-matrix',
          title: 'Tokens Matrix',
          status: 'stable',
          desc: {
            es: 'Referencia de radios, sombras y z-index.',
            en: 'Radii, shadows and z-index reference.',
            ca: 'Referència de radis, ombres i z-index.',
          },
        },
      ],
    },
    {
      id: 'forms',
      label: { es: 'Formularios', en: 'Forms', ca: 'Formularis' },
      items: [
        {
          slug: 'buttons',
          title: 'Buttons',
          status: 'stable',
          desc: {
            es: 'Sólidos, outline, ghost, tamaños y estados.',
            en: 'Solid, outline, ghost, sizes and states.',
            ca: 'Sòlids, outline, ghost, mides i estats.',
          },
        },
        {
          slug: 'inputs',
          title: 'Inputs',
          status: 'stable',
          desc: {
            es: 'Campos de texto, grupos y validación en línea.',
            en: 'Text fields, input groups and inline validation.',
            ca: 'Camps de text, grups i validació en línia.',
          },
        },
        {
          slug: 'selects',
          title: 'Selects',
          status: 'live',
          desc: {
            es: 'Selectores simples, clearable, filtrables, tamaños sm/md y estados.',
            en: 'Single selects, clearable, filterable, sm/md sizes and states.',
            ca: 'Selectors simples, clearable, filtrables, mides sm/md i estats.',
          },
        },
        {
          slug: 'multi-select',
          title: 'MultiSelect',
          status: 'live',
          desc: {
            es: 'Selección múltiple estricta desde lista cerrada con filtro y +N chips.',
            en: 'Strict multi-selection from closed options with filter and +N chips.',
            ca: 'Selecció múltiple estricta des de llista tancada amb filtre i +N xips.',
          },
        },
        {
          slug: 'tag-picker',
          title: 'InputTags / Tag Picker',
          status: 'live',
          desc: {
            es: 'Chips removibles con opción de crear nuevas etiquetas o entradas de maestro.',
            en: 'Removable chips with optional inline creation or master-table entries.',
            ca: 'Xips removibles amb opció de crear noves etiquetes o entrades de mestre.',
          },
        },
        {
          slug: 'filter-bar',
          title: 'Filter Bar',
          status: 'live',
          desc: {
            es: 'Barra combinada de búsqueda, filtros y reseteo.',
            en: 'Combined search, facet filter and reset bar.',
            ca: 'Barra combinada de cerca, filtres i reinici.',
          },
        },
        {
          slug: 'time-range-picker',
          title: 'Time Range Picker',
          status: 'proto',
          desc: {
            es: 'Rango temporal compacto para logs y auditoría.',
            en: 'Compact time range picker for logs and audit.',
            ca: 'Rang temporal compacte per a logs i auditoria.',
          },
        },
        {
          slug: 'folder-tree-picker',
          title: 'Folder Tree Picker',
          status: 'proto',
          desc: {
            es: 'Selector jerárquico de carpetas sintéticas.',
            en: 'Hierarchical synthetic folder picker.',
            ca: 'Selector jeràrquic de carpetes sintètiques.',
          },
        },
        {
          slug: 'rating-knob',
          title: 'Rating & Knob',
          status: 'proto',
          desc: {
            es: 'Controles de valoración y perilla numérica.',
            en: 'Rating controls and numeric knob.',
            ca: 'Controls de valoració i control numèric.',
          },
        },
        {
          slug: 'form-patterns',
          title: 'Form Patterns',
          status: 'stable',
          desc: {
            es: 'Patrones de validación y errores RFC 9457.',
            en: 'Validation patterns and RFC 9457 errors.',
            ca: 'Patrons de validació i errors RFC 9457.',
          },
        },
      ],
    },
    {
      id: 'data',
      label: { es: 'Datos', en: 'Data', ca: 'Dades' },
      items: [
        {
          slug: 'data-grid',
          title: 'Data Grid',
          status: 'live',
          desc: {
            es: 'Tabla paginada 0-based wire / 1-based UI.',
            en: 'Paginated grid with 0-based wire / 1-based UI.',
            ca: 'Taula paginada 0-based wire / 1-based UI.',
          },
        },
        {
          slug: 'tree-table',
          title: 'Tree Table',
          status: 'proto',
          desc: {
            es: 'Vista tabular expandible por jerarquía.',
            en: 'Expandable hierarchical table view.',
            ca: 'Vista tabular expandible per jerarquia.',
          },
        },
        {
          slug: 'selectable-explorer',
          title: 'Selectable Explorer',
          status: 'live',
          desc: {
            es: 'Explorador de tarjetas con selección múltiple.',
            en: 'Card explorer with multi-select support.',
            ca: 'Explorador de targetes amb selecció múltiple.',
          },
        },
        {
          slug: 'pagination',
          title: 'Pagination',
          status: 'stable',
          desc: {
            es: 'Controles de página y tamaño 10/25/50/100.',
            en: 'Page controls and 10/25/50/100 page size.',
            ca: 'Controls de pàgina i mida 10/25/50/100.',
          },
        },
        {
          slug: 'picklist',
          title: 'PickList',
          status: 'proto',
          desc: {
            es: 'Transferencia entre lista origen y destino.',
            en: 'Dual-list transfer between source and target.',
            ca: 'Transferència entre llista origen i destí.',
          },
        },
        {
          slug: 'timeline',
          title: 'Timeline',
          status: 'stable',
          desc: {
            es: 'Secuencia cronológica de trabajos y revisiones.',
            en: 'Chronological job and revision timeline.',
            ca: 'Seqüència cronològica de treballs i revisions.',
          },
        },
        {
          slug: 'badges-pills',
          title: 'Badges & Pills',
          status: 'stable',
          desc: {
            es: 'Indicadores semánticos de estado y origen.',
            en: 'Semantic status and origin indicators.',
            ca: 'Indicadors semàntics d’estat i origen.',
          },
        },
      ],
    },
    {
      id: 'navigation',
      label: {
        es: 'Navegación y Contenedores',
        en: 'Navigation & Containers',
        ca: 'Navegació i Contenidors',
      },
      items: [
        {
          slug: 'shell-header',
          title: 'Shell Header',
          status: 'stable',
          desc: {
            es: 'Cabecera configurable tall (88px) / short (54px).',
            en: 'Configurable tall (88px) / short (54px) header.',
            ca: 'Capçalera configurable tall (88px) / short (54px).',
          },
        },
        {
          slug: 'sidebar-tooltips',
          title: 'Sidebar & Tooltips',
          status: 'stable',
          desc: {
            es: 'Menú lateral colapsable con tooltips en modo compacto.',
            en: 'Collapsible sidebar with tooltips in compact mode.',
            ca: 'Menú lateral col·lapsable amb tooltips.',
          },
        },
        {
          slug: 'breadcrumbs',
          title: 'Breadcrumbs',
          status: 'stable',
          desc: {
            es: 'Ruta contextual sincronizada con el hash activo.',
            en: 'Contextual trail synced with active hash.',
            ca: 'Ruta contextual sincronitzada amb el hash.',
          },
        },
        {
          slug: 'tabs',
          title: 'Tabs',
          status: 'stable',
          desc: {
            es: 'Pestañas accesibles con aria-selected.',
            en: 'Accessible tabs with aria-selected.',
            ca: 'Pestanyes accessibles amb aria-selected.',
          },
        },
        {
          slug: 'stepper',
          title: 'Stepper',
          status: 'proto',
          desc: {
            es: 'Flujo guiado paso a paso para asistentes.',
            en: 'Guided step-by-step wizard indicator.',
            ca: 'Flux guiat pas a pas per a assistents.',
          },
        },
        {
          slug: 'accordion-fieldset',
          title: 'Accordion & Fieldset',
          status: 'stable',
          desc: {
            es: 'Contenedores desplegables basados en <details>.',
            en: 'Collapsible containers powered by <details>.',
            ca: 'Contenidors desplegables basats en <details>.',
          },
        },
        {
          slug: 'splitter-toolbar',
          title: 'Splitter & Toolbar',
          status: 'proto',
          desc: {
            es: 'Barra de herramientas y paneles divididos.',
            en: 'Action toolbar and split panel layout.',
            ca: 'Barra d’eines i panells dividits.',
          },
        },
      ],
    },
    {
      id: 'overlays',
      label: { es: 'Overlays y Feedback', en: 'Overlays & Feedback', ca: 'Overlays i Feedback' },
      items: [
        {
          slug: 'modals',
          title: 'Modals',
          status: 'live',
          desc: {
            es: 'Diálogos nativos <dialog> con backdrop tokenizado.',
            en: 'Native <dialog> modals with tokenized backdrop.',
            ca: 'Diàlegs natius <dialog> amb backdrop tokenitzat.',
          },
        },
        {
          slug: 'preview-drawer',
          title: 'Preview Drawer',
          status: 'live',
          desc: {
            es: 'Panel lateral offcanvas para inspección rápida.',
            en: 'Offcanvas drawer for quick asset inspection.',
            ca: 'Panell lateral offcanvas per a inspecció ràpida.',
          },
        },
        {
          slug: 'toasts-alerts',
          title: 'Toasts & Alerts',
          status: 'live',
          desc: {
            es: 'Notificaciones efímeras y alertas persistentes.',
            en: 'Ephemeral toasts and persistent alerts.',
            ca: 'Notificacions efímeres i alertes persistents.',
          },
        },
        {
          slug: 'progress-meter',
          title: 'Progress & Meter',
          status: 'live',
          desc: {
            es: 'Barras de progreso rayadas y simulación 0→100%.',
            en: 'Striped progress bars and 0→100% simulation.',
            ca: 'Barres de progrés i simulació 0→100%.',
          },
        },
        {
          slug: 'triple-confirm',
          title: 'Triple Confirm',
          status: 'proto',
          desc: {
            es: 'Confirmación reforzada para acciones destructivas.',
            en: 'Reinforced confirmation for destructive actions.',
            ca: 'Confirmació reforçada per a accions destructives.',
          },
        },
        {
          slug: 'ui-state-simulator',
          title: 'UI State Simulator',
          status: 'live',
          desc: {
            es: 'Simulador de estados loading, empty, error y offline.',
            en: 'Simulator for loading, empty, error and offline states.',
            ca: 'Simulador d’estats loading, empty, error i offline.',
          },
        },
      ],
    },
  ];

  NS.THEMES = THEMES;
  NS.STRINGS = STRINGS;
  NS.FAMILIES = FAMILIES;
})();
