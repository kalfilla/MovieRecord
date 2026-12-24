/* MovieRecord v1.0b (proto 6.2) — Viewer Profiles Editor
 * Full Profile Editor with 3 tabs per selected profile:
 *   1. Ajustes (name, PIN, language, assigned libraries, collections)
 *   2. Favoritos (add/remove works from MovieRecordCatalogStore.getWorks())
 *   3. Listas de reproducción (CRUD playlists with Privada/Compartida/Pública,
 *      ordered items, Visto toggle, shared watched sync in mr.proto.sharedPlaylistWatch,
 *      and RW custom tags via MovieRecordTagPicker)
 * Synthetic data only. Persists in localStorage (mr.proto.viewerProfiles).
 */
(function () {
  'use strict';

  const STORAGE_KEY = 'mr.proto.viewerProfiles';
  const ACTIVE_KEY = 'mr.proto.activeViewerProfile';
  const SHARED_WATCH_KEY = 'mr.proto.sharedPlaylistWatch';

  const AVAILABLE_LIBS = [
    'Cine 4K Familia',
    'Anime Clásico',
    'Audio FLAC',
    'Studio Ghibli',
    'Pública · Clásicos',
    'Documentales públicos',
  ];

  const AVAILABLE_COLS = ['films', 'series', 'anime', 'documentaries', 'games', 'audio', 'images'];

  const DEFAULT_TAG_OPTIONS = [
    '4k',
    'familia',
    'noche-de-cine',
    'clásicos',
    'sci-fi',
    'pendiente',
    'favorita',
    'maratón',
  ];

  const DEFAULT_PROFILES = [
    {
      id: 'vp-adult',
      name: 'Adulto (Principal)',
      code: 'AD',
      language: 'es',
      pin: true,
      libraries: ['Cine 4K Familia', 'Anime Clásico', 'Audio FLAC'],
      collections: ['films', 'series', 'anime', 'documentaries', 'games'],
      favorites: [],
      playlists: [
        {
          id: 'pl-shared-weekend',
          name: 'Fin de semana compartido',
          visibility: 'shared',
          tags: ['familia', 'noche-de-cine'],
          items: [],
        },
      ],
    },
    {
      id: 'vp-kids',
      name: 'Infantil',
      code: 'KD',
      language: 'es',
      pin: false,
      libraries: ['Cine 4K Familia', 'Studio Ghibli'],
      collections: ['films', 'anime'],
      favorites: [],
      playlists: [],
    },
    {
      id: 'vp-guest',
      name: 'Invitado',
      code: 'IN',
      language: 'en',
      pin: false,
      libraries: ['Pública · Clásicos'],
      collections: ['films', 'documentaries'],
      favorites: [],
      playlists: [],
    },
  ];

  const TXT = {
    es: {
      crumb: 'Perfil / Perfiles de visualización',
      title: 'Perfiles de visualización',
      sub: 'Perfiles de estilo streaming con ajustes, favoritos, listas de reproducción (privadas, compartidas o públicas) y base para recomendaciones.',
      flow: 'Modelo: Almacenamiento → Bibliotecas → Colecciones ← Perfiles ← Usuarios (Administración)',
      add: 'Nuevo perfil',
      pinOn: 'PIN activo',
      pinOff: 'Sin PIN',
      libsLabel: 'Bibliotecas con acceso',
      colsLabel: 'Colecciones visibles (no conceden acceso)',
      langLabel: 'Idioma',
      edit: 'Editar',
      remove: 'Eliminar',
      save: 'Guardar',
      cancel: 'Cancelar',
      nameLbl: 'Nombre del perfil',
      saved: 'Perfil guardado (simulado).',
      deleted: 'Perfil eliminado (simulado).',
      backProfile: '← Mi perfil',
      backList: '← Todos los perfiles',
      viewLibs: 'Bibliotecas →',
      openViewer: 'Visor →',
      activeBadge: 'Activo',
      setActive: 'Usar en Visor',
      tabSettings: 'Ajustes',
      tabFavorites: 'Favoritos',
      tabPlaylists: 'Listas de reproducción',
      favEmpty: 'Aún no hay favoritos en este perfil.',
      favAddPh: 'Añadir obra al perfil…',
      favAddBtn: 'Añadir',
      favRemoved: 'Eliminado de favoritos.',
      favAdded: 'Añadido a favoritos.',
      plNew: 'Nueva lista',
      plNamePh: 'Nombre de la lista…',
      plEmpty: 'Este perfil no tiene listas de reproducción.',
      plVisibility: {
        private: 'Privada',
        shared: 'Compartida',
        public: 'Pública',
      },
      plTagsLbl: 'Etiquetas',
      plAddItemPh: 'Añadir obra a la lista…',
      plAddItemBtn: 'Añadir obra',
      plWatched: 'Visto',
      plUnwatched: 'Pendiente',
      plSharedSync: 'Sincronizado entre miembros',
      plMoveUp: 'Subir',
      plMoveDown: 'Bajar',
      plItemsEmpty: 'Sin elementos en esta lista.',
      plDeleted: 'Lista eliminada.',
      plSaved: 'Lista guardada.',
      favCount: (n) => n + ' favoritos',
      plCount: (n) => n + ' listas',
    },
    en: {
      crumb: 'Profile / Viewer profiles',
      title: 'Viewer profiles',
      sub: 'Streaming-style profiles with settings, favorites, playlists (private, shared, or public), and recommendations foundation.',
      flow: 'Model: Storage → Libraries → Collections ← Profiles ← Users (Administration)',
      add: 'New profile',
      pinOn: 'PIN enabled',
      pinOff: 'No PIN',
      libsLabel: 'Granted libraries',
      colsLabel: 'Visible collections (do not grant access)',
      langLabel: 'Language',
      edit: 'Edit',
      remove: 'Delete',
      save: 'Save',
      cancel: 'Cancel',
      nameLbl: 'Profile name',
      saved: 'Profile saved (mock).',
      deleted: 'Profile deleted (mock).',
      backProfile: '← My profile',
      backList: '← All profiles',
      viewLibs: 'Libraries →',
      openViewer: 'Viewer →',
      activeBadge: 'Active',
      setActive: 'Use in Viewer',
      tabSettings: 'Settings',
      tabFavorites: 'Favorites',
      tabPlaylists: 'Playlists',
      favEmpty: 'No favorites in this profile yet.',
      favAddPh: 'Add work to profile…',
      favAddBtn: 'Add',
      favRemoved: 'Removed from favorites.',
      favAdded: 'Added to favorites.',
      plNew: 'New playlist',
      plNamePh: 'Playlist name…',
      plEmpty: 'This profile has no playlists yet.',
      plVisibility: {
        private: 'Private',
        shared: 'Shared',
        public: 'Public',
      },
      plTagsLbl: 'Tags',
      plAddItemPh: 'Add work to playlist…',
      plAddItemBtn: 'Add work',
      plWatched: 'Watched',
      plUnwatched: 'Unwatched',
      plSharedSync: 'Synced across all members',
      plMoveUp: 'Move up',
      plMoveDown: 'Move down',
      plItemsEmpty: 'No items in this playlist.',
      plDeleted: 'Playlist deleted.',
      plSaved: 'Playlist saved.',
      favCount: (n) => n + ' favorites',
      plCount: (n) => n + ' playlists',
    },
    ca: {
      crumb: 'Perfil / Perfils de visualització',
      title: 'Perfils de visualització',
      sub: 'Perfils d’estil streaming amb ajustos, preferits, llistes de reproducció (privades, compartides o públiques) i base per a recomanacions.',
      flow: 'Model: Emmagatzematge → Biblioteques → Col·leccions ← Perfils ← Usuaris (Administració)',
      add: 'Nou perfil',
      pinOn: 'PIN actiu',
      pinOff: 'Sense PIN',
      libsLabel: 'Biblioteques amb accés',
      colsLabel: 'Col·leccions visibles (no concedeixen accés)',
      langLabel: 'Idioma',
      edit: 'Edita',
      remove: 'Elimina',
      save: 'Desa',
      cancel: 'Cancel·la',
      nameLbl: 'Nom del perfil',
      saved: 'Perfil desat (simulat).',
      deleted: 'Perfil eliminat (simulat).',
      backProfile: '← El meu perfil',
      backList: '← Tots els perfils',
      viewLibs: 'Biblioteques →',
      openViewer: 'Visor →',
      activeBadge: 'Actiu',
      setActive: 'Usa al Visor',
      tabSettings: 'Ajustos',
      tabFavorites: 'Preferits',
      tabPlaylists: 'Llistes de reproducció',
      favEmpty: 'Encara no hi ha preferits en aquest perfil.',
      favAddPh: 'Afegeix obra al perfil…',
      favAddBtn: 'Afegeix',
      favRemoved: 'Eliminat de preferits.',
      favAdded: 'Afegit a preferits.',
      plNew: 'Nova llista',
      plNamePh: 'Nom de la llista…',
      plEmpty: 'Aquest perfil no té llistes de reproducció.',
      plVisibility: {
        private: 'Privada',
        shared: 'Compartida',
        public: 'Pública',
      },
      plTagsLbl: 'Etiquetes',
      plAddItemPh: 'Afegeix obra a la llista…',
      plAddItemBtn: 'Afegeix obra',
      plWatched: 'Vist',
      plUnwatched: 'Pendent',
      plSharedSync: 'Sincronitzat entre membres',
      plMoveUp: 'Puja',
      plMoveDown: 'Baixa',
      plItemsEmpty: 'Sense elements en aquesta llista.',
      plDeleted: 'Llista eliminada.',
      plSaved: 'Llista desada.',
      favCount: (n) => n + ' preferits',
      plCount: (n) => n + ' llistes',
    },
  };

  function normalizeProfile(p) {
    return Object.assign(
      {
        id: 'vp-' + Date.now(),
        name: 'Perfil',
        code: 'PR',
        language: 'es',
        pin: false,
        libraries: [],
        collections: [],
        favorites: [],
        playlists: [],
      },
      p,
      {
        favorites: Array.isArray(p.favorites) ? p.favorites : [],
        playlists: Array.isArray(p.playlists)
          ? p.playlists.map((pl) => ({
              id: pl.id || 'pl-' + Math.random().toString(36).slice(2, 9),
              name: pl.name || 'Lista',
              visibility:
                pl.visibility === 'shared' || pl.visibility === 'public'
                  ? pl.visibility
                  : 'private',
              tags: Array.isArray(pl.tags) ? pl.tags : [],
              items: Array.isArray(pl.items) ? pl.items : [],
            }))
          : [],
      },
    );
  }

  function loadProfiles() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length) return parsed.map(normalizeProfile);
      }
    } catch (_e) {
      // ignore
    }
    return DEFAULT_PROFILES.map(normalizeProfile);
  }

  function saveProfiles(list) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
    } catch (_e) {
      // ignore
    }
  }

  function loadActiveId() {
    try {
      return window.localStorage.getItem(ACTIVE_KEY) || '';
    } catch (_e) {
      return '';
    }
  }

  function saveActiveId(id) {
    try {
      window.localStorage.setItem(ACTIVE_KEY, id);
    } catch (_e) {
      // ignore
    }
  }

  function loadSharedWatch() {
    try {
      const raw = window.localStorage.getItem(SHARED_WATCH_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') return parsed;
      }
    } catch (_e) {
      // ignore
    }
    return {};
  }

  function saveSharedWatch(map) {
    try {
      window.localStorage.setItem(SHARED_WATCH_KEY, JSON.stringify(map));
    } catch (_e) {
      // ignore
    }
  }

  function sharedKey(playlistId, itemId) {
    return playlistId + '::' + itemId;
  }

  function iconBtn(iconName, label, extraClass, onClick) {
    const icons = window.MovieRecordIcons;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'btn btn-sm ' + (extraClass || 'btn-outline-secondary');
    btn.setAttribute('aria-label', label);
    btn.title = label;
    if (icons && typeof icons.svg === 'function') {
      btn.appendChild(icons.svg(iconName, 16));
    } else {
      btn.textContent = label;
    }
    if (typeof onClick === 'function') btn.addEventListener('click', onClick);
    return btn;
  }

  function getCatalogWorks() {
    const store = window.MovieRecordCatalogStore;
    if (store && typeof store.getWorks === 'function') return store.getWorks();
    return [];
  }

  let profiles = loadProfiles();
  let selectedProfileId = '';
  let activeTab = 'settings'; // 'settings' | 'favorites' | 'playlists'

  function openNewProfileModal(main) {
    const shell = window.MovieRecordShell;
    const l = TXT[shell.prefs.get().language] || TXT.es;
    const dlg = document.createElement('dialog');
    dlg.style.cssText =
      'width:min(480px,92vw);padding:20px;border:1px solid var(--mr-border-strong);border-radius:var(--mr-radius-lg);background:var(--mr-surface-overlay);color:var(--mr-text);';

    const title = document.createElement('h2');
    title.className = 'h5 mb-3';
    title.textContent = l.add;

    const form = document.createElement('form');
    form.className = 'd-grid gap-3';

    const nameInput = document.createElement('input');
    nameInput.className = 'form-control form-control-sm';
    nameInput.required = true;
    const nameWrap = document.createElement('label');
    nameWrap.className = 'd-grid gap-1 small';
    nameWrap.append(document.createTextNode(l.nameLbl), nameInput);

    const pinCheck = document.createElement('input');
    pinCheck.type = 'checkbox';
    pinCheck.className = 'form-check-input';
    const pinWrap = document.createElement('label');
    pinWrap.className = 'd-flex align-items-center gap-2 small';
    pinWrap.append(pinCheck, document.createTextNode(l.pinOn));

    const actions = document.createElement('div');
    actions.className = 'd-flex justify-content-end gap-2 mt-2';
    const cancelBtn = document.createElement('button');
    cancelBtn.type = 'button';
    cancelBtn.className = 'btn btn-sm btn-outline-secondary';
    cancelBtn.textContent = l.cancel;
    cancelBtn.addEventListener('click', () => dlg.close());
    const saveBtn = document.createElement('button');
    saveBtn.type = 'submit';
    saveBtn.className = 'btn btn-sm btn-primary';
    saveBtn.textContent = l.save;
    actions.append(cancelBtn, saveBtn);

    form.append(nameWrap, pinWrap, actions);
    form.addEventListener('submit', (ev) => {
      ev.preventDefault();
      const name = nameInput.value.trim();
      if (!name) return;
      const created = normalizeProfile({
        id: 'vp-' + Date.now(),
        name,
        code: name.slice(0, 2).toUpperCase(),
        language: shell.prefs.get().language,
        pin: pinCheck.checked,
        libraries: ['Cine 4K Familia'],
        collections: ['films', 'series'],
        favorites: [],
        playlists: [],
      });
      profiles.push(created);
      saveProfiles(profiles);
      selectedProfileId = created.id;
      activeTab = 'settings';
      shell.toast(l.saved);
      dlg.close();
      render(main);
    });

    dlg.append(title, form);
    dlg.addEventListener('close', () => dlg.remove());
    document.body.appendChild(dlg);
    dlg.showModal();
  }

  function renderSettingsTab(host, profile, l, main) {
    const shell = window.MovieRecordShell;
    const form = document.createElement('form');
    form.className = 'vp-card';

    const row = document.createElement('div');
    row.className = 'd-flex flex-wrap gap-3 align-items-end';

    const nameWrap = document.createElement('label');
    nameWrap.className = 'd-grid gap-1 small flex-grow-1';
    nameWrap.style.minWidth = '200px';
    const nameInput = document.createElement('input');
    nameInput.className = 'form-control form-control-sm';
    nameInput.required = true;
    nameInput.value = profile.name;
    nameWrap.append(document.createTextNode(l.nameLbl), nameInput);

    const langWrap = document.createElement('label');
    langWrap.className = 'd-grid gap-1 small';
    const langSel = document.createElement('select');
    langSel.className = 'form-select form-select-sm';
    [
      ['es', 'Español (es)'],
      ['en', 'English (en)'],
      ['ca', 'Català (ca)'],
    ].forEach(([val, lbl]) => {
      const o = document.createElement('option');
      o.value = val;
      o.textContent = lbl;
      if (profile.language === val) o.selected = true;
      langSel.appendChild(o);
    });
    langWrap.append(document.createTextNode(l.langLabel), langSel);

    const pinWrap = document.createElement('label');
    pinWrap.className = 'd-flex align-items-center gap-2 small mb-1';
    const pinCheck = document.createElement('input');
    pinCheck.type = 'checkbox';
    pinCheck.className = 'form-check-input';
    pinCheck.checked = !!profile.pin;
    pinWrap.append(pinCheck, document.createTextNode(l.pinOn));

    row.append(nameWrap, langWrap, pinWrap);
    form.appendChild(row);

    const libLbl = document.createElement('div');
    libLbl.className = 'small text-body-secondary mt-2';
    libLbl.textContent = l.libsLabel;
    const libGrid = document.createElement('div');
    libGrid.className = 'd-flex flex-wrap gap-2';
    const libChecks = [];
    AVAILABLE_LIBS.forEach((libName) => {
      const lbl = document.createElement('label');
      lbl.className = 'vp-chip d-flex align-items-center gap-1';
      lbl.style.cursor = 'pointer';
      const cb = document.createElement('input');
      cb.type = 'checkbox';
      cb.className = 'form-check-input m-0';
      cb.checked = (profile.libraries || []).includes(libName);
      lbl.append(cb, document.createTextNode(libName));
      libGrid.appendChild(lbl);
      libChecks.push({ name: libName, cb });
    });

    const colLbl = document.createElement('div');
    colLbl.className = 'small text-body-secondary mt-2';
    colLbl.textContent = l.colsLabel;
    const colGrid = document.createElement('div');
    colGrid.className = 'd-flex flex-wrap gap-2';
    const colChecks = [];
    AVAILABLE_COLS.forEach((colName) => {
      const lbl = document.createElement('label');
      lbl.className = 'vp-chip d-flex align-items-center gap-1';
      lbl.style.cursor = 'pointer';
      const cb = document.createElement('input');
      cb.type = 'checkbox';
      cb.className = 'form-check-input m-0';
      cb.checked = (profile.collections || []).includes(colName);
      lbl.append(cb, document.createTextNode(colName));
      colGrid.appendChild(lbl);
      colChecks.push({ name: colName, cb });
    });

    const foot = document.createElement('div');
    foot.className = 'd-flex justify-content-end gap-2 mt-3';
    const saveBtn = document.createElement('button');
    saveBtn.type = 'submit';
    saveBtn.className = 'btn btn-sm btn-primary';
    saveBtn.textContent = l.save;
    foot.appendChild(saveBtn);

    form.append(libLbl, libGrid, colLbl, colGrid, foot);
    form.addEventListener('submit', (ev) => {
      ev.preventDefault();
      const nextName = nameInput.value.trim();
      if (!nextName) return;
      profile.name = nextName;
      profile.code = nextName.slice(0, 2).toUpperCase();
      profile.language = langSel.value;
      profile.pin = pinCheck.checked;
      profile.libraries = libChecks.filter((x) => x.cb.checked).map((x) => x.name);
      profile.collections = colChecks.filter((x) => x.cb.checked).map((x) => x.name);
      saveProfiles(profiles);
      shell.toast(l.saved);
      render(main);
    });

    host.appendChild(form);
  }

  function renderFavoritesTab(host, profile, l, main) {
    const shell = window.MovieRecordShell;
    const works = getCatalogWorks();
    const byId = new Map(works.map((w) => [w.id, w]));

    const card = document.createElement('div');
    card.className = 'vp-card';

    const addRow = document.createElement('div');
    addRow.className = 'd-flex flex-wrap gap-2 align-items-center';
    const sel = document.createElement('select');
    sel.className = 'form-select form-select-sm flex-grow-1';
    sel.style.minWidth = '220px';
    const ph = document.createElement('option');
    ph.value = '';
    ph.textContent = l.favAddPh;
    sel.appendChild(ph);

    const favSet = new Set(profile.favorites || []);
    works.forEach((w) => {
      if (favSet.has(w.id)) return;
      const o = document.createElement('option');
      o.value = w.id;
      o.textContent = w.title + (w.year ? ' (' + w.year + ')' : '');
      sel.appendChild(o);
    });

    const addBtn = iconBtn('plus', l.favAddBtn, 'btn-primary', () => {
      if (!sel.value) return;
      if (!profile.favorites.includes(sel.value)) {
        profile.favorites.push(sel.value);
        saveProfiles(profiles);
        shell.toast(l.favAdded);
        render(main);
      }
    });
    addRow.append(sel, addBtn);
    card.appendChild(addRow);

    if (!profile.favorites.length) {
      const empty = document.createElement('p');
      empty.className = 'small text-body-secondary mb-0 mt-2';
      empty.textContent = l.favEmpty;
      card.appendChild(empty);
    } else {
      const list = document.createElement('div');
      list.className = 'd-grid gap-2 mt-2';
      profile.favorites.forEach((workId) => {
        const w = byId.get(workId);
        const row = document.createElement('div');
        row.className =
          'd-flex align-items-center justify-content-between gap-2 p-2 rounded border';
        row.style.borderColor = 'var(--mr-border)';
        row.style.background = 'var(--mr-surface-raised)';

        const link = document.createElement('a');
        link.href = 'viewer-detail.html?item=' + encodeURIComponent(workId);
        link.className = 'text-decoration-none fw-semibold';
        link.textContent = w ? w.title + (w.year ? ' (' + w.year + ')' : '') : workId;

        const rmBtn = iconBtn('trash', l.remove, 'btn-outline-danger', () => {
          profile.favorites = profile.favorites.filter((id) => id !== workId);
          saveProfiles(profiles);
          shell.toast(l.favRemoved, 'warn');
          render(main);
        });

        row.append(link, rmBtn);
        list.appendChild(row);
      });
      card.appendChild(list);
    }

    host.appendChild(card);
  }

  function renderPlaylistsTab(host, profile, l, main) {
    const shell = window.MovieRecordShell;
    const works = getCatalogWorks();
    const byId = new Map(works.map((w) => [w.id, w]));
    const sharedWatch = loadSharedWatch();

    const creator = document.createElement('form');
    creator.className = 'vp-card d-flex flex-wrap gap-2 align-items-center';
    const nameIn = document.createElement('input');
    nameIn.className = 'form-control form-control-sm flex-grow-1';
    nameIn.style.minWidth = '200px';
    nameIn.placeholder = l.plNamePh;
    nameIn.required = true;

    const visSel = document.createElement('select');
    visSel.className = 'form-select form-select-sm';
    visSel.style.width = 'auto';
    ['private', 'shared', 'public'].forEach((v) => {
      const o = document.createElement('option');
      o.value = v;
      o.textContent = l.plVisibility[v];
      visSel.appendChild(o);
    });

    const createBtn = iconBtn('plus', l.plNew, 'btn-primary', null);
    createBtn.type = 'submit';
    creator.append(nameIn, visSel, createBtn);
    creator.addEventListener('submit', (ev) => {
      ev.preventDefault();
      const name = nameIn.value.trim();
      if (!name) return;
      profile.playlists.push({
        id: 'pl-' + Date.now(),
        name,
        visibility: visSel.value,
        tags: [],
        items: [],
      });
      saveProfiles(profiles);
      shell.toast(l.plSaved);
      render(main);
    });
    host.appendChild(creator);

    if (!profile.playlists.length) {
      const empty = document.createElement('div');
      empty.className = 'vp-card small text-body-secondary mt-3';
      empty.textContent = l.plEmpty;
      host.appendChild(empty);
      return;
    }

    const listWrap = document.createElement('div');
    listWrap.className = 'd-grid gap-3 mt-3';

    profile.playlists.forEach((pl) => {
      const card = document.createElement('article');
      card.className = 'vp-card';

      const head = document.createElement('div');
      head.className = 'd-flex flex-wrap align-items-center justify-content-between gap-2';

      const titleGroup = document.createElement('div');
      titleGroup.className = 'd-flex flex-wrap align-items-center gap-2';
      const titleEl = document.createElement('strong');
      titleEl.textContent = pl.name;

      const visSelect = document.createElement('select');
      visSelect.className = 'form-select form-select-sm';
      visSelect.style.width = 'auto';
      ['private', 'shared', 'public'].forEach((v) => {
        const o = document.createElement('option');
        o.value = v;
        o.textContent = l.plVisibility[v];
        if (pl.visibility === v) o.selected = true;
        visSelect.appendChild(o);
      });
      visSelect.addEventListener('change', () => {
        pl.visibility = visSelect.value;
        saveProfiles(profiles);
        shell.toast(l.plSaved);
        render(main);
      });

      titleGroup.append(titleEl, visSelect);
      if (pl.visibility === 'shared') {
        const syncBadge = document.createElement('span');
        syncBadge.className = 'vp-chip';
        syncBadge.textContent = l.plSharedSync;
        titleGroup.appendChild(syncBadge);
      }

      const delBtn = iconBtn('trash', l.remove, 'btn-outline-danger', () => {
        profile.playlists = profile.playlists.filter((x) => x.id !== pl.id);
        saveProfiles(profiles);
        shell.toast(l.plDeleted, 'warn');
        render(main);
      });
      head.append(titleGroup, delBtn);
      card.appendChild(head);

      // Shared playlist custom tags via MovieRecordTagPicker (RW)
      if (pl.visibility === 'shared' && window.MovieRecordTagPicker) {
        const tagRow = document.createElement('div');
        tagRow.className = 'd-flex flex-wrap align-items-center gap-2';
        const tagLbl = document.createElement('span');
        tagLbl.className = 'small text-body-secondary';
        tagLbl.textContent = l.plTagsLbl + ':';
        const pickerHost = document.createElement('div');
        window.MovieRecordTagPicker.render(pickerHost, {
          options: DEFAULT_TAG_OPTIONS.concat(
            (pl.tags || []).filter((t) => !DEFAULT_TAG_OPTIONS.includes(t)),
          ),
          selected: pl.tags || [],
          allowCreate: true,
          multiple: true,
          onChange: (nextTags) => {
            pl.tags = nextTags;
            saveProfiles(profiles);
          },
        });
        tagRow.append(tagLbl, pickerHost);
        card.appendChild(tagRow);
      }

      // Add work to playlist
      const addItemRow = document.createElement('div');
      addItemRow.className = 'd-flex flex-wrap gap-2 align-items-center';
      const itemSel = document.createElement('select');
      itemSel.className = 'form-select form-select-sm flex-grow-1';
      itemSel.style.minWidth = '200px';
      const iph = document.createElement('option');
      iph.value = '';
      iph.textContent = l.plAddItemPh;
      itemSel.appendChild(iph);
      works.forEach((w) => {
        const o = document.createElement('option');
        o.value = w.id;
        o.textContent = w.title + (w.year ? ' (' + w.year + ')' : '');
        itemSel.appendChild(o);
      });
      const addItemBtn = iconBtn('plus', l.plAddItemBtn, 'btn-outline-secondary', () => {
        if (!itemSel.value) return;
        pl.items.push({
          id: 'pli-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6),
          workId: itemSel.value,
          watched: false,
        });
        saveProfiles(profiles);
        render(main);
      });
      addItemRow.append(itemSel, addItemBtn);
      card.appendChild(addItemRow);

      // Ordered items
      if (!pl.items.length) {
        const emptyIt = document.createElement('p');
        emptyIt.className = 'small text-body-secondary mb-0';
        emptyIt.textContent = l.plItemsEmpty;
        card.appendChild(emptyIt);
      } else {
        const itemsList = document.createElement('div');
        itemsList.className = 'd-grid gap-1';
        pl.items.forEach((item, idx) => {
          const w = byId.get(item.workId);
          const sKey = sharedKey(pl.id, item.id);
          const isWatched =
            pl.visibility === 'shared'
              ? !!(sharedWatch[sKey] && sharedWatch[sKey].watched)
              : !!item.watched;

          const row = document.createElement('div');
          row.className =
            'd-flex align-items-center justify-content-between gap-2 p-2 rounded border';
          row.style.borderColor = 'var(--mr-border)';
          row.style.background = 'var(--mr-surface-raised)';

          const left = document.createElement('div');
          left.className = 'd-flex align-items-center gap-2 min-w-0';
          const num = document.createElement('span');
          num.className = 'mr-mono small text-body-secondary';
          num.textContent = String(idx + 1).padStart(2, '0');
          const link = document.createElement('a');
          link.href = 'viewer-detail.html?item=' + encodeURIComponent(item.workId);
          link.className = 'text-decoration-none text-truncate';
          link.textContent = w ? w.title : item.workId;
          left.append(num, link);

          const actions = document.createElement('div');
          actions.className = 'd-flex align-items-center gap-1';

          const watchBtn = document.createElement('button');
          watchBtn.type = 'button';
          watchBtn.className = isWatched
            ? 'btn btn-sm btn-success'
            : 'btn btn-sm btn-outline-secondary';
          watchBtn.textContent = isWatched ? l.plWatched : l.plUnwatched;
          watchBtn.addEventListener('click', () => {
            const nextVal = !isWatched;
            if (pl.visibility === 'shared') {
              const map = loadSharedWatch();
              if (nextVal) {
                map[sKey] = {
                  playlistId: pl.id,
                  playlistName: pl.name,
                  itemId: item.id,
                  workId: item.workId,
                  watched: true,
                  updatedAt: new Date().toISOString(),
                };
              } else {
                delete map[sKey];
              }
              saveSharedWatch(map);
            }
            item.watched = nextVal;
            saveProfiles(profiles);
            render(main);
          });

          const upBtn = iconBtn('chevronUp', l.plMoveUp, 'btn-outline-secondary', () => {
            if (idx === 0) return;
            const tmp = pl.items[idx - 1];
            pl.items[idx - 1] = pl.items[idx];
            pl.items[idx] = tmp;
            saveProfiles(profiles);
            render(main);
          });
          upBtn.disabled = idx === 0;

          const downBtn = iconBtn('chevronDown', l.plMoveDown, 'btn-outline-secondary', () => {
            if (idx >= pl.items.length - 1) return;
            const tmp = pl.items[idx + 1];
            pl.items[idx + 1] = pl.items[idx];
            pl.items[idx] = tmp;
            saveProfiles(profiles);
            render(main);
          });
          downBtn.disabled = idx >= pl.items.length - 1;

          const rmBtn = iconBtn('trash', l.remove, 'btn-outline-danger', () => {
            pl.items = pl.items.filter((x) => x.id !== item.id);
            if (pl.visibility === 'shared') {
              const map = loadSharedWatch();
              delete map[sKey];
              saveSharedWatch(map);
            }
            saveProfiles(profiles);
            render(main);
          });

          actions.append(watchBtn, upBtn, downBtn, rmBtn);
          row.append(left, actions);
          itemsList.appendChild(row);
        });
        card.appendChild(itemsList);
      }

      listWrap.appendChild(card);
    });

    host.appendChild(listWrap);
  }

  function render(main) {
    const shell = window.MovieRecordShell;
    const l = TXT[shell.prefs.get().language] || TXT.es;
    const activeId = loadActiveId() || (profiles[0] && profiles[0].id);
    main.textContent = '';

    const bc = document.createElement('nav');
    bc.className = 'mr-breadcrumbs';
    bc.textContent = 'MovieRecord / ' + l.crumb;
    main.appendChild(bc);

    const head = document.createElement('div');
    head.className = 'mr-page-head';
    const left = document.createElement('div');
    const h1 = document.createElement('h1');
    h1.className = 'mr-page-head__title';
    h1.textContent = l.title;
    const sub = document.createElement('p');
    sub.className = 'mr-page-head__sub';
    sub.textContent = l.sub;
    left.append(h1, sub);

    const actions = document.createElement('div');
    actions.className = 'mr-page-head__actions';
    const back = document.createElement('a');
    back.className = 'btn btn-sm btn-outline-secondary';
    back.href = 'profile.html';
    back.textContent = l.backProfile;
    const libs = document.createElement('a');
    libs.className = 'btn btn-sm btn-outline-secondary';
    libs.href = 'libraries.html';
    libs.textContent = l.viewLibs;
    const viewer = document.createElement('a');
    viewer.className = 'btn btn-sm btn-outline-secondary';
    viewer.href = 'viewer.html';
    viewer.textContent = l.openViewer;
    const addBtn = iconBtn('plus', l.add, 'btn-primary', () => openNewProfileModal(main));
    actions.append(back, libs, viewer, addBtn);
    head.append(left, actions);
    main.appendChild(head);

    const selected = profiles.find((p) => p.id === selectedProfileId) || null;
    if (selected) {
      const editorBar = document.createElement('div');
      editorBar.className =
        'd-flex flex-wrap align-items-center justify-content-between gap-2 mb-3';
      const backList = document.createElement('button');
      backList.type = 'button';
      backList.className = 'btn btn-sm btn-outline-secondary';
      backList.textContent = l.backList;
      backList.addEventListener('click', () => {
        selectedProfileId = '';
        render(main);
      });
      const titleWrap = document.createElement('div');
      titleWrap.className = 'd-flex align-items-center gap-2';
      const av = document.createElement('span');
      av.className = 'vp-avatar';
      av.textContent = selected.code || 'PR';
      const nameEl = document.createElement('strong');
      nameEl.textContent = selected.name;
      titleWrap.append(av, nameEl);
      editorBar.append(backList, titleWrap);
      main.appendChild(editorBar);

      const tabs = document.createElement('div');
      tabs.className = 'd-flex flex-wrap gap-2 mb-3';
      tabs.setAttribute('role', 'tablist');
      [
        ['settings', l.tabSettings],
        ['favorites', l.tabFavorites + ' (' + (selected.favorites || []).length + ')'],
        ['playlists', l.tabPlaylists + ' (' + (selected.playlists || []).length + ')'],
      ].forEach(([key, label]) => {
        const tb = document.createElement('button');
        tb.type = 'button';
        tb.setAttribute('role', 'tab');
        tb.setAttribute('aria-selected', String(activeTab === key));
        tb.className =
          activeTab === key ? 'btn btn-sm btn-primary' : 'btn btn-sm btn-outline-secondary';
        tb.textContent = label;
        tb.addEventListener('click', () => {
          activeTab = key;
          render(main);
        });
        tabs.appendChild(tb);
      });
      main.appendChild(tabs);

      const tabHost = document.createElement('div');
      if (activeTab === 'favorites') {
        renderFavoritesTab(tabHost, selected, l, main);
      } else if (activeTab === 'playlists') {
        renderPlaylistsTab(tabHost, selected, l, main);
      } else {
        renderSettingsTab(tabHost, selected, l, main);
      }
      main.appendChild(tabHost);
      return;
    }

    const flow = document.createElement('div');
    flow.className = 'vp-flow';
    flow.textContent = l.flow;
    main.appendChild(flow);

    const grid = document.createElement('div');
    grid.className = 'vp-grid';
    profiles.forEach((p) => {
      const card = document.createElement('article');
      card.className = 'vp-card';

      const ch = document.createElement('div');
      ch.className = 'vp-card__head';
      const idBox = document.createElement('div');
      idBox.className = 'd-flex align-items-center gap-2';
      const av = document.createElement('span');
      av.className = 'vp-avatar';
      av.textContent = p.code || 'PR';
      const nm = document.createElement('div');
      const strong = document.createElement('strong');
      strong.textContent = p.name;
      const meta = document.createElement('div');
      meta.className = 'small text-body-secondary mr-mono';
      meta.textContent =
        l.langLabel +
        ': ' +
        p.language +
        ' · ' +
        l.favCount((p.favorites || []).length) +
        ' · ' +
        l.plCount((p.playlists || []).length);
      nm.append(strong, meta);
      idBox.append(av, nm);

      const pin = document.createElement('span');
      pin.className = 'vp-chip';
      pin.textContent = p.pin ? l.pinOn : l.pinOff;
      ch.append(idBox, pin);

      const libLbl = document.createElement('div');
      libLbl.className = 'small text-body-secondary';
      libLbl.textContent = l.libsLabel;
      const libChips = document.createElement('div');
      libChips.className = 'vp-chips';
      (p.libraries || []).forEach((lib) => {
        const s = document.createElement('span');
        s.className = 'vp-chip';
        s.textContent = lib;
        libChips.appendChild(s);
      });

      const foot = document.createElement('div');
      foot.className = 'd-flex gap-2 justify-content-between align-items-center mt-1';
      const activeBtn = document.createElement('button');
      activeBtn.type = 'button';
      activeBtn.className =
        p.id === activeId ? 'btn btn-sm btn-success' : 'btn btn-sm btn-outline-secondary';
      activeBtn.textContent = p.id === activeId ? l.activeBadge : l.setActive;
      activeBtn.addEventListener('click', () => {
        saveActiveId(p.id);
        render(main);
      });

      const rightBtns = document.createElement('div');
      rightBtns.className = 'd-flex gap-1';
      const editBtn = iconBtn('pencil', l.edit, 'btn-outline-secondary', () => {
        selectedProfileId = p.id;
        activeTab = 'settings';
        render(main);
      });
      const delBtn = iconBtn('trash', l.remove, 'btn-outline-danger', () => {
        profiles = profiles.filter((x) => x.id !== p.id);
        saveProfiles(profiles);
        shell.toast(l.deleted, 'warn');
        render(main);
      });
      delBtn.disabled = profiles.length <= 1;
      rightBtns.append(editBtn, delBtn);
      foot.append(activeBtn, rightBtns);

      card.append(ch, libLbl, libChips, foot);
      grid.appendChild(card);
    });
    main.appendChild(grid);
  }

  document.addEventListener('DOMContentLoaded', async () => {
    const res = await window.MovieRecordShell.mountShell({ page: 'viewer-profiles' });
    if (window.MovieRecordCatalogStore && window.MovieRecordCatalogStore.ensureRuntimeLoaded) {
      await window.MovieRecordCatalogStore.ensureRuntimeLoaded();
    }
    render(res.main);
    window.MovieRecordShell.prefs.subscribe(() => render(res.main));
  });
})();
