/* MovieRecord Storage — 4-step STORAGE_MOVE flow */
(function () {
  'use strict';
  const S = (window.__MR_STORAGE__ = window.__MR_STORAGE__ || {});
  const { TXT, lang, l10n, el, readJson, state, store, syncUrl, writeJson } = S;

  function openMoveFlow(main, prefillPaths, prefillUnitId) {
    state.viewMode = 'move';
    S.moveState.step = 1;
    if (Array.isArray(prefillPaths) && prefillPaths.length) {
      S.moveState.sourcePaths = prefillPaths.slice();
    } else if (!S.moveState.sourcePaths.length) {
      S.moveState.sourcePaths = ['/series/Star Horizon/S01E01.mkv'];
    }
    const onlineUnits = S.units.filter((u) => u.status === 'online');
    S.moveState.sourceUnitId =
      prefillUnitId || S.moveState.sourceUnitId || (onlineUnits[0] ? onlineUnits[0].id : '');
    const srcUnit = S.units.find((u) => u.id === S.moveState.sourceUnitId);
    S.moveState.mode = srcUnit && srcUnit.readOnly ? 'copy' : 'move';
    const otherWritable = S.units.find(
      (u) => u.status === 'online' && !u.readOnly && u.id !== S.moveState.sourceUnitId,
    );
    if (!S.moveState.targetUnitId && otherWritable) S.moveState.targetUnitId = otherWritable.id;
    syncUrl();
    S.render(main);
  }

  function renderMoveFlow(l, main) {
    const wrap = el('div', 'mr-st-flow');
    const stepLabels = [
      { id: '1', label: '1. Origen' },
      { id: '2', label: '2. Destino' },
      { id: '3', label: '3. Políticas' },
      { id: '4', label: '4. Dry-Run y Lanzamiento' },
    ];
    const stepperBar = el('div', 'd-flex flex-wrap gap-2 mb-3');
    stepLabels.forEach((s, idx) => {
      const n = idx + 1;
      const b = el(
        'button',
        'btn btn-sm ' + (S.moveState.step === n ? 'btn-primary' : 'btn-outline-secondary'),
        s.label,
      );
      b.type = 'button';
      b.addEventListener('click', () => {
        S.moveState.step = n;
        S.render(main);
      });
      stepperBar.appendChild(b);
    });
    wrap.appendChild(stepperBar);

    const card = el('section', 'mr-st-card');
    const srcUnit = S.units.find((u) => u.id === S.moveState.sourceUnitId) || S.units[0] || null;
    const isSourceRO = !!(srcUnit && srcUnit.access === 'ro');
    const tgtUnit = S.units.find((u) => u.id === S.moveState.targetUnitId) || null;
    const isCrossAgent =
      srcUnit &&
      tgtUnit &&
      (srcUnit.kind === 'local_agent' || srcUnit.agentId) &&
      (tgtUnit.kind === 'local_agent' || tgtUnit.agentId) &&
      srcUnit.id !== tgtUnit.id &&
      srcUnit.agentId !== tgtUnit.agentId;
    const crossAgentReachable = !(tgtUnit && tgtUnit.reachable === false);

    if (S.moveState.step === 1) {
      card.appendChild(el('h2', 'mr-st-card__title', 'Paso 1 · Origen'));
      const uSel = el('select', 'form-select form-select-sm mb-2');
      S.units.forEach((u) => {
        const opt = el('option', '', u.name + (u.access === 'ro' ? ' (RO)' : '') + ' · ' + u.status);
        opt.value = u.id;
        if (u.id === S.moveState.sourceUnitId) opt.selected = true;
        uSel.appendChild(opt);
      });
      uSel.addEventListener('change', () => {
        S.moveState.sourceUnitId = uSel.value;
        const nu = S.units.find((u) => u.id === uSel.value);
        S.moveState.mode = nu && nu.access === 'ro' ? 'copy' : 'move';
        S.render(main);
      });
      card.append(el('label', 'form-label small fw-semibold', 'Unidad de origen'), uSel);

      if (isSourceRO) {
        const warn = el('div', 'mr-st-admin-notice mb-2');
        warn.setAttribute('role', 'alert');
        warn.appendChild(
          el(
            'span',
            'small fw-semibold',
            'Unidad de solo lectura (RO): "Mover" está bloqueado. Solo se permite "Copiar" manteniendo el origen intacto.',
          ),
        );
        card.appendChild(warn);
      }

      const modeRow = el('div', 'd-flex gap-2 mb-3');
      const mvBtn = el(
        'button',
        'btn btn-sm ' + (S.moveState.mode === 'move' ? 'btn-primary' : 'btn-outline-secondary'),
        'Mover',
      );
      mvBtn.type = 'button';
      mvBtn.disabled = isSourceRO;
      mvBtn.addEventListener('click', () => {
        S.moveState.mode = 'move';
        S.render(main);
      });
      const cpBtn = el(
        'button',
        'btn btn-sm ' + (S.moveState.mode === 'copy' ? 'btn-primary' : 'btn-outline-secondary'),
        'Copiar (origen intacto)',
      );
      cpBtn.type = 'button';
      cpBtn.addEventListener('click', () => {
        S.moveState.mode = 'copy';
        S.render(main);
      });
      modeRow.append(mvBtn, cpBtn);
      card.appendChild(modeRow);

      const expHost = el('div');
      if (
        window.MovieRecordSelectableExplorer &&
        typeof window.MovieRecordSelectableExplorer.create === 'function'
      ) {
        window.MovieRecordSelectableExplorer.create(expHost, {
          tree: store().getTree(),
          stateKey: 'storage-move-src',
          allowFiles: true,
          selectedPaths: S.moveState.sourcePaths,
          lang: lang(),
          onChange: (paths) => {
            S.moveState.sourcePaths = Array.isArray(paths) ? paths : [];
          },
        });
      }
      card.appendChild(expHost);
    } else if (S.moveState.step === 2) {
      card.appendChild(el('h2', 'mr-st-card__title', 'Paso 2 · Destino'));
      const tSel = el('select', 'form-select form-select-sm mb-2');
      S.units.forEach((u) => {
        const disabled = u.status === 'offline' || u.access === 'ro' || u.totalGiB == null;
        const reason =
          u.status === 'offline'
            ? ' (offline)'
            : u.access === 'ro'
              ? ' (Solo lectura)'
              : u.totalGiB == null
                ? ' (cuota desconocida)'
                : '';
        const opt = el('option', '', u.name + reason);
        opt.value = u.id;
        opt.disabled = disabled;
        if (u.id === S.moveState.targetUnitId) opt.selected = true;
        tSel.appendChild(opt);
      });
      tSel.addEventListener('change', () => {
        S.moveState.targetUnitId = tSel.value;
        S.render(main);
      });
      card.append(el('label', 'form-label small fw-semibold', 'Unidad de destino'), tSel);

      if (isCrossAgent) {
        const netBox = el('div', 'mr-st-admin-notice mb-2');
        netBox.appendChild(
          el(
            'span',
            'small',
            crossAgentReachable
              ? 'Red local_agent A → local_agent B alcanzable · Token efímero de transferencia activo.'
              : 'Bloqueado: local_agent B no es alcanzable desde local_agent A.',
          ),
        );
        card.appendChild(netBox);
      }

      const pathIn = el('input', 'form-control form-control-sm mr-mono mb-2');
      pathIn.type = 'text';
      pathIn.value = S.moveState.targetSubpath;
      pathIn.addEventListener('input', () => {
        S.moveState.targetSubpath = pathIn.value;
      });
      card.append(el('label', 'form-label small fw-semibold', 'Carpeta de destino'), pathIn);

      const newSubIn = el('input', 'form-control form-control-sm mr-mono');
      newSubIn.type = 'text';
      newSubIn.placeholder = 'Opcional: nueva subcarpeta';
      newSubIn.value = S.moveState.newSubfolder;
      newSubIn.addEventListener('input', () => {
        S.moveState.newSubfolder = newSubIn.value;
      });
      card.append(
        el('label', 'form-label small fw-semibold', 'Nueva subcarpeta (opcional)'),
        newSubIn,
      );
    } else if (S.moveState.step === 3) {
      card.appendChild(el('h2', 'mr-st-card__title', 'Paso 3 · Políticas'));

      const sidecarSel = el('select', 'form-select form-select-sm mb-2');
      [
        ['move_with_main', 'Mover con el principal'],
        ['leave_source', 'Dejar en origen'],
        ['review_orphans', 'Enviar huérfanos a revisión'],
      ].forEach(([v, txt]) => {
        const o = el('option', '', txt);
        o.value = v;
        if (S.moveState.sidecarPolicy === v) o.selected = true;
        sidecarSel.appendChild(o);
      });
      sidecarSel.addEventListener('change', () => {
        S.moveState.sidecarPolicy = sidecarSel.value;
      });
      card.append(el('label', 'form-label small fw-semibold', 'Sidecars'), sidecarSel);

      const colSel = el('select', 'form-select form-select-sm mb-2');
      [
        ['block', 'Bloquear'],
        ['skip', 'Omitir'],
        ['keep_both', 'Conservar ambos con sufijo'],
        ['quarantine_existing', 'Cuarentena del existente'],
      ].forEach(([v, txt]) => {
        const o = el('option', '', txt);
        o.value = v;
        if (S.moveState.collisionPolicy === v) o.selected = true;
        colSel.appendChild(o);
      });
      colSel.addEventListener('change', () => {
        S.moveState.collisionPolicy = colSel.value;
      });
      card.append(el('label', 'form-label small fw-semibold', 'Colisiones'), colSel);

      const dispBox = el('div', 'mr-st-rule-box mt-2');
      dispBox.appendChild(
        el(
          'div',
          'small fw-semibold mb-1',
          'Disposición de origen (por defecto: .mr-quarantine/ en origen)',
        ),
      );
      const delLbl = el('label', 'form-check d-flex align-items-center gap-2');
      const delCb = el('input', 'form-check-input mt-0');
      delCb.type = 'checkbox';
      delCb.checked = S.moveState.sourceDisposition === 'delete_after_sha256';
      delCb.addEventListener('change', () => {
        S.moveState.sourceDisposition = delCb.checked ? 'delete_after_sha256' : 'quarantine';
        if (!delCb.checked) S.moveState.confirmAutoDelete = false;
        S.render(main);
      });
      delLbl.append(
        delCb,
        el('span', 'small', 'Eliminar origen automáticamente tras verificar SHA-256'),
      );
      dispBox.appendChild(delLbl);

      if (S.moveState.sourceDisposition === 'delete_after_sha256') {
        const confLbl = el('label', 'form-check d-flex align-items-center gap-2 mt-1');
        const confCb = el('input', 'form-check-input mt-0');
        confCb.type = 'checkbox';
        confCb.checked = !!S.moveState.confirmAutoDelete;
        confCb.addEventListener('change', () => {
          S.moveState.confirmAutoDelete = confCb.checked;
        });
        confLbl.append(
          confCb,
          el(
            'span',
            'small text-danger',
            'Confirmo que el borrado automático tras SHA-256 es irreversible.',
          ),
        );
        dispBox.appendChild(confLbl);
      }
      card.appendChild(dispBox);
    } else {
      card.appendChild(
        el('h2', 'mr-st-card__title', 'Paso 4 · Vista previa Dry-Run y Lanzamiento'),
      );
      const dynWarn = el('div', 'mr-st-admin-notice mb-2');
      dynWarn.appendChild(
        el(
          'span',
          'small',
          'Aviso: mover ficheros fuera de la raíz de una biblioteca dinámica puede excluirlos de su revisión activa.',
        ),
      );
      card.appendChild(dynWarn);

      const tbl = el('table', 'table table-sm mr-mono small mb-3');
      const thead = el('thead');
      const hr = el('tr');
      ['Antes (Origen)', 'Después (Destino)', 'Δ Espacio'].forEach((h) =>
        hr.appendChild(el('th', '', h)),
      );
      thead.appendChild(hr);
      const tbody = el('tbody');
      const items = S.moveState.sourcePaths.length
        ? S.moveState.sourcePaths
        : ['/series/Star Horizon/S01E01.mkv'];
      const destBase =
        S.moveState.targetSubpath + (S.moveState.newSubfolder ? S.moveState.newSubfolder + '/' : '');
      const estimateGiB = (p) => {
        const s = String(p || '');
        let h = 0;
        for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 97;
        return Number((1.2 + (h % 45) * 0.15).toFixed(1));
      };
      items.forEach((p) => {
        const sz = estimateGiB(p);
        const tr = el('tr');
        tr.append(
          el('td', '', (srcUnit ? srcUnit.name : 'SRC') + ' ' + p),
          el('td', '', (tgtUnit ? tgtUnit.name : 'DST') + ' ' + destBase + p.split('/').pop()),
          el('td', '', (S.moveState.mode === 'copy' ? '0.0' : '+' + sz.toFixed(1)) + ' GiB / -' + sz.toFixed(1) + ' GiB'),
        );
        tbody.appendChild(tr);
      });
      tbl.append(thead, tbody);
      card.appendChild(tbl);

      const queueBtn = el('button', 'btn btn-sm btn-primary', 'Encolar trabajo STORAGE_MOVE');
      queueBtn.type = 'button';
      queueBtn.disabled =
        (isCrossAgent && !crossAgentReachable) ||
        (S.moveState.sourceDisposition === 'delete_after_sha256' && !S.moveState.confirmAutoDelete);
      queueBtn.addEventListener('click', () => {
        const id = 'JOB-MV-' + String(Date.now()).slice(-4);
        const job = {
          id,
          type: 'STORAGE_MOVE',
          title:
            (S.moveState.mode === 'copy' ? 'Copiar' : 'Mover') +
            ' ' +
            items.length +
            ' elemento(s) → ' +
            (tgtUnit ? tgtUnit.name : 'Destino'),
          source:
            (srcUnit ? srcUnit.name : 'SRC') +
            ' → ' +
            (tgtUnit ? tgtUnit.name : 'DST') +
            ' ' +
            destBase,
          status: 'queued',
          progress: 0,
          stage: 0,
          itemsDone: 0,
          itemsTotal: items.length,
          warnings: 0,
          errors: 0,
          leaseOwner: 'pending',
          movePairs: items.map((p) => ({
            source: (srcUnit ? srcUnit.name : 'SRC') + ' ' + p,
            target: (tgtUnit ? tgtUnit.name : 'DST') + ' ' + destBase,
            phase: 'PREFLIGHT',
            progress: 0,
            bytesLabel: estimateGiB(p).toFixed(1) + ' GiB',
            status: 'queued',
          })),
          logs: [
            '[' + new Date().toISOString().slice(11, 19) + '] INFO  Queued STORAGE_MOVE job ' + id,
          ],
        };
        const existing = readJson(S.STORAGE_MOVE_QUEUE_KEY, []);
        const nextList = Array.isArray(existing) ? existing.concat([job]) : [job];
        writeJson(S.STORAGE_MOVE_QUEUE_KEY, nextList);
        if (window.MovieRecordShell && window.MovieRecordShell.toast) {
          window.MovieRecordShell.toast('Trabajo encolado: ' + id, '');
        }
        window.location.href = 'jobs.html?type=storage';
      });
      card.appendChild(queueBtn);
    }

    const navFoot = el('div', 'd-flex justify-content-between mt-3');
    const prevBtn = el('button', 'btn btn-sm btn-outline-secondary', '← Anterior');
    prevBtn.type = 'button';
    prevBtn.disabled = S.moveState.step <= 1;
    prevBtn.addEventListener('click', () => {
      S.moveState.step = Math.max(1, S.moveState.step - 1);
      S.render(main);
    });
    const nextBtn = el('button', 'btn btn-sm btn-primary', 'Siguiente →');
    nextBtn.type = 'button';
    nextBtn.disabled = S.moveState.step >= 4;
    nextBtn.addEventListener('click', () => {
      S.moveState.step = Math.min(4, S.moveState.step + 1);
      S.render(main);
    });
    navFoot.append(prevBtn, nextBtn);
    card.appendChild(navFoot);
    wrap.appendChild(card);
    return wrap;
  }


  S.openMoveFlow = openMoveFlow;
  S.renderMoveFlow = renderMoveFlow;
})();
