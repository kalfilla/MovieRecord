/* MovieRecord Prototype Studio v3 — Dashboard Page */
(function () {
  'use strict';

  const TXT = {
    es: {
      crumb: 'Inicio',
      title: 'Centro de mando',
      sub: 'Resumen operativo del catálogo, salud de fuentes y cola de trabajos (datos sintéticos).',
      openStorage: 'Ir a Almacenamiento',
      openJobs: 'Ver Trabajos',
      kpiWorks: 'Obras indexadas',
      kpiSize: 'Tamaño simulado',
      kpiPending: 'Pendientes de revisión',
      kpiSources: 'Fuentes online',
      jobsTitle: 'Trabajos recientes',
      viewAll: 'Ver cola completa →',
      sourcesTitle: 'Salud de fuentes',
      quickTitle: 'Accesos rápidos (Prototype Studio v3)',
      qStorage: 'Almacenamiento y catálogo',
      qStorageDesc: 'TreeSize / Baobab, reglas, duplicados y plan revisable',
      qJobs: 'Cola y detalle de trabajos',
      qJobsDesc: 'Stepper 5 etapas, progreso animado, lease/fencing y logs',
      qLibs: 'Bibliotecas y colecciones',
      qLibsDesc: 'Crear, publicar, hacer pública y matriz por perfiles',
      qDs: 'Design System Showroom',
      qDsDesc: '4 pestañas con código real y documentación de uso',
      qUsers: 'Administración de usuarios',
      qUsersDesc: 'CRUD separado del catálogo y estados de error/permisos',
      qKc: 'Login Keycloak 26',
      qKcDesc: 'Mock visual OIDC + PKCE con estados de sesión',
    },
    en: {
      crumb: 'Dashboard',
      title: 'Command Center',
      sub: 'Operational overview of catalog, source health, and job queue (synthetic data).',
      openStorage: 'Open Storage',
      openJobs: 'View Jobs',
      kpiWorks: 'Indexed works',
      kpiSize: 'Simulated size',
      kpiPending: 'Pending review',
      kpiSources: 'Sources online',
      jobsTitle: 'Recent jobs',
      viewAll: 'Open full queue →',
      sourcesTitle: 'Source health',
      quickTitle: 'Quick links (Prototype Studio v3)',
      qStorage: 'Storage & catalog hub',
      qStorageDesc: 'TreeSize / Baobab, rules, duplicates, reviewable plan',
      qJobs: 'Job queue & live detail',
      qJobsDesc: '5-stage stepper, animated progress, lease/fencing & logs',
      qLibs: 'Libraries & collections',
      qLibsDesc: 'Create, publish, public visibility & profile grant matrix',
      qDs: 'Design System Showroom',
      qDsDesc: '4 tabs with live exact code and usage documentation',
      qUsers: 'User administration',
      qUsersDesc: 'CRUD separate from catalog with error/permission states',
      qKc: 'Keycloak 26 login',
      qKcDesc: 'Visual OIDC + PKCE mock with session states',
    },
    ca: {
      crumb: 'Inici',
      title: 'Centre de comandament',
      sub: 'Resum operatiu del catàleg, salut de fonts i cua de treballs (dades sintètiques).',
      openStorage: 'Obre Emmagatzematge',
      openJobs: 'Veure Treballs',
      kpiWorks: 'Obres indexades',
      kpiSize: 'Mida simulada',
      kpiPending: 'Pendents de revisió',
      kpiSources: 'Fonts en línia',
      jobsTitle: 'Treballs recents',
      viewAll: 'Veure cua completa →',
      sourcesTitle: 'Salut de fonts',
      quickTitle: 'Accessos ràpids (Prototype Studio v3)',
      qStorage: 'Emmagatzematge i catàleg',
      qStorageDesc: 'TreeSize / Baobab, regles, duplicats i pla revisable',
      qJobs: 'Cua i detall de treballs',
      qJobsDesc: 'Stepper 5 etapes, progrés animat, lease/fencing i logs',
      qLibs: 'Biblioteques i col·leccions',
      qLibsDesc: 'Crear, publicar, fer pública i matriu per perfils',
      qDs: 'Design System Showroom',
      qDsDesc: '4 pestanyes amb codi real i documentació d’ús',
      qUsers: 'Administració d’usuaris',
      qUsersDesc: 'CRUD separat del catàleg i estats d’error/permisos',
      qKc: 'Login Keycloak 26',
      qKcDesc: 'Mock visual OIDC + PKCE amb estats de sessió',
    },
  };

  function statusPillClass(status) {
    if (status === 'done') return 'mr-pill mr-pill--ok';
    if (status === 'running') return 'mr-pill mr-pill--info';
    if (status === 'review' || status === 'queued') return 'mr-pill mr-pill--warn';
    return 'mr-pill mr-pill--error';
  }

  function meterFillClass(status) {
    if (status === 'error') return 'mr-meter__fill mr-meter__fill--error';
    if (status === 'review' || status === 'queued') return 'mr-meter__fill mr-meter__fill--warn';
    return 'mr-meter__fill';
  }

  function render(main) {
    const shell = window.MovieRecordShell;
    const lang = shell.prefs.get().language;
    const l = TXT[lang] || TXT.es;
    const jobs = shell.jobs.list().slice(0, 5);

    main.textContent = '';

    if (typeof shell.setBreadcrumb === 'function') {
      shell.setBreadcrumb([{ label: l.crumb }]);
    }

    const head = document.createElement('div');
    head.className = 'mr-page-head';
    const headTxt = document.createElement('div');
    const headTitle = document.createElement('h1');
    headTitle.className = 'mr-page-head__title';
    headTitle.textContent = l.title;
    const headSub = document.createElement('p');
    headSub.className = 'mr-page-head__sub';
    headSub.textContent = l.sub;
    headTxt.append(headTitle, headSub);
    const headActions = document.createElement('div');
    headActions.className = 'mr-page-head__actions';
    const jobsBtn = document.createElement('a');
    jobsBtn.className = 'btn btn-sm btn-outline-secondary';
    jobsBtn.href = 'jobs.html';
    jobsBtn.textContent = l.openJobs;
    const storageBtn = document.createElement('a');
    storageBtn.className = 'btn btn-sm btn-primary';
    storageBtn.href = 'storage.html';
    storageBtn.textContent = l.openStorage;
    headActions.append(jobsBtn, storageBtn);
    head.append(headTxt, headActions);
    main.appendChild(head);

    const kpis = document.createElement('section');
    kpis.className = 'mr-kpi-grid';
    [
      [l.kpiWorks, '2.632', 'Films · Series · Anime · Docs · Games', ''],
      [l.kpiSize, '14,8 TiB', 'NAS-MEDIA + USB-BACKUP', 'mr-kpi--info'],
      [l.kpiPending, '23', '9 duplicates · 14 ambiguous', 'mr-kpi--warn'],
      [l.kpiSources, '2 / 3', '1 removable offline (NOT deleted)', 'mr-kpi--error'],
    ].forEach(([lbl, val, hint, mod]) => {
      const card = document.createElement('div');
      card.className = 'mr-kpi ' + mod;
      const a = document.createElement('span');
      a.className = 'mr-kpi__label';
      a.textContent = lbl;
      const b = document.createElement('span');
      b.className = 'mr-kpi__val';
      b.textContent = val;
      const c = document.createElement('span');
      c.className = 'mr-kpi__hint';
      c.textContent = hint;
      card.append(a, b, c);
      kpis.appendChild(card);
    });
    main.appendChild(kpis);

    const grid = document.createElement('div');
    grid.className = 'mr-dash-grid';

    const jobsCard = document.createElement('section');
    jobsCard.className = 'mr-card';
    const jobsHead = document.createElement('div');
    jobsHead.className = 'mr-card__head';
    const jobsTitleEl = document.createElement('h2');
    jobsTitleEl.className = 'mr-card__title';
    jobsTitleEl.textContent = l.jobsTitle;
    const jobsViewAll = document.createElement('a');
    jobsViewAll.className = 'small';
    jobsViewAll.href = 'jobs.html';
    jobsViewAll.textContent = l.viewAll;
    jobsHead.append(jobsTitleEl, jobsViewAll);
    const jobsWrap = document.createElement('div');
    jobsWrap.className = 'table-responsive';
    const jobsTable = document.createElement('table');
    jobsTable.className = 'table table-sm align-middle mb-0';
    const thead = document.createElement('thead');
    const htr = document.createElement('tr');
    ['ID', 'Job', 'Status', 'Progress'].forEach((label) => {
      const th = document.createElement('th');
      th.textContent = label;
      htr.appendChild(th);
    });
    thead.appendChild(htr);
    const tbody = document.createElement('tbody');
    jobsTable.append(thead, tbody);
    jobsWrap.appendChild(jobsTable);
    jobsCard.append(jobsHead, jobsWrap);
    jobs.forEach((j) => {
      const tr = document.createElement('tr');
      const tdId = document.createElement('td');
      const link = document.createElement('a');
      link.className = 'mr-mono';
      link.href = 'jobs.html?job=' + encodeURIComponent(j.id);
      link.textContent = j.id;
      tdId.appendChild(link);

      const tdTitle = document.createElement('td');
      tdTitle.textContent = j.title;

      const tdSt = document.createElement('td');
      const pill = document.createElement('span');
      pill.className = statusPillClass(j.status);
      pill.textContent = j.status.toUpperCase();
      tdSt.appendChild(pill);

      const tdProg = document.createElement('td');
      const meter = document.createElement('div');
      meter.className = 'mr-meter';
      const track = document.createElement('div');
      track.className = 'mr-meter__track';
      const fill = document.createElement('div');
      fill.className = meterFillClass(j.status);
      fill.style.width = Math.max(0, Math.min(100, Number(j.progress) || 0)) + '%';
      track.appendChild(fill);
      const val = document.createElement('span');
      val.className = 'mr-meter__val';
      val.textContent = (Number(j.progress) || 0) + '%';
      meter.append(track, val);
      tdProg.appendChild(meter);

      tr.append(tdId, tdTitle, tdSt, tdProg);
      tbody.appendChild(tr);
    });
    grid.appendChild(jobsCard);

    const srcCard = document.createElement('section');
    srcCard.className = 'mr-card';
    const srcHead = document.createElement('div');
    srcHead.className = 'mr-card__head';
    const srcTitle = document.createElement('h2');
    srcTitle.className = 'mr-card__title';
    srcTitle.textContent = l.sourcesTitle;
    srcHead.appendChild(srcTitle);
    srcCard.appendChild(srcHead);

    const srcList = document.createElement('div');
    srcList.className = 'mr-source-list';
    [
      ['NAS-MEDIA', '9,4 TiB · read-only', 'ONLINE', 'mr-pill--ok'],
      ['USB-BACKUP', '4,1 TiB · removable', 'ONLINE', 'mr-pill--ok'],
      ['DISCO-OFFLINE', '1,3 TiB · last seen 2d ago', 'OFFLINE', 'mr-pill--error'],
    ].forEach(([name, meta, st, cls]) => {
      const row = document.createElement('div');
      row.className = 'mr-source-row';
      const left = document.createElement('div');
      const strong = document.createElement('div');
      strong.className = 'mr-mono fw-semibold';
      strong.textContent = name;
      const small = document.createElement('div');
      small.className = 'small text-body-secondary';
      small.textContent = meta;
      left.append(strong, small);
      const pill = document.createElement('span');
      pill.className = 'mr-pill ' + cls;
      pill.textContent = st;
      row.append(left, pill);
      srcList.appendChild(row);
    });
    srcCard.appendChild(srcList);
    grid.appendChild(srcCard);
    main.appendChild(grid);

    const quickCard = document.createElement('section');
    quickCard.className = 'mr-card';
    const qHead = document.createElement('h2');
    qHead.className = 'mr-card__title';
    qHead.textContent = l.quickTitle;
    quickCard.appendChild(qHead);
    const qGrid = document.createElement('div');
    qGrid.className = 'mr-quick-links';
    [
      ['storage.html', l.qStorage, l.qStorageDesc],
      ['jobs.html', l.qJobs, l.qJobsDesc],
      ['libraries.html', l.qLibs, l.qLibsDesc],
      ['design-system.html', l.qDs, l.qDsDesc],
      ['users.html', l.qUsers, l.qUsersDesc],
      ['keycloak-login.html', l.qKc, l.qKcDesc],
    ].forEach(([href, title, desc]) => {
      const a = document.createElement('a');
      a.className = 'mr-quick-link';
      a.href = href;
      const tEl = document.createElement('strong');
      tEl.textContent = title;
      const dEl = document.createElement('span');
      dEl.className = 'mr-quick-link__desc';
      dEl.textContent = desc;
      a.append(tEl, dEl);
      qGrid.appendChild(a);
    });
    quickCard.appendChild(qGrid);
    main.appendChild(quickCard);
  }

  document.addEventListener('DOMContentLoaded', async () => {
    const res = await window.MovieRecordShell.mountShell({ page: 'dashboard' });
    render(res.main);
    window.MovieRecordShell.prefs.subscribe(() => render(res.main));
    document.addEventListener('mr:jobs-changed', () => render(res.main));
  });
})();
