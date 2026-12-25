/* MovieRecord Prototype Studio — Libraries main view & lifecycle */
(function () {
  'use strict';
  const LIB = (window.__MR_LIBRARIES__ = window.__MR_LIBRARIES__ || {});
  const {
    CONTENT_TYPES,
    ALL_MEDIA_TYPES,
    TXT,
    state,
    loadAccessGroups,
    loadSidecarExtensions,
    computeFileCounts,
    normalizePathForMatch,
    computeFolderEntryCounts,
    loadViewMode,
    saveViewMode,
    normPath,
    canonicalType,
    saveLibs,
    getStore,
    formatBytes,
    evaluateLibrary,
    ensureInitialized,
    profileLabel,
    getPendingProposalsCount,
  } = LIB;

  function navigateToLibrary(libId, main) {
    if (state.activeLibraryId !== (libId || null)) {
      state.detailTab = 'origins';
    }
    state.activeLibraryId = libId || null;
    state.inspectorLibId = libId || null;
    try {
      const url = new URL(window.location.href);
      if (libId) url.searchParams.set('library', libId);
      else url.searchParams.delete('library');
      window.history.replaceState({}, '', url.toString());
    } catch (_e) {
      // ignore history errors
    }
    render(main);
  }


  function render(main) {
    const shell = window.MovieRecordShell;
    const prefs = shell.prefs.get();
    const lang = prefs.language;
    const l = TXT[lang] || TXT.es;
    const isAdmin = prefs.role === 'admin';

    main.textContent = '';

    const activeLibForBc = state.activeLibraryId
      ? state.libs.find((x) => x.id === state.activeLibraryId)
      : null;
    const tabLabelMap = {
      origins: l.tabOrigins,
      inspector: l.tabInspector,
      proposals: l.tabProposals,
      collections: l.tabCollections,
    };
    if (shell && typeof shell.setBreadcrumb === 'function') {
      const bcItems = [
        { label: l.crumbHome, href: 'panel.html' },
        activeLibForBc ? { label: l.crumb, href: 'libraries.html' } : { label: l.crumb },
      ];
      if (activeLibForBc) {
        bcItems.push({
          label: activeLibForBc.name,
          href: 'libraries.html?library=' + encodeURIComponent(activeLibForBc.id),
        });
        bcItems.push({ label: tabLabelMap[state.detailTab] || l.tabOrigins });
      }
      shell.setBreadcrumb(bcItems);
    }

    // Header
    const head = document.createElement('div');
    head.className = 'mr-page-head';
    const hLeft = document.createElement('div');
    const h1 = document.createElement('h1');
    h1.className = 'mr-page-head__title';
    h1.textContent = activeLibForBc ? activeLibForBc.name : l.title;
    const sub = document.createElement('p');
    sub.className = 'mr-page-head__sub';
    sub.textContent = activeLibForBc ? activeLibForBc.desc : l.sub;
    hLeft.append(h1, sub);

    const hRight = document.createElement('div');
    hRight.className = 'mr-page-head__actions d-flex flex-wrap align-items-center gap-2';
    if (!isAdmin) {
      const roBadge = document.createElement('span');
      roBadge.className = 'mr-lib-pill mr-lib-pill--info';
      roBadge.textContent = l.readOnlyBadge;
      hRight.appendChild(roBadge);
    }
    if (activeLibForBc) {
      const profBadge = document.createElement('span');
      profBadge.className = 'mr-lib-pill mr-lib-pill--info mr-mono';
      profBadge.textContent = profileLabel(activeLibForBc.catalogProfile, l);
      const revBadge = document.createElement('span');
      revBadge.className = 'mr-lib-pill mr-mono';
      revBadge.textContent = l.revLbl + ' #' + activeLibForBc.revision;
      hRight.append(profBadge, revBadge);
      if (isAdmin) {
        const editMetaBtn = document.createElement('button');
        editMetaBtn.type = 'button';
        editMetaBtn.className = 'btn btn-sm btn-outline-primary';
        editMetaBtn.textContent = l.editMeta;
        editMetaBtn.addEventListener('click', () => {
          LIB.openModal(
            {
              kind: 'edit-lib',
              libId: activeLibForBc.id,
              draft: {
                name: activeLibForBc.name,
                desc: activeLibForBc.desc,
                catalogProfile: activeLibForBc.catalogProfile || 'movies',
              },
            },
            main,
            editMetaBtn,
          );
        });
        hRight.appendChild(editMetaBtn);
      }
      const backBtn = document.createElement('button');
      backBtn.type = 'button';
      backBtn.className = 'btn btn-sm btn-outline-secondary';
      backBtn.textContent = l.backToLibs;
      backBtn.addEventListener('click', () => {
        navigateToLibrary(null, main);
      });
      hRight.appendChild(backBtn);
    }
    head.append(hLeft, hRight);
    main.appendChild(head);

    if (!isAdmin) {
      const roNote = document.createElement('div');
      roNote.className = 'alert alert-info py-2 px-3 small mb-0';
      roNote.textContent = l.readOnlyNote;
      main.appendChild(roNote);
    }

    // Link banner to personal materialized Collections
    const colBanner = document.createElement('div');
    colBanner.className =
      'mr-lib-card d-flex flex-wrap align-items-center justify-content-between gap-2';
    const colInfo = document.createElement('div');
    const colTitle = document.createElement('strong');
    colTitle.textContent = l.collectionsLinkTitle;
    const colSub = document.createElement('p');
    colSub.className = 'small text-body-secondary mb-0';
    colSub.textContent = l.collectionsLinkSub;
    colInfo.append(colTitle, colSub);
    const colCta = document.createElement('a');
    colCta.className = 'btn btn-sm btn-outline-primary';
    colCta.href = 'collections.html';
    colCta.textContent = l.collectionsLinkCta;
    colBanner.append(colInfo, colCta);
    main.appendChild(colBanner);

    // Active Library Detail / Inspector view (navigated into from table row or card click)
    if (state.activeLibraryId) {
      const activeLib = state.libs.find((x) => x.id === state.activeLibraryId);
      if (activeLib) {
        state.inspectorLibId = activeLib.id;

        // 4-tab bar inside Library Detail
        const pendingPropCount = getPendingProposalsCount(activeLib.id);
        const dTabs = document.createElement('div');
        dTabs.className = 'nav nav-tabs';
        dTabs.setAttribute('role', 'tablist');
        [
          ['origins', l.tabOrigins, 0],
          ['inspector', l.tabInspector, 0],
          ['proposals', l.tabProposals, pendingPropCount],
          ['collections', l.tabCollections, 0],
        ].forEach(([tid, tlabel, badgeCount]) => {
          const tb = document.createElement('button');
          tb.type = 'button';
          tb.className = 'nav-link d-inline-flex align-items-center gap-1' + (state.detailTab === tid ? ' active' : '');
          tb.setAttribute('role', 'tab');
          tb.setAttribute('aria-selected', String(state.detailTab === tid));
          tb.appendChild(document.createTextNode(tlabel));
          if (badgeCount > 0) {
            const b = document.createElement('span');
            b.className = 'mr-lib-pill mr-lib-pill--warn mr-mono';
            b.textContent = String(badgeCount);
            tb.appendChild(b);
          }
          tb.addEventListener('click', () => {
            state.detailTab = tid;
            render(main);
          });
          dTabs.appendChild(tb);
        });
        main.appendChild(dTabs);

        if (state.detailTab === 'origins') {
          const originsCard = document.createElement('section');
          originsCard.className = 'mr-lib-card';
          const oHead = document.createElement('div');
          oHead.className = 'mr-lib-card__head';
          const oTitleWrap = document.createElement('div');
          const oTitle = document.createElement('h2');
          oTitle.className = 'mr-lib-card__title';
          oTitle.textContent = l.originsTitle;
          const oSub = document.createElement('p');
          oSub.className = 'small text-body-secondary mb-0';
          oSub.textContent = l.originsSub;
          oTitleWrap.append(oTitle, oSub);
          const fCountBadge = document.createElement('span');
          fCountBadge.className = 'mr-lib-pill mr-mono';
          fCountBadge.textContent = l.selectedFoldersCount(activeLib.folders.length);
          oHead.append(oTitleWrap, fCountBadge);
          originsCard.appendChild(oHead);

          const fbHost = document.createElement('div');
          const explorerHost = document.createElement('div');
          originsCard.append(fbHost, explorerHost);

          const store = getStore();
          const tree = store && typeof store.getTree === 'function' ? store.getTree() : null;
          const units = store && typeof store.getUnits === 'function' ? store.getUnits() : [];
          let explorerInstance = null;

          const makeNodeFilter = (f) => {
            const q = String((f && f.query) || '')
              .trim()
              .toLowerCase();
            if (!q) return null;
            return (node) => {
              const name = String((node && node.name) || '').toLowerCase();
              const path = String((node && node.path) || '').toLowerCase();
              return name.includes(q) || path.includes(q);
            };
          };

          if (
            window.MovieRecordFilterBar &&
            typeof window.MovieRecordFilterBar.render === 'function'
          ) {
            window.MovieRecordFilterBar.render(fbHost, {
              idPrefix: 'mr-lib-origins',
              value: state.inspectorFilters,
              advancedOpen: false,
              units,
              searchPlaceholder: l.searchWorksPh,
              advancedLabel: l.advFiltersLbl,
              resetLabel: l.resetFiltersLbl,
              onChange: (nextFilters) => {
                state.inspectorFilters = nextFilters;
                if (explorerInstance && typeof explorerInstance.setFilter === 'function') {
                  explorerInstance.setFilter(makeNodeFilter(nextFilters));
                }
              },
            });
          }

          if (
            window.MovieRecordSelectableExplorer &&
            typeof window.MovieRecordSelectableExplorer.create === 'function' &&
            tree
          ) {
            explorerInstance = window.MovieRecordSelectableExplorer.create(explorerHost, {
              tree,
              stateKey: 'lib-detail-' + activeLib.id,
              allowFiles: true,
              readOnly: !isAdmin,
              selectedPaths: activeLib.folders.slice(),
              filterFn: makeNodeFilter(state.inspectorFilters),
              onChange: (paths) => {
                if (!isAdmin) return;
                activeLib.folders = Array.isArray(paths) ? paths.slice() : [];
                activeLib.rule = Object.assign({}, activeLib.rule, {
                  folders: activeLib.folders.slice(),
                });
                saveLibs(state.libs);
                fCountBadge.textContent = l.selectedFoldersCount(activeLib.folders.length);
              },
            });
          } else {
            const emptyTree = document.createElement('div');
            emptyTree.className = 'mr-lib-empty';
            emptyTree.textContent = l.allFolders;
            explorerHost.appendChild(emptyTree);
          }

          main.appendChild(originsCard);
        } else if (state.detailTab === 'inspector') {
          LIB.renderInspector(main, l);
        } else if (state.detailTab === 'proposals') {
          LIB.renderProposals(main, activeLib, l, isAdmin, main);
        } else {
          const colCard = document.createElement('section');
          colCard.className = 'mr-lib-card';
          const cHead = document.createElement('h2');
          cHead.className = 'mr-lib-card__title mb-2';
          cHead.textContent = 'Colecciones que usan esta biblioteca';
          colCard.appendChild(cHead);

          let allCols = [];
          try {
            const rawCols = window.localStorage.getItem('mr.proto.collections');
            if (rawCols) {
              const parsed = JSON.parse(rawCols);
              if (Array.isArray(parsed)) allCols = parsed;
            }
          } catch (_e) {
            // ignore
          }
          const visibleCols = isAdmin
            ? allCols
            : allCols.filter((c) => {
                const s = String(c.scope || c.visibility || 'mine').toLowerCase();
                return s === 'mine' || s === 'shared' || s === 'public';
              });
          const colHost = document.createElement('div');
          colCard.appendChild(colHost);
          if (
            window.MovieRecordDataGrid &&
            typeof window.MovieRecordDataGrid.create === 'function'
          ) {
            const colsDef = [
              { key: 'name', label: 'Colección' },
              {
                key: 'visibility',
                label: 'Ámbito',
                render: (r) => String(r.scope || r.visibility || 'mine').toUpperCase(),
              },
            ];
            if (isAdmin) {
              colsDef.push({
                key: 'owner',
                label: 'Propietario',
                render: (r) => String(r.owner || 'operador'),
              });
            }
            colsDef.push({
              key: 'revision',
              label: 'Rev.',
              align: 'end',
              mono: true,
              render: (r) => '#' + (r.revision || 1),
            });
            colsDef.push({
              key: 'actions',
              label: 'Acciones',
              sortable: false,
              render: (r) => {
                const wrap = document.createElement('div');
                wrap.className = 'd-inline-flex gap-1';
                if (window.MovieRecordIcons) {
                  wrap.append(
                    window.MovieRecordIcons.link({
                      icon: 'layers',
                      label: 'Abrir en Colecciones',
                      href: 'collections.html',
                    }),
                    window.MovieRecordIcons.link({
                      icon: 'externalLink',
                      label: 'Abrir en Visor',
                      variant: 'btn-outline-primary',
                      href: 'viewer.html?collection=' + encodeURIComponent(r.id),
                    }),
                  );
                }
                return wrap;
              },
            });
            window.MovieRecordDataGrid.create(colHost, {
              rows: visibleCols,
              pageSize: 10,
              showSearch: true,
              labels: { empty: 'No hay colecciones vinculadas visibles para tu rol.' },
              columns: colsDef,
            });
          }
          main.appendChild(colCard);
        }

        LIB.renderModal(main, l);
        return;
      } else {
        state.activeLibraryId = null;
      }
    }

    // Libraries toolbar & cards
    const libsCard = document.createElement('section');
    libsCard.className = 'mr-lib-card';

    const toolbar = document.createElement('div');
    toolbar.className = 'mr-lib-toolbar';
    const search = document.createElement('input');
    search.type = 'search';
    search.id = 'mr-lib-search';
    search.className = 'form-control form-control-sm mr-lib-search';
    search.placeholder = l.searchPlaceholder;
    search.value = state.search;
    search.addEventListener('input', () => {
      const start = search.selectionStart;
      const end = search.selectionEnd;
      state.search = search.value;
      render(main);
      const next = document.getElementById('mr-lib-search');
      if (next) {
        next.focus();
        try {
          if (typeof start === 'number' && typeof end === 'number') {
            next.setSelectionRange(start, end);
          }
        } catch (_e) {
          // ignore
        }
      }
    });

    toolbar.append(search);

    const viewToggle = document.createElement('div');
    viewToggle.className = 'btn-group btn-group-sm';
    viewToggle.setAttribute('role', 'group');
    [
      ['table', l.viewTable],
      ['cards', l.viewCards],
    ].forEach(([mode, label]) => {
      const vb = document.createElement('button');
      vb.type = 'button';
      vb.className =
        'btn btn-sm ' + (state.viewMode === mode ? 'btn-primary' : 'btn-outline-secondary');
      vb.setAttribute('aria-pressed', String(state.viewMode === mode));
      vb.textContent = label;
      vb.addEventListener('click', () => {
        state.viewMode = mode;
        saveViewMode(mode);
        render(main);
      });
      viewToggle.appendChild(vb);
    });
    toolbar.appendChild(viewToggle);

    if (isAdmin) {
      const createBtn = document.createElement('button');
      createBtn.type = 'button';
      createBtn.className = 'btn btn-sm btn-primary ms-auto';
      createBtn.textContent = l.createLib;
      createBtn.addEventListener('click', () => {
        LIB.openModal(
          {
            kind: 'create-lib',
            draft: {
              name: '',
              desc: '',
              catalogProfile: 'movies',
            },
          },
          main,
          createBtn,
        );
      });
      toolbar.appendChild(createBtn);
    }
    libsCard.appendChild(toolbar);

    const filteredLibs = state.libs.filter((lib) => {
      const q = state.search.trim().toLowerCase();
      return (
        !q ||
        lib.name.toLowerCase().includes(q) ||
        lib.desc.toLowerCase().includes(q) ||
        lib.id.toLowerCase().includes(q) ||
        profileLabel(lib.catalogProfile, l).toLowerCase().includes(q)
      );
    });

    if (!filteredLibs.length) {
      const empty = document.createElement('div');
      empty.className = 'mr-lib-empty';
      empty.textContent = l.emptyLibs;
      libsCard.appendChild(empty);
    } else if (
      state.viewMode === 'table' &&
      window.MovieRecordDataGrid &&
      typeof window.MovieRecordDataGrid.create === 'function'
    ) {
      const gridHost = document.createElement('div');
      libsCard.appendChild(gridHost);
      window.MovieRecordDataGrid.create(gridHost, {
        rows: filteredLibs.map((lib) => {
          const ev = evaluateLibrary(lib);
          return Object.assign({}, lib, { _count: ev.count, _bytes: ev.totalBytes });
        }),
        pageSize: 10,
        showSearch: false,
        sortKey: 'name',
        sortDir: 'asc',
        getRowId: (r) => r.id,
        labels: {
          empty: l.emptyLibs,
          rowsPerPage: l.rowsPerPage,
          prev: l.prev,
          next: l.next,
          pageOf: l.pageOf,
          showing: l.showingGrid,
        },
        onRowClick: (row) => {
          navigateToLibrary(row.id, main);
        },
        columns: [
          {
            key: 'name',
            label: l.colLibName,
            render: (r) => {
              const box = document.createElement('div');
              const strong = document.createElement('div');
              strong.className = 'fw-semibold';
              strong.textContent = r.name;
              const desc = document.createElement('div');
              desc.className = 'small text-body-secondary';
              desc.textContent = r.desc;
              box.append(strong, desc);
              return box;
            },
          },
          {
            key: 'catalogProfile',
            label: l.colLibProfile,
            render: (r) => {
              const p = document.createElement('span');
              p.className = 'mr-lib-pill mr-lib-pill--info mr-mono';
              p.textContent = profileLabel(r.catalogProfile, l);
              return p;
            },
          },
          {
            key: '_count',
            label: l.colLibItems,
            align: 'end',
            mono: true,
            sortValue: (r) => r._count || 0,
            render: (r) => String(r._count || 0),
          },
          {
            key: '_bytes',
            label: l.colLibSize,
            align: 'end',
            mono: true,
            sortValue: (r) => r._bytes || 0,
            render: (r) => formatBytes(r._bytes || 0),
          },
          {
            key: 'revision',
            label: l.colLibRev,
            align: 'end',
            mono: true,
            render: (r) => '#' + r.revision,
          },
          {
            key: 'actions',
            label: l.colLibActions,
            sortable: false,
            render: (r) => {
              const icons = window.MovieRecordIcons;
              const wrap = document.createElement('div');
              wrap.className = 'd-inline-flex align-items-center gap-1';
              const inspectBtn = icons.button({
                icon: 'layers',
                label: l.inspectBtn,
                variant: 'btn-outline-primary',
                onClick: () => {
                  navigateToLibrary(r.id, main);
                },
              });
              wrap.appendChild(inspectBtn);
              if (isAdmin) {
                const editBtn = icons.button({
                  icon: 'edit',
                  label: l.editLib,
                  variant: 'btn-outline-secondary',
                  onClick: () => {
                    const realLib = state.libs.find((x) => x.id === r.id);
                    if (!realLib) return;
                    LIB.openModal(
                      {
                        kind: 'edit-lib',
                        libId: realLib.id,
                        draft: {
                          name: realLib.name,
                          desc: realLib.desc,
                          catalogProfile: realLib.catalogProfile || 'movies',
                        },
                      },
                      main,
                      editBtn,
                    );
                  },
                });
                const delBtn = icons.button({
                  icon: 'trash',
                  label: l.deleteLib,
                  variant: 'btn-outline-danger',
                  onClick: () => {
                    LIB.openModal({ kind: 'confirm-delete', libId: r.id }, main, delBtn);
                  },
                });
                wrap.append(editBtn, delBtn);
              }
              return wrap;
            },
          },
        ],
      });
    } else {
      const grid = document.createElement('div');
      grid.className = 'mr-lib-grid';

      filteredLibs.forEach((lib) => {
        const evalRes = evaluateLibrary(lib);
        const item = document.createElement('article');
        item.className = 'mr-lib-item';
        item.style.cursor = 'pointer';
        item.addEventListener('click', (ev) => {
          if (ev.target && ev.target.closest('button, a')) return;
          navigateToLibrary(lib.id, main);
        });

        const top = document.createElement('div');
        top.className = 'mr-lib-item__head';
        const nm = document.createElement('span');
        nm.className = 'mr-lib-item__name';
        nm.textContent = lib.name;
        const pill = document.createElement('span');
        pill.className = 'mr-lib-pill mr-lib-pill--info mr-mono';
        pill.textContent = profileLabel(lib.catalogProfile, l);
        top.append(nm, pill);

        const desc = document.createElement('p');
        desc.className = 'mr-lib-item__desc';
        desc.textContent = lib.desc;

        // Summary pills: selected folders/files only (no mediaTypes / accessGroups ACLs)
        const summary = document.createElement('div');
        summary.className = 'mr-lib-rules-summary';
        const fPill = document.createElement('span');
        fPill.className = 'mr-lib-pill mr-mono';
        fPill.textContent = lib.folders.length
          ? lib.folders.length + ' ' + l.foldersLbl
          : l.allFolders;
        summary.appendChild(fPill);

        const metrics = document.createElement('div');
        metrics.className = 'mr-lib-metrics';
        const cPill = document.createElement('span');
        cPill.className = 'mr-lib-pill mr-lib-pill--accent';
        cPill.textContent = evalRes.count + ' ' + l.itemsLbl;
        const sPill = document.createElement('span');
        sPill.className = 'mr-lib-pill';
        sPill.textContent = formatBytes(evalRes.totalBytes);
        const rPill = document.createElement('span');
        rPill.className = 'mr-lib-pill mr-mono';
        rPill.textContent = l.revLbl + ' #' + lib.revision;
        metrics.append(cPill, sPill, rPill);

        const icons = window.MovieRecordIcons;
        const ctaRow = document.createElement('div');
        ctaRow.className = 'd-flex flex-wrap align-items-center gap-2';
        const isCurrent = state.inspectorLibId === lib.id;
        const inspectBtn = icons.button({
          icon: 'layers',
          label: isCurrent ? l.inspectingBadge : l.inspectBtn,
          variant: isCurrent ? 'btn-primary' : 'btn-outline-primary',
          onClick: () => {
            state.inspectorLibId = lib.id;
            render(main);
            const insp = document.getElementById('mr-lib-inspector');
            if (insp && typeof insp.scrollIntoView === 'function') {
              insp.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
          },
        });

        const exploreLink = icons.link({
          icon: 'externalLink',
          label: l.exploreViewer,
          variant: 'btn-outline-secondary',
          href:
            'viewer.html?library=' +
            encodeURIComponent(lib.id) +
            '&rev=' +
            encodeURIComponent(String(lib.revision)),
        });
        ctaRow.append(inspectBtn, exploreLink);

        item.append(top, desc, summary, metrics, ctaRow);

        if (isAdmin) {
          const acts = document.createElement('div');
          acts.className = 'mr-lib-actions';

          const editBtn = icons.button({
            icon: 'edit',
            label: l.editLib,
            variant: 'btn-outline-primary',
            onClick: () => {
              LIB.openModal(
                {
                  kind: 'edit-lib',
                  libId: lib.id,
                  draft: {
                    name: lib.name,
                    desc: lib.desc,
                    catalogProfile: lib.catalogProfile || 'movies',
                  },
                },
                main,
                editBtn,
              );
            },
          });

          const pubBtn = icons.button({
            icon: 'arrowUp',
            label: l.publishRev + ' #' + (lib.revision + 1),
            variant: 'btn-outline-success',
            onClick: () => LIB.publishLibrary(lib, l, main),
          });

          const rbBtn = icons.button({
            icon: 'refresh',
            label: l.rollbackRev,
            variant: 'btn-outline-secondary',
            disabled: lib.revision <= 1 && (!lib.history || !lib.history.length),
            onClick: () => LIB.rollbackLibrary(lib, l, main),
          });

          const delBtn = icons.button({
            icon: 'trash',
            label: l.deleteLib,
            variant: 'btn-outline-danger',
            onClick: () => {
              LIB.openModal({ kind: 'confirm-delete', libId: lib.id }, main, delBtn);
            },
          });

          acts.append(editBtn, pubBtn, rbBtn, delBtn);
          item.appendChild(acts);
        }

        grid.appendChild(item);
      });

      libsCard.appendChild(grid);
    }

    main.appendChild(libsCard);

    // Active modal
    LIB.renderModal(main, l);
  }

  document.addEventListener('DOMContentLoaded', async () => {
    const res = await window.MovieRecordShell.mountShell({ page: 'libraries' });
    if (window.MovieRecordCatalogStore && window.MovieRecordCatalogStore.ensureRuntimeLoaded) {
      await window.MovieRecordCatalogStore.ensureRuntimeLoaded();
    }
    ensureInitialized();
    try {
      const qLib = new URLSearchParams(window.location.search).get('library');
      if (qLib && state.libs.some((x) => x.id === qLib)) {
        state.activeLibraryId = qLib;
        state.inspectorLibId = qLib;
      }
    } catch (_e) {
      // ignore URL errors
    }
    render(res.main);

    document.addEventListener('keydown', (ev) => {
      if (ev.key === 'Escape' && state.modal) {
        ev.preventDefault();
        LIB.closeModal(res.main);
      }
    });
    document.addEventListener('mr:catalog-change', () => {
      ensureInitialized();
      render(res.main);
    });
    window.MovieRecordShell.prefs.subscribe(() => {
      state.groups = loadAccessGroups();
      render(res.main);
    });
  });

  LIB.navigateToLibrary = navigateToLibrary;
  LIB.render = render;
})();
