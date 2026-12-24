/* MovieRecord v1.0b — Master Data Manager (Admin)
 * - Top-level tabs show parent masters only: Content Types and Access Groups
 * - Game Consoles is reached via Content Types -> Games (folder icon / chevron)
 * - Dedicated secondary breadcrumb bar for the parent -> child master tree
 * - Clicking a row opens the modal editor (Previous / Next traversal preserved)
 * - Clicking directly on editable cell content activates inline editing
 * - Icon-only row actions via MovieRecordIcons
 * Localized es/en/ca, --mr-* tokens only, strict textContent / safe DOM.
 */
(function () {
  'use strict';

  const STORAGE_KEY = 'mr.proto.masters';
  const PAGE_SIZES = [10, 25, 50, 100];

  const DEFAULT_DATA = {
    contentTypes: [
      {
        id: 'ct-movie',
        code: 'MOVIE',
        name: 'Películas',
        description: 'Largometrajes y cine de ficción o animación.',
        active: true,
        childMaster: null,
      },
      {
        id: 'ct-series',
        code: 'SERIES',
        name: 'Series',
        description: 'Series episódicas organizadas por temporadas.',
        active: true,
        childMaster: null,
      },
      {
        id: 'ct-anime',
        code: 'ANIME',
        name: 'Anime',
        description: 'Animación japonesa, OVAs y películas asociadas.',
        active: true,
        childMaster: null,
      },
      {
        id: 'ct-game',
        code: 'GAME',
        name: 'Juegos',
        description: 'ROMs y copias de seguridad retro/actuales por consola.',
        active: true,
        childMaster: 'consoles',
      },
      {
        id: 'ct-audio',
        code: 'AUDIO',
        name: 'Audio',
        description: 'Bandas sonoras, álbumes FLAC/MP3 y audiolibros.',
        active: true,
        childMaster: null,
      },
    ],
    consoles: [
      {
        id: 'con-snes',
        parentId: 'ct-game',
        code: 'SNES',
        name: 'SNES',
        description: 'Super Nintendo Entertainment System (16-bit).',
        active: true,
      },
      {
        id: 'con-nes',
        parentId: 'ct-game',
        code: 'NES',
        name: 'NES',
        description: 'Nintendo Entertainment System (8-bit).',
        active: true,
      },
      {
        id: 'con-gba',
        parentId: 'ct-game',
        code: 'GBA',
        name: 'GBA',
        description: 'Game Boy Advance portátil (32-bit).',
        active: true,
      },
      {
        id: 'con-n64',
        parentId: 'ct-game',
        code: 'N64',
        name: 'N64',
        description: 'Nintendo 64 (64-bit).',
        active: true,
      },
      {
        id: 'con-ps1',
        parentId: 'ct-game',
        code: 'PS1',
        name: 'PS1',
        description: 'PlayStation original (CD-ROM).',
        active: true,
      },
      {
        id: 'con-switch',
        parentId: 'ct-game',
        code: 'SWITCH',
        name: 'Switch',
        description: 'Nintendo Switch híbrida.',
        active: true,
      },
    ],
    accessGroups: [
      {
        id: 'ag-family',
        code: 'FAMILIA',
        name: 'Familia',
        description: 'Grupo estándar para miembros del hogar. Asignable a usuarios y bibliotecas.',
        active: true,
      },
      {
        id: 'ag-kids',
        code: 'INFANTIL',
        name: 'Infantil',
        description: 'Contenido apto para menores y bibliotecas supervisadas.',
        active: true,
      },
      {
        id: 'ag-guest',
        code: 'INVITADO',
        name: 'Invitado',
        description: 'Acceso temporal y limitado a bibliotecas marcadas como compartidas.',
        active: true,
      },
    ],
    sidecarExtensions: [
      {
        id: 'sc-srt',
        code: '.SRT',
        name: 'SubRip (.srt)',
        description: 'Subtítulos en texto plano.',
        active: true,
      },
      {
        id: 'sc-ass',
        code: '.ASS',
        name: 'Advanced SubStation (.ass)',
        description: 'Subtítulos con estilo y posicionamiento.',
        active: true,
      },
      {
        id: 'sc-ssa',
        code: '.SSA',
        name: 'SubStation Alpha (.ssa)',
        description: 'Subtítulos clásicos SSA.',
        active: true,
      },
      {
        id: 'sc-sub',
        code: '.SUB',
        name: 'MicroDVD / VobSub (.sub)',
        description: 'Subtítulos de imagen o texto.',
        active: true,
      },
      {
        id: 'sc-idx',
        code: '.IDX',
        name: 'VobSub Index (.idx)',
        description: 'Índice auxiliar para subtítulos .sub.',
        active: true,
      },
      {
        id: 'sc-vtt',
        code: '.VTT',
        name: 'WebVTT (.vtt)',
        description: 'Subtítulos web para reproducción en navegador.',
        active: true,
      },
      {
        id: 'sc-nfo',
        code: '.NFO',
        name: 'Metadata NFO (.nfo)',
        description: 'Fichero auxiliar de metadatos XML/texto.',
        active: true,
      },
      {
        id: 'sc-xml',
        code: '.XML',
        name: 'Metadata XML (.xml)',
        description: 'Metadatos estructurados XML.',
        active: true,
      },
      {
        id: 'sc-txt',
        code: '.TXT',
        name: 'Plain Text (.txt)',
        description: 'Notas y ficheros de texto auxiliares.',
        active: true,
      },
      {
        id: 'sc-jpg',
        code: '.JPG',
        name: 'JPEG Image (.jpg)',
        description: 'Carátula o fanart auxiliar JPEG.',
        active: true,
      },
      {
        id: 'sc-png',
        code: '.PNG',
        name: 'PNG Image (.png)',
        description: 'Carátula o logotipo auxiliar PNG.',
        active: true,
      },
      {
        id: 'sc-webp',
        code: '.WEBP',
        name: 'WebP Image (.webp)',
        description: 'Carátula o miniatura auxiliar WebP.',
        active: true,
      },
    ],
  };

  const TXT = {
    es: {
      crumbRoot: 'Maestros',
      adminGroup: 'Administración',
      title: 'Gestor de maestros',
      sub: 'Catálogos auxiliares con jerarquía Padre → Hijo, edición inline en celda y editor modal.',
      guardTitle: 'Acceso restringido a Administración',
      guardDesc: 'Esta vista gestiona catálogos maestros del sistema y requiere rol admin.',
      switchAdmin: 'Cambiar rol simulado a admin',
      tabContentTypes: 'Tipos de contenido',
      tabConsoles: 'Consolas de juegos',
      tabAccessGroups: 'Grupos de acceso',
      tabSidecarExtensions: 'Extensiones sidecar',
      sidecarNote:
        'Las extensiones sidecar activas se excluyen del recuento de ficheros principales en Bibliotecas.',
      parentChildHint: 'Padre → Hijo:',
      childLinkBtn: 'Ver consolas',
      backToParent: 'Volver a Tipos de contenido',
      searchPlaceholder: 'Buscar por código, nombre o descripción…',
      filterAll: 'Todos',
      filterActive: 'Activos',
      filterInactive: 'Inactivos',
      newRecord: '+ Nuevo registro',
      colCode: 'Código',
      colName: 'Nombre',
      colDesc: 'Descripción',
      colStatus: 'Estado',
      colChild: 'Hijo',
      colActions: 'Acciones',
      active: 'Activo',
      inactive: 'Inactivo',
      inlineEdit: 'Editar inline',
      modalEdit: 'Editar registro',
      save: 'Guardar',
      cancel: 'Cancelar',
      delete: 'Eliminar',
      confirmDelete: '¿Eliminar este registro de forma permanente?',
      empty: 'No hay registros que coincidan con los filtros.',
      rowsPerPage: 'Filas:',
      prev: 'Anterior',
      next: 'Siguiente',
      prevRec: '← Anterior',
      nextRec: 'Siguiente →',
      recordOf: (i, n) => 'Registro ' + i + ' de ' + n,
      pageOf: (p, t) => 'Página ' + p + ' de ' + t,
      showing: (a, b, n) => a + '–' + b + ' de ' + n,
      modalTitleEdit: 'Editar registro maestro',
      modalTitleNew: 'Nuevo registro maestro',
      shortcutHint: 'Atajos: Alt+← / Alt+→ para navegar registros · Esc para cerrar',
      fldCode: 'Código',
      fldName: 'Nombre',
      fldDesc: 'Descripción',
      fldActive: 'Registro activo',
      savedToast: 'Registro guardado',
      deletedToast: 'Registro eliminado',
      requiredErr: 'Código y nombre son obligatorios.',
      dupCodeErr: 'Ya existe un registro con ese código.',
      groupsNote: 'Los grupos de acceso se asignan a usuarios y se conceden a Bibliotecas.',
      resetSeed: 'Restaurar datos demo',
      resetDone: 'Maestros restaurados.',
      closeAria: 'Cerrar modal',
    },
    en: {
      crumbRoot: 'Masters',
      adminGroup: 'Administration',
      title: 'Master data manager',
      sub: 'Reference catalogs with Parent → Child hierarchy, inline cell editing, and modal record editor.',
      guardTitle: 'Administration access required',
      guardDesc: 'This view manages system master catalogs and requires the admin role.',
      switchAdmin: 'Switch simulated role to admin',
      tabContentTypes: 'Content types',
      tabConsoles: 'Game consoles',
      tabAccessGroups: 'Access groups',
      tabSidecarExtensions: 'Sidecar extensions',
      sidecarNote: 'Active sidecar extensions are excluded from primary file counts in Libraries.',
      parentChildHint: 'Parent → Child:',
      childLinkBtn: 'View consoles',
      backToParent: 'Back to Content types',
      searchPlaceholder: 'Search by code, name or description…',
      filterAll: 'All',
      filterActive: 'Active',
      filterInactive: 'Inactive',
      newRecord: '+ New record',
      colCode: 'Code',
      colName: 'Name',
      colDesc: 'Description',
      colStatus: 'Status',
      colChild: 'Child',
      colActions: 'Actions',
      active: 'Active',
      inactive: 'Inactive',
      inlineEdit: 'Edit inline',
      modalEdit: 'Edit record',
      save: 'Save',
      cancel: 'Cancel',
      delete: 'Delete',
      confirmDelete: 'Permanently delete this record?',
      empty: 'No records match the current filters.',
      rowsPerPage: 'Rows:',
      prev: 'Previous',
      next: 'Next',
      prevRec: '← Previous',
      nextRec: 'Next →',
      recordOf: (i, n) => 'Record ' + i + ' of ' + n,
      pageOf: (p, t) => 'Page ' + p + ' of ' + t,
      showing: (a, b, n) => a + '–' + b + ' of ' + n,
      modalTitleEdit: 'Edit master record',
      modalTitleNew: 'New master record',
      shortcutHint: 'Shortcuts: Alt+← / Alt+→ to traverse records · Esc to close',
      fldCode: 'Code',
      fldName: 'Name',
      fldDesc: 'Description',
      fldActive: 'Active record',
      savedToast: 'Record saved',
      deletedToast: 'Record deleted',
      requiredErr: 'Code and name are required.',
      dupCodeErr: 'A record with that code already exists.',
      groupsNote: 'Access groups are assigned to users and granted to Libraries.',
      resetSeed: 'Restore demo data',
      resetDone: 'Masters restored.',
      closeAria: 'Close modal',
    },
    ca: {
      crumbRoot: 'Mestres',
      adminGroup: 'Administració',
      title: 'Gestor de mestres',
      sub: 'Catàlegs auxiliars amb jerarquia Pare → Fill, edició inline en cel·la i editor modal.',
      guardTitle: 'Accés restringit a Administració',
      guardDesc: 'Aquesta vista gestiona catàlegs mestres del sistema i requereix el rol admin.',
      switchAdmin: 'Canviar rol simulat a admin',
      tabContentTypes: 'Tipus de contingut',
      tabConsoles: 'Consoles de jocs',
      tabAccessGroups: 'Grups d’accés',
      tabSidecarExtensions: 'Extensions sidecar',
      sidecarNote:
        'Les extensions sidecar actives s’excloeixen del recompte de fitxers principals a Biblioteques.',
      parentChildHint: 'Pare → Fill:',
      childLinkBtn: 'Veure consoles',
      backToParent: 'Tornar a Tipus de contingut',
      searchPlaceholder: 'Cerca per codi, nom o descripció…',
      filterAll: 'Tots',
      filterActive: 'Actius',
      filterInactive: 'Inactius',
      newRecord: '+ Nou registre',
      colCode: 'Codi',
      colName: 'Nom',
      colDesc: 'Descripció',
      colStatus: 'Estat',
      colChild: 'Fill',
      colActions: 'Accions',
      active: 'Actiu',
      inactive: 'Inactiu',
      inlineEdit: 'Editar inline',
      modalEdit: 'Editar registre',
      save: 'Desar',
      cancel: 'Cancel·lar',
      delete: 'Eliminar',
      confirmDelete: 'Eliminar aquest registre de manera permanent?',
      empty: 'Cap registre coincideix amb els filtres.',
      rowsPerPage: 'Files:',
      prev: 'Anterior',
      next: 'Següent',
      prevRec: '← Anterior',
      nextRec: 'Següent →',
      recordOf: (i, n) => 'Registre ' + i + ' de ' + n,
      pageOf: (p, t) => 'Pàgina ' + p + ' de ' + t,
      showing: (a, b, n) => a + '–' + b + ' de ' + n,
      modalTitleEdit: 'Editar registre mestre',
      modalTitleNew: 'Nou registre mestre',
      shortcutHint: 'Dreceres: Alt+← / Alt+→ per navegar registres · Esc per tancar',
      fldCode: 'Codi',
      fldName: 'Nom',
      fldDesc: 'Descripció',
      fldActive: 'Registre actiu',
      savedToast: 'Registre desat',
      deletedToast: 'Registre eliminat',
      requiredErr: 'Codi i nom són obligatoris.',
      dupCodeErr: 'Ja existeix un registre amb aquest codi.',
      groupsNote: 'Els grups d’accés s’assignen a usuaris i es concedeixen a Biblioteques.',
      resetSeed: 'Restaurar dades demo',
      resetDone: 'Mestres restaurats.',
      closeAria: 'Tancar modal',
    },
  };

  function cloneDefaults() {
    return JSON.parse(JSON.stringify(DEFAULT_DATA));
  }

  function loadStore() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (
          parsed &&
          Array.isArray(parsed.contentTypes) &&
          Array.isArray(parsed.consoles) &&
          Array.isArray(parsed.accessGroups)
        ) {
          if (!Array.isArray(parsed.sidecarExtensions) || !parsed.sidecarExtensions.length) {
            parsed.sidecarExtensions = JSON.parse(JSON.stringify(DEFAULT_DATA.sidecarExtensions));
            saveStore(parsed);
          }
          return parsed;
        }
      }
    } catch (_e) {
      // fallback to defaults
    }
    const seed = cloneDefaults();
    saveStore(seed);
    return seed;
  }

  function saveStore(data) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (_e) {
      // ignore storage errors
    }
  }

  function injectStyles() {
    if (document.getElementById('mr-masters-styles')) return;
    const st = document.createElement('style');
    st.id = 'mr-masters-styles';
    st.textContent = [
      '.mr-mst-tabs { display: flex; flex-wrap: wrap; gap: var(--mr-space-2); align-items: center; }',
      '.mr-mst-tab { display: inline-flex; align-items: center; gap: var(--mr-space-1-5); min-height: var(--mr-control-height-sm); padding: 0 var(--mr-space-3); border: 1px solid var(--mr-border); border-radius: var(--mr-radius-sm); background: var(--mr-surface); color: var(--mr-text); font-family: var(--mr-font-mono); font-size: var(--mr-font-xs); cursor: pointer; }',
      '.mr-mst-tab:hover { border-color: var(--mr-accent); color: var(--mr-accent); }',
      '.mr-mst-tab.is-active { background: var(--mr-state-selected); border-color: var(--mr-accent-border); color: var(--mr-accent); font-weight: 600; }',
      '.mr-mst-count { display: inline-grid; place-items: center; min-width: 20px; height: 18px; padding: 0 5px; border-radius: var(--mr-radius-pill); background: var(--mr-surface-raised); border: 1px solid var(--mr-border); font-size: 10px; font-variant-numeric: tabular-nums; }',
      '.mr-mst-note { padding: var(--mr-space-2-5) var(--mr-space-3); border: 1px solid var(--mr-border); border-left: 3px solid var(--mr-accent); border-radius: var(--mr-radius-sm); background: var(--mr-surface); color: var(--mr-text-muted); font-size: var(--mr-font-sm); }',
      '.mr-mst-guard { display: grid; gap: var(--mr-space-3); padding: var(--mr-space-5); border: 1px solid var(--mr-warn); border-radius: var(--mr-radius); background: var(--mr-surface); max-width: 64ch; }',
      '.mr-mst-guard__title { margin: 0; font-family: var(--mr-font-display); font-size: var(--mr-font-h2); color: var(--mr-warn); }',
      '.mr-mst-toolbar { display: flex; flex-wrap: wrap; align-items: center; gap: var(--mr-space-2); }',
      '.mr-mst-search { flex: 1 1 220px; max-width: 340px; min-width: 180px; }',
      '.mr-mst-crumb-btn { padding: 0; border: 0; background: transparent; color: var(--mr-accent-secondary); font: inherit; cursor: pointer; text-decoration: none; }',
      '.mr-mst-crumb-btn:hover { text-decoration: underline; }',
      '.mr-mst-pill { display: inline-flex; align-items: center; gap: 4px; padding: 2px 8px; border-radius: var(--mr-radius-pill); font-family: var(--mr-font-mono); font-size: 11px; border: 1px solid var(--mr-border-strong); white-space: nowrap; }',
      '.mr-mst-pill--ok { border-color: var(--mr-ok); color: var(--mr-ok); }',
      '.mr-mst-pill--off { border-color: var(--mr-text-muted); color: var(--mr-text-muted); }',
      '.mr-mst-actions { display: inline-flex; flex-wrap: nowrap; align-items: center; gap: var(--mr-space-1-5); }',
      '.mr-mst-tree-bc { display: flex; flex-wrap: wrap; align-items: center; gap: var(--mr-space-1-5); padding: var(--mr-space-2) var(--mr-space-3); border: 1px solid var(--mr-border); border-radius: var(--mr-radius-sm); background: var(--mr-surface-raised); font-family: var(--mr-font-mono); font-size: var(--mr-font-xs); color: var(--mr-text-muted); }',
      '.mr-mst-tree-bc__sep { opacity: 0.65; }',
      '.mr-mst-tree-bc__cur { color: var(--mr-text); font-weight: 600; }',
      '.mr-mst-row { cursor: pointer; }',
      '.mr-mst-row:hover td { background: var(--mr-state-hover); }',
      '.mr-mst-editable { cursor: text; }',
      '.mr-mst-editable:hover { text-decoration: underline dashed var(--mr-accent-border); text-underline-offset: 3px; }',
      '.mr-mst-inline-row td { background: var(--mr-state-selected); }',
      '.mr-mst-modal-backdrop { position: fixed; inset: 0; z-index: var(--mr-z-modal); background: var(--mr-backdrop); display: grid; place-items: center; padding: var(--mr-space-4); }',
      '.mr-mst-modal { width: min(560px, 96vw); max-height: 92dvh; overflow-y: auto; border: 1px solid var(--mr-border-strong); border-radius: var(--mr-radius); background: var(--mr-surface-overlay); box-shadow: var(--mr-shadow-elevated); display: flex; flex-direction: column; }',
      '.mr-mst-modal__head { display: flex; align-items: center; justify-content: space-between; gap: var(--mr-space-2); padding: var(--mr-space-3) var(--mr-space-4); border-bottom: 1px solid var(--mr-border); }',
      '.mr-mst-modal__title { margin: 0; font-size: var(--mr-font-md); font-weight: 600; }',
      '.mr-mst-modal__nav { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--mr-space-2); padding: var(--mr-space-2) var(--mr-space-4); background: var(--mr-surface-raised); border-bottom: 1px solid var(--mr-border); font-family: var(--mr-font-mono); font-size: var(--mr-font-xs); color: var(--mr-text-muted); }',
      '.mr-mst-modal__body { padding: var(--mr-space-4); display: grid; gap: var(--mr-space-3); }',
      '.mr-mst-field { display: grid; gap: 4px; font-size: var(--mr-font-sm); }',
      '.mr-mst-field__lbl { font-family: var(--mr-font-mono); font-size: var(--mr-font-xs); color: var(--mr-text-muted); }',
      '.mr-mst-modal__foot { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--mr-space-2); padding: var(--mr-space-3) var(--mr-space-4); border-top: 1px solid var(--mr-border); }',
      '.mr-mst-err { padding: var(--mr-space-2) var(--mr-space-3); border: 1px solid var(--mr-error); border-radius: var(--mr-radius-sm); color: var(--mr-error); font-size: var(--mr-font-xs); }',
    ].join('\n');
    document.head.appendChild(st);
  }

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = String(text);
    return node;
  }

  async function init() {
    const shell = window.MovieRecordShell;
    if (!shell) return;
    injectStyles();

    const { main } = await shell.mountShell('masters');
    let data = loadStore();

    const state = {
      master: 'contentTypes', // 'contentTypes' | 'consoles' | 'accessGroups'
      search: '',
      statusFilter: 'all', // 'all' | 'active' | 'inactive'
      sortKey: 'code',
      sortDir: 'asc',
      page: 1,
      pageSize: 10,
      inlineEditId: null,
      inlineDraft: null,
      modal: null, // { mode: 'edit'|'new', master, index, id, draft, error }
      lastTriggerEl: null,
    };

    function getL() {
      const lang = shell.prefs.get().language;
      return TXT[lang] || TXT.es;
    }

    function getFilteredSorted(masterKey) {
      const list = Array.isArray(data[masterKey]) ? data[masterKey].slice() : [];
      const q = state.search.trim().toLowerCase();
      const filtered = list.filter((rec) => {
        if (state.statusFilter === 'active' && !rec.active) return false;
        if (state.statusFilter === 'inactive' && rec.active) return false;
        if (!q) return true;
        return (
          String(rec.code || '')
            .toLowerCase()
            .includes(q) ||
          String(rec.name || '')
            .toLowerCase()
            .includes(q) ||
          String(rec.description || '')
            .toLowerCase()
            .includes(q)
        );
      });
      filtered.sort((a, b) => {
        const key = state.sortKey || 'code';
        let cmp = 0;
        if (key === 'active') {
          cmp = (a.active ? 1 : 0) - (b.active ? 1 : 0);
        } else {
          cmp = String(a[key] || '').localeCompare(String(b[key] || ''));
        }
        return state.sortDir === 'desc' ? -cmp : cmp;
      });
      return filtered;
    }

    function validateDraft(masterKey, draft, excludeId) {
      const L = getL();
      const code = String(draft.code || '')
        .trim()
        .toUpperCase();
      const name = String(draft.name || '').trim();
      if (!code || !name) return { error: L.requiredErr };
      const dup = (data[masterKey] || []).some(
        (r) => r.id !== excludeId && String(r.code || '').toUpperCase() === code,
      );
      if (dup) return { error: L.dupCodeErr };
      return {
        code,
        name,
        description: String(draft.description || '').trim(),
        active: Boolean(draft.active),
      };
    }

    function saveInline() {
      if (!state.inlineEditId || !state.inlineDraft) return;
      const checked = validateDraft(state.master, state.inlineDraft, state.inlineEditId);
      if (checked.error) {
        shell.toast(checked.error, 'error');
        return;
      }
      const list = data[state.master];
      const idx = list.findIndex((r) => r.id === state.inlineEditId);
      if (idx !== -1) {
        list[idx] = Object.assign({}, list[idx], checked);
        saveStore(data);
        shell.toast(getL().savedToast);
      }
      state.inlineEditId = null;
      state.inlineDraft = null;
      render();
    }

    function openModal(mode, recordId, triggerEl) {
      const list = getFilteredSorted(state.master);
      state.lastTriggerEl = triggerEl || document.activeElement;
      if (mode === 'new') {
        state.modal = {
          mode: 'new',
          master: state.master,
          index: -1,
          id: null,
          draft: { code: '', name: '', description: '', active: true },
          error: '',
        };
      } else {
        let idx = list.findIndex((r) => r.id === recordId);
        const rec = idx !== -1 ? list[idx] : data[state.master].find((r) => r.id === recordId);
        if (!rec) return;
        if (idx === -1) idx = 0;
        state.modal = {
          mode: 'edit',
          master: state.master,
          index: idx,
          id: rec.id,
          draft: {
            code: rec.code || '',
            name: rec.name || '',
            description: rec.description || '',
            active: Boolean(rec.active),
          },
          error: '',
        };
      }
      renderModal();
    }

    function closeModal() {
      const existing = document.getElementById('mr-mst-modal-backdrop');
      if (existing) existing.remove();
      state.modal = null;
      if (state.lastTriggerEl && typeof state.lastTriggerEl.focus === 'function') {
        try {
          state.lastTriggerEl.focus();
        } catch (_e) {
          // ignore
        }
      }
    }

    function stepModalRecord(delta) {
      if (!state.modal || state.modal.mode !== 'edit') return;
      const list = getFilteredSorted(state.modal.master);
      if (!list.length) return;
      const nextIdx = state.modal.index + delta;
      if (nextIdx < 0 || nextIdx >= list.length) return;
      const rec = list[nextIdx];
      state.modal.index = nextIdx;
      state.modal.id = rec.id;
      state.modal.draft = {
        code: rec.code || '',
        name: rec.name || '',
        description: rec.description || '',
        active: Boolean(rec.active),
      };
      state.modal.error = '';
      renderModal();
    }

    function renderModal() {
      const old = document.getElementById('mr-mst-modal-backdrop');
      if (old) old.remove();
      if (!state.modal) return;
      const L = getL();
      const m = state.modal;
      const list = getFilteredSorted(m.master);

      const backdrop = el('div', 'mr-mst-modal-backdrop');
      backdrop.id = 'mr-mst-modal-backdrop';
      backdrop.addEventListener('click', (ev) => {
        if (ev.target === backdrop) closeModal();
      });

      const dlg = el('div', 'mr-mst-modal');
      dlg.setAttribute('role', 'dialog');
      dlg.setAttribute('aria-modal', 'true');
      dlg.setAttribute('aria-label', m.mode === 'new' ? L.modalTitleNew : L.modalTitleEdit);

      const head = el('div', 'mr-mst-modal__head');
      head.appendChild(
        el('h2', 'mr-mst-modal__title', m.mode === 'new' ? L.modalTitleNew : L.modalTitleEdit),
      );
      const closeBtn = window.MovieRecordIcons
        ? window.MovieRecordIcons.button({ icon: 'x', label: L.closeAria, onClick: closeModal })
        : el('button', 'btn btn-sm btn-outline-secondary', '✕');
      if (!window.MovieRecordIcons) {
        closeBtn.type = 'button';
        closeBtn.setAttribute('aria-label', L.closeAria);
        closeBtn.addEventListener('click', closeModal);
      }
      head.appendChild(closeBtn);
      dlg.appendChild(head);

      if (m.mode === 'edit') {
        const nav = el('div', 'mr-mst-modal__nav');
        const prevBtn = el('button', 'btn btn-sm btn-outline-secondary', L.prevRec);
        prevBtn.type = 'button';
        prevBtn.disabled = m.index <= 0;
        prevBtn.addEventListener('click', () => stepModalRecord(-1));

        const counter = el('span', 'mr-mono', L.recordOf(m.index + 1, list.length));

        const nextBtn = el('button', 'btn btn-sm btn-outline-secondary', L.nextRec);
        nextBtn.type = 'button';
        nextBtn.disabled = m.index >= list.length - 1;
        nextBtn.addEventListener('click', () => stepModalRecord(1));

        nav.append(prevBtn, counter, nextBtn);
        dlg.appendChild(nav);
      }

      const body = el('div', 'mr-mst-modal__body');
      if (m.error) {
        body.appendChild(el('div', 'mr-mst-err', m.error));
      }

      const mkInput = (labelText, value, key, mono) => {
        const lbl = el('label', 'mr-mst-field');
        lbl.appendChild(el('span', 'mr-mst-field__lbl', labelText));
        const inp = el('input', 'form-control form-control-sm' + (mono ? ' mr-mono' : ''));
        inp.type = 'text';
        inp.value = value;
        inp.addEventListener('input', () => {
          m.draft[key] = inp.value;
        });
        lbl.appendChild(inp);
        return { lbl, inp };
      };

      const codeF = mkInput(L.fldCode, m.draft.code, 'code', true);
      const nameF = mkInput(L.fldName, m.draft.name, 'name', false);

      const descLbl = el('label', 'mr-mst-field');
      descLbl.appendChild(el('span', 'mr-mst-field__lbl', L.fldDesc));
      const descTa = el('textarea', 'form-control form-control-sm');
      descTa.rows = 3;
      descTa.value = m.draft.description;
      descTa.addEventListener('input', () => {
        m.draft.description = descTa.value;
      });
      descLbl.appendChild(descTa);

      const activeLbl = el('label', 'form-check');
      const activeChk = el('input', 'form-check-input');
      activeChk.type = 'checkbox';
      activeChk.checked = Boolean(m.draft.active);
      activeChk.addEventListener('change', () => {
        m.draft.active = activeChk.checked;
      });
      const activeTxt = el('span', 'form-check-label', L.fldActive);
      activeLbl.append(activeChk, activeTxt);

      body.append(codeF.lbl, nameF.lbl, descLbl, activeLbl);
      if (m.mode === 'edit') {
        body.appendChild(el('div', 'mr-mono', L.shortcutHint));
      }
      dlg.appendChild(body);

      const foot = el('div', 'mr-mst-modal__foot');
      const leftAct = el('div', 'mr-mst-actions');
      if (m.mode === 'edit') {
        const delBtn = el('button', 'btn btn-sm btn-outline-danger', L.delete);
        delBtn.type = 'button';
        delBtn.addEventListener('click', () => {
          if (!window.confirm(L.confirmDelete)) return;
          data[m.master] = data[m.master].filter((r) => r.id !== m.id);
          saveStore(data);
          shell.toast(L.deletedToast, 'warn');
          closeModal();
          render();
        });
        leftAct.appendChild(delBtn);
      }

      const rightAct = el('div', 'mr-mst-actions');
      const cancelBtn = el('button', 'btn btn-sm btn-outline-secondary', L.cancel);
      cancelBtn.type = 'button';
      cancelBtn.addEventListener('click', closeModal);

      const saveBtn = el('button', 'btn btn-sm btn-primary', L.save);
      saveBtn.type = 'button';
      saveBtn.addEventListener('click', () => {
        const checked = validateDraft(m.master, m.draft, m.mode === 'edit' ? m.id : null);
        if (checked.error) {
          m.error = checked.error;
          renderModal();
          return;
        }
        if (m.mode === 'new') {
          const newRec = Object.assign(
            {
              id: m.master.slice(0, 2) + '-' + Date.now().toString(36),
            },
            m.master === 'consoles' ? { parentId: 'ct-game' } : {},
            m.master === 'contentTypes' ? { childMaster: null } : {},
            checked,
          );
          data[m.master].push(newRec);
        } else {
          const arr = data[m.master];
          const idx = arr.findIndex((r) => r.id === m.id);
          if (idx !== -1) arr[idx] = Object.assign({}, arr[idx], checked);
        }
        saveStore(data);
        shell.toast(L.savedToast);
        if (m.mode === 'new') {
          closeModal();
        } else {
          m.error = '';
          renderModal();
        }
        render();
      });

      rightAct.append(cancelBtn, saveBtn);
      foot.append(leftAct, rightAct);
      dlg.appendChild(foot);
      backdrop.appendChild(dlg);
      document.body.appendChild(backdrop);
      codeF.inp.focus();
    }

    document.addEventListener('keydown', (ev) => {
      if (!state.modal) return;
      if (ev.key === 'Escape') {
        ev.preventDefault();
        closeModal();
      } else if (ev.altKey && ev.key === 'ArrowLeft') {
        ev.preventDefault();
        stepModalRecord(-1);
      } else if (ev.altKey && ev.key === 'ArrowRight') {
        ev.preventDefault();
        stepModalRecord(1);
      }
    });

    function switchMaster(nextMaster) {
      state.master = nextMaster;
      state.page = 1;
      state.search = '';
      state.statusFilter = 'all';
      state.inlineEditId = null;
      state.inlineDraft = null;
      render();
    }

    function renderBreadcrumbs(L) {
      const bc = el('nav', 'mr-breadcrumbs');
      bc.setAttribute('aria-label', 'Breadcrumb');

      bc.appendChild(el('span', '', L.adminGroup));
      bc.appendChild(el('span', '', '/'));

      const rootBtn = el('button', 'mr-mst-crumb-btn', L.crumbRoot);
      rootBtn.type = 'button';
      rootBtn.addEventListener('click', () => switchMaster('contentTypes'));
      bc.appendChild(rootBtn);
      bc.appendChild(el('span', '', '/'));

      if (state.master === 'contentTypes') {
        bc.appendChild(el('span', '', L.tabContentTypes));
      } else if (state.master === 'consoles') {
        const ctBtn = el('button', 'mr-mst-crumb-btn', L.tabContentTypes);
        ctBtn.type = 'button';
        ctBtn.addEventListener('click', () => switchMaster('contentTypes'));
        bc.appendChild(ctBtn);
        bc.appendChild(el('span', '', '/'));
        bc.appendChild(el('span', '', L.tabConsoles));
      } else if (state.master === 'sidecarExtensions') {
        bc.appendChild(el('span', '', L.tabSidecarExtensions));
      } else {
        bc.appendChild(el('span', '', L.tabAccessGroups));
      }
      return bc;
    }

    function renderTreeBreadcrumbs(L) {
      const bc = el('nav', 'mr-mst-tree-bc');
      bc.setAttribute('aria-label', L.parentChildHint);

      const addSep = () => {
        const sep = el('span', 'mr-mst-tree-bc__sep', '›');
        sep.setAttribute('aria-hidden', 'true');
        bc.appendChild(sep);
      };

      if (state.master === 'contentTypes') {
        bc.appendChild(el('span', 'mr-mst-tree-bc__cur', L.tabContentTypes));
      } else if (state.master === 'consoles') {
        const ctBtn = el('button', 'mr-mst-crumb-btn', L.tabContentTypes);
        ctBtn.type = 'button';
        ctBtn.addEventListener('click', () => switchMaster('contentTypes'));
        bc.appendChild(ctBtn);
        addSep();
        const gameRec = data.contentTypes.find((c) => c.code === 'GAME');
        const gameBtn = el('button', 'mr-mst-crumb-btn', gameRec ? gameRec.name : 'Juegos');
        gameBtn.type = 'button';
        gameBtn.addEventListener('click', () => switchMaster('contentTypes'));
        bc.appendChild(gameBtn);
        addSep();
        bc.appendChild(el('span', 'mr-mst-tree-bc__cur', L.tabConsoles));
      } else if (state.master === 'sidecarExtensions') {
        bc.appendChild(el('span', 'mr-mst-tree-bc__cur', L.tabSidecarExtensions));
      } else {
        bc.appendChild(el('span', 'mr-mst-tree-bc__cur', L.tabAccessGroups));
      }
      return bc;
    }

    function render(restoreSearchFocus, selStart, selEnd) {
      const L = getL();
      const role = shell.prefs.get().role;
      main.textContent = '';

      main.appendChild(renderBreadcrumbs(L));

      const head = el('div', 'mr-page-head');
      const headText = el('div');
      headText.appendChild(el('h1', 'mr-page-head__title', L.title));
      headText.appendChild(el('p', 'mr-page-head__sub', L.sub));
      head.appendChild(headText);

      if (role === 'admin') {
        const actions = el('div', 'mr-page-head__actions');
        const resetBtn = el('button', 'btn btn-sm btn-outline-secondary', L.resetSeed);
        resetBtn.type = 'button';
        resetBtn.addEventListener('click', () => {
          data = cloneDefaults();
          saveStore(data);
          state.inlineEditId = null;
          state.inlineDraft = null;
          shell.toast(L.resetDone);
          render();
        });
        const newBtn = el('button', 'btn btn-sm btn-primary', L.newRecord);
        newBtn.type = 'button';
        newBtn.addEventListener('click', () => openModal('new', null, newBtn));
        actions.append(resetBtn, newBtn);
        head.appendChild(actions);
      }
      main.appendChild(head);

      if (role !== 'admin') {
        const guard = el('section', 'mr-mst-guard');
        guard.setAttribute('role', 'alert');
        guard.appendChild(el('h2', 'mr-mst-guard__title', L.guardTitle));
        guard.appendChild(el('p', '', L.guardDesc));
        const btnWrap = el('div');
        const swBtn = el('button', 'btn btn-sm btn-primary', L.switchAdmin);
        swBtn.type = 'button';
        swBtn.addEventListener('click', () => {
          shell.prefs.set({ role: 'admin' });
        });
        btnWrap.appendChild(swBtn);
        guard.appendChild(btnWrap);
        main.appendChild(guard);
        return;
      }

      // Top-level tabs: parent masters ONLY (Consolas is reached via Tipos de contenido -> Juegos)
      const tabs = el('div', 'mr-mst-tabs');
      tabs.setAttribute('role', 'tablist');
      [
        ['contentTypes', L.tabContentTypes, data.contentTypes.length],
        ['accessGroups', L.tabAccessGroups, data.accessGroups.length],
        ['sidecarExtensions', L.tabSidecarExtensions, (data.sidecarExtensions || []).length],
      ].forEach(([key, label, count]) => {
        const isActive =
          state.master === key || (key === 'contentTypes' && state.master === 'consoles');
        const btn = el('button', 'mr-mst-tab' + (isActive ? ' is-active' : ''));
        btn.type = 'button';
        btn.setAttribute('role', 'tab');
        btn.setAttribute('aria-selected', String(isActive));
        btn.appendChild(document.createTextNode(label));
        btn.appendChild(el('span', 'mr-mst-count', count));
        btn.addEventListener('click', () => switchMaster(key));
        tabs.appendChild(btn);
      });
      main.appendChild(tabs);

      // Dedicated secondary breadcrumb bar for parent -> child master tree
      main.appendChild(renderTreeBreadcrumbs(L));

      if (state.master === 'accessGroups') {
        main.appendChild(el('div', 'mr-mst-note', L.groupsNote));
      } else if (state.master === 'sidecarExtensions') {
        main.appendChild(el('div', 'mr-mst-note', L.sidecarNote));
      }

      // Toolbar: Search + Active/Inactive Filter
      const toolbar = el('div', 'mr-mst-toolbar');
      const search = el('input', 'form-control form-control-sm mr-mst-search');
      search.type = 'search';
      search.id = 'mr-mst-search-input';
      search.placeholder = L.searchPlaceholder;
      search.value = state.search;
      search.addEventListener('input', () => {
        state.search = search.value;
        state.page = 1;
        render(true, search.selectionStart, search.selectionEnd);
      });

      const statusSel = el('select', 'form-select form-select-sm');
      statusSel.style.width = 'auto';
      [
        ['all', L.filterAll],
        ['active', L.filterActive],
        ['inactive', L.filterInactive],
      ].forEach(([v, lbl]) => {
        const opt = document.createElement('option');
        opt.value = v;
        opt.textContent = lbl;
        if (state.statusFilter === v) opt.selected = true;
        statusSel.appendChild(opt);
      });
      statusSel.addEventListener('change', () => {
        state.statusFilter = statusSel.value;
        state.page = 1;
        render();
      });

      const filtered = getFilteredSorted(state.master);
      const total = filtered.length;
      const totalPages = Math.max(1, Math.ceil(total / state.pageSize));
      if (state.page > totalPages) state.page = totalPages;
      const startIdx = (state.page - 1) * state.pageSize;
      const slice = filtered.slice(startIdx, startIdx + state.pageSize);

      const meta = el(
        'span',
        'mr-dg__meta',
        total ? L.showing(startIdx + 1, Math.min(startIdx + state.pageSize, total), total) : '0',
      );
      toolbar.append(search, statusSel, meta);
      main.appendChild(toolbar);

      // Editable Data Grid (styled with shared data-grid.css classes)
      const wrap = el('div', 'mr-dg__wrap');
      const table = el('table', 'mr-dg__table');
      const thead = document.createElement('thead');
      const hrow = document.createElement('tr');

      const sortCols = [
        { key: 'code', label: L.colCode },
        { key: 'name', label: L.colName },
        { key: 'description', label: L.colDesc },
        { key: 'active', label: L.colStatus },
      ];
      sortCols.forEach((col) => {
        const th = document.createElement('th');
        const btn = el('button', 'mr-dg__sort-btn');
        btn.type = 'button';
        const arrow = state.sortKey === col.key ? (state.sortDir === 'asc' ? ' ▲' : ' ▼') : ' ↕';
        btn.textContent = col.label + arrow;
        btn.addEventListener('click', () => {
          if (state.sortKey === col.key) {
            state.sortDir = state.sortDir === 'asc' ? 'desc' : 'asc';
          } else {
            state.sortKey = col.key;
            state.sortDir = 'asc';
          }
          render();
        });
        th.appendChild(btn);
        hrow.appendChild(th);
      });
      if (state.master === 'contentTypes') {
        hrow.appendChild(el('th', '', L.colChild));
      }
      hrow.appendChild(el('th', '', L.colActions));
      thead.appendChild(hrow);
      table.appendChild(thead);

      const tbody = document.createElement('tbody');
      if (!slice.length) {
        const tr = document.createElement('tr');
        const td = el('td', 'mr-dg__empty', L.empty);
        td.colSpan = state.master === 'contentTypes' ? 6 : 5;
        tr.appendChild(td);
        tbody.appendChild(tr);
      } else {
        slice.forEach((rec) => {
          const isEditing = state.inlineEditId === rec.id;
          const tr = document.createElement('tr');
          if (isEditing) {
            tr.className = 'mr-mst-inline-row';
            const d = state.inlineDraft;

            const tdCode = document.createElement('td');
            const iCode = el('input', 'form-control form-control-sm mr-mono');
            iCode.type = 'text';
            iCode.dataset.inlineField = 'code';
            iCode.value = d.code;
            iCode.style.minWidth = '88px';
            iCode.addEventListener('input', () => (d.code = iCode.value));
            tdCode.appendChild(iCode);

            const tdName = document.createElement('td');
            const iName = el('input', 'form-control form-control-sm');
            iName.type = 'text';
            iName.dataset.inlineField = 'name';
            iName.value = d.name;
            iName.style.minWidth = '130px';
            iName.addEventListener('input', () => (d.name = iName.value));
            tdName.appendChild(iName);

            const tdDesc = document.createElement('td');
            const iDesc = el('input', 'form-control form-control-sm');
            iDesc.type = 'text';
            iDesc.dataset.inlineField = 'description';
            iDesc.value = d.description;
            iDesc.style.minWidth = '180px';
            iDesc.addEventListener('input', () => (d.description = iDesc.value));
            tdDesc.appendChild(iDesc);

            const tdActive = document.createElement('td');
            const chk = el('input', 'form-check-input');
            chk.type = 'checkbox';
            chk.checked = Boolean(d.active);
            chk.setAttribute('aria-label', L.fldActive);
            chk.addEventListener('change', () => (d.active = chk.checked));
            tdActive.appendChild(chk);

            tr.append(tdCode, tdName, tdDesc, tdActive);
            if (state.master === 'contentTypes') {
              tr.appendChild(el('td', 'mr-mono', rec.childMaster ? 'consoles' : '—'));
            }
            const tdAct = document.createElement('td');
            const actWrap = el('div', 'mr-mst-actions');
            const icons = window.MovieRecordIcons;
            const saveBtn = icons.button({
              icon: 'check',
              label: L.save,
              variant: 'btn-primary',
              onClick: saveInline,
            });
            const cancelBtn = icons.button({
              icon: 'x',
              label: L.cancel,
              variant: 'btn-outline-secondary',
              onClick: () => {
                state.inlineEditId = null;
                state.inlineDraft = null;
                state.inlineFocusField = null;
                render();
              },
            });
            actWrap.append(saveBtn, cancelBtn);
            tdAct.appendChild(actWrap);
            tr.appendChild(tdAct);

            if (state.inlineFocusField) {
              const targetField = state.inlineFocusField;
              setTimeout(() => {
                const fEl =
                  targetField === 'code' ? iCode : targetField === 'description' ? iDesc : iName;
                if (fEl && typeof fEl.focus === 'function') fEl.focus();
              }, 0);
              state.inlineFocusField = null;
            }
          } else {
            tr.className = 'mr-mst-row';
            tr.addEventListener('click', () => openModal('edit', rec.id, tr));

            const startInline = (fieldKey) => (ev) => {
              ev.stopPropagation();
              state.inlineEditId = rec.id;
              state.inlineFocusField = fieldKey;
              state.inlineDraft = {
                code: rec.code || '',
                name: rec.name || '',
                description: rec.description || '',
                active: Boolean(rec.active),
              };
              render();
            };

            const tdCode = el('td', 'mr-mono mr-mst-editable', rec.code);
            tdCode.title = L.inlineEdit;
            tdCode.addEventListener('click', startInline('code'));
            const tdName = el('td', 'mr-mst-editable', rec.name);
            tdName.title = L.inlineEdit;
            tdName.addEventListener('click', startInline('name'));
            const tdDesc = el('td', 'mr-mst-editable', rec.description || '—');
            tdDesc.title = L.inlineEdit;
            tdDesc.addEventListener('click', startInline('description'));

            tr.append(tdCode, tdName, tdDesc);

            const tdStatus = document.createElement('td');
            tdStatus.appendChild(
              el(
                'span',
                'mr-mst-pill ' + (rec.active ? 'mr-mst-pill--ok' : 'mr-mst-pill--off'),
                rec.active ? L.active : L.inactive,
              ),
            );
            tr.appendChild(tdStatus);

            const icons = window.MovieRecordIcons;
            if (state.master === 'contentTypes') {
              const tdChild = document.createElement('td');
              if (rec.childMaster === 'consoles') {
                const cBtn = icons.button({
                  icon: 'folder',
                  label: L.childLinkBtn + ' (' + data.consoles.length + ')',
                  variant: 'btn-outline-primary',
                  onClick: () => switchMaster('consoles'),
                });
                tdChild.appendChild(cBtn);
              } else {
                tdChild.textContent = '—';
              }
              tr.appendChild(tdChild);
            }

            const tdAct = document.createElement('td');
            const actWrap = el('div', 'mr-mst-actions');
            const editBtn = icons.button({
              icon: 'edit',
              label: L.modalEdit,
              variant: 'btn-outline-secondary',
              onClick: () => openModal('edit', rec.id, editBtn),
            });
            const delBtn = icons.button({
              icon: 'trash',
              label: L.delete,
              variant: 'btn-outline-danger',
              onClick: () => {
                if (!window.confirm(L.confirmDelete)) return;
                data[state.master] = data[state.master].filter((r) => r.id !== rec.id);
                saveStore(data);
                shell.toast(L.deletedToast, 'warn');
                render();
              },
            });
            actWrap.append(editBtn, delBtn);
            tdAct.appendChild(actWrap);
            tr.appendChild(tdAct);
          }
          tbody.appendChild(tr);
        });
      }
      table.appendChild(tbody);
      wrap.appendChild(table);
      main.appendChild(wrap);

      // Pagination footer (10 / 25 / 50 / 100)
      const footer = el('div', 'mr-dg__footer');
      const sizeWrap = el('label', 'mr-dg__pagesize');
      sizeWrap.appendChild(document.createTextNode(L.rowsPerPage));
      const sizeSel = el('select', 'form-select form-select-sm');
      PAGE_SIZES.forEach((n) => {
        const opt = document.createElement('option');
        opt.value = String(n);
        opt.textContent = String(n);
        if (state.pageSize === n) opt.selected = true;
        sizeSel.appendChild(opt);
      });
      sizeSel.addEventListener('change', () => {
        state.pageSize = Number(sizeSel.value) || 10;
        state.page = 1;
        render();
      });
      sizeWrap.appendChild(sizeSel);

      const pager = el('div', 'mr-dg__pager');
      const prevBtn = el('button', 'btn btn-sm btn-outline-secondary', L.prev);
      prevBtn.type = 'button';
      prevBtn.disabled = state.page <= 1;
      prevBtn.addEventListener('click', () => {
        state.page -= 1;
        render();
      });
      const pageInfo = el('span', '', L.pageOf(state.page, totalPages));
      const nextBtn = el('button', 'btn btn-sm btn-outline-secondary', L.next);
      nextBtn.type = 'button';
      nextBtn.disabled = state.page >= totalPages;
      nextBtn.addEventListener('click', () => {
        state.page += 1;
        render();
      });
      pager.append(prevBtn, pageInfo, nextBtn);
      footer.append(sizeWrap, pager);
      main.appendChild(footer);

      if (restoreSearchFocus) {
        const inp = document.getElementById('mr-mst-search-input');
        if (inp) {
          inp.focus();
          try {
            if (typeof selStart === 'number' && typeof selEnd === 'number') {
              inp.setSelectionRange(selStart, selEnd);
            }
          } catch (_e) {
            // ignore
          }
        }
      }
    }

    shell.prefs.subscribe(() => render());
    render();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
