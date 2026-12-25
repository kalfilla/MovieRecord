/* MovieRecord v1.0b (proto 6.5) — Viewer Profiles Editor
 * Full Profile Editor with 3 tabs per selected profile:
 *   1. Ajustes (avatar, name, PIN/password, language, restrictive collections)
 *   2. Favoritos (searchable works from MovieRecordCatalogStore.getWorks())
 *   3. Listas de reproducción (CRUD playlists with Privada/Compartida/Pública,
 *      ordered items, Visto toggle, shared watched sync in mr.proto.sharedPlaylistWatch,
 *      and RW custom tags via MovieRecordTagPicker)
 * Synthetic data only. Persists in localStorage (mr.proto.viewerProfiles).
 */
(function () {
  'use strict';

  const STORAGE_KEY = 'mr.proto.viewerProfiles';
  const COLLECTIONS_KEY = 'mr.proto.collections.v1';
  const SHARED_WATCH_KEY = 'mr.proto.sharedPlaylistWatch';

  const DEFAULT_COLLECTIONS = [
    { id: 'col-4k-night', name: 'Noche Sci-Fi 4K' },
    { id: 'col-anime-fav', name: 'Maratón Anime' },
    { id: 'col-classics-sub', name: 'Clásicos con subtítulos ES' },
  ];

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

  const ns = (window.__MR_PROFILES__ = window.__MR_PROFILES__ || {});
  const TXT = ns.TXT;
  const renderAvatarNode = ns.renderAvatarNode;
  const DEFAULT_PROFILES = [
    {
      id: 'vp-adult',
      name: 'Adulto (Principal)',
      code: 'AD',
      avatarType: 'svg',
      avatarValue: 'star',
      avatarColor: '#00d4ff',
      language: 'es',
      pinEnabled: true,
      pinValue: '1234',
      pinAlpha: false,
      collections: ['col-4k-night', 'col-anime-fav', 'col-classics-sub'],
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
      avatarType: 'svg',
      avatarValue: 'popcorn',
      avatarColor: '#fbbf24',
      language: 'es',
      pinEnabled: false,
      pinValue: '',
      pinAlpha: false,
      collections: ['col-4k-night', 'col-anime-fav'],
      favorites: [],
      playlists: [],
    },
    {
      id: 'vp-guest',
      name: 'Invitado',
      code: 'IN',
      avatarType: 'initials',
      avatarValue: 'IN',
      avatarColor: '#34d399',
      language: 'en',
      pinEnabled: false,
      pinValue: '',
      pinAlpha: false,
      collections: ['col-classics-sub'],
      favorites: [],
      playlists: [],
    },
  ];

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

  function loadProfiles() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length) return parsed;
      }
    } catch (_) {
      /* ignore */
    }
    return JSON.parse(JSON.stringify(DEFAULT_PROFILES));
  }

  function saveProfiles(list) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
    } catch (_) {
      /* ignore */
    }
  }

  function loadSharedWatch() {
    try {
      return JSON.parse(localStorage.getItem(SHARED_WATCH_KEY) || '{}') || {};
    } catch (_) {
      return {};
    }
  }

  function saveSharedWatch(map) {
    try {
      localStorage.setItem(SHARED_WATCH_KEY, JSON.stringify(map));
    } catch (_) {
      /* ignore */
    }
  }

  function getCatalogWorks() {
    if (
      window.MovieRecordCatalogStore &&
      typeof window.MovieRecordCatalogStore.getWorks === 'function'
    ) {
      return window.MovieRecordCatalogStore.getWorks() || [];
    }
    return [
      { id: 'wrk-1', title: 'Solaris Echo (Synthetic)', year: 2024 },
      { id: 'wrk-2', title: 'Nebula Station', year: 2023 },
      { id: 'wrk-3', title: 'Starlight Express', year: 2022 },
      { id: 'wrk-4', title: 'Deep Horizon Doc', year: 2025 },
    ];
  }

  const state = (ns.state = {
    profiles: loadProfiles(),
    selectedId: null,
    activeTab: 'settings',
    favQuery: '',
    mainRef: null,
  });
  ns.DEFAULT_TAG_OPTIONS = DEFAULT_TAG_OPTIONS;
  ns.saveProfiles = saveProfiles;
  ns.loadSharedWatch = loadSharedWatch;
  ns.saveSharedWatch = saveSharedWatch;
  ns.getCatalogWorks = getCatalogWorks;
  ns.render = render;
  const renderProfileEditor = (...a) => ns.renderProfileEditor(...a);
  function render(main) {
    state.mainRef = main;
    const shell = window.MovieRecordShell;
    const prefs = shell.prefs.get();
    const l = TXT[prefs.language] || TXT.es;
    const allCols = readCollections();
    const selected = state.profiles.find((p) => p.id === state.selectedId) || null;

    main.textContent = '';

    if (typeof shell.setBreadcrumb === 'function') {
      const crumbs = [
        { label: l.crumbHome, href: 'panel.html' },
        { label: l.crumbProfile, href: 'profile.html' },
        selected
          ? {
              label: l.crumbProfiles,
              onClick: () => {
                state.selectedId = null;
                render(main);
              },
            }
          : { label: l.crumbProfiles },
      ];
      if (selected) crumbs.push({ label: selected.name });
      shell.setBreadcrumb(crumbs);
    }

    const head = document.createElement('div');
    head.className = 'mr-page-head';
    const ht = document.createElement('div');
    const h1 = document.createElement('h1');
    h1.className = 'mr-page-head__title';
    h1.textContent = selected ? selected.name : l.title;
    const sub = document.createElement('p');
    sub.className = 'mr-page-head__sub';
    sub.textContent = l.sub;
    ht.append(h1, sub);

    const actions = document.createElement('div');
    actions.className = 'mr-page-head__actions';

    if (selected) {
      const backBtn = document.createElement('button');
      backBtn.type = 'button';
      backBtn.className = 'btn btn-sm btn-outline-secondary';
      backBtn.textContent = l.back;
      backBtn.addEventListener('click', () => {
        state.selectedId = null;
        render(main);
      });
      actions.appendChild(backBtn);
    } else {
      const addBtn = document.createElement('button');
      addBtn.type = 'button';
      addBtn.className = 'btn btn-sm btn-primary';
      addBtn.textContent = l.add;
      addBtn.addEventListener('click', () => {
        const id = 'vp-' + String(Date.now()).slice(-4);
        state.profiles.push({
          id,
          name: 'Nuevo perfil',
          code: 'NP',
          avatarType: 'svg',
          avatarValue: 'planet',
          avatarColor: 'var(--mr-accent-secondary)',
          language: prefs.language || 'es',
          pinEnabled: false,
          pinValue: '',
          pinAlpha: false,
          collections: allCols.slice(0, 2).map((c) => c.id),
          favorites: [],
          playlists: [],
        });
        saveProfiles(state.profiles);
        state.selectedId = id;
        state.activeTab = 'settings';
        render(main);
      });
      const backBtn = document.createElement('a');
      backBtn.href = 'profile.html';
      backBtn.className = 'btn btn-sm btn-outline-secondary';
      backBtn.textContent = l.back;
      actions.append(addBtn, backBtn);
    }

    head.append(ht, actions);
    main.appendChild(head);

    if (!selected) {
      renderProfileGrid(main, l);
    } else {
      renderProfileEditor(main, selected, allCols, l, shell);
    }
  }

  function renderProfileGrid(main, l) {
    const grid = document.createElement('div');
    grid.className = 'vp-grid';

    state.profiles.forEach((p) => {
      const card = document.createElement('article');
      card.className = 'vp-card';
      card.tabIndex = 0;
      card.setAttribute('role', 'button');
      card.setAttribute('aria-label', p.name);
      const open = () => {
        state.selectedId = p.id;
        state.activeTab = 'settings';
        render(main);
      };
      card.addEventListener('click', open);
      card.addEventListener('keydown', (ev) => {
        if (ev.key === 'Enter' || ev.key === ' ') {
          ev.preventDefault();
          open();
        }
      });

      const ch = document.createElement('div');
      ch.className = 'vp-card__head';
      const idBox = document.createElement('div');
      idBox.className = 'vp-card__identity';
      const nameWrap = document.createElement('div');
      const nm = document.createElement('strong');
      nm.textContent = p.name;
      const meta = document.createElement('div');
      meta.className = 'small';
      meta.style.color = 'var(--mr-text-muted)';
      meta.textContent = (p.language || 'es').toUpperCase();
      nameWrap.append(nm, meta);
      idBox.append(renderAvatarNode(p), nameWrap);

      const pinChip = document.createElement('span');
      pinChip.className = 'vp-chip' + (p.pinEnabled || p.pin ? ' vp-chip--ok' : '');
      pinChip.textContent = p.pinEnabled || p.pin ? l.pinOn : l.pinOff;
      ch.append(idBox, pinChip);

      const chips = document.createElement('div');
      chips.className = 'vp-chips';
      const c1 = document.createElement('span');
      c1.className = 'vp-chip vp-chip--accent';
      c1.textContent = l.colCount((p.collections || []).length);
      const c2 = document.createElement('span');
      c2.className = 'vp-chip';
      c2.textContent = l.favCount((p.favorites || []).length);
      const c3 = document.createElement('span');
      c3.className = 'vp-chip';
      c3.textContent = l.plCount((p.playlists || []).length);
      chips.append(c1, c2, c3);

      card.append(ch, chips);
      grid.appendChild(card);
    });

    main.appendChild(grid);
  }

  async function boot() {
    const shell = window.MovieRecordShell;
    const res = await shell.mountShell({ page: 'viewer-profiles' });
    render(res.main);
    shell.prefs.subscribe(() => render(res.main));
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
