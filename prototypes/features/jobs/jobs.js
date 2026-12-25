/* MovieRecord Prototype Studio — Jobs main queue & lifecycle */
(function () {
  'use strict';
  const J = (window.__MR_JOBS__ = window.__MR_JOBS__ || {});

  function startTicker(main) {
    if (J.state.timerHandle) return;
    J.state.timerHandle = window.setInterval(() => {
      const shell = window.MovieRecordShell;
      const list = shell.jobs.list();
      let changed = false;
      J.state.isInternalTick = true;
      try {
        list.forEach((job) => {
          if (job.status !== 'running') return;
          const nextPct = Math.min(100, (Number(job.progress) || 0) + 2);
          const nextStage = Math.min(4, Math.floor((nextPct / 100) * 5));
          const total = Number(job.itemsTotal) || 100;
          const nextDone = Math.round((nextPct / 100) * total);
          const patch = {
            progress: nextPct,
            stage: nextStage,
            itemsDone: nextDone,
          };
          if (Array.isArray(job.unitProgress) && job.unitProgress.length) {
            patch.unitProgress = job.unitProgress.map((up, idx) => {
              const step = 2 + (idx % 2);
              const uPct = nextPct >= 100 ? 100 : Math.min(100, (Number(up.progress) || 0) + step);
              const uTot = Number(up.itemsTotal) || 200;
              return Object.assign({}, up, {
                progress: uPct,
                itemsDone: Math.round((uPct / 100) * uTot),
                status: uPct >= 100 ? 'done' : 'running',
              });
            });
          }
          if (Array.isArray(job.movePairs) && job.movePairs.length) {
            const phaseIdx = Math.min(
              J.MOVE_PHASES.length - 1,
              Math.max(0, Math.floor((nextPct / 100) * J.MOVE_PHASES.length)),
            );
            patch.movePairs = job.movePairs.map((mp, idx) => {
              const step = 2 + (idx % 2);
              const mPct = nextPct >= 100 ? 100 : Math.min(100, (Number(mp.progress) || 0) + step);
              const mPhaseIdx = Math.min(
                J.MOVE_PHASES.length - 1,
                Math.max(0, Math.floor((mPct / 100) * J.MOVE_PHASES.length)),
              );
              return Object.assign({}, mp, {
                progress: mPct,
                phase: mPct >= 100 ? J.MOVE_PHASES[J.MOVE_PHASES.length - 1] : J.MOVE_PHASES[mPhaseIdx] || J.MOVE_PHASES[phaseIdx],
                status: mPct >= 100 ? 'done' : 'running',
              });
            });
          }
          if (nextPct >= 100) {
            patch.status = 'done';
            patch.stage = 4;
            patch.leaseOwner =
              'completed (' +
              String(job.leaseOwner || 'fence #420').replace(/runner-\d+\s*\(|\)/g, '') +
              ')';
            patch.logs = (job.logs || []).concat([
              '[' + J.nowTime() + '] INFO  Atomic publish pointer complete — 100%',
            ]);
          } else if (nextPct % 20 === 0) {
            patch.logs = (job.logs || []).concat([
              '[' +
                J.nowTime() +
                '] INFO  Stage ' +
                J.STAGES[nextStage] +
                ' reached (' +
                nextPct +
                '%)',
            ]);
          }
          shell.jobs.update(job.id, patch);
          changed = true;
        });
      } finally {
        J.state.isInternalTick = false;
      }
      if (changed) {
        const searchFocused =
          document.activeElement &&
          document.activeElement.classList &&
          document.activeElement.classList.contains('mr-dg__search');
        if (searchFocused) {
          J.refreshDetailOnly(main);
        } else {
          render(main);
        }
      }
    }, 900);
  }

  function render(main) {
    const shell = window.MovieRecordShell;
    const dg = window.MovieRecordDataGrid;
    const lang = shell.prefs.get().language;
    const l = J.TXT[lang] || J.TXT.es;
    const allJobs = shell.jobs
      .list()
      .concat(J.loadQueuedMoveJobs().filter((mj) => !shell.jobs.list().some((j) => j.id === mj.id)));
    const filtered = allJobs.filter((j) => J.matchesFilter(j, J.state.activeFilter));

    if (!J.state.selectedId || !filtered.some((j) => j.id === J.state.selectedId)) {
      J.state.selectedId = filtered.length ? filtered[0].id : null;
    }
    const active = filtered.find((j) => j.id === J.state.selectedId) || null;

    main.textContent = '';

    if (shell.setBreadcrumb && typeof shell.setBreadcrumb === 'function') {
      const bcItems = [
        { label: l.crumbHome, href: 'panel.html' },
        { label: l.crumb, href: 'jobs.html' },
      ];
      if (J.state.activeFilter !== 'all') {
        bcItems.push({
          label: J.state.activeFilter === 'storage' ? l.filterStorage : l.filterLibraries,
          href: 'jobs.html?type=' + J.state.activeFilter,
        });
      }
      if (active && active.id) {
        bcItems.push({ label: active.id });
      }
      shell.setBreadcrumb(bcItems);
    }

    const head = document.createElement('div');
    head.className = 'mr-page-head';
    const hLeft = document.createElement('div');
    const h1 = document.createElement('h1');
    h1.className = 'mr-page-head__title';
    h1.textContent = l.title;
    const sub = document.createElement('p');
    sub.className = 'mr-page-head__sub';
    sub.textContent = l.sub;
    hLeft.append(h1, sub);
    head.append(hLeft);
    main.appendChild(head);

    // Filter pills
    const filters = document.createElement('div');
    filters.className = 'mr-jobs-filters';
    const storageCount = allJobs.filter((j) => J.matchesFilter(j, 'storage')).length;
    const libCount = allJobs.filter((j) => J.matchesFilter(j, 'libraries')).length;
    [
      ['all', l.filterAll, allJobs.length],
      ['storage', l.filterStorage, storageCount],
      ['libraries', l.filterLibraries, libCount],
    ].forEach(([val, lbl, cnt]) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'mr-jobs-filter-pill';
      btn.setAttribute('aria-pressed', String(J.state.activeFilter === val));
      btn.textContent = lbl + ' (' + cnt + ')';
      btn.addEventListener('click', () => {
        J.state.activeFilter = val;
        J.updateFilterUrl();
        render(main);
      });
      filters.appendChild(btn);
    });
    main.appendChild(filters);

    const layout = document.createElement('div');
    layout.className = 'mr-jobs-layout';

    // Queue DataGrid card
    const qCard = document.createElement('section');
    qCard.className = 'mr-jobs-card';
    const qTitle = document.createElement('h2');
    qTitle.className = 'mr-jobs-card__title';
    qTitle.textContent = l.queueTitle + ' (' + filtered.length + ')';
    qCard.appendChild(qTitle);

    const gridWrap = document.createElement('div');
    qCard.appendChild(gridWrap);

    dg.create(gridWrap, {
      rows: filtered,
      pageSize: 25,
      sortKey: 'id',
      sortDir: 'desc',
      showSearch: true,
      selectedId: J.state.selectedId,
      getRowId: (j) => j.id,
      labels: { searchPlaceholder: l.searchPlaceholder },
      onRowClick: (row) => {
        J.state.selectedId = row.id;
        J.updateFilterUrl();
        J.refreshDetailOnly(main);
      },
      columns: [
        { key: 'id', label: l.colId, mono: true },
        {
          key: 'title',
          label: l.colTitle,
          render: (j) => j.title,
        },
        {
          key: 'type',
          label: l.colType,
          mono: true,
          sortValue: (j) => J.inferJobType(j),
          render: (j) => {
            const sp = document.createElement('span');
            sp.className = 'mr-job-pill';
            sp.textContent = J.inferJobType(j);
            return sp;
          },
        },
        {
          key: 'status',
          label: l.colStatus,
          sortValue: (j) => j.status,
          render: (j) => {
            const sp = document.createElement('span');
            sp.className = J.statusPillClass(j.status);
            sp.textContent = J.statusLabel(j.status, l);
            return sp;
          },
        },
        {
          key: 'progress',
          label: l.colProgress,
          align: 'end',
          mono: true,
          sortValue: (j) => Number(j.progress) || 0,
          render: (j) => (Number(j.progress) || 0) + '%',
        },
        {
          key: 'actions',
          label: l.colActions,
          sortable: false,
          render: (j) => {
            const icons = window.MovieRecordIcons;
            const wrap = document.createElement('div');
            wrap.className = 'd-inline-flex align-items-center gap-1';
            const type = J.inferJobType(j);
            if (j.status === 'running') {
              wrap.appendChild(
                icons.button({
                  icon: 'pause',
                  label: l.btnPause,
                  variant: 'btn-outline-warning',
                  onClick: () => {
                    shell.jobs.update(j.id, {
                      status: 'paused',
                      logs: (j.logs || []).concat(['[' + J.nowTime() + '] WARN  Paused by operator']),
                    });
                    shell.toast(l.toastPaused + j.id, 'warn');
                    render(main);
                  },
                }),
              );
            } else if (j.status !== 'done') {
              wrap.appendChild(
                icons.button({
                  icon: 'play',
                  label: l.btnStart,
                  variant: 'btn-outline-primary',
                  onClick: () => {
                    shell.jobs.update(j.id, {
                      status: 'running',
                      leaseOwner: 'runner-01 (fence #422)',
                      logs: (j.logs || []).concat([
                        '[' + J.nowTime() + '] INFO  Job started/resumed',
                      ]),
                    });
                    shell.toast(l.toastStarted + j.id, '');
                    render(main);
                  },
                }),
              );
            }
            wrap.appendChild(
              icons.button({
                icon: 'refresh',
                label: l.btnRetry,
                variant: 'btn-outline-secondary',
                onClick: () => {
                  const retryPatch = {
                    status: 'running',
                    progress: 4,
                    stage: 0,
                    itemsDone: 0,
                    errors: 0,
                    leaseOwner: 'runner-02 (fence #425)',
                    logs: (j.logs || []).concat([
                      '[' + J.nowTime() + '] INFO  Retrying from stage 01 Discovery',
                    ]),
                  };
                  if (Array.isArray(j.unitProgress)) {
                    retryPatch.unitProgress = j.unitProgress.map((up) =>
                      Object.assign({}, up, { progress: 4, itemsDone: 0, status: 'running' }),
                    );
                  }
                  shell.jobs.update(j.id, retryPatch);
                  shell.toast(l.toastRetried + j.id, '');
                  render(main);
                },
              }),
            );
            if (j.status !== 'done' && j.status !== 'cancelled') {
              wrap.appendChild(
                icons.button({
                  icon: 'x',
                  label: l.btnCancel,
                  variant: 'btn-outline-danger',
                  onClick: () => {
                    shell.jobs.update(j.id, {
                      status: 'cancelled',
                      leaseOwner: 'released (cancelled)',
                      logs: (j.logs || []).concat([
                        '[' + J.nowTime() + '] ERROR Cancelled by operator — source untouched',
                      ]),
                    });
                    shell.toast(l.toastCancelled + j.id, 'error');
                    render(main);
                  },
                }),
              );
            }
            const originHref =
              type === 'STORAGE_SCAN'
                ? 'storage.html?step=explorer'
                : type.startsWith('STORAGE_')
                  ? 'storage.html?step=plan'
                  : type.startsWith('LIBRARY_')
                    ? 'libraries.html'
                    : null;
            if (originHref) {
              const link = icons.link({
                icon: 'externalLink',
                label: l.btnOpenOrigin,
                variant: 'btn-outline-info',
                href: originHref,
              });
              link.addEventListener('click', (ev) => ev.stopPropagation());
              wrap.appendChild(link);
            }
            return wrap;
          },
        },
      ],
    });

    layout.appendChild(qCard);
    layout.appendChild(J.buildDetailCard(active, l, main));
    main.appendChild(layout);
  }

  document.addEventListener('DOMContentLoaded', async () => {
    const params = new URLSearchParams(window.location.search);
    const qType = params.get('type');
    if (qType === 'storage' || qType === 'libraries') J.state.activeFilter = qType;
    const qJob = params.get('job');
    if (qJob) J.state.selectedId = qJob;
    const res = await window.MovieRecordShell.mountShell({ page: 'jobs' });
    J.ensureMoveJobsSeeded();
    render(res.main);
    startTicker(res.main);
    window.MovieRecordShell.prefs.subscribe(() => render(res.main));
    document.addEventListener('mr:jobs-changed', () => {
      if (!J.state.isInternalTick) render(res.main);
    });
  });

  J.render = render;
  J.startTicker = startTicker;
})();
