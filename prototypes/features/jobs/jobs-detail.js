/* MovieRecord Prototype Studio — Jobs detail panel & type-specific views */
(function () {
  'use strict';
  const J = (window.__MR_JOBS__ = window.__MR_JOBS__ || {});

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
              : J.progressColorClass(uStatus));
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
      title.textContent = l.logPurgeTitle;
      box.appendChild(title);

      const row = document.createElement('div');
      row.className = 'd-flex flex-wrap align-items-center gap-2';
      const sel = document.createElement('select');
      sel.className = 'form-select form-select-sm';
      sel.style.width = 'auto';
      [30, 90, 180, 365].forEach((days) => {
        const o = document.createElement('option');
        o.value = String(days);
        o.textContent = '> ' + days + ' ' + l.logPurgeDaysUnit;
        if ((active.olderThanDays || 90) === days) o.selected = true;
        sel.appendChild(o);
      });
      sel.addEventListener('change', () => {
        shell.jobs.update(active.id, {
          olderThanDays: Number(sel.value),
          source: 'PostgreSQL job logs (> ' + sel.value + ' ' + l.logPurgeDaysUnit + ')',
        });
      });
      const note = document.createElement('span');
      note.className = 'small text-body-secondary';
      note.textContent = l.logPurgeNote;
      row.append(sel, note);
      box.appendChild(row);
      return box;
    }

    if (type === 'STORAGE_MOVE') {
      const title = document.createElement('h3');
      title.className = 'mr-job-special__title';
      title.textContent = l.movePipeTitle + J.MOVE_PHASES.join(' → ');
      box.appendChild(title);

      const phaseIdx = Math.min(
        J.MOVE_PHASES.length - 1,
        Math.max(0, Math.floor(((Number(active.progress) || 0) / 100) * J.MOVE_PHASES.length)),
      );
      const phasesRow = document.createElement('div');
      phasesRow.className = 'd-flex flex-wrap gap-1 mb-2';
      J.MOVE_PHASES.forEach((ph, idx) => {
        const pill = document.createElement('span');
        const isDone = active.status === 'done' || idx < phaseIdx;
        const isCur = active.status !== 'done' && idx === phaseIdx;
        pill.className =
          'mr-job-pill ' + (isDone ? 'mr-job-pill--ok' : isCur ? 'mr-job-pill--info' : '');
        pill.textContent = ph + (isDone ? ' ✓' : isCur ? ' ●' : '');
        phasesRow.appendChild(pill);
      });
      box.appendChild(phasesRow);

      const pairs =
        Array.isArray(active.movePairs) && active.movePairs.length
          ? active.movePairs
          : [
              {
                source: active.source || 'Source unit',
                target: active.target || 'Target unit',
                phase: J.MOVE_PHASES[phaseIdx],
                progress: Number(active.progress) || 0,
                bytesLabel: active.bytesLabel || '—',
                status: active.status,
              },
            ];

      pairs.forEach((pair) => {
        const row = document.createElement('div');
        row.className = 'mr-prog-block mb-2';
        const lbl = document.createElement('div');
        lbl.className = 'mr-prog-label';
        const left = document.createElement('span');
        left.className = 'mr-mono small';
        left.textContent = String(pair.source || '') + ' → ' + String(pair.target || '');
        const right = document.createElement('span');
        right.className = 'small';
        right.textContent =
          String(pair.phase || J.MOVE_PHASES[phaseIdx]) +
          ' · ' +
          (pair.bytesLabel ? pair.bytesLabel + ' · ' : '') +
          (Number(pair.progress) || 0) +
          '%';
        lbl.append(left, right);

        const prog = document.createElement('div');
        prog.className = 'progress';
        const bar = document.createElement('div');
        bar.className =
          'progress-bar progress-bar-striped ' +
          (pair.status === 'running' ? 'progress-bar-animated ' : '') +
          J.progressColorClass(pair.status || active.status);
        bar.style.width = Math.max(0, Math.min(100, Number(pair.progress) || 0)) + '%';
        prog.appendChild(bar);
        row.append(lbl, prog);
        box.appendChild(row);
      });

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

    const type = J.inferJobType(active);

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
    dPill.className = J.statusPillClass(active.status);
    dPill.textContent = J.statusLabel(active.status, l);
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
    J.STAGES.forEach((name, idx) => {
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
      J.progressColorClass(active.status);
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
        logs: (active.logs || []).concat(['[' + J.nowTime() + '] INFO  Job started/resumed']),
      });
      shell.toast(l.toastStarted + active.id, '');
      J.render(main);
    });

    const btnPause = document.createElement('button');
    btnPause.type = 'button';
    btnPause.className = 'btn btn-sm btn-outline-warning';
    btnPause.textContent = l.btnPause;
    btnPause.disabled = active.status !== 'running';
    btnPause.addEventListener('click', () => {
      shell.jobs.update(active.id, {
        status: 'paused',
        logs: (active.logs || []).concat(['[' + J.nowTime() + '] WARN  Paused by operator']),
      });
      shell.toast(l.toastPaused + active.id, 'warn');
      J.render(main);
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
          '[' + J.nowTime() + '] INFO  Retrying from stage 01 Discovery',
        ]),
      };
      if (Array.isArray(active.unitProgress)) {
        retryPatch.unitProgress = active.unitProgress.map((up) =>
          Object.assign({}, up, { progress: 4, itemsDone: 0, status: 'running' }),
        );
      }
      shell.jobs.update(active.id, retryPatch);
      shell.toast(l.toastRetried + active.id, '');
      J.render(main);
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
          '[' + J.nowTime() + '] ERROR Cancelled by operator — source untouched',
        ]),
      });
      shell.toast(l.toastCancelled + active.id, 'error');
      J.render(main);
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
    const l = J.TXT[lang] || J.TXT.es;
    const jobs = shell.jobs.list().filter((j) => J.matchesFilter(j, J.state.activeFilter));
    const active = jobs.find((j) => j.id === J.state.selectedId) || null;
    existing.replaceWith(buildDetailCard(active, l, main));
  }

  J.renderTypeSpecificPanel = renderTypeSpecificPanel;
  J.buildDetailCard = buildDetailCard;
  J.refreshDetailOnly = refreshDetailOnly;
})();
