/* MovieRecord Prototype Studio v3 — Profile & Appearance Preferences Page
 * Synced live with MovieRecordShell.prefs (theme, density v3, header, language, avatar).
 * Uses textContent for all dynamic strings. Zero external requests.
 */
(function () {
  'use strict';

  const AVATAR_OPTIONS = ['MR-1', 'MR-2', 'OP-7', 'AL-9', 'TV-4', 'SC-0'];

  const TXT = {
    es: {
      crumb: 'Perfil',
      title: 'Perfil y apariencia',
      sub: 'Preferencias visuales del shell sincronizadas en vivo mediante localStorage (PROTOTYPE).',
      identityTitle: 'Identidad del operador (sintética)',
      roleAdmin: 'admin-ops',
      roleCurator: 'curator',
      realmChip: 'realm: movierecord-dev',
      protoChip: 'PROTOTYPE',
      authNote:
        'Autenticación OIDC simulada. Ningún ajuste de apariencia otorga permisos en el servidor.',
      kcLink: 'Ver pantalla Keycloak →',
      prefsTitle: 'Apariencia y Shell',
      themeLbl: 'Tema',
      themeDark: 'Oscuro',
      themeDarkGray: 'Gris oscuro',
      themeLight: 'Claro',
      themeLightGray: 'Gris claro',
      themeLightAtelier: 'Atelier claro',
      themeOfficeDaylight: 'Workspace',
      themeNordicPaper: 'Nordic Paper',
      themeSwissGrid: 'Swiss Grid',
      themeSlateDusk: 'Slate Dusk',
      themeSystem: 'Sistema',
      densityLbl: 'Densidad v3 (escala proporcional)',
      densityCompact: 'compact 0.75',
      densityStandard: 'standard 1.0',
      densitySpacious: 'spacious 1.15',
      headerLbl: 'Cabecera',
      headerTall: 'Alta (~88px)',
      headerShort: 'Baja (~54px)',
      shrinkLbl: 'Encoger cabecera alta al hacer scroll',
      langLbl: 'Idioma de la interfaz',
      avatarLbl: 'Insignia de avatar',
      resetBtn: 'Restablecer valores por defecto',
      resetToast: 'Preferencias restablecidas a valores por defecto.',
      jsonTitle: 'Estado sincronizado (solo lectura)',
      jsonNote: 'Objeto persistido en mr.proto.preferences y reflejado al instante en el shell.',
      vpTitle: 'Perfiles de visualización',
      vpNote:
        'Configura los perfiles de lectura/TV simulados por separado de la administración de cuentas.',
      vpLink: 'Abrir perfiles de visualización →',
    },
    en: {
      crumb: 'Profile',
      title: 'Profile & Appearance',
      sub: 'Shell visual preferences synced live via localStorage (PROTOTYPE).',
      identityTitle: 'Operator identity (synthetic)',
      roleAdmin: 'admin-ops',
      roleCurator: 'curator',
      realmChip: 'realm: movierecord-dev',
      protoChip: 'PROTOTYPE',
      authNote:
        'Simulated OIDC authentication. No appearance setting grants server-side permissions.',
      kcLink: 'View Keycloak screen →',
      prefsTitle: 'Appearance & Shell',
      themeLbl: 'Theme',
      themeDark: 'Dark',
      themeDarkGray: 'Dark gray',
      themeLight: 'Light',
      themeLightGray: 'Light gray',
      themeLightAtelier: 'Light atelier',
      themeOfficeDaylight: 'Workspace',
      themeNordicPaper: 'Nordic Paper',
      themeSwissGrid: 'Swiss Grid',
      themeSlateDusk: 'Slate Dusk',
      themeSystem: 'System',
      densityLbl: 'Density v3 (proportional scale)',
      densityCompact: 'compact 0.75',
      densityStandard: 'standard 1.0',
      densitySpacious: 'spacious 1.15',
      headerLbl: 'Header',
      headerTall: 'Tall (~88px)',
      headerShort: 'Short (~54px)',
      shrinkLbl: 'Shrink tall header on scroll',
      langLbl: 'Interface language',
      avatarLbl: 'Avatar badge',
      resetBtn: 'Reset to defaults',
      resetToast: 'Preferences reset to default values.',
      jsonTitle: 'Synced state (read-only)',
      jsonNote: 'Object persisted in mr.proto.preferences and reflected immediately in the shell.',
      vpTitle: 'Viewer Profiles',
      vpNote: 'Manage simulated TV/viewing profiles separately from account administration.',
      vpLink: 'Open viewer profiles →',
    },
    ca: {
      crumb: 'Perfil',
      title: 'Perfil i aparença',
      sub: 'Preferències visuals del shell sincronitzades en viu via localStorage (PROTOTYPE).',
      identityTitle: 'Identitat de l’operador (sintètica)',
      roleAdmin: 'admin-ops',
      roleCurator: 'curator',
      realmChip: 'realm: movierecord-dev',
      protoChip: 'PROTOTYPE',
      authNote: 'Autenticació OIDC simulada. Cap ajust d’aparença atorga permisos al servidor.',
      kcLink: 'Veure pantalla Keycloak →',
      prefsTitle: 'Aparença i Shell',
      themeLbl: 'Tema',
      themeDark: 'Fosc',
      themeDarkGray: 'Gris fosc',
      themeLight: 'Clar',
      themeLightGray: 'Gris clar',
      themeLightAtelier: 'Atelier clar',
      themeOfficeDaylight: 'Workspace',
      themeNordicPaper: 'Nordic Paper',
      themeSwissGrid: 'Swiss Grid',
      themeSlateDusk: 'Slate Dusk',
      themeSystem: 'Sistema',
      densityLbl: 'Densitat v3 (escala proporcional)',
      densityCompact: 'compact 0.75',
      densityStandard: 'standard 1.0',
      densitySpacious: 'spacious 1.15',
      headerLbl: 'Capçalera',
      headerTall: 'Alta (~88px)',
      headerShort: 'Baixa (~54px)',
      shrinkLbl: 'Encongeix la capçalera alta en fer scroll',
      langLbl: 'Idioma de la interfície',
      avatarLbl: 'Insígnia d’avatar',
      resetBtn: 'Restableix valors per defecte',
      resetToast: 'Preferències restablertes als valors per defecte.',
      jsonTitle: 'Estat sincronitzat (només lectura)',
      jsonNote: 'Objecte desat a mr.proto.preferences i reflectit a l’instant al shell.',
      vpTitle: 'Perfils de visualització',
      vpNote:
        'Configura els perfils de lectura/TV simulats per separat de l’administració de comptes.',
      vpLink: 'Obre perfils de visualització →',
    },
  };

  function makeSegGroup(label, currentValue, options, onSelect) {
    const wrap = document.createElement('div');
    wrap.className = 'pf-control-group';

    const lbl = document.createElement('div');
    lbl.className = 'pf-label';
    lbl.textContent = label;

    const seg = document.createElement('div');
    seg.className = 'pf-seg';
    seg.setAttribute('role', 'group');
    seg.setAttribute('aria-label', label);

    options.forEach(([val, text]) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'pf-seg-btn';
      btn.textContent = text;
      btn.setAttribute('aria-pressed', String(currentValue === val));
      btn.addEventListener('click', () => onSelect(val));
      seg.appendChild(btn);
    });

    wrap.appendChild(lbl);
    wrap.appendChild(seg);
    return wrap;
  }

  function render(main) {
    const shell = window.MovieRecordShell;
    const prefs = shell.prefs.get();
    const l = TXT[prefs.language] || TXT.es;

    main.textContent = '';

    if (typeof shell.setBreadcrumb === 'function') {
      const homeLabel =
        prefs.language === 'en' ? 'Home' : prefs.language === 'ca' ? 'Inici' : 'Inicio';
      shell.setBreadcrumb([{ label: homeLabel, href: 'panel.html' }, { label: l.crumb }]);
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
    headText.appendChild(h1);
    headText.appendChild(sub);

    const headActions = document.createElement('div');
    headActions.className = 'mr-page-head__actions';
    const kcLink = document.createElement('a');
    kcLink.className = 'pf-link-btn';
    kcLink.href = 'keycloak-login.html';
    kcLink.textContent = l.kcLink;
    headActions.appendChild(kcLink);

    head.appendChild(headText);
    head.appendChild(headActions);
    main.appendChild(head);

    const grid = document.createElement('div');
    grid.className = 'pf-grid';

    // Left column: identity + appearance controls
    const left = document.createElement('div');
    left.className = 'pf-stack';

    const idCard = document.createElement('section');
    idCard.className = 'pf-card';
    const idTitle = document.createElement('h2');
    idTitle.className = 'pf-card__title';
    idTitle.textContent = l.identityTitle;

    const identity = document.createElement('div');
    identity.className = 'pf-identity';
    const av = document.createElement('div');
    av.className = 'pf-avatar-lg';
    av.textContent = prefs.avatar.slice(-2);

    const meta = document.createElement('div');
    meta.className = 'pf-identity-meta';
    const name = document.createElement('p');
    name.className = 'pf-name';
    name.textContent = 'Alex Rivera (Synthetic)';
    const email = document.createElement('p');
    email.className = 'pf-email';
    email.textContent = 'operador@movierecord.test';
    const chips = document.createElement('div');
    chips.className = 'pf-chips';
    [
      [l.roleAdmin, true],
      [l.roleCurator, false],
      [l.realmChip, false],
      [l.protoChip, false],
    ].forEach(([text, accent]) => {
      const c = document.createElement('span');
      c.className = 'pf-chip' + (accent ? ' pf-chip--accent' : '');
      c.textContent = text;
      chips.appendChild(c);
    });
    meta.appendChild(name);
    meta.appendChild(email);
    meta.appendChild(chips);
    identity.appendChild(av);
    identity.appendChild(meta);

    const authNote = document.createElement('p');
    authNote.className = 'pf-note';
    authNote.textContent = l.authNote;

    idCard.appendChild(idTitle);
    idCard.appendChild(identity);
    idCard.appendChild(authNote);
    left.appendChild(idCard);

    // Preferences card
    const prefsCard = document.createElement('section');
    prefsCard.className = 'pf-card';
    const prefsTitle = document.createElement('h2');
    prefsTitle.className = 'pf-card__title';
    prefsTitle.textContent = l.prefsTitle;
    prefsCard.appendChild(prefsTitle);

    prefsCard.appendChild(
      makeSegGroup(
        l.themeLbl,
        prefs.theme,
        [
          ['dark', l.themeDark],
          ['dark-gray', l.themeDarkGray],
          ['light', l.themeLight],
          ['light-gray', l.themeLightGray],
          ['light-atelier', l.themeLightAtelier],
          ['office-daylight', l.themeOfficeDaylight],
          ['nordic-paper', l.themeNordicPaper],
          ['swiss-grid', l.themeSwissGrid],
          ['slate-dusk', l.themeSlateDusk],
          ['system', l.themeSystem],
        ],
        (val) => shell.prefs.set({ theme: val }),
      ),
    );

    prefsCard.appendChild(
      makeSegGroup(
        l.densityLbl,
        prefs.density,
        [
          ['compact', l.densityCompact],
          ['standard', l.densityStandard],
          ['spacious', l.densitySpacious],
        ],
        (val) => shell.prefs.set({ density: val }),
      ),
    );

    const headerGroup = makeSegGroup(
      l.headerLbl,
      prefs.headerSize,
      [
        ['tall', l.headerTall],
        ['short', l.headerShort],
      ],
      (val) => shell.prefs.set({ headerSize: val }),
    );
    const shrinkLabel = document.createElement('label');
    shrinkLabel.className = 'pf-check';
    const shrinkCb = document.createElement('input');
    shrinkCb.type = 'checkbox';
    shrinkCb.checked = prefs.headerScrollShrink;
    shrinkCb.addEventListener('change', () =>
      shell.prefs.set({ headerScrollShrink: shrinkCb.checked }),
    );
    shrinkLabel.appendChild(shrinkCb);
    shrinkLabel.appendChild(document.createTextNode(l.shrinkLbl));
    headerGroup.appendChild(shrinkLabel);
    prefsCard.appendChild(headerGroup);

    prefsCard.appendChild(
      makeSegGroup(
        l.langLbl,
        prefs.language,
        [
          ['es', 'Español (ES)'],
          ['en', 'English (EN)'],
          ['ca', 'Català (CA)'],
        ],
        (val) => shell.prefs.set({ language: val }),
      ),
    );

    const avGroup = document.createElement('div');
    avGroup.className = 'pf-control-group';
    const avLabel = document.createElement('div');
    avLabel.className = 'pf-label';
    avLabel.textContent = l.avatarLbl;
    const avGrid = document.createElement('div');
    avGrid.className = 'pf-avatar-grid';
    AVATAR_OPTIONS.forEach((code) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'pf-avatar-pick';
      btn.textContent = code;
      btn.setAttribute('aria-pressed', String(prefs.avatar === code));
      btn.addEventListener('click', () => shell.prefs.set({ avatar: code }));
      avGrid.appendChild(btn);
    });
    avGroup.appendChild(avLabel);
    avGroup.appendChild(avGrid);
    prefsCard.appendChild(avGroup);

    const btnRow = document.createElement('div');
    btnRow.className = 'pf-btn-row';
    const resetBtn = document.createElement('button');
    resetBtn.type = 'button';
    resetBtn.className = 'pf-reset-btn';
    resetBtn.textContent = l.resetBtn;
    resetBtn.addEventListener('click', () => {
      shell.prefs.reset();
      shell.toast(l.resetToast);
    });
    btnRow.appendChild(resetBtn);
    prefsCard.appendChild(btnRow);

    left.appendChild(prefsCard);

    // Right column: Viewer Profiles link card + read-only JSON preview
    const right = document.createElement('div');
    right.className = 'pf-stack';

    const vpCard = document.createElement('section');
    vpCard.className = 'pf-card';
    const vpTitle = document.createElement('h2');
    vpTitle.className = 'pf-card__title';
    vpTitle.textContent = l.vpTitle;
    const vpNote = document.createElement('p');
    vpNote.className = 'pf-note';
    vpNote.textContent = l.vpNote;
    const vpLink = document.createElement('a');
    vpLink.className = 'pf-link-btn';
    vpLink.href = 'viewer-profiles.html';
    vpLink.textContent = l.vpLink;
    vpCard.appendChild(vpTitle);
    vpCard.appendChild(vpNote);
    vpCard.appendChild(vpLink);
    right.appendChild(vpCard);

    const jsonCard = document.createElement('section');
    jsonCard.className = 'pf-card';
    const jsonTitle = document.createElement('h2');
    jsonTitle.className = 'pf-card__title';
    jsonTitle.textContent = l.jsonTitle;
    const jsonNote = document.createElement('p');
    jsonNote.className = 'pf-note';
    jsonNote.textContent = l.jsonNote;
    const pre = document.createElement('pre');
    pre.className = 'pf-json';
    pre.textContent = JSON.stringify(prefs, null, 2);
    jsonCard.appendChild(jsonTitle);
    jsonCard.appendChild(jsonNote);
    jsonCard.appendChild(pre);
    right.appendChild(jsonCard);

    grid.appendChild(left);
    grid.appendChild(right);
    main.appendChild(grid);
  }

  async function boot() {
    const shell = window.MovieRecordShell;
    const res = await shell.mountShell({ page: 'profile' });
    render(res.main);
    shell.prefs.subscribe(() => render(res.main));
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
