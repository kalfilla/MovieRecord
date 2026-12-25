/* MovieRecord Storage — 4-step Guided Wizard */
(function () {
  'use strict';
  const S = (window.__MR_STORAGE__ = window.__MR_STORAGE__ || {});
  const { TXT, lang, l10n, CRON_DOW, DAYS, buildCronExpression, buildCronSummary, buildWizardFooter, effectiveRule, el, getScanContentTypes, makeChipBox, navigateWizardStep, openConfigModal, renderRuleChainEditor, resetRunOverride, saveFlow, setRunOverride, store } = S;

  function renderScanStep(l, main) {
    const card = el('section', 'mr-st-card');
    const head = el('div', 'mr-st-card__head');
    const hLeft = el('div');
    hLeft.append(el('h2', 'mr-st-card__title', l.scanTitle));
    hLeft.append(el('p', 'small text-body-secondary mb-0', l.scanSub));
    head.appendChild(hLeft);
    card.appendChild(head);

    if (S.flow.lastScanJobId) {
      const callout = el('div', 'mr-st-callout mr-st-callout--ok');
      callout.appendChild(el('span', 'mr-mono', l.scanCreated + S.flow.lastScanJobId));
      const jump = el('a', 'btn btn-sm btn-outline-success', l.jumpToJob);
      jump.href = 'jobs.html?type=storage&job=' + encodeURIComponent(S.flow.lastScanJobId);
      callout.appendChild(jump);
      card.appendChild(callout);
    }

    const grid = el('div', 'mr-st-scan-grid');

    // Target units
    const uBox = el('div', 'mr-st-rule-box');
    uBox.appendChild(el('h3', 'mr-st-rule-box__title', l.targetUnits));
    const uList = el('div', 'mr-st-unit-pick');
    S.units.forEach((u) => {
      const disabled = u.status === 'offline';
      const checked = !disabled && S.scanState.selectedUnits.includes(u.id);
      const row = el(
        'label',
        'mr-st-unit-pick-row' + (checked ? ' is-selected' : '') + (disabled ? ' is-disabled' : ''),
      );
      const left = el('div', 'd-flex align-items-center gap-2');
      const cb = el('input', 'form-check-input mt-0');
      cb.type = 'checkbox';
      cb.disabled = disabled;
      cb.checked = checked;
      cb.addEventListener('change', () => {
        if (cb.checked) {
          if (!S.scanState.selectedUnits.includes(u.id)) S.scanState.selectedUnits.push(u.id);
        } else {
          S.scanState.selectedUnits = S.scanState.selectedUnits.filter((id) => id !== u.id);
        }
        S.render(main);
      });
      left.append(cb, el('span', 'mr-mono small fw-semibold', u.name));
      row.append(
        left,
        el(
          'span',
          'mr-st-pill ' + (disabled ? 'mr-st-pill--error' : 'mr-st-pill--ok'),
          disabled ? l.statusOffline : l.statusOnline,
        ),
      );
      uList.appendChild(row);
    });
    uBox.appendChild(uList);
    grid.appendChild(uBox);

    // Scope & deep inspection
    const sBox = el('div', 'mr-st-rule-box');
    sBox.appendChild(el('h3', 'mr-st-rule-box__title', l.scopeTitle));
    [
      ['full', l.scopeFull],
      ['partial', l.scopePartial],
      ['new', l.scopeNew],
      ['subpath', l.scopeSubpath],
    ].forEach(([val, txt]) => {
      const lbl = el('label', 'form-check d-flex align-items-center gap-2');
      const r = el('input', 'form-check-input mt-0');
      r.type = 'radio';
      r.name = 'mr-scan-scope';
      r.checked = S.scanState.scope === val;
      r.addEventListener('change', () => {
        S.scanState.scope = val;
        S.render(main);
      });
      lbl.append(r, el('span', 'small', txt));
      sBox.appendChild(lbl);
    });
    if (S.scanState.scope === 'subpath') {
      if (!Array.isArray(S.scanState.selectedSubpaths)) S.scanState.selectedSubpaths = [];
      const ddWrap = el('div', 'mr-st-subpath-dropdown');
      const toggleRow = el('div', 'd-flex flex-wrap align-items-center gap-2 mt-2');
      const toggleBtn = el(
        'button',
        'btn btn-sm btn-outline-primary',
        (S.scanState.subpathDropdownOpen ? '▾ ' : '▸ ') +
          'Seleccionar carpetas (' +
          S.scanState.selectedSubpaths.length +
          ')',
      );
      toggleBtn.type = 'button';
      toggleBtn.setAttribute('aria-expanded', String(!!S.scanState.subpathDropdownOpen));
      toggleBtn.addEventListener('click', () => {
        S.scanState.subpathDropdownOpen = !S.scanState.subpathDropdownOpen;
        S.render(main);
      });
      toggleRow.appendChild(toggleBtn);

      S.scanState.selectedSubpaths.forEach((p) => {
        toggleRow.appendChild(el('span', 'mr-st-pill mr-st-pill--info mr-mono small', p));
      });
      ddWrap.appendChild(toggleRow);

      if (S.scanState.subpathDropdownOpen) {
        const explorerHost = el('div', 'mr-st-subpath-explorer mt-2');
        const rootTree = store().getTree();
        const checkedUnitIds = new Set(S.scanState.selectedUnits || []);
        const filteredChildren = (rootTree.children || []).filter(() =>
          checkedUnitIds.size >= 0 ? true : false,
        );
        if (
          window.MovieRecordSelectableExplorer &&
          typeof window.MovieRecordSelectableExplorer.create === 'function'
        ) {
          window.MovieRecordSelectableExplorer.create(explorerHost, {
            id: 'scan-subpath-explorer',
            nodes: filteredChildren,
            selectable: true,
            selectedPaths: S.scanState.selectedSubpaths,
            onSelectionChange: (paths) => {
              S.scanState.selectedSubpaths = Array.isArray(paths) ? paths : [];
              S.scanState.subpath = S.scanState.selectedSubpaths.join(', ');
            },
          });
        } else {
          explorerHost.appendChild(
            el('p', 'small text-body-secondary mb-0', 'Explorador no disponible.'),
          );
        }
        ddWrap.appendChild(explorerHost);
      }
      sBox.appendChild(ddWrap);
    }

    // Probes (Pruebas) summary chips + Configure modal trigger
    const PROBE_CATALOG = [
      {
        id: 'ffprobe',
        label: 'ffprobe',
        cost: 'Rápido',
        desc: 'Metadatos de contenedor, códecs y pistas.',
      },
      {
        id: 'mediainfo',
        label: 'mediainfo',
        cost: 'Medio',
        desc: 'Análisis extendido de streams y bitrates.',
      },
      {
        id: 'partialSha256',
        label: 'Checksum SHA-256 parcial',
        cost: 'Medio',
        desc: 'Huella de cabecera/pie para detección de duplicados.',
      },
      {
        id: 'subtitleExtract',
        label: 'Extracción de subtítulos',
        cost: 'Rápido',
        desc: 'Indexa pistas SRT/ASS embebidas.',
      },
      {
        id: 'thumbnails',
        label: 'Miniaturas / Keyframes',
        cost: 'Alto',
        desc: 'Genera capturas de vista previa.',
      },
    ];
    if (!S.scanState.probes || typeof S.scanState.probes !== 'object') {
      S.scanState.probes = {
        ffprobe: !!S.scanState.ffprobe,
        mediainfo: !!S.scanState.mediainfo,
        partialSha256: true,
        subtitleExtract: false,
        thumbnails: false,
      };
    }

    sBox.appendChild(el('h3', 'mr-st-rule-box__title mt-2', l.deepTitle));
    const probeSummary = el('div', 'd-flex flex-wrap align-items-center gap-1 mb-2');
    const enabledProbes = PROBE_CATALOG.filter((p) => S.scanState.probes[p.id]);
    if (enabledProbes.length) {
      enabledProbes.forEach((p) => {
        probeSummary.appendChild(
          el('span', 'mr-st-pill mr-st-pill--info', p.label + ' · ' + p.cost),
        );
      });
    } else {
      probeSummary.appendChild(el('span', 'small text-body-secondary', 'Ninguna prueba activa'));
    }
    const cfgProbesBtn = el('button', 'btn btn-sm btn-outline-secondary', 'Configurar pruebas');
    cfgProbesBtn.type = 'button';
    cfgProbesBtn.addEventListener('click', () => {
      S.scanState.probesModalOpen = true;
      S.render(main);
    });
    probeSummary.appendChild(cfgProbesBtn);
    sBox.appendChild(probeSummary);

    if (S.scanState.probesModalOpen) {
      const backdrop = el('div', 'mr-st-modal-backdrop');
      backdrop.setAttribute('role', 'dialog');
      backdrop.setAttribute('aria-modal', 'true');
      const modal = el('div', 'mr-st-modal');
      const mHead = el('div', 'mr-st-modal__head');
      mHead.appendChild(el('h3', 'mr-st-card__title mb-0', 'Configurar pruebas de escaneo'));
      const closeBtn = el('button', 'btn btn-sm btn-outline-secondary', '✕');
      closeBtn.type = 'button';
      closeBtn.addEventListener('click', () => {
        S.scanState.probesModalOpen = false;
        S.render(main);
      });
      mHead.appendChild(closeBtn);
      modal.appendChild(mHead);

      const pGrid = el('div', 'mr-st-probes-grid');
      PROBE_CATALOG.forEach((p) => {
        const card = el('label', 'mr-st-probe-card');
        const cb = el('input', 'form-check-input mt-0');
        cb.type = 'checkbox';
        cb.checked = !!S.scanState.probes[p.id];
        cb.addEventListener('change', () => {
          S.scanState.probes[p.id] = cb.checked;
          if (p.id === 'ffprobe' || p.id === 'mediainfo') S.scanState[p.id] = cb.checked;
        });
        const info = el('div');
        const top = el('div', 'd-flex align-items-center justify-content-between gap-2');
        top.append(
          el('strong', 'small', p.label),
          el(
            'span',
            'mr-st-pill ' +
              (p.cost === 'Alto'
                ? 'mr-st-pill--warn'
                : p.cost === 'Medio'
                  ? 'mr-st-pill--info'
                  : 'mr-st-pill--ok'),
            p.cost,
          ),
        );
        info.append(top, el('div', 'small text-body-secondary', p.desc));
        card.append(cb, info);
        pGrid.appendChild(card);
      });
      modal.appendChild(pGrid);

      const mFoot = el('div', 'd-flex justify-content-end gap-2 mt-3');
      const saveBtn = el('button', 'btn btn-sm btn-primary', 'Aplicar pruebas');
      saveBtn.type = 'button';
      saveBtn.addEventListener('click', () => {
        S.scanState.probesModalOpen = false;
        S.render(main);
      });
      mFoot.appendChild(saveBtn);
      modal.appendChild(mFoot);
      backdrop.appendChild(modal);
      sBox.appendChild(backdrop);
    }
    grid.appendChild(sBox);

    // Technical file categories & Kodi-compatible .nfo sidecar option
    const cBox = el('div', 'mr-st-rule-box');
    cBox.appendChild(el('h3', 'mr-st-rule-box__title', l.contentTitle));
    getScanContentTypes(l).forEach(({ key, label }) => {
      const lbl = el('label', 'form-check d-flex align-items-center gap-2');
      const cb = el('input', 'form-check-input mt-0');
      cb.type = 'checkbox';
      cb.checked = S.scanState.contentTypes[key] !== false;
      cb.addEventListener('change', () => {
        S.scanState.contentTypes[key] = cb.checked;
      });
      lbl.append(cb, el('span', 'small', label));
      cBox.appendChild(lbl);
    });
    const nfoSep = el('hr', 'my-2');
    cBox.appendChild(nfoSep);
    const nfoLbl = el('label', 'form-check form-switch d-flex align-items-center gap-2 mb-1');
    const nfoCb = el('input', 'form-check-input mt-0');
    nfoCb.type = 'checkbox';
    nfoCb.checked = S.scanState.generateKodiNfo !== false;
    nfoCb.addEventListener('change', () => {
      S.scanState.generateKodiNfo = nfoCb.checked;
    });
    nfoLbl.append(nfoCb, el('span', 'small fw-semibold', l.kodiNfoLbl));
    cBox.appendChild(nfoLbl);
    cBox.appendChild(el('p', 'small text-body-secondary mb-0', l.kodiNfoNote));
    grid.appendChild(cBox);

    // Visual CRON scheduler
    const schBox = el('div', 'mr-st-rule-box');
    schBox.appendChild(el('h3', 'mr-st-rule-box__title', l.schedTitle));
    const freqRow = el('div', 'd-flex flex-wrap gap-1');
    [
      ['manual', l.freqManual],
      ['daily', l.freqDaily],
      ['weekly', l.freqWeekly],
      ['monthly', l.freqMonthly],
    ].forEach(([val, txt]) => {
      const b = el(
        'button',
        'btn btn-sm ' + (S.scanState.cronFreq === val ? 'btn-primary' : 'btn-outline-secondary'),
        txt,
      );
      b.type = 'button';
      b.addEventListener('click', () => {
        S.scanState.cronFreq = val;
        S.render(main);
      });
      freqRow.appendChild(b);
    });
    schBox.appendChild(freqRow);

    if (S.scanState.cronFreq !== 'manual') {
      const tRow = el('div', 'mr-st-form-row');
      const hIn = el('input', 'form-control form-control-sm mr-mono');
      hIn.type = 'number';
      hIn.min = '0';
      hIn.max = '23';
      hIn.value = S.scanState.cronHour;
      hIn.addEventListener('input', () => {
        S.scanState.cronHour = hIn.value;
        updateCronPreview(l);
      });
      const mIn = el('input', 'form-control form-control-sm mr-mono');
      mIn.type = 'number';
      mIn.min = '0';
      mIn.max = '59';
      mIn.value = S.scanState.cronMin;
      mIn.addEventListener('input', () => {
        S.scanState.cronMin = mIn.value;
        updateCronPreview(l);
      });
      const hWrap = el('div');
      hWrap.append(el('label', 'form-label small mb-1', l.hourLbl), hIn);
      const mWrap = el('div');
      mWrap.append(el('label', 'form-label small mb-1', l.minLbl), mIn);
      tRow.append(hWrap, mWrap);
      schBox.appendChild(tRow);
    }

    if (S.scanState.cronFreq === 'weekly') {
      const lang = window.MovieRecordShell.prefs.get().language;
      const dayNames = DAYS[lang] || DAYS.es;
      const pills = el('div', 'mr-st-day-pills');
      CRON_DOW.forEach((dow, idx) => {
        const active = S.scanState.cronDays.includes(dow);
        const dp = el('button', 'mr-st-day-pill', dayNames[idx]);
        dp.type = 'button';
        dp.setAttribute('aria-pressed', String(active));
        dp.addEventListener('click', () => {
          if (active) {
            if (S.scanState.cronDays.length > 1) {
              S.scanState.cronDays = S.scanState.cronDays.filter((x) => x !== dow);
            }
          } else {
            S.scanState.cronDays.push(dow);
          }
          S.render(main);
        });
        pills.appendChild(dp);
      });
      schBox.appendChild(pills);
    }

    if (S.scanState.cronFreq === 'monthly') {
      const domIn = el('input', 'form-control form-control-sm mr-mono');
      domIn.type = 'number';
      domIn.min = '1';
      domIn.max = '28';
      domIn.value = S.scanState.cronDom;
      domIn.addEventListener('input', () => {
        S.scanState.cronDom = domIn.value;
        updateCronPreview(l);
      });
      const dWrap = el('div');
      dWrap.append(el('label', 'form-label small mb-1', l.domLbl), domIn);
      schBox.appendChild(dWrap);
    }

    const preview = el('div', 'mr-st-cron-preview');
    const sumEl = el('span', 'small', buildCronSummary(l));
    sumEl.id = 'mr-st-cron-summary';
    const exprEl = el('code', 'mr-st-cron-expr', 'CRON: ' + buildCronExpression());
    exprEl.id = 'mr-st-cron-expr';
    preview.append(sumEl, exprEl);
    schBox.appendChild(preview);
    grid.appendChild(schBox);

    card.appendChild(grid);

    // Multi-select Folder Tree Picker across registered roots
    const treeBox = el('div', 'mr-st-rule-box');
    const treeHead = el('div', 'mr-st-rule-box__head');
    const treeLeft = el('div');
    treeLeft.append(el('h3', 'mr-st-rule-box__title', l.folderTreeLbl));
    treeLeft.append(el('p', 'small text-body-secondary mb-0', l.folderTreeHint));
    const treeCountPill = el(
      'span',
      'mr-st-pill ' + (S.scanState.selectedPaths.length ? 'mr-st-pill--info' : ''),
      l.folderTreeSelected(S.scanState.selectedPaths.length),
    );
    treeCountPill.id = 'mr-st-folder-count';
    treeHead.append(treeLeft, treeCountPill);
    treeBox.appendChild(treeHead);

    const pickerSlot = el('div', 'mr-st-folder-picker-slot');
    if (
      window.MovieRecordFolderTreePicker &&
      typeof window.MovieRecordFolderTreePicker.render === 'function'
    ) {
      window.MovieRecordFolderTreePicker.render(pickerSlot, {
        tree: store().getTree(),
        selectedPaths: S.scanState.selectedPaths,
        onChange(paths) {
          S.scanState.selectedPaths = Array.isArray(paths) ? paths.slice() : [];
          const pill = document.getElementById('mr-st-folder-count');
          if (pill) {
            pill.textContent = l.folderTreeSelected(S.scanState.selectedPaths.length);
            pill.className =
              'mr-st-pill ' + (S.scanState.selectedPaths.length ? 'mr-st-pill--info' : '');
          }
        },
      });
    } else {
      pickerSlot.appendChild(el('p', 'small text-body-secondary mb-0', l.folderTreeUnavailable));
    }
    treeBox.appendChild(pickerSlot);
    card.appendChild(treeBox);

    card.appendChild(
      buildWizardFooter(l, main, {
        nextLabel: l.runScan,
        onNext: () => launchScanJob(l, main),
      }),
    );

    return card;
  }

  function updateCronPreview(l) {
    const s = document.getElementById('mr-st-cron-summary');
    const e = document.getElementById('mr-st-cron-expr');
    if (s) s.textContent = buildCronSummary(l);
    if (e) e.textContent = 'CRON: ' + buildCronExpression();
  }

  function launchScanJob(l, main) {
    const picked = S.units.filter(
      (u) => u.status === 'online' && S.scanState.selectedUnits.includes(u.id),
    );
    if (!picked.length) {
      window.MovieRecordShell.toast(l.selectOneUnit, 'warn');
      return;
    }
    const perUnit = picked.map((u, idx) => {
      const tot = Math.max(80, u.fileCount || 180 + idx * 60);
      return {
        unit: u.name,
        progress: 12 + idx * 4,
        itemsDone: Math.round(tot * 0.12),
        itemsTotal: tot,
        status: 'running',
        speed: 140 - idx * 18 + ' files/s',
      };
    });
    const totalItems = perUnit.reduce((s, p) => s + p.itemsTotal, 0);
    const job = window.MovieRecordShell.jobs.add({
      type: 'STORAGE_SCAN',
      title: 'Escaneo ' + S.scanState.scope + ' · ' + picked.map((u) => u.name).join(', '),
      source:
        picked.map((u) => u.path).join(' + ') +
        (S.scanState.cronFreq !== 'manual' ? ' · CRON ' + buildCronExpression() : ''),
      status: 'running',
      progress: 10,
      stage: 1,
      itemsTotal: totalItems,
      itemsDone: Math.round(totalItems * 0.1),
      ffprobe: S.scanState.ffprobe,
      mediainfo: S.scanState.mediainfo,
      contentTypes: Object.assign({}, S.scanState.contentTypes),
      generateKodiNfo: S.scanState.generateKodiNfo !== false,
      unitProgress: perUnit,
      logs: [
        '[' +
          new Date().toISOString().slice(11, 19) +
          '] INFO  Queued parallel scan on ' +
          picked.length +
          ' unit(s)',
        '[' +
          new Date().toISOString().slice(11, 19) +
          '] INFO  Scope=' +
          S.scanState.scope +
          ' ffprobe=' +
          S.scanState.ffprobe +
          ' mediainfo=' +
          S.scanState.mediainfo,
      ],
    });
    S.flow.lastScanJobId = job.id;
    S.flow.completed.scan = true;
    saveFlow();
    window.MovieRecordShell.toast(l.scanCreated + job.id, '');
    navigateWizardStep('rules', main);
  }

  /* ---------------- Wizard Step 2: Run Rules (Inherited / Override) ---------------- */

  function renderRuleBadge(overridden, key, l, main) {
    const grp = el('div', 'd-flex align-items-center gap-1');
    grp.appendChild(
      el(
        'span',
        'mr-st-pill ' + (overridden ? 'mr-st-pill--override' : 'mr-st-pill--info'),
        overridden ? l.overrideBadge : l.inheritedBadge,
      ),
    );
    if (overridden) {
      const rb = el('button', 'btn btn-sm btn-outline-secondary py-0 px-1', l.resetToGlobal);
      rb.type = 'button';
      rb.addEventListener('click', () => {
        resetRunOverride(key);
        S.render(main);
      });
      grp.appendChild(rb);
    }
    return grp;
  }

  function renderWizardRulesStep(l, main) {
    const card = el('section', 'mr-st-card');
    const head = el('div', 'mr-st-card__head');
    const hLeft = el('div');
    hLeft.append(el('h2', 'mr-st-card__title', l.rulesTitle));
    hLeft.append(el('p', 'small text-body-secondary mb-0', l.rulesSub));
    const gLink = el('button', 'btn btn-sm btn-outline-secondary', l.editGlobalLink);
    gLink.type = 'button';
    gLink.addEventListener('click', () => openConfigModal('global-rules', main));
    head.append(hLeft, gLink);
    card.appendChild(head);

    const rulesGrid = el('div', 'mr-st-rules-grid');

    // Layout & toggles
    const effLayout = effectiveRule('layout');
    const effEs = effectiveRule('esTitles');
    const effTech = effectiveRule('keepTech');
    const bLayout = el(
      'div',
      'mr-st-rule-box' +
        (effLayout.overridden || effEs.overridden || effTech.overridden
          ? ' mr-st-rule-box--override'
          : ''),
    );
    const blHead = el('div', 'mr-st-rule-box__head');
    blHead.append(
      el('h3', 'mr-st-rule-box__title', l.layoutLbl),
      renderRuleBadge(effLayout.overridden, 'layout', l, main),
    );
    bLayout.appendChild(blHead);
    [
      ['work', l.layoutWork],
      ['flat', l.layoutFlat],
    ].forEach(([v, txt]) => {
      const lbl = el('label', 'form-check d-flex align-items-center gap-2');
      const r = el('input', 'form-check-input mt-0');
      r.type = 'radio';
      r.name = 'mr-run-layout';
      r.checked = effLayout.value === v;
      r.addEventListener('change', () => {
        setRunOverride('layout', v);
        S.render(main);
      });
      lbl.append(r, el('span', 'small', txt));
      bLayout.appendChild(lbl);
    });

    const esRow = el('div', 'd-flex align-items-center justify-content-between gap-2 pt-1');
    const esLbl = el('label', 'form-check form-switch d-flex align-items-center gap-2 mb-0');
    const esCb = el('input', 'form-check-input mt-0');
    esCb.type = 'checkbox';
    esCb.checked = !!effEs.value;
    esCb.addEventListener('change', () => {
      setRunOverride('esTitles', esCb.checked);
      S.render(main);
    });
    esLbl.append(esCb, el('span', 'small', l.esTitlesLbl));
    esRow.append(esLbl, renderRuleBadge(effEs.overridden, 'esTitles', l, main));
    bLayout.appendChild(esRow);

    const tcRow = el('div', 'd-flex align-items-center justify-content-between gap-2');
    const tcLbl = el('label', 'form-check form-switch d-flex align-items-center gap-2 mb-0');
    const tcCb = el('input', 'form-check-input mt-0');
    tcCb.type = 'checkbox';
    tcCb.checked = !!effTech.value;
    tcCb.addEventListener('change', () => {
      setRunOverride('keepTech', tcCb.checked);
      S.render(main);
    });
    tcLbl.append(tcCb, el('span', 'small', l.keepTechLbl));
    tcRow.append(tcLbl, renderRuleBadge(effTech.overridden, 'keepTech', l, main));
    bLayout.appendChild(tcRow);
    rulesGrid.appendChild(bLayout);

    // Audio template & sidecars
    const effAudio = effectiveRule('audioTemplate');
    const effSide = effectiveRule('sidecarPolicy');
    const bMeta = el(
      'div',
      'mr-st-rule-box' +
        (effAudio.overridden || effSide.overridden ? ' mr-st-rule-box--override' : ''),
    );
    const baHead = el('div', 'mr-st-rule-box__head');
    baHead.append(
      el('h3', 'mr-st-rule-box__title', l.audioTplLbl),
      renderRuleBadge(effAudio.overridden, 'audioTemplate', l, main),
    );
    bMeta.appendChild(baHead);
    const aIn = el('input', 'form-control form-control-sm mr-mono');
    aIn.type = 'text';
    aIn.value = effAudio.value;
    aIn.addEventListener('change', () => {
      setRunOverride('audioTemplate', aIn.value.trim() || S.globalRules.audioTemplate);
      S.render(main);
    });
    bMeta.appendChild(aIn);

    const bsHead = el('div', 'mr-st-rule-box__head pt-2');
    bsHead.append(
      el('h3', 'mr-st-rule-box__title', l.sidecarLbl),
      renderRuleBadge(effSide.overridden, 'sidecarPolicy', l, main),
    );
    bMeta.appendChild(bsHead);
    const sSel = el('select', 'form-select form-select-sm');
    [
      ['move', l.sidecarMove],
      ['review', l.sidecarReview],
      ['leave', l.sidecarLeave],
    ].forEach(([v, txt]) => {
      const o = el('option', '', txt);
      o.value = v;
      if (effSide.value === v) o.selected = true;
      sSel.appendChild(o);
    });
    sSel.addEventListener('change', () => {
      setRunOverride('sidecarPolicy', sSel.value);
      S.render(main);
    });
    bMeta.appendChild(sSel);
    rulesGrid.appendChild(bMeta);

    // Pinned aliases & Exclusions chips
    const effAlias = effectiveRule('pinnedAliases');
    const aliasBox = makeChipBox(
      l.pinnedTitle,
      l.aliasPh,
      effAlias.value,
      renderRuleBadge(effAlias.overridden, 'pinnedAliases', l, main),
      (next) => {
        setRunOverride('pinnedAliases', next);
        S.render(main);
      },
    );
    if (effAlias.overridden) aliasBox.classList.add('mr-st-rule-box--override');
    rulesGrid.appendChild(aliasBox);

    const effExcl = effectiveRule('exclusions');
    const exclBox = makeChipBox(
      l.exclTitle,
      l.exclPh,
      effExcl.value,
      renderRuleBadge(effExcl.overridden, 'exclusions', l, main),
      (next) => {
        setRunOverride('exclusions', next);
        S.render(main);
      },
    );
    if (effExcl.overridden) exclBox.classList.add('mr-st-rule-box--override');
    rulesGrid.appendChild(exclBox);

    card.appendChild(rulesGrid);
    card.appendChild(renderRuleChainEditor(l, main));
    card.appendChild(
      buildWizardFooter(l, main, {
        onNext: () => {
          S.flow.completed.rules = true;
          saveFlow();
          navigateWizardStep('suggestions', main);
        },
      }),
    );
    return card;
  }

  /* ---------------- Wizard Step 3: Suggestions Inbox & Duplicates ---------------- */

  function renderSuggestionsAndDupsStep(l, main) {
    const card = el('section', 'mr-st-card');
    const head = el('div', 'mr-st-card__head');
    const hLeft = el('div');
    hLeft.append(el('h2', 'mr-st-card__title', l.sugDupTitle));
    hLeft.append(el('p', 'small text-body-secondary mb-0', l.sugDupSub));
    head.appendChild(hLeft);
    card.appendChild(head);

    // Suggestions Inbox
    const inboxHead = el('div', 'mr-st-card__head');
    inboxHead.appendChild(el('h3', 'mr-st-section-title border-0 pt-0 m-0', l.inboxTitle));
    const bulkGrp = el('div', 'd-flex flex-wrap gap-2');
    const bDet = el('button', 'btn btn-sm btn-outline-success', l.bulkApproveDet);
    bDet.type = 'button';
    bDet.addEventListener('click', () => {
      S.flow.suggestions.forEach((s) => {
        if (s.source === 'server' && s.status === 'pending') s.status = 'approved';
      });
      saveFlow();
      window.MovieRecordShell.toast(l.bulkDone, '');
      S.render(main);
    });
    const bAi = el('button', 'btn btn-sm btn-outline-warning', l.bulkDeferAi);
    bAi.type = 'button';
    bAi.addEventListener('click', () => {
      S.flow.suggestions.forEach((s) => {
        if (s.source === 'ai' && s.status === 'pending') s.status = 'deferred';
      });
      saveFlow();
      window.MovieRecordShell.toast(l.bulkDone, 'warn');
      S.render(main);
    });
    bulkGrp.append(bDet, bAi);
    inboxHead.appendChild(bulkGrp);
    card.appendChild(inboxHead);

    const sList = el('div', 'mr-st-group-list');
    S.flow.suggestions.forEach((s) => {
      const sc = el(
        'div',
        'mr-st-suggestion-card' +
          (s.source === 'ai' ? ' mr-st-suggestion-card--ai' : '') +
          (s.status === 'approved' ? ' mr-st-suggestion-card--approved' : '') +
          (s.status === 'rejected' ? ' mr-st-suggestion-card--rejected' : ''),
      );
      const top = el('div', 'd-flex flex-wrap align-items-center justify-content-between gap-2');
      const tLeft = el('div', 'd-flex flex-wrap align-items-center gap-2');
      tLeft.appendChild(
        el(
          'span',
          'mr-st-pill ' + (s.source === 'ai' ? 'mr-st-pill--untrusted' : 'mr-st-pill--info'),
          s.source === 'ai' ? l.aiBadge : l.serverBadge,
        ),
      );
      tLeft.appendChild(el('strong', 'small', s.title));
      top.appendChild(tLeft);
      top.appendChild(
        el(
          'span',
          'mr-st-pill ' +
            (s.status === 'approved'
              ? 'mr-st-pill--ok'
              : s.status === 'rejected'
                ? 'mr-st-pill--error'
                : s.status === 'deferred'
                  ? 'mr-st-pill--warn'
                  : ''),
          s.status === 'approved'
            ? l.stApproved
            : s.status === 'rejected'
              ? l.stRejected
              : s.status === 'deferred'
                ? l.stDeferred
                : l.stPending,
        ),
      );
      sc.appendChild(top);

      const diff = el('div', 'mr-st-group__files');
      diff.append(
        el('div', 'mr-st-diff-old', '− ' + s.from),
        el('div', 'mr-st-diff-new', '+ ' + s.to),
      );
      sc.appendChild(diff);
      sc.appendChild(el('div', 'small text-body-secondary', s.note));

      if (S.editingSuggestionId === s.id) {
        const editRow = el('div', 'd-flex flex-wrap gap-2');
        const eIn = el('input', 'form-control form-control-sm mr-mono flex-grow-1');
        eIn.type = 'text';
        eIn.value = s.to;
        const sv = el('button', 'btn btn-sm btn-primary', l.saveEdit);
        sv.type = 'button';
        sv.addEventListener('click', () => {
          s.to = eIn.value.trim() || s.to;
          s.status = 'approved';
          S.editingSuggestionId = null;
          saveFlow();
          S.render(main);
        });
        const cn = el('button', 'btn btn-sm btn-outline-secondary', l.cancel);
        cn.type = 'button';
        cn.addEventListener('click', () => {
          S.editingSuggestionId = null;
          S.render(main);
        });
        editRow.append(eIn, sv, cn);
        sc.appendChild(editRow);
      } else {
        const acts = el('div', 'mr-st-group__actions');
        const bApp = el('button', 'btn btn-sm btn-outline-success', l.approve);
        bApp.type = 'button';
        bApp.addEventListener('click', () => {
          s.status = 'approved';
          saveFlow();
          S.render(main);
        });
        const bRej = el('button', 'btn btn-sm btn-outline-danger', l.reject);
        bRej.type = 'button';
        bRej.addEventListener('click', () => {
          s.status = 'rejected';
          saveFlow();
          S.render(main);
        });
        const bEd = el('button', 'btn btn-sm btn-outline-secondary', l.edit);
        bEd.type = 'button';
        bEd.addEventListener('click', () => {
          S.editingSuggestionId = s.id;
          S.render(main);
        });
        const bDef = el('button', 'btn btn-sm btn-outline-warning', l.defer);
        bDef.type = 'button';
        bDef.addEventListener('click', () => {
          s.status = 'deferred';
          saveFlow();
          S.render(main);
        });
        acts.append(bApp, bRej, bEd, bDef);
        sc.appendChild(acts);
      }
      sList.appendChild(sc);
    });
    card.appendChild(sList);

    // Duplicates & Collisions
    card.appendChild(el('h3', 'mr-st-section-title', l.dupsSectionTitle));
    card.appendChild(el('div', 'mr-st-callout mr-st-callout--warn', l.safetyBanner));

    const gList = el('div', 'mr-st-group-list');
    S.flow.duplicates.forEach((d) => {
      const done = d.resolution !== 'pending';
      const grp = el(
        'div',
        'mr-st-group' +
          (d.kind === 'exact' ? ' mr-st-group--exact' : '') +
          (done ? ' mr-st-group--done' : ''),
      );
      const top = el('div', 'd-flex flex-wrap align-items-center justify-content-between gap-2');
      const left = el('div', 'd-flex flex-wrap align-items-center gap-2');
      left.appendChild(
        el(
          'span',
          'mr-st-pill ' +
            (d.kind === 'exact'
              ? 'mr-st-pill--warn'
              : d.kind === 'collision'
                ? 'mr-st-pill--error'
                : 'mr-st-pill--info'),
          d.kind === 'exact'
            ? l.exactBadge
            : d.kind === 'collision'
              ? l.collisionBadge
              : l.probableBadge,
        ),
      );
      left.appendChild(el('strong', 'small', d.label));
      top.append(left, el('span', 'mr-st-pill', d.size));
      grp.appendChild(top);

      const fBox = el('div', 'mr-st-group__files');
      d.files.forEach((fp) => fBox.appendChild(el('div', '', fp)));
      grp.appendChild(fBox);

      const acts = el('div', 'mr-st-group__actions');
      [
        ['keepBoth', l.keepBoth, 'btn-outline-info'],
        ['quarantine', l.quarantine, 'btn-outline-warning'],
        ['resolved', l.resolve, 'btn-outline-success'],
      ].forEach(([val, txt, cls]) => {
        const b = el('button', 'btn btn-sm ' + (d.resolution === val ? 'btn-primary' : cls), txt);
        b.type = 'button';
        b.addEventListener('click', () => {
          d.resolution = val;
          saveFlow();
          S.render(main);
        });
        acts.appendChild(b);
      });
      if (done) {
        const rb = el('button', 'btn btn-sm btn-outline-secondary ms-auto', l.reset);
        rb.type = 'button';
        rb.addEventListener('click', () => {
          d.resolution = 'pending';
          saveFlow();
          S.render(main);
        });
        acts.appendChild(rb);
      }
      grp.appendChild(acts);
      gList.appendChild(grp);
    });
    card.appendChild(gList);

    card.appendChild(
      buildWizardFooter(l, main, {
        onNext: () => {
          S.flow.completed.suggestions = true;
          saveFlow();
          navigateWizardStep('plan', main);
        },
      }),
    );
    return card;
  }

  /* ---------------- Wizard Step 4: Before -> After Plan & Launch ---------------- */

  function buildPlanRows(l) {
    const effLayout = effectiveRule('layout');
    const effExcl = effectiveRule('exclusions');
    const exclList = Array.isArray(effExcl.value) ? effExcl.value : [];
    const rows = [];

    S.flow.suggestions.forEach((s) => {
      if (s.status === 'rejected') return;
      const isExcluded = exclList.some((pat) => {
        const clean = String(pat).replace(/\*/g, '').toLowerCase();
        return clean && s.from.toLowerCase().includes(clean);
      });
      const safety = isExcluded ? 'excluded' : s.status === 'approved' ? 'ready' : 'blocked';
      const origin =
        s.source === 'ai'
          ? l.originAi
          : s.status === 'approved'
            ? l.originServer
            : effLayout.overridden
              ? l.originRun
              : l.originGlobal;
      rows.push({
        id: s.id,
        before: s.from,
        after: isExcluded ? '—' : s.to,
        origin,
        safety,
      });
    });

    S.flow.duplicates.forEach((d) => {
      if (d.resolution === 'quarantine') {
        const base = S.dupConfig.quarantinePath.replace(/\/+$/, '');
        rows.push({
          id: d.id,
          before: d.files[1] || d.files[0],
          after: base + '/' + (d.files[1] || d.files[0]).split(/[\\/]/).pop(),
          origin: effLayout.overridden ? l.originRun : l.originGlobal,
          safety: 'quarantine',
        });
      }
    });

    return rows;
  }

  function renderPlanStep(l, main) {
    const card = el('section', 'mr-st-card');
    const head = el('div', 'mr-st-card__head');
    const hLeft = el('div');
    hLeft.append(el('h2', 'mr-st-card__title', l.planTitle));
    hLeft.append(el('p', 'small text-body-secondary mb-0', l.planSub));
    head.appendChild(hLeft);
    card.appendChild(head);

    card.appendChild(el('div', 'mr-st-callout mr-st-callout--warn', l.safetyBanner));

    const planRows = buildPlanRows(l);
    const counts = {
      ready: planRows.filter((r) => r.safety === 'ready').length,
      blocked: planRows.filter((r) => r.safety === 'blocked').length,
      excluded: planRows.filter((r) => r.safety === 'excluded').length,
      quarantine: planRows.filter((r) => r.safety === 'quarantine').length,
    };

    const strip = el('div', 'mr-st-summary-strip');
    strip.append(
      el('span', '', l.opsLbl + ' ' + planRows.length),
      el('span', 'text-success', l.readyLbl + ' ' + counts.ready),
      el('span', 'text-danger', l.blockedLbl + ' ' + counts.blocked),
      el('span', 'text-body-secondary', l.excludedLbl + ' ' + counts.excluded),
      el('span', 'text-warning', l.quarLbl + ' ' + counts.quarantine),
    );
    card.appendChild(strip);

    const gridWrap = el('div');
    card.appendChild(gridWrap);
    window.MovieRecordDataGrid.create(gridWrap, {
      rows: planRows,
      pageSize: 10,
      showSearch: false,
      getRowId: (r) => r.id,
      columns: [
        {
          key: 'before',
          label: l.colBefore,
          render: (r) => el('span', 'mr-st-diff-old', r.before),
        },
        {
          key: 'after',
          label: l.colAfter,
          render: (r) =>
            el('span', r.safety === 'blocked' ? 'mr-st-diff-blocked' : 'mr-st-diff-new', r.after),
        },
        {
          key: 'origin',
          label: l.colOrigin,
          render: (r) => el('span', 'mr-st-pill mr-st-pill--info', r.origin),
        },
        {
          key: 'safety',
          label: l.colSafety,
          render: (r) =>
            el(
              'span',
              'mr-st-pill ' +
                (r.safety === 'ready'
                  ? 'mr-st-pill--ok'
                  : r.safety === 'quarantine'
                    ? 'mr-st-pill--warn'
                    : r.safety === 'blocked'
                      ? 'mr-st-pill--error'
                      : ''),
              r.safety === 'ready'
                ? l.safeReady
                : r.safety === 'quarantine'
                  ? l.safeQuarantine
                  : r.safety === 'blocked'
                    ? l.safeBlocked
                    : l.safeExcluded,
            ),
        },
      ],
    });

    card.appendChild(
      buildWizardFooter(l, main, {
        nextLabel: l.launchNormalize,
        nextClass: 'btn-success',
        onNext: () => {
          const job = window.MovieRecordShell.jobs.add({
            type: 'STORAGE_NORMALIZE',
            title:
              'Normalización · ' + counts.ready + ' ops (' + counts.quarantine + ' cuarentena)',
            source: 'Plan v5.1 · Global + Overrides',
            status: 'running',
            progress: 8,
            stage: 2,
            itemsTotal: Math.max(1, planRows.length),
            itemsDone: 0,
            warnings: counts.blocked + counts.quarantine,
            errors: 0,
            logs: [
              '[' +
                new Date().toISOString().slice(11, 19) +
                '] INFO  Approved plan queued (' +
                planRows.length +
                ' ops)',
              '[' +
                new Date().toISOString().slice(11, 19) +
                '] INFO  Pipeline: Staging -> Verify (SHA-256) -> Journal',
            ],
          });
          S.flow.completed.plan = true;
          saveFlow();
          window.MovieRecordShell.toast(l.normCreated + job.id, '');
          window.location.href = 'jobs.html?type=storage&job=' + encodeURIComponent(job.id);
        },
      }),
    );

    return card;
  }

  /* ---------------- Main Render ---------------- */

  // ---------- Local Agents (Wave 2A) ----------

  S.renderScanStep = renderScanStep;
  S.updateCronPreview = updateCronPreview;
  S.launchScanJob = launchScanJob;
  S.renderRuleBadge = renderRuleBadge;
  S.renderWizardRulesStep = renderWizardRulesStep;
  S.renderSuggestionsAndDupsStep = renderSuggestionsAndDupsStep;
  S.buildPlanRows = buildPlanRows;
  S.renderPlanStep = renderPlanStep;
})();
