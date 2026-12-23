/* MovieRecord Prototype Studio v3 — Libraries & Collections
 * Tab 1: My Libraries (search/filter, Private/By-profiles/Public badges, Create modal,
 *        Make Public explicit confirmation & privacy note, atomic Rev publish/rollback,
 *        per-profile grant matrix + separate search scope NONE/ASSIGNED/GLOBAL)
 * Tab 2: Collections (5 system collections + user-created sagas, explicit NO-ACCESS notice)
 * Persisted in localStorage keys: mr.proto.libraries & mr.proto.collections
 */
(function () {
  'use strict';

  const LIBS_KEY = 'mr.proto.libraries';
  const COLS_KEY = 'mr.proto.collections';
  const PROFILES = ['Admin', 'Familia', 'Invitado'];

  const TXT = {
    es: {
      crumbHome: 'Inicio',
      crumb: 'Bibliotecas',
      title: 'Bibliotecas y colecciones',
      sub: 'Publicación atómica por revisiones, visibilidad explícita, permisos por perfil y colecciones editoriales.',
      simBadge: 'SIMULATION · browser-only',
      tabLibs: 'Mis Bibliotecas',
      tabCols: 'Colecciones',
      searchPlaceholder: 'Filtrar bibliotecas…',
      filterAll: 'Todas',
      visPrivate: 'Privada',
      visProfiles: 'Por perfiles',
      visPublic: 'Pública',
      createLib: '+ Crear biblioteca',
      makePublic: 'Hacer pública',
      makePrivate: 'Volver a privada',
      publishRev: 'Publicar Rev',
      rollbackRev: 'Rollback',
      revLbl: 'Revisión activa:',
      itemsLbl: 'obras',
      matrixTitle: 'Matriz de permisos por perfil y ámbito de búsqueda',
      matrixSub:
        'El acceso a una biblioteca (grant) es independiente del ámbito de búsqueda (search scope: NONE / ASSIGNED / GLOBAL).',
      colProfile: 'Perfil',
      colScope: 'Ámbito de búsqueda',
      colNoAccessNote:
        'Aviso de seguridad: las colecciones (sistema y sagas) agrupan contenido pero NO conceden acceso. El acceso depende siempre de las bibliotecas asignadas.',
      sysGroup: 'Colecciones del sistema (5)',
      userGroup: 'Sagas y colecciones de usuario',
      createCol: '+ Crear colección',
      systemTag: 'SISTEMA',
      userTag: 'USUARIO',
      modalCreateLibTitle: 'Crear biblioteca simulada',
      modalCreateColTitle: 'Crear colección / saga',
      fieldName: 'Nombre',
      fieldDesc: 'Descripción',
      fieldVis: 'Visibilidad inicial',
      cancel: 'Cancelar',
      save: 'Guardar',
      confirmPublicTitle: 'Confirmar: hacer biblioteca pública',
      confirmPublicBody:
        'Al marcar esta biblioteca como Pública, cualquier usuario con acceso al catálogo podrá ver sus metadatos. No publiques bibliotecas con contenido personal o privado.',
      confirmPublicBtn: 'Sí, hacer pública',
      toastLibCreated: 'Biblioteca creada: ',
      toastColCreated: 'Colección creada: ',
      toastPublished: 'Revisión publicada atómicamente: ',
      toastRollback: 'Rollback completado a ',
      toastPublic: 'Biblioteca marcada como PÚBLICA: ',
      toastPrivate: 'Biblioteca devuelta a Privada: ',
    },
    en: {
      crumbHome: 'Dashboard',
      crumb: 'Libraries',
      title: 'Libraries & collections',
      sub: 'Atomic revision publishing, explicit visibility, per-profile access grants, and editorial collections.',
      simBadge: 'SIMULATION · browser-only',
      tabLibs: 'My Libraries',
      tabCols: 'Collections',
      searchPlaceholder: 'Filter libraries…',
      filterAll: 'All',
      visPrivate: 'Private',
      visProfiles: 'By profiles',
      visPublic: 'Public',
      createLib: '+ Create library',
      makePublic: 'Make public',
      makePrivate: 'Set private',
      publishRev: 'Publish Rev',
      rollbackRev: 'Rollback',
      revLbl: 'Active revision:',
      itemsLbl: 'works',
      matrixTitle: 'Per-profile grant matrix & separate search scope',
      matrixSub: 'Library access grants are separate from search scope (NONE / ASSIGNED / GLOBAL).',
      colProfile: 'Profile',
      colScope: 'Search scope',
      colNoAccessNote:
        'Security notice: collections (system and sagas) organize content but do NOT grant access. Access is always controlled by library grants.',
      sysGroup: 'System collections (5)',
      userGroup: 'User sagas & collections',
      createCol: '+ Create collection',
      systemTag: 'SYSTEM',
      userTag: 'USER',
      modalCreateLibTitle: 'Create simulated library',
      modalCreateColTitle: 'Create collection / saga',
      fieldName: 'Name',
      fieldDesc: 'Description',
      fieldVis: 'Initial visibility',
      cancel: 'Cancel',
      save: 'Save',
      confirmPublicTitle: 'Confirm: make library public',
      confirmPublicBody:
        'Making this library Public allows any catalog user to view its metadata. Do not publish libraries containing personal or private content.',
      confirmPublicBtn: 'Yes, make public',
      toastLibCreated: 'Library created: ',
      toastColCreated: 'Collection created: ',
      toastPublished: 'Revision atomically published: ',
      toastRollback: 'Rolled back to ',
      toastPublic: 'Library set to PUBLIC: ',
      toastPrivate: 'Library set to Private: ',
    },
    ca: {
      crumbHome: 'Inici',
      crumb: 'Biblioteques',
      title: 'Biblioteques i col·leccions',
      sub: 'Publicació atòmica per revisions, visibilitat explícita, permisos per perfil i col·leccions editorials.',
      simBadge: 'SIMULATION · browser-only',
      tabLibs: 'Les meves biblioteques',
      tabCols: 'Col·leccions',
      searchPlaceholder: 'Filtra biblioteques…',
      filterAll: 'Totes',
      visPrivate: 'Privada',
      visProfiles: 'Per perfils',
      visPublic: 'Pública',
      createLib: '+ Crea biblioteca',
      makePublic: 'Fes pública',
      makePrivate: 'Torna a privada',
      publishRev: 'Publica Rev',
      rollbackRev: 'Rollback',
      revLbl: 'Revisió activa:',
      itemsLbl: 'obres',
      matrixTitle: 'Matriu de permisos per perfil i àmbit de cerca',
      matrixSub:
        'L’accés a una biblioteca (grant) és independent de l’àmbit de cerca (search scope: NONE / ASSIGNED / GLOBAL).',
      colProfile: 'Perfil',
      colScope: 'Àmbit de cerca',
      colNoAccessNote:
        'Avís de seguretat: les col·leccions (sistema i sagues) agrupen contingut però NO concedeixen accés. L’accés depèn sempre de les biblioteques assignades.',
      sysGroup: 'Col·leccions del sistema (5)',
      userGroup: 'Sagues i col·leccions d’usuari',
      createCol: '+ Crea col·lecció',
      systemTag: 'SISTEMA',
      userTag: 'USUARI',
      modalCreateLibTitle: 'Crea biblioteca simulada',
      modalCreateColTitle: 'Crea col·lecció / saga',
      fieldName: 'Nom',
      fieldDesc: 'Descripció',
      fieldVis: 'Visibilitat inicial',
      cancel: 'Cancel·la',
      save: 'Desa',
      confirmPublicTitle: 'Confirma: fer biblioteca pública',
      confirmPublicBody:
        'En marcar aquesta biblioteca com a Pública, qualsevol usuari amb accés al catàleg en podrà veure les metadades. No publiquis biblioteques amb contingut personal o privat.',
      confirmPublicBtn: 'Sí, fes-la pública',
      toastLibCreated: 'Biblioteca creada: ',
      toastColCreated: 'Col·lecció creada: ',
      toastPublished: 'Revisió publicada atòmicament: ',
      toastRollback: 'Rollback completat a ',
      toastPublic: 'Biblioteca marcada com a PÚBLICA: ',
      toastPrivate: 'Biblioteca tornada a Privada: ',
    },
  };

  const DEFAULT_LIBS = [
    {
      id: 'LIB-FAM',
      name: 'Familia',
      desc: 'Películas y series curadas para todos los perfiles.',
      visibility: 'profiles',
      revision: 14,
      prevRevision: 13,
      items: 612,
      grants: { Admin: true, Familia: true, Invitado: false },
    },
    {
      id: 'LIB-ANI',
      name: 'Anime 4K',
      desc: 'One Piece, Kimetsu no Yaiba y ediciones HDR10 con alias fijados.',
      visibility: 'private',
      revision: 8,
      prevRevision: 7,
      items: 184,
      grants: { Admin: true, Familia: false, Invitado: false },
    },
    {
      id: 'LIB-DOC',
      name: 'Documentales públicos',
      desc: 'Colección divulgativa de naturaleza e historia.',
      visibility: 'public',
      revision: 5,
      prevRevision: 4,
      items: 96,
      grants: { Admin: true, Familia: true, Invitado: true },
    },
  ];

  const SYSTEM_COLS = [
    {
      id: 'films',
      name: 'Films',
      desc: 'System collection for movies (no access grant).',
      count: 410,
    },
    {
      id: 'series',
      name: 'Series',
      desc: 'System collection for TV shows (no access grant).',
      count: 168,
    },
    {
      id: 'anime',
      name: 'Anime',
      desc: 'System collection for anime & OVAs (no access grant).',
      count: 184,
    },
    {
      id: 'documentaries',
      name: 'Documentaries',
      desc: 'System collection for documentary works (no access grant).',
      count: 96,
    },
    {
      id: 'games',
      name: 'Games',
      desc: 'System collection for game media (no access grant).',
      count: 34,
    },
  ];

  const DEFAULT_USER_COLS = [
    {
      id: 'COL-01',
      name: 'Studio Ghibli Saga',
      desc: 'Editorial saga grouping animated films.',
      count: 12,
    },
    { id: 'COL-02', name: 'Grandes Clásicos 4K', desc: 'Restored 2160p references.', count: 28 },
  ];

  function loadJson(key, fallback) {
    try {
      const raw = window.localStorage.getItem(key);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length) return parsed;
      }
    } catch (_e) {
      // ignore
    }
    return fallback.map((x) =>
      Object.assign({}, x, x.grants ? { grants: Object.assign({}, x.grants) } : {}),
    );
  }

  function saveJson(key, val) {
    try {
      window.localStorage.setItem(key, JSON.stringify(val));
    } catch (_e) {
      // ignore
    }
  }

  const state = {
    activeTab: 'libs', // 'libs' | 'cols'
    search: '',
    visFilter: 'all', // 'all' | 'private' | 'profiles' | 'public'
    libs: loadJson(LIBS_KEY, DEFAULT_LIBS),
    userCols: loadJson(COLS_KEY, DEFAULT_USER_COLS),
    scopes: { Admin: 'GLOBAL', Familia: 'ASSIGNED', Invitado: 'NONE' },
    modal: null, // null | { kind: 'create-lib' | 'create-col' | 'confirm-public', libId?: string }
  };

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

  function renderModal(main, l) {
    if (!state.modal) return;
    const shell = window.MovieRecordShell;
    const backdrop = document.createElement('div');
    backdrop.className = 'mr-modal-backdrop';
    backdrop.setAttribute('role', 'dialog');
    backdrop.setAttribute('aria-modal', 'true');
    backdrop.addEventListener('click', (ev) => {
      if (ev.target === backdrop) {
        state.modal = null;
        render(main);
      }
    });

    const panel = document.createElement('div');
    panel.className = 'mr-modal-panel';

    if (state.modal.kind === 'confirm-public') {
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
      cancel.addEventListener('click', () => {
        state.modal = null;
        render(main);
      });
      const ok = document.createElement('button');
      ok.type = 'button';
      ok.className = 'btn btn-sm btn-warning';
      ok.textContent = l.confirmPublicBtn;
      ok.addEventListener('click', () => {
        if (lib) {
          lib.visibility = 'public';
          saveJson(LIBS_KEY, state.libs);
          shell.toast(l.toastPublic + lib.name, 'warn');
        }
        state.modal = null;
        render(main);
      });
      acts.append(cancel, ok);
      panel.append(t, body, acts);
    } else {
      const isLib = state.modal.kind === 'create-lib';
      const t = document.createElement('h3');
      t.className = 'mr-modal-panel__title';
      t.textContent = isLib ? l.modalCreateLibTitle : l.modalCreateColTitle;

      const nameLbl = document.createElement('label');
      nameLbl.className = 'form-label mb-0';
      nameLbl.textContent = l.fieldName;
      const nameInp = document.createElement('input');
      nameInp.type = 'text';
      nameInp.className = 'form-control form-control-sm';
      nameInp.placeholder = isLib ? 'Ej: Cine clásico' : 'Ej: Saga Ciencia Ficción';

      const descLbl = document.createElement('label');
      descLbl.className = 'form-label mb-0';
      descLbl.textContent = l.fieldDesc;
      const descInp = document.createElement('input');
      descInp.type = 'text';
      descInp.className = 'form-control form-control-sm';

      let visSel = null;
      panel.append(t, nameLbl, nameInp, descLbl, descInp);
      if (isLib) {
        const vLbl = document.createElement('label');
        vLbl.className = 'form-label mb-0';
        vLbl.textContent = l.fieldVis;
        visSel = document.createElement('select');
        visSel.className = 'form-select form-select-sm';
        [
          ['private', l.visPrivate],
          ['profiles', l.visProfiles],
          ['public', l.visPublic],
        ].forEach(([val, txt]) => {
          const o = document.createElement('option');
          o.value = val;
          o.textContent = txt;
          visSel.appendChild(o);
        });
        panel.append(vLbl, visSel);
      }

      const acts = document.createElement('div');
      acts.className = 'mr-modal-panel__actions';
      const cancel = document.createElement('button');
      cancel.type = 'button';
      cancel.className = 'btn btn-sm btn-outline-secondary';
      cancel.textContent = l.cancel;
      cancel.addEventListener('click', () => {
        state.modal = null;
        render(main);
      });
      const save = document.createElement('button');
      save.type = 'button';
      save.className = 'btn btn-sm btn-primary';
      save.textContent = l.save;
      save.addEventListener('click', () => {
        const nm = nameInp.value.trim();
        if (!nm) return;
        const ds = descInp.value.trim() || '—';
        if (isLib) {
          state.libs.unshift({
            id: 'LIB-' + (100 + state.libs.length),
            name: nm,
            desc: ds,
            visibility: visSel ? visSel.value : 'private',
            revision: 1,
            prevRevision: 1,
            items: 0,
            grants: { Admin: true, Familia: false, Invitado: false },
          });
          saveJson(LIBS_KEY, state.libs);
          shell.toast(l.toastLibCreated + nm, '');
        } else {
          state.userCols.unshift({
            id: 'COL-' + (10 + state.userCols.length),
            name: nm,
            desc: ds,
            count: 0,
          });
          saveJson(COLS_KEY, state.userCols);
          shell.toast(l.toastColCreated + nm, '');
        }
        state.modal = null;
        render(main);
      });
      acts.append(cancel, save);
      panel.appendChild(acts);
    }

    backdrop.appendChild(panel);
    main.appendChild(backdrop);
  }

  function renderLibrariesTab(container, l, main) {
    const shell = window.MovieRecordShell;

    const toolbar = document.createElement('div');
    toolbar.className = 'mr-lib-toolbar';
    const search = document.createElement('input');
    search.type = 'search';
    search.className = 'form-control form-control-sm';
    search.style.maxWidth = '260px';
    search.placeholder = l.searchPlaceholder;
    search.id = 'mr-lib-search';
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
          // ignore if input type disallows selectionRange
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

    const createBtn = document.createElement('button');
    createBtn.type = 'button';
    createBtn.className = 'btn btn-sm btn-primary ms-auto';
    createBtn.textContent = l.createLib;
    createBtn.addEventListener('click', () => {
      state.modal = { kind: 'create-lib' };
      render(main);
    });
    toolbar.append(search, filterGrp, createBtn);
    container.appendChild(toolbar);

    const filtered = state.libs.filter((lib) => {
      const matchVis = state.visFilter === 'all' || lib.visibility === state.visFilter;
      const q = state.search.trim().toLowerCase();
      const matchQ = !q || lib.name.toLowerCase().includes(q) || lib.desc.toLowerCase().includes(q);
      return matchVis && matchQ;
    });

    const grid = document.createElement('div');
    grid.className = 'mr-lib-grid';
    filtered.forEach((lib) => {
      const item = document.createElement('article');
      item.className =
        'mr-lib-item ' +
        (lib.visibility === 'public'
          ? 'mr-lib-item--public'
          : lib.visibility === 'private'
            ? 'mr-lib-item--private'
            : '');

      const top = document.createElement('div');
      top.className = 'd-flex flex-wrap align-items-center justify-content-between gap-2';
      const nm = document.createElement('strong');
      nm.textContent = lib.name;
      const pill = document.createElement('span');
      pill.className = visPillClass(lib.visibility);
      pill.textContent = visLabel(lib.visibility, l);
      top.append(nm, pill);

      const desc = document.createElement('p');
      desc.className = 'small text-body-secondary mb-0';
      desc.textContent = lib.desc;

      const rev = document.createElement('div');
      rev.className = 'mr-lib-rev';
      const rTxt = document.createElement('span');
      rTxt.textContent = l.revLbl + ' #' + lib.revision + ' · ' + lib.items + ' ' + l.itemsLbl;
      rev.appendChild(rTxt);

      const acts = document.createElement('div');
      acts.className = 'd-flex flex-wrap gap-1';
      const pubBtn = document.createElement('button');
      pubBtn.type = 'button';
      pubBtn.className = 'btn btn-sm btn-outline-success';
      pubBtn.textContent = l.publishRev + ' #' + (lib.revision + 1);
      pubBtn.addEventListener('click', () => {
        lib.prevRevision = lib.revision;
        lib.revision += 1;
        saveJson(LIBS_KEY, state.libs);
        shell.toast(
          l.toastPublished + lib.name + ' (Rev #' + lib.prevRevision + ' → #' + lib.revision + ')',
          '',
        );
        render(main);
      });

      const rbBtn = document.createElement('button');
      rbBtn.type = 'button';
      rbBtn.className = 'btn btn-sm btn-outline-secondary';
      rbBtn.textContent = l.rollbackRev;
      rbBtn.disabled = lib.revision <= 1;
      rbBtn.addEventListener('click', () => {
        const target = Math.max(1, lib.revision - 1);
        lib.revision = target;
        saveJson(LIBS_KEY, state.libs);
        shell.toast(l.toastRollback + 'Rev #' + target, 'warn');
        render(main);
      });

      const visBtn = document.createElement('button');
      visBtn.type = 'button';
      visBtn.className =
        'btn btn-sm ' +
        (lib.visibility === 'public' ? 'btn-outline-secondary' : 'btn-outline-warning');
      visBtn.textContent = lib.visibility === 'public' ? l.makePrivate : l.makePublic;
      visBtn.addEventListener('click', () => {
        if (lib.visibility === 'public') {
          lib.visibility = 'private';
          saveJson(LIBS_KEY, state.libs);
          shell.toast(l.toastPrivate + lib.name, '');
          render(main);
        } else {
          state.modal = { kind: 'confirm-public', libId: lib.id };
          render(main);
        }
      });

      acts.append(pubBtn, rbBtn, visBtn);
      item.append(top, desc, rev, acts);
      grid.appendChild(item);
    });
    container.appendChild(grid);

    // Per-profile grant matrix + separate search scope
    const mCard = document.createElement('div');
    mCard.className = 'mr-lib-card mt-2';
    const mh = document.createElement('h3');
    mh.className = 'mr-lib-card__title';
    mh.textContent = l.matrixTitle;
    const ms = document.createElement('p');
    ms.className = 'small text-body-secondary mb-0';
    ms.textContent = l.matrixSub;
    const wrap = document.createElement('div');
    wrap.className = 'table-responsive';
    const table = document.createElement('table');
    table.className = 'table table-sm align-middle mb-0';
    const thead = document.createElement('thead');
    const hr = document.createElement('tr');
    const thP = document.createElement('th');
    thP.textContent = l.colProfile;
    hr.appendChild(thP);
    state.libs.forEach((lib) => {
      const th = document.createElement('th');
      th.textContent = lib.name;
      hr.appendChild(th);
    });
    const thS = document.createElement('th');
    thS.textContent = l.colScope;
    hr.appendChild(thS);
    thead.appendChild(hr);

    const tbody = document.createElement('tbody');
    PROFILES.forEach((profile) => {
      const tr = document.createElement('tr');
      const tdP = document.createElement('td');
      tdP.className = 'mr-mono fw-semibold';
      tdP.textContent = profile;
      tr.appendChild(tdP);
      state.libs.forEach((lib) => {
        const td = document.createElement('td');
        const cb = document.createElement('input');
        cb.type = 'checkbox';
        cb.className = 'form-check-input';
        cb.checked = Boolean(lib.grants && lib.grants[profile]);
        cb.addEventListener('change', () => {
          if (!lib.grants) lib.grants = {};
          lib.grants[profile] = cb.checked;
          saveJson(LIBS_KEY, state.libs);
        });
        td.appendChild(cb);
        tr.appendChild(td);
      });
      const tdS = document.createElement('td');
      const sel = document.createElement('select');
      sel.className = 'form-select form-select-sm';
      sel.style.minWidth = '130px';
      ['NONE', 'ASSIGNED', 'GLOBAL'].forEach((sc) => {
        const o = document.createElement('option');
        o.value = sc;
        o.textContent = sc;
        if (state.scopes[profile] === sc) o.selected = true;
        sel.appendChild(o);
      });
      sel.addEventListener('change', () => {
        state.scopes[profile] = sel.value;
      });
      tdS.appendChild(sel);
      tr.appendChild(tdS);
      tbody.appendChild(tr);
    });
    table.append(thead, tbody);
    wrap.appendChild(table);
    mCard.append(mh, ms, wrap);
    container.appendChild(mCard);
  }

  function renderCollectionsTab(container, l, main) {
    const notice = document.createElement('div');
    notice.className = 'alert alert-warning mb-0';
    notice.textContent = l.colNoAccessNote;
    container.appendChild(notice);

    const sysH = document.createElement('h2');
    sysH.className = 'mr-lib-card__title';
    sysH.textContent = l.sysGroup;
    container.appendChild(sysH);

    const sysGrid = document.createElement('div');
    sysGrid.className = 'mr-lib-grid';
    SYSTEM_COLS.forEach((c) => {
      const card = document.createElement('article');
      card.className = 'mr-lib-item mr-lib-item--system';
      const top = document.createElement('div');
      top.className = 'd-flex align-items-center justify-content-between gap-2';
      const nm = document.createElement('strong');
      nm.textContent = c.name + ' (' + c.id + ')';
      const tag = document.createElement('span');
      tag.className = 'mr-lib-pill mr-lib-pill--ok';
      tag.textContent = l.systemTag;
      top.append(nm, tag);
      const desc = document.createElement('p');
      desc.className = 'small text-body-secondary mb-0';
      desc.textContent = c.desc;
      const cnt = document.createElement('div');
      cnt.className = 'mr-mono small';
      cnt.textContent = c.count + ' ' + l.itemsLbl;
      card.append(top, desc, cnt);
      sysGrid.appendChild(card);
    });
    container.appendChild(sysGrid);

    const userHead = document.createElement('div');
    userHead.className = 'mr-lib-card__head mt-2';
    const userH = document.createElement('h2');
    userH.className = 'mr-lib-card__title';
    userH.textContent = l.userGroup;
    const addCol = document.createElement('button');
    addCol.type = 'button';
    addCol.className = 'btn btn-sm btn-primary';
    addCol.textContent = l.createCol;
    addCol.addEventListener('click', () => {
      state.modal = { kind: 'create-col' };
      render(main);
    });
    userHead.append(userH, addCol);
    container.appendChild(userHead);

    const uGrid = document.createElement('div');
    uGrid.className = 'mr-lib-grid';
    state.userCols.forEach((c) => {
      const card = document.createElement('article');
      card.className = 'mr-lib-item';
      const top = document.createElement('div');
      top.className = 'd-flex align-items-center justify-content-between gap-2';
      const nm = document.createElement('strong');
      nm.textContent = c.name;
      const tag = document.createElement('span');
      tag.className = 'mr-lib-pill mr-lib-pill--info';
      tag.textContent = l.userTag;
      top.append(nm, tag);
      const desc = document.createElement('p');
      desc.className = 'small text-body-secondary mb-0';
      desc.textContent = c.desc;
      const cnt = document.createElement('div');
      cnt.className = 'mr-mono small';
      cnt.textContent = c.count + ' ' + l.itemsLbl;
      card.append(top, desc, cnt);
      uGrid.appendChild(card);
    });
    container.appendChild(uGrid);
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
    const simBadge = document.createElement('span');
    simBadge.className = 'mr-lib-pill mr-lib-pill--warn';
    simBadge.textContent = l.simBadge;
    head.append(hLeft, simBadge);
    main.appendChild(head);

    const tabs = document.createElement('div');
    tabs.className = 'mr-lib-tabs';
    tabs.setAttribute('role', 'tablist');
    [
      ['libs', l.tabLibs + ' (' + state.libs.length + ')'],
      ['cols', l.tabCols + ' (' + (SYSTEM_COLS.length + state.userCols.length) + ')'],
    ].forEach(([id, txt]) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'mr-lib-tab';
      b.setAttribute('role', 'tab');
      b.setAttribute('aria-selected', String(state.activeTab === id));
      b.textContent = txt;
      b.addEventListener('click', () => {
        state.activeTab = id;
        render(main);
      });
      tabs.appendChild(b);
    });
    main.appendChild(tabs);

    const card = document.createElement('section');
    card.className = 'mr-lib-card';
    card.setAttribute('role', 'tabpanel');
    if (state.activeTab === 'libs') renderLibrariesTab(card, l, main);
    else renderCollectionsTab(card, l, main);
    main.appendChild(card);

    renderModal(main, l);
  }

  document.addEventListener('DOMContentLoaded', async () => {
    const res = await window.MovieRecordShell.mountShell({ page: 'libraries' });
    render(res.main);
    window.MovieRecordShell.prefs.subscribe(() => render(res.main));
  });
})();
