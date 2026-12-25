(function () {
  'use strict';
  const NS = (window.__MR_MASTERS__ = window.__MR_MASTERS__ || {});
  const { STORAGE_KEY, PAGE_SIZES, DEFAULT_DATA, TXT, cloneDefaults, loadStore, saveStore } = NS;

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = String(text);
    return node;
  }


  async function init() {
    const shell = window.MovieRecordShell;
    if (!shell) return;

    const { main } = await shell.mountShell('masters');
    let data = loadStore();

    function getL() {
      const lang = shell.prefs.get().language;
      return TXT[lang] || TXT.es;
    }

    function getRootMasters(L) {
      const list = [
        { key: 'consoles', label: L.tabConsoles, count: (data.consoles || []).length },
        {
          key: 'sidecarExtensions',
          label: L.tabSidecarExtensions,
          count: (data.sidecarExtensions || []).length,
        },
        { key: 'accessGroups', label: L.tabAccessGroups, count: (data.accessGroups || []).length },
      ];
      const lang = shell.prefs.get().language || 'es';
      list.sort((a, b) => a.label.localeCompare(b.label, lang));
      return list;
    }

    const state = {
      master: getRootMasters(getL())[0].key, // first alphabetically by default
      search: '',
      statusFilter: 'all', // 'all' | 'active' | 'inactive'
      sortKey: 'code',
      sortDir: 'asc',
      page: 1,
      pageSize: 10,
      inlineEditId: null,
      inlineDraft: null,
      modal: null, // { mode: 'edit'|'new', master, index, id, draft, error }
      lastTriggerEl: null,
    };

    function getFilteredSorted(masterKey) {
      const list = Array.isArray(data[masterKey]) ? data[masterKey].slice() : [];
      const q = state.search.trim().toLowerCase();
      const filtered = list.filter((rec) => {
        if (state.statusFilter === 'active' && !rec.active) return false;
        if (state.statusFilter === 'inactive' && rec.active) return false;
        if (!q) return true;
        return (
          String(rec.code || '')
            .toLowerCase()
            .includes(q) ||
          String(rec.name || '')
            .toLowerCase()
            .includes(q) ||
          String(rec.description || '')
            .toLowerCase()
            .includes(q)
        );
      });
      filtered.sort((a, b) => {
        const key = state.sortKey || 'code';
        let cmp = 0;
        if (key === 'active') {
          cmp = (a.active ? 1 : 0) - (b.active ? 1 : 0);
        } else {
          cmp = String(a[key] || '').localeCompare(String(b[key] || ''));
        }
        return state.sortDir === 'desc' ? -cmp : cmp;
      });
      return filtered;
    }

    function validateDraft(masterKey, draft, excludeId) {
      const L = getL();
      const code = String(draft.code || '')
        .trim()
        .toUpperCase();
      const name = String(draft.name || '').trim();
      if (!code || !name) return { error: L.requiredErr };
      const dup = (data[masterKey] || []).some(
        (r) => r.id !== excludeId && String(r.code || '').toUpperCase() === code,
      );
      if (dup) return { error: L.dupCodeErr };
      return {
        code,
        name,
        description: String(draft.description || '').trim(),
        active: Boolean(draft.active),
      };
    }

    function saveInline() {
      if (!state.inlineEditId || !state.inlineDraft) return;
      const checked = validateDraft(state.master, state.inlineDraft, state.inlineEditId);
      if (checked.error) {
        shell.toast(checked.error, 'error');
        return;
      }
      const list = data[state.master];
      const idx = list.findIndex((r) => r.id === state.inlineEditId);
      if (idx !== -1) {
        list[idx] = Object.assign({}, list[idx], checked);
        saveStore(data);
        shell.toast(getL().savedToast);
      }
      state.inlineEditId = null;
      state.inlineDraft = null;
      render();
    }


    const modalCtrl = NS.createModalController({
      el,
      state,
      getStore: () => data,
      getL,
      getFilteredSorted,
      validateDraft,
      saveStore,
      render: (a, b, c) => render(a, b, c),
      icons: window.MovieRecordIcons,
      modalRoot: document.body,
    });
    const { openModal, closeModal, stepModalRecord, renderModal } = modalCtrl;

    function switchMaster(nextMaster) {
      state.master = nextMaster;
      state.page = 1;
      state.search = '';
      state.statusFilter = 'all';
      state.inlineEditId = null;
      state.inlineDraft = null;
      render();
    }

    function renderBreadcrumbs(L) {
      const bc = el('nav', 'mr-breadcrumbs');
      bc.setAttribute('aria-label', 'Breadcrumb');

      bc.appendChild(el('span', '', L.adminGroup));
      bc.appendChild(el('span', '', '/'));

      const firstMaster = getRootMasters(L)[0].key;
      const rootBtn = el('button', 'mr-mst-crumb-btn', L.crumbRoot);
      rootBtn.type = 'button';
      rootBtn.addEventListener('click', () => switchMaster(firstMaster));
      bc.appendChild(rootBtn);
      bc.appendChild(el('span', '', '/'));

      const cur = getRootMasters(L).find((m) => m.key === state.master);
      bc.appendChild(el('span', '', cur ? cur.label : L.tabConsoles));
      return bc;
    }

    function renderTreeBreadcrumbs(L) {
      const bc = el('nav', 'mr-mst-tree-bc');
      bc.setAttribute('aria-label', L.rootMasterLabel);
      const cur = getRootMasters(L).find((m) => m.key === state.master);
      bc.appendChild(el('span', 'mr-mst-tree-bc__cur', cur ? cur.label : L.tabConsoles));
      return bc;
    }

    function render(restoreSearchFocus, selStart, selEnd) {
      const L = getL();
      const role = shell.prefs.get().role;
      main.textContent = '';

      main.appendChild(renderBreadcrumbs(L));

      const head = el('div', 'mr-page-head');
      const headText = el('div');
      headText.appendChild(el('h1', 'mr-page-head__title', L.title));
      headText.appendChild(el('p', 'mr-page-head__sub', L.sub));
      head.appendChild(headText);

      if (role === 'admin') {
        const actions = el('div', 'mr-page-head__actions');
        const resetBtn = el('button', 'btn btn-sm btn-outline-secondary', L.resetSeed);
        resetBtn.type = 'button';
        resetBtn.addEventListener('click', () => {
          data = cloneDefaults();
          saveStore(data);
          state.inlineEditId = null;
          state.inlineDraft = null;
          shell.toast(L.resetDone);
          render();
        });
        const newBtn = el('button', 'btn btn-sm btn-primary', L.newRecord);
        newBtn.type = 'button';
        newBtn.addEventListener('click', () => openModal('new', null, newBtn));
        actions.append(resetBtn, newBtn);
        head.appendChild(actions);
      }
      main.appendChild(head);

      if (role !== 'admin') {
        const guard = el('section', 'mr-mst-guard');
        guard.setAttribute('role', 'alert');
        guard.appendChild(el('h2', 'mr-mst-guard__title', L.guardTitle));
        guard.appendChild(el('p', '', L.guardDesc));
        const btnWrap = el('div');
        const swBtn = el('button', 'btn btn-sm btn-primary', L.switchAdmin);
        swBtn.type = 'button';
        swBtn.addEventListener('click', () => {
          shell.prefs.set({ role: 'admin' });
        });
        btnWrap.appendChild(swBtn);
        guard.appendChild(btnWrap);
        main.appendChild(guard);
        return;
      }

      // Root-master alphabetical selector dropdown
      const rootMasters = getRootMasters(L);
      if (!rootMasters.some((m) => m.key === state.master)) {
        state.master = rootMasters[0].key;
      }
      const selectorWrap = el('div', 'mr-mst-selector');
      const selLbl = el('label', 'mr-mst-selector__label', L.rootMasterLabel);
      selLbl.setAttribute('for', 'mr-mst-root-select');
      const rootSel = el('select', 'form-select form-select-sm mr-mst-selector__select');
      rootSel.id = 'mr-mst-root-select';
      rootMasters.forEach((m) => {
        const opt = document.createElement('option');
        opt.value = m.key;
        opt.textContent = m.label + ' (' + m.count + ')';
        if (state.master === m.key) opt.selected = true;
        rootSel.appendChild(opt);
      });
      rootSel.addEventListener('change', () => switchMaster(rootSel.value));
      selectorWrap.append(selLbl, rootSel);
      main.appendChild(selectorWrap);

      if (state.master === 'consoles') {
        main.appendChild(el('div', 'mr-mst-note', L.consolesNote));
      } else if (state.master === 'accessGroups') {
        main.appendChild(el('div', 'mr-mst-note', L.groupsNote));
      } else if (state.master === 'sidecarExtensions') {
        main.appendChild(el('div', 'mr-mst-note', L.sidecarNote));
      }

      // Toolbar: Search + Active/Inactive Filter
      const toolbar = el('div', 'mr-mst-toolbar');
      const search = el('input', 'form-control form-control-sm mr-mst-search');
      search.type = 'search';
      search.id = 'mr-mst-search-input';
      search.placeholder = L.searchPlaceholder;
      search.value = state.search;
      search.addEventListener('input', () => {
        state.search = search.value;
        state.page = 1;
        render(true, search.selectionStart, search.selectionEnd);
      });

      const statusSel = el('select', 'form-select form-select-sm');
      statusSel.style.width = 'auto';
      [
        ['all', L.filterAll],
        ['active', L.filterActive],
        ['inactive', L.filterInactive],
      ].forEach(([v, lbl]) => {
        const opt = document.createElement('option');
        opt.value = v;
        opt.textContent = lbl;
        if (state.statusFilter === v) opt.selected = true;
        statusSel.appendChild(opt);
      });
      statusSel.addEventListener('change', () => {
        state.statusFilter = statusSel.value;
        state.page = 1;
        render();
      });

      const filtered = getFilteredSorted(state.master);
      const total = filtered.length;
      const totalPages = Math.max(1, Math.ceil(total / state.pageSize));
      if (state.page > totalPages) state.page = totalPages;
      const startIdx = (state.page - 1) * state.pageSize;
      const slice = filtered.slice(startIdx, startIdx + state.pageSize);

      const meta = el(
        'span',
        'mr-dg__meta',
        total ? L.showing(startIdx + 1, Math.min(startIdx + state.pageSize, total), total) : '0',
      );
      toolbar.append(search, statusSel, meta);
      main.appendChild(toolbar);

      // Editable Data Grid (styled with shared data-grid.css classes)
      const wrap = el('div', 'mr-dg__wrap');
      const table = el('table', 'mr-dg__table');
      const thead = document.createElement('thead');
      const hrow = document.createElement('tr');

      const sortCols = [
        { key: 'code', label: L.colCode },
        { key: 'name', label: L.colName },
        { key: 'description', label: L.colDesc },
        { key: 'active', label: L.colStatus },
      ];
      sortCols.forEach((col) => {
        const th = document.createElement('th');
        const btn = el('button', 'mr-dg__sort-btn');
        btn.type = 'button';
        const arrow = state.sortKey === col.key ? (state.sortDir === 'asc' ? ' ▲' : ' ▼') : ' ↕';
        btn.textContent = col.label + arrow;
        btn.addEventListener('click', () => {
          if (state.sortKey === col.key) {
            state.sortDir = state.sortDir === 'asc' ? 'desc' : 'asc';
          } else {
            state.sortKey = col.key;
            state.sortDir = 'asc';
          }
          render();
        });
        th.appendChild(btn);
        hrow.appendChild(th);
      });
      if (state.master === 'contentTypes') {
        hrow.appendChild(el('th', '', L.colChild));
      }
      hrow.appendChild(el('th', '', L.colActions));
      thead.appendChild(hrow);
      table.appendChild(thead);

      const tbody = document.createElement('tbody');
      if (!slice.length) {
        const tr = document.createElement('tr');
        const td = el('td', 'mr-dg__empty', L.empty);
        td.colSpan = state.master === 'contentTypes' ? 6 : 5;
        tr.appendChild(td);
        tbody.appendChild(tr);
      } else {
        slice.forEach((rec) => {
          const isEditing = state.inlineEditId === rec.id;
          const tr = document.createElement('tr');
          if (isEditing) {
            tr.className = 'mr-mst-inline-row';
            const d = state.inlineDraft;

            const tdCode = document.createElement('td');
            const iCode = el('input', 'form-control form-control-sm mr-mono');
            iCode.type = 'text';
            iCode.dataset.inlineField = 'code';
            iCode.value = d.code;
            iCode.style.minWidth = '88px';
            iCode.addEventListener('input', () => (d.code = iCode.value));
            tdCode.appendChild(iCode);

            const tdName = document.createElement('td');
            const iName = el('input', 'form-control form-control-sm');
            iName.type = 'text';
            iName.dataset.inlineField = 'name';
            iName.value = d.name;
            iName.style.minWidth = '130px';
            iName.addEventListener('input', () => (d.name = iName.value));
            tdName.appendChild(iName);

            const tdDesc = document.createElement('td');
            const iDesc = el('input', 'form-control form-control-sm');
            iDesc.type = 'text';
            iDesc.dataset.inlineField = 'description';
            iDesc.value = d.description;
            iDesc.style.minWidth = '180px';
            iDesc.addEventListener('input', () => (d.description = iDesc.value));
            tdDesc.appendChild(iDesc);

            const tdActive = document.createElement('td');
            const chk = el('input', 'form-check-input');
            chk.type = 'checkbox';
            chk.checked = Boolean(d.active);
            chk.setAttribute('aria-label', L.fldActive);
            chk.addEventListener('change', () => (d.active = chk.checked));
            tdActive.appendChild(chk);

            tr.append(tdCode, tdName, tdDesc, tdActive);
            if (state.master === 'contentTypes') {
              tr.appendChild(el('td', 'mr-mono', rec.childMaster ? 'consoles' : '—'));
            }
            const tdAct = document.createElement('td');
            const actWrap = el('div', 'mr-mst-actions');
            const icons = window.MovieRecordIcons;
            const saveBtn = icons.button({
              icon: 'check',
              label: L.save,
              variant: 'btn-primary',
              onClick: saveInline,
            });
            const cancelBtn = icons.button({
              icon: 'x',
              label: L.cancel,
              variant: 'btn-outline-secondary',
              onClick: () => {
                state.inlineEditId = null;
                state.inlineDraft = null;
                state.inlineFocusField = null;
                render();
              },
            });
            actWrap.append(saveBtn, cancelBtn);
            tdAct.appendChild(actWrap);
            tr.appendChild(tdAct);

            if (state.inlineFocusField) {
              const targetField = state.inlineFocusField;
              setTimeout(() => {
                const fEl =
                  targetField === 'code' ? iCode : targetField === 'description' ? iDesc : iName;
                if (fEl && typeof fEl.focus === 'function') fEl.focus();
              }, 0);
              state.inlineFocusField = null;
            }
          } else {
            tr.className = 'mr-mst-row';
            tr.addEventListener('click', () => openModal('edit', rec.id, tr));

            const startInline = (fieldKey) => (ev) => {
              ev.stopPropagation();
              state.inlineEditId = rec.id;
              state.inlineFocusField = fieldKey;
              state.inlineDraft = {
                code: rec.code || '',
                name: rec.name || '',
                description: rec.description || '',
                active: Boolean(rec.active),
              };
              render();
            };

            const tdCode = el('td', 'mr-mono mr-mst-editable', rec.code);
            tdCode.title = L.inlineEdit;
            tdCode.addEventListener('click', startInline('code'));
            const tdName = el('td', 'mr-mst-editable', rec.name);
            tdName.title = L.inlineEdit;
            tdName.addEventListener('click', startInline('name'));
            const tdDesc = el('td', 'mr-mst-editable', rec.description || '—');
            tdDesc.title = L.inlineEdit;
            tdDesc.addEventListener('click', startInline('description'));

            tr.append(tdCode, tdName, tdDesc);

            const tdStatus = document.createElement('td');
            tdStatus.appendChild(
              el(
                'span',
                'mr-mst-pill ' + (rec.active ? 'mr-mst-pill--ok' : 'mr-mst-pill--off'),
                rec.active ? L.active : L.inactive,
              ),
            );
            tr.appendChild(tdStatus);

            const icons = window.MovieRecordIcons;
            if (state.master === 'contentTypes') {
              const tdChild = document.createElement('td');
              if (rec.childMaster === 'consoles') {
                const cBtn = icons.button({
                  icon: 'folder',
                  label: L.childLinkBtn + ' (' + data.consoles.length + ')',
                  variant: 'btn-outline-primary',
                  onClick: () => switchMaster('consoles'),
                });
                tdChild.appendChild(cBtn);
              } else {
                tdChild.textContent = '—';
              }
              tr.appendChild(tdChild);
            }

            const tdAct = document.createElement('td');
            const actWrap = el('div', 'mr-mst-actions');
            const editBtn = icons.button({
              icon: 'edit',
              label: L.modalEdit,
              variant: 'btn-outline-secondary',
              onClick: () => openModal('edit', rec.id, editBtn),
            });
            const delBtn = icons.button({
              icon: 'trash',
              label: L.delete,
              variant: 'btn-outline-danger',
              onClick: () => {
                if (!window.confirm(L.confirmDelete)) return;
                data[state.master] = data[state.master].filter((r) => r.id !== rec.id);
                saveStore(data);
                shell.toast(L.deletedToast, 'warn');
                render();
              },
            });
            actWrap.append(editBtn, delBtn);
            tdAct.appendChild(actWrap);
            tr.appendChild(tdAct);
          }
          tbody.appendChild(tr);
        });
      }
      table.appendChild(tbody);
      wrap.appendChild(table);
      main.appendChild(wrap);

      // Pagination footer (10 / 25 / 50 / 100)
      const footer = el('div', 'mr-dg__footer');
      const sizeWrap = el('label', 'mr-dg__pagesize');
      sizeWrap.appendChild(document.createTextNode(L.rowsPerPage));
      const sizeSel = el('select', 'form-select form-select-sm');
      PAGE_SIZES.forEach((n) => {
        const opt = document.createElement('option');
        opt.value = String(n);
        opt.textContent = String(n);
        if (state.pageSize === n) opt.selected = true;
        sizeSel.appendChild(opt);
      });
      sizeSel.addEventListener('change', () => {
        state.pageSize = Number(sizeSel.value) || 10;
        state.page = 1;
        render();
      });
      sizeWrap.appendChild(sizeSel);

      const pager = el('div', 'mr-dg__pager');
      const prevBtn = el('button', 'btn btn-sm btn-outline-secondary', L.prev);
      prevBtn.type = 'button';
      prevBtn.disabled = state.page <= 1;
      prevBtn.addEventListener('click', () => {
        state.page -= 1;
        render();
      });
      const pageInfo = el('span', '', L.pageOf(state.page, totalPages));
      const nextBtn = el('button', 'btn btn-sm btn-outline-secondary', L.next);
      nextBtn.type = 'button';
      nextBtn.disabled = state.page >= totalPages;
      nextBtn.addEventListener('click', () => {
        state.page += 1;
        render();
      });
      pager.append(prevBtn, pageInfo, nextBtn);
      footer.append(sizeWrap, pager);
      main.appendChild(footer);

      if (restoreSearchFocus) {
        const inp = document.getElementById('mr-mst-search-input');
        if (inp) {
          inp.focus();
          try {
            if (typeof selStart === 'number' && typeof selEnd === 'number') {
              inp.setSelectionRange(selStart, selEnd);
            }
          } catch (_e) {
            // ignore
          }
        }
      }
    }

    shell.prefs.subscribe(() => render());
    render();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
