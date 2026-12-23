/* MovieRecord Prototype Studio v3 — User Administration Page
 * Explicitly separate from the media catalog.
 * Synthetic accounts only. Uses textContent for all dynamic strings.
 */
(function () {
  'use strict';

  const ALL_LIBRARIES = ['Familia', 'Cine Clásico', 'Documentales', 'Anime', 'Archivo 4K'];

  const INITIAL_USERS = [
    {
      id: 'usr-01',
      name: 'Alex Rivera',
      email: 'alex.rivera@movierecord.test',
      role: 'admin-ops',
      active: true,
      libraries: ['Familia', 'Cine Clásico', 'Documentales', 'Archivo 4K'],
    },
    {
      id: 'usr-02',
      name: 'Clara Vidal',
      email: 'clara.vidal@movierecord.test',
      role: 'curator',
      active: true,
      libraries: ['Familia', 'Cine Clásico'],
    },
    {
      id: 'usr-03',
      name: 'Marc Soler',
      email: 'marc.soler@movierecord.test',
      role: 'viewer',
      active: true,
      libraries: ['Familia', 'Anime'],
    },
    {
      id: 'usr-04',
      name: 'Nora Gómez',
      email: 'nora.gomez@movierecord.test',
      role: 'viewer',
      active: false,
      libraries: ['Documentales'],
    },
  ];

  const TXT = {
    es: {
      crumb: 'Administración / Usuarios',
      title: 'Administración de usuarios',
      sub: 'Gestión de cuentas sintéticas, estado de activación y bibliotecas asignadas (PROTOTYPE).',
      sepNote:
        'Área de administración separada del catálogo multimedia. La visibilidad de UI nunca sustituye la autorización del servidor.',
      simLabel: 'Simulador de estado UI',
      stNormal: 'Normal',
      stLoading: 'Cargando',
      stEmpty: 'Vacío',
      stBlocked: 'Bloqueado',
      stDenied: 'Denegado (403)',
      stError: 'Error (5xx)',
      stOffline: 'Offline',
      searchPlaceholder: 'Buscar por nombre o correo sintético…',
      filterAll: 'Todos los estados',
      filterActive: 'Activos',
      filterInactive: 'Desactivados',
      newUser: '+ Nuevo usuario',
      colUser: 'Usuario',
      colRole: 'Rol',
      colStatus: 'Estado',
      colLibs: 'Bibliotecas asignadas',
      colActions: 'Acciones',
      statusActive: 'Activo',
      statusInactive: 'Desactivado',
      edit: 'Editar',
      deactivate: 'Desactivar',
      reactivate: 'Reactivar',
      modalNew: 'Nuevo usuario (sintético)',
      modalEdit: 'Editar usuario',
      fldName: 'Nombre para mostrar',
      fldEmail: 'Correo sintético',
      fldRole: 'Rol',
      fldLibs: 'Bibliotecas asignadas (pulsa para alternar)',
      save: 'Guardar',
      cancel: 'Cancelar',
      emptyTitle: 'Sin usuarios para mostrar',
      emptyDesc: 'No hay cuentas sintéticas que coincidan con el filtro actual.',
      blockedTitle: 'Capacidad bloqueada',
      blockedDesc:
        'La gestión de usuarios está temporalmente bloqueada por mantenimiento del realm.',
      deniedTitle: 'Acceso denegado (403)',
      deniedDesc:
        'Tu perfil no tiene permiso para administrar usuarios. El servidor rechazó la solicitud.',
      errorTitle: 'Error del servidor (5xx)',
      errorDesc: 'No se pudo contactar con el servicio de identidad simulado. Inténtalo de nuevo.',
      offlineTitle: 'Sin conexión',
      offlineDesc: 'Modo offline simulado. Los cambios locales no se envían al servidor.',
      retry: 'Volver a Normal',
      toastSaved: 'Usuario guardado (simulación local).',
      toastToggled: 'Estado actualizado (simulación local).',
      adminOnlyTitle: 'Administración solo disponible para el rol admin',
      adminOnlyDesc:
        'Tu rol simulado actual no es admin. Ocultar o bloquear pantallas en la UI nunca sustituye la autorización del servidor.',
      switchToAdmin: 'Cambiar rol simulado a admin',
      rowsPerPage: 'Filas:',
      prev: 'Anterior',
      next: 'Siguiente',
      pageOf: (p, t) => 'Página ' + p + ' de ' + t,
      showing: (from, to, total) => from + '–' + to + ' de ' + total,
      detailId: 'ID',
      detailEmail: 'Correo',
      detailRole: 'Rol',
      detailStatus: 'Estado',
      detailLibs: 'Bibliotecas',
    },
    en: {
      crumb: 'Administration / Users',
      title: 'User Administration',
      sub: 'Manage synthetic accounts, activation status, and assigned libraries (PROTOTYPE).',
      sepNote:
        'Administration area separate from the media catalog. UI visibility never replaces server authorization.',
      simLabel: 'UI State Simulator',
      stNormal: 'Normal',
      stLoading: 'Loading',
      stEmpty: 'Empty',
      stBlocked: 'Blocked',
      stDenied: 'Denied (403)',
      stError: 'Error (5xx)',
      stOffline: 'Offline',
      searchPlaceholder: 'Search by name or synthetic email…',
      filterAll: 'All statuses',
      filterActive: 'Active',
      filterInactive: 'Deactivated',
      newUser: '+ New user',
      colUser: 'User',
      colRole: 'Role',
      colStatus: 'Status',
      colLibs: 'Assigned libraries',
      colActions: 'Actions',
      statusActive: 'Active',
      statusInactive: 'Deactivated',
      edit: 'Edit',
      deactivate: 'Deactivate',
      reactivate: 'Reactivate',
      modalNew: 'New user (synthetic)',
      modalEdit: 'Edit user',
      fldName: 'Display name',
      fldEmail: 'Synthetic email',
      fldRole: 'Role',
      fldLibs: 'Assigned libraries (click to toggle)',
      save: 'Save',
      cancel: 'Cancel',
      emptyTitle: 'No users to display',
      emptyDesc: 'No synthetic accounts match the current filter.',
      blockedTitle: 'Capability blocked',
      blockedDesc: 'User management is temporarily blocked due to realm maintenance.',
      deniedTitle: 'Access denied (403)',
      deniedDesc:
        'Your profile is not permitted to administer users. The server rejected the request.',
      errorTitle: 'Server error (5xx)',
      errorDesc: 'Could not reach the simulated identity service. Please try again.',
      offlineTitle: 'Offline',
      offlineDesc: 'Simulated offline mode. Local changes are not sent to the server.',
      retry: 'Back to Normal',
      toastSaved: 'User saved (local simulation).',
      toastToggled: 'Status updated (local simulation).',
      adminOnlyTitle: 'Administration is only available for the admin role',
      adminOnlyDesc:
        'Your current simulated role is not admin. Hiding or gating views in the UI never replaces server-side authorization.',
      switchToAdmin: 'Switch simulated role to admin',
      rowsPerPage: 'Rows:',
      prev: 'Prev',
      next: 'Next',
      pageOf: (p, t) => 'Page ' + p + ' of ' + t,
      showing: (from, to, total) => from + '–' + to + ' of ' + total,
      detailId: 'ID',
      detailEmail: 'Email',
      detailRole: 'Role',
      detailStatus: 'Status',
      detailLibs: 'Libraries',
    },
    ca: {
      crumb: 'Administració / Usuaris',
      title: 'Administració d’usuaris',
      sub: 'Gestió de comptes sintètics, estat d’activació i biblioteques assignades (PROTOTYPE).',
      sepNote:
        'Àrea d’administració separada del catàleg multimèdia. La visibilitat de la UI mai substitueix l’autorització del servidor.',
      simLabel: 'Simulador d’estat UI',
      stNormal: 'Normal',
      stLoading: 'Carregant',
      stEmpty: 'Buit',
      stBlocked: 'Bloquejat',
      stDenied: 'Denegat (403)',
      stError: 'Error (5xx)',
      stOffline: 'Offline',
      searchPlaceholder: 'Cerca per nom o correu sintètic…',
      filterAll: 'Tots els estats',
      filterActive: 'Actius',
      filterInactive: 'Desactivats',
      newUser: '+ Nou usuari',
      colUser: 'Usuari',
      colRole: 'Rol',
      colStatus: 'Estat',
      colLibs: 'Biblioteques assignades',
      colActions: 'Accions',
      statusActive: 'Actiu',
      statusInactive: 'Desactivat',
      edit: 'Edita',
      deactivate: 'Desactiva',
      reactivate: 'Reactiva',
      modalNew: 'Nou usuari (sintètic)',
      modalEdit: 'Edita usuari',
      fldName: 'Nom per mostrar',
      fldEmail: 'Correu sintètic',
      fldRole: 'Rol',
      fldLibs: 'Biblioteques assignades (prem per alternar)',
      save: 'Desa',
      cancel: 'Cancel·la',
      emptyTitle: 'Cap usuari per mostrar',
      emptyDesc: 'No hi ha comptes sintètics que coincideixin amb el filtre actual.',
      blockedTitle: 'Capacitat bloquejada',
      blockedDesc: 'La gestió d’usuaris està temporalment bloquejada per manteniment del realm.',
      deniedTitle: 'Accés denegat (403)',
      deniedDesc:
        'El teu perfil no té permís per administrar usuaris. El servidor ha rebutjat la petició.',
      errorTitle: 'Error del servidor (5xx)',
      errorDesc: 'No s’ha pogut contactar amb el servei d’identitat simulat. Torna-ho a provar.',
      offlineTitle: 'Sense connexió',
      offlineDesc: 'Mode offline simulat. Els canvis locals no s’envien al servidor.',
      retry: 'Torna a Normal',
      toastSaved: 'Usuari desat (simulació local).',
      toastToggled: 'Estat actualitzat (simulació local).',
      adminOnlyTitle: 'Administració només disponible per al rol admin',
      adminOnlyDesc:
        'El teu rol simulat actual no és admin. Ocultar o bloquejar pantalles a la UI mai substitueix l’autorització del servidor.',
      switchToAdmin: 'Canvia el rol simulat a admin',
      rowsPerPage: 'Files:',
      prev: 'Anterior',
      next: 'Següent',
      pageOf: (p, t) => 'Pàgina ' + p + ' de ' + t,
      showing: (from, to, total) => from + '–' + to + ' de ' + total,
      detailId: 'ID',
      detailEmail: 'Correu',
      detailRole: 'Rol',
      detailStatus: 'Estat',
      detailLibs: 'Biblioteques',
    },
  };

  const state = {
    users: INITIAL_USERS.map((u) => Object.assign({}, u, { libraries: u.libraries.slice() })),
    search: '',
    statusFilter: 'all', // all | active | inactive
    uiState: 'normal', // normal | loading | empty | blocked | denied | error | offline
  };

  let mainRef = null;
  let lastTriggerEl = null;

  function openUserDialog(existingUser) {
    const shell = window.MovieRecordShell;
    const l = TXT[shell.prefs.get().language] || TXT.es;

    let dlg = document.getElementById('usr-dialog');
    if (dlg) dlg.remove();

    dlg = document.createElement('dialog');
    dlg.id = 'usr-dialog';
    dlg.className = 'usr-dialog';
    dlg.setAttribute('aria-labelledby', 'usr-dialog-title');

    const head = document.createElement('div');
    head.className = 'usr-dialog__head';
    const title = document.createElement('h2');
    title.id = 'usr-dialog-title';
    title.className = 'usr-dialog__title';
    title.textContent = existingUser ? l.modalEdit : l.modalNew;
    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'usr-btn';
    closeBtn.textContent = '✕';
    closeBtn.setAttribute('aria-label', l.cancel);
    closeBtn.addEventListener('click', () => dlg.close());
    head.appendChild(title);
    head.appendChild(closeBtn);

    const form = document.createElement('form');
    const body = document.createElement('div');
    body.className = 'usr-dialog__body';

    const nameField = document.createElement('div');
    nameField.className = 'usr-field';
    const nameLbl = document.createElement('label');
    nameLbl.htmlFor = 'usr-f-name';
    nameLbl.textContent = l.fldName;
    const nameInput = document.createElement('input');
    nameInput.id = 'usr-f-name';
    nameInput.type = 'text';
    nameInput.required = true;
    nameInput.className = 'usr-input';
    nameInput.value = existingUser ? existingUser.name : '';
    nameField.appendChild(nameLbl);
    nameField.appendChild(nameInput);

    const emailField = document.createElement('div');
    emailField.className = 'usr-field';
    const emailLbl = document.createElement('label');
    emailLbl.htmlFor = 'usr-f-email';
    emailLbl.textContent = l.fldEmail;
    const emailInput = document.createElement('input');
    emailInput.id = 'usr-f-email';
    emailInput.type = 'email';
    emailInput.required = true;
    emailInput.className = 'usr-input';
    emailInput.value = existingUser ? existingUser.email : '';
    emailField.appendChild(emailLbl);
    emailField.appendChild(emailInput);

    const roleField = document.createElement('div');
    roleField.className = 'usr-field';
    const roleLbl = document.createElement('label');
    roleLbl.htmlFor = 'usr-f-role';
    roleLbl.textContent = l.fldRole;
    const roleSel = document.createElement('select');
    roleSel.id = 'usr-f-role';
    roleSel.className = 'usr-select';
    ['admin-ops', 'curator', 'viewer'].forEach((r) => {
      const o = document.createElement('option');
      o.value = r;
      o.textContent = r;
      if (existingUser && existingUser.role === r) o.selected = true;
      roleSel.appendChild(o);
    });
    roleField.appendChild(roleLbl);
    roleField.appendChild(roleSel);

    const selectedLibs = new Set(existingUser ? existingUser.libraries : ['Familia']);
    const libsField = document.createElement('div');
    libsField.className = 'usr-field';
    const libsLbl = document.createElement('label');
    libsLbl.textContent = l.fldLibs;
    const libsRow = document.createElement('div');
    libsRow.className = 'usr-pills';
    ALL_LIBRARIES.forEach((lib) => {
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'usr-chip-btn';
      chip.textContent = lib;
      chip.setAttribute('aria-pressed', String(selectedLibs.has(lib)));
      chip.addEventListener('click', () => {
        if (selectedLibs.has(lib)) selectedLibs.delete(lib);
        else selectedLibs.add(lib);
        chip.setAttribute('aria-pressed', String(selectedLibs.has(lib)));
      });
      libsRow.appendChild(chip);
    });
    libsField.appendChild(libsLbl);
    libsField.appendChild(libsRow);

    body.appendChild(nameField);
    body.appendChild(emailField);
    body.appendChild(roleField);
    body.appendChild(libsField);

    const foot = document.createElement('div');
    foot.className = 'usr-dialog__foot';
    const cancelBtn = document.createElement('button');
    cancelBtn.type = 'button';
    cancelBtn.className = 'usr-btn';
    cancelBtn.textContent = l.cancel;
    cancelBtn.addEventListener('click', () => dlg.close());
    const saveBtn = document.createElement('button');
    saveBtn.type = 'submit';
    saveBtn.className = 'usr-btn usr-btn--primary';
    saveBtn.textContent = l.save;
    foot.appendChild(cancelBtn);
    foot.appendChild(saveBtn);

    form.appendChild(body);
    form.appendChild(foot);
    form.addEventListener('submit', (ev) => {
      ev.preventDefault();
      const nameVal = nameInput.value.trim();
      const emailVal = emailInput.value.trim();
      if (!nameVal || !emailVal) return;

      if (existingUser) {
        existingUser.name = nameVal;
        existingUser.email = emailVal;
        existingUser.role = roleSel.value;
        existingUser.libraries = Array.from(selectedLibs);
      } else {
        state.users.unshift({
          id: 'usr-' + String(Date.now()).slice(-4),
          name: nameVal,
          email: emailVal,
          role: roleSel.value,
          active: true,
          libraries: Array.from(selectedLibs),
        });
      }
      dlg.close();
      shell.toast(l.toastSaved);
      if (mainRef) render(mainRef);
    });

    dlg.appendChild(head);
    dlg.appendChild(form);
    dlg.addEventListener('click', (ev) => {
      if (ev.target === dlg) dlg.close();
    });
    dlg.addEventListener('close', () => {
      if (lastTriggerEl && typeof lastTriggerEl.focus === 'function') {
        lastTriggerEl.focus();
      }
    });

    document.body.appendChild(dlg);
    dlg.showModal();
    nameInput.focus();
  }

  function filteredUsers() {
    const q = state.search.trim().toLowerCase();
    return state.users.filter((u) => {
      if (state.statusFilter === 'active' && !u.active) return false;
      if (state.statusFilter === 'inactive' && u.active) return false;
      if (!q) return true;
      return u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q);
    });
  }

  function renderStateCard(card, titleText, descText, l) {
    const box = document.createElement('div');
    box.className = 'usr-state-box';
    const t = document.createElement('h2');
    t.className = 'usr-state-box__title';
    t.textContent = titleText;
    const d = document.createElement('p');
    d.className = 'usr-state-box__desc';
    d.textContent = descText;
    const retry = document.createElement('button');
    retry.type = 'button';
    retry.className = 'usr-btn usr-btn--primary';
    retry.textContent = l.retry;
    retry.addEventListener('click', () => {
      state.uiState = 'normal';
      if (mainRef) render(mainRef);
    });
    box.appendChild(t);
    box.appendChild(d);
    box.appendChild(retry);
    card.appendChild(box);
  }

  function render(main) {
    mainRef = main;
    const shell = window.MovieRecordShell;
    const prefs = shell.prefs.get();
    const l = TXT[prefs.language] || TXT.es;

    main.textContent = '';

    const bc = document.createElement('nav');
    bc.className = 'mr-breadcrumbs';
    bc.setAttribute('aria-label', 'Breadcrumb');
    bc.textContent = 'MovieRecord / ' + l.crumb;
    main.appendChild(bc);

    const head = document.createElement('div');
    head.className = 'mr-page-head';
    const headText = document.createElement('div');
    const h1 = document.createElement('h1');
    h1.className = 'mr-page-head__title';
    h1.textContent = l.title;
    const sub = document.createElement('p');
    sub.className = 'mr-page-head__sub';
    sub.textContent = l.sub;
    headText.appendChild(h1);
    headText.appendChild(sub);

    const headActions = document.createElement('div');
    headActions.className = 'mr-page-head__actions';
    const newBtn = document.createElement('button');
    newBtn.type = 'button';
    newBtn.className = 'usr-btn usr-btn--primary';
    newBtn.textContent = l.newUser;
    newBtn.disabled = prefs.role !== 'admin' || state.uiState !== 'normal';
    newBtn.addEventListener('click', () => {
      lastTriggerEl = newBtn;
      openUserDialog(null);
    });
    headActions.appendChild(newBtn);
    head.appendChild(headText);
    head.appendChild(headActions);
    main.appendChild(head);

    if (prefs.role !== 'admin') {
      const card = document.createElement('section');
      card.className = 'usr-card';
      const box = document.createElement('div');
      box.className = 'usr-state-box';
      const t = document.createElement('h2');
      t.className = 'usr-state-box__title';
      t.textContent = l.adminOnlyTitle;
      const d = document.createElement('p');
      d.className = 'usr-state-box__desc';
      d.textContent = l.adminOnlyDesc;
      const switchBtn = document.createElement('button');
      switchBtn.type = 'button';
      switchBtn.className = 'usr-btn usr-btn--primary';
      switchBtn.textContent = l.switchToAdmin;
      switchBtn.addEventListener('click', () => {
        shell.prefs.set({ role: 'admin' });
      });
      box.appendChild(t);
      box.appendChild(d);
      box.appendChild(switchBtn);
      card.appendChild(box);
      main.appendChild(card);
      return;
    }

    const stack = document.createElement('div');
    stack.className = 'usr-stack';

    const sepNote = document.createElement('div');
    sepNote.className = 'usr-sep-note';
    sepNote.textContent = l.sepNote;
    stack.appendChild(sepNote);

    // UI State Simulator bar
    const simBar = document.createElement('div');
    simBar.className = 'usr-sim-bar';
    simBar.setAttribute('role', 'group');
    simBar.setAttribute('aria-label', l.simLabel);
    const simLbl = document.createElement('span');
    simLbl.className = 'usr-sim-bar__lbl';
    simLbl.textContent = l.simLabel;
    simBar.appendChild(simLbl);

    [
      ['normal', l.stNormal],
      ['loading', l.stLoading],
      ['empty', l.stEmpty],
      ['blocked', l.stBlocked],
      ['denied', l.stDenied],
      ['error', l.stError],
      ['offline', l.stOffline],
    ].forEach(([id, label]) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'usr-chip-btn';
      btn.textContent = label;
      btn.setAttribute('aria-pressed', String(state.uiState === id));
      btn.addEventListener('click', () => {
        state.uiState = id;
        render(main);
      });
      simBar.appendChild(btn);
    });
    stack.appendChild(simBar);

    // Toolbar
    const toolbar = document.createElement('div');
    toolbar.className = 'usr-toolbar';
    const filters = document.createElement('div');
    filters.className = 'usr-filters';

    const searchInput = document.createElement('input');
    searchInput.type = 'search';
    searchInput.className = 'usr-input';
    searchInput.placeholder = l.searchPlaceholder;
    searchInput.value = state.search;
    searchInput.setAttribute('aria-label', l.searchPlaceholder);
    searchInput.addEventListener('input', () => {
      state.search = searchInput.value;
      renderTableOnly(card, l);
    });

    const statusSel = document.createElement('select');
    statusSel.className = 'usr-select';
    statusSel.setAttribute('aria-label', l.colStatus);
    [
      ['all', l.filterAll],
      ['active', l.filterActive],
      ['inactive', l.filterInactive],
    ].forEach(([val, label]) => {
      const o = document.createElement('option');
      o.value = val;
      o.textContent = label;
      if (state.statusFilter === val) o.selected = true;
      statusSel.appendChild(o);
    });
    statusSel.addEventListener('change', () => {
      state.statusFilter = statusSel.value;
      renderTableOnly(card, l);
    });

    filters.appendChild(searchInput);
    filters.appendChild(statusSel);
    toolbar.appendChild(filters);
    stack.appendChild(toolbar);

    const card = document.createElement('section');
    card.className = 'usr-card';
    renderTableOnly(card, l);
    stack.appendChild(card);

    main.appendChild(stack);
  }

  function renderTableOnly(card, l) {
    const shell = window.MovieRecordShell;
    card.textContent = '';

    if (state.uiState === 'loading') {
      const box = document.createElement('div');
      box.className = 'usr-state-box';
      for (let i = 0; i < 4; i++) {
        const sk = document.createElement('div');
        sk.className = 'usr-skeleton';
        box.appendChild(sk);
      }
      card.appendChild(box);
      return;
    }
    if (state.uiState === 'blocked') {
      renderStateCard(card, l.blockedTitle, l.blockedDesc, l);
      return;
    }
    if (state.uiState === 'denied') {
      renderStateCard(card, l.deniedTitle, l.deniedDesc, l);
      return;
    }
    if (state.uiState === 'error') {
      renderStateCard(card, l.errorTitle, l.errorDesc, l);
      return;
    }
    if (state.uiState === 'offline') {
      renderStateCard(card, l.offlineTitle, l.offlineDesc, l);
      return;
    }

    const rows = state.uiState === 'empty' ? [] : filteredUsers();
    if (!rows.length) {
      renderStateCard(card, l.emptyTitle, l.emptyDesc, l);
      return;
    }

    const dg = window.MovieRecordDataGrid;
    if (dg && typeof dg.create === 'function') {
      dg.create(card, {
        rows: rows,
        pageSize: 10,
        showSearch: false,
        sortKey: 'name',
        sortDir: 'asc',
        getRowId: (u) => u.id,
        labels: {
          searchPlaceholder: l.searchPlaceholder,
          rowsPerPage: l.rowsPerPage,
          empty: l.emptyTitle,
          prev: l.prev,
          next: l.next,
          pageOf: l.pageOf,
          showing: l.showing,
        },
        onRowClick: (user) => {
          if (typeof dg.openDetailDrawer === 'function') {
            dg.openDetailDrawer(user.name, [
              { label: l.detailId, value: user.id, mono: true },
              { label: l.detailEmail, value: user.email, mono: true },
              { label: l.detailRole, value: user.role, mono: true },
              { label: l.detailStatus, value: user.active ? l.statusActive : l.statusInactive },
              { label: l.detailLibs, value: user.libraries.join(', ') || '—' },
            ]);
          } else {
            openUserDialog(user);
          }
        },
        columns: [
          {
            key: 'name',
            label: l.colUser,
            sortValue: (u) => u.name,
            render: (user) => {
              const box = document.createElement('div');
              const nm = document.createElement('div');
              nm.textContent = user.name;
              const em = document.createElement('div');
              em.className = 'usr-email';
              em.textContent = user.email;
              box.appendChild(nm);
              box.appendChild(em);
              return box;
            },
          },
          {
            key: 'role',
            label: l.colRole,
            render: (user) => {
              const rolePill = document.createElement('span');
              rolePill.className = 'usr-pill';
              rolePill.textContent = user.role;
              return rolePill;
            },
          },
          {
            key: 'active',
            label: l.colStatus,
            sortValue: (u) => (u.active ? 1 : 0),
            render: (user) => {
              const stPill = document.createElement('span');
              stPill.className = 'usr-pill ' + (user.active ? 'usr-pill--ok' : 'usr-pill--off');
              stPill.textContent = user.active ? l.statusActive : l.statusInactive;
              return stPill;
            },
          },
          {
            key: 'libraries',
            label: l.colLibs,
            sortable: false,
            render: (user) => {
              const libsWrap = document.createElement('div');
              libsWrap.className = 'usr-pills';
              user.libraries.forEach((lib) => {
                const chip = document.createElement('span');
                chip.className = 'usr-pill usr-pill--lib';
                chip.textContent = lib;
                libsWrap.appendChild(chip);
              });
              return libsWrap;
            },
          },
          {
            key: 'actions',
            label: l.colActions,
            sortable: false,
            render: (user) => {
              const acts = document.createElement('div');
              acts.className = 'usr-actions';
              const editBtn = document.createElement('button');
              editBtn.type = 'button';
              editBtn.className = 'usr-btn';
              editBtn.textContent = l.edit;
              editBtn.addEventListener('click', () => {
                lastTriggerEl = editBtn;
                openUserDialog(user);
              });
              const toggleBtn = document.createElement('button');
              toggleBtn.type = 'button';
              toggleBtn.className = 'usr-btn' + (user.active ? ' usr-btn--danger' : '');
              toggleBtn.textContent = user.active ? l.deactivate : l.reactivate;
              toggleBtn.addEventListener('click', () => {
                user.active = !user.active;
                shell.toast(l.toastToggled);
                renderTableOnly(card, l);
              });
              acts.appendChild(editBtn);
              acts.appendChild(toggleBtn);
              return acts;
            },
          },
        ],
      });
      return;
    }

    const wrap = document.createElement('div');
    wrap.className = 'usr-table-wrap';
    const table = document.createElement('table');
    table.className = 'usr-table';

    const thead = document.createElement('thead');
    const hrow = document.createElement('tr');
    [l.colUser, l.colRole, l.colStatus, l.colLibs, l.colActions].forEach((txt) => {
      const th = document.createElement('th');
      th.scope = 'col';
      th.textContent = txt;
      hrow.appendChild(th);
    });
    thead.appendChild(hrow);
    table.appendChild(thead);

    const tbody = document.createElement('tbody');
    rows.forEach((user) => {
      const tr = document.createElement('tr');

      const tdUser = document.createElement('td');
      const nm = document.createElement('div');
      nm.textContent = user.name;
      const em = document.createElement('div');
      em.className = 'usr-email';
      em.textContent = user.email;
      tdUser.appendChild(nm);
      tdUser.appendChild(em);

      const tdRole = document.createElement('td');
      const rolePill = document.createElement('span');
      rolePill.className = 'usr-pill';
      rolePill.textContent = user.role;
      tdRole.appendChild(rolePill);

      const tdStatus = document.createElement('td');
      const stPill = document.createElement('span');
      stPill.className = 'usr-pill ' + (user.active ? 'usr-pill--ok' : 'usr-pill--off');
      stPill.textContent = user.active ? l.statusActive : l.statusInactive;
      tdStatus.appendChild(stPill);

      const tdLibs = document.createElement('td');
      const libsWrap = document.createElement('div');
      libsWrap.className = 'usr-pills';
      user.libraries.forEach((lib) => {
        const chip = document.createElement('span');
        chip.className = 'usr-pill usr-pill--lib';
        chip.textContent = lib;
        libsWrap.appendChild(chip);
      });
      tdLibs.appendChild(libsWrap);

      const tdActions = document.createElement('td');
      const acts = document.createElement('div');
      acts.className = 'usr-actions';
      const editBtn = document.createElement('button');
      editBtn.type = 'button';
      editBtn.className = 'usr-btn';
      editBtn.textContent = l.edit;
      editBtn.addEventListener('click', () => {
        lastTriggerEl = editBtn;
        openUserDialog(user);
      });
      const toggleBtn = document.createElement('button');
      toggleBtn.type = 'button';
      toggleBtn.className = 'usr-btn' + (user.active ? ' usr-btn--danger' : '');
      toggleBtn.textContent = user.active ? l.deactivate : l.reactivate;
      toggleBtn.addEventListener('click', () => {
        user.active = !user.active;
        shell.toast(l.toastToggled);
        renderTableOnly(card, l);
      });
      acts.appendChild(editBtn);
      acts.appendChild(toggleBtn);
      tdActions.appendChild(acts);

      tr.appendChild(tdUser);
      tr.appendChild(tdRole);
      tr.appendChild(tdStatus);
      tr.appendChild(tdLibs);
      tr.appendChild(tdActions);
      tbody.appendChild(tr);
    });
    table.appendChild(tbody);
    wrap.appendChild(table);
    card.appendChild(wrap);
  }

  async function boot() {
    const shell = window.MovieRecordShell;
    const res = await shell.mountShell({ page: 'users' });
    render(res.main);
    shell.prefs.subscribe(() => render(res.main));
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
