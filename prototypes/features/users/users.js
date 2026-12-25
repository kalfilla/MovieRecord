(function () {
  'use strict';
  const NS = (window.__MR_USERS__ = window.__MR_USERS__ || {});
  const {
    MASTERS_KEY,
    ACCESS_GROUPS_KEY,
    COLLECTIONS_KEY,
    USERS_KEY,
    DEFAULT_GROUPS,
    DEFAULT_COLLECTIONS,
    INITIAL_USERS,
    TXT,
  } = NS;

  function readAccessGroups() {
    try {
      const mastersRaw = localStorage.getItem(MASTERS_KEY);
      if (mastersRaw) {
        const parsed = JSON.parse(mastersRaw);
        const list = parsed && Array.isArray(parsed.accessGroups) ? parsed.accessGroups : [];
        if (list.length) {
          return list
            .filter((x) => !x || x.active !== false)
            .map((x) => (typeof x === 'string' ? x : x.name || x.label || String(x)));
        }
      }
      const raw = localStorage.getItem(ACCESS_GROUPS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length) {
          return parsed.map((x) => (typeof x === 'string' ? x : x.name || x.label || String(x)));
        }
      }
    } catch (_) {
      /* ignore */
    }
    return DEFAULT_GROUPS.slice();
  }

  function loadUsers() {
    try {
      const raw = localStorage.getItem(USERS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length) return parsed;
      }
    } catch (_) {
      /* ignore */
    }
    return INITIAL_USERS.map((u) => ({
      ...u,
      groups: u.groups.slice(),
      collections: u.collections.map((c) => ({ ...c })),
    }));
  }

  function saveUsers(list) {
    try {
      localStorage.setItem(USERS_KEY, JSON.stringify(list));
    } catch (_) {
      /* ignore */
    }
  }

  function syncCollectionsFromUser(userId, colAssignments) {
    try {
      const raw = localStorage.getItem(COLLECTIONS_KEY);
      if (!raw) return;
      const list = JSON.parse(raw);
      if (!Array.isArray(list)) return;
      const assignMap = new Map((colAssignments || []).map((c) => [c.id, c.access]));
      list.forEach((col) => {
        if (!col || !col.id) return;
        const acc = assignMap.get(col.id);
        if (!col.sharedUsers || typeof col.sharedUsers !== 'object') col.sharedUsers = {};
        if (acc === 'RO' || acc === 'RW') {
          col.sharedUsers[userId] = acc.toLowerCase();
          if (Array.isArray(col.sharedWith) && !col.sharedWith.includes(userId)) {
            col.sharedWith.push(userId);
          }
        } else {
          delete col.sharedUsers[userId];
          if (Array.isArray(col.sharedWith)) {
            col.sharedWith = col.sharedWith.filter((u) => u !== userId);
          }
        }
      });
      localStorage.setItem(COLLECTIONS_KEY, JSON.stringify(list));
    } catch (_) {
      /* ignore */
    }
  }

  function readCollections() {
    try {
      const raw = localStorage.getItem(COLLECTIONS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length) {
          return parsed.map((c, idx) => ({
            id: c.id || 'col-' + idx,
            name: c.name || c.title || c.id || 'Collection ' + (idx + 1),
          }));
        }
      }
    } catch (_) {
      /* ignore */
    }
    return DEFAULT_COLLECTIONS.slice();
  }

  function generatePassword(len) {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%^&*';
    let out = '';
    for (let i = 0; i < (len || 16); i++) {
      out += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return out;
  }

  const state = {
    users: loadUsers(),
    search: '',
    statusFilter: 'all',
  };

  let mainRef = null;
  let lastTriggerEl = null;

  NS.readAccessGroups = readAccessGroups;
  NS.loadUsers = loadUsers;
  NS.saveUsers = saveUsers;
  NS.syncCollectionsFromUser = syncCollectionsFromUser;
  NS.readCollections = readCollections;
  NS.generatePassword = generatePassword;
  NS.state = state;
  NS.mainRef = mainRef;
  NS.lastTriggerEl = lastTriggerEl;

  function filteredUsers() {
    const q = state.search.trim().toLowerCase();
    return state.users.filter((u) => {
      if (state.statusFilter === 'active' && !u.active) return false;
      if (state.statusFilter === 'inactive' && u.active) return false;
      if (!q) return true;
      return u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q);
    });
  }

  function render(main) {
    mainRef = main;
    NS.mainRef = main;
    const shell = window.MovieRecordShell;
    const prefs = shell.prefs.get();
    const l = TXT[prefs.language] || TXT.es;

    main.textContent = '';

    if (typeof shell.setBreadcrumb === 'function') {
      shell.setBreadcrumb([
        { label: l.crumbHome, href: 'panel.html' },
        { label: l.crumbAdmin },
        { label: l.crumbUsers },
      ]);
    }

    const head = document.createElement('div');
    head.className = 'mr-page-head';
    const headText = document.createElement('div');
    const h1 = document.createElement('h1');
    h1.className = 'mr-page-head__title';
    h1.textContent = l.title;
    const sub = document.createElement('p');
    sub.className = 'mr-page-head__sub';
    sub.textContent = l.sub;
    headText.append(h1, sub);

    const headActions = document.createElement('div');
    headActions.className = 'mr-page-head__actions';
    const newBtn = document.createElement('button');
    newBtn.type = 'button';
    newBtn.className = 'usr-btn usr-btn--primary';
    newBtn.textContent = l.newUser;
    newBtn.disabled = prefs.role !== 'admin';
    newBtn.addEventListener('click', () => {
      NS.lastTriggerEl = lastTriggerEl = newBtn;
      NS.openUserDialog(null);
    });
    headActions.appendChild(newBtn);
    head.append(headText, headActions);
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
      box.append(t, d, switchBtn);
      card.appendChild(box);
      main.appendChild(card);
      return;
    }

    const stack = document.createElement('div');
    stack.className = 'usr-stack';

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

    filters.append(searchInput, statusSel);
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
    const allCols = readCollections();
    const colNameById = new Map(allCols.map((c) => [c.id, c.name]));
    card.textContent = '';

    const rows = filteredUsers();
    if (!rows.length) {
      const box = document.createElement('div');
      box.className = 'usr-state-box';
      const t = document.createElement('h2');
      t.className = 'usr-state-box__title';
      t.textContent = l.emptyTitle;
      const d = document.createElement('p');
      d.className = 'usr-state-box__desc';
      d.textContent = l.emptyDesc;
      box.append(t, d);
      card.appendChild(box);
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
          NS.openUserDialog(user);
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
              box.append(nm, em);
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
            key: 'groups',
            label: l.colGroups,
            sortable: false,
            render: (user) => {
              const wrap = document.createElement('div');
              wrap.className = 'usr-pills';
              (user.groups || []).forEach((g) => {
                const chip = document.createElement('span');
                chip.className = 'usr-pill';
                chip.textContent = g;
                wrap.appendChild(chip);
              });
              return wrap;
            },
          },
          {
            key: 'collections',
            label: l.colCols,
            sortable: false,
            render: (user) => {
              const cols = user.collections || [];
              const badge = document.createElement('span');
              badge.className = 'usr-pill usr-pill--lib';
              badge.textContent = String(cols.length);
              badge.title = cols
                .map((c) => (colNameById.get(c.id) || c.id) + ' (' + c.access + ')')
                .join(', ');
              return badge;
            },
          },
          {
            key: 'actions',
            label: l.colActions,
            sortable: false,
            render: (user) => {
              const icons = window.MovieRecordIcons;
              const acts = document.createElement('div');
              acts.className = 'usr-actions';
              const editBtn = icons.button({
                icon: 'edit',
                label: l.edit,
                variant: 'btn-outline-secondary',
                onClick: () => {
                  NS.lastTriggerEl = lastTriggerEl = editBtn;
                  NS.openUserDialog(user);
                },
              });
              const toggleBtn = icons.button({
                icon: user.active ? 'ban' : 'check',
                label: user.active ? l.deactivate : l.reactivate,
                variant: user.active ? 'btn-outline-danger' : 'btn-outline-success',
                onClick: () => {
                  user.active = !user.active;
                  saveUsers(state.users);
                  shell.toast(l.toastToggled);
                  renderTableOnly(card, l);
                },
              });
              acts.append(editBtn, toggleBtn);
              return acts;
            },
          },
        ],
      });
    }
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

  NS.render = render;
})();
