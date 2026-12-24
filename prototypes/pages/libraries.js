/* MovieRecord Prototype Studio v6 — Dynamic Libraries, Access Groups & Library Inspector
 * - Role-aware UX: admin gets CRUD + Access Group assignment controls; non-admin sees calm
 *   read-only badge and mutation controls hidden (UI visibility ≠ server authorization).
 * - Dynamic Library model: selected storage folders (MovieRecordFolderTreePicker),
 *   Content Types (movie, series, anime, game, audio, doc), and assigned Access Groups
 *   loaded from mr.proto.masters when available.
 * - Library Inspector: MovieRecordFilterBar (default + collapsible Advanced Filters)
 *   + MovieRecordDataGrid (10/25/50/100) with "Ver en visor →" per row.
 * - Clear link to collections.html for personal materialized Collections.
 * Zero external requests. Strict textContent rendering. Localized es / en / ca.
 */
(function () {
  'use strict';

  const LIBS_KEY = 'mr.proto.libraries';
  const MASTERS_KEY = 'mr.proto.masters';
  const VIEW_MODE_KEY = 'mr.proto.libraries.viewMode';
  const DEFAULT_GROUPS = ['Familia', 'Infantil', 'Invitado'];
  const DEFAULT_SIDECAR_EXTS = [
    '.srt',
    '.ass',
    '.ssa',
    '.sub',
    '.idx',
    '.vtt',
    '.nfo',
    '.xml',
    '.txt',
    '.jpg',
    '.png',
    '.webp',
  ];
  const CONTENT_TYPES = ['movie', 'series', 'anime', 'game', 'audio'];
  const ALL_MEDIA_TYPES = ['movie', 'series', 'anime', 'game', 'audio', 'doc'];

  const TXT = {
    es: {
      crumbHome: 'Inicio',
      crumb: 'Bibliotecas',
      title: 'Bibliotecas dinámicas',
      sub: 'Vistas dinámicas definidas por carpetas de almacenamiento, tipos de contenido y grupos de acceso asignados.',
      simBadge: 'SIMULATION · browser-only',
      readOnlyBadge: 'Solo lectura',
      readOnlyNote:
        'Modo solo lectura: crear, editar, eliminar o cambiar grupos requiere rol admin.',
      collectionsLinkTitle: 'Colecciones personales materializadas',
      collectionsLinkSub:
        'Para listas manuales, sagas y selecciones por usuario que no conceden acceso, gestiona tus colecciones.',
      collectionsLinkCta: 'Abrir Colecciones →',
      searchPlaceholder: 'Filtrar bibliotecas…',
      viewTable: 'Tabla',
      viewCards: 'Tarjetas',
      backToLibs: '← Volver a Bibliotecas',
      primaryFilesCount: (m, k) => m + ' ficheros principales · ' + k + ' sidecars excluidos',
      confirmAddMaster: (masterName, val) =>
        '¿Añadir "' + val + '" al maestro global "' + masterName + '"?',
      colLibName: 'Biblioteca',
      colLibVis: 'Visibilidad',
      colLibTypes: 'Tipos',
      colLibGroups: 'Grupos',
      colLibItems: 'Elementos',
      colLibSize: 'Tamaño',
      colLibRev: 'Rev.',
      colLibActions: 'Acciones',
      filterAll: 'Todas',
      visPrivate: 'Privada',
      visProfiles: 'Por grupos',
      visPublic: 'Pública',
      createLib: '+ Crear biblioteca',
      editLib: 'Editar',
      deleteLib: 'Eliminar',
      inspectBtn: 'Inspeccionar',
      inspectingBadge: 'En inspector',
      exploreViewer: 'Explorar en visor →',
      makePublic: 'Hacer pública',
      makePrivate: 'Volver a privada',
      publishRev: 'Publicar Rev',
      rollbackRev: 'Rollback',
      revLbl: 'Rev activa:',
      itemsLbl: 'elementos',
      foldersLbl: 'carpetas',
      allFolders: 'Todas las carpetas',
      allTypes: 'Todos los tipos',
      noGroups: 'Sin grupos asignados',
      emptyLibs: 'Ninguna biblioteca coincide con el filtro actual.',
      groupsTitle: 'Grupos de acceso asignados',
      groupsSub: 'Define qué grupos de acceso pueden consultar cada biblioteca dinámica.',
      manageMastersLink: 'Gestionar grupos',
      colGroup: 'Grupo de acceso',
      grantedLbl: 'Concedido',
      deniedLbl: 'Sin acceso',
      inspectorTitle: 'Inspector de biblioteca',
      inspectorSub:
        'Explora los elementos que coinciden actualmente con la biblioteca seleccionada.',
      inspectorLibLbl: 'Biblioteca:',
      inspectorOpenViewer: 'Abrir biblioteca en visor →',
      inspectorCount: (n, total) => n + ' de ' + total + ' elementos',
      inspectorEmpty: 'No hay elementos en esta biblioteca con los filtros actuales.',
      advFiltersLbl: 'Filtros avanzados',
      resetFiltersLbl: 'Limpiar',
      searchWorksPh: 'Buscar título, actor, ruta…',
      colTitle: 'Título',
      colType: 'Tipo',
      colYear: 'Año',
      colRes: 'Res.',
      colSize: 'Tamaño',
      colPath: 'Ruta',
      colAction: 'Visor',
      viewInViewer: 'Ver en visor →',
      rowsPerPage: 'Filas:',
      prev: 'Anterior',
      next: 'Siguiente',
      pageOf: (p, t) => 'Página ' + p + ' de ' + t,
      showingGrid: (f, to, total) => f + '–' + to + ' de ' + total,
      modalCreateTitle: 'Crear biblioteca dinámica',
      modalEditTitle: 'Editar biblioteca dinámica',
      fieldName: 'Nombre',
      fieldDesc: 'Descripción',
      fieldVis: 'Visibilidad',
      fieldFolders: 'Carpetas y raíces de almacenamiento',
      fieldFoldersHint: 'Sin selección = todo el almacenamiento.',
      selectedFoldersCount: (n) =>
        n === 0 ? 'Todas las carpetas' : n + ' carpeta(s) seleccionada(s)',
      fieldTypes: 'Tipos de contenido (vacío = todos)',
      fieldGroups: 'Grupos de acceso asignados',
      livePreview: 'Coincidencias en vivo:',
      cancel: 'Cancelar',
      save: 'Guardar',
      saveChanges: 'Guardar cambios',
      confirmPublicTitle: 'Confirmar: hacer biblioteca pública',
      confirmPublicBody:
        'Al marcar esta biblioteca como Pública, cualquier usuario del catálogo podrá ver sus metadatos. No publiques bibliotecas con contenido personal o privado.',
      confirmPublicCheck: 'Entiendo que los metadatos de esta biblioteca serán públicos.',
      confirmPublicBtn: 'Sí, hacer pública',
      confirmDeleteTitle: 'Confirmar eliminación de biblioteca',
      confirmDeleteBody:
        'Se eliminará la definición de la biblioteca. Los archivos en almacenamiento NO se modifican.',
      confirmDeleteBtn: 'Eliminar biblioteca',
      nameRequired: 'Introduce un nombre para la biblioteca.',
      publicAckRequired: 'Confirma el aviso de privacidad antes de guardar como Pública.',
      toastCreated: 'Biblioteca creada: ',
      toastUpdated: 'Biblioteca actualizada: ',
      toastDeleted: 'Biblioteca eliminada: ',
      toastPublished: 'Publicación registrada en Jobs: ',
      toastRollback: 'Rollback completado a ',
      toastPublic: 'Biblioteca marcada como PÚBLICA: ',
      toastPrivate: 'Biblioteca devuelta a Privada: ',
      mediaLabels: {
        movie: 'Películas',
        series: 'Series',
        anime: 'Anime',
        game: 'Juegos',
        rom: 'Juegos',
        audio: 'Audio',
        doc: 'Documentales',
      },
    },
    en: {
      crumbHome: 'Dashboard',
      crumb: 'Libraries',
      title: 'Dynamic libraries',
      sub: 'Dynamic views defined by selected storage folders, content types, and assigned access groups.',
      simBadge: 'SIMULATION · browser-only',
      readOnlyBadge: 'Read-only',
      readOnlyNote:
        'Read-only mode: creating, editing, deleting, or assigning access groups requires the admin role.',
      collectionsLinkTitle: 'Personal materialized collections',
      collectionsLinkSub:
        'For manual lists, sagas, and per-user selections that do not grant access, manage your collections.',
      collectionsLinkCta: 'Open Collections →',
      searchPlaceholder: 'Filter libraries…',
      viewTable: 'Table',
      viewCards: 'Cards',
      backToLibs: '← Back to Libraries',
      primaryFilesCount: (m, k) => m + ' primary files · ' + k + ' sidecars excluded',
      confirmAddMaster: (masterName, val) =>
        'Add "' + val + '" to global master "' + masterName + '"?',
      colLibName: 'Library',
      colLibVis: 'Visibility',
      colLibTypes: 'Types',
      colLibGroups: 'Groups',
      colLibItems: 'Items',
      colLibSize: 'Size',
      colLibRev: 'Rev.',
      colLibActions: 'Actions',
      filterAll: 'All',
      visPrivate: 'Private',
      visProfiles: 'By groups',
      visPublic: 'Public',
      createLib: '+ Create library',
      editLib: 'Edit',
      deleteLib: 'Delete',
      inspectBtn: 'Inspect',
      inspectingBadge: 'In inspector',
      exploreViewer: 'Explore in viewer →',
      makePublic: 'Make public',
      makePrivate: 'Set private',
      publishRev: 'Publish Rev',
      rollbackRev: 'Rollback',
      revLbl: 'Active Rev:',
      itemsLbl: 'items',
      foldersLbl: 'folders',
      allFolders: 'All folders',
      allTypes: 'All types',
      noGroups: 'No groups assigned',
      emptyLibs: 'No libraries match the current filter.',
      groupsTitle: 'Assigned access groups',
      groupsSub: 'Define which access groups can browse each dynamic library.',
      manageMastersLink: 'Manage groups',
      colGroup: 'Access group',
      grantedLbl: 'Granted',
      deniedLbl: 'No access',
      inspectorTitle: 'Library Inspector',
      inspectorSub: 'Inspect the catalog items currently matching the selected library.',
      inspectorLibLbl: 'Library:',
      inspectorOpenViewer: 'Open library in viewer →',
      inspectorCount: (n, total) => n + ' of ' + total + ' items',
      inspectorEmpty: 'No items match the current filters in this library.',
      advFiltersLbl: 'Advanced filters',
      resetFiltersLbl: 'Clear',
      searchWorksPh: 'Search title, actor, path…',
      colTitle: 'Title',
      colType: 'Type',
      colYear: 'Year',
      colRes: 'Res.',
      colSize: 'Size',
      colPath: 'Path',
      colAction: 'Viewer',
      viewInViewer: 'View in viewer →',
      rowsPerPage: 'Rows:',
      prev: 'Previous',
      next: 'Next',
      pageOf: (p, t) => 'Page ' + p + ' of ' + t,
      showingGrid: (f, to, total) => f + '–' + to + ' of ' + total,
      modalCreateTitle: 'Create dynamic library',
      modalEditTitle: 'Edit dynamic library',
      fieldName: 'Name',
      fieldDesc: 'Description',
      fieldVis: 'Visibility',
      fieldFolders: 'Storage roots & folders',
      fieldFoldersHint: 'Unchecked = all storage roots.',
      selectedFoldersCount: (n) => (n === 0 ? 'All folders' : n + ' folder(s) selected'),
      fieldTypes: 'Content types (empty = all)',
      fieldGroups: 'Assigned access groups',
      livePreview: 'Live matches:',
      cancel: 'Cancel',
      save: 'Save',
      saveChanges: 'Save changes',
      confirmPublicTitle: 'Confirm: make library public',
      confirmPublicBody:
        'Making this library Public allows any catalog user to view its metadata. Do not publish libraries containing personal or private content.',
      confirmPublicCheck: 'I understand that this library metadata will be visible publicly.',
      confirmPublicBtn: 'Yes, make public',
      confirmDeleteTitle: 'Confirm library deletion',
      confirmDeleteBody: 'This removes the library definition. Files in storage are NOT modified.',
      confirmDeleteBtn: 'Delete library',
      nameRequired: 'Please enter a library name.',
      publicAckRequired: 'Please confirm the privacy notice before saving as Public.',
      toastCreated: 'Library created: ',
      toastUpdated: 'Library updated: ',
      toastDeleted: 'Library deleted: ',
      toastPublished: 'Publish job queued in Jobs: ',
      toastRollback: 'Rolled back to ',
      toastPublic: 'Library set to PUBLIC: ',
      toastPrivate: 'Library set to Private: ',
      mediaLabels: {
        movie: 'Movies',
        series: 'Series',
        anime: 'Anime',
        game: 'Games',
        rom: 'Games',
        audio: 'Audio',
        doc: 'Documentaries',
      },
    },
    ca: {
      crumbHome: 'Inici',
      crumb: 'Biblioteques',
      title: 'Biblioteques dinàmiques',
      sub: 'Vistes dinàmiques definides per carpetes d’emmagatzematge, tipus de contingut i grups d’accés assignats.',
      simBadge: 'SIMULATION · browser-only',
      readOnlyBadge: 'Només lectura',
      readOnlyNote:
        'Mode només lectura: crear, editar, eliminar o assignar grups requereix rol admin.',
      collectionsLinkTitle: 'Col·leccions personals materialitzades',
      collectionsLinkSub:
        'Per a llistes manuals, sagues i seleccions per usuari que no concedeixen accés, gestiona les teves col·leccions.',
      collectionsLinkCta: 'Obre Col·leccions →',
      searchPlaceholder: 'Filtra biblioteques…',
      viewTable: 'Taula',
      viewCards: 'Targetes',
      backToLibs: '← Torna a Biblioteques',
      primaryFilesCount: (m, k) => m + ' fitxers principals · ' + k + ' sidecars exclosos',
      confirmAddMaster: (masterName, val) =>
        'Vols afegir "' + val + '" al mestre global "' + masterName + '"?',
      colLibName: 'Biblioteca',
      colLibVis: 'Visibilitat',
      colLibTypes: 'Tipus',
      colLibGroups: 'Grups',
      colLibItems: 'Elements',
      colLibSize: 'Mida',
      colLibRev: 'Rev.',
      colLibActions: 'Accions',
      filterAll: 'Totes',
      visPrivate: 'Privada',
      visProfiles: 'Per grups',
      visPublic: 'Pública',
      createLib: '+ Crea biblioteca',
      editLib: 'Edita',
      deleteLib: 'Elimina',
      inspectBtn: 'Inspecciona',
      inspectingBadge: 'A l’inspector',
      exploreViewer: 'Explora al visor →',
      makePublic: 'Fes pública',
      makePrivate: 'Torna a privada',
      publishRev: 'Publica Rev',
      rollbackRev: 'Rollback',
      revLbl: 'Rev activa:',
      itemsLbl: 'elements',
      foldersLbl: 'carpetes',
      allFolders: 'Totes les carpetes',
      allTypes: 'Tots els tipus',
      noGroups: 'Sense grups assignats',
      emptyLibs: 'Cap biblioteca coincideix amb el filtre actual.',
      groupsTitle: 'Grups d’accés assignats',
      groupsSub: 'Defineix quins grups d’accés poden consultar cada biblioteca dinàmica.',
      manageMastersLink: 'Gestiona grups',
      colGroup: 'Grup d’accés',
      grantedLbl: 'Concedit',
      deniedLbl: 'Sense accés',
      inspectorTitle: 'Inspector de biblioteca',
      inspectorSub:
        'Explora els elements que coincideixen actualment amb la biblioteca seleccionada.',
      inspectorLibLbl: 'Biblioteca:',
      inspectorOpenViewer: 'Obre biblioteca al visor →',
      inspectorCount: (n, total) => n + ' de ' + total + ' elements',
      inspectorEmpty: 'No hi ha elements en aquesta biblioteca amb els filtres actuals.',
      advFiltersLbl: 'Filtres avançats',
      resetFiltersLbl: 'Neteja',
      searchWorksPh: 'Cerca títol, actor, ruta…',
      colTitle: 'Títol',
      colType: 'Tipus',
      colYear: 'Any',
      colRes: 'Res.',
      colSize: 'Mida',
      colPath: 'Ruta',
      colAction: 'Visor',
      viewInViewer: 'Veurà al visor →',
      rowsPerPage: 'Files:',
      prev: 'Anterior',
      next: 'Següent',
      pageOf: (p, t) => 'Pàgina ' + p + ' de ' + t,
      showingGrid: (f, to, total) => f + '–' + to + ' de ' + total,
      modalCreateTitle: 'Crea biblioteca dinàmica',
      modalEditTitle: 'Edita biblioteca dinàmica',
      fieldName: 'Nom',
      fieldDesc: 'Descripció',
      fieldVis: 'Visibilitat',
      fieldFolders: 'Carpetes i arrels d’emmagatzematge',
      fieldFoldersHint: 'Sense selecció = tot l’emmagatzematge.',
      selectedFoldersCount: (n) =>
        n === 0 ? 'Totes les carpetes' : n + ' carpeta(es) seleccionada(es)',
      fieldTypes: 'Tipus de contingut (buit = tots)',
      fieldGroups: 'Grups d’accés assignats',
      livePreview: 'Coincidències en viu:',
      cancel: 'Cancel·la',
      save: 'Desa',
      saveChanges: 'Desa canvis',
      confirmPublicTitle: 'Confirma: fer biblioteca pública',
      confirmPublicBody:
        'En marcar aquesta biblioteca com a Pública, qualsevol usuari del catàleg en podrà veure les metadades. No publiquis biblioteques amb contingut personal o privat.',
      confirmPublicCheck: 'Entenc que les metadades d’aquesta biblioteca seran públiques.',
      confirmPublicBtn: 'Sí, fes-la pública',
      confirmDeleteTitle: 'Confirma l’eliminació de la biblioteca',
      confirmDeleteBody:
        'S’eliminarà la definició de la biblioteca. Els fitxers a l’emmagatzematge NO es modifiquen.',
      confirmDeleteBtn: 'Elimina biblioteca',
      nameRequired: 'Introdueix un nom per a la biblioteca.',
      publicAckRequired: 'Confirma l’avís de privadesa abans de desar com a Pública.',
      toastCreated: 'Biblioteca creada: ',
      toastUpdated: 'Biblioteca actualitzada: ',
      toastDeleted: 'Biblioteca eliminada: ',
      toastPublished: 'Publicació registrada a Jobs: ',
      toastRollback: 'Rollback completat a ',
      toastPublic: 'Biblioteca marcada com a PÚBLICA: ',
      toastPrivate: 'Biblioteca tornada a Privada: ',
      mediaLabels: {
        movie: 'Pel·lícules',
        series: 'Sèries',
        anime: 'Anime',
        game: 'Jocs',
        rom: 'Jocs',
        audio: 'Àudio',
        doc: 'Documentals',
      },
    },
  };

  // Fix Catalan action label
  TXT.ca.viewInViewer = 'Obre al visor →';

  function loadAccessGroups() {
    const names = [];
    const seen = new Set();
    const pushName = (val) => {
      const s =
        typeof val === 'string' ? val.trim() : val && val.name ? String(val.name).trim() : '';
      if (!s || seen.has(s.toLowerCase())) return;
      seen.add(s.toLowerCase());
      names.push(s);
    };

    try {
      const raw = window.localStorage.getItem(MASTERS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          parsed.forEach(pushName);
        } else if (parsed && typeof parsed === 'object') {
          if (Array.isArray(parsed.accessGroups)) parsed.accessGroups.forEach(pushName);
          if (Array.isArray(parsed.groups)) parsed.groups.forEach(pushName);
          if (Array.isArray(parsed.tags)) parsed.tags.forEach(pushName);
        }
      }
    } catch (_e) {
      // ignore storage errors
    }

    DEFAULT_GROUPS.forEach(pushName);
    return names;
  }

  function loadSidecarExtensions() {
    try {
      const raw = window.localStorage.getItem(MASTERS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.sidecarExtensions) && parsed.sidecarExtensions.length) {
          return new Set(
            parsed.sidecarExtensions
              .filter((r) => r && r.active !== false && r.code)
              .map((r) => {
                const c = String(r.code).trim().toLowerCase();
                return c.startsWith('.') ? c : '.' + c;
              }),
          );
        }
      }
    } catch (_e) {
      // ignore
    }
    return new Set(DEFAULT_SIDECAR_EXTS);
  }

  function computeFileCounts(works) {
    const sidecars = loadSidecarExtensions();
    let primary = 0;
    let excluded = 0;
    (works || []).forEach((w) => {
      const p = String((w && (w.rawPath || w.path || w.name)) || '').toLowerCase();
      const dot = p.lastIndexOf('.');
      const ext = dot >= 0 ? p.slice(dot) : '';
      if (ext && sidecars.has(ext)) {
        excluded += 1;
      } else {
        primary += 1;
      }
    });
    return { primary, excluded };
  }

  function normalizePathForMatch(p) {
    return String(p || '')
      .replace(/\\/g, '/')
      .replace(/\/+/g, '/')
      .replace(/\/$/, '')
      .toLowerCase();
  }

  function computeFolderEntryCounts(lib) {
    const store = getStore();
    const allEntries = store && typeof store.getEntries === 'function' ? store.getEntries() : [];
    const folders =
      lib && Array.isArray(lib.folders) && lib.folders.length
        ? lib.folders.map(normalizePathForMatch).filter(Boolean)
        : null;
    const scoped = folders
      ? allEntries.filter((ent) => {
          const ep = normalizePathForMatch(ent.rawPath || ent.path || '');
          return folders.some((fp) => ep === fp || ep.startsWith(fp + '/'));
        })
      : allEntries;
    return computeFileCounts(scoped);
  }

  function addToMasterStore(sectionKey, val) {
    const clean = String(val || '').trim();
    if (!clean) return false;
    try {
      const raw = window.localStorage.getItem(MASTERS_KEY);
      const parsed = raw ? JSON.parse(raw) : { contentTypes: [], consoles: [], accessGroups: [] };
      if (!Array.isArray(parsed[sectionKey])) parsed[sectionKey] = [];
      const exists = parsed[sectionKey].some(
        (r) => String((r && r.name) || '').toLowerCase() === clean.toLowerCase(),
      );
      if (!exists) {
        parsed[sectionKey].push({
          id: sectionKey.slice(0, 2) + '-' + Date.now().toString(36),
          code:
            clean
              .toUpperCase()
              .replace(/[^A-Z0-9]+/g, '_')
              .slice(0, 16) || 'CUSTOM',
          name: clean,
          description: '',
          active: true,
        });
        window.localStorage.setItem(MASTERS_KEY, JSON.stringify(parsed));
      }
      return true;
    } catch (_e) {
      return false;
    }
  }

  function loadViewMode() {
    try {
      const v = window.localStorage.getItem(VIEW_MODE_KEY);
      return v === 'cards' ? 'cards' : 'table';
    } catch (_e) {
      return 'table';
    }
  }

  function saveViewMode(mode) {
    try {
      window.localStorage.setItem(VIEW_MODE_KEY, mode === 'cards' ? 'cards' : 'table');
    } catch (_e) {
      // ignore
    }
  }

  function normPath(p) {
    return String(p || '')
      .replace(/\\/g, '/')
      .replace(/\/+/g, '/')
      .replace(/\/$/, '')
      .toLowerCase();
  }

  function canonicalType(mt) {
    const t = String(mt || '').toLowerCase();
    return t === 'rom' ? 'game' : t;
  }

  function normalizeLib(raw) {
    const r = raw && raw.rule && typeof raw.rule === 'object' ? raw.rule : {};
    const folders = Array.isArray(raw && raw.folders)
      ? raw.folders.filter((p) => typeof p === 'string' && p.trim())
      : Array.isArray(r.folders)
        ? r.folders.filter((p) => typeof p === 'string' && p.trim())
        : [];
    const rawTypes = Array.isArray(raw && raw.mediaTypes)
      ? raw.mediaTypes
      : Array.isArray(r.mediaTypes)
        ? r.mediaTypes
        : [];
    const mediaTypes = Array.from(
      new Set(rawTypes.map(canonicalType).filter((t) => ALL_MEDIA_TYPES.includes(t))),
    );

    const groupSet = new Set();
    if (Array.isArray(raw && raw.accessGroups)) {
      raw.accessGroups.forEach((g) => {
        if (typeof g === 'string' && g.trim()) groupSet.add(g.trim());
      });
    } else if (raw && raw.grants && typeof raw.grants === 'object') {
      Object.keys(raw.grants).forEach((k) => {
        if (raw.grants[k] && k !== 'Admin') groupSet.add(k);
      });
    }

    const revision = Number.isFinite(raw && raw.revision) && raw.revision >= 1 ? raw.revision : 1;
    const prevRevision =
      Number.isFinite(raw && raw.prevRevision) && raw.prevRevision >= 1
        ? raw.prevRevision
        : Math.max(1, revision - 1);
    const visibility =
      raw &&
      (raw.visibility === 'public' || raw.visibility === 'profiles' || raw.visibility === 'private')
        ? raw.visibility
        : 'profiles';

    return {
      id: String((raw && raw.id) || 'LIB-' + Date.now().toString(36)),
      name: String((raw && raw.name) || 'Biblioteca'),
      desc: String((raw && raw.desc) || '—'),
      visibility,
      revision,
      prevRevision,
      folders,
      mediaTypes,
      accessGroups: Array.from(groupSet),
      rule: {
        mediaTypes: mediaTypes.slice(),
        folders: folders.slice(),
        resolution: typeof r.resolution === 'string' ? r.resolution : 'all',
        unitId: typeof r.unitId === 'string' ? r.unitId : 'all',
        query: typeof r.query === 'string' ? r.query : '',
        pinnedInclude: Array.isArray(r.pinnedInclude) ? r.pinnedInclude.slice() : [],
        pinnedExclude: Array.isArray(r.pinnedExclude) ? r.pinnedExclude.slice() : [],
      },
      publishedSnapshot:
        raw && Array.isArray(raw.publishedSnapshot) ? raw.publishedSnapshot.slice() : null,
      history: raw && Array.isArray(raw.history) ? raw.history.slice(-10) : [],
    };
  }

  const DEFAULT_LIBS = [
    {
      id: 'LIB-FAM',
      name: 'Familia',
      desc: 'Películas y series curadas para el grupo familiar.',
      visibility: 'profiles',
      revision: 14,
      prevRevision: 13,
      folders: [],
      mediaTypes: ['movie', 'series'],
      accessGroups: ['Familia', 'Infantil'],
    },
    {
      id: 'LIB-ANI',
      name: 'Anime 4K',
      desc: 'Anime y ediciones HDR en alta calidad.',
      visibility: 'private',
      revision: 8,
      prevRevision: 7,
      folders: [],
      mediaTypes: ['anime'],
      accessGroups: ['Familia'],
    },
    {
      id: 'LIB-PLAY',
      name: 'Juegos y Audio',
      desc: 'Vista dinámica de ROMs/juegos y bandas sonoras.',
      visibility: 'public',
      revision: 3,
      prevRevision: 2,
      folders: [],
      mediaTypes: ['game', 'audio'],
      accessGroups: ['Familia', 'Invitado'],
    },
  ];

  function loadLibs() {
    try {
      const raw = window.localStorage.getItem(LIBS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length) return parsed.map(normalizeLib);
      }
    } catch (_e) {
      // ignore
    }
    return DEFAULT_LIBS.map(normalizeLib);
  }

  function saveLibs(libs) {
    try {
      window.localStorage.setItem(LIBS_KEY, JSON.stringify(libs));
    } catch (_e) {
      // ignore
    }
  }

  function getStore() {
    return window.MovieRecordCatalogStore;
  }

  function formatBytes(bytes) {
    const s = getStore();
    if (s && typeof s.formatBytes === 'function') return s.formatBytes(bytes);
    return (Number(bytes) || 0) + ' B';
  }

  function evaluateLibrary(lib) {
    const store = getStore();
    const works = store && typeof store.getWorks === 'function' ? store.getWorks() : [];
    const normFolders = (lib.folders || []).map(normPath).filter(Boolean);
    const allowedTypes = new Set((lib.mediaTypes || []).map(canonicalType));
    const r = lib.rule || {};
    const inc = new Set(Array.isArray(r.pinnedInclude) ? r.pinnedInclude : []);
    const exc = new Set(Array.isArray(r.pinnedExclude) ? r.pinnedExclude : []);
    const q = String(r.query || '')
      .trim()
      .toLowerCase();

    const matched = works.filter((w) => {
      if (exc.has(w.id)) return false;
      if (inc.has(w.id)) return true;

      if (allowedTypes.size > 0 && !allowedTypes.has(canonicalType(w.mediaType))) return false;
      if (normFolders.length > 0) {
        const wp = normPath(w.rawPath);
        if (!normFolders.some((fp) => wp === fp || wp.startsWith(fp + '/'))) return false;
      }
      if (r.resolution && r.resolution !== 'all' && w.resolution !== r.resolution) return false;
      if (r.unitId && r.unitId !== 'all' && w.unitId !== r.unitId) return false;
      if (
        q &&
        !String(w.title || '')
          .toLowerCase()
          .includes(q) &&
        !String(w.rawPath || '')
          .toLowerCase()
          .includes(q)
      ) {
        return false;
      }
      return true;
    });

    const totalBytes = matched.reduce((acc, w) => acc + (Number(w.size) || 0), 0);
    return { count: matched.length, works: matched, totalBytes };
  }

  function applyInspectorFilters(works, f) {
    if (!f) return works;
    const q = String(f.query || '')
      .trim()
      .toLowerCase();
    const yFrom = Number(f.yearFrom) || 0;
    const yTo = Number(f.yearTo) || 0;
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
      if (f.mediaType && f.mediaType !== 'all' && canonicalType(w.mediaType) !== f.mediaType) {
        return false;
      }
      if (f.unitId && f.unitId !== 'all' && w.unitId !== f.unitId) return false;
      if (f.resolution && f.resolution !== 'all' && w.resolution !== f.resolution) return false;
      if (
        f.videoCodec &&
        f.videoCodec !== 'all' &&
        !String(w.videoCodec || '')
          .toLowerCase()
          .includes(f.videoCodec.toLowerCase())
      ) {
        return false;
      }
      if (
        f.audioCodec &&
        f.audioCodec !== 'all' &&
        !String(w.audioCodec || '')
          .toLowerCase()
          .includes(f.audioCodec.toLowerCase())
      ) {
        return false;
      }
      if (yFrom && Number(w.year) < yFrom) return false;
      if (yTo && Number(w.year) > yTo) return false;
      if (
        f.subtitle &&
        f.subtitle !== 'all' &&
        !(
          Array.isArray(w.subtitles) &&
          w.subtitles.some((s) => String(s).toLowerCase().includes(f.subtitle))
        )
      ) {
        return false;
      }
      if (
        f.language &&
        f.language !== 'all' &&
        !String(w.language || '')
          .toLowerCase()
          .includes(f.language)
      ) {
        return false;
      }
      if (
        f.hdr &&
        f.hdr !== 'all' &&
        !String(w.rawPath || '')
          .toLowerCase()
          .includes(f.hdr) &&
        !String(w.hdr || '')
          .toLowerCase()
          .includes(f.hdr)
      ) {
        return false;
      }
      if (
        f.platform &&
        f.platform !== 'all' &&
        String(w.platform || '').toUpperCase() !== f.platform.toUpperCase()
      ) {
        return false;
      }
      if (f.enrichedStatus && f.enrichedStatus !== 'all' && w.enrichedStatus !== f.enrichedStatus) {
        return false;
      }
      if (
        genre &&
        !String(w.genre || '')
          .toLowerCase()
          .includes(genre)
      )
        return false;
      if (
        cast &&
        !String(w.cast || '')
          .toLowerCase()
          .includes(cast)
      )
        return false;
      if (
        director &&
        !String(w.director || '')
          .toLowerCase()
          .includes(director)
      )
        return false;
      if (
        q &&
        !String(w.title || '')
          .toLowerCase()
          .includes(q) &&
        !String(w.rawPath || '')
          .toLowerCase()
          .includes(q) &&
        !String(w.videoCodec || '')
          .toLowerCase()
          .includes(q) &&
        !String(w.genre || '')
          .toLowerCase()
          .includes(q)
      ) {
        return false;
      }
      return true;
    });
  }

  function computeDiff(currentIds, prevIds) {
    const cur = new Set(currentIds || []);
    const prev = new Set(prevIds || []);
    let added = 0;
    let removed = 0;
    cur.forEach((id) => {
      if (!prev.has(id)) added += 1;
    });
    prev.forEach((id) => {
      if (!cur.has(id)) removed += 1;
    });
    return { added, removed, total: cur.size };
  }

  function createDefaultFilters() {
    if (
      window.MovieRecordFilterBar &&
      typeof window.MovieRecordFilterBar.createDefaultFilters === 'function'
    ) {
      return window.MovieRecordFilterBar.createDefaultFilters();
    }
    return { query: '', mediaType: 'all', unitId: 'all' };
  }

  const state = {
    search: '',
    visFilter: 'all',
    viewMode: loadViewMode(),
    activeLibraryId: null,
    detailTab: 'origins',
    libs: loadLibs(),
    groups: loadAccessGroups(),
    inspectorLibId: '',
    inspectorFilters: createDefaultFilters(),
    inspectorAdvOpen: false,
    modal: null,
    lastFocusEl: null,
  };

  function ensureInitialized() {
    state.groups = loadAccessGroups();
    let changed = false;
    state.libs.forEach((lib) => {
      if (!Array.isArray(lib.publishedSnapshot)) {
        lib.publishedSnapshot = evaluateLibrary(lib).works.map((w) => w.id);
        changed = true;
      }
    });
    if (changed) saveLibs(state.libs);
    if (!state.inspectorLibId || !state.libs.some((x) => x.id === state.inspectorLibId)) {
      state.inspectorLibId = state.libs.length ? state.libs[0].id : '';
    }
  }

  function visLabel(v, l) {
    if (v === 'public') return l.visPublic;
    if (v === 'profiles') return l.visProfiles;
    return l.visPrivate;
  }

  function visPillClass(v) {
    if (v === 'public') return 'mr-lib-pill mr-lib-pill--warn';
    if (v === 'profiles') return 'mr-lib-pill mr-lib-pill--info';
    return 'mr-lib-pill';
  }

  function navigateToLibrary(libId, main) {
    if (state.activeLibraryId !== (libId || null)) {
      state.detailTab = 'origins';
    }
    state.activeLibraryId = libId || null;
    state.inspectorLibId = libId || null;
    try {
      const url = new URL(window.location.href);
      if (libId) url.searchParams.set('library', libId);
      else url.searchParams.delete('library');
      window.history.replaceState({}, '', url.toString());
    } catch (_e) {
      // ignore history errors
    }
    render(main);
  }

  function closeModal(main) {
    state.modal = null;
    render(main);
    if (state.lastFocusEl && typeof state.lastFocusEl.focus === 'function') {
      try {
        state.lastFocusEl.focus();
      } catch (_e) {
        // ignore
      }
    }
    state.lastFocusEl = null;
  }

  function openModal(modalObj, main, openerEl) {
    state.lastFocusEl = openerEl || document.activeElement;
    state.modal = modalObj;
    render(main);
  }

  function publishLibrary(lib, l, main) {
    const shell = window.MovieRecordShell;
    const evalRes = evaluateLibrary(lib);
    const nextIds = evalRes.works.map((w) => w.id);
    const prevIds = Array.isArray(lib.publishedSnapshot) ? lib.publishedSnapshot : [];
    const diff = computeDiff(nextIds, prevIds);
    const prevRev = lib.revision;
    const nextRev = prevRev + 1;

    lib.history = Array.isArray(lib.history) ? lib.history : [];
    lib.history.push({ rev: prevRev, workIds: prevIds.slice(), ts: new Date().toISOString() });
    if (lib.history.length > 10) lib.history = lib.history.slice(-10);
    lib.prevRevision = prevRev;
    lib.revision = nextRev;
    lib.publishedSnapshot = nextIds;
    saveLibs(state.libs);

    const delta =
      'Rev #' + prevRev + ' → #' + nextRev + ' (+' + diff.added + ' / −' + diff.removed + ')';
    if (shell && shell.jobs && typeof shell.jobs.add === 'function') {
      shell.jobs.add({
        type: 'LIBRARY_PUBLISH',
        title: 'LIBRARY_PUBLISH · ' + lib.name + ' (Rev #' + nextRev + ')',
        source: lib.id + ' (' + delta + ')',
        status: 'done',
        progress: 100,
        stage: 3,
        itemsTotal: diff.total,
        itemsDone: diff.total,
        warnings: 0,
        errors: 0,
        logs: ['[' + new Date().toISOString().slice(11, 19) + '] INFO  Published ' + delta],
      });
    }
    shell.toast(l.toastPublished + lib.name + ' · ' + delta, '');
    render(main);
  }

  function rollbackLibrary(lib, l, main) {
    if (lib.revision <= 1 && (!lib.history || !lib.history.length)) return;
    const shell = window.MovieRecordShell;
    const prevRev = lib.revision;
    const curIds = Array.isArray(lib.publishedSnapshot) ? lib.publishedSnapshot : [];
    let targetRev = Math.max(1, prevRev - 1);
    let targetIds = curIds.slice();
    if (Array.isArray(lib.history) && lib.history.length) {
      const popped = lib.history.pop();
      targetRev = popped.rev;
      targetIds = Array.isArray(popped.workIds) ? popped.workIds.slice() : targetIds;
    }
    lib.prevRevision = prevRev;
    lib.revision = targetRev;
    lib.publishedSnapshot = targetIds;
    saveLibs(state.libs);
    shell.toast(l.toastRollback + 'Rev #' + targetRev, 'warn');
    render(main);
  }

  function renderLibEditorModal(panel, l, main) {
    const shell = window.MovieRecordShell;
    const isEdit = state.modal.kind === 'edit-lib';
    const draft = state.modal.draft;
    const originalVis = state.modal.originalVis || 'profiles';

    const title = document.createElement('h3');
    title.className = 'mr-modal-panel__title';
    title.textContent = isEdit ? l.modalEditTitle : l.modalCreateTitle;

    const formGrid = document.createElement('div');
    formGrid.className = 'mr-lib-form-grid';

    const nameField = document.createElement('div');
    nameField.className = 'mr-lib-field';
    const nameLbl = document.createElement('label');
    nameLbl.className = 'mr-lib-field__label';
    nameLbl.htmlFor = 'mr-lib-modal-name';
    nameLbl.textContent = l.fieldName;
    const nameInp = document.createElement('input');
    nameInp.id = 'mr-lib-modal-name';
    nameInp.type = 'text';
    nameInp.className = 'form-control form-control-sm';
    nameInp.value = draft.name;
    nameInp.addEventListener('input', () => {
      draft.name = nameInp.value;
    });
    nameField.append(nameLbl, nameInp);

    const descField = document.createElement('div');
    descField.className = 'mr-lib-field';
    const descLbl = document.createElement('label');
    descLbl.className = 'mr-lib-field__label';
    descLbl.htmlFor = 'mr-lib-modal-desc';
    descLbl.textContent = l.fieldDesc;
    const descInp = document.createElement('input');
    descInp.id = 'mr-lib-modal-desc';
    descInp.type = 'text';
    descInp.className = 'form-control form-control-sm';
    descInp.value = draft.desc;
    descInp.addEventListener('input', () => {
      draft.desc = descInp.value;
    });
    descField.append(descLbl, descInp);

    const visField = document.createElement('div');
    visField.className = 'mr-lib-field';
    const visLbl = document.createElement('label');
    visLbl.className = 'mr-lib-field__label';
    visLbl.htmlFor = 'mr-lib-modal-vis';
    visLbl.textContent = l.fieldVis;
    const visSel = document.createElement('select');
    visSel.id = 'mr-lib-modal-vis';
    visSel.className = 'form-select form-select-sm';
    [
      ['private', l.visPrivate],
      ['profiles', l.visProfiles],
      ['public', l.visPublic],
    ].forEach(([val, txt]) => {
      const o = document.createElement('option');
      o.value = val;
      o.textContent = txt;
      if (draft.visibility === val) o.selected = true;
      visSel.appendChild(o);
    });
    visField.append(visLbl, visSel);
    formGrid.append(nameField, descField, visField);

    // Public warning
    const warnBox = document.createElement('div');
    warnBox.className = 'mr-lib-modal-warn';
    const warnTitle = document.createElement('strong');
    warnTitle.textContent = l.confirmPublicTitle;
    const warnText = document.createElement('span');
    warnText.textContent = l.confirmPublicBody;
    const warnCheckLbl = document.createElement('label');
    warnCheckLbl.className = 'd-flex align-items-center gap-2 mb-0';
    const warnCheck = document.createElement('input');
    warnCheck.type = 'checkbox';
    warnCheck.className = 'form-check-input mt-0';
    warnCheck.checked = Boolean(draft.publicAck || (isEdit && originalVis === 'public'));
    warnCheck.addEventListener('change', () => {
      draft.publicAck = warnCheck.checked;
    });
    const warnCheckSpan = document.createElement('span');
    warnCheckSpan.textContent = l.confirmPublicCheck;
    warnCheckLbl.append(warnCheck, warnCheckSpan);
    warnBox.append(warnTitle, warnText, warnCheckLbl);
    const syncWarnBox = () => {
      warnBox.hidden = draft.visibility !== 'public';
    };
    syncWarnBox();
    visSel.addEventListener('change', () => {
      draft.visibility = visSel.value;
      if (draft.visibility !== 'public') draft.publicAck = false;
      syncWarnBox();
    });

    // Dynamic builder: Folders + Content Types + Access Groups
    const builder = document.createElement('div');
    builder.className = 'mr-lib-builder';
    const bHead = document.createElement('div');
    bHead.className = 'mr-lib-builder__head';
    const bTitle = document.createElement('h4');
    bTitle.className = 'mr-lib-builder__title';
    bTitle.textContent = l.title;
    const liveBadge = document.createElement('span');
    liveBadge.className = 'mr-lib-pill mr-lib-pill--accent';
    bHead.append(bTitle, liveBadge);

    const updateLivePreview = () => {
      const res = evaluateLibrary(draft);
      liveBadge.textContent =
        l.livePreview + ' ' + res.count + ' ' + l.itemsLbl + ' · ' + formatBytes(res.totalBytes);
    };

    // Content Types via MovieRecordTagPicker
    const isAdmin = shell.prefs.get().role === 'admin';
    const mtField = document.createElement('div');
    mtField.className = 'mr-lib-field';
    const mtLbl = document.createElement('span');
    mtLbl.className = 'mr-lib-field__label';
    mtLbl.textContent = l.fieldTypes;
    const mtPickerHost = document.createElement('div');
    const renderMtPicker = () => {
      mtPickerHost.textContent = '';
      if (window.MovieRecordTagPicker && typeof window.MovieRecordTagPicker.render === 'function') {
        const opts = CONTENT_TYPES.map((mt) => ({
          value: mt,
          label: (l.mediaLabels && l.mediaLabels[mt]) || mt,
        }));
        window.MovieRecordTagPicker.render(mtPickerHost, {
          options: opts,
          selected: draft.mediaTypes,
          multiple: true,
          allowCreate: isAdmin,
          masterName: l.fieldTypes,
          placeholder: l.allTypes,
          addLabel: l.fieldTypes,
          readOnly: !isAdmin,
          onCreateMaster: (val) => {
            if (!isAdmin) return false;
            addToMasterStore('contentTypes', val);
            return true;
          },
          onChange: (next) => {
            draft.mediaTypes = Array.isArray(next) ? next.slice() : [];
            updateLivePreview();
          },
        });
      }
    };
    renderMtPicker();
    mtField.append(mtLbl, mtPickerHost);

    // Access Groups via MovieRecordTagPicker
    const grpField = document.createElement('div');
    grpField.className = 'mr-lib-field';
    const grpLbl = document.createElement('span');
    grpLbl.className = 'mr-lib-field__label';
    grpLbl.textContent = l.fieldGroups;
    const grpPickerHost = document.createElement('div');
    const renderGrpPicker = () => {
      grpPickerHost.textContent = '';
      if (window.MovieRecordTagPicker && typeof window.MovieRecordTagPicker.render === 'function') {
        window.MovieRecordTagPicker.render(grpPickerHost, {
          options: state.groups.map((g) => ({ value: g, label: g })),
          selected: draft.accessGroups,
          multiple: true,
          allowCreate: isAdmin,
          masterName: l.fieldGroups,
          placeholder: l.noGroups,
          addLabel: l.fieldGroups,
          readOnly: !isAdmin,
          onCreateMaster: (val) => {
            if (!isAdmin) return false;
            if (addToMasterStore('accessGroups', val)) {
              state.groups = loadAccessGroups();
              return true;
            }
            return false;
          },
          onChange: (next) => {
            draft.accessGroups = Array.isArray(next) ? next.slice() : [];
          },
        });
      }
    };
    renderGrpPicker();
    grpField.append(grpLbl, grpPickerHost);

    // Folder Tree Picker (folder count + non-sidecar primary file count at BOTTOM)
    const fField = document.createElement('div');
    fField.className = 'mr-lib-field';
    const fLbl = document.createElement('span');
    fLbl.className = 'mr-lib-field__label';
    fLbl.textContent = l.fieldFolders + ' (' + l.fieldFoldersHint + ')';
    const pickerHost = document.createElement('div');
    const fFooter = document.createElement('div');
    fFooter.className = 'd-flex flex-wrap align-items-center justify-content-between gap-2 pt-1';
    const fCount = document.createElement('span');
    fCount.className = 'mr-mono small text-body-secondary';
    const fPrimary = document.createElement('span');
    fPrimary.className = 'mr-mono small text-body-secondary';
    const syncFolderCounts = () => {
      fCount.textContent = l.selectedFoldersCount(draft.folders.length);
      const fc = computeFolderEntryCounts(draft);
      fPrimary.textContent = l.primaryFilesCount(fc.primary, fc.excluded);
    };
    syncFolderCounts();
    fFooter.append(fCount, fPrimary);
    const store = getStore();
    const tree = store && typeof store.getTree === 'function' ? store.getTree() : null;
    if (
      window.MovieRecordFolderTreePicker &&
      typeof window.MovieRecordFolderTreePicker.render === 'function' &&
      tree
    ) {
      window.MovieRecordFolderTreePicker.render(pickerHost, {
        tree,
        selectedPaths: draft.folders,
        onChange: (paths) => {
          draft.folders = paths;
          syncFolderCounts();
          updateLivePreview();
        },
      });
    }
    fField.append(fLbl, pickerHost, fFooter);

    builder.append(bHead, mtField, grpField, fField);

    const errMsg = document.createElement('div');
    errMsg.className = 'alert alert-danger py-2 px-3 mb-0 small';
    errMsg.hidden = true;

    const acts = document.createElement('div');
    acts.className = 'mr-modal-panel__actions';
    const cancel = document.createElement('button');
    cancel.type = 'button';
    cancel.className = 'btn btn-sm btn-outline-secondary';
    cancel.textContent = l.cancel;
    cancel.addEventListener('click', () => closeModal(main));

    const save = document.createElement('button');
    save.type = 'button';
    save.className = 'btn btn-sm btn-primary';
    save.textContent = isEdit ? l.saveChanges : l.save;
    save.addEventListener('click', () => {
      const nm = draft.name.trim();
      if (!nm) {
        errMsg.textContent = l.nameRequired;
        errMsg.hidden = false;
        nameInp.focus();
        return;
      }
      if (
        draft.visibility === 'public' &&
        !draft.publicAck &&
        !(isEdit && originalVis === 'public')
      ) {
        errMsg.textContent = l.publicAckRequired;
        errMsg.hidden = false;
        warnCheck.focus();
        return;
      }

      const ds = draft.desc.trim() || '—';
      if (isEdit) {
        const target = state.libs.find((x) => x.id === state.modal.libId);
        if (target) {
          target.name = nm;
          target.desc = ds;
          target.visibility = draft.visibility;
          target.mediaTypes = draft.mediaTypes.slice();
          target.folders = draft.folders.slice();
          target.accessGroups = draft.accessGroups.slice();
          target.rule = Object.assign({}, target.rule, {
            mediaTypes: draft.mediaTypes.slice(),
            folders: draft.folders.slice(),
          });
          saveLibs(state.libs);
          shell.toast(l.toastUpdated + nm, draft.visibility === 'public' ? 'warn' : '');
        }
      } else {
        const newLib = normalizeLib({
          id: 'LIB-' + Date.now().toString(36).slice(-4).toUpperCase(),
          name: nm,
          desc: ds,
          visibility: draft.visibility,
          revision: 1,
          prevRevision: 1,
          mediaTypes: draft.mediaTypes.slice(),
          folders: draft.folders.slice(),
          accessGroups: draft.accessGroups.slice(),
        });
        newLib.publishedSnapshot = evaluateLibrary(newLib).works.map((w) => w.id);
        state.libs.unshift(newLib);
        state.inspectorLibId = newLib.id;
        saveLibs(state.libs);
        shell.toast(l.toastCreated + nm, draft.visibility === 'public' ? 'warn' : '');
      }
      closeModal(main);
    });

    acts.append(cancel, save);
    panel.append(title, formGrid, warnBox, builder, errMsg, acts);
    updateLivePreview();
    setTimeout(() => nameInp.focus(), 0);
  }

  function renderModal(main, l) {
    if (!state.modal) return;
    const shell = window.MovieRecordShell;
    const backdrop = document.createElement('div');
    backdrop.className = 'mr-modal-backdrop';
    backdrop.setAttribute('role', 'dialog');
    backdrop.setAttribute('aria-modal', 'true');
    backdrop.addEventListener('click', (ev) => {
      if (ev.target === backdrop) closeModal(main);
    });

    const panel = document.createElement('div');
    panel.className =
      'mr-modal-panel' +
      (state.modal.kind === 'create-lib' || state.modal.kind === 'edit-lib'
        ? ' mr-modal-panel--wide'
        : '');

    if (state.modal.kind === 'create-lib' || state.modal.kind === 'edit-lib') {
      renderLibEditorModal(panel, l, main);
    } else if (state.modal.kind === 'confirm-public') {
      const lib = state.libs.find((x) => x.id === state.modal.libId);
      const t = document.createElement('h3');
      t.className = 'mr-modal-panel__title';
      t.textContent = l.confirmPublicTitle;
      const body = document.createElement('div');
      body.className = 'alert alert-warning mb-0';
      body.textContent = l.confirmPublicBody;
      const acts = document.createElement('div');
      acts.className = 'mr-modal-panel__actions';
      const cancel = document.createElement('button');
      cancel.type = 'button';
      cancel.className = 'btn btn-sm btn-outline-secondary';
      cancel.textContent = l.cancel;
      cancel.addEventListener('click', () => closeModal(main));
      const ok = document.createElement('button');
      ok.type = 'button';
      ok.className = 'btn btn-sm btn-warning';
      ok.textContent = l.confirmPublicBtn;
      ok.addEventListener('click', () => {
        if (lib) {
          lib.visibility = 'public';
          saveLibs(state.libs);
          shell.toast(l.toastPublic + lib.name, 'warn');
        }
        closeModal(main);
      });
      acts.append(cancel, ok);
      panel.append(t, body, acts);
      setTimeout(() => cancel.focus(), 0);
    } else if (state.modal.kind === 'confirm-delete') {
      const lib = state.libs.find((x) => x.id === state.modal.libId);
      const t = document.createElement('h3');
      t.className = 'mr-modal-panel__title';
      t.textContent = l.confirmDeleteTitle + (lib ? ': ' + lib.name : '');
      const body = document.createElement('div');
      body.className = 'alert alert-danger mb-0';
      body.textContent = l.confirmDeleteBody;
      const acts = document.createElement('div');
      acts.className = 'mr-modal-panel__actions';
      const cancel = document.createElement('button');
      cancel.type = 'button';
      cancel.className = 'btn btn-sm btn-outline-secondary';
      cancel.textContent = l.cancel;
      cancel.addEventListener('click', () => closeModal(main));
      const ok = document.createElement('button');
      ok.type = 'button';
      ok.className = 'btn btn-sm btn-danger';
      ok.textContent = l.confirmDeleteBtn;
      ok.addEventListener('click', () => {
        if (lib) {
          state.libs = state.libs.filter((x) => x.id !== lib.id);
          saveLibs(state.libs);
          if (state.inspectorLibId === lib.id) {
            state.inspectorLibId = state.libs.length ? state.libs[0].id : '';
          }
          shell.toast(l.toastDeleted + lib.name, 'warn');
        }
        closeModal(main);
      });
      acts.append(cancel, ok);
      panel.append(t, body, acts);
      setTimeout(() => cancel.focus(), 0);
    }

    backdrop.appendChild(panel);
    main.appendChild(backdrop);
  }

  function renderAccessGroupsSection(parent, l, isAdmin, main) {
    const card = document.createElement('section');
    card.className = 'mr-lib-card';
    const head = document.createElement('div');
    head.className = 'mr-lib-card__head';
    const h = document.createElement('h2');
    h.className = 'mr-lib-card__title';
    h.textContent = l.groupsTitle;
    head.appendChild(h);
    if (isAdmin) {
      const mLink = document.createElement('a');
      mLink.className = 'mr-lib-link';
      mLink.href = 'masters.html';
      mLink.textContent = l.manageMastersLink;
      head.appendChild(mLink);
    }
    const sub = document.createElement('p');
    sub.className = 'small text-body-secondary mb-0';
    sub.textContent = l.groupsSub;

    const wrap = document.createElement('div');
    wrap.className = 'mr-dg__wrap';
    const table = document.createElement('table');
    table.className = 'mr-dg__table';
    const thead = document.createElement('thead');
    const hr = document.createElement('tr');
    const thG = document.createElement('th');
    thG.textContent = l.colGroup;
    hr.appendChild(thG);
    state.libs.forEach((lib) => {
      const th = document.createElement('th');
      th.textContent = lib.name;
      hr.appendChild(th);
    });
    thead.appendChild(hr);

    const tbody = document.createElement('tbody');
    state.groups.forEach((gName) => {
      const tr = document.createElement('tr');
      const tdG = document.createElement('td');
      tdG.className = 'mr-mono fw-semibold';
      tdG.textContent = gName;
      tr.appendChild(tdG);

      state.libs.forEach((lib) => {
        const td = document.createElement('td');
        const has = Array.isArray(lib.accessGroups) && lib.accessGroups.includes(gName);
        if (isAdmin) {
          const cb = document.createElement('input');
          cb.type = 'checkbox';
          cb.className = 'form-check-input';
          cb.checked = has;
          cb.setAttribute('aria-label', gName + ' · ' + lib.name);
          cb.addEventListener('change', () => {
            if (!Array.isArray(lib.accessGroups)) lib.accessGroups = [];
            if (cb.checked && !lib.accessGroups.includes(gName)) lib.accessGroups.push(gName);
            if (!cb.checked) lib.accessGroups = lib.accessGroups.filter((g) => g !== gName);
            saveLibs(state.libs);
            render(main);
          });
          td.appendChild(cb);
        } else {
          const badge = document.createElement('span');
          badge.className = has ? 'mr-lib-pill mr-lib-pill--ok' : 'mr-lib-pill';
          badge.textContent = has ? l.grantedLbl : l.deniedLbl;
          td.appendChild(badge);
        }
        tr.appendChild(td);
      });
      tbody.appendChild(tr);
    });
    table.append(thead, tbody);
    wrap.appendChild(table);
    card.append(head, sub, wrap);
    parent.appendChild(card);
  }

  function renderInspector(parent, l) {
    const activeLib = state.libs.find((x) => x.id === state.inspectorLibId) || state.libs[0];
    if (!activeLib) return;

    const card = document.createElement('section');
    card.className = 'mr-lib-card';
    card.id = 'mr-lib-inspector';

    const head = document.createElement('div');
    head.className = 'mr-lib-card__head';
    const hLeft = document.createElement('div');
    const h = document.createElement('h2');
    h.className = 'mr-lib-card__title';
    h.textContent = l.inspectorTitle + ' · ' + activeLib.name;
    const sub = document.createElement('p');
    sub.className = 'small text-body-secondary mb-0';
    sub.textContent = l.inspectorSub;
    hLeft.append(h, sub);

    const hRight = document.createElement('div');
    hRight.className = 'd-flex flex-wrap align-items-center gap-2';
    const selLbl = document.createElement('label');
    selLbl.className = 'small text-body-secondary mb-0';
    selLbl.htmlFor = 'mr-inspector-lib-sel';
    selLbl.textContent = l.inspectorLibLbl;
    const sel = document.createElement('select');
    sel.id = 'mr-inspector-lib-sel';
    sel.className = 'form-select form-select-sm';
    sel.style.minWidth = '180px';
    state.libs.forEach((lib) => {
      const o = document.createElement('option');
      o.value = lib.id;
      o.textContent = lib.name;
      if (lib.id === activeLib.id) o.selected = true;
      sel.appendChild(o);
    });
    const openAll = document.createElement('a');
    openAll.className = 'mr-lib-cta';
    openAll.href = 'viewer.html?library=' + encodeURIComponent(activeLib.id);
    openAll.textContent = l.inspectorOpenViewer;
    if (!state.activeLibraryId) {
      hRight.append(selLbl, sel);
    }
    hRight.append(openAll);
    head.append(hLeft, hRight);
    card.appendChild(head);

    const fbHost = document.createElement('div');
    const stats = document.createElement('div');
    stats.className = 'mr-mono small text-body-secondary';
    const gridHost = document.createElement('div');
    card.append(fbHost, stats, gridHost);
    parent.appendChild(card);

    const baseWorks = evaluateLibrary(activeLib).works;

    function updateGrid() {
      const filtered = applyInspectorFilters(baseWorks, state.inspectorFilters);
      stats.textContent = l.inspectorCount(filtered.length, baseWorks.length);
      gridHost.textContent = '';

      if (window.MovieRecordDataGrid && typeof window.MovieRecordDataGrid.create === 'function') {
        window.MovieRecordDataGrid.create(gridHost, {
          rows: filtered,
          pageSize: 10,
          showSearch: false,
          sortKey: 'title',
          sortDir: 'asc',
          getRowId: (r) => r.id,
          labels: {
            empty: l.inspectorEmpty,
            rowsPerPage: l.rowsPerPage,
            prev: l.prev,
            next: l.next,
            pageOf: l.pageOf,
            showing: l.showingGrid,
          },
          onRowClick: (row) => {
            const fromHref = 'libraries.html?library=' + encodeURIComponent(activeLib.id);
            if (
              window.MovieRecordPreviewDrawer &&
              typeof window.MovieRecordPreviewDrawer.open === 'function'
            ) {
              window.MovieRecordPreviewDrawer.open(row, { from: fromHref });
            } else {
              window.location.href =
                'viewer-detail.html?item=' +
                encodeURIComponent(row.id) +
                '&from=' +
                encodeURIComponent(fromHref);
            }
          },
          columns: [
            { key: 'title', label: l.colTitle },
            {
              key: 'mediaType',
              label: l.colType,
              render: (r) => (l.mediaLabels && l.mediaLabels[r.mediaType]) || r.mediaType,
            },
            { key: 'year', label: l.colYear, align: 'end', mono: true },
            { key: 'resolution', label: l.colRes, mono: true, render: (r) => r.resolution || '—' },
            {
              key: 'size',
              label: l.colSize,
              align: 'end',
              mono: true,
              sortValue: (r) => Number(r.size) || 0,
              render: (r) => formatBytes(r.size),
            },
            {
              key: 'action',
              label: l.colAction,
              sortable: false,
              render: (r) => {
                const icons = window.MovieRecordIcons;
                const wrap = document.createElement('div');
                wrap.className = 'd-inline-flex align-items-center gap-1';
                const fromHref = 'libraries.html?library=' + encodeURIComponent(activeLib.id);
                const previewBtn = icons.button({
                  icon: 'eye',
                  label: l.viewInViewer,
                  variant: 'btn-outline-secondary',
                  onClick: () => {
                    if (
                      window.MovieRecordPreviewDrawer &&
                      typeof window.MovieRecordPreviewDrawer.open === 'function'
                    ) {
                      window.MovieRecordPreviewDrawer.open(r, { from: fromHref });
                    }
                  },
                });
                const openLink = icons.link({
                  icon: 'externalLink',
                  label: l.inspectorOpenViewer,
                  variant: 'btn-outline-secondary',
                  href:
                    'viewer-detail.html?item=' +
                    encodeURIComponent(r.id) +
                    '&from=' +
                    encodeURIComponent(fromHref),
                });
                openLink.addEventListener('click', (ev) => ev.stopPropagation());
                wrap.append(previewBtn, openLink);
                return wrap;
              },
            },
          ],
        });
      }
    }

    const store = getStore();
    const units = store && typeof store.getUnits === 'function' ? store.getUnits() : [];
    if (window.MovieRecordFilterBar && typeof window.MovieRecordFilterBar.render === 'function') {
      window.MovieRecordFilterBar.render(fbHost, {
        idPrefix: 'mr-lib-insp',
        value: state.inspectorFilters,
        advancedOpen: state.inspectorAdvOpen,
        units,
        searchPlaceholder: l.searchWorksPh,
        advancedLabel: l.advFiltersLbl,
        resetLabel: l.resetFiltersLbl,
        onToggleAdvanced: (open) => {
          state.inspectorAdvOpen = open;
        },
        onChange: (nextFilters) => {
          state.inspectorFilters = nextFilters;
          updateGrid();
        },
      });
    }

    sel.addEventListener('change', () => {
      state.inspectorLibId = sel.value;
      render(document.getElementById('main-content'));
    });

    updateGrid();
  }

  function render(main) {
    const shell = window.MovieRecordShell;
    const prefs = shell.prefs.get();
    const lang = prefs.language;
    const l = TXT[lang] || TXT.es;
    const isAdmin = prefs.role === 'admin';

    main.textContent = '';

    // Breadcrumbs
    const bc = document.createElement('nav');
    bc.className = 'mr-breadcrumbs';
    bc.setAttribute('aria-label', 'Breadcrumb');
    const homeA = document.createElement('a');
    homeA.href = 'panel.html';
    homeA.textContent = l.crumbHome;
    const sep = document.createElement('span');
    sep.textContent = ' / ';
    const activeLibForBc = state.activeLibraryId
      ? state.libs.find((x) => x.id === state.activeLibraryId)
      : null;
    if (activeLibForBc) {
      const libsBtn = document.createElement('button');
      libsBtn.type = 'button';
      libsBtn.style.cssText =
        'border:0;background:transparent;padding:0;color:var(--mr-accent-secondary);font:inherit;cursor:pointer;';
      libsBtn.textContent = l.crumb;
      libsBtn.addEventListener('click', () => navigateToLibrary(null, main));
      const sep2 = document.createElement('span');
      sep2.textContent = ' / ';
      const curLib = document.createElement('span');
      curLib.textContent = activeLibForBc.name;
      bc.append(homeA, sep, libsBtn, sep2, curLib);
    } else {
      const cur = document.createElement('span');
      cur.textContent = l.crumb;
      bc.append(homeA, sep, cur);
    }
    main.appendChild(bc);

    // Header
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
    hRight.className = 'd-flex flex-wrap align-items-center gap-2';
    if (!isAdmin) {
      const roBadge = document.createElement('span');
      roBadge.className = 'mr-lib-pill mr-lib-pill--info';
      roBadge.textContent = l.readOnlyBadge;
      hRight.appendChild(roBadge);
    }
    head.append(hLeft, hRight);
    main.appendChild(head);

    if (!isAdmin) {
      const roNote = document.createElement('div');
      roNote.className = 'alert alert-info py-2 px-3 small mb-0';
      roNote.textContent = l.readOnlyNote;
      main.appendChild(roNote);
    }

    // Link banner to personal materialized Collections
    const colBanner = document.createElement('div');
    colBanner.className =
      'mr-lib-card d-flex flex-wrap align-items-center justify-content-between gap-2';
    const colInfo = document.createElement('div');
    const colTitle = document.createElement('strong');
    colTitle.textContent = l.collectionsLinkTitle;
    const colSub = document.createElement('p');
    colSub.className = 'small text-body-secondary mb-0';
    colSub.textContent = l.collectionsLinkSub;
    colInfo.append(colTitle, colSub);
    const colCta = document.createElement('a');
    colCta.className = 'btn btn-sm btn-outline-primary';
    colCta.href = 'collections.html';
    colCta.textContent = l.collectionsLinkCta;
    colBanner.append(colInfo, colCta);
    main.appendChild(colBanner);

    // Active Library Detail / Inspector view (navigated into from table row or card click)
    if (state.activeLibraryId) {
      const activeLib = state.libs.find((x) => x.id === state.activeLibraryId);
      if (activeLib) {
        state.inspectorLibId = activeLib.id;

        const backRow = document.createElement('div');
        backRow.className = 'd-flex flex-wrap align-items-center justify-content-between gap-2';
        const backBtn = document.createElement('button');
        backBtn.type = 'button';
        backBtn.className = 'btn btn-sm btn-outline-secondary';
        backBtn.textContent = l.backToLibs;
        backBtn.addEventListener('click', () => {
          navigateToLibrary(null, main);
        });
        const visBadge = document.createElement('span');
        visBadge.className = visPillClass(activeLib.visibility);
        visBadge.textContent = visLabel(activeLib.visibility, l);
        backRow.append(backBtn, visBadge);
        main.appendChild(backRow);

        // Inline filter editing card: TagPicker for Content Types & Access Groups + Folder tree
        const inlineCard = document.createElement('section');
        inlineCard.className = 'mr-lib-card';
        const inlineHead = document.createElement('div');
        inlineHead.className = 'mr-lib-card__head';
        const inlineTitle = document.createElement('h2');
        inlineTitle.className = 'mr-lib-card__title';
        inlineTitle.textContent = activeLib.name;
        const inlineRev = document.createElement('span');
        inlineRev.className = 'mr-lib-pill mr-mono';
        inlineRev.textContent = l.revLbl + ' #' + activeLib.revision;
        inlineHead.append(inlineTitle, inlineRev);
        inlineCard.appendChild(inlineHead);

        const inlineDesc = document.createElement('p');
        inlineDesc.className = 'small text-body-secondary mb-0';
        inlineDesc.textContent = activeLib.desc;
        inlineCard.appendChild(inlineDesc);

        const inlineGrid = document.createElement('div');
        inlineGrid.className = 'mr-lib-form-grid';

        const mtBox = document.createElement('div');
        mtBox.className = 'mr-lib-field';
        const mtLbl = document.createElement('span');
        mtLbl.className = 'mr-lib-field__label';
        mtLbl.textContent = l.fieldTypes;
        const mtHost = document.createElement('div');
        if (
          window.MovieRecordTagPicker &&
          typeof window.MovieRecordTagPicker.render === 'function'
        ) {
          window.MovieRecordTagPicker.render(mtHost, {
            options: CONTENT_TYPES.map((mt) => ({
              value: mt,
              label: (l.mediaLabels && l.mediaLabels[mt]) || mt,
            })),
            selected: activeLib.mediaTypes,
            multiple: true,
            allowCreate: isAdmin,
            masterName: l.fieldTypes,
            placeholder: l.allTypes,
            addLabel: l.fieldTypes,
            readOnly: !isAdmin,
            onCreateMaster: (val) => {
              if (!isAdmin) return false;
              addToMasterStore('contentTypes', val);
              return true;
            },
            onChange: (next) => {
              if (!isAdmin) return;
              activeLib.mediaTypes = Array.isArray(next) ? next.slice() : [];
              activeLib.rule = Object.assign({}, activeLib.rule, {
                mediaTypes: activeLib.mediaTypes.slice(),
              });
              saveLibs(state.libs);
              render(main);
            },
          });
        }
        mtBox.append(mtLbl, mtHost);

        const grpBox = document.createElement('div');
        grpBox.className = 'mr-lib-field';
        const grpLbl = document.createElement('span');
        grpLbl.className = 'mr-lib-field__label';
        grpLbl.textContent = l.fieldGroups;
        const grpHost = document.createElement('div');
        if (
          window.MovieRecordTagPicker &&
          typeof window.MovieRecordTagPicker.render === 'function'
        ) {
          window.MovieRecordTagPicker.render(grpHost, {
            options: state.groups.map((g) => ({ value: g, label: g })),
            selected: activeLib.accessGroups,
            multiple: true,
            allowCreate: isAdmin,
            masterName: l.fieldGroups,
            placeholder: l.noGroups,
            addLabel: l.fieldGroups,
            readOnly: !isAdmin,
            onCreateMaster: (val) => {
              if (!isAdmin) return false;
              if (addToMasterStore('accessGroups', val)) {
                state.groups = loadAccessGroups();
                return true;
              }
              return false;
            },
            onChange: (next) => {
              if (!isAdmin) return;
              activeLib.accessGroups = Array.isArray(next) ? next.slice() : [];
              saveLibs(state.libs);
              render(main);
            },
          });
        }
        grpBox.append(grpLbl, grpHost);
        inlineGrid.append(mtBox, grpBox);
        inlineCard.appendChild(inlineGrid);

        // Folder tree with bottom counts
        const fBox = document.createElement('div');
        fBox.className = 'mr-lib-field';
        const fLbl = document.createElement('span');
        fLbl.className = 'mr-lib-field__label';
        fLbl.textContent = l.fieldFolders;
        const fHost = document.createElement('div');
        const store = getStore();
        const tree = store && typeof store.getTree === 'function' ? store.getTree() : null;
        if (
          window.MovieRecordFolderTreePicker &&
          typeof window.MovieRecordFolderTreePicker.render === 'function' &&
          tree
        ) {
          window.MovieRecordFolderTreePicker.render(fHost, {
            tree,
            selectedPaths: activeLib.folders,
            onChange: (paths) => {
              if (!isAdmin) return;
              activeLib.folders = paths;
              activeLib.rule = Object.assign({}, activeLib.rule, { folders: paths.slice() });
              saveLibs(state.libs);
              render(main);
            },
          });
        }
        const fFooter = document.createElement('div');
        fFooter.className =
          'd-flex flex-wrap align-items-center justify-content-between gap-2 pt-1';
        const fCount = document.createElement('span');
        fCount.className = 'mr-mono small text-body-secondary';
        fCount.textContent = l.selectedFoldersCount(activeLib.folders.length);
        const fc = computeFolderEntryCounts(activeLib);
        const fPrimary = document.createElement('span');
        fPrimary.className = 'mr-mono small text-body-secondary';
        fPrimary.textContent = l.primaryFilesCount(fc.primary, fc.excluded);
        fFooter.append(fCount, fPrimary);
        fBox.append(fLbl, fHost, fFooter);
        inlineCard.appendChild(fBox);

        // 3-tab bar inside Library Detail
        const dTabs = document.createElement('div');
        dTabs.className = 'nav nav-tabs';
        dTabs.setAttribute('role', 'tablist');
        [
          ['origins', 'Origen y configuración'],
          ['inspector', 'Inspector'],
          ['collections', 'Colecciones vinculadas'],
        ].forEach(([tid, tlabel]) => {
          const tb = document.createElement('button');
          tb.type = 'button';
          tb.className = 'nav-link' + (state.detailTab === tid ? ' active' : '');
          tb.setAttribute('role', 'tab');
          tb.setAttribute('aria-selected', String(state.detailTab === tid));
          tb.textContent = tlabel;
          tb.addEventListener('click', () => {
            state.detailTab = tid;
            render(main);
          });
          dTabs.appendChild(tb);
        });
        main.appendChild(dTabs);

        if (state.detailTab === 'origins') {
          main.appendChild(inlineCard);
        } else if (state.detailTab === 'inspector') {
          renderInspector(main, l);
        } else {
          const colCard = document.createElement('section');
          colCard.className = 'mr-lib-card';
          const cHead = document.createElement('h2');
          cHead.className = 'mr-lib-card__title mb-2';
          cHead.textContent = 'Colecciones que usan esta biblioteca';
          colCard.appendChild(cHead);

          let allCols = [];
          try {
            const rawCols = window.localStorage.getItem('mr.proto.collections');
            if (rawCols) {
              const parsed = JSON.parse(rawCols);
              if (Array.isArray(parsed)) allCols = parsed;
            }
          } catch (_e) {
            // ignore
          }
          const visibleCols = isAdmin
            ? allCols
            : allCols.filter((c) => {
                const s = String(c.scope || c.visibility || 'mine').toLowerCase();
                return s === 'mine' || s === 'shared' || s === 'public';
              });
          const colHost = document.createElement('div');
          colCard.appendChild(colHost);
          if (
            window.MovieRecordDataGrid &&
            typeof window.MovieRecordDataGrid.create === 'function'
          ) {
            const colsDef = [
              { key: 'name', label: 'Colección' },
              {
                key: 'visibility',
                label: 'Ámbito',
                render: (r) => String(r.scope || r.visibility || 'mine').toUpperCase(),
              },
            ];
            if (isAdmin) {
              colsDef.push({
                key: 'owner',
                label: 'Propietario',
                render: (r) => String(r.owner || 'operador'),
              });
            }
            colsDef.push({
              key: 'revision',
              label: 'Rev.',
              align: 'end',
              mono: true,
              render: (r) => '#' + (r.revision || 1),
            });
            colsDef.push({
              key: 'actions',
              label: 'Acciones',
              sortable: false,
              render: (r) => {
                const wrap = document.createElement('div');
                wrap.className = 'd-inline-flex gap-1';
                if (window.MovieRecordIcons) {
                  wrap.append(
                    window.MovieRecordIcons.link({
                      icon: 'layers',
                      label: 'Abrir en Colecciones',
                      href: 'collections.html',
                    }),
                    window.MovieRecordIcons.link({
                      icon: 'externalLink',
                      label: 'Abrir en Visor',
                      variant: 'btn-outline-primary',
                      href: 'viewer.html?collection=' + encodeURIComponent(r.id),
                    }),
                  );
                }
                return wrap;
              },
            });
            window.MovieRecordDataGrid.create(colHost, {
              rows: visibleCols,
              pageSize: 10,
              showSearch: true,
              labels: { empty: 'No hay colecciones vinculadas visibles para tu rol.' },
              columns: colsDef,
            });
          }
          main.appendChild(colCard);
        }

        renderModal(main, l);
        return;
      } else {
        state.activeLibraryId = null;
      }
    }

    // Libraries toolbar & cards
    const libsCard = document.createElement('section');
    libsCard.className = 'mr-lib-card';

    const toolbar = document.createElement('div');
    toolbar.className = 'mr-lib-toolbar';
    const search = document.createElement('input');
    search.type = 'search';
    search.id = 'mr-lib-search';
    search.className = 'form-control form-control-sm mr-lib-search';
    search.placeholder = l.searchPlaceholder;
    search.value = state.search;
    search.addEventListener('input', () => {
      const start = search.selectionStart;
      const end = search.selectionEnd;
      state.search = search.value;
      render(main);
      const next = document.getElementById('mr-lib-search');
      if (next) {
        next.focus();
        try {
          if (typeof start === 'number' && typeof end === 'number') {
            next.setSelectionRange(start, end);
          }
        } catch (_e) {
          // ignore
        }
      }
    });

    const filterGrp = document.createElement('div');
    filterGrp.className = 'd-flex flex-wrap gap-1';
    [
      ['all', l.filterAll],
      ['private', l.visPrivate],
      ['profiles', l.visProfiles],
      ['public', l.visPublic],
    ].forEach(([val, txt]) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className =
        'btn btn-sm ' + (state.visFilter === val ? 'btn-primary' : 'btn-outline-secondary');
      b.textContent = txt;
      b.addEventListener('click', () => {
        state.visFilter = val;
        render(main);
      });
      filterGrp.appendChild(b);
    });

    toolbar.append(search, filterGrp);

    const viewToggle = document.createElement('div');
    viewToggle.className = 'btn-group btn-group-sm';
    viewToggle.setAttribute('role', 'group');
    [
      ['table', l.viewTable],
      ['cards', l.viewCards],
    ].forEach(([mode, label]) => {
      const vb = document.createElement('button');
      vb.type = 'button';
      vb.className =
        'btn btn-sm ' + (state.viewMode === mode ? 'btn-primary' : 'btn-outline-secondary');
      vb.setAttribute('aria-pressed', String(state.viewMode === mode));
      vb.textContent = label;
      vb.addEventListener('click', () => {
        state.viewMode = mode;
        saveViewMode(mode);
        render(main);
      });
      viewToggle.appendChild(vb);
    });
    toolbar.appendChild(viewToggle);

    if (isAdmin) {
      const createBtn = document.createElement('button');
      createBtn.type = 'button';
      createBtn.className = 'btn btn-sm btn-primary ms-auto';
      createBtn.textContent = l.createLib;
      createBtn.addEventListener('click', () => {
        openModal(
          {
            kind: 'create-lib',
            originalVis: 'profiles',
            draft: {
              name: '',
              desc: '',
              visibility: 'profiles',
              publicAck: false,
              folders: [],
              mediaTypes: [],
              accessGroups: ['Familia'],
            },
          },
          main,
          createBtn,
        );
      });
      toolbar.appendChild(createBtn);
    }
    libsCard.appendChild(toolbar);

    const filteredLibs = state.libs.filter((lib) => {
      const matchVis = state.visFilter === 'all' || lib.visibility === state.visFilter;
      const q = state.search.trim().toLowerCase();
      return (
        matchVis &&
        (!q ||
          lib.name.toLowerCase().includes(q) ||
          lib.desc.toLowerCase().includes(q) ||
          lib.id.toLowerCase().includes(q))
      );
    });

    if (!filteredLibs.length) {
      const empty = document.createElement('div');
      empty.className = 'mr-lib-empty';
      empty.textContent = l.emptyLibs;
      libsCard.appendChild(empty);
    } else if (
      state.viewMode === 'table' &&
      window.MovieRecordDataGrid &&
      typeof window.MovieRecordDataGrid.create === 'function'
    ) {
      const gridHost = document.createElement('div');
      libsCard.appendChild(gridHost);
      window.MovieRecordDataGrid.create(gridHost, {
        rows: filteredLibs.map((lib) => {
          const ev = evaluateLibrary(lib);
          return Object.assign({}, lib, { _count: ev.count, _bytes: ev.totalBytes });
        }),
        pageSize: 10,
        showSearch: false,
        sortKey: 'name',
        sortDir: 'asc',
        getRowId: (r) => r.id,
        labels: {
          empty: l.emptyLibs,
          rowsPerPage: l.rowsPerPage,
          prev: l.prev,
          next: l.next,
          pageOf: l.pageOf,
          showing: l.showingGrid,
        },
        onRowClick: (row) => {
          navigateToLibrary(row.id, main);
        },
        columns: [
          {
            key: 'name',
            label: l.colLibName,
            render: (r) => {
              const box = document.createElement('div');
              const strong = document.createElement('div');
              strong.className = 'fw-semibold';
              strong.textContent = r.name;
              const desc = document.createElement('div');
              desc.className = 'small text-body-secondary';
              desc.textContent = r.desc;
              box.append(strong, desc);
              return box;
            },
          },
          {
            key: 'visibility',
            label: l.colLibVis,
            render: (r) => {
              const p = document.createElement('span');
              p.className = visPillClass(r.visibility);
              p.textContent = visLabel(r.visibility, l);
              return p;
            },
          },
          {
            key: 'mediaTypes',
            label: l.colLibTypes,
            sortable: false,
            render: (r) =>
              r.mediaTypes && r.mediaTypes.length
                ? r.mediaTypes.map((mt) => (l.mediaLabels && l.mediaLabels[mt]) || mt).join(', ')
                : l.allTypes,
          },
          {
            key: 'accessGroups',
            label: l.colLibGroups,
            sortable: false,
            render: (r) =>
              r.accessGroups && r.accessGroups.length ? r.accessGroups.join(', ') : l.noGroups,
          },
          {
            key: '_count',
            label: l.colLibItems,
            align: 'end',
            mono: true,
            sortValue: (r) => r._count || 0,
            render: (r) => String(r._count || 0),
          },
          {
            key: '_bytes',
            label: l.colLibSize,
            align: 'end',
            mono: true,
            sortValue: (r) => r._bytes || 0,
            render: (r) => formatBytes(r._bytes || 0),
          },
          {
            key: 'revision',
            label: l.colLibRev,
            align: 'end',
            mono: true,
            render: (r) => '#' + r.revision,
          },
          {
            key: 'actions',
            label: l.colLibActions,
            sortable: false,
            render: (r) => {
              const icons = window.MovieRecordIcons;
              const wrap = document.createElement('div');
              wrap.className = 'd-inline-flex align-items-center gap-1';
              const inspectBtn = icons.button({
                icon: 'layers',
                label: l.inspectBtn,
                variant: 'btn-outline-primary',
                onClick: () => {
                  navigateToLibrary(r.id, main);
                },
              });
              wrap.appendChild(inspectBtn);
              if (isAdmin) {
                const editBtn = icons.button({
                  icon: 'edit',
                  label: l.editLib,
                  variant: 'btn-outline-secondary',
                  onClick: () => {
                    const realLib = state.libs.find((x) => x.id === r.id);
                    if (!realLib) return;
                    openModal(
                      {
                        kind: 'edit-lib',
                        libId: realLib.id,
                        originalVis: realLib.visibility,
                        draft: {
                          name: realLib.name,
                          desc: realLib.desc,
                          visibility: realLib.visibility,
                          publicAck: realLib.visibility === 'public',
                          folders: realLib.folders.slice(),
                          mediaTypes: realLib.mediaTypes.slice(),
                          accessGroups: realLib.accessGroups.slice(),
                        },
                      },
                      main,
                      editBtn,
                    );
                  },
                });
                const delBtn = icons.button({
                  icon: 'trash',
                  label: l.deleteLib,
                  variant: 'btn-outline-danger',
                  onClick: () => {
                    openModal({ kind: 'confirm-delete', libId: r.id }, main, delBtn);
                  },
                });
                wrap.append(editBtn, delBtn);
              }
              return wrap;
            },
          },
        ],
      });
    } else {
      const grid = document.createElement('div');
      grid.className = 'mr-lib-grid';

      filteredLibs.forEach((lib) => {
        const evalRes = evaluateLibrary(lib);
        const item = document.createElement('article');
        item.className =
          'mr-lib-item ' +
          (lib.visibility === 'public'
            ? 'mr-lib-item--public'
            : lib.visibility === 'private'
              ? 'mr-lib-item--private'
              : '');
        item.style.cursor = 'pointer';
        item.addEventListener('click', (ev) => {
          if (ev.target && ev.target.closest('button, a')) return;
          navigateToLibrary(lib.id, main);
        });

        const top = document.createElement('div');
        top.className = 'mr-lib-item__head';
        const nm = document.createElement('span');
        nm.className = 'mr-lib-item__name';
        nm.textContent = lib.name;
        const pill = document.createElement('span');
        pill.className = visPillClass(lib.visibility);
        pill.textContent = visLabel(lib.visibility, l);
        top.append(nm, pill);

        const desc = document.createElement('p');
        desc.className = 'mr-lib-item__desc';
        desc.textContent = lib.desc;

        // Summary pills: content types, folders, access groups
        const summary = document.createElement('div');
        summary.className = 'mr-lib-rules-summary';
        if (lib.mediaTypes.length) {
          lib.mediaTypes.forEach((mt) => {
            const p = document.createElement('span');
            p.className = 'mr-lib-pill mr-lib-pill--info';
            p.textContent = (l.mediaLabels && l.mediaLabels[mt]) || mt;
            summary.appendChild(p);
          });
        } else {
          const p = document.createElement('span');
          p.className = 'mr-lib-pill';
          p.textContent = l.allTypes;
          summary.appendChild(p);
        }
        const fPill = document.createElement('span');
        fPill.className = 'mr-lib-pill mr-mono';
        fPill.textContent = lib.folders.length
          ? lib.folders.length + ' ' + l.foldersLbl
          : l.allFolders;
        summary.appendChild(fPill);

        if (lib.accessGroups.length) {
          lib.accessGroups.forEach((g) => {
            const gp = document.createElement('span');
            gp.className = 'mr-lib-pill mr-lib-pill--ok';
            gp.textContent = g;
            summary.appendChild(gp);
          });
        } else {
          const gp = document.createElement('span');
          gp.className = 'mr-lib-pill';
          gp.textContent = l.noGroups;
          summary.appendChild(gp);
        }

        const metrics = document.createElement('div');
        metrics.className = 'mr-lib-metrics';
        const cPill = document.createElement('span');
        cPill.className = 'mr-lib-pill mr-lib-pill--accent';
        cPill.textContent = evalRes.count + ' ' + l.itemsLbl;
        const sPill = document.createElement('span');
        sPill.className = 'mr-lib-pill';
        sPill.textContent = formatBytes(evalRes.totalBytes);
        const rPill = document.createElement('span');
        rPill.className = 'mr-lib-pill mr-mono';
        rPill.textContent = l.revLbl + ' #' + lib.revision;
        metrics.append(cPill, sPill, rPill);

        const icons = window.MovieRecordIcons;
        const ctaRow = document.createElement('div');
        ctaRow.className = 'd-flex flex-wrap align-items-center gap-2';
        const isCurrent = state.inspectorLibId === lib.id;
        const inspectBtn = icons.button({
          icon: 'layers',
          label: isCurrent ? l.inspectingBadge : l.inspectBtn,
          variant: isCurrent ? 'btn-primary' : 'btn-outline-primary',
          onClick: () => {
            state.inspectorLibId = lib.id;
            render(main);
            const insp = document.getElementById('mr-lib-inspector');
            if (insp && typeof insp.scrollIntoView === 'function') {
              insp.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
          },
        });

        const exploreLink = icons.link({
          icon: 'externalLink',
          label: l.exploreViewer,
          variant: 'btn-outline-secondary',
          href:
            'viewer.html?library=' +
            encodeURIComponent(lib.id) +
            '&rev=' +
            encodeURIComponent(String(lib.revision)),
        });
        ctaRow.append(inspectBtn, exploreLink);

        item.append(top, desc, summary, metrics, ctaRow);

        if (isAdmin) {
          const acts = document.createElement('div');
          acts.className = 'mr-lib-actions';

          const editBtn = icons.button({
            icon: 'edit',
            label: l.editLib,
            variant: 'btn-outline-primary',
            onClick: () => {
              openModal(
                {
                  kind: 'edit-lib',
                  libId: lib.id,
                  originalVis: lib.visibility,
                  draft: {
                    name: lib.name,
                    desc: lib.desc,
                    visibility: lib.visibility,
                    publicAck: lib.visibility === 'public',
                    folders: lib.folders.slice(),
                    mediaTypes: lib.mediaTypes.slice(),
                    accessGroups: lib.accessGroups.slice(),
                  },
                },
                main,
                editBtn,
              );
            },
          });

          const pubBtn = icons.button({
            icon: 'arrowUp',
            label: l.publishRev + ' #' + (lib.revision + 1),
            variant: 'btn-outline-success',
            onClick: () => publishLibrary(lib, l, main),
          });

          const rbBtn = icons.button({
            icon: 'refresh',
            label: l.rollbackRev,
            variant: 'btn-outline-secondary',
            disabled: lib.revision <= 1 && (!lib.history || !lib.history.length),
            onClick: () => rollbackLibrary(lib, l, main),
          });

          const visBtn = icons.button({
            icon: lib.visibility === 'public' ? 'ban' : 'eye',
            label: lib.visibility === 'public' ? l.makePrivate : l.makePublic,
            variant: lib.visibility === 'public' ? 'btn-outline-secondary' : 'btn-outline-warning',
            onClick: () => {
              if (lib.visibility === 'public') {
                lib.visibility = 'private';
                saveLibs(state.libs);
                shell.toast(l.toastPrivate + lib.name, '');
                render(main);
              } else {
                openModal({ kind: 'confirm-public', libId: lib.id }, main, visBtn);
              }
            },
          });

          const delBtn = icons.button({
            icon: 'trash',
            label: l.deleteLib,
            variant: 'btn-outline-danger',
            onClick: () => {
              openModal({ kind: 'confirm-delete', libId: lib.id }, main, delBtn);
            },
          });

          acts.append(editBtn, pubBtn, rbBtn, visBtn, delBtn);
          item.appendChild(acts);
        }

        grid.appendChild(item);
      });

      libsCard.appendChild(grid);
    }

    main.appendChild(libsCard);

    // Active modal
    renderModal(main, l);
  }

  document.addEventListener('DOMContentLoaded', async () => {
    const res = await window.MovieRecordShell.mountShell({ page: 'libraries' });
    if (window.MovieRecordCatalogStore && window.MovieRecordCatalogStore.ensureRuntimeLoaded) {
      await window.MovieRecordCatalogStore.ensureRuntimeLoaded();
    }
    ensureInitialized();
    try {
      const qLib = new URLSearchParams(window.location.search).get('library');
      if (qLib && state.libs.some((x) => x.id === qLib)) {
        state.activeLibraryId = qLib;
        state.inspectorLibId = qLib;
      }
    } catch (_e) {
      // ignore URL errors
    }
    render(res.main);

    document.addEventListener('keydown', (ev) => {
      if (ev.key === 'Escape' && state.modal) {
        ev.preventDefault();
        closeModal(res.main);
      }
    });
    document.addEventListener('mr:catalog-change', () => {
      ensureInitialized();
      render(res.main);
    });
    window.MovieRecordShell.prefs.subscribe(() => {
      state.groups = loadAccessGroups();
      render(res.main);
    });
  });
})();
