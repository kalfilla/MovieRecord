/* MovieRecord Prototype Studio — Libraries access groups & inspector detail */
(function () {
  'use strict';
  const LIB = (window.__MR_LIBRARIES__ = window.__MR_LIBRARIES__ || {});
  const {
    state,
    getStore,
    formatBytes,
    evaluateLibrary,
    applyInspectorFilters,
    collectPersonOptions,
    getProposalsForLib,
    getPendingProposalsCount,
    approveProposal,
    rejectProposal,
    approveAllProposals,
  } = LIB;

  function renderAccessGroupsSection(parent, l, isAdmin, main) {
    const card = document.createElement('section');
    card.className = 'mr-lib-card';
    const head = document.createElement('div');
    head.className = 'mr-lib-card__head';
    const h = document.createElement('h2');
    h.className = 'mr-lib-card__title';
    h.textContent = l.groupsTitle;
    head.appendChild(h);
    if (isAdmin) {
      const mLink = document.createElement('a');
      mLink.className = 'mr-lib-link';
      mLink.href = 'masters.html';
      mLink.textContent = l.manageMastersLink;
      head.appendChild(mLink);
    }
    const sub = document.createElement('p');
    sub.className = 'small text-body-secondary mb-0';
    sub.textContent = l.groupsSub;

    const wrap = document.createElement('div');
    wrap.className = 'mr-dg__wrap';
    const table = document.createElement('table');
    table.className = 'mr-dg__table';
    const thead = document.createElement('thead');
    const hr = document.createElement('tr');
    const thG = document.createElement('th');
    thG.textContent = l.colGroup;
    hr.appendChild(thG);
    state.libs.forEach((lib) => {
      const th = document.createElement('th');
      th.textContent = lib.name;
      hr.appendChild(th);
    });
    thead.appendChild(hr);

    const tbody = document.createElement('tbody');
    state.groups.forEach((gName) => {
      const tr = document.createElement('tr');
      const tdG = document.createElement('td');
      tdG.className = 'mr-mono fw-semibold';
      tdG.textContent = gName;
      tr.appendChild(tdG);

      state.libs.forEach((lib) => {
        const td = document.createElement('td');
        const has = Array.isArray(lib.accessGroups) && lib.accessGroups.includes(gName);
        if (isAdmin) {
          const cb = document.createElement('input');
          cb.type = 'checkbox';
          cb.className = 'form-check-input';
          cb.checked = has;
          cb.setAttribute('aria-label', gName + ' · ' + lib.name);
          cb.addEventListener('change', () => {
            if (!Array.isArray(lib.accessGroups)) lib.accessGroups = [];
            if (cb.checked && !lib.accessGroups.includes(gName)) lib.accessGroups.push(gName);
            if (!cb.checked) lib.accessGroups = lib.accessGroups.filter((g) => g !== gName);
            saveLibs(state.libs);
            LIB.render(main);
          });
          td.appendChild(cb);
        } else {
          const badge = document.createElement('span');
          badge.className = has ? 'mr-lib-pill mr-lib-pill--ok' : 'mr-lib-pill';
          badge.textContent = has ? l.grantedLbl : l.deniedLbl;
          td.appendChild(badge);
        }
        tr.appendChild(td);
      });
      tbody.appendChild(tr);
    });
    table.append(thead, tbody);
    wrap.appendChild(table);
    card.append(head, sub, wrap);
    parent.appendChild(card);
  }

  function renderInspector(parent, l) {
    const activeLib = state.libs.find((x) => x.id === state.inspectorLibId) || state.libs[0];
    if (!activeLib) return;

    const card = document.createElement('section');
    card.className = 'mr-lib-card';
    card.id = 'mr-lib-inspector';

    const head = document.createElement('div');
    head.className = 'mr-lib-card__head';
    const hLeft = document.createElement('div');
    const h = document.createElement('h2');
    h.className = 'mr-lib-card__title';
    h.textContent = l.inspectorTitle + ' · ' + activeLib.name;
    const sub = document.createElement('p');
    sub.className = 'small text-body-secondary mb-0';
    sub.textContent = l.inspectorSub;
    hLeft.append(h, sub);

    const hRight = document.createElement('div');
    hRight.className = 'd-flex flex-wrap align-items-center gap-2';
    const selLbl = document.createElement('label');
    selLbl.className = 'small text-body-secondary mb-0';
    selLbl.htmlFor = 'mr-inspector-lib-sel';
    selLbl.textContent = l.inspectorLibLbl;
    const sel = document.createElement('select');
    sel.id = 'mr-inspector-lib-sel';
    sel.className = 'form-select form-select-sm';
    sel.style.minWidth = '180px';
    state.libs.forEach((lib) => {
      const o = document.createElement('option');
      o.value = lib.id;
      o.textContent = lib.name;
      if (lib.id === activeLib.id) o.selected = true;
      sel.appendChild(o);
    });
    const openAll = document.createElement('a');
    openAll.className = 'mr-lib-cta';
    openAll.href = 'viewer.html?library=' + encodeURIComponent(activeLib.id);
    openAll.textContent = l.inspectorOpenViewer;
    if (!state.activeLibraryId) {
      hRight.append(selLbl, sel);
    }
    hRight.append(openAll);
    head.append(hLeft, hRight);
    card.appendChild(head);

    const fbHost = document.createElement('div');
    const stats = document.createElement('div');
    stats.className = 'mr-mono small text-body-secondary';
    const gridHost = document.createElement('div');
    card.append(fbHost, stats, gridHost);
    parent.appendChild(card);

    const baseWorks = evaluateLibrary(activeLib).works;

    function updateGrid() {
      const filtered = applyInspectorFilters(baseWorks, state.inspectorFilters);
      stats.textContent = l.inspectorCount(filtered.length, baseWorks.length);
      gridHost.textContent = '';

      if (window.MovieRecordDataGrid && typeof window.MovieRecordDataGrid.create === 'function') {
        window.MovieRecordDataGrid.create(gridHost, {
          rows: filtered,
          pageSize: 10,
          showSearch: false,
          sortKey: 'title',
          sortDir: 'asc',
          getRowId: (r) => r.id,
          labels: {
            empty: l.inspectorEmpty,
            rowsPerPage: l.rowsPerPage,
            prev: l.prev,
            next: l.next,
            pageOf: l.pageOf,
            showing: l.showingGrid,
          },
          onRowClick: (row) => {
            const fromHref = 'libraries.html?library=' + encodeURIComponent(activeLib.id);
            if (
              window.MovieRecordPreviewDrawer &&
              typeof window.MovieRecordPreviewDrawer.open === 'function'
            ) {
              window.MovieRecordPreviewDrawer.open(row, { from: fromHref });
            } else {
              window.location.href =
                'viewer-detail.html?item=' +
                encodeURIComponent(row.id) +
                '&from=' +
                encodeURIComponent(fromHref);
            }
          },
          columns: [
            { key: 'title', label: l.colTitle },
            { key: 'year', label: l.colYear, align: 'end', mono: true },
            { key: 'resolution', label: l.colRes, mono: true, render: (r) => r.resolution || '—' },
            {
              key: 'size',
              label: l.colSize,
              align: 'end',
              mono: true,
              sortValue: (r) => Number(r.size) || 0,
              render: (r) => formatBytes(r.size),
            },
            {
              key: 'action',
              label: l.colAction,
              sortable: false,
              render: (r) => {
                const icons = window.MovieRecordIcons;
                const wrap = document.createElement('div');
                wrap.className = 'd-inline-flex align-items-center gap-1';
                const fromHref = 'libraries.html?library=' + encodeURIComponent(activeLib.id);
                const previewBtn = icons.button({
                  icon: 'eye',
                  label: l.viewInViewer,
                  variant: 'btn-outline-secondary',
                  onClick: () => {
                    if (
                      window.MovieRecordPreviewDrawer &&
                      typeof window.MovieRecordPreviewDrawer.open === 'function'
                    ) {
                      window.MovieRecordPreviewDrawer.open(r, { from: fromHref });
                    }
                  },
                });
                const openLink = icons.link({
                  icon: 'externalLink',
                  label: l.inspectorOpenViewer,
                  variant: 'btn-outline-secondary',
                  href:
                    'viewer-detail.html?item=' +
                    encodeURIComponent(r.id) +
                    '&from=' +
                    encodeURIComponent(fromHref),
                });
                openLink.addEventListener('click', (ev) => ev.stopPropagation());
                wrap.append(previewBtn, openLink);
                return wrap;
              },
            },
          ],
        });
      }
    }

    const store = getStore();
    const units = store && typeof store.getUnits === 'function' ? store.getUnits() : [];
    const personOpts =
      typeof collectPersonOptions === 'function'
        ? collectPersonOptions(baseWorks)
        : { castOptions: [], directorOptions: [] };
    if (window.MovieRecordFilterBar && typeof window.MovieRecordFilterBar.render === 'function') {
      window.MovieRecordFilterBar.render(fbHost, {
        mode: 'library',
        idPrefix: 'mr-lib-insp',
        value: state.inspectorFilters,
        advancedOpen: state.inspectorAdvOpen,
        units,
        castOptions: personOpts.castOptions,
        directorOptions: personOpts.directorOptions,
        searchPlaceholder: l.searchWorksPh,
        advancedLabel: l.advFiltersLbl,
        resetLabel: l.resetFiltersLbl,
        onToggleAdvanced: (open) => {
          state.inspectorAdvOpen = open;
        },
        onChange: (nextFilters, advOpen) => {
          state.inspectorFilters = nextFilters;
          if (typeof advOpen === 'boolean') state.inspectorAdvOpen = advOpen;
          updateGrid();
        },
      });
    }

    sel.addEventListener('change', () => {
      state.inspectorLibId = sel.value;
      LIB.render(document.getElementById('main-content'));
    });

    updateGrid();
  }


  function renderProposals(parent, activeLib, l, isAdmin, main) {
    const shell = window.MovieRecordShell;
    const proposals = getProposalsForLib(activeLib.id);
    const pendingCount = getPendingProposalsCount(activeLib.id);

    const card = document.createElement('section');
    card.className = 'mr-lib-card';
    card.id = 'mr-lib-proposals';

    const head = document.createElement('div');
    head.className = 'mr-lib-card__head';
    const hLeft = document.createElement('div');
    const h = document.createElement('h2');
    h.className = 'mr-lib-card__title';
    h.textContent = l.proposalsTitle + ' · ' + activeLib.name;
    const sub = document.createElement('p');
    sub.className = 'small text-body-secondary mb-0';
    sub.textContent = l.proposalsSub;
    hLeft.append(h, sub);

    const hRight = document.createElement('div');
    hRight.className = 'd-flex flex-wrap align-items-center gap-2';
    const pendingBadge = document.createElement('span');
    pendingBadge.className =
      'mr-lib-pill mr-mono ' + (pendingCount > 0 ? 'mr-lib-pill--warn' : 'mr-lib-pill--ok');
    pendingBadge.textContent = pendingCount + ' ' + l.statusPending.toLowerCase();
    hRight.appendChild(pendingBadge);

    if (isAdmin && pendingCount > 0) {
      const bulkBtn = document.createElement('button');
      bulkBtn.type = 'button';
      bulkBtn.className = 'btn btn-sm btn-success';
      bulkBtn.textContent = l.approveAllBtn + ' (' + pendingCount + ')';
      bulkBtn.addEventListener('click', () => {
        const n = approveAllProposals(activeLib.id);
        if (shell && shell.toast) shell.toast(l.toastApprovedAll + n, '');
        LIB.render(main);
      });
      hRight.appendChild(bulkBtn);
    }
    head.append(hLeft, hRight);
    card.appendChild(head);

    if (!proposals.length) {
      const empty = document.createElement('div');
      empty.className = 'mr-lib-empty';
      empty.textContent = l.proposalsEmpty;
      card.appendChild(empty);
      parent.appendChild(card);
      return;
    }

    const list = document.createElement('div');
    list.className = 'mr-lib-proposals-list';

    proposals.forEach((p) => {
      const row = document.createElement('article');
      row.className = 'mr-lib-proposal-row mr-lib-proposal-row--' + p.status;

      const info = document.createElement('div');
      info.className = 'mr-lib-proposal-row__info';
      const titleLine = document.createElement('div');
      titleLine.className = 'd-flex flex-wrap align-items-center gap-2';
      const tEl = document.createElement('strong');
      tEl.textContent = p.title;
      const srcPill = document.createElement('span');
      srcPill.className = 'mr-lib-pill mr-lib-pill--info mr-mono';
      srcPill.textContent = p.source === 'sidecar' ? l.sourceSidecar : l.sourcePublicDb;
      const confPill = document.createElement('span');
      confPill.className = 'mr-lib-pill mr-mono';
      confPill.textContent = (p.confidence || 0) + '%';
      const stPill = document.createElement('span');
      stPill.className =
        'mr-lib-pill ' +
        (p.status === 'approved'
          ? 'mr-lib-pill--ok'
          : p.status === 'rejected'
            ? 'mr-lib-pill--err'
            : 'mr-lib-pill--warn');
      stPill.textContent =
        p.status === 'approved'
          ? l.statusApproved
          : p.status === 'rejected'
            ? l.statusRejected
            : l.statusPending;
      titleLine.append(tEl, srcPill, confPill, stPill);

      const metaLine = document.createElement('div');
      metaLine.className = 'mr-mono small text-body-secondary';
      metaLine.textContent =
        (p.resolution ? p.resolution + ' · ' : '') + formatBytes(p.size) + ' · ' + p.path;

      info.append(titleLine, metaLine);
      row.appendChild(info);

      if (isAdmin && p.status === 'pending') {
        const acts = document.createElement('div');
        acts.className = 'mr-lib-proposal-row__actions';

        const okBtn = document.createElement('button');
        okBtn.type = 'button';
        okBtn.className = 'btn btn-sm btn-outline-success';
        okBtn.textContent = l.approveBtn;
        okBtn.addEventListener('click', () => {
          approveProposal(p.id);
          if (shell && shell.toast) shell.toast(l.toastApproved + p.title, '');
          LIB.render(main);
        });

        const rejBtn = document.createElement('button');
        rejBtn.type = 'button';
        rejBtn.className = 'btn btn-sm btn-outline-danger';
        rejBtn.textContent = l.rejectBtn;
        rejBtn.addEventListener('click', () => {
          rejectProposal(p.id);
          if (shell && shell.toast) shell.toast(l.toastRejected + p.title, 'warn');
          LIB.render(main);
        });

        acts.append(okBtn, rejBtn);
        row.appendChild(acts);
      }

      list.appendChild(row);
    });

    card.appendChild(list);
    parent.appendChild(card);
  }

  LIB.renderAccessGroupsSection = renderAccessGroupsSection;
  LIB.renderInspector = renderInspector;
  LIB.renderProposals = renderProposals;
})();
