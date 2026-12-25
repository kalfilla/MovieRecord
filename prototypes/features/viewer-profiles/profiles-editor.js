// Viewer Profiles editor panels (settings, favorites, playlists)
(function () {
  'use strict';
  const ns = (window.__MR_PROFILES__ = window.__MR_PROFILES__ || {});
  const { ACCENT_COLORS, AVATAR_SVGS, renderAvatarNode } = ns;
  const saveProfiles = (...a) => ns.saveProfiles(...a);
  const loadSharedWatch = (...a) => ns.loadSharedWatch(...a);
  const saveSharedWatch = (...a) => ns.saveSharedWatch(...a);
  const getCatalogWorks = (...a) => ns.getCatalogWorks(...a);
  const render = (...a) => ns.render(...a);
  const state = (ns.state = ns.state || {});
  function renderProfileEditor(main, profile, allCols, l, shell) {
    const editor = document.createElement('div');
    editor.className = 'vp-editor';

    const tabs = document.createElement('div');
    tabs.className = 'vp-tabs';
    [
      ['settings', l.tabSettings],
      ['favorites', l.tabFavorites],
      ['playlists', l.tabPlaylists],
    ].forEach(([id, label]) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn btn-sm ' + (state.activeTab === id ? 'btn-primary' : 'btn-outline-secondary');
      btn.textContent = label;
      btn.addEventListener('click', () => {
        state.activeTab = id;
        render(main);
      });
      tabs.appendChild(btn);
    });
    editor.appendChild(tabs);

    if (state.activeTab === 'settings') {
      editor.appendChild(buildSettingsPanel(profile, allCols, l, shell));
    } else if (state.activeTab === 'favorites') {
      editor.appendChild(buildFavoritesPanel(profile, l, shell));
    } else {
      editor.appendChild(buildPlaylistsPanel(profile, l, shell));
    }

    main.appendChild(editor);
  }

  function buildSettingsPanel(profile, allCols, l, shell) {
    const wrap = document.createElement('div');
    wrap.className = 'vp-editor';

    // Avatar Editor
    const avPanel = document.createElement('section');
    avPanel.className = 'vp-panel';
    const avTitle = document.createElement('h2');
    avTitle.className = 'vp-section-title';
    avTitle.textContent = l.avatarTitle;

    const previewRow = document.createElement('div');
    previewRow.style.display = 'flex';
    previewRow.style.alignItems = 'center';
    previewRow.style.gap = 'var(--mr-space-3)';
    previewRow.style.flexWrap = 'wrap';
    previewRow.appendChild(renderAvatarNode(profile, 'vp-avatar--lg'));

    const uploadLbl = document.createElement('label');
    uploadLbl.className = 'btn btn-sm btn-outline-secondary';
    uploadLbl.textContent = l.avatarUpload;
    const fileInput = document.createElement('input');
    fileInput.type = 'file';
    fileInput.accept = 'image/*';
    fileInput.hidden = true;
    fileInput.addEventListener('change', () => {
      const file = fileInput.files && fileInput.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        profile.avatarType = 'upload';
        profile.avatarValue = String(reader.result || '');
        saveProfiles(state.profiles);
        render(state.mainRef);
      };
      reader.readAsDataURL(file);
    });
    uploadLbl.appendChild(fileInput);
    previewRow.appendChild(uploadLbl);

    const galLbl = document.createElement('div');
    galLbl.className = 'small';
    galLbl.style.color = 'var(--mr-text-muted)';
    galLbl.textContent = l.avatarGallery;

    const galGrid = document.createElement('div');
    galGrid.className = 'vp-avatar-grid';
    AVATAR_SVGS.forEach((av) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'vp-avatar-choice';
      b.title = av.label;
      b.setAttribute('aria-label', av.label);
      b.setAttribute(
        'aria-pressed',
        String(profile.avatarType === 'svg' && profile.avatarValue === av.id),
      );
      b.innerHTML = av.markup; // static trusted inline SVG
      b.addEventListener('click', () => {
        profile.avatarType = 'svg';
        profile.avatarValue = av.id;
        saveProfiles(state.profiles);
        render(state.mainRef);
      });
      galGrid.appendChild(b);
    });

    const initRow = document.createElement('div');
    initRow.style.display = 'flex';
    initRow.style.alignItems = 'center';
    initRow.style.gap = 'var(--mr-space-2)';
    initRow.style.flexWrap = 'wrap';
    const initInput = document.createElement('input');
    initInput.type = 'text';
    initInput.maxLength = 3;
    initInput.className = 'form-control form-control-sm';
    initInput.style.width = '90px';
    initInput.value = profile.code || '';
    initInput.setAttribute('aria-label', l.avatarInitials);
    initInput.addEventListener('input', () => {
      profile.code = initInput.value.toUpperCase();
      profile.avatarType = 'initials';
      profile.avatarValue = profile.code;
      saveProfiles(state.profiles);
    });
    initRow.appendChild(initInput);
    ACCENT_COLORS.forEach((hex) => {
      const sw = document.createElement('button');
      sw.type = 'button';
      sw.className = 'vp-color-swatch';
      sw.style.background = hex;
      sw.setAttribute('aria-label', hex);
      sw.setAttribute('aria-pressed', String(profile.avatarColor === hex));
      sw.addEventListener('click', () => {
        profile.avatarColor = hex;
        if (profile.avatarType === 'upload') profile.avatarType = 'initials';
        saveProfiles(state.profiles);
        render(state.mainRef);
      });
      initRow.appendChild(sw);
    });

    avPanel.append(avTitle, previewRow, galLbl, galGrid, initRow);
    wrap.appendChild(avPanel);

    // Identity + Language
    const idPanel = document.createElement('section');
    idPanel.className = 'vp-panel';
    const nameLbl = document.createElement('label');
    nameLbl.className = 'form-label small mb-1';
    nameLbl.textContent = l.nameLbl;
    const nameIn = document.createElement('input');
    nameIn.type = 'text';
    nameIn.className = 'form-control form-control-sm';
    nameIn.value = profile.name;

    const langLbl = document.createElement('label');
    langLbl.className = 'form-label small mb-1';
    langLbl.textContent = l.langLabel;
    const langSel = document.createElement('select');
    langSel.className = 'form-select form-select-sm';
    ['es', 'en', 'ca'].forEach((code) => {
      const o = document.createElement('option');
      o.value = code;
      o.textContent = code.toUpperCase();
      if (profile.language === code) o.selected = true;
      langSel.appendChild(o);
    });

    idPanel.append(nameLbl, nameIn, langLbl, langSel);
    wrap.appendChild(idPanel);

    // PIN / Password Editor
    const pinPanel = document.createElement('section');
    pinPanel.className = 'vp-panel';
    const pinTitle = document.createElement('h2');
    pinTitle.className = 'vp-section-title';
    pinTitle.textContent = l.pinTitle;

    const alphaLbl = document.createElement('label');
    alphaLbl.className = 'd-inline-flex align-items-center gap-2 small';
    const alphaChk = document.createElement('input');
    alphaChk.type = 'checkbox';
    alphaChk.checked = !!profile.pinAlpha;
    alphaLbl.append(alphaChk, document.createTextNode(l.pinAllowAlpha));

    const pinRow = document.createElement('div');
    pinRow.className = 'd-flex flex-wrap gap-2 align-items-center';
    const pinInput = document.createElement('input');
    pinInput.type = 'password';
    pinInput.className = 'form-control form-control-sm';
    pinInput.style.maxWidth = '240px';
    pinInput.value = profile.pinValue || '';
    pinInput.placeholder = alphaChk.checked ? l.pinPlaceholderAlpha : l.pinPlaceholderNum;
    alphaChk.addEventListener('change', () => {
      pinInput.placeholder = alphaChk.checked ? l.pinPlaceholderAlpha : l.pinPlaceholderNum;
    });

    const toggleVis = document.createElement('button');
    toggleVis.type = 'button';
    toggleVis.className = 'btn btn-sm btn-outline-secondary';
    toggleVis.textContent = l.pinShow;
    toggleVis.addEventListener('click', () => {
      const hidden = pinInput.type === 'password';
      pinInput.type = hidden ? 'text' : 'password';
      toggleVis.textContent = hidden ? l.pinHide : l.pinShow;
    });

    const pinSaveBtn = document.createElement('button');
    pinSaveBtn.type = 'button';
    pinSaveBtn.className = 'btn btn-sm btn-primary';
    pinSaveBtn.textContent = profile.pinEnabled ? l.pinChange : l.pinSet;
    pinSaveBtn.addEventListener('click', () => {
      const val = pinInput.value.trim();
      if (!alphaChk.checked && !/^\d{4}$/.test(val)) {
        shell.toast(l.pinInvalidNum);
        return;
      }
      profile.pinAlpha = alphaChk.checked;
      profile.pinValue = val;
      profile.pinEnabled = !!val;
      profile.pin = !!val;
      saveProfiles(state.profiles);
      shell.toast(l.pinSaved);
      render(state.mainRef);
    });

    const pinRemoveBtn = document.createElement('button');
    pinRemoveBtn.type = 'button';
    pinRemoveBtn.className = 'btn btn-sm btn-outline-danger';
    pinRemoveBtn.textContent = l.pinRemove;
    pinRemoveBtn.disabled = !profile.pinEnabled;
    pinRemoveBtn.addEventListener('click', () => {
      profile.pinEnabled = false;
      profile.pin = false;
      profile.pinValue = '';
      saveProfiles(state.profiles);
      shell.toast(l.pinRemoved);
      render(state.mainRef);
    });

    pinRow.append(pinInput, toggleVis, pinSaveBtn, pinRemoveBtn);
    pinPanel.append(pinTitle, alphaLbl, pinRow);
    wrap.appendChild(pinPanel);

    // Restrictive Collections (Perfil ∩ Usuario)
    const colPanel = document.createElement('section');
    colPanel.className = 'vp-panel';
    const colTitle = document.createElement('h2');
    colTitle.className = 'vp-section-title';
    colTitle.textContent = l.colsLabel;
    const colGrid = document.createElement('div');
    colGrid.className = 'vp-col-grid';
    const selectedCols = new Set(profile.collections || []);
    allCols.forEach((col) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'vp-col-btn';
      b.textContent = col.name;
      b.setAttribute('aria-pressed', String(selectedCols.has(col.id)));
      b.addEventListener('click', () => {
        if (selectedCols.has(col.id)) selectedCols.delete(col.id);
        else selectedCols.add(col.id);
        b.setAttribute('aria-pressed', String(selectedCols.has(col.id)));
      });
      colGrid.appendChild(b);
    });
    colPanel.append(colTitle, colGrid);
    wrap.appendChild(colPanel);

    // Save / Delete footer
    const foot = document.createElement('div');
    foot.className = 'd-flex justify-content-between gap-2';
    const delBtn = document.createElement('button');
    delBtn.type = 'button';
    delBtn.className = 'btn btn-sm btn-outline-danger';
    delBtn.textContent = l.remove;
    delBtn.disabled = state.profiles.length <= 1;
    delBtn.addEventListener('click', () => {
      state.profiles = state.profiles.filter((p) => p.id !== profile.id);
      saveProfiles(state.profiles);
      state.selectedId = null;
      shell.toast(l.deleted);
      render(state.mainRef);
    });

    const saveBtn = document.createElement('button');
    saveBtn.type = 'button';
    saveBtn.className = 'btn btn-sm btn-primary';
    saveBtn.textContent = l.save;
    saveBtn.addEventListener('click', () => {
      profile.name = nameIn.value.trim() || profile.name;
      profile.language = langSel.value;
      profile.collections = Array.from(selectedCols);
      saveProfiles(state.profiles);
      shell.toast(l.saved);
      render(state.mainRef);
    });

    foot.append(delBtn, saveBtn);
    wrap.appendChild(foot);
    return wrap;
  }

  function buildFavoritesPanel(profile, l, shell) {
    const panel = document.createElement('section');
    panel.className = 'vp-panel';
    const works = getCatalogWorks();
    const favIds = new Set(profile.favorites || []);

    const search = document.createElement('input');
    search.type = 'search';
    search.className = 'form-control form-control-sm';
    search.placeholder = l.favSearchPh;
    search.value = state.favQuery;
    search.addEventListener('input', () => {
      state.favQuery = search.value;
      render(state.mainRef);
    });
    panel.appendChild(search);

    const q = state.favQuery.trim().toLowerCase();
    const matched = works.filter(
      (w) =>
        !q ||
        String(w.title || '')
          .toLowerCase()
          .includes(q),
    );

    if (!matched.length && favIds.size === 0) {
      const empty = document.createElement('p');
      empty.className = 'small mb-0';
      empty.style.color = 'var(--mr-text-muted)';
      empty.textContent = l.favEmpty;
      panel.appendChild(empty);
      return panel;
    }

    matched.slice(0, 12).forEach((w) => {
      const row = document.createElement('div');
      row.className = 'vp-list-item';
      const title = document.createElement('span');
      title.textContent = (w.title || w.id) + (w.year ? ' (' + w.year + ')' : '');
      const isFav = favIds.has(w.id);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn btn-sm ' + (isFav ? 'btn-outline-danger' : 'btn-outline-primary');
      btn.textContent = isFav ? l.remove : l.favAddBtn;
      btn.addEventListener('click', () => {
        if (isFav) {
          profile.favorites = (profile.favorites || []).filter((id) => id !== w.id);
          shell.toast(l.favRemoved);
        } else {
          profile.favorites = (profile.favorites || []).concat([w.id]);
          shell.toast(l.favAdded);
        }
        saveProfiles(state.profiles);
        render(state.mainRef);
      });
      row.append(title, btn);
      panel.appendChild(row);
    });

    return panel;
  }

  function buildPlaylistsPanel(profile, l, shell) {
    const wrap = document.createElement('div');
    wrap.className = 'vp-editor';
    const sharedWatch = loadSharedWatch();
    const works = getCatalogWorks();

    const addBar = document.createElement('div');
    addBar.className = 'd-flex gap-2';
    const nameIn = document.createElement('input');
    nameIn.type = 'text';
    nameIn.className = 'form-control form-control-sm';
    nameIn.placeholder = l.plNamePh;
    const visSel = document.createElement('select');
    visSel.className = 'form-select form-select-sm';
    visSel.style.maxWidth = '160px';
    ['private', 'shared', 'public'].forEach((v) => {
      const o = document.createElement('option');
      o.value = v;
      o.textContent = l.plVisibility[v];
      visSel.appendChild(o);
    });
    const addBtn = document.createElement('button');
    addBtn.type = 'button';
    addBtn.className = 'btn btn-sm btn-primary';
    addBtn.textContent = l.plNew;
    addBtn.addEventListener('click', () => {
      const nm = nameIn.value.trim();
      if (!nm) return;
      profile.playlists = profile.playlists || [];
      profile.playlists.push({
        id: 'pl-' + String(Date.now()).slice(-4),
        name: nm,
        visibility: visSel.value,
        tags: [],
        items: [],
      });
      saveProfiles(state.profiles);
      shell.toast(l.plSaved);
      render(state.mainRef);
    });
    addBar.append(nameIn, visSel, addBtn);
    wrap.appendChild(addBar);

    const pls = profile.playlists || [];
    if (!pls.length) {
      const p = document.createElement('p');
      p.className = 'small';
      p.style.color = 'var(--mr-text-muted)';
      p.textContent = l.plEmpty;
      wrap.appendChild(p);
      return wrap;
    }

    pls.forEach((pl) => {
      const card = document.createElement('section');
      card.className = 'vp-panel';
      const head = document.createElement('div');
      head.className = 'd-flex justify-content-between align-items-center gap-2';
      const left = document.createElement('div');
      left.className = 'd-flex align-items-center gap-2 flex-wrap';
      const nm = document.createElement('strong');
      nm.textContent = pl.name;
      const badge = document.createElement('span');
      badge.className = 'vp-chip vp-chip--accent';
      badge.textContent = l.plVisibility[pl.visibility] || pl.visibility;
      left.append(nm, badge);
      if (pl.visibility === 'shared') {
        const syncBadge = document.createElement('span');
        syncBadge.className = 'vp-chip vp-chip--ok';
        syncBadge.textContent = l.plSharedSync;
        left.appendChild(syncBadge);
      }

      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'btn btn-sm btn-outline-danger';
      delBtn.textContent = l.remove;
      delBtn.addEventListener('click', () => {
        profile.playlists = (profile.playlists || []).filter((x) => x.id !== pl.id);
        saveProfiles(state.profiles);
        shell.toast(l.plDeleted);
        render(state.mainRef);
      });
      head.append(left, delBtn);
      card.appendChild(head);

      const tagHost = document.createElement('div');
      if (window.MovieRecordTagPicker && typeof window.MovieRecordTagPicker.render === 'function') {
        window.MovieRecordTagPicker.render(tagHost, {
          options: ns.DEFAULT_TAG_OPTIONS,
          selected: pl.tags || [],
          placeholder: l.plTagsLbl,
          allowCreate: true,
          onChange: (next) => {
            pl.tags = next;
            saveProfiles(state.profiles);
          },
        });
      }
      card.appendChild(tagHost);

      const items = pl.items || [];
      if (!items.length) {
        const emp = document.createElement('div');
        emp.className = 'small';
        emp.style.color = 'var(--mr-text-muted)';
        emp.textContent = l.plItemsEmpty;
        card.appendChild(emp);
      } else {
        items.forEach((it) => {
          const row = document.createElement('div');
          row.className = 'vp-list-item';
          const lbl = document.createElement('span');
          lbl.textContent = it.title || it.id;
          const watchKey = pl.id + ':' + it.id;
          const watched = pl.visibility === 'shared' ? !!sharedWatch[watchKey] : !!it.watched;
          const wBtn = document.createElement('button');
          wBtn.type = 'button';
          wBtn.className = 'btn btn-sm ' + (watched ? 'btn-success' : 'btn-outline-secondary');
          wBtn.textContent = watched ? l.plWatched : l.plUnwatched;
          wBtn.addEventListener('click', () => {
            if (pl.visibility === 'shared') {
              sharedWatch[watchKey] = !watched;
              saveSharedWatch(sharedWatch);
            } else {
              it.watched = !watched;
            }
            saveProfiles(state.profiles);
            render(state.mainRef);
          });
          row.append(lbl, wBtn);
          card.appendChild(row);
        });
      }

      if (works.length) {
        const addItemRow = document.createElement('div');
        addItemRow.className = 'd-flex gap-2';
        const sel = document.createElement('select');
        sel.className = 'form-select form-select-sm';
        works.forEach((w) => {
          const o = document.createElement('option');
          o.value = w.id;
          o.textContent = w.title || w.id;
          sel.appendChild(o);
        });
        const btnAdd = document.createElement('button');
        btnAdd.type = 'button';
        btnAdd.className = 'btn btn-sm btn-outline-primary';
        btnAdd.textContent = l.plAddItemBtn;
        btnAdd.addEventListener('click', () => {
          const w = works.find((x) => x.id === sel.value);
          if (!w) return;
          pl.items = pl.items || [];
          pl.items.push({ id: w.id, title: w.title || w.id, watched: false });
          saveProfiles(state.profiles);
          render(state.mainRef);
        });
        addItemRow.append(sel, btnAdd);
        card.appendChild(addItemRow);
      }

      wrap.appendChild(card);
    });

    return wrap;
  }
  ns.renderProfileEditor = renderProfileEditor;
  ns.buildSettingsPanel = buildSettingsPanel;
  ns.buildFavoritesPanel = buildFavoritesPanel;
  ns.buildPlaylistsPanel = buildPlaylistsPanel;
})();
