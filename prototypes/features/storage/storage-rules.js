/* MovieRecord Storage — Global rules, duplicates & jobs tabs */
(function () {
  'use strict';
  const S = (window.__MR_STORAGE__ = window.__MR_STORAGE__ || {});
  const { TXT, lang, l10n, DEFAULT_DUP_CONFIG, DEFAULT_GLOBAL_RULES, activeOverrideCount, el, makeChipBox, renderRuleChainEditor, saveDupConfig, saveFlow, saveGlobalRules } = S;

  function renderGlobalRulesTab(l, main) {
    const ovCount = activeOverrideCount();
    const card = el('section', 'mr-st-card');
    const head = el('div', 'mr-st-card__head');
    const hLeft = el('div');
    hLeft.append(el('h2', 'mr-st-card__title', l.globalRulesTitle));
    hLeft.append(el('p', 'small text-body-secondary mb-0', l.globalRulesSub));

    const hRight = el('div', 'd-flex flex-wrap align-items-center gap-2');
    hRight.appendChild(
      el(
        'span',
        'mr-st-pill ' + (ovCount > 0 ? 'mr-st-pill--override' : 'mr-st-pill--ok'),
        ovCount > 0 ? l.overridesActiveBadge(ovCount) : l.noOverridesBadge,
      ),
    );
    if (ovCount > 0) {
      const clearOvBtn = el('button', 'btn btn-sm btn-outline-warning', l.resetAllOverrides);
      clearOvBtn.type = 'button';
      clearOvBtn.addEventListener('click', () => {
        S.flow.runOverrides = {};
        saveFlow();
        window.MovieRecordShell.toast(l.savedNotice, '');
        S.render(main);
      });
      hRight.appendChild(clearOvBtn);
    }
    const resetDefBtn = el('button', 'btn btn-sm btn-outline-secondary', l.resetDefaults);
    resetDefBtn.type = 'button';
    resetDefBtn.addEventListener('click', () => {
      saveGlobalRules({
        layout: DEFAULT_GLOBAL_RULES.layout,
        esTitles: DEFAULT_GLOBAL_RULES.esTitles,
        keepTech: DEFAULT_GLOBAL_RULES.keepTech,
        audioTemplate: DEFAULT_GLOBAL_RULES.audioTemplate,
        sidecarPolicy: DEFAULT_GLOBAL_RULES.sidecarPolicy,
        pinnedAliases: DEFAULT_GLOBAL_RULES.pinnedAliases.slice(),
        exclusions: DEFAULT_GLOBAL_RULES.exclusions.slice(),
      });
      window.MovieRecordShell.toast(l.savedNotice, '');
      S.render(main);
    });
    hRight.appendChild(resetDefBtn);
    head.append(hLeft, hRight);
    card.appendChild(head);

    const grid = el('div', 'mr-st-rules-grid');

    // Layout & toggles
    const bLayout = el('div', 'mr-st-rule-box');
    bLayout.appendChild(el('h3', 'mr-st-rule-box__title', l.layoutLbl));
    [
      ['work', l.layoutWork],
      ['flat', l.layoutFlat],
    ].forEach(([v, txt]) => {
      const lbl = el('label', 'form-check d-flex align-items-center gap-2');
      const r = el('input', 'form-check-input mt-0');
      r.type = 'radio';
      r.name = 'mr-global-layout';
      r.checked = S.globalRules.layout === v;
      r.addEventListener('change', () => {
        S.globalRules.layout = v;
        saveGlobalRules(S.globalRules);
        window.MovieRecordShell.toast(l.savedNotice, '');
        S.render(main);
      });
      lbl.append(r, el('span', 'small', txt));
      bLayout.appendChild(lbl);
    });

    const esLbl = el('label', 'form-check form-switch d-flex align-items-center gap-2 mt-2 mb-0');
    const esCb = el('input', 'form-check-input mt-0');
    esCb.type = 'checkbox';
    esCb.checked = !!S.globalRules.esTitles;
    esCb.addEventListener('change', () => {
      S.globalRules.esTitles = esCb.checked;
      saveGlobalRules(S.globalRules);
    });
    esLbl.append(esCb, el('span', 'small', l.esTitlesLbl));
    bLayout.appendChild(esLbl);

    const tcLbl = el('label', 'form-check form-switch d-flex align-items-center gap-2 mb-0');
    const tcCb = el('input', 'form-check-input mt-0');
    tcCb.type = 'checkbox';
    tcCb.checked = !!S.globalRules.keepTech;
    tcCb.addEventListener('change', () => {
      S.globalRules.keepTech = tcCb.checked;
      saveGlobalRules(S.globalRules);
    });
    tcLbl.append(tcCb, el('span', 'small', l.keepTechLbl));
    bLayout.appendChild(tcLbl);
    grid.appendChild(bLayout);

    // Audio template & sidecar policy
    const bMeta = el('div', 'mr-st-rule-box');
    bMeta.appendChild(el('h3', 'mr-st-rule-box__title', l.audioTplLbl));
    const aIn = el('input', 'form-control form-control-sm mr-mono');
    aIn.type = 'text';
    aIn.value = S.globalRules.audioTemplate;
    aIn.addEventListener('change', () => {
      S.globalRules.audioTemplate = aIn.value.trim() || DEFAULT_GLOBAL_RULES.audioTemplate;
      saveGlobalRules(S.globalRules);
      window.MovieRecordShell.toast(l.savedNotice, '');
    });
    bMeta.appendChild(aIn);

    bMeta.appendChild(el('h3', 'mr-st-rule-box__title mt-2', l.sidecarLbl));
    const sSel = el('select', 'form-select form-select-sm');
    [
      ['move', l.sidecarMove],
      ['review', l.sidecarReview],
      ['leave', l.sidecarLeave],
    ].forEach(([v, txt]) => {
      const o = el('option', '', txt);
      o.value = v;
      if (S.globalRules.sidecarPolicy === v) o.selected = true;
      sSel.appendChild(o);
    });
    sSel.addEventListener('change', () => {
      S.globalRules.sidecarPolicy = sSel.value;
      saveGlobalRules(S.globalRules);
      window.MovieRecordShell.toast(l.savedNotice, '');
    });
    bMeta.appendChild(sSel);
    grid.appendChild(bMeta);

    // Pinned aliases & Exclusions
    grid.appendChild(
      makeChipBox(l.pinnedTitle, l.aliasPh, S.globalRules.pinnedAliases, null, (next) => {
        S.globalRules.pinnedAliases = next;
        saveGlobalRules(S.globalRules);
        S.render(main);
      }),
    );
    grid.appendChild(
      makeChipBox(l.exclTitle, l.exclPh, S.globalRules.exclusions, null, (next) => {
        S.globalRules.exclusions = next;
        saveGlobalRules(S.globalRules);
        S.render(main);
      }),
    );

    card.appendChild(grid);
    card.appendChild(renderRuleChainEditor(l, main));
    return card;
  }

  /* ---------------- Duplicate Detection Config (mr.proto.dupConfig) ---------------- */

  function renderDupConfigTab(l, main) {
    const card = el('section', 'mr-st-card');
    const head = el('div', 'mr-st-card__head');
    const hLeft = el('div');
    hLeft.append(el('h2', 'mr-st-card__title', l.dupCfgTitle));
    hLeft.append(el('p', 'small text-body-secondary mb-0', l.dupCfgSub));
    const resetBtn = el('button', 'btn btn-sm btn-outline-secondary', l.resetDefaults);
    resetBtn.type = 'button';
    resetBtn.addEventListener('click', () => {
      saveDupConfig(Object.assign({}, DEFAULT_DUP_CONFIG));
      window.MovieRecordShell.toast(l.savedNotice, '');
      S.render(main);
    });
    head.append(hLeft, resetBtn);
    card.appendChild(head);

    // Locked safety rule banner
    const locked = el('div', 'mr-st-dup-locked');
    const lockText = el('div');
    lockText.append(
      el('div', 'fw-semibold small', l.dupLockedTitle),
      el('div', 'small text-body-secondary', l.dupLockedDesc),
    );
    const lockToggle = el('label', 'form-check form-switch d-flex align-items-center gap-2 mb-0');
    const lockCb = el('input', 'form-check-input mt-0');
    lockCb.type = 'checkbox';
    lockCb.checked = true;
    lockCb.disabled = true;
    lockCb.setAttribute('aria-readonly', 'true');
    lockToggle.append(lockCb, el('span', 'mr-mono small fw-semibold', l.dupLockedCheck));
    locked.append(lockText, lockToggle);
    card.appendChild(locked);

    const grid = el('div', 'mr-st-dup-cfg-grid');

    // Hashing box
    const hashBox = el('div', 'mr-st-rule-box');
    hashBox.appendChild(el('h3', 'mr-st-rule-box__title', l.dupHashingTitle));

    const makeToggle = (checked, label, desc, onChange) => {
      const wrap = el('div', 'd-grid gap-1');
      const lbl = el('label', 'form-check form-switch d-flex align-items-center gap-2 mb-0');
      const cb = el('input', 'form-check-input mt-0');
      cb.type = 'checkbox';
      cb.checked = !!checked;
      cb.addEventListener('change', () => onChange(cb.checked));
      lbl.append(cb, el('span', 'small fw-semibold', label));
      wrap.appendChild(lbl);
      if (desc) wrap.appendChild(el('span', 'small text-body-secondary ps-4', desc));
      return wrap;
    };

    hashBox.appendChild(
      makeToggle(S.dupConfig.exactHash, l.dupExactLbl, l.dupExactDesc, (val) => {
        S.dupConfig.exactHash = val;
        saveDupConfig(S.dupConfig);
      }),
    );
    hashBox.appendChild(
      makeToggle(S.dupConfig.partialHash, l.dupPartialLbl, l.dupPartialDesc, (val) => {
        S.dupConfig.partialHash = val;
        saveDupConfig(S.dupConfig);
      }),
    );
    grid.appendChild(hashBox);

    // Matching & variants box
    const matchBox = el('div', 'mr-st-rule-box');
    matchBox.appendChild(el('h3', 'mr-st-rule-box__title', l.dupMatchingTitle));

    const fuzzyWrap = el('div', 'd-grid gap-1');
    fuzzyWrap.appendChild(el('label', 'form-label small mb-0', l.dupFuzzyLbl));
    const fuzzyRow = el('div', 'd-flex align-items-center gap-2');
    const fuzzyRange = el('input', 'form-range flex-grow-1');
    fuzzyRange.type = 'range';
    fuzzyRange.min = '50';
    fuzzyRange.max = '100';
    fuzzyRange.step = '1';
    fuzzyRange.value = String(S.dupConfig.fuzzyTitlePct);
    const fuzzyNum = el('input', 'form-control form-control-sm mr-mono');
    fuzzyNum.type = 'number';
    fuzzyNum.min = '50';
    fuzzyNum.max = '100';
    fuzzyNum.style.width = '76px';
    fuzzyNum.value = String(S.dupConfig.fuzzyTitlePct);

    const syncFuzzy = (raw) => {
      const n = Math.max(50, Math.min(100, Math.round(Number(raw) || 85)));
      fuzzyRange.value = String(n);
      fuzzyNum.value = String(n);
      S.dupConfig.fuzzyTitlePct = n;
      saveDupConfig(S.dupConfig);
    };
    fuzzyRange.addEventListener('input', () => syncFuzzy(fuzzyRange.value));
    fuzzyNum.addEventListener('change', () => syncFuzzy(fuzzyNum.value));
    fuzzyRow.append(fuzzyRange, fuzzyNum, el('span', 'mr-mono small', '%'));
    fuzzyWrap.appendChild(fuzzyRow);
    matchBox.appendChild(fuzzyWrap);

    const durWrap = el('div', 'd-grid gap-1');
    durWrap.appendChild(el('label', 'form-label small mb-0', l.dupDurationLbl));
    const durRow = el('div', 'd-flex align-items-center gap-2');
    const durIn = el('input', 'form-control form-control-sm mr-mono');
    durIn.type = 'number';
    durIn.min = '0';
    durIn.max = '600';
    durIn.style.width = '96px';
    durIn.value = String(S.dupConfig.durationToleranceSec);
    durIn.addEventListener('change', () => {
      const n = Math.max(0, Math.round(Number(durIn.value) || 0));
      durIn.value = String(n);
      S.dupConfig.durationToleranceSec = n;
      saveDupConfig(S.dupConfig);
    });
    durRow.append(el('span', 'mr-mono small', '±'), durIn, el('span', 'mr-mono small', 's'));
    durWrap.appendChild(durRow);
    matchBox.appendChild(durWrap);

    matchBox.appendChild(
      makeToggle(S.dupConfig.keepVariants, l.dupKeepVariantsLbl, null, (val) => {
        S.dupConfig.keepVariants = val;
        saveDupConfig(S.dupConfig);
      }),
    );
    matchBox.appendChild(
      makeToggle(S.dupConfig.ignoreSidecars, l.dupIgnoreSidecarsLbl, null, (val) => {
        S.dupConfig.ignoreSidecars = val;
        saveDupConfig(S.dupConfig);
      }),
    );
    grid.appendChild(matchBox);

    // Quarantine box
    const qBox = el('div', 'mr-st-rule-box');
    qBox.appendChild(el('h3', 'mr-st-rule-box__title', l.dupQuarantineTitle));
    qBox.appendChild(el('label', 'form-label small mb-0', l.dupQuarantineLbl));
    const qIn = el('input', 'form-control form-control-sm mr-mono');
    qIn.type = 'text';
    qIn.value = S.dupConfig.quarantinePath;
    qIn.addEventListener('change', () => {
      S.dupConfig.quarantinePath = qIn.value.trim() || DEFAULT_DUP_CONFIG.quarantinePath;
      qIn.value = S.dupConfig.quarantinePath;
      saveDupConfig(S.dupConfig);
      window.MovieRecordShell.toast(l.savedNotice, '');
    });
    qBox.appendChild(qIn);
    grid.appendChild(qBox);

    card.appendChild(grid);

    // v1.0b (proto 6.2): Quarantine & Verification Ladder
    const qSection = el('section', 'mr-st-quarantine-section');
    const qHead = el('div', 'd-flex flex-wrap align-items-center justify-content-between gap-2');
    const qHeadLeft = el('div');
    qHeadLeft.append(
      el('h3', 'mr-st-rule-box__title mb-1', 'Cuarentena y escalera de verificación'),
      el(
        'p',
        'small text-body-secondary mb-0',
        'Los pipelines automáticos nunca borran archivos. Cada nivel destructivo requiere verificación humana explícita.',
      ),
    );
    qHead.appendChild(qHeadLeft);
    qSection.appendChild(qHead);

    // Step 1: Unlock Mover a Cuarentena (1-step verification)
    const moveBox = el('div', 'mr-st-verify-box');
    const moveRow = el('div', 'd-flex flex-wrap align-items-center justify-content-between gap-2');
    const moveInfo = el('div');
    moveInfo.append(
      el('div', 'small fw-semibold', 'Nivel 1 · Mover a Cuarentena'),
      el(
        'div',
        'small text-body-secondary',
        S.quarantineState.moveUnlocked
          ? 'Desbloqueado para esta sesión (no borra archivos).'
          : 'Bloqueado. Requiere frase de confirmación de 1 paso.',
      ),
    );
    const moveBtn = el(
      'button',
      'btn btn-sm ' +
        (S.quarantineState.moveUnlocked ? 'btn-outline-success' : 'btn-outline-warning'),
      S.quarantineState.moveUnlocked ? 'Desbloqueado ✓' : 'Desbloquear mover a cuarentena',
    );
    moveBtn.type = 'button';
    moveBtn.addEventListener('click', () => {
      if (S.quarantineState.moveUnlocked) {
        S.quarantineState.moveUnlocked = false;
        S.render(main);
        return;
      }
      openQuarantineMoveModal(l, main);
    });
    moveRow.append(moveInfo, moveBtn);
    moveBox.appendChild(moveRow);
    qSection.appendChild(moveBox);

    // Step 2: Inside Quarantine — Borrado físico definitivo (triple verification)
    const delBox = el('div', 'mr-st-verify-box');
    const delRow = el('div', 'd-flex flex-wrap align-items-center justify-content-between gap-2');
    const delInfo = el('div');
    delInfo.append(
      el(
        'div',
        'small fw-semibold text-danger',
        'Nivel 2 · Borrado físico definitivo (solo Cuarentena)',
      ),
      el(
        'div',
        'small text-body-secondary',
        S.quarantineState.deleteUnlocked
          ? 'Desbloqueado para esta sesión. Acción irreversible.'
          : 'Bloqueado. Requiere triple verificación (CAPTCHA SVG + frase exacta + suma).',
      ),
    );
    const delBtn = el(
      'button',
      'btn btn-sm ' + (S.quarantineState.deleteUnlocked ? 'btn-danger' : 'btn-outline-danger'),
      S.quarantineState.deleteUnlocked ? 'Desbloqueado (sesión)' : 'Desbloquear borrado definitivo',
    );
    delBtn.type = 'button';
    delBtn.addEventListener('click', () => {
      if (S.quarantineState.deleteUnlocked) {
        S.quarantineState.deleteUnlocked = false;
        S.render(main);
        return;
      }
      openTripleDeleteModal(l, main);
    });
    delRow.append(delInfo, delBtn);
    delBox.appendChild(delRow);
    qSection.appendChild(delBox);

    card.appendChild(qSection);
    return card;
  }

  function makeOfflineCaptchaSvg(code) {
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('viewBox', '0 0 180 52');
    svg.setAttribute('class', 'mr-st-captcha-svg');
    svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', 'CAPTCHA code');

    const line1 = document.createElementNS(ns, 'line');
    line1.setAttribute('x1', '8');
    line1.setAttribute('y1', '14');
    line1.setAttribute('x2', '172');
    line1.setAttribute('y2', '38');
    line1.setAttribute('stroke', 'var(--mr-border-strong)');
    line1.setAttribute('stroke-width', '1.5');
    svg.appendChild(line1);

    const line2 = document.createElementNS(ns, 'line');
    line2.setAttribute('x1', '12');
    line2.setAttribute('y1', '42');
    line2.setAttribute('x2', '168');
    line2.setAttribute('y2', '12');
    line2.setAttribute('stroke', 'var(--mr-accent-secondary)');
    line2.setAttribute('stroke-width', '1');
    svg.appendChild(line2);

    const text = document.createElementNS(ns, 'text');
    text.setAttribute('x', '90');
    text.setAttribute('y', '34');
    text.setAttribute('text-anchor', 'middle');
    text.setAttribute('font-family', 'monospace');
    text.setAttribute('font-size', '22');
    text.setAttribute('font-weight', '700');
    text.setAttribute('letter-spacing', '6');
    text.setAttribute('fill', 'var(--mr-accent)');
    text.textContent = code;
    svg.appendChild(text);

    return svg;
  }

  function openQuarantineMoveModal(l, main) {
    const expected = 'MOVER A CUARENTENA';
    const backdrop = el('div', 'mr-st-modal-backdrop');
    const modal = el('div', 'mr-st-modal');
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');

    const head = el('div', 'mr-st-modal__head');
    head.appendChild(el('h3', 'mr-st-modal__title', 'Verificación · Mover a Cuarentena'));
    const xBtn = el('button', 'btn btn-sm btn-outline-secondary', '✕');
    xBtn.type = 'button';
    head.appendChild(xBtn);
    modal.appendChild(head);

    const body = el('div', 'mr-st-modal__body');
    body.appendChild(el('p', 'small mb-0', 'Escribe exactamente: ' + expected));
    const input = el('input', 'form-control form-control-sm mr-mono');
    input.type = 'text';
    input.placeholder = expected;
    body.appendChild(input);

    const actions = el('div', 'd-flex justify-content-end gap-2');
    const cancelBtn = el('button', 'btn btn-sm btn-outline-secondary', l.cancel);
    cancelBtn.type = 'button';
    const confirmBtn = el('button', 'btn btn-sm btn-warning', 'Confirmar desbloqueo');
    confirmBtn.type = 'button';
    confirmBtn.disabled = true;
    input.addEventListener('input', () => {
      confirmBtn.disabled = input.value.trim() !== expected;
    });
    const cleanup = () => {
      backdrop.remove();
      modal.remove();
    };
    xBtn.addEventListener('click', cleanup);
    cancelBtn.addEventListener('click', cleanup);
    backdrop.addEventListener('click', cleanup);
    confirmBtn.addEventListener('click', () => {
      S.quarantineState.moveUnlocked = true;
      cleanup();
      window.MovieRecordShell.toast('Mover a Cuarentena desbloqueado (sesión).', 'warn');
      S.render(main);
    });
    actions.append(cancelBtn, confirmBtn);
    body.appendChild(actions);
    modal.appendChild(body);
    document.body.append(backdrop, modal);
    input.focus();
  }

  function openTripleDeleteModal(l, main) {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let code = '';
    for (let i = 0; i < 6; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    const a = Math.floor(Math.random() * 8) + 2;
    const b = Math.floor(Math.random() * 8) + 2;
    const phrase = 'AUTORIZO BORRADO DEFINITIVO';

    const backdrop = el('div', 'mr-st-modal-backdrop');
    const modal = el('div', 'mr-st-modal mr-st-modal--danger');
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');

    const head = el('div', 'mr-st-modal__head');
    head.appendChild(
      el('h3', 'mr-st-modal__title text-danger', 'Triple verificación · Borrado definitivo'),
    );
    const xBtn = el('button', 'btn btn-sm btn-outline-secondary', '✕');
    xBtn.type = 'button';
    head.appendChild(xBtn);
    modal.appendChild(head);

    const body = el('div', 'mr-st-modal__body');

    // Check 1: Offline SVG CAPTCHA
    const c1 = el('div', 'mr-st-verify-box');
    c1.appendChild(el('div', 'small fw-semibold', '1. Código CAPTCHA offline'));
    c1.appendChild(makeOfflineCaptchaSvg(code));
    const captchaIn = el('input', 'form-control form-control-sm mr-mono');
    captchaIn.type = 'text';
    captchaIn.placeholder = 'Introduce el código SVG';
    c1.appendChild(captchaIn);

    // Check 2: Exact phrase
    const c2 = el('div', 'mr-st-verify-box');
    c2.appendChild(el('div', 'small fw-semibold', '2. Frase exacta: ' + phrase));
    const phraseIn = el('input', 'form-control form-control-sm mr-mono');
    phraseIn.type = 'text';
    phraseIn.placeholder = phrase;
    c2.appendChild(phraseIn);

    // Check 3: Arithmetic sum
    const c3 = el('div', 'mr-st-verify-box');
    c3.appendChild(
      el('div', 'small fw-semibold', '3. Suma de control: ¿cuánto es ' + a + ' + ' + b + '?'),
    );
    const sumIn = el('input', 'form-control form-control-sm mr-mono');
    sumIn.type = 'number';
    sumIn.placeholder = 'Resultado';
    c3.appendChild(sumIn);

    const actions = el('div', 'd-flex justify-content-end gap-2');
    const cancelBtn = el('button', 'btn btn-sm btn-outline-secondary', l.cancel);
    cancelBtn.type = 'button';
    const confirmBtn = el('button', 'btn btn-sm btn-danger', 'Desbloquear borrado físico');
    confirmBtn.type = 'button';
    confirmBtn.disabled = true;

    const validate = () => {
      const ok1 = captchaIn.value.trim().toUpperCase() === code;
      const ok2 = phraseIn.value.trim() === phrase;
      const ok3 = Number(sumIn.value.trim()) === a + b;
      confirmBtn.disabled = !(ok1 && ok2 && ok3);
    };
    captchaIn.addEventListener('input', validate);
    phraseIn.addEventListener('input', validate);
    sumIn.addEventListener('input', validate);

    const cleanup = () => {
      backdrop.remove();
      modal.remove();
    };
    xBtn.addEventListener('click', cleanup);
    cancelBtn.addEventListener('click', cleanup);
    backdrop.addEventListener('click', cleanup);
    confirmBtn.addEventListener('click', () => {
      S.quarantineState.deleteUnlocked = true;
      cleanup();
      window.MovieRecordShell.toast('Borrado físico definitivo desbloqueado (sesión).', 'error');
      S.render(main);
    });

    actions.append(cancelBtn, confirmBtn);
    body.append(c1, c2, c3, actions);
    modal.appendChild(body);
    document.body.append(backdrop, modal);
    captchaIn.focus();
  }

  /* ---------------- Hub Tab 5: Storage Jobs Queue ---------------- */

  function renderJobsTab(l) {
    const card = el('section', 'mr-st-card');
    const head = el('div', 'mr-st-card__head');
    const hLeft = el('div');
    hLeft.append(el('h2', 'mr-st-card__title', l.jobsStepTitle));
    hLeft.append(el('p', 'small text-body-secondary mb-0', l.jobsStepSub));
    const consoleLink = el('a', 'btn btn-sm btn-primary', l.openJobsConsole);
    consoleLink.href = 'jobs.html?type=storage';
    head.append(hLeft, consoleLink);
    card.appendChild(head);

    const storageJobs = window.MovieRecordShell.jobs
      .list()
      .filter((j) => String(j.type || '').startsWith('STORAGE_'));

    if (!storageJobs.length) {
      card.appendChild(el('p', 'text-body-secondary mb-0', l.noStorageJobs));
    } else {
      const list = el('div', 'mr-st-jobs-mini');
      storageJobs.slice(0, 8).forEach((j) => {
        const a = el('a', 'mr-st-job-mini');
        a.href = 'jobs.html?type=storage&job=' + encodeURIComponent(j.id);
        const top = el('div', 'mr-st-job-mini__top');
        top.append(
          el('span', 'mr-mono fw-semibold small', j.id + ' · ' + j.title),
          el(
            'span',
            'mr-st-pill',
            (j.status || 'queued') + ' · ' + (Number(j.progress) || 0) + '%',
          ),
        );
        const prog = el('div', 'progress');
        const bar = el(
          'div',
          'progress-bar ' +
            (j.status === 'done'
              ? 'mr-st-prog-bar--success'
              : j.status === 'error'
                ? 'mr-st-prog-bar--error'
                : j.status === 'review' || j.status === 'paused'
                  ? 'mr-st-prog-bar--warn'
                  : 'mr-st-prog-bar--accent'),
        );
        bar.style.width = Math.max(0, Math.min(100, Number(j.progress) || 0)) + '%';
        prog.appendChild(bar);
        a.append(top, prog);
        list.appendChild(a);
      });
      card.appendChild(list);
    }

    return card;
  }

  /* ---------------- Wizard Step 1: Selection & Scan ---------------- */


  S.renderGlobalRulesTab = renderGlobalRulesTab;
  S.renderDupConfigTab = renderDupConfigTab;
  S.makeOfflineCaptchaSvg = makeOfflineCaptchaSvg;
  S.openQuarantineMoveModal = openQuarantineMoveModal;
  S.openTripleDeleteModal = openTripleDeleteModal;
  S.renderJobsTab = renderJobsTab;
})();
