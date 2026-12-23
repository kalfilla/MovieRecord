/* MovieRecord Prototype Studio v4 — Viewer Profiles Page
 * Demonstrates: Users (Admin) -> Viewer Profiles (Profile) -> Collections <- Libraries <- Storage
 * Synthetic data only. Persists in localStorage (mr.proto.viewerProfiles).
 */
(function () {
  'use strict';

  const STORAGE_KEY = 'mr.proto.viewerProfiles';

  const DEFAULT_PROFILES = [
    {
      id: 'vp-adult',
      name: 'Adulto (Principal)',
      code: 'AD',
      language: 'es',
      pin: true,
      libraries: ['Cine 4K Familia', 'Anime Clásico', 'Audio FLAC'],
      collections: ['films', 'series', 'anime', 'documentaries', 'games'],
    },
    {
      id: 'vp-kids',
      name: 'Infantil',
      code: 'KD',
      language: 'es',
      pin: false,
      libraries: ['Cine 4K Familia', 'Studio Ghibli'],
      collections: ['films', 'anime'],
    },
    {
      id: 'vp-guest',
      name: 'Invitado',
      code: 'IN',
      language: 'en',
      pin: false,
      libraries: ['Pública · Clásicos'],
      collections: ['films', 'documentaries'],
    },
  ];

  const TXT = {
    es: {
      crumb: 'Perfil / Perfiles de visualización',
      title: 'Perfiles de visualización',
      sub: 'Gestiona los perfiles asociados a tu cuenta (PIN, idioma, bibliotecas y colecciones asignadas). El contenido ya queda filtrado por las bibliotecas del perfil.',
      flow: 'Modelo: Almacenamiento → Bibliotecas → Colecciones ← Perfiles ← Usuarios (Administración)',
      add: '+ Nuevo perfil',
      pinOn: 'PIN activo',
      pinOff: 'Sin PIN',
      libsLabel: 'Bibliotecas con acceso',
      colsLabel: 'Colecciones visibles (no conceden acceso)',
      langLabel: 'Idioma:',
      edit: 'Editar',
      remove: 'Eliminar',
      save: 'Guardar perfil',
      cancel: 'Cancelar',
      nameLbl: 'Nombre del perfil',
      saved: 'Perfil guardado (simulado).',
      deleted: 'Perfil eliminado (simulado).',
      backProfile: '← Mi perfil',
      viewLibs: 'Ir a Bibliotecas →',
    },
    en: {
      crumb: 'Profile / Viewer profiles',
      title: 'Viewer profiles',
      sub: 'Manage viewing profiles linked to your account (PIN, language, assigned libraries, and visible collections). Content is already filtered by the profile libraries.',
      flow: 'Model: Storage → Libraries → Collections ← Profiles ← Users (Administration)',
      add: '+ New profile',
      pinOn: 'PIN enabled',
      pinOff: 'No PIN',
      libsLabel: 'Granted libraries',
      colsLabel: 'Visible collections (do not grant access)',
      langLabel: 'Language:',
      edit: 'Edit',
      remove: 'Delete',
      save: 'Save profile',
      cancel: 'Cancel',
      nameLbl: 'Profile name',
      saved: 'Profile saved (mock).',
      deleted: 'Profile deleted (mock).',
      backProfile: '← My profile',
      viewLibs: 'Open Libraries →',
    },
    ca: {
      crumb: 'Perfil / Perfils de visualització',
      title: 'Perfils de visualització',
      sub: 'Gestiona els perfils associats al teu compte (PIN, idioma, biblioteques i col·leccions assignades). El contingut ja queda filtrat per les biblioteques del perfil.',
      flow: 'Model: Emmagatzematge → Biblioteques → Col·leccions ← Perfils ← Usuaris (Administració)',
      add: '+ Nou perfil',
      pinOn: 'PIN actiu',
      pinOff: 'Sense PIN',
      libsLabel: 'Biblioteques amb accés',
      colsLabel: 'Col·leccions visibles (no concedeixen accés)',
      langLabel: 'Idioma:',
      edit: 'Edita',
      remove: 'Elimina',
      save: 'Desa perfil',
      cancel: 'Cancel·la',
      nameLbl: 'Nom del perfil',
      saved: 'Perfil desat (simulat).',
      deleted: 'Perfil eliminat (simulat).',
      backProfile: '← El meu perfil',
      viewLibs: 'Obre Biblioteques →',
    },
  };

  function loadProfiles() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length) return parsed;
      }
    } catch (_e) {
      // ignore
    }
    return DEFAULT_PROFILES.map((p) => Object.assign({}, p));
  }

  function saveProfiles(list) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
    } catch (_e) {
      // ignore
    }
  }

  let profiles = loadProfiles();

  function openProfileModal(existing, main) {
    const shell = window.MovieRecordShell;
    const l = TXT[shell.prefs.get().language] || TXT.es;
    const dlg = document.createElement('dialog');
    dlg.style.cssText =
      'width:min(480px,92vw);padding:20px;border:1px solid var(--mr-border-strong);border-radius:var(--mr-radius-lg);background:var(--mr-surface-overlay);color:var(--mr-text);';

    const title = document.createElement('h2');
    title.className = 'h5 mb-3';
    title.textContent = existing ? l.edit + ': ' + existing.name : l.add;

    const form = document.createElement('form');
    form.className = 'd-grid gap-3';

    const nameInput = document.createElement('input');
    nameInput.className = 'form-control form-control-sm';
    nameInput.required = true;
    nameInput.value = existing ? existing.name : '';
    const nameWrap = document.createElement('label');
    nameWrap.className = 'd-grid gap-1 small';
    nameWrap.append(document.createTextNode(l.nameLbl), nameInput);

    const pinCheck = document.createElement('input');
    pinCheck.type = 'checkbox';
    pinCheck.className = 'form-check-input';
    pinCheck.checked = existing ? !!existing.pin : false;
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
      if (existing) {
        existing.name = name;
        existing.pin = pinCheck.checked;
        existing.code = name.slice(0, 2).toUpperCase();
      } else {
        profiles.push({
          id: 'vp-' + Date.now(),
          name,
          code: name.slice(0, 2).toUpperCase(),
          language: shell.prefs.get().language,
          pin: pinCheck.checked,
          libraries: ['Cine 4K Familia'],
          collections: ['films', 'series'],
        });
      }
      saveProfiles(profiles);
      shell.toast(l.saved);
      dlg.close();
      render(main);
    });

    dlg.append(title, form);
    dlg.addEventListener('close', () => dlg.remove());
    document.body.appendChild(dlg);
    dlg.showModal();
  }

  function render(main) {
    const shell = window.MovieRecordShell;
    const l = TXT[shell.prefs.get().language] || TXT.es;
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
    const addBtn = document.createElement('button');
    addBtn.type = 'button';
    addBtn.className = 'btn btn-sm btn-primary';
    addBtn.textContent = l.add;
    addBtn.addEventListener('click', () => openProfileModal(null, main));
    actions.append(back, libs, addBtn);
    head.append(left, actions);
    main.appendChild(head);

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
      meta.textContent = l.langLabel + ' ' + p.language;
      nm.append(strong, meta);
      idBox.append(av, nm);

      const pin = document.createElement('span');
      pin.className = 'vp-chip';
      pin.textContent = p.pin ? '🔒 ' + l.pinOn : l.pinOff;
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

      const colLbl = document.createElement('div');
      colLbl.className = 'small text-body-secondary';
      colLbl.textContent = l.colsLabel;
      const colChips = document.createElement('div');
      colChips.className = 'vp-chips';
      (p.collections || []).forEach((col) => {
        const s = document.createElement('span');
        s.className = 'vp-chip';
        s.textContent = col;
        colChips.appendChild(s);
      });

      const foot = document.createElement('div');
      foot.className = 'd-flex gap-2 justify-content-end mt-1';
      const editBtn = document.createElement('button');
      editBtn.type = 'button';
      editBtn.className = 'btn btn-sm btn-outline-secondary';
      editBtn.textContent = l.edit;
      editBtn.addEventListener('click', () => openProfileModal(p, main));
      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'btn btn-sm btn-outline-danger';
      delBtn.textContent = l.remove;
      delBtn.disabled = profiles.length <= 1;
      delBtn.addEventListener('click', () => {
        profiles = profiles.filter((x) => x.id !== p.id);
        saveProfiles(profiles);
        shell.toast(l.deleted, 'warn');
        render(main);
      });
      foot.append(editBtn, delBtn);

      card.append(ch, libLbl, libChips, colLbl, colChips, foot);
      grid.appendChild(card);
    });
    main.appendChild(grid);
  }

  document.addEventListener('DOMContentLoaded', async () => {
    const res = await window.MovieRecordShell.mountShell({ page: 'viewer-profiles' });
    render(res.main);
    window.MovieRecordShell.prefs.subscribe(() => render(res.main));
  });
})();
