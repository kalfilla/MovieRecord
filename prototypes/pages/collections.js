/* MovieRecord Prototype Studio V6 — Personal Materialized Collections
 * Features:
 * - All roles (admin, curator, viewer) can CRUD their OWN personal collections (mr.proto.collections)
 * - Uses window.MovieRecordFilterBar.render(...) (default row + collapsible Advanced Filters)
 *   over granted works from MovieRecordCatalogStore.getWorks()
 * - Materialized snapshot model: saved generation rules + frozen revision (Rev #N),
 *   live preview count vs snapshot count, Materialize / Regenerate Rev #N+1
 *   (dispatches COLLECTION_REFRESH job in MovieRecordShell.jobs), and Explore in Viewer link
 * - Clear notice: Collections are personal and NEVER grant access outside granted Libraries
 * Localized es/en/ca, --mr-* tokens only, strict textContent / safe DOM, zero external CDNs.
 */
(function () {
  'use strict';

  const STORAGE_KEY = 'mr.proto.collections';

  const TXT = {
    es: {
      crumbGroup: 'Catálogo',
      crumb: 'Colecciones',
      title: 'Colecciones personales',
      sub: 'Colecciones materializadas por reglas de filtro con revisión congelada (Rev #N). Cada usuario gestiona las suyas propias.',
      personalBadge: 'PERSONAL',
      securityNotice:
        'Las colecciones son estrictamente personales y nunca conceden acceso fuera de las Bibliotecas autorizadas.',
      newBtn: '+ Nueva colección',
      listTitle: 'Mis colecciones',
      emptyList: 'Aún no tienes colecciones personales. Crea una nueva para empezar.',
      detailNew: 'Nueva colección',
      fldName: 'Nombre de la colección',
      fldDesc: 'Descripción',
      filterTitle: 'Reglas de generación (vista previa en vivo)',
      kpiSnapshot: 'Instantánea congelada',
      kpiPreview: 'Vista previa actual',
      kpiDelta: 'Estado',
      deltaSynced: 'Sincronizada',
      deltaDrifted: 'Cambios pendientes',
      savedRuleLbl: 'Resumen de regla guardada:',
      noActiveFilters: 'Sin filtros (todas las obras autorizadas)',
      saveBtn: 'Guardar cambios',
      deleteBtn: 'Eliminar',
      materializeBtn: (n) => 'Materializar / Regenerar Rev #' + n,
      viewerLink: 'Explorar en visor →',
      previewGridTitle: 'Obras coincidentes (vista previa)',
      colTitle: 'Título',
      colType: 'Tipo',
      colYear: 'Año',
      colRes: 'Resolución',
      colSize: 'Tamaño',
      colUnit: 'Unidad',
      colActions: 'Acciones',
      previewAction: 'Vista previa',
      openInViewer: 'Abrir en Visor',
      ownerLabel: 'Propietario:',
      tabMine: 'Mías',
      tabShared: 'Compartidas conmigo',
      tabPublic: 'Públicas',
      filterOwner: 'Propietario (Owner):',
      allOwners: 'Todos los propietarios',
      intersectionBadge: 'Intersección estricta de Bibliotecas autorizadas',
      scopeMine: 'Privada',
      scopeShared: 'Compartida',
      scopePublic: 'Pública',
      roBadge: 'Solo lectura (RO)',
      rwBadge: 'Lectura/Escritura (RW)',
      fldTags: 'Etiquetas personales',
      revLabel: 'Rev',
      itemsUnit: 'obras',
      savedToast: 'Colección guardada',
      deletedToast: 'Colección eliminada',
      nameRequired: 'Introduce un nombre para la colección.',
      confirmDelete: '¿Eliminar esta colección personal?',
      jobQueuedToast: (id, rev) =>
        'Trabajo ' + id + ' (COLLECTION_REFRESH) encolado para Rev #' + rev,
      lastMat: 'Última materialización:',
      neverMat: 'Sin materializar',
      searchGrid: 'Filtrar vista previa…',
      emptyGrid: 'Ninguna obra autorizada coincide con estas reglas.',
      rowsPerPage: 'Filas:',
      prev: 'Anterior',
      next: 'Siguiente',
      pageOf: (p, t) => 'Página ' + p + ' de ' + t,
      showing: (a, b, n) => a + '–' + b + ' de ' + n,
    },
    en: {
      crumbGroup: 'Catalog',
      crumb: 'Collections',
      title: 'Personal collections',
      sub: 'Rule-based materialized collections with frozen snapshots (Rev #N). Every user manages their own collections.',
      personalBadge: 'PERSONAL',
      securityNotice:
        'Collections are strictly personal and never grant access outside authorized Libraries.',
      newBtn: '+ New collection',
      listTitle: 'My collections',
      emptyList: 'You have no personal collections yet. Create one to get started.',
      detailNew: 'New collection',
      fldName: 'Collection name',
      fldDesc: 'Description',
      filterTitle: 'Generation rules (live preview)',
      kpiSnapshot: 'Frozen snapshot',
      kpiPreview: 'Live preview',
      kpiDelta: 'Status',
      deltaSynced: 'In sync',
      deltaDrifted: 'Pending refresh',
      savedRuleLbl: 'Saved rule summary:',
      noActiveFilters: 'No filters (all granted works)',
      saveBtn: 'Save changes',
      deleteBtn: 'Delete',
      materializeBtn: (n) => 'Materialize / Regenerate Rev #' + n,
      viewerLink: 'Explore in viewer →',
      previewGridTitle: 'Matching works (live preview)',
      colTitle: 'Title',
      colType: 'Type',
      colYear: 'Year',
      colRes: 'Resolution',
      colSize: 'Size',
      colUnit: 'Unit',
      colActions: 'Actions',
      previewAction: 'Preview',
      openInViewer: 'Open in Viewer',
      ownerLabel: 'Owner:',
      tabMine: 'Mine',
      tabShared: 'Shared with me',
      tabPublic: 'Public',
      filterOwner: 'Owner:',
      allOwners: 'All owners',
      intersectionBadge: 'Strict intersection with granted Libraries',
      scopeMine: 'Private',
      scopeShared: 'Shared',
      scopePublic: 'Public',
      roBadge: 'Read-only (RO)',
      rwBadge: 'Read/Write (RW)',
      fldTags: 'Personal tags',
      revLabel: 'Rev',
      itemsUnit: 'works',
      savedToast: 'Collection saved',
      deletedToast: 'Collection deleted',
      nameRequired: 'Enter a collection name.',
      confirmDelete: 'Delete this personal collection?',
      jobQueuedToast: (id, rev) => 'Job ' + id + ' (COLLECTION_REFRESH) queued for Rev #' + rev,
      lastMat: 'Last materialized:',
      neverMat: 'Not materialized yet',
      searchGrid: 'Filter preview…',
      emptyGrid: 'No granted works match these rules.',
      rowsPerPage: 'Rows:',
      prev: 'Previous',
      next: 'Next',
      pageOf: (p, t) => 'Page ' + p + ' of ' + t,
      showing: (a, b, n) => a + '–' + b + ' of ' + n,
    },
    ca: {
      crumbGroup: 'Catàleg',
      crumb: 'Col·leccions',
      title: 'Col·leccions personals',
      sub: 'Col·leccions materialitzades per regles de filtre amb revisió congelada (Rev #N). Cada usuari gestiona les seves.',
      personalBadge: 'PERSONAL',
      securityNotice:
        'Les col·leccions són estrictament personals i mai concedeixen accés fora de les Biblioteques autoritzades.',
      newBtn: '+ Nova col·lecció',
      listTitle: 'Les meves col·leccions',
      emptyList: 'Encara no tens col·leccions personals. Crea’n una per començar.',
      detailNew: 'Nova col·lecció',
      fldName: 'Nom de la col·lecció',
      fldDesc: 'Descripció',
      filterTitle: 'Regles de generació (previsualització en viu)',
      kpiSnapshot: 'Instantània congelada',
      kpiPreview: 'Previsualització actual',
      kpiDelta: 'Estat',
      deltaSynced: 'Sincronitzada',
      deltaDrifted: 'Canvis pendents',
      savedRuleLbl: 'Resum de regla desada:',
      noActiveFilters: 'Sense filtres (totes les obres autoritzades)',
      saveBtn: 'Desar canvis',
      deleteBtn: 'Eliminar',
      materializeBtn: (n) => 'Materialitzar / Regenerar Rev #' + n,
      viewerLink: 'Explorar al visor →',
      previewGridTitle: 'Obres coincidents (previsualització)',
      colTitle: 'Títol',
      colType: 'Tipus',
      colYear: 'Any',
      colRes: 'Resolució',
      colSize: 'Mida',
      colUnit: 'Unitat',
      colActions: 'Accions',
      previewAction: 'Vista prèvia',
      openInViewer: 'Obrir al Visor',
      ownerLabel: 'Propietari:',
      tabMine: 'Meves',
      tabShared: 'Compartides amb mi',
      tabPublic: 'Públiques',
      filterOwner: 'Propietari (Owner):',
      allOwners: 'Tots els propietaris',
      intersectionBadge: 'Intersecció estricta amb Biblioteques autoritzades',
      scopeMine: 'Privada',
      scopeShared: 'Compartida',
      scopePublic: 'Pública',
      roBadge: 'Només lectura (RO)',
      rwBadge: 'Lectura/Escriptura (RW)',
      fldTags: 'Etiquetes personals',
      revLabel: 'Rev',
      itemsUnit: 'obres',
      savedToast: 'Col·lecció desada',
      deletedToast: 'Col·lecció eliminada',
      nameRequired: 'Introdueix un nom per a la col·lecció.',
      confirmDelete: 'Eliminar aquesta col·lecció personal?',
      jobQueuedToast: (id, rev) =>
        'Treball ' + id + ' (COLLECTION_REFRESH) encuat per a Rev #' + rev,
      lastMat: 'Última materialització:',
      neverMat: 'Sense materialitzar',
      searchGrid: 'Filtrar previsualització…',
      emptyGrid: 'Cap obra autoritzada coincideix amb aquestes regles.',
      rowsPerPage: 'Files:',
      prev: 'Anterior',
      next: 'Següent',
      pageOf: (p, t) => 'Pàgina ' + p + ' de ' + t,
      showing: (a, b, n) => a + '–' + b + ' de ' + n,
    },
  };

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = String(text);
    return node;
  }

  function defaultFilters() {
    const fb = window.MovieRecordFilterBar;
    if (fb && typeof fb.createDefaultFilters === 'function') {
      return fb.createDefaultFilters();
    }
    return {
      query: '',
      mediaType: 'all',
      unitId: 'all',
      yearFrom: '',
      yearTo: '',
      genre: '',
      cast: '',
      director: '',
      language: 'all',
      subtitle: 'all',
      resolution: 'all',
      videoCodec: 'all',
      audioCodec: 'all',
      hdr: 'all',
      platform: 'all',
      enrichedStatus: 'all',
    };
  }

  function seedCollections(ownerRole) {
    return [
      {
        id: 'col-4k-night',
        owner: ownerRole,
        scope: 'mine',
        access: 'rw',
        sharedWith: [],
        tags: ['4K', 'Sci-Fi'],
        name: 'Noche Sci-Fi 4K',
        description: 'Películas y series en 4K para sesión de fin de semana.',
        filters: Object.assign(defaultFilters(), { resolution: '4K', mediaType: 'movie' }),
        revision: 2,
        snapshotCount: 3,
        snapshotIds: [],
        materializedAt: '2026-12-22T20:15:00Z',
      },
      {
        id: 'col-anime-fav',
        owner: 'curator',
        scope: 'shared',
        access: 'ro',
        sharedWith: [ownerRole],
        tags: ['Anime'],
        name: 'Maratón Anime',
        description: 'Selección compartida de anime dentro de las bibliotecas autorizadas.',
        filters: Object.assign(defaultFilters(), { mediaType: 'anime' }),
        revision: 1,
        snapshotCount: 5,
        snapshotIds: [],
        materializedAt: '2026-12-20T18:00:00Z',
      },
      {
        id: 'col-classics-sub',
        owner: 'admin',
        scope: 'public',
        access: 'ro',
        sharedWith: [],
        tags: ['Clásicos', 'Sub ES'],
        name: 'Clásicos con subtítulos ES',
        description: 'Obras anteriores al año 2005 con subtítulos en español.',
        filters: Object.assign(defaultFilters(), { yearTo: '2005', subtitle: 'es' }),
        revision: 1,
        snapshotCount: 4,
        snapshotIds: [],
        materializedAt: '2026-12-19T11:30:00Z',
      },
    ];
  }

  function loadCollections(ownerRole) {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch (_e) {
      // ignore
    }
    const seed = seedCollections(ownerRole);
    saveCollections(seed);
    return seed;
  }

  function saveCollections(list) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
    } catch (_e) {
      // ignore
    }
  }

  function matchWorks(works, rawFilters) {
    const f = Object.assign(defaultFilters(), rawFilters || {});
    const q = String(f.query || '')
      .trim()
      .toLowerCase();
    const yFrom = f.yearFrom ? Number(f.yearFrom) : null;
    const yTo = f.yearTo ? Number(f.yearTo) : null;
    const genre = String(f.genre || '')
      .trim()
      .toLowerCase();
    const cast = String(f.cast || '')
      .trim()
      .toLowerCase();
    const director = String(f.director || '')
      .trim()
      .toLowerCase();

    return works.filter((w) => {
      if (f.mediaType !== 'all' && w.mediaType !== f.mediaType) return false;
      if (f.unitId !== 'all' && w.unitId !== f.unitId) return false;
      if (f.resolution !== 'all' && w.resolution !== f.resolution) return false;
      if (f.videoCodec !== 'all' && w.videoCodec !== f.videoCodec) return false;
      if (f.audioCodec !== 'all' && w.audioCodec !== f.audioCodec) return false;
      if (f.subtitle !== 'all') {
        const subs = Array.isArray(w.subtitles) ? w.subtitles : [];
        if (!subs.includes(f.subtitle)) return false;
      }
      if (f.hdr !== 'all') {
        const pathLow = String(w.rawPath || '').toLowerCase();
        if (f.hdr === 'hdr10' && !pathLow.includes('hdr')) return false;
        if (f.hdr === 'dv' && !pathLow.includes('dv') && !pathLow.includes('vision')) return false;
        if (f.hdr === 'sdr' && (pathLow.includes('hdr') || pathLow.includes('vision')))
          return false;
      }
      if (f.platform !== 'all') {
        const pLow = String(w.rawPath || '').toLowerCase();
        if (!pLow.includes(String(f.platform).toLowerCase())) return false;
      }
      if (yFrom && Number(w.year) < yFrom) return false;
      if (yTo && Number(w.year) > yTo) return false;
      if (q) {
        const hay = [w.title, w.name, w.rawPath, w.mediaType, w.year].join(' ').toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (
        genre &&
        !String(w.rawPath || '')
          .toLowerCase()
          .includes(genre)
      )
        return false;
      if (
        cast &&
        !String(w.rawPath || '')
          .toLowerCase()
          .includes(cast)
      )
        return false;
      if (
        director &&
        !String(w.rawPath || '')
          .toLowerCase()
          .includes(director)
      )
        return false;
      return true;
    });
  }

  function summarizeFilters(filters, L) {
    const f = Object.assign(defaultFilters(), filters || {});
    const parts = [];
    Object.keys(f).forEach((k) => {
      const v = f[k];
      if (v && v !== 'all') {
        parts.push(k + '=' + v);
      }
    });
    return parts.length ? parts.join(' · ') : L.noActiveFilters;
  }

  async function init() {
    const shell = window.MovieRecordShell;
    const store = window.MovieRecordCatalogStore;
    const filterBar = window.MovieRecordFilterBar;
    const grid = window.MovieRecordDataGrid;
    if (!shell) return;

    const { main } = await shell.mountShell({ page: 'collections' });

    if (store && typeof store.ensureRuntimeLoaded === 'function') {
      try {
        await store.ensureRuntimeLoaded();
      } catch (_e) {
        // keep synthetic fallback
      }
    }

    const role = shell.prefs.get().role || 'viewer';
    let collections = loadCollections(role);
    let activeScope = 'mine'; // 'mine' | 'shared' | 'public'
    let ownerFilter = 'all'; // admin-only filter
    let selectedId = collections[0] ? collections[0].id : null;
    let draft = selectedId ? cloneCol(collections[0]) : createEmptyDraft(role);
    let advOpen = false;

    function cloneCol(c) {
      return {
        id: c.id,
        owner: c.owner || role,
        scope: c.scope || 'mine',
        access: c.access || 'rw',
        sharedWith: Array.isArray(c.sharedWith) ? c.sharedWith.slice() : [],
        tags: Array.isArray(c.tags) ? c.tags.slice() : [],
        name: c.name || '',
        description: c.description || '',
        filters: Object.assign(defaultFilters(), c.filters || {}),
        revision: Number(c.revision) || 1,
        snapshotCount: Number(c.snapshotCount) || 0,
        snapshotIds: Array.isArray(c.snapshotIds) ? c.snapshotIds.slice() : [],
        materializedAt: c.materializedAt || null,
      };
    }

    function createEmptyDraft(ownerRole) {
      return {
        id: null,
        owner: ownerRole,
        scope: 'mine',
        access: 'rw',
        sharedWith: [],
        tags: [],
        name: '',
        description: '',
        filters: defaultFilters(),
        revision: 0,
        snapshotCount: 0,
        snapshotIds: [],
        materializedAt: null,
      };
    }

    function getL() {
      return TXT[shell.prefs.get().language] || TXT.es;
    }

    function canEditCollection(col, currentRole) {
      if (!col || !col.id) return true;
      if (col.owner === currentRole) return true;
      if (col.scope === 'shared' && col.access === 'rw') return true;
      if (col.scope === 'public' && col.access === 'rw') return true;
      return false;
    }

    function getOwnerCollections() {
      const currentRole = shell.prefs.get().role || 'viewer';
      const isAdmin = currentRole === 'admin';
      return collections.filter((c) => {
        const s = c.scope || 'mine';
        if (s !== activeScope) return false;
        if (isAdmin && ownerFilter !== 'all' && c.owner !== ownerFilter) return false;
        if (activeScope === 'mine') return isAdmin || c.owner === currentRole;
        return true;
      });
    }

    function render() {
      const L = getL();
      const currentRole = shell.prefs.get().role || 'viewer';
      const works = store && typeof store.getWorks === 'function' ? store.getWorks() : [];
      const units = store && typeof store.getUnits === 'function' ? store.getUnits() : [];
      const ownerCols = getOwnerCollections();

      main.textContent = '';

      // Breadcrumbs
      const bc = el('nav', 'mr-breadcrumbs');
      bc.setAttribute('aria-label', 'Breadcrumb');
      bc.append(el('span', '', L.crumbGroup), el('span', '', '/'), el('span', '', L.crumb));
      main.appendChild(bc);

      // Header
      const head = el('div', 'mr-page-head');
      const headTxt = el('div');
      headTxt.appendChild(el('h1', 'mr-page-head__title', L.title));
      headTxt.appendChild(el('p', 'mr-page-head__sub', L.sub));
      const headAct = el('div', 'mr-page-head__actions');
      const newBtn = el('button', 'btn btn-sm btn-primary', L.newBtn);
      newBtn.type = 'button';
      newBtn.addEventListener('click', () => {
        selectedId = null;
        draft = createEmptyDraft(currentRole);
        render();
      });
      headAct.appendChild(newBtn);
      head.append(headTxt, headAct);
      main.appendChild(head);

      // Personal / Authorization notice + strict Library-grant intersection badge
      const notice = el('div', 'mr-col-notice');
      notice.appendChild(el('span', 'mr-col-badge mr-col-badge--accent', L.personalBadge));
      notice.appendChild(el('span', 'mr-col-badge mr-col-badge--ok', L.intersectionBadge));
      notice.appendChild(el('span', '', L.securityNotice));
      main.appendChild(notice);

      // Scope tabs (Mías / Compartidas conmigo / Públicas) + Admin-only Owner filter
      const toolbar = el('div', 'mr-col-toolbar');
      const tabs = el('div', 'mr-col-tabs');
      tabs.setAttribute('role', 'tablist');
      [
        ['mine', L.tabMine],
        ['shared', L.tabShared],
        ['public', L.tabPublic],
      ].forEach(([scopeKey, label]) => {
        const btn = el('button', 'mr-col-tab' + (activeScope === scopeKey ? ' is-active' : ''));
        btn.type = 'button';
        btn.setAttribute('role', 'tab');
        btn.setAttribute('aria-selected', String(activeScope === scopeKey));
        btn.textContent = label;
        btn.addEventListener('click', () => {
          activeScope = scopeKey;
          const nextList = getOwnerCollections();
          selectedId = nextList[0] ? nextList[0].id : null;
          draft = selectedId ? cloneCol(nextList[0]) : createEmptyDraft(currentRole);
          render();
        });
        tabs.appendChild(btn);
      });
      toolbar.appendChild(tabs);

      if (currentRole === 'admin') {
        const owners = Array.from(new Set(collections.map((c) => c.owner).filter(Boolean)));
        const ownerWrap = el('label', 'mr-col-owner-filter');
        ownerWrap.appendChild(el('span', '', L.filterOwner));
        const ownerSel = el('select', 'form-select form-select-sm');
        ownerSel.style.width = 'auto';
        const allOpt = el('option', '', L.allOwners);
        allOpt.value = 'all';
        ownerSel.appendChild(allOpt);
        owners.forEach((ow) => {
          const opt = el('option', '', ow);
          opt.value = ow;
          if (ownerFilter === ow) opt.selected = true;
          ownerSel.appendChild(opt);
        });
        ownerSel.addEventListener('change', () => {
          ownerFilter = ownerSel.value;
          render();
        });
        ownerWrap.appendChild(ownerSel);
        toolbar.appendChild(ownerWrap);
      }
      main.appendChild(toolbar);

      // Two-column layout
      const layout = el('div', 'mr-col-layout');

      // Left: Personal collection list
      const leftPanel = el('section', 'mr-col-panel');
      const leftHead = el('div', 'mr-col-panel__head');
      leftHead.appendChild(el('h2', 'mr-col-panel__title', L.listTitle));
      leftHead.appendChild(el('span', 'mr-col-badge', String(ownerCols.length)));
      leftPanel.appendChild(leftHead);

      if (!ownerCols.length) {
        leftPanel.appendChild(el('div', 'mr-col-empty', L.emptyList));
      } else {
        const listEl = el('div', 'mr-col-list');
        ownerCols.forEach((col) => {
          const item = el('button', 'mr-col-item' + (col.id === selectedId ? ' is-selected' : ''));
          item.type = 'button';
          const top = el('div', 'mr-col-item__top');
          top.appendChild(el('span', 'mr-col-item__name', col.name));
          top.appendChild(
            el(
              'span',
              'mr-col-badge mr-col-badge--accent',
              L.revLabel + ' #' + (col.revision || 1),
            ),
          );
          const meta = el('div', 'mr-col-item__meta');
          meta.appendChild(el('span', '', (col.snapshotCount || 0) + ' ' + L.itemsUnit));
          meta.appendChild(el('span', '', L.ownerLabel + ' ' + (col.owner || currentRole)));
          item.append(top, meta);
          item.addEventListener('click', () => {
            selectedId = col.id;
            draft = cloneCol(col);
            render();
          });
          listEl.appendChild(item);
        });
        leftPanel.appendChild(listEl);
      }
      layout.appendChild(leftPanel);

      // Right: Collection Editor + FilterBar + Materialized Snapshot + Live Preview Grid
      const canEdit = canEditCollection(draft, currentRole);
      const rightPanel = el('section', 'mr-col-panel');
      const rightHead = el('div', 'mr-col-panel__head');
      rightHead.appendChild(
        el('h2', 'mr-col-panel__title', draft.id ? draft.name || L.detailNew : L.detailNew),
      );
      const badgeRow = el('div', 'mr-col-badges-row');
      badgeRow.appendChild(
        el(
          'span',
          'mr-col-badge ' + (canEdit ? 'mr-col-badge--ok' : 'mr-col-badge--warn'),
          canEdit ? L.rwBadge : L.roBadge,
        ),
      );
      badgeRow.appendChild(
        el('span', 'mr-col-badge mr-col-badge--accent', L.revLabel + ' #' + (draft.revision || 0)),
      );
      rightHead.appendChild(badgeRow);
      rightPanel.appendChild(rightHead);

      // Metadata inputs
      const fields = el('div', 'mr-col-fields');
      const nameLbl = el('label', 'mr-col-field');
      nameLbl.appendChild(el('span', 'mr-col-field__lbl', L.fldName));
      const nameInp = el('input', 'form-control form-control-sm');
      nameInp.type = 'text';
      nameInp.disabled = !canEdit;
      nameInp.value = draft.name;
      nameInp.addEventListener('input', () => {
        draft.name = nameInp.value;
      });
      nameLbl.appendChild(nameInp);

      const descLbl = el('label', 'mr-col-field');
      descLbl.appendChild(el('span', 'mr-col-field__lbl', L.fldDesc));
      const descInp = el('input', 'form-control form-control-sm');
      descInp.type = 'text';
      descInp.disabled = !canEdit;
      descInp.value = draft.description;
      descInp.addEventListener('input', () => {
        draft.description = descInp.value;
      });
      descLbl.appendChild(descInp);
      fields.append(nameLbl, descLbl);
      rightPanel.appendChild(fields);

      // Custom collection tags via MovieRecordTagPicker (no global Master dialog)
      const tagsField = el('div', 'mr-col-field');
      tagsField.appendChild(el('span', 'mr-col-field__lbl', L.fldTags));
      const tagsHost = el('div');
      if (window.MovieRecordTagPicker && typeof window.MovieRecordTagPicker.render === 'function') {
        const tagOpts = Array.from(
          new Set(
            collections
              .reduce((acc, c) => acc.concat(Array.isArray(c.tags) ? c.tags : []), [])
              .concat(Array.isArray(draft.tags) ? draft.tags : []),
          ),
        ).map((t) => ({ value: t, label: t }));
        window.MovieRecordTagPicker.render(tagsHost, {
          options: tagOpts,
          selected: Array.isArray(draft.tags) ? draft.tags : [],
          multiple: true,
          allowCreate: canEdit,
          readOnly: !canEdit,
          onChange: (next) => {
            if (!canEdit) return;
            draft.tags = Array.isArray(next) ? next.slice() : [];
          },
        });
      }
      tagsField.appendChild(tagsHost);
      rightPanel.appendChild(tagsField);

      // Live preview matching works
      const matched = matchWorks(works, draft.filters);
      const isDrifted = draft.id && matched.length !== draft.snapshotCount;

      // KPIs: Frozen snapshot vs Live preview
      const kpis = el('div', 'mr-col-metrics');
      const k1 = el('div', 'mr-col-kpi');
      k1.appendChild(el('span', 'mr-col-kpi__lbl', L.kpiSnapshot));
      k1.appendChild(
        el(
          'span',
          'mr-col-kpi__val',
          (draft.snapshotCount || 0) + ' (' + L.revLabel + ' #' + (draft.revision || 0) + ')',
        ),
      );

      const k2 = el('div', 'mr-col-kpi');
      k2.appendChild(el('span', 'mr-col-kpi__lbl', L.kpiPreview));
      k2.appendChild(el('span', 'mr-col-kpi__val', String(matched.length)));

      const k3 = el('div', 'mr-col-kpi');
      k3.appendChild(el('span', 'mr-col-kpi__lbl', L.kpiDelta));
      const statusBadge = el(
        'span',
        'mr-col-badge ' + (isDrifted ? 'mr-col-badge--warn' : 'mr-col-badge--ok'),
        isDrifted ? L.deltaDrifted : L.deltaSynced,
      );
      k3.appendChild(statusBadge);
      kpis.append(k1, k2, k3);
      rightPanel.appendChild(kpis);

      // Saved rule summary + last materialized timestamp
      const ruleBox = el('div', 'mr-col-rules-box');
      ruleBox.appendChild(el('strong', '', L.savedRuleLbl + ' '));
      ruleBox.appendChild(document.createTextNode(summarizeFilters(draft.filters, L)));
      rightPanel.appendChild(ruleBox);

      if (draft.materializedAt) {
        rightPanel.appendChild(
          el('div', 'mr-mono', L.lastMat + ' ' + new Date(draft.materializedAt).toLocaleString()),
        );
      } else {
        rightPanel.appendChild(el('div', 'mr-mono', L.lastMat + ' ' + L.neverMat));
      }

      // FilterBar mount
      rightPanel.appendChild(el('h3', 'mr-col-field__lbl', L.filterTitle));
      const fbMount = el('div');
      rightPanel.appendChild(fbMount);

      // Action buttons
      const actions = el('div', 'mr-col-actions');
      const saveBtn = el('button', 'btn btn-sm btn-primary', L.saveBtn);
      saveBtn.type = 'button';
      saveBtn.addEventListener('click', () => {
        const cleanName = String(draft.name || '').trim();
        if (!cleanName) {
          shell.toast(L.nameRequired, 'error');
          nameInp.focus();
          return;
        }
        draft.name = cleanName;
        if (!draft.id) {
          draft.id = 'col-' + Date.now().toString(36);
          draft.owner = currentRole;
          draft.revision = 1;
          draft.snapshotCount = matched.length;
          draft.snapshotIds = matched.map((w) => w.id);
          draft.materializedAt = new Date().toISOString();
          collections.unshift(cloneCol(draft));
          selectedId = draft.id;
        } else {
          const idx = collections.findIndex((c) => c.id === draft.id);
          if (idx !== -1) collections[idx] = cloneCol(draft);
        }
        saveCollections(collections);
        shell.toast(L.savedToast);
        render();
      });

      const nextRev = (Number(draft.revision) || 0) + 1;
      const matBtn = el('button', 'btn btn-sm btn-outline-primary', L.materializeBtn(nextRev));
      matBtn.type = 'button';
      matBtn.addEventListener('click', () => {
        const cleanName = String(draft.name || '').trim();
        if (!cleanName) {
          shell.toast(L.nameRequired, 'error');
          nameInp.focus();
          return;
        }
        draft.name = cleanName;
        if (!draft.id) {
          draft.id = 'col-' + Date.now().toString(36);
          draft.owner = currentRole;
          collections.unshift(cloneCol(draft));
          selectedId = draft.id;
        }
        draft.revision = nextRev;
        draft.snapshotCount = matched.length;
        draft.snapshotIds = matched.map((w) => w.id);
        draft.materializedAt = new Date().toISOString();
        const idx = collections.findIndex((c) => c.id === draft.id);
        if (idx !== -1) collections[idx] = cloneCol(draft);
        saveCollections(collections);

        // Dispatch COLLECTION_REFRESH job in MovieRecordShell.jobs
        let jobId = 'JOB-COL';
        if (shell.jobs && typeof shell.jobs.add === 'function') {
          const created = shell.jobs.add({
            type: 'COLLECTION_REFRESH',
            title: 'COLLECTION_REFRESH · ' + draft.name + ' (Rev #' + nextRev + ')',
            source: 'Personal collection (' + draft.id + ')',
            status: 'completed',
            progress: 100,
            itemsTotal: matched.length,
            itemsDone: matched.length,
            logs: [
              '[' +
                new Date().toISOString().slice(11, 19) +
                '] INFO  Materialized collection ' +
                draft.name +
                ' -> Rev #' +
                nextRev +
                ' (' +
                matched.length +
                ' works)',
            ],
          });
          if (created && created.id) jobId = created.id;
        }
        shell.toast(L.jobQueuedToast(jobId, nextRev));
        render();
      });

      actions.append(saveBtn, matBtn);

      if (draft.id) {
        const viewerHref =
          'viewer.html?collection=' +
          encodeURIComponent(draft.id) +
          '&rev=' +
          encodeURIComponent(String(draft.revision || 1));
        const viewLink = el('a', 'btn btn-sm btn-outline-secondary', L.viewerLink);
        viewLink.href = viewerHref;
        actions.appendChild(viewLink);

        const delBtn = el('button', 'btn btn-sm btn-outline-danger', L.deleteBtn);
        delBtn.type = 'button';
        delBtn.addEventListener('click', () => {
          if (!window.confirm(L.confirmDelete)) return;
          collections = collections.filter((c) => c.id !== draft.id);
          saveCollections(collections);
          const nextList = getOwnerCollections();
          selectedId = nextList[0] ? nextList[0].id : null;
          draft = selectedId ? cloneCol(nextList[0]) : createEmptyDraft(currentRole);
          shell.toast(L.deletedToast, 'warn');
          render();
        });
        actions.appendChild(delBtn);
      }
      rightPanel.appendChild(actions);

      // Preview DataGrid
      rightPanel.appendChild(el('h3', 'mr-col-field__lbl', L.previewGridTitle));
      const gridMount = el('div');
      rightPanel.appendChild(gridMount);

      const renderPreviewGrid = (rows) => {
        gridMount.textContent = '';
        if (grid && typeof grid.create === 'function') {
          grid.create(gridMount, {
            rows,
            pageSize: 10,
            sortKey: 'title',
            sortDir: 'asc',
            columns: [
              { key: 'title', label: L.colTitle },
              { key: 'mediaType', label: L.colType, mono: true },
              { key: 'year', label: L.colYear, mono: true, align: 'end' },
              { key: 'resolution', label: L.colRes, mono: true },
              {
                key: 'size',
                label: L.colSize,
                mono: true,
                align: 'end',
                sortValue: (r) => Number(r.size) || 0,
                render: (r) =>
                  store && typeof store.formatBytes === 'function'
                    ? store.formatBytes(r.size)
                    : String(r.size || 0),
              },
              { key: 'unitId', label: L.colUnit, mono: true },
              {
                key: 'actions',
                label: L.colActions,
                sortable: false,
                render: (row) => {
                  const icons = window.MovieRecordIcons;
                  const fromHref =
                    'collections.html' +
                    (draft.id ? '?collection=' + encodeURIComponent(draft.id) : '');
                  const wrap = el('div', 'd-inline-flex align-items-center gap-1');
                  const previewBtn = icons.button({
                    icon: 'eye',
                    label: L.previewAction,
                    variant: 'btn-outline-secondary',
                    onClick: () => {
                      if (
                        window.MovieRecordPreviewDrawer &&
                        typeof window.MovieRecordPreviewDrawer.open === 'function'
                      ) {
                        window.MovieRecordPreviewDrawer.open(row, { from: fromHref });
                      }
                    },
                  });
                  const openLink = icons.link({
                    icon: 'externalLink',
                    label: L.openInViewer,
                    variant: 'btn-outline-secondary',
                    href:
                      'viewer-detail.html?item=' +
                      encodeURIComponent(row.id) +
                      '&from=' +
                      encodeURIComponent(fromHref),
                  });
                  openLink.addEventListener('click', (ev) => ev.stopPropagation());
                  wrap.append(previewBtn, openLink);
                  return wrap;
                },
              },
            ],
            labels: {
              searchPlaceholder: L.searchGrid,
              rowsPerPage: L.rowsPerPage,
              empty: L.emptyGrid,
              prev: L.prev,
              next: L.next,
              pageOf: L.pageOf,
              showing: L.showing,
            },
            onRowClick: (row) => {
              const fromHref =
                'collections.html' +
                (draft.id ? '?collection=' + encodeURIComponent(draft.id) : '');
              if (
                window.MovieRecordPreviewDrawer &&
                typeof window.MovieRecordPreviewDrawer.open === 'function'
              ) {
                window.MovieRecordPreviewDrawer.open(row, { from: fromHref });
              }
            },
          });
        }
      };

      const updateMetricsOnly = () => {
        const nextMatched = matchWorks(works, draft.filters);
        const nextDrifted = draft.id && nextMatched.length !== draft.snapshotCount;
        k2.querySelector('.mr-col-kpi__val').textContent = String(nextMatched.length);
        statusBadge.className =
          'mr-col-badge ' + (nextDrifted ? 'mr-col-badge--warn' : 'mr-col-badge--ok');
        statusBadge.textContent = nextDrifted ? L.deltaDrifted : L.deltaSynced;
        ruleBox.textContent = '';
        ruleBox.appendChild(el('strong', '', L.savedRuleLbl + ' '));
        ruleBox.appendChild(document.createTextNode(summarizeFilters(draft.filters, L)));
        renderPreviewGrid(nextMatched);
      };

      if (filterBar && typeof filterBar.render === 'function') {
        filterBar.render(fbMount, {
          idPrefix: 'mr-col-fb',
          value: draft.filters,
          units,
          advancedOpen: advOpen,
          onToggleAdvanced: (open) => {
            advOpen = open;
          },
          onChange: (nextFilters, nextAdvOpen) => {
            advOpen = nextAdvOpen;
            draft.filters = nextFilters;
            updateMetricsOnly();
          },
        });
      }

      renderPreviewGrid(matched);
      layout.appendChild(rightPanel);
      main.appendChild(layout);
    }

    shell.prefs.subscribe(() => render());
    document.addEventListener('mr:catalog-change', () => render());
    render();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
