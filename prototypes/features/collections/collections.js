/* MovieRecord Prototype Studio — Collections main view & lifecycle */
(function () {
  'use strict';
  const C = (window.__MR_COLLECTIONS__ = window.__MR_COLLECTIONS__ || {});
  const el = C.el;

  async function init() {
    const shell = window.MovieRecordShell;
    const store = window.MovieRecordCatalogStore;
    const filterBar = window.MovieRecordFilterBar;
    const explorer = window.MovieRecordSelectableExplorer;
    if (!shell) return;

    const { main } = await shell.mountShell({ page: 'collections' });

    if (store && typeof store.ensureRuntimeLoaded === 'function') {
      try {
        await store.ensureRuntimeLoaded();
      } catch (_e) {
        // keep synthetic fallback
      }
    }

    const role = shell.prefs.get().role || 'viewer';
    let collections = C.loadCollections(role);
    let activeScope = 'all'; // 'all' | 'mine' | 'shared' | 'public'
    let listSearch = '';
    let tagFilter = 'all';
    let ownerFilter = 'all'; // admin-only filter
    const urlParams = new URLSearchParams(window.location.search);
    const requestedColId = urlParams.get('collection');
    const matchedCol = requestedColId ? collections.find((c) => c.id === requestedColId) : null;
    let selectedId = matchedCol ? matchedCol.id : collections[0] ? collections[0].id : null;
    let draft = matchedCol
      ? cloneCol(matchedCol)
      : selectedId
        ? cloneCol(collections[0])
        : createEmptyDraft(role);
    let advOpen = false;
    let shareModalOpen = false;

    function cloneCol(c) {
      return {
        id: c.id,
        owner: c.owner || role,
        scope: c.scope || 'mine',
        access: c.access || 'rw',
        sharedWith: Array.isArray(c.sharedWith) ? c.sharedWith.slice() : [],
        sharedGroups:
          c.sharedGroups && typeof c.sharedGroups === 'object'
            ? Object.assign({}, c.sharedGroups)
            : {},
        sharedUsers:
          c.sharedUsers && typeof c.sharedUsers === 'object'
            ? Object.assign({}, c.sharedUsers)
            : {},
        tags: Array.isArray(c.tags) ? c.tags.slice() : [],
        name: c.name || '',
        description: c.description || '',
        sourceLibraries: Array.isArray(c.sourceLibraries) ? c.sourceLibraries.slice() : [],
        contentMode: c.contentMode === 'library-1to1' ? 'library-1to1' : 'refined',
        pinnedIncludes: Array.isArray(c.pinnedIncludes) ? c.pinnedIncludes.slice() : [],
        pinnedExcludes: Array.isArray(c.pinnedExcludes) ? c.pinnedExcludes.slice() : [],
        filters: Object.assign(C.defaultFilters(), c.filters || {}),
        revision: Number(c.revision) || 1,
        snapshotCount: Number(c.snapshotCount) || 0,
        snapshotIds: Array.isArray(c.snapshotIds) ? c.snapshotIds.slice() : [],
        materializedAt: c.materializedAt || null,
      };
    }

    function createEmptyDraft(ownerRole) {
      return {
        id: null,
        owner: ownerRole,
        scope: 'mine',
        access: 'rw',
        sharedWith: [],
        sharedGroups: {},
        sharedUsers: {},
        tags: [],
        name: '',
        description: '',
        sourceLibraries: [],
        contentMode: 'refined',
        pinnedIncludes: [],
        pinnedExcludes: [],
        filters: C.defaultFilters(),
        revision: 0,
        snapshotCount: 0,
        snapshotIds: [],
        materializedAt: null,
      };
    }

    function getL() {
      return C.TXT[shell.prefs.get().language] || C.TXT.es;
    }

    function canEditCollection(col, currentRole) {
      if (!col || !col.id) return true;
      if (col.owner === currentRole) return true;
      if (col.scope === 'shared' && col.access === 'rw') return true;
      if (col.scope === 'public' && col.access === 'rw') return true;
      return false;
    }

    function getOwnerCollections() {
      const currentRole = shell.prefs.get().role || 'viewer';
      const isAdmin = currentRole === 'admin';
      const q = listSearch.trim().toLowerCase();
      return collections.filter((c) => {
        const s = c.scope || 'mine';
        if (activeScope !== 'all' && s !== activeScope) return false;
        if (isAdmin && ownerFilter !== 'all' && c.owner !== ownerFilter) return false;
        if (tagFilter !== 'all') {
          const tags = Array.isArray(c.tags) ? c.tags : [];
          if (!tags.includes(tagFilter)) return false;
        }
        if (q) {
          const hay = [
            c.name,
            c.description,
            c.owner,
            Array.isArray(c.tags) ? c.tags.join(' ') : '',
          ]
            .join(' ')
            .toLowerCase();
          if (!hay.includes(q)) return false;
        }
        if (activeScope === 'mine') return isAdmin || c.owner === currentRole;
        return true;
      });
    }

    function getAccessibleWorks(allWorks, currentRole) {
      if (currentRole === 'admin') return allWorks;
      const grantedCols = collections.filter((c) => {
        const s = c.scope || 'mine';
        if (c.owner === currentRole) return true;
        if (s === 'public') return true;
        if (s === 'shared') {
          if (Array.isArray(c.sharedWith) && c.sharedWith.includes(currentRole)) return true;
          if (c.sharedUsers && c.sharedUsers[currentRole]) return true;
        }
        return false;
      });
      const allowedIds = new Set();
      let hasSnapshotFilter = false;
      grantedCols.forEach((c) => {
        if (Array.isArray(c.snapshotIds) && c.snapshotIds.length) {
          hasSnapshotFilter = true;
          c.snapshotIds.forEach((id) => allowedIds.add(id));
        }
      });
      return hasSnapshotFilter ? allWorks.filter((w) => allowedIds.has(w.id)) : allWorks;
    }

    function render() {
      const L = getL();
      const currentRole = shell.prefs.get().role || 'viewer';
      const allWorks = store && typeof store.getWorks === 'function' ? store.getWorks() : [];
      const works = getAccessibleWorks(allWorks, currentRole);
      const libraries = typeof C.loadLibraries === 'function' ? C.loadLibraries() : [];
      const ownerCols = getOwnerCollections();

      main.textContent = '';

      const scopeLabelMap = {
        all: L.tabAll,
        mine: L.tabMine,
        shared: L.tabShared,
        public: L.tabPublic,
      };
      if (shell && typeof shell.setBreadcrumb === 'function') {
        const bcItems = [
          { label: L.crumbHome, href: 'panel.html' },
          { label: L.crumb, href: 'collections.html' },
          { label: scopeLabelMap[activeScope] || L.tabAll },
        ];
        if (draft && draft.id && draft.name) {
          bcItems.push({ label: draft.name });
        }
        shell.setBreadcrumb(bcItems);
      }

      // Header
      const head = C.el('div', 'mr-page-head');
      const headTxt = C.el('div');
      headTxt.appendChild(C.el('h1', 'mr-page-head__title', L.title));
      headTxt.appendChild(C.el('p', 'mr-page-head__sub', L.sub));
      const headAct = C.el('div', 'mr-page-head__actions');
      const newBtn = C.el('button', 'btn btn-sm btn-primary', L.newBtn);
      newBtn.type = 'button';
      newBtn.addEventListener('click', () => {
        selectedId = null;
        draft = createEmptyDraft(currentRole);
        render();
      });
      headAct.appendChild(newBtn);
      head.append(headTxt, headAct);
      main.appendChild(head);

      // Personal / Authorization notice + strict Library-grant intersection badge
      const notice = C.el('div', 'mr-col-notice');
      notice.appendChild(C.el('span', 'mr-col-badge mr-col-badge--accent', L.personalBadge));
      notice.appendChild(C.el('span', 'mr-col-badge mr-col-badge--ok', L.intersectionBadge));
      notice.appendChild(C.el('span', '', L.securityNotice));
      main.appendChild(notice);

      if (currentRole !== 'admin') {
        const scopeNote = C.el('div', 'alert alert-info py-2 px-3 small mb-0', L.nonAdminScopeNote);
        main.appendChild(scopeNote);
      }

      // Collections Search & Filter Bar (text query, scope, tags, admin Owner filter)
      const toolbar = C.el('div', 'mr-col-toolbar');
      const tabs = C.el('div', 'mr-col-tabs');
      tabs.setAttribute('role', 'tablist');
      [
        ['all', L.tabAll],
        ['mine', L.tabMine],
        ['shared', L.tabShared],
        ['public', L.tabPublic],
      ].forEach(([scopeKey, label]) => {
        const btn = C.el('button', 'mr-col-tab' + (activeScope === scopeKey ? ' is-active' : ''));
        btn.type = 'button';
        btn.setAttribute('role', 'tab');
        btn.setAttribute('aria-selected', String(activeScope === scopeKey));
        btn.textContent = label;
        btn.addEventListener('click', () => {
          activeScope = scopeKey;
          const nextList = getOwnerCollections();
          selectedId = nextList[0] ? nextList[0].id : null;
          draft = selectedId ? cloneCol(nextList[0]) : createEmptyDraft(currentRole);
          render();
        });
        tabs.appendChild(btn);
      });
      toolbar.appendChild(tabs);

      const filterControls = C.el('div', 'd-flex flex-wrap align-items-center gap-2');
      const searchInp = C.el('input', 'form-control form-control-sm');
      searchInp.type = 'search';
      searchInp.id = 'mr-col-search';
      searchInp.placeholder = L.filterSearchPh;
      searchInp.value = listSearch;
      searchInp.style.minWidth = '200px';
      searchInp.addEventListener('input', () => {
        listSearch = searchInp.value;
        const pos = searchInp.selectionStart;
        render();
        const nextInp = document.getElementById('mr-col-search');
        if (nextInp) {
          nextInp.focus();
          try {
            if (typeof pos === 'number') nextInp.setSelectionRange(pos, pos);
          } catch (_e) {
            // ignore
          }
        }
      });
      filterControls.appendChild(searchInp);

      const allTags = Array.from(
        new Set(
          collections.reduce((acc, c) => acc.concat(Array.isArray(c.tags) ? c.tags : []), []),
        ),
      );
      if (allTags.length) {
        const tagWrap = C.el('label', 'mr-col-owner-filter');
        tagWrap.appendChild(el('span', '', L.filterTagsLbl));
        const tagSel = C.el('select', 'form-select form-select-sm');
        tagSel.style.width = 'auto';
        const allTagOpt = C.el('option', '', L.allTags);
        allTagOpt.value = 'all';
        tagSel.appendChild(allTagOpt);
        allTags.forEach((tg) => {
          const opt = C.el('option', '', tg);
          opt.value = tg;
          if (tagFilter === tg) opt.selected = true;
          tagSel.appendChild(opt);
        });
        tagSel.addEventListener('change', () => {
          tagFilter = tagSel.value;
          render();
        });
        tagWrap.appendChild(tagSel);
        filterControls.appendChild(tagWrap);
      }

      if (currentRole === 'admin') {
        const owners = Array.from(new Set(collections.map((c) => c.owner).filter(Boolean)));
        const ownerWrap = C.el('label', 'mr-col-owner-filter');
        ownerWrap.appendChild(el('span', '', L.filterOwner));
        const ownerSel = C.el('select', 'form-select form-select-sm');
        ownerSel.style.width = 'auto';
        const allOpt = C.el('option', '', L.allOwners);
        allOpt.value = 'all';
        ownerSel.appendChild(allOpt);
        owners.forEach((ow) => {
          const opt = C.el('option', '', ow);
          opt.value = ow;
          if (ownerFilter === ow) opt.selected = true;
          ownerSel.appendChild(opt);
        });
        ownerSel.addEventListener('change', () => {
          ownerFilter = ownerSel.value;
          render();
        });
        ownerWrap.appendChild(ownerSel);
        filterControls.appendChild(ownerWrap);
      }
      toolbar.appendChild(filterControls);
      main.appendChild(toolbar);

      // Two-column layout
      const layout = C.el('div', 'mr-col-layout');

      // Left: Personal collection list
      const leftPanel = C.el('section', 'mr-col-panel');
      const leftHead = C.el('div', 'mr-col-panel__head');
      leftHead.appendChild(el('h2', 'mr-col-panel__title', L.listTitle));
      leftHead.appendChild(el('span', 'mr-col-badge', String(ownerCols.length)));
      leftPanel.appendChild(leftHead);

      if (!ownerCols.length) {
        leftPanel.appendChild(el('div', 'mr-col-empty', L.emptyList));
      } else {
        const listEl = C.el('div', 'mr-col-list');
        ownerCols.forEach((col) => {
          const item = C.el('button', 'mr-col-item' + (col.id === selectedId ? ' is-selected' : ''));
          item.type = 'button';
          const top = C.el('div', 'mr-col-item__top');
          top.appendChild(el('span', 'mr-col-item__name', col.name));
          top.appendChild(
            C.el(
              'span',
              'mr-col-badge mr-col-badge--accent',
              L.revLabel + ' #' + (col.revision || 1),
            ),
          );
          const meta = C.el('div', 'mr-col-item__meta');
          meta.appendChild(el('span', '', (col.snapshotCount || 0) + ' ' + L.itemsUnit));
          meta.appendChild(el('span', '', L.ownerLabel + ' ' + (col.owner || currentRole)));
          item.append(top, meta);
          item.addEventListener('click', () => {
            selectedId = col.id;
            draft = cloneCol(col);
            render();
          });
          listEl.appendChild(item);
        });
        leftPanel.appendChild(listEl);
      }
      layout.appendChild(leftPanel);

      // Right: Collection Editor + FilterBar + Materialized Snapshot + Live Preview Grid
      const canEdit = canEditCollection(draft, currentRole);
      const rightPanel = C.el('section', 'mr-col-panel');
      const rightHead = C.el('div', 'mr-col-panel__head');
      rightHead.appendChild(
        C.el('h2', 'mr-col-panel__title', draft.id ? draft.name || L.detailNew : L.detailNew),
      );
      const badgeRow = C.el('div', 'mr-col-badges-row');
      badgeRow.appendChild(
        C.el(
          'span',
          'mr-col-badge ' + (canEdit ? 'mr-col-badge--ok' : 'mr-col-badge--warn'),
          canEdit ? L.rwBadge : L.roBadge,
        ),
      );
      badgeRow.appendChild(
        C.el('span', 'mr-col-badge mr-col-badge--accent', L.revLabel + ' #' + (draft.revision || 0)),
      );
      rightHead.appendChild(badgeRow);
      rightPanel.appendChild(rightHead);

      // Metadata inputs
      const fields = C.el('div', 'mr-col-fields');
      const nameLbl = C.el('label', 'mr-col-field');
      nameLbl.appendChild(el('span', 'mr-col-field__lbl', L.fldName));
      const nameInp = C.el('input', 'form-control form-control-sm');
      nameInp.type = 'text';
      nameInp.disabled = !canEdit;
      nameInp.value = draft.name;
      nameInp.addEventListener('input', () => {
        draft.name = nameInp.value;
      });
      nameLbl.appendChild(nameInp);

      const descLbl = C.el('label', 'mr-col-field');
      descLbl.appendChild(el('span', 'mr-col-field__lbl', L.fldDesc));
      const descInp = C.el('input', 'form-control form-control-sm');
      descInp.type = 'text';
      descInp.disabled = !canEdit;
      descInp.value = draft.description;
      descInp.addEventListener('input', () => {
        draft.description = descInp.value;
      });
      descLbl.appendChild(descInp);
      fields.append(nameLbl, descLbl);
      rightPanel.appendChild(fields);

      // Custom collection tags via MovieRecordTagPicker (no global Master dialog)
      const tagsField = C.el('div', 'mr-col-field');
      tagsField.appendChild(el('span', 'mr-col-field__lbl', L.fldTags));
      const tagsHost = C.el('div');
      if (window.MovieRecordTagPicker && typeof window.MovieRecordTagPicker.render === 'function') {
        const tagOpts = Array.from(
          new Set(
            collections
              .reduce((acc, c) => acc.concat(Array.isArray(c.tags) ? c.tags : []), [])
              .concat(Array.isArray(draft.tags) ? draft.tags : []),
          ),
        ).map((t) => ({ value: t, label: t }));
        window.MovieRecordTagPicker.render(tagsHost, {
          options: tagOpts,
          selected: Array.isArray(draft.tags) ? draft.tags : [],
          multiple: true,
          allowCreate: canEdit,
          readOnly: !canEdit,
          onChange: (next) => {
            if (!canEdit) return;
            draft.tags = Array.isArray(next) ? next.slice() : [];
          },
        });
      }
      tagsField.appendChild(tagsHost);
      rightPanel.appendChild(tagsField);

      // Source libraries multi-select via MovieRecordMultiSelect
      const srcLibsField = C.el('div', 'mr-col-field');
      srcLibsField.appendChild(el('span', 'mr-col-field__lbl', L.sourceLibsLbl));
      const srcLibsHost = C.el('div');
      if (window.MovieRecordMultiSelect && typeof window.MovieRecordMultiSelect.render === 'function') {
        const libOpts = libraries.map((lib) => ({ value: lib.id, label: lib.name || lib.id }));
        window.MovieRecordMultiSelect.render(srcLibsHost, {
          options: libOpts,
          value: Array.isArray(draft.sourceLibraries) ? draft.sourceLibraries : [],
          filter: true,
          clearable: true,
          disabled: !canEdit,
          readOnly: !canEdit,
          placeholder: L.sourceLibsPh,
          lang: shell.prefs.get().language,
          onChange: (next) => {
            if (!canEdit) return;
            draft.sourceLibraries = Array.isArray(next) ? next.slice() : [];
            render();
          },
        });
      }
      srcLibsField.appendChild(srcLibsHost);
      srcLibsField.appendChild(el('span', 'mr-mono small text-muted', L.sourceLibsHint));
      rightPanel.appendChild(srcLibsField);

      // Content mode segmented control
      const modeField = C.el('div', 'mr-col-field');
      modeField.appendChild(el('span', 'mr-col-field__lbl', L.contentModeLbl));
      const modeSeg = C.el('div', 'mr-col-mode-seg');
      modeSeg.setAttribute('role', 'group');
      modeSeg.setAttribute('aria-label', L.contentModeLbl);
      const is1to1 = draft.contentMode === 'library-1to1';
      [
        ['library-1to1', L.mode1to1],
        ['refined', L.modeRefined],
      ].forEach(([modeKey, modeLabel]) => {
        const btn = C.el(
          'button',
          'mr-col-mode-seg__btn' + (draft.contentMode === modeKey ? ' is-active' : ''),
          modeLabel,
        );
        btn.type = 'button';
        btn.disabled = !canEdit;
        btn.setAttribute('aria-pressed', String(draft.contentMode === modeKey));
        btn.addEventListener('click', () => {
          if (!canEdit || draft.contentMode === modeKey) return;
          draft.contentMode = modeKey;
          render();
        });
        modeSeg.appendChild(btn);
      });
      modeField.appendChild(modeSeg);
      rightPanel.appendChild(modeField);

      // Live preview matching works (scoped by sourceLibraries + contentMode + manual selection)
      const resolved = C.resolveCollectionWorks(works, draft, libraries);
      const matched = resolved.included;
      const candidates = resolved.candidates;
      const isDrifted = draft.id && matched.length !== draft.snapshotCount;

      // KPIs: Frozen snapshot vs Live preview
      const kpis = C.el('div', 'mr-col-metrics');
      const k1 = C.el('div', 'mr-col-kpi');
      k1.appendChild(el('span', 'mr-col-kpi__lbl', L.kpiSnapshot));
      k1.appendChild(
        C.el(
          'span',
          'mr-col-kpi__val',
          (draft.snapshotCount || 0) + ' (' + L.revLabel + ' #' + (draft.revision || 0) + ')',
        ),
      );

      const k2 = C.el('div', 'mr-col-kpi');
      k2.appendChild(el('span', 'mr-col-kpi__lbl', L.kpiPreview));
      k2.appendChild(el('span', 'mr-col-kpi__val', String(matched.length)));

      const k3 = C.el('div', 'mr-col-kpi');
      k3.appendChild(el('span', 'mr-col-kpi__lbl', L.kpiDelta));
      const statusBadge = C.el(
        'span',
        'mr-col-badge ' + (isDrifted ? 'mr-col-badge--warn' : 'mr-col-badge--ok'),
        isDrifted ? L.deltaDrifted : L.deltaSynced,
      );
      k3.appendChild(statusBadge);
      kpis.append(k1, k2, k3);
      rightPanel.appendChild(kpis);

      // Saved rule summary + last materialized timestamp
      const ruleBox = C.el('div', 'mr-col-rules-box');
      ruleBox.appendChild(el('strong', '', L.savedRuleLbl + ' '));
      ruleBox.appendChild(document.createTextNode(C.summarizeFilters(draft.filters, L)));
      if (!is1to1) {
        rightPanel.appendChild(ruleBox);
      }

      if (draft.materializedAt) {
        rightPanel.appendChild(
          C.el('div', 'mr-mono', L.lastMat + ' ' + new Date(draft.materializedAt).toLocaleString()),
        );
      } else {
        rightPanel.appendChild(el('div', 'mr-mono', L.lastMat + ' ' + L.neverMat));
      }

      // FilterBar mount (hidden in 1-to-1 mode)
      const fbMount = C.el('div');
      if (is1to1) {
        const modeSummary = C.el(
          'div',
          'mr-col-mode-summary',
          L.mode1to1Summary(
            matched.length,
            Array.isArray(draft.sourceLibraries) ? draft.sourceLibraries.length : 0,
          ),
        );
        rightPanel.appendChild(modeSummary);
      } else {
        rightPanel.appendChild(el('h3', 'mr-col-field__lbl', L.filterTitle));
        rightPanel.appendChild(fbMount);
      }

      // Action buttons
      const actions = C.el('div', 'mr-col-actions');
      const saveBtn = C.el('button', 'btn btn-sm btn-primary', L.saveBtn);
      saveBtn.type = 'button';
      saveBtn.addEventListener('click', () => {
        const cleanName = String(draft.name || '').trim();
        if (!cleanName) {
          shell.toast(L.nameRequired, 'error');
          nameInp.focus();
          return;
        }
        draft.name = cleanName;
        if (!draft.id) {
          draft.id = 'col-' + Date.now().toString(36);
          draft.owner = currentRole;
          draft.revision = 1;
          draft.snapshotCount = matched.length;
          draft.snapshotIds = matched.map((w) => w.id);
          draft.materializedAt = new Date().toISOString();
          collections.unshift(cloneCol(draft));
          selectedId = draft.id;
        } else {
          const idx = collections.findIndex((c) => c.id === draft.id);
          if (idx !== -1) collections[idx] = cloneCol(draft);
        }
        C.saveCollections(collections);
        shell.toast(L.savedToast);
        render();
      });

      const nextRev = (Number(draft.revision) || 0) + 1;
      const matBtn = C.el('button', 'btn btn-sm btn-outline-primary', L.materializeBtn(nextRev));
      matBtn.type = 'button';
      matBtn.addEventListener('click', () => {
        const cleanName = String(draft.name || '').trim();
        if (!cleanName) {
          shell.toast(L.nameRequired, 'error');
          nameInp.focus();
          return;
        }
        draft.name = cleanName;
        if (!draft.id) {
          draft.id = 'col-' + Date.now().toString(36);
          draft.owner = currentRole;
          collections.unshift(cloneCol(draft));
          selectedId = draft.id;
        }
        draft.revision = nextRev;
        draft.snapshotCount = matched.length;
        draft.snapshotIds = matched.map((w) => w.id);
        draft.materializedAt = new Date().toISOString();
        const idx = collections.findIndex((c) => c.id === draft.id);
        if (idx !== -1) collections[idx] = cloneCol(draft);
        C.saveCollections(collections);

        // Dispatch COLLECTION_REFRESH job in MovieRecordShell.jobs
        let jobId = 'JOB-COL';
        if (shell.jobs && typeof shell.jobs.add === 'function') {
          const created = shell.jobs.add({
            type: 'COLLECTION_REFRESH',
            title: 'COLLECTION_REFRESH · ' + draft.name + ' (Rev #' + nextRev + ')',
            source: 'Personal collection (' + draft.id + ')',
            status: 'completed',
            progress: 100,
            itemsTotal: matched.length,
            itemsDone: matched.length,
            logs: [
              '[' +
                new Date().toISOString().slice(11, 19) +
                '] INFO  Materialized collection ' +
                draft.name +
                ' -> Rev #' +
                nextRev +
                ' (' +
                matched.length +
                ' works)',
            ],
          });
          if (created && created.id) jobId = created.id;
        }
        shell.toast(L.jobQueuedToast(jobId, nextRev));
        render();
      });

      actions.append(saveBtn, matBtn);

      if (draft.id) {
        const canShare = currentRole === 'admin' || draft.owner === currentRole;
        if (canShare) {
          const shareBtn = C.el('button', 'btn btn-sm btn-outline-primary', L.shareBtn);
          shareBtn.type = 'button';
          shareBtn.addEventListener('click', () => {
            shareModalOpen = true;
            render();
          });
          actions.appendChild(shareBtn);
        }

        const viewerHref =
          'viewer.html?collection=' +
          encodeURIComponent(draft.id) +
          '&rev=' +
          encodeURIComponent(String(draft.revision || 1));
        const viewLink = C.el('a', 'btn btn-sm btn-outline-secondary', L.viewerLink);
        viewLink.href = viewerHref;
        actions.appendChild(viewLink);

        const delBtn = C.el('button', 'btn btn-sm btn-outline-danger', L.deleteBtn);
        delBtn.type = 'button';
        delBtn.addEventListener('click', () => {
          if (!window.confirm(L.confirmDelete)) return;
          collections = collections.filter((c) => c.id !== draft.id);
          C.saveCollections(collections);
          const nextList = getOwnerCollections();
          selectedId = nextList[0] ? nextList[0].id : null;
          draft = selectedId ? cloneCol(nextList[0]) : createEmptyDraft(currentRole);
          shell.toast(L.deletedToast, 'warn');
          render();
        });
        actions.appendChild(delBtn);
      }
      rightPanel.appendChild(actions);

      // Preview DataGrid
      const previewHead = C.el('div', 'mr-col-bulk-bar');
      previewHead.appendChild(el('h3', 'mr-col-field__lbl mb-0', L.previewGridTitle));
      const refinedBadge = C.el(
        'span',
        'mr-col-badge ' + (resolved.excludedCount > 0 ? 'mr-col-badge--warn' : 'mr-col-badge--ok'),
        L.refinedSummaryBadge(resolved.included.length, resolved.excludedCount),
      );
      if (!is1to1) {
        const bulkControls = C.el('div', 'd-flex flex-wrap align-items-center gap-2');
        bulkControls.appendChild(refinedBadge);
        if (canEdit) {
          const includeAllBtn = C.el('button', 'btn btn-sm btn-outline-secondary', L.bulkIncludeAll);
          includeAllBtn.type = 'button';
          includeAllBtn.addEventListener('click', () => {
            const cur = C.resolveCollectionWorks(works, draft, libraries);
            const exclSet = new Set(Array.isArray(draft.pinnedExcludes) ? draft.pinnedExcludes : []);
            cur.candidates.forEach((w) => exclSet.delete(w.id));
            draft.pinnedExcludes = Array.from(exclSet);
            updateMetricsOnly();
          });
          const resetExclBtn = C.el('button', 'btn btn-sm btn-outline-secondary', L.bulkResetExcludes);
          resetExclBtn.type = 'button';
          resetExclBtn.addEventListener('click', () => {
            draft.pinnedExcludes = [];
            updateMetricsOnly();
          });
          bulkControls.append(includeAllBtn, resetExclBtn);
        }
        previewHead.appendChild(bulkControls);
      }
      rightPanel.appendChild(previewHead);
      const gridMount = C.el('div');
      rightPanel.appendChild(gridMount);

      const renderPreviewTree = (candidateWorks) => {
        gridMount.textContent = '';
        const list = Array.isArray(candidateWorks) ? candidateWorks : [];
        if (!list.length) {
          gridMount.appendChild(el('div', 'mr-col-empty', L.emptyGrid));
          return;
        }
        const treeData = C.buildCollectionHierarchyTree(list, libraries);
        const exclSet = new Set(Array.isArray(draft.pinnedExcludes) ? draft.pinnedExcludes : []);
        const selectedLeafIds = list.filter((w) => !exclSet.has(w.id)).map((w) => w.id);

        if (explorer && typeof explorer.create === 'function') {
          explorer.create(gridMount, {
            variant: 'catalog',
            tree: { name: 'ROOT', path: 'ROOT', type: 'dir', children: treeData },
            selectedPaths: selectedLeafIds,
            selectLeavesOnly: true,
            stateKey: 'col-tree-' + (draft.id || 'new'),
            lang: (window.MovieRecordShell && window.MovieRecordShell.prefs.get().language) || 'es',
            readOnly: !canEdit || draft.contentMode === 'library-1to1',
            onChange: (nextSelectedIds) => {
              if (!canEdit || draft.contentMode === 'library-1to1') return;
              const nextSet = new Set(Array.isArray(nextSelectedIds) ? nextSelectedIds : []);
              const nextExcl = new Set(
                Array.isArray(draft.pinnedExcludes) ? draft.pinnedExcludes : [],
              );
              list.forEach((w) => {
                if (nextSet.has(w.id)) nextExcl.delete(w.id);
                else nextExcl.add(w.id);
              });
              draft.pinnedExcludes = Array.from(nextExcl);
              updateMetricsOnly(true);
            },
            renderActions: (node) => {
              if (!node || node.type === 'dir' || !node.work) return null;
              const row = node.work;
              const icons = window.MovieRecordIcons;
              const fromHref =
                'collections.html' +
                (draft.id ? '?collection=' + encodeURIComponent(draft.id) : '');
              const wrap = C.el('div', 'd-inline-flex align-items-center gap-1');
              const previewBtn = icons.button({
                icon: 'eye',
                label: L.previewAction,
                variant: 'btn-outline-secondary',
                onClick: () => {
                  if (
                    window.MovieRecordPreviewDrawer &&
                    typeof window.MovieRecordPreviewDrawer.open === 'function'
                  ) {
                    window.MovieRecordPreviewDrawer.open(row, { from: fromHref });
                  }
                },
              });
              const openLink = icons.link({
                icon: 'externalLink',
                label: L.openInViewer,
                variant: 'btn-outline-secondary',
                href:
                  'viewer-detail.html?item=' +
                  encodeURIComponent(row.id) +
                  '&from=' +
                  encodeURIComponent(fromHref),
              });
              openLink.addEventListener('click', (ev) => ev.stopPropagation());
              wrap.append(previewBtn, openLink);
              return wrap;
            },
          });
        }
      };

      const collectFilterOptions = (scopedWorks) => {
        const castSet = new Set();
        const dirSet = new Set();
        const folderSet = new Set();
        const drawer = window.MovieRecordPreviewDrawer;
        (Array.isArray(scopedWorks) ? scopedWorks : []).forEach((w) => {
          const enriched =
            drawer && typeof drawer.enrichDetails === 'function'
              ? (() => {
                  try {
                    return drawer.enrichDetails(w) || {};
                  } catch (_e) {
                    return {};
                  }
                })()
              : {};
          const castRaw = []
            .concat(Array.isArray(w.cast) ? w.cast : w.cast ? [w.cast] : [])
            .concat(
              Array.isArray(enriched.cast)
                ? enriched.cast
                : enriched.cast
                  ? [enriched.cast]
                  : [],
            );
          castRaw
            .join(',')
            .split(/[,;|]/)
            .map((s) => s.trim())
            .filter(Boolean)
            .forEach((s) => castSet.add(s));
          const dirRaw = []
            .concat(Array.isArray(w.director) ? w.director : w.director ? [w.director] : [])
            .concat(
              Array.isArray(enriched.directors)
                ? enriched.directors
                : enriched.directors
                  ? [enriched.directors]
                  : [],
            )
            .concat(
              Array.isArray(enriched.director)
                ? enriched.director
                : enriched.director
                  ? [enriched.director]
                  : [],
            );
          dirRaw
            .join(',')
            .split(/[,;|]/)
            .map((s) => s.trim())
            .filter(Boolean)
            .forEach((s) => dirSet.add(s));
          const rel = C.stripDriveAndLibPrefix(w.rawPath || w.relativePath || '', null);
          const parts = rel.split('/').filter(Boolean);
          if (parts.length > 1) {
            folderSet.add(parts.slice(0, -1).join('/'));
          }
        });
        return {
          castOptions: Array.from(castSet).sort(),
          directorOptions: Array.from(dirSet).sort(),
          folderOptions: Array.from(folderSet).sort(),
        };
      };

      const updateMetricsOnly = (skipTree) => {
        const nextResolved = C.resolveCollectionWorks(works, draft, libraries);
        const nextIncluded = nextResolved.included;
        const nextDrifted = draft.id && nextIncluded.length !== draft.snapshotCount;
        k2.querySelector('.mr-col-kpi__val').textContent = String(nextIncluded.length);
        statusBadge.className =
          'mr-col-badge ' + (nextDrifted ? 'mr-col-badge--warn' : 'mr-col-badge--ok');
        statusBadge.textContent = nextDrifted ? L.deltaDrifted : L.deltaSynced;
        refinedBadge.className =
          'mr-col-badge ' +
          (nextResolved.excludedCount > 0 ? 'mr-col-badge--warn' : 'mr-col-badge--ok');
        refinedBadge.textContent = L.refinedSummaryBadge(
          nextIncluded.length,
          nextResolved.excludedCount,
        );
        ruleBox.textContent = '';
        ruleBox.appendChild(el('strong', '', L.savedRuleLbl + ' '));
        ruleBox.appendChild(document.createTextNode(C.summarizeFilters(draft.filters, L)));
        if (!skipTree) {
          renderPreviewTree(nextResolved.candidates);
        }
      };

      if (!is1to1 && filterBar && typeof filterBar.render === 'function') {
        const opts = collectFilterOptions(works);
        filterBar.render(fbMount, {
          idPrefix: 'mr-col-fb',
          mode: 'collection',
          hideLibrariesFilter: true,
          value: draft.filters,
          castOptions: opts.castOptions,
          directorOptions: opts.directorOptions,
          folderOptions: opts.folderOptions,
          advancedOpen: advOpen,
          onToggleAdvanced: (open) => {
            advOpen = open;
          },
          onChange: (nextFilters, nextAdvOpen) => {
            advOpen = nextAdvOpen;
            draft.filters = nextFilters;
            updateMetricsOnly();
          },
        });
      }

      renderPreviewTree(candidates);
      layout.appendChild(rightPanel);
      main.appendChild(layout);

      // Share & Permissions modal (owner / admin only)
      if (shareModalOpen && draft.id) {
        C.renderShareModal({
          main,
          draft,
          collections,
          L,
          shell,
          cloneCol,
          onClose: () => {
            shareModalOpen = false;
            render();
          },
          onSaved: () => {
            shareModalOpen = false;
            shell.toast(L.shareSavedToast);
            render();
          },
        });
      }
    }

    shell.prefs.subscribe(() => render());
    document.addEventListener('mr:catalog-change', () => render());
    render();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
