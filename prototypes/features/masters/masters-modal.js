(function () {
  'use strict';
  const NS = (window.__MR_MASTERS__ = window.__MR_MASTERS__ || {});

  NS.createModalController = function (ctx) {
    const { el, state, getStore, getL, getFilteredSorted, validateDraft, saveStore, render, icons, modalRoot } = ctx;

    function openModal(mode, recordId, triggerEl) {
      const list = getFilteredSorted(state.master);
      state.lastTriggerEl = triggerEl || document.activeElement;
      if (mode === 'new') {
        state.modal = {
          mode: 'new',
          master: state.master,
          index: -1,
          id: null,
          draft: { code: '', name: '', description: '', active: true },
          error: '',
        };
      } else {
        let idx = list.findIndex((r) => r.id === recordId);
        const rec = idx !== -1 ? list[idx] : getStore()[state.master].find((r) => r.id === recordId);
        if (!rec) return;
        if (idx === -1) idx = 0;
        state.modal = {
          mode: 'edit',
          master: state.master,
          index: idx,
          id: rec.id,
          draft: {
            code: rec.code || '',
            name: rec.name || '',
            description: rec.description || '',
            active: Boolean(rec.active),
          },
          error: '',
        };
      }
      renderModal();
    }

    function closeModal() {
      const existing = document.getElementById('mr-mst-modal-backdrop');
      if (existing) existing.remove();
      state.modal = null;
      if (state.lastTriggerEl && typeof state.lastTriggerEl.focus === 'function') {
        try {
          state.lastTriggerEl.focus();
        } catch (_e) {
          // ignore
        }
      }
    }

    function stepModalRecord(delta) {
      if (!state.modal || state.modal.mode !== 'edit') return;
      const list = getFilteredSorted(state.modal.master);
      if (!list.length) return;
      const nextIdx = state.modal.index + delta;
      if (nextIdx < 0 || nextIdx >= list.length) return;
      const rec = list[nextIdx];
      state.modal.index = nextIdx;
      state.modal.id = rec.id;
      state.modal.draft = {
        code: rec.code || '',
        name: rec.name || '',
        description: rec.description || '',
        active: Boolean(rec.active),
      };
      state.modal.error = '';
      renderModal();
    }

    function renderModal() {
      const old = document.getElementById('mr-mst-modal-backdrop');
      if (old) old.remove();
      if (!state.modal) return;
      const L = getL();
      const m = state.modal;
      const list = getFilteredSorted(m.master);

      const backdrop = el('div', 'mr-mst-modal-backdrop');
      backdrop.id = 'mr-mst-modal-backdrop';
      backdrop.addEventListener('click', (ev) => {
        if (ev.target === backdrop) closeModal();
      });

      const dlg = el('div', 'mr-mst-modal');
      dlg.setAttribute('role', 'dialog');
      dlg.setAttribute('aria-modal', 'true');
      dlg.setAttribute('aria-label', m.mode === 'new' ? L.modalTitleNew : L.modalTitleEdit);

      const head = el('div', 'mr-mst-modal__head');
      head.appendChild(
        el('h2', 'mr-mst-modal__title', m.mode === 'new' ? L.modalTitleNew : L.modalTitleEdit),
      );
      const closeBtn = window.MovieRecordIcons
        ? window.MovieRecordIcons.button({ icon: 'x', label: L.closeAria, onClick: closeModal })
        : el('button', 'btn btn-sm btn-outline-secondary', '✕');
      if (!window.MovieRecordIcons) {
        closeBtn.type = 'button';
        closeBtn.setAttribute('aria-label', L.closeAria);
        closeBtn.addEventListener('click', closeModal);
      }
      head.appendChild(closeBtn);
      dlg.appendChild(head);

      if (m.mode === 'edit') {
        const nav = el('div', 'mr-mst-modal__nav');
        const prevBtn = el('button', 'btn btn-sm btn-outline-secondary', L.prevRec);
        prevBtn.type = 'button';
        prevBtn.disabled = m.index <= 0;
        prevBtn.addEventListener('click', () => stepModalRecord(-1));

        const counter = el('span', 'mr-mono', L.recordOf(m.index + 1, list.length));

        const nextBtn = el('button', 'btn btn-sm btn-outline-secondary', L.nextRec);
        nextBtn.type = 'button';
        nextBtn.disabled = m.index >= list.length - 1;
        nextBtn.addEventListener('click', () => stepModalRecord(1));

        nav.append(prevBtn, counter, nextBtn);
        dlg.appendChild(nav);
      }

      const body = el('div', 'mr-mst-modal__body');
      if (m.error) {
        body.appendChild(el('div', 'mr-mst-err', m.error));
      }

      const mkInput = (labelText, value, key, mono) => {
        const lbl = el('label', 'mr-mst-field');
        lbl.appendChild(el('span', 'mr-mst-field__lbl', labelText));
        const inp = el('input', 'form-control form-control-sm' + (mono ? ' mr-mono' : ''));
        inp.type = 'text';
        inp.value = value;
        inp.addEventListener('input', () => {
          m.draft[key] = inp.value;
        });
        lbl.appendChild(inp);
        return { lbl, inp };
      };

      const codeF = mkInput(L.fldCode, m.draft.code, 'code', true);
      const nameF = mkInput(L.fldName, m.draft.name, 'name', false);

      const descLbl = el('label', 'mr-mst-field');
      descLbl.appendChild(el('span', 'mr-mst-field__lbl', L.fldDesc));
      const descTa = el('textarea', 'form-control form-control-sm');
      descTa.rows = 3;
      descTa.value = m.draft.description;
      descTa.addEventListener('input', () => {
        m.draft.description = descTa.value;
      });
      descLbl.appendChild(descTa);

      const activeLbl = el('label', 'form-check');
      const activeChk = el('input', 'form-check-input');
      activeChk.type = 'checkbox';
      activeChk.checked = Boolean(m.draft.active);
      activeChk.addEventListener('change', () => {
        m.draft.active = activeChk.checked;
      });
      const activeTxt = el('span', 'form-check-label', L.fldActive);
      activeLbl.append(activeChk, activeTxt);

      body.append(codeF.lbl, nameF.lbl, descLbl, activeLbl);
      if (m.mode === 'edit') {
        body.appendChild(el('div', 'mr-mono', L.shortcutHint));
      }
      dlg.appendChild(body);

      const foot = el('div', 'mr-mst-modal__foot');
      const leftAct = el('div', 'mr-mst-actions');
      if (m.mode === 'edit') {
        const delBtn = el('button', 'btn btn-sm btn-outline-danger', L.delete);
        delBtn.type = 'button';
        delBtn.addEventListener('click', () => {
          if (!window.confirm(L.confirmDelete)) return;
          data[m.master] = data[m.master].filter((r) => r.id !== m.id);
          saveStore(data);
          shell.toast(L.deletedToast, 'warn');
          closeModal();
          render();
        });
        leftAct.appendChild(delBtn);
      }

      const rightAct = el('div', 'mr-mst-actions');
      const cancelBtn = el('button', 'btn btn-sm btn-outline-secondary', L.cancel);
      cancelBtn.type = 'button';
      cancelBtn.addEventListener('click', closeModal);

      const saveBtn = el('button', 'btn btn-sm btn-primary', L.save);
      saveBtn.type = 'button';
      saveBtn.addEventListener('click', () => {
        const checked = validateDraft(m.master, m.draft, m.mode === 'edit' ? m.id : null);
        if (checked.error) {
          m.error = checked.error;
          renderModal();
          return;
        }
        if (m.mode === 'new') {
          const newRec = Object.assign(
            {
              id: m.master.slice(0, 2) + '-' + Date.now().toString(36),
            },
            m.master === 'consoles' ? { parentId: 'ct-game' } : {},
            m.master === 'contentTypes' ? { childMaster: null } : {},
            checked,
          );
          data[m.master].push(newRec);
        } else {
          const arr = data[m.master];
          const idx = arr.findIndex((r) => r.id === m.id);
          if (idx !== -1) arr[idx] = Object.assign({}, arr[idx], checked);
        }
        saveStore(data);
        shell.toast(L.savedToast);
        if (m.mode === 'new') {
          closeModal();
        } else {
          m.error = '';
          renderModal();
        }
        render();
      });

      rightAct.append(cancelBtn, saveBtn);
      foot.append(leftAct, rightAct);
      dlg.appendChild(foot);
      backdrop.appendChild(dlg);
      document.body.appendChild(backdrop);
      codeF.inp.focus();
    }

    document.addEventListener('keydown', (ev) => {
      if (!state.modal) return;
      if (ev.key === 'Escape') {
        ev.preventDefault();
        closeModal();
      } else if (ev.altKey && ev.key === 'ArrowLeft') {
        ev.preventDefault();
        stepModalRecord(-1);
      } else if (ev.altKey && ev.key === 'ArrowRight') {
        ev.preventDefault();
        stepModalRecord(1);
      }
    });


    return { openModal, closeModal, stepModalRecord, renderModal };
  };
})();
