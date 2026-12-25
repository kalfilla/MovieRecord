/* MovieRecord Prototype Studio — Libraries editor, publish & confirm modals */
(function () {
  'use strict';
  const LIB = (window.__MR_LIBRARIES__ = window.__MR_LIBRARIES__ || {});
  const {
    CATALOG_PROFILES,
    CONTENT_TYPES,
    ALL_MEDIA_TYPES,
    TXT,
    state,
    loadAccessGroups,
    loadSidecarExtensions,
    addToMasterStore,
    normPath,
    canonicalType,
    normalizeLib,
    saveLibs,
    getStore,
    formatBytes,
    evaluateLibrary,
    computeDiff,
    profileLabel,
  } = LIB;

  function closeModal(main) {
    state.modal = null;
    LIB.render(main);
    if (state.lastFocusEl && typeof state.lastFocusEl.focus === 'function') {
      try {
        state.lastFocusEl.focus();
      } catch (_e) {
        // ignore
      }
    }
    state.lastFocusEl = null;
  }

  function openModal(modalObj, main, openerEl) {
    state.lastFocusEl = openerEl || document.activeElement;
    state.modal = modalObj;
    LIB.render(main);
  }

  function publishLibrary(lib, l, main) {
    const shell = window.MovieRecordShell;
    const evalRes = evaluateLibrary(lib);
    const nextIds = evalRes.works.map((w) => w.id);
    const prevIds = Array.isArray(lib.publishedSnapshot) ? lib.publishedSnapshot : [];
    const diff = computeDiff(nextIds, prevIds);
    const prevRev = lib.revision;
    const nextRev = prevRev + 1;

    lib.history = Array.isArray(lib.history) ? lib.history : [];
    lib.history.push({ rev: prevRev, workIds: prevIds.slice(), ts: new Date().toISOString() });
    if (lib.history.length > 10) lib.history = lib.history.slice(-10);
    lib.prevRevision = prevRev;
    lib.revision = nextRev;
    lib.publishedSnapshot = nextIds;
    saveLibs(state.libs);

    const delta =
      'Rev #' + prevRev + ' → #' + nextRev + ' (+' + diff.added + ' / −' + diff.removed + ')';
    if (shell && shell.jobs && typeof shell.jobs.add === 'function') {
      shell.jobs.add({
        type: 'LIBRARY_PUBLISH',
        title: 'LIBRARY_PUBLISH · ' + lib.name + ' (Rev #' + nextRev + ')',
        source: lib.id + ' (' + delta + ')',
        status: 'done',
        progress: 100,
        stage: 3,
        itemsTotal: diff.total,
        itemsDone: diff.total,
        warnings: 0,
        errors: 0,
        logs: ['[' + new Date().toISOString().slice(11, 19) + '] INFO  Published ' + delta],
      });
    }
    shell.toast(l.toastPublished + lib.name + ' · ' + delta, '');
    LIB.render(main);
  }

  function rollbackLibrary(lib, l, main) {
    if (lib.revision <= 1 && (!lib.history || !lib.history.length)) return;
    const shell = window.MovieRecordShell;
    const prevRev = lib.revision;
    const curIds = Array.isArray(lib.publishedSnapshot) ? lib.publishedSnapshot : [];
    let targetRev = Math.max(1, prevRev - 1);
    let targetIds = curIds.slice();
    if (Array.isArray(lib.history) && lib.history.length) {
      const popped = lib.history.pop();
      targetRev = popped.rev;
      targetIds = Array.isArray(popped.workIds) ? popped.workIds.slice() : targetIds;
    }
    lib.prevRevision = prevRev;
    lib.revision = targetRev;
    lib.publishedSnapshot = targetIds;
    saveLibs(state.libs);
    shell.toast(l.toastRollback + 'Rev #' + targetRev, 'warn');
    LIB.render(main);
  }

  function renderLibEditorModal(panel, l, main) {
    const shell = window.MovieRecordShell;
    const isEdit = state.modal.kind === 'edit-lib';
    const draft = state.modal.draft;

    const title = document.createElement('h3');
    title.className = 'mr-modal-panel__title';
    title.textContent = isEdit ? l.modalEditTitle : l.modalCreateTitle;

    const formGrid = document.createElement('div');
    formGrid.className = 'mr-lib-form-grid';

    const nameField = document.createElement('div');
    nameField.className = 'mr-lib-field';
    const nameLbl = document.createElement('label');
    nameLbl.className = 'mr-lib-field__label';
    nameLbl.htmlFor = 'mr-lib-modal-name';
    nameLbl.textContent = l.fieldName;
    const nameInp = document.createElement('input');
    nameInp.id = 'mr-lib-modal-name';
    nameInp.type = 'text';
    nameInp.className = 'form-control form-control-sm';
    nameInp.value = draft.name;
    nameInp.addEventListener('input', () => {
      draft.name = nameInp.value;
    });
    nameField.append(nameLbl, nameInp);

    const descField = document.createElement('div');
    descField.className = 'mr-lib-field';
    const descLbl = document.createElement('label');
    descLbl.className = 'mr-lib-field__label';
    descLbl.htmlFor = 'mr-lib-modal-desc';
    descLbl.textContent = l.fieldDesc;
    const descInp = document.createElement('input');
    descInp.id = 'mr-lib-modal-desc';
    descInp.type = 'text';
    descInp.className = 'form-control form-control-sm';
    descInp.value = draft.desc;
    descInp.addEventListener('input', () => {
      draft.desc = descInp.value;
    });
    descField.append(descLbl, descInp);

    const profField = document.createElement('div');
    profField.className = 'mr-lib-field';
    const profLbl = document.createElement('label');
    profLbl.className = 'mr-lib-field__label';
    profLbl.htmlFor = 'mr-lib-modal-profile';
    profLbl.textContent = l.fieldCatalogProfileHint;
    const profSel = document.createElement('select');
    profSel.id = 'mr-lib-modal-profile';
    profSel.className = 'form-select form-select-sm';
    CATALOG_PROFILES.forEach((val) => {
      const o = document.createElement('option');
      o.value = val;
      o.textContent = profileLabel(val, l);
      if ((draft.catalogProfile || 'movies') === val) o.selected = true;
      profSel.appendChild(o);
    });
    profSel.addEventListener('change', () => {
      draft.catalogProfile = profSel.value;
    });
    profField.append(profLbl, profSel);
    formGrid.append(nameField, descField, profField);

    const errMsg = document.createElement('div');
    errMsg.className = 'alert alert-danger py-2 px-3 mb-0 small';
    errMsg.hidden = true;

    const acts = document.createElement('div');
    acts.className = 'mr-modal-panel__actions';
    const cancel = document.createElement('button');
    cancel.type = 'button';
    cancel.className = 'btn btn-sm btn-outline-secondary';
    cancel.textContent = l.cancel;
    cancel.addEventListener('click', () => closeModal(main));

    const save = document.createElement('button');
    save.type = 'button';
    save.className = 'btn btn-sm btn-primary';
    save.textContent = isEdit ? l.saveChanges : l.save;
    save.addEventListener('click', () => {
      const nm = draft.name.trim();
      if (!nm) {
        errMsg.textContent = l.nameRequired;
        errMsg.hidden = false;
        nameInp.focus();
        return;
      }
      const ds = draft.desc.trim() || '—';
      const prof = draft.catalogProfile || 'movies';
      if (isEdit) {
        const target = state.libs.find((x) => x.id === state.modal.libId);
        if (target) {
          target.name = nm;
          target.desc = ds;
          target.catalogProfile = prof;
          saveLibs(state.libs);
          shell.toast(l.toastUpdated + nm, '');
        }
      } else {
        const newLib = normalizeLib({
          id: 'LIB-' + Date.now().toString(36).slice(-4).toUpperCase(),
          name: nm,
          desc: ds,
          catalogProfile: prof,
          revision: 1,
          prevRevision: 1,
          folders: [],
        });
        newLib.publishedSnapshot = evaluateLibrary(newLib).works.map((w) => w.id);
        state.libs.unshift(newLib);
        state.inspectorLibId = newLib.id;
        saveLibs(state.libs);
        shell.toast(l.toastCreated + nm, '');
      }
      closeModal(main);
    });

    acts.append(cancel, save);
    panel.append(title, formGrid, errMsg, acts);
    setTimeout(() => nameInp.focus(), 0);
  }

  function renderModal(main, l) {
    if (!state.modal) return;
    const shell = window.MovieRecordShell;
    const backdrop = document.createElement('div');
    backdrop.className = 'mr-modal-backdrop';
    backdrop.setAttribute('role', 'dialog');
    backdrop.setAttribute('aria-modal', 'true');
    backdrop.addEventListener('click', (ev) => {
      if (ev.target === backdrop) closeModal(main);
    });

    const panel = document.createElement('div');
    panel.className = 'mr-modal-panel';

    if (state.modal.kind === 'create-lib' || state.modal.kind === 'edit-lib') {
      renderLibEditorModal(panel, l, main);
    } else if (state.modal.kind === 'confirm-delete') {
      const lib = state.libs.find((x) => x.id === state.modal.libId);
      const t = document.createElement('h3');
      t.className = 'mr-modal-panel__title';
      t.textContent = l.confirmDeleteTitle + (lib ? ': ' + lib.name : '');
      const body = document.createElement('div');
      body.className = 'alert alert-danger mb-0';
      body.textContent = l.confirmDeleteBody;
      const acts = document.createElement('div');
      acts.className = 'mr-modal-panel__actions';
      const cancel = document.createElement('button');
      cancel.type = 'button';
      cancel.className = 'btn btn-sm btn-outline-secondary';
      cancel.textContent = l.cancel;
      cancel.addEventListener('click', () => closeModal(main));
      const ok = document.createElement('button');
      ok.type = 'button';
      ok.className = 'btn btn-sm btn-danger';
      ok.textContent = l.confirmDeleteBtn;
      ok.addEventListener('click', () => {
        if (lib) {
          state.libs = state.libs.filter((x) => x.id !== lib.id);
          saveLibs(state.libs);
          if (state.inspectorLibId === lib.id) {
            state.inspectorLibId = state.libs.length ? state.libs[0].id : '';
          }
          shell.toast(l.toastDeleted + lib.name, 'warn');
        }
        closeModal(main);
      });
      acts.append(cancel, ok);
      panel.append(t, body, acts);
      setTimeout(() => cancel.focus(), 0);
    }

    backdrop.appendChild(panel);
    main.appendChild(backdrop);
  }


  LIB.closeModal = closeModal;
  LIB.openModal = openModal;
  LIB.publishLibrary = publishLibrary;
  LIB.rollbackLibrary = rollbackLibrary;
  LIB.renderLibEditorModal = renderLibEditorModal;
  LIB.renderModal = renderModal;
})();
