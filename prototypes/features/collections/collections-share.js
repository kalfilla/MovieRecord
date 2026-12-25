/* MovieRecord Prototype Studio — Collections share modal renderer */
(function () {
  'use strict';
  const C = (window.__MR_COLLECTIONS__ = window.__MR_COLLECTIONS__ || {});

  function renderShareModal(ctx) {
    const {
      main,
      draft,
      collections,
      L,
      shell,
      cloneCol,
      onClose,
      onSaved,
    } = ctx;
    const el = C.el;
    const saveCollections = C.saveCollections;
    const DEFAULT_ACCESS_GROUPS = C.DEFAULT_ACCESS_GROUPS;
    const DEFAULT_USERS = C.DEFAULT_USERS;
    const shareModalOpen = true;
      if (shareModalOpen && draft.id) {
        const backdrop = el('div', 'mr-col-modal-backdrop');
        backdrop.setAttribute('role', 'dialog');
        backdrop.setAttribute('aria-modal', 'true');
        backdrop.addEventListener('click', (ev) => {
          if (ev.target === backdrop) {
            onClose();
          }
        });
        const panel = el('div', 'mr-col-modal-panel');
        panel.appendChild(el('h3', 'mr-col-panel__title', L.shareModalTitle + ' · ' + draft.name));

        const scopeLbl = el('label', 'mr-col-field');
        scopeLbl.appendChild(el('span', 'mr-col-field__lbl', L.shareScopeLbl));
        const scopeSel = el('select', 'form-select form-select-sm');
        [
          ['mine', L.scopeMine],
          ['shared', L.scopeShared],
          ['public', L.scopePublic],
        ].forEach(([val, txt]) => {
          const o = el('option', '', txt);
          o.value = val;
          if ((draft.scope || 'mine') === val) o.selected = true;
          scopeSel.appendChild(o);
        });
        scopeLbl.appendChild(scopeSel);
        panel.appendChild(scopeLbl);

        const nextGroups = Object.assign({}, draft.sharedGroups || {});
        const grpBox = el('div', 'mr-col-field');
        grpBox.appendChild(el('span', 'mr-col-field__lbl', L.shareGroupsLbl));
        DEFAULT_ACCESS_GROUPS.forEach((g) => {
          const row = el('div', 'd-flex align-items-center justify-content-between gap-2');
          row.appendChild(el('span', 'mr-mono small', g));
          const sel = el('select', 'form-select form-select-sm');
          sel.style.width = 'auto';
          [
            ['', L.shareNone],
            ['ro', L.roBadge],
            ['rw', L.rwBadge],
          ].forEach(([val, txt]) => {
            const o = el('option', '', txt);
            o.value = val;
            if ((nextGroups[g] || '') === val) o.selected = true;
            sel.appendChild(o);
          });
          sel.addEventListener('change', () => {
            if (sel.value) nextGroups[g] = sel.value;
            else delete nextGroups[g];
          });
          row.appendChild(sel);
          grpBox.appendChild(row);
        });
        panel.appendChild(grpBox);

        const nextUsers = Object.assign({}, draft.sharedUsers || {});
        const usrBox = el('div', 'mr-col-field');
        usrBox.appendChild(el('span', 'mr-col-field__lbl', L.shareUsersLbl));
        DEFAULT_USERS.forEach((u) => {
          const row = el('div', 'd-flex align-items-center justify-content-between gap-2');
          row.appendChild(el('span', 'mr-mono small', u));
          const sel = el('select', 'form-select form-select-sm');
          sel.style.width = 'auto';
          [
            ['', L.shareNone],
            ['ro', L.roBadge],
            ['rw', L.rwBadge],
          ].forEach(([val, txt]) => {
            const o = el('option', '', txt);
            o.value = val;
            if ((nextUsers[u] || '') === val) o.selected = true;
            sel.appendChild(o);
          });
          sel.addEventListener('change', () => {
            if (sel.value) nextUsers[u] = sel.value;
            else delete nextUsers[u];
          });
          row.appendChild(sel);
          usrBox.appendChild(row);
        });
        panel.appendChild(usrBox);

        const mActs = el('div', 'mr-col-actions justify-content-end pt-2 border-top');
        const cancelBtn = el(
          'button',
          'btn btn-sm btn-outline-secondary',
          L.prev === 'Anterior' ? 'Cancelar' : L.prev === 'Previous' ? 'Cancel' : 'Cancel·la',
        );
        cancelBtn.type = 'button';
        cancelBtn.addEventListener('click', () => {
          onClose();
        });
        const saveShareBtn = el('button', 'btn btn-sm btn-primary', L.saveBtn);
        saveShareBtn.type = 'button';
        saveShareBtn.addEventListener('click', () => {
          draft.scope = scopeSel.value;
          draft.sharedGroups = nextGroups;
          draft.sharedUsers = nextUsers;
          draft.sharedWith = Object.keys(nextUsers);
          const idx = collections.findIndex((c) => c.id === draft.id);
          if (idx !== -1) collections[idx] = cloneCol(draft);
          saveCollections(collections);
          onSaved();
        });
        mActs.append(cancelBtn, saveShareBtn);
        panel.appendChild(mActs);
        backdrop.appendChild(panel);
        main.appendChild(backdrop);
      }
  }

  C.renderShareModal = renderShareModal;
})();
