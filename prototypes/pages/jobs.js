/* MovieRecord Prototype Studio v4 — Typed Jobs Queue & Live Detail
 * Connects directly with MovieRecordShell.jobs (localStorage key: mr.proto.jobs).
 * Supports URL query params ?type=storage|libraries and ?job=<id>.
 * Uses MovieRecordDataGrid (10/25/50/100) for the queue and renders type-specific
 * detail panels for STORAGE_SCAN, STORAGE_NORMALIZE, and LIBRARY_PUBLISH.
 * Strict DOM/textContent rendering for all dynamic job strings.
 */
(function () {
  'use strict';

  const STAGES = ['Discovery', 'Scan', 'Analyze', 'Plan', 'Publish'];

  const TXT = {
    es: {
      crumbHome: 'Inicio',
      crumb: 'Trabajos',
      title: 'Cola y detalle de trabajos',
      sub: 'Seguimiento en vivo de escaneos paralelos, normalizaciones y publicaciones con filtro por tipo, stepper de 5 etapas y logs.',
      simBadge: 'SIMULATION · browser-only',
      filterAll: 'Todos',
      filterStorage: 'Almacenamiento',
      filterLibraries: 'Bibliotecas',
      queueTitle: 'Cola de trabajos',
      colId: 'ID',
      colTitle: 'Trabajo',
      colType: 'Tipo',
      colStatus: 'Estado',
      colProgress: 'Progreso',
      colActions: 'Acciones',
      searchPlaceholder: 'Filtrar trabajos…',
      noJob: 'Selecciona un trabajo de la cola.',
      overallProgress: 'Progreso global',
      scanUnitsTitle: 'Escaneo paralelo por unidad',
      normPipeTitle: 'Pipeline seguro: Staging → Verify → Journal',
      libRevTitle: 'Cambio atómico de revisión',
      pipeStaging: 'Staging',
      pipeVerify: 'Verify (SHA-256)',
      pipeJournal: 'Journal reversible',
      pipeDone: 'Completado',
      pipeActive: 'En curso',
      pipePending: 'Pendiente',
      revNote: 'El puntero de catálogo cambia de forma atómica sin interrumpir la reproducción.',
      leaseLbl: 'Lease / Fence:',
      itemsLbl: 'Elementos:',
      warningsLbl: 'Avisos:',
      errorsLbl: 'Errores:',
      logsTitle: 'Consola de logs',
      btnStart: 'Iniciar',
      btnPause: 'Pausar',
      btnRetry: 'Reintentar',
      btnCancel: 'Cancelar',
      btnOpenOrigin: 'Abrir origen',
      stRunning: 'En ejecución',
      stPaused: 'Pausado',
      stQueued: 'En cola',
      stDone: 'Completado',
      stReview: 'Revisión',
      stError: 'Error',
      stCancelled: 'Cancelado',
      toastStarted: 'Trabajo reanudado: ',
      toastPaused: 'Trabajo pausado: ',
      toastRetried: 'Reintento lanzado: ',
      toastCancelled: 'Trabajo cancelado: ',
    },
    en: {
      crumbHome: 'Dashboard',
      crumb: 'Jobs',
      title: 'Job queue & live detail',
      sub: 'Live tracking for parallel scans, normalizations, and library publishes with type filters, 5-stage stepper, and logs.',
      simBadge: 'SIMULATION · browser-only',
      filterAll: 'All',
      filterStorage: 'Storage',
      filterLibraries: 'Libraries',
      queueTitle: 'Job queue',
      colId: 'ID',
      colTitle: 'Job',
      colType: 'Type',
      colStatus: 'Status',
      colProgress: 'Progress',
      colActions: 'Actions',
      searchPlaceholder: 'Filter jobs…',
      noJob: 'Select a job from the queue.',
      overallProgress: 'Overall progress',
      scanUnitsTitle: 'Parallel per-unit scan progress',
      normPipeTitle: 'Safety pipeline: Staging → Verify → Journal',
      libRevTitle: 'Atomic revision switch',
      pipeStaging: 'Staging',
      pipeVerify: 'Verify (SHA-256)',
      pipeJournal: 'Reversible journal',
      pipeDone: 'Completed',
      pipeActive: 'Active',
      pipePending: 'Pending',
      revNote: 'Catalog pointer switches atomically with zero playback interruption.',
      leaseLbl: 'Lease / Fence:',
      itemsLbl: 'Items:',
      warningsLbl: 'Warnings:',
      errorsLbl: 'Errors:',
      logsTitle: 'Log console',
      btnStart: 'Start',
      btnPause: 'Pause',
      btnRetry: 'Retry',
      btnCancel: 'Cancel',
      btnOpenOrigin: 'Open origin',
      stRunning: 'Running',
      stPaused: 'Paused',
      stQueued: 'Queued',
      stDone: 'Done',
      stReview: 'Review',
      stError: 'Error',
      stCancelled: 'Cancelled',
      toastStarted: 'Job running: ',
      toastPaused: 'Job paused: ',
      toastRetried: 'Retry started: ',
      toastCancelled: 'Job cancelled: ',
    },
    ca: {
      crumbHome: 'Inici',
      crumb: 'Treballs',
      title: 'Cua i detall de treballs',
      sub: 'Seguiment en viu d’escanejos paral·lels, normalitzacions i publicacions amb filtre per tipus, stepper de 5 etapes i logs.',
      simBadge: 'SIMULATION · browser-only',
      filterAll: 'Tots',
      filterStorage: 'Emmagatzematge',
      filterLibraries: 'Biblioteques',
      queueTitle: 'Cua de treballs',
      colId: 'ID',
      colTitle: 'Treball',
      colType: 'Tipus',
      colStatus: 'Estat',
      colProgress: 'Progrés',
      colActions: 'Accions',
      searchPlaceholder: 'Filtra treballs…',
      noJob: 'Selecciona un treball de la cua.',
      overallProgress: 'Progrés global',
      scanUnitsTitle: 'Escaneig paral·lel per unitat',
      normPipeTitle: 'Pipeline segur: Staging → Verify → Journal',
      libRevTitle: 'Canvi atòmic de revisió',
      pipeStaging: 'Staging',
      pipeVerify: 'Verify (SHA-256)',
      pipeJournal: 'Journal reversible',
      pipeDone: 'Completat',
      pipeActive: 'En curs',
      pipePending: 'Pendent',
      revNote: 'El punter de catàleg canvia de forma atòmica sense interrompre la reproducció.',
      leaseLbl: 'Lease / Fence:',
      itemsLbl: 'Elements:',
      warningsLbl: 'Avisos:',
      errorsLbl: 'Errors:',
      logsTitle: 'Consola de logs',
      btnStart: 'Inicia',
      btnPause: 'Pausa',
      btnRetry: 'Reintenta',
      btnCancel: 'Cancel·la',
      btnOpenOrigin: 'Obre origen',
      stRunning: 'En execució',
      stPaused: 'Pausat',
      stQueued: 'En cua',
      stDone: 'Completat',
      stReview: 'Revisió',
      stError: 'Error',
      stCancelled: 'Cancel·lat',
      toastStarted: 'Treball reprès: ',
      toastPaused: 'Treball pausat: ',
      toastRetried: 'Reintent llançat: ',
      toastCancelled: 'Treball cancel·lat: ',
    },
  };

  let selectedId = null;
  let activeFilter = 'all'; // 'all' | 'storage' | 'libraries'
  let timerHandle = null;
  let isInternalTick = false;

  function inferJobType(job) {
    if (job && typeof job.type === 'string' && job.type.trim()) return job.type.trim();
    const hay = String((job && job.title) || '') + ' ' + String((job && job.source) || '');
    const low = hay.toLowerCase();
    if (low.includes('publicar') || low.includes('biblioteca') || low.includes('library')) {
      return 'LIBRARY_PUBLISH';
    }
    if (low.includes('normaliz') || low.includes('duplicad') || low.includes('plan')) {
      return 'STORAGE_NORMALIZE';
    }
    return 'STORAGE_SCAN';
  }

  function matchesFilter(job, filter) {
    const t = inferJobType(job);
    if (filter === 'storage') return t.startsWith('STORAGE_');
    if (filter === 'libraries') return t.startsWith('LIBRARY_');
    return true;
  }

  function statusLabel(status, l) {
    if (status === 'running') return l.stRunning;
    if (status === 'paused') return l.stPaused;
    if (status === 'queued') return l.stQueued;
    if (status === 'done') return l.stDone;
    if (status === 'review') return l.stReview;
    if (status === 'cancelled') return l.stCancelled;
    return l.stError;
  }

  function statusPillClass(status) {
    if (status === 'done') return 'mr-job-pill mr-job-pill--ok';
    if (status === 'running') return 'mr-job-pill mr-job-pill--info';
    if (status === 'review' || status === 'queued' || status === 'paused')
      return 'mr-job-pill mr-job-pill--warn';
    return 'mr-job-pill mr-job-pill--error';
  }

  function progressColorClass(status) {
    if (status === 'done') return 'mr-prog-bar--success';
    if (status === 'error' || status === 'cancelled') return 'mr-prog-bar--error';
    if (status === 'review' || status === 'paused' || status === 'queued')
      return 'mr-prog-bar--warn';
    return 'mr-prog-bar--accent';
  }

  function nowTime() {
    return new Date().toISOString().slice(11, 19);
  }

  function updateFilterUrl() {
    try {
      const url = new URL(window.location.href);
      if (activeFilter === 'all') url.searchParams.delete('type');
      else url.searchParams.set('type', activeFilter);
      if (selectedId) url.searchParams.set('job', selectedId);
      else url.searchParams.delete('job');
      window.history.replaceState({}, '', url.toString());
    } catch (_e) {
      // ignore
    }
  }

  function startTicker(main) {
    if (timerHandle) return;
    timerHandle = window.setInterval(() => {
      const shell = window.MovieRecordShell;
      const list = shell.jobs.list();
      let changed = false;
      isInternalTick = true;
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
          if (nextPct >= 100) {
            patch.status = 'done';
            patch.stage = 4;
            patch.leaseOwner =
              'completed (' +
              String(job.leaseOwner || 'fence #420').replace(/runner-\d+\s*\(|\)/g, '') +
              ')';
            patch.logs = (job.logs || []).concat([
              '[' + nowTime() + '] INFO  Atomic publish pointer complete — 100%',
            ]);
          } else if (nextPct % 20 === 0) {
            patch.logs = (job.logs || []).concat([
              '[' +
                nowTime() +
                '] INFO  Stage ' +
                STAGES[nextStage] +
                ' reached (' +
                nextPct +
                '%)',
            ]);
          }
          shell.jobs.update(job.id, patch);
          changed = true;
        });
      } finally {
        isInternalTick = false;
      }
      if (changed) {
        const searchFocused =
          document.activeElement &&
          document.activeElement.classList &&
          document.activeElement.classList.contains('mr-dg__search');
        if (searchFocused) {
          refreshDetailOnly(main);
        } else {
          render(main);
        }
      }
    }, 900);
  }

  function renderTypeSpecificPanel(active, type, l) {
    const box = document.createElement('div');
    box.className = 'mr-job-special';

    if (type === 'STORAGE_SCAN') {
      const head = document.createElement('div');
      head.className = 'mr-job-special__head';
      const title = document.createElement('h3');
      title.className = 'mr-job-special__title';
      title.textContent = l.scanUnitsTitle;
      const badges = document.createElement('div');
      badges.className = 'd-flex flex-wrap gap-1';
      if (active.ffprobe !== false) {
        const b1 = document.createElement('span');
        b1.className = 'mr-job-pill mr-job-pill--info';
        b1.textContent = 'ffprobe';
        badges.appendChild(b1);
      }
      if (active.mediainfo) {
        const b2 = document.createElement('span');
        b2.className = 'mr-job-pill mr-job-pill--info';
        b2.textContent = 'mediainfo';
        badges.appendChild(b2);
      }
      if (!active.contentTypes || active.contentTypes.audio) {
        const b3 = document.createElement('span');
        b3.className = 'mr-job-pill mr-job-pill--warn';
        b3.textContent = 'Audio (FLAC/MP3)';
        badges.appendChild(b3);
      }
      head.append(title, badges);
      box.appendChild(head);

      const pct = Math.max(0, Math.min(100, Number(active.progress) || 0));
      const units =
        Array.isArray(active.unitProgress) && active.unitProgress.length
          ? active.unitProgress
          : [
              {
                unit: 'NAS-MEDIA',
                progress: active.status === 'done' ? 100 : Math.min(100, pct + 10),
                status: active.status === 'done' ? 'done' : active.status,
                speed: '165 files/s',
                itemsDone: Math.round((Number(active.itemsDone) || 0) * 0.65),
                itemsTotal: Math.round((Number(active.itemsTotal) || 100) * 0.65),
              },
              {
                unit: 'USB-BACKUP',
                progress: active.status === 'done' ? 100 : Math.max(0, pct - 8),
                status: active.status === 'done' ? 'done' : active.status,
                speed: '98 files/s',
                itemsDone: Math.round((Number(active.itemsDone) || 0) * 0.35),
                itemsTotal: Math.round((Number(active.itemsTotal) || 100) * 0.35),
              },
            ];

      units.forEach((u, idx) => {
        const row = document.createElement('div');
        row.className = 'mr-job-unit-row';
        const lbl = document.createElement('div');
        lbl.className = 'mr-prog-label';
        const left = document.createElement('span');
        left.className = 'fw-semibold';
        left.textContent = u.unit + ' · ' + (u.status || active.status);
        const right = document.createElement('span');
        right.textContent =
          (u.speed ? u.speed + ' · ' : '') +
          (Number(u.itemsDone) || 0) +
          '/' +
          (Number(u.itemsTotal) || 0) +
          ' · ' +
          (Number(u.progress) || 0) +
          '%';
        lbl.append(left, right);

        const p = document.createElement('div');
        p.className = 'progress';
        const b = document.createElement('div');
        const uStatus = u.status || active.status;
        b.className =
          'progress-bar progress-bar-striped ' +
          (uStatus === 'running' ? 'progress-bar-animated ' : '') +
          (uStatus === 'done'
            ? 'mr-prog-bar--success'
            : idx % 2 === 0
              ? 'mr-prog-bar--info'
              : progressColorClass(uStatus));
        b.style.width = Math.max(0, Math.min(100, Number(u.progress) || 0)) + '%';
        p.appendChild(b);

        row.append(lbl, p);
        box.appendChild(row);
      });
      return box;
    }

    if (type === 'STORAGE_NORMALIZE') {
      const title = document.createElement('h3');
      title.className = 'mr-job-special__title';
      title.textContent = l.normPipeTitle;
      box.appendChild(title);

      const pct = Number(active.progress) || 0;
      const pipe = document.createElement('div');
      pipe.className = 'mr-job-pipe';
      const steps = [
        {
          name: l.pipeStaging,
          done: active.status === 'done' || pct >= 35,
          active: pct < 35 && active.status === 'running',
        },
        {
          name: l.pipeVerify,
          done: active.status === 'done' || pct >= 70,
          active: pct >= 35 && pct < 70 && active.status === 'running',
        },
        {
          name: l.pipeJournal,
          done: active.status === 'done' || pct >= 100,
          active: pct >= 70 && pct < 100 && active.status === 'running',
        },
      ];
      steps.forEach((s, i) => {
        const el = document.createElement('div');
        el.className = 'mr-job-pipe__step' + (s.done ? ' is-done' : s.active ? ' is-active' : '');
        const n = document.createElement('strong');
        n.textContent = '0' + (i + 1) + ' · ' + s.name;
        const st = document.createElement('span');
        st.textContent = s.done ? l.pipeDone : s.active ? l.pipeActive : l.pipePending;
        el.append(n, st);
        pipe.appendChild(el);
      });
      box.appendChild(pipe);
      return box;
    }

    if (type === 'SERIES_GAP_REPORT') {
      const title = document.createElement('h3');
      title.className = 'mr-job-special__title';
      title.textContent = 'Reporte de episodios faltantes (S01+)';
      box.appendChild(title);

      const tree = document.createElement('div');
      tree.className = 'd-grid gap-2';
      [
        ['One Piece · Temporada 20', 'Faltan: E1018, E1019', 'mr-job-pill--warn'],
        ['Andor · Temporada 01', 'Falta: E04', 'mr-job-pill--warn'],
        ['Severance · Temporada 01', 'Completa', 'mr-job-pill--ok'],
        [
          'S00 / OVAs (informativo)',
          '3 especiales (no cuentan como faltantes)',
          'mr-job-pill--info',
        ],
      ].forEach(([lbl, detail, cls]) => {
        const row = document.createElement('div');
        row.className = 'd-flex flex-wrap align-items-center justify-content-between gap-2 p-2';
        row.style.cssText =
          'border:1px solid var(--mr-border);border-radius:var(--mr-radius-sm);background:var(--mr-surface-raised);font-size:var(--mr-font-xs);';
        const name = document.createElement('strong');
        name.className = 'mr-mono';
        name.textContent = lbl;
        const badge = document.createElement('span');
        badge.className = 'mr-job-pill ' + cls;
        badge.textContent = detail;
        row.append(name, badge);
        tree.appendChild(row);
      });
      box.appendChild(tree);
      return box;
    }

    if (type === 'LOG_PURGE') {
      const title = document.createElement('h3');
      title.className = 'mr-job-special__title';
      title.textContent = 'Purga configurable de logs rutinarios';
      box.appendChild(title);

      const row = document.createElement('div');
      row.className = 'd-flex flex-wrap align-items-center gap-2';
      const sel = document.createElement('select');
      sel.className = 'form-select form-select-sm';
      sel.style.width = 'auto';
      [30, 90, 180, 365].forEach((days) => {
        const o = document.createElement('option');
        o.value = String(days);
        o.textContent = '> ' + days + ' días';
        if ((active.olderThanDays || 90) === days) o.selected = true;
        sel.appendChild(o);
      });
      sel.addEventListener('change', () => {
        shell.jobs.update(active.id, {
          olderThanDays: Number(sel.value),
          source: 'PostgreSQL job logs (> ' + sel.value + ' días)',
        });
      });
      const note = document.createElement('span');
      note.className = 'small text-body-secondary';
      note.textContent = 'Logs de auditoría, cuarentena y borrados definitivos no se purgan.';
      row.append(sel, note);
      box.appendChild(row);
      return box;
    }

    if (type === 'COLLECTION_REFRESH') {
      const title = document.createElement('h3');
      title.className = 'mr-job-special__title';
      title.textContent = 'Materialización de colección (snapshot)';
      box.appendChild(title);

      const rev = document.createElement('div');
      rev.className = 'mr-job-rev';
      const rOld = document.createElement('span');
      rOld.className = 'mr-job-rev__box';
      rOld.textContent = 'Rev #2';
      const arrow = document.createElement('span');
      arrow.className = 'text-body-secondary fw-bold';
      arrow.textContent = '→';
      const rNew = document.createElement('span');
      rNew.className = 'mr-job-rev__box mr-job-rev__box--new';
      rNew.textContent = 'Rev #3 (+4 / −1)';
      rev.append(rOld, arrow, rNew);
      box.appendChild(rev);
      return box;
    }

    if (type === 'METADATA_ENRICH') {
      const title = document.createElement('h3');
      title.className = 'mr-job-special__title';
      title.textContent = 'Enriquecimiento de metadatos externos (opt-in)';
      box.appendChild(title);

      const note = document.createElement('p');
      note.className = 'small text-body-secondary mb-0';
      note.textContent =
        'Precedencia automática: Edición manual > Sidecar local (.nfo) > Proveedor externo. Solo se enviaron tokens saneados (título/año/tipo), nunca rutas locales.';
      box.appendChild(note);
      return box;
    }

    if (type === 'QUARANTINE_PURGE') {
      const title = document.createElement('h3');
      title.className = 'mr-job-special__title';
      title.textContent = 'Borrado definitivo desde Cuarentena';
      box.appendChild(title);

      const badge = document.createElement('span');
      badge.className = 'mr-job-pill mr-job-pill--ok';
      badge.textContent = 'Auditado · Triple verificación superada';
      const note = document.createElement('p');
      note.className = 'small text-body-secondary mb-0 mt-2';
      note.textContent =
        '3 archivos eliminados permanentemente de Cuarentena. El registro de auditoría no se purga.';
      box.append(badge, note);
      return box;
    }

    // LIBRARY_PUBLISH
    const title = document.createElement('h3');
    title.className = 'mr-job-special__title';
    title.textContent = l.libRevTitle;
    box.appendChild(title);

    const rev = document.createElement('div');
    rev.className = 'mr-job-rev';
    const rOld = document.createElement('span');
    rOld.className = 'mr-job-rev__box';
    rOld.textContent = 'Rev #14';
    const arrow = document.createElement('span');
    arrow.className = 'text-body-secondary fw-bold';
    arrow.textContent = '→';
    const rNew = document.createElement('span');
    rNew.className = 'mr-job-rev__box mr-job-rev__box--new';
    rNew.textContent = 'Rev #15';
    rev.append(rOld, arrow, rNew);

    const note = document.createElement('p');
    note.className = 'small text-body-secondary mb-0';
    note.textContent = l.revNote;
    box.append(rev, note);
    return box;
  }

  function buildDetailCard(active, l, main) {
    const shell = window.MovieRecordShell;
    const dCard = document.createElement('section');
    dCard.className = 'mr-jobs-card';
    dCard.id = 'mr-jobs-detail-card';

    if (!active) {
      const empty = document.createElement('p');
      empty.className = 'text-body-secondary mb-0';
      empty.textContent = l.noJob;
      dCard.appendChild(empty);
      return dCard;
    }

    const type = inferJobType(active);

    const dHead = document.createElement('div');
    dHead.className = 'mr-jobs-card__head';
    const dInfo = document.createElement('div');
    const dTitle = document.createElement('h2');
    dTitle.className = 'mr-jobs-card__title';
    dTitle.textContent = active.id + ' · ' + active.title;
    const dSrc = document.createElement('div');
    dSrc.className = 'mr-mono small text-body-secondary';
    dSrc.textContent = active.source;
    dInfo.append(dTitle, dSrc);

    const pillGrp = document.createElement('div');
    pillGrp.className = 'd-flex flex-wrap gap-1';
    const tPill = document.createElement('span');
    tPill.className = 'mr-job-pill';
    tPill.textContent = type;
    const dPill = document.createElement('span');
    dPill.className = statusPillClass(active.status);
    dPill.textContent = statusLabel(active.status, l);
    pillGrp.append(tPill, dPill);
    dHead.append(dInfo, pillGrp);
    dCard.appendChild(dHead);

    // Lease/fencing + counters
    const strip = document.createElement('div');
    strip.className = 'mr-job-meta-strip';
    const lease = document.createElement('span');
    lease.className = 'mr-job-pill mr-job-pill--info';
    lease.textContent = l.leaseLbl + ' ' + (active.leaseOwner || 'pending');
    const itemsBadge = document.createElement('span');
    itemsBadge.className = 'mr-job-pill';
    itemsBadge.textContent =
      l.itemsLbl + ' ' + (Number(active.itemsDone) || 0) + '/' + (Number(active.itemsTotal) || 0);
    const warnBadge = document.createElement('span');
    warnBadge.className = 'mr-job-pill' + (active.warnings > 0 ? ' mr-job-pill--warn' : '');
    warnBadge.textContent = l.warningsLbl + ' ' + (Number(active.warnings) || 0);
    const errBadge = document.createElement('span');
    errBadge.className = 'mr-job-pill' + (active.errors > 0 ? ' mr-job-pill--error' : '');
    errBadge.textContent = l.errorsLbl + ' ' + (Number(active.errors) || 0);
    strip.append(lease, itemsBadge, warnBadge, errBadge);
    dCard.appendChild(strip);

    // 5-stage stepper
    const stepper = document.createElement('div');
    stepper.className = 'mr-stepper';
    const activeStage = Math.min(4, Math.max(0, Number(active.stage) || 0));
    STAGES.forEach((name, idx) => {
      const s = document.createElement('div');
      const isDone = active.status === 'done' || idx < activeStage;
      const isCurrent = active.status !== 'done' && idx === activeStage;
      s.className = 'mr-step' + (isDone ? ' is-done' : isCurrent ? ' is-active' : '');
      const iEl = document.createElement('span');
      iEl.className = 'mr-step__idx';
      iEl.textContent = '0' + (idx + 1) + (isDone ? ' ✓' : isCurrent ? ' ●' : '');
      const nEl = document.createElement('span');
      nEl.textContent = name;
      s.append(iEl, nEl);
      stepper.appendChild(s);
    });
    dCard.appendChild(stepper);

    // Overall animated Bootstrap progress bar
    const pct = Math.max(0, Math.min(100, Number(active.progress) || 0));
    const overallBlock = document.createElement('div');
    overallBlock.className = 'mr-prog-block';
    const oLbl = document.createElement('div');
    oLbl.className = 'mr-prog-label';
    const oLeft = document.createElement('span');
    oLeft.textContent = l.overallProgress;
    const oRight = document.createElement('span');
    oRight.textContent = pct + '%';
    oLbl.append(oLeft, oRight);
    const oProg = document.createElement('div');
    oProg.className = 'progress';
    oProg.setAttribute('role', 'progressbar');
    oProg.setAttribute('aria-valuenow', String(pct));
    oProg.setAttribute('aria-valuemin', '0');
    oProg.setAttribute('aria-valuemax', '100');
    const oBar = document.createElement('div');
    oBar.className =
      'progress-bar progress-bar-striped ' +
      (active.status === 'running' ? 'progress-bar-animated ' : '') +
      progressColorClass(active.status);
    oBar.style.width = pct + '%';
    oProg.appendChild(oBar);
    overallBlock.append(oLbl, oProg);
    dCard.appendChild(overallBlock);

    // Type-specific detail panel
    dCard.appendChild(renderTypeSpecificPanel(active, type, l));

    // Controls
    const ctrls = document.createElement('div');
    ctrls.className = 'mr-job-controls';

    const btnStart = document.createElement('button');
    btnStart.type = 'button';
    btnStart.className = 'btn btn-sm btn-primary';
    btnStart.textContent = l.btnStart;
    btnStart.disabled = active.status === 'running' || active.status === 'done';
    btnStart.addEventListener('click', () => {
      shell.jobs.update(active.id, {
        status: 'running',
        leaseOwner: 'runner-01 (fence #422)',
        logs: (active.logs || []).concat(['[' + nowTime() + '] INFO  Job started/resumed']),
      });
      shell.toast(l.toastStarted + active.id, '');
      render(main);
    });

    const btnPause = document.createElement('button');
    btnPause.type = 'button';
    btnPause.className = 'btn btn-sm btn-outline-warning';
    btnPause.textContent = l.btnPause;
    btnPause.disabled = active.status !== 'running';
    btnPause.addEventListener('click', () => {
      shell.jobs.update(active.id, {
        status: 'paused',
        logs: (active.logs || []).concat(['[' + nowTime() + '] WARN  Paused by operator']),
      });
      shell.toast(l.toastPaused + active.id, 'warn');
      render(main);
    });

    const btnRetry = document.createElement('button');
    btnRetry.type = 'button';
    btnRetry.className = 'btn btn-sm btn-outline-secondary';
    btnRetry.textContent = l.btnRetry;
    btnRetry.addEventListener('click', () => {
      const retryPatch = {
        status: 'running',
        progress: 4,
        stage: 0,
        itemsDone: 0,
        errors: 0,
        leaseOwner: 'runner-02 (fence #425)',
        logs: (active.logs || []).concat([
          '[' + nowTime() + '] INFO  Retrying from stage 01 Discovery',
        ]),
      };
      if (Array.isArray(active.unitProgress)) {
        retryPatch.unitProgress = active.unitProgress.map((up) =>
          Object.assign({}, up, { progress: 4, itemsDone: 0, status: 'running' }),
        );
      }
      shell.jobs.update(active.id, retryPatch);
      shell.toast(l.toastRetried + active.id, '');
      render(main);
    });

    const btnCancel = document.createElement('button');
    btnCancel.type = 'button';
    btnCancel.className = 'btn btn-sm btn-outline-danger';
    btnCancel.textContent = l.btnCancel;
    btnCancel.disabled = active.status === 'done' || active.status === 'cancelled';
    btnCancel.addEventListener('click', () => {
      shell.jobs.update(active.id, {
        status: 'cancelled',
        leaseOwner: 'released (cancelled)',
        logs: (active.logs || []).concat([
          '[' + nowTime() + '] ERROR Cancelled by operator — source untouched',
        ]),
      });
      shell.toast(l.toastCancelled + active.id, 'error');
      render(main);
    });

    ctrls.append(btnStart, btnPause, btnRetry, btnCancel);

    const originHref =
      type === 'STORAGE_SCAN'
        ? 'storage.html?step=explorer'
        : type.startsWith('STORAGE_')
          ? 'storage.html?step=plan'
          : type.startsWith('LIBRARY_')
            ? 'libraries.html'
            : null;
    if (originHref) {
      const originLink = document.createElement('a');
      originLink.className = 'btn btn-sm btn-outline-info ms-auto';
      originLink.href = originHref;
      originLink.textContent = l.btnOpenOrigin + ' ↗';
      ctrls.appendChild(originLink);
    }

    dCard.appendChild(ctrls);

    // Log console
    const logLbl = document.createElement('div');
    logLbl.className = 'mr-prog-label';
    logLbl.textContent = l.logsTitle;
    const logBox = document.createElement('div');
    logBox.className = 'mr-log-console mr-mono';
    (active.logs || []).forEach((line) => {
      const div = document.createElement('div');
      const txt = String(line);
      div.className =
        'mr-log-line' +
        (txt.includes('ERROR')
          ? ' mr-log-line--error'
          : txt.includes('WARN')
            ? ' mr-log-line--warn'
            : txt.includes('complete')
              ? ' mr-log-line--ok'
              : '');
      div.textContent = txt;
      logBox.appendChild(div);
    });
    dCard.append(logLbl, logBox);

    return dCard;
  }

  function refreshDetailOnly(main) {
    const existing = document.getElementById('mr-jobs-detail-card');
    if (!existing) return;
    const shell = window.MovieRecordShell;
    const lang = shell.prefs.get().language;
    const l = TXT[lang] || TXT.es;
    const jobs = shell.jobs.list().filter((j) => matchesFilter(j, activeFilter));
    const active = jobs.find((j) => j.id === selectedId) || null;
    existing.replaceWith(buildDetailCard(active, l, main));
  }

  function render(main) {
    const shell = window.MovieRecordShell;
    const dg = window.MovieRecordDataGrid;
    const lang = shell.prefs.get().language;
    const l = TXT[lang] || TXT.es;
    const allJobs = shell.jobs.list();
    const filtered = allJobs.filter((j) => matchesFilter(j, activeFilter));

    if (!selectedId || !filtered.some((j) => j.id === selectedId)) {
      selectedId = filtered.length ? filtered[0].id : null;
    }
    const active = filtered.find((j) => j.id === selectedId) || null;

    main.textContent = '';

    const bc = document.createElement('nav');
    bc.className = 'mr-breadcrumbs';
    bc.setAttribute('aria-label', 'Breadcrumb');
    const homeA = document.createElement('a');
    homeA.href = 'panel.html';
    homeA.textContent = l.crumbHome;
    const sep = document.createElement('span');
    sep.textContent = ' / ';
    const cur = document.createElement('span');
    cur.textContent = l.crumb;
    bc.append(homeA, sep, cur);
    main.appendChild(bc);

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
    const storageCount = allJobs.filter((j) => matchesFilter(j, 'storage')).length;
    const libCount = allJobs.filter((j) => matchesFilter(j, 'libraries')).length;
    [
      ['all', l.filterAll, allJobs.length],
      ['storage', l.filterStorage, storageCount],
      ['libraries', l.filterLibraries, libCount],
    ].forEach(([val, lbl, cnt]) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'mr-jobs-filter-pill';
      btn.setAttribute('aria-pressed', String(activeFilter === val));
      btn.textContent = lbl + ' (' + cnt + ')';
      btn.addEventListener('click', () => {
        activeFilter = val;
        updateFilterUrl();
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
      selectedId,
      getRowId: (j) => j.id,
      labels: { searchPlaceholder: l.searchPlaceholder },
      onRowClick: (row) => {
        selectedId = row.id;
        updateFilterUrl();
        refreshDetailOnly(main);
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
          sortValue: (j) => inferJobType(j),
          render: (j) => {
            const sp = document.createElement('span');
            sp.className = 'mr-job-pill';
            sp.textContent = inferJobType(j);
            return sp;
          },
        },
        {
          key: 'status',
          label: l.colStatus,
          sortValue: (j) => j.status,
          render: (j) => {
            const sp = document.createElement('span');
            sp.className = statusPillClass(j.status);
            sp.textContent = statusLabel(j.status, l);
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
            const type = inferJobType(j);
            if (j.status === 'running') {
              wrap.appendChild(
                icons.button({
                  icon: 'pause',
                  label: l.btnPause,
                  variant: 'btn-outline-warning',
                  onClick: () => {
                    shell.jobs.update(j.id, {
                      status: 'paused',
                      logs: (j.logs || []).concat(['[' + nowTime() + '] WARN  Paused by operator']),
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
                        '[' + nowTime() + '] INFO  Job started/resumed',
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
                      '[' + nowTime() + '] INFO  Retrying from stage 01 Discovery',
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
                        '[' + nowTime() + '] ERROR Cancelled by operator — source untouched',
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
    layout.appendChild(buildDetailCard(active, l, main));
    main.appendChild(layout);
  }

  document.addEventListener('DOMContentLoaded', async () => {
    const params = new URLSearchParams(window.location.search);
    const qType = params.get('type');
    if (qType === 'storage' || qType === 'libraries') activeFilter = qType;
    const qJob = params.get('job');
    if (qJob) selectedId = qJob;
    const res = await window.MovieRecordShell.mountShell({ page: 'jobs' });
    render(res.main);
    startTicker(res.main);
    window.MovieRecordShell.prefs.subscribe(() => render(res.main));
    document.addEventListener('mr:jobs-changed', () => {
      if (!isInternalTick) render(res.main);
    });
  });
})();
