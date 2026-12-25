/* MovieRecord Storage — Units hub tab, wizard helpers & config modals */
(function () {
  'use strict';
  const S = (window.__MR_STORAGE__ = window.__MR_STORAGE__ || {});
  const { TXT, lang, l10n, HUB_TABS, WIZARD_STEP_IDS, el, saveFlow, state, syncUrl, RULE_CHAIN_TYPES, fmtGiBCapacity, normalizeUnit, saveRuleChain, saveUnits, store } = S;

  function openHubTab(tabId, main) {
    state.viewMode = 'hub';
    state.activeTab = HUB_TABS.includes(tabId) ? tabId : 'units';
    syncUrl();
    S.render(main);
  }

  function launchWizard(main, preselectUnitId, targetStep) {
    if (preselectUnitId) {
      const match = S.units.find((u) => u.id === preselectUnitId);
      if (match && match.status === 'online') {
        S.scanState.selectedUnits = [match.id];
      }
    } else if (!S.scanState.selectedUnits.length) {
      S.scanState.selectedUnits = S.units.filter((u) => u.status === 'online').map((u) => u.id);
    }
    state.viewMode = 'wizard';
    state.wizardStep = WIZARD_STEP_IDS.includes(targetStep) ? targetStep : 'scan';
    state.postAddUnit = null;
    syncUrl();
    S.render(main);
  }

  function getWizardStepDefinitions(l) {
    const rulesUnlocked = !!S.flow.completed.scan;
    const suggestionsUnlocked = !!S.flow.completed.rules;
    const planUnlocked = !!S.flow.completed.suggestions;

    return [
      {
        id: 'scan',
        label: l.stepScan,
        status: S.flow.completed.scan ? 'done' : 'active',
      },
      {
        id: 'rules',
        label: l.stepRules,
        status: S.flow.completed.rules ? 'done' : rulesUnlocked ? 'active' : 'blocked',
      },
      {
        id: 'suggestions',
        label: l.stepSuggestions,
        status: S.flow.completed.suggestions ? 'done' : suggestionsUnlocked ? 'active' : 'blocked',
      },
      {
        id: 'plan',
        label: l.stepPlan,
        status: S.flow.completed.plan ? 'done' : planUnlocked ? 'active' : 'blocked',
      },
    ];
  }

  function isWizardStepUnlocked(stepId, l) {
    if (S.flow.demoFreeJump) return true;
    const match = getWizardStepDefinitions(l).find((d) => d.id === stepId);
    return !!match && match.status !== 'blocked';
  }

  function navigateWizardStep(stepId, main) {
    state.wizardStep = WIZARD_STEP_IDS.includes(stepId) ? stepId : 'scan';
    syncUrl();
    S.render(main);
  }

  function buildWizardFooter(l, main, opts) {
    const o = opts || {};
    const nav = el('div', 'mr-st-step-nav');
    const idx = WIZARD_STEP_IDS.indexOf(state.wizardStep);

    const prevBtn = el('button', 'btn btn-sm btn-outline-secondary', l.prevStep);
    prevBtn.type = 'button';
    prevBtn.disabled = idx <= 0;
    prevBtn.addEventListener('click', () => {
      if (idx > 0) navigateWizardStep(WIZARD_STEP_IDS[idx - 1], main);
    });
    nav.appendChild(prevBtn);

    if (o.nextLabel || idx < WIZARD_STEP_IDS.length - 1) {
      const nextBtn = el(
        'button',
        'btn btn-sm ' + (o.nextClass || 'btn-primary'),
        o.nextLabel || l.nextStep,
      );
      nextBtn.type = 'button';
      if (o.nextDisabled) nextBtn.disabled = true;
      nextBtn.addEventListener('click', () => {
        if (typeof o.onNext === 'function') {
          o.onNext();
        } else if (idx < WIZARD_STEP_IDS.length - 1) {
          S.flow.completed[state.wizardStep] = true;
          saveFlow();
          navigateWizardStep(WIZARD_STEP_IDS[idx + 1], main);
        }
      });
      nav.appendChild(nextBtn);
    }

    return nav;
  }

  /* ---------------- Shared Chip Editor Helper ---------------- */

  function makeChipBox(title, placeholder, items, badgeEl, onChange) {
    const box = el('div', 'mr-st-rule-box');
    const bh = el('div', 'mr-st-rule-box__head');
    bh.appendChild(el('h3', 'mr-st-rule-box__title', title));
    if (badgeEl) bh.appendChild(badgeEl);
    box.appendChild(bh);

    const chips = el('div', 'mr-st-chips');
    const list = Array.isArray(items) ? items : [];
    list.forEach((val) => {
      const chip = el('span', 'mr-st-chip');
      chip.appendChild(document.createTextNode(val));
      const rm = el('button', '', '×');
      rm.type = 'button';
      rm.setAttribute('aria-label', 'Remove ' + val);
      rm.addEventListener('click', () => {
        onChange(list.filter((x) => x !== val));
      });
      chip.appendChild(rm);
      chips.appendChild(chip);
    });
    box.appendChild(chips);

    const addRow = el('div', 'd-flex gap-1');
    const inp = el('input', 'form-control form-control-sm mr-mono');
    inp.type = 'text';
    inp.placeholder = placeholder;
    const ab = el('button', 'btn btn-sm btn-outline-primary', l10n().add);
    ab.type = 'button';
    const commit = () => {
      const v = inp.value.trim();
      if (!v || list.includes(v)) return;
      onChange(list.concat([v]));
    };
    ab.addEventListener('click', commit);
    inp.addEventListener('keydown', (ev) => {
      if (ev.key === 'Enter') {
        ev.preventDefault();
        commit();
      }
    });
    addRow.append(inp, ab);
    box.appendChild(addRow);
    return box;
  }

  /* ---------------- Unit CRUD Modal ---------------- */

  function openUnitModal(existingUnit, main) {
    closeUnitModal();
    const l = l10n();
    const isEdit = !!existingUnit;

    const backdrop = el('div', 'mr-st-modal-backdrop');
    backdrop.id = 'mr-st-unit-backdrop';
    const modal = el('div', 'mr-st-modal');
    modal.id = 'mr-st-unit-modal';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-label', isEdit ? l.modalEditTitle : l.modalAddTitle);

    const head = el('div', 'mr-st-modal__head');
    head.appendChild(el('h3', 'mr-st-modal__title', isEdit ? l.modalEditTitle : l.modalAddTitle));
    const xBtn = el('button', 'btn btn-sm btn-outline-secondary', '✕');
    xBtn.type = 'button';
    xBtn.setAttribute('aria-label', l.cancel);
    head.appendChild(xBtn);
    modal.appendChild(head);

    const form = el('form', 'mr-st-form-grid');

    const makeField = (labelText, inputEl) => {
      const wrap = el('div');
      wrap.append(el('label', 'form-label small mb-1', labelText), inputEl);
      return wrap;
    };

    const nameIn = el('input', 'form-control form-control-sm');
    nameIn.type = 'text';
    nameIn.required = true;
    nameIn.placeholder = 'NAS-MEDIA';
    nameIn.value = isEdit ? existingUnit.name : '';

    const typeSel = el('select', 'form-select form-select-sm');
    [
      ['local', l.typeLocal],
      ['usb', l.typeUsb],
      ['unc', l.typeUnc],
    ].forEach(([val, txt]) => {
      const opt = el('option', '', txt);
      opt.value = val;
      if ((isEdit ? existingUnit.type : 'local') === val) opt.selected = true;
      typeSel.appendChild(opt);
    });

    const pathIn = el('input', 'form-control form-control-sm mr-mono');
    pathIn.type = 'text';
    pathIn.required = true;
    pathIn.placeholder = '//nas/media or S:\\media';
    pathIn.value = isEdit ? existingUnit.path : '';

    const accessSel = el('select', 'form-select form-select-sm');
    [
      ['ro', l.accessRo],
      ['rw', l.accessRw],
    ].forEach(([val, txt]) => {
      const opt = el('option', '', txt);
      opt.value = val;
      if ((isEdit ? existingUnit.access : 'ro') === val) opt.selected = true;
      accessSel.appendChild(opt);
    });

    const statusSel = el('select', 'form-select form-select-sm');
    [
      ['online', l.statusOnline],
      ['offline', l.statusOffline],
    ].forEach(([val, txt]) => {
      const opt = el('option', '', txt);
      opt.value = val;
      if ((isEdit ? existingUnit.status : 'online') === val) opt.selected = true;
      statusSel.appendChild(opt);
    });

    const totalIn = el('input', 'form-control form-control-sm mr-mono');
    totalIn.type = 'number';
    totalIn.min = '0';
    totalIn.placeholder = '4096';
    totalIn.value = isEdit && existingUnit.totalGiB !== null ? String(existingUnit.totalGiB) : '';

    const usedIn = el('input', 'form-control form-control-sm mr-mono');
    usedIn.type = 'number';
    usedIn.min = '0';
    usedIn.placeholder = '0';
    usedIn.value = isEdit ? String(existingUnit.usedGiB || 0) : '0';

    form.appendChild(makeField(l.fName, nameIn));
    const r1 = el('div', 'mr-st-form-row');
    r1.append(makeField(l.fType, typeSel), makeField(l.fStatus, statusSel));
    form.appendChild(r1);
    form.appendChild(makeField(l.fPath, pathIn));
    const r2 = el('div', 'mr-st-form-row');
    r2.appendChild(makeField(l.fAccess, accessSel));
    form.appendChild(r2);
    const r3 = el('div', 'mr-st-form-row');
    r3.append(makeField(l.fTotal, totalIn), makeField(l.fUsed, usedIn));
    form.appendChild(r3);

    const actions = el('div', 'd-flex justify-content-end gap-2 pt-2');
    const cancelBtn = el('button', 'btn btn-sm btn-outline-secondary', l.cancel);
    cancelBtn.type = 'button';
    const saveBtn = el('button', 'btn btn-sm btn-primary', l.save);
    saveBtn.type = 'submit';
    actions.append(cancelBtn, saveBtn);
    form.appendChild(actions);

    const onKey = (ev) => {
      if (ev.key === 'Escape') cleanup();
    };
    const cleanup = () => {
      document.removeEventListener('keydown', onKey);
      closeUnitModal();
    };

    xBtn.addEventListener('click', cleanup);
    cancelBtn.addEventListener('click', cleanup);
    backdrop.addEventListener('click', cleanup);
    document.addEventListener('keydown', onKey);

    form.addEventListener('submit', (ev) => {
      ev.preventDefault();
      const name = nameIn.value.trim();
      const path = pathIn.value.trim();
      if (!name || !path) {
        window.MovieRecordShell.toast(l.unitInvalid, 'warn');
        return;
      }
      const nextTotal = totalIn.value.trim() === '' ? null : Number(totalIn.value);
      const nextUnit = normalizeUnit({
        id: isEdit
          ? existingUnit.id
          : name.toUpperCase().replace(/[^A-Z0-9_-]/g, '-') +
            '-' +
            Math.floor(Math.random() * 900 + 100),
        name,
        type: typeSel.value,
        path,
        access: accessSel.value,
        status: statusSel.value,
        totalGiB: nextTotal,
        usedGiB: Number(usedIn.value) || 0,
        fileCount: isEdit ? existingUnit.fileCount : 0,
      });

      const list = S.units.slice();
      if (isEdit) {
        const idx = list.findIndex((u) => u.id === existingUnit.id);
        if (idx !== -1) list[idx] = nextUnit;
      } else {
        list.push(nextUnit);
        state.postAddUnit = nextUnit;
        state.viewMode = 'hub';
        state.activeTab = 'units';
      }
      saveUnits(list);
      if (nextUnit.status === 'online' && !S.scanState.selectedUnits.includes(nextUnit.id)) {
        S.scanState.selectedUnits.push(nextUnit.id);
      }
      window.MovieRecordShell.toast(l.unitSaved + nextUnit.name, '');
      cleanup();
      syncUrl();
      S.render(main);
    });

    modal.appendChild(form);
    document.body.append(backdrop, modal);
    nameIn.focus();
  }

  function closeUnitModal() {
    const b = document.getElementById('mr-st-unit-backdrop');
    const m = document.getElementById('mr-st-unit-modal');
    if (b) b.remove();
    if (m) m.remove();
  }

  /* ---------------- V6: Config Modals (Global Rules & Duplicate Detection) ---------------- */

  function closeConfigModal() {
    if (typeof S.configModalCleanup === 'function') {
      const fn = S.configModalCleanup;
      S.configModalCleanup = null;
      fn();
      return;
    }
    const b = document.getElementById('mr-st-cfg-backdrop');
    const m = document.getElementById('mr-st-cfg-modal');
    if (b) b.remove();
    if (m) m.remove();
    state.activeModal = null;
  }

  function refreshConfigModal(main) {
    if (!state.activeModal) return;
    const modal = document.getElementById('mr-st-cfg-modal');
    const body = document.getElementById('mr-st-cfg-body');
    const titleEl = document.getElementById('mr-st-cfg-modal-title');
    if (!modal || !body) return;
    const l = l10n();
    if (titleEl) {
      titleEl.textContent = state.activeModal === 'dup-config' ? l.dupCfgTitle : l.globalRulesTitle;
    }
    body.textContent = '';
    body.appendChild(
      state.activeModal === 'dup-config'
        ? S.renderDupConfigTab(l, main)
        : S.renderGlobalRulesTab(l, main),
    );
  }

  function openConfigModal(kind, main) {
    const prevFocus = document.activeElement;
    closeConfigModal();
    state.activeModal = kind === 'dup-config' ? 'dup-config' : 'global-rules';
    const l = l10n();

    const backdrop = el('div', 'mr-st-modal-backdrop');
    backdrop.id = 'mr-st-cfg-backdrop';
    const modal = el('div', 'mr-st-modal mr-st-modal--wide');
    modal.id = 'mr-st-cfg-modal';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-labelledby', 'mr-st-cfg-modal-title');

    const head = el('div', 'mr-st-modal__head');
    const title = el(
      'h2',
      'mr-st-modal__title',
      state.activeModal === 'dup-config' ? l.dupCfgTitle : l.globalRulesTitle,
    );
    title.id = 'mr-st-cfg-modal-title';
    const closeBtn = el('button', 'btn btn-sm btn-outline-secondary', '×');
    closeBtn.type = 'button';
    closeBtn.setAttribute('aria-label', l.close);
    head.append(title, closeBtn);

    const body = el('div', 'mr-st-modal__body');
    body.id = 'mr-st-cfg-body';
    body.appendChild(
      state.activeModal === 'dup-config'
        ? S.renderDupConfigTab(l, main)
        : S.renderGlobalRulesTab(l, main),
    );

    const foot = el('div', 'd-flex justify-content-end gap-2 pt-2 border-top');
    const doneBtn = el('button', 'btn btn-sm btn-outline-secondary', l.close);
    doneBtn.type = 'button';
    foot.appendChild(doneBtn);

    function onKey(ev) {
      if (ev.key === 'Escape') {
        ev.preventDefault();
        cleanup();
      }
    }

    function cleanup() {
      document.removeEventListener('keydown', onKey);
      backdrop.remove();
      modal.remove();
      state.activeModal = null;
      S.configModalCleanup = null;
      if (prevFocus && typeof prevFocus.focus === 'function') {
        try {
          prevFocus.focus();
        } catch (_e) {
          // ignore
        }
      }
    }

    S.configModalCleanup = cleanup;
    backdrop.addEventListener('click', cleanup);
    closeBtn.addEventListener('click', cleanup);
    doneBtn.addEventListener('click', cleanup);
    document.addEventListener('keydown', onKey);

    modal.append(head, body, foot);
    document.body.append(backdrop, modal);
    closeBtn.focus();
  }

  /* ---------------- V6: Ordered Stackable Rules Chain Editor ---------------- */

  function renderRuleChainEditor(l, main) {
    const box = el('div', 'mr-st-rule-box mt-2');
    const head = el('div', 'mr-st-rule-box__head');
    const hLeft = el('div');
    hLeft.append(el('h3', 'mr-st-rule-box__title', l.ruleChainTitle));
    hLeft.append(el('p', 'small text-body-secondary mb-0', l.ruleChainSub));
    head.append(hLeft, el('span', 'mr-st-pill mr-st-pill--info', l.ruleChainDetNote));
    box.appendChild(head);

    const list = el('div', 'mr-st-rule-chain');
    if (!S.ruleChain.length) {
      list.appendChild(el('p', 'small text-body-secondary mb-0', l.ruleChainEmpty));
    } else {
      S.ruleChain.forEach((rule, idx) => {
        const item = el(
          'div',
          'mr-st-rule-chain-item' + (rule.enabled ? '' : ' mr-st-rule-chain-item--disabled'),
        );
        const itemHead = el('div', 'mr-st-rule-chain-item__head');
        const left = el('div', 'd-flex flex-wrap align-items-center gap-2');

        const toggle = el('input', 'form-check-input mt-0');
        toggle.type = 'checkbox';
        toggle.checked = !!rule.enabled;
        toggle.setAttribute('aria-label', rule.label);
        toggle.addEventListener('change', () => {
          const next = S.ruleChain.slice();
          next[idx] = Object.assign({}, rule, { enabled: toggle.checked });
          saveRuleChain(next);
          S.render(main);
        });

        const orderPill = el('span', 'mr-st-pill', '#' + (idx + 1));
        const typeLabel = (l.ruleChainTypes && l.ruleChainTypes[rule.type]) || rule.type;
        const typePill = el('span', 'mr-st-pill mr-st-pill--info', typeLabel);
        left.append(toggle, orderPill, el('strong', 'small', rule.label), typePill);

        if (rule.type === 'METADATA_ENRICHMENT') {
          left.appendChild(
            el('span', 'mr-st-pill mr-st-pill--untrusted', l.ruleChainUntrustedBadge),
          );
        }

        const acts = el('div', 'mr-st-rule-chain-item__actions');
        const upBtn = el('button', 'btn btn-sm btn-outline-secondary py-0 px-2', '↑');
        upBtn.type = 'button';
        upBtn.title = l.ruleChainMoveUp;
        upBtn.setAttribute('aria-label', l.ruleChainMoveUp);
        upBtn.disabled = idx === 0;
        upBtn.addEventListener('click', () => {
          if (idx === 0) return;
          const next = S.ruleChain.slice();
          const tmp = next[idx - 1];
          next[idx - 1] = next[idx];
          next[idx] = tmp;
          saveRuleChain(next);
          S.render(main);
        });

        const downBtn = el('button', 'btn btn-sm btn-outline-secondary py-0 px-2', '↓');
        downBtn.type = 'button';
        downBtn.title = l.ruleChainMoveDown;
        downBtn.setAttribute('aria-label', l.ruleChainMoveDown);
        downBtn.disabled = idx === S.ruleChain.length - 1;
        downBtn.addEventListener('click', () => {
          if (idx >= nextLimit()) return;
          const next = S.ruleChain.slice();
          const tmp = next[idx + 1];
          next[idx + 1] = next[idx];
          next[idx] = tmp;
          saveRuleChain(next);
          S.render(main);
        });

        function nextLimit() {
          return S.ruleChain.length - 1;
        }

        const delBtn = el('button', 'btn btn-sm btn-outline-danger py-0 px-2', l.ruleChainDelete);
        delBtn.type = 'button';
        delBtn.addEventListener('click', () => {
          const next = S.ruleChain.filter((_, i) => i !== idx);
          saveRuleChain(next);
          S.render(main);
        });

        acts.append(upBtn, downBtn, delBtn);
        itemHead.append(left, acts);
        item.appendChild(itemHead);

        if (rule.params) {
          item.appendChild(el('div', 'mr-mono small text-body-secondary', rule.params));
        }

        list.appendChild(item);
      });
    }
    box.appendChild(list);

    // Add new rule row
    const addRow = el('div', 'mr-st-rule-chain-add pt-2 border-top');
    const typeSel = el('select', 'form-select form-select-sm');
    typeSel.style.maxWidth = '240px';
    RULE_CHAIN_TYPES.forEach((t) => {
      const o = el('option', '', (l.ruleChainTypes && l.ruleChainTypes[t]) || t);
      o.value = t;
      typeSel.appendChild(o);
    });
    const labelIn = el('input', 'form-control form-control-sm');
    labelIn.type = 'text';
    labelIn.placeholder = l.ruleChainLabelPh;
    labelIn.style.maxWidth = '220px';

    const paramsIn = el('input', 'form-control form-control-sm mr-mono');
    paramsIn.type = 'text';
    paramsIn.placeholder = l.ruleChainParamsPh;
    paramsIn.style.maxWidth = '240px';

    const addBtn = el('button', 'btn btn-sm btn-outline-primary', l.ruleChainAdd);
    addBtn.type = 'button';
    addBtn.addEventListener('click', () => {
      const type = typeSel.value;
      const defaultLbl = (l.ruleChainTypes && l.ruleChainTypes[type]) || type;
      const next = S.ruleChain.slice();
      next.push({
        id: 'rc-' + Date.now() + '-' + Math.floor(Math.random() * 1000),
        type,
        label: labelIn.value.trim() || defaultLbl,
        enabled: true,
        params: paramsIn.value.trim(),
      });
      saveRuleChain(next);
      window.MovieRecordShell.toast(l.savedNotice, '');
      S.render(main);
    });

    addRow.append(typeSel, labelIn, paramsIn, addBtn);
    box.appendChild(addRow);
    return box;
  }

  /* ---------------- Hub Tab 1: Units & Summary ---------------- */

  function renderUnitsTab(l, main) {
    const card = el('section', 'mr-st-card');

    // KPI Ribbon
    const onlineCount = S.units.filter((u) => u.status === 'online').length;
    const offlineCount = S.units.length - onlineCount;
    const totalCapGiB = S.units.reduce((acc, u) => acc + (u.totalGiB || 0), 0);
    const unknownCount = S.units.filter((u) => u.totalGiB === null).length;
    const pendingSug = S.flow.suggestions.filter((s) => s.status === 'pending').length;
    const pendingDup = S.flow.duplicates.filter((d) => d.resolution === 'pending').length;

    const kpiRibbon = el('div', 'mr-st-kpi-ribbon');
    const addKpi = (label, value, meta) => {
      const k = el('div', 'mr-st-kpi');
      k.append(el('span', 'mr-st-kpi__label', label), el('span', 'mr-st-kpi__value', value));
      if (meta) k.appendChild(el('span', 'mr-st-kpi__meta', meta));
      kpiRibbon.appendChild(k);
    };
    addKpi(l.kpiUnits, String(S.units.length), unknownCount ? l.kpiUnknownHint(unknownCount) : null);
    addKpi(l.kpiOnlineOffline, onlineCount + ' / ' + offlineCount);
    addKpi(l.kpiCapacity, fmtGiBCapacity(totalCapGiB));
    addKpi(l.kpiPending, String(pendingSug + pendingDup), l.kpiPendingHint(pendingSug, pendingDup));
    card.appendChild(kpiRibbon);

    const head = el('div', 'mr-st-card__head');
    const hLeft = el('div');
    hLeft.append(el('h2', 'mr-st-card__title', l.unitsTitle));
    hLeft.append(el('p', 'small text-body-secondary mb-0', l.unitsSub));
    const hRight = el('div', 'd-flex flex-wrap gap-2');
    const addBtn = el('button', 'btn btn-sm btn-outline-primary', l.addUnit);
    addBtn.type = 'button';
    addBtn.addEventListener('click', () => openUnitModal(null, main));
    const wizBtn = el('button', 'btn btn-sm btn-primary', l.launchWizardShort);
    wizBtn.type = 'button';
    wizBtn.addEventListener('click', () => launchWizard(main, null, 'scan'));
    hRight.append(addBtn, wizBtn);
    head.append(hLeft, hRight);
    card.appendChild(head);

    const grid = el('div', 'mr-st-units-grid');
    S.units.forEach((u) => {
      const item = el(
        'article',
        'mr-st-unit-card' + (u.status === 'offline' ? ' mr-st-unit-card--offline' : ''),
      );
      const openUnitInExplorer = () => {
        const tree = store().getTree();
        const kids = (tree && tree.children) || [];
        const normDrive = String(u.id || u.path || '')
          .replace(/\\/g, '/')
          .match(/^([A-Za-z]:|\/\/[^/]+\/[^/]+)/);
        const key = normDrive ? normDrive[1].toUpperCase() : String(u.id || '');
        const match =
          kids.find((c) => c.name.toUpperCase() === key) ||
          kids.find((c) => c.name.toUpperCase() === String(u.id || '').toUpperCase());
        S.explorerState.pathStack = match ? [match.name] : [];
        S.explorerState.treeJumpOpen = false;
        openHubTab('explorer', main);
      };
      item.addEventListener('click', (ev) => {
        if (ev.target && ev.target.closest('button, a, input, select')) return;
        openUnitInExplorer();
      });
      const uHead = el('div', 'mr-st-unit-card__head');
      uHead.appendChild(el('span', 'mr-st-unit-card__name', u.name));
      uHead.appendChild(
        el(
          'span',
          'mr-st-pill ' + (u.status === 'online' ? 'mr-st-pill--ok' : 'mr-st-pill--error'),
          u.status === 'online' ? l.statusOnline : l.statusOffline,
        ),
      );
      item.appendChild(uHead);
      const pathBtn = el('button', 'mr-st-unit-card__path', u.path);
      pathBtn.type = 'button';
      pathBtn.title = l.jumpToFolder || 'Abrir en Explorador';
      pathBtn.addEventListener('click', (ev) => {
        ev.stopPropagation();
        openUnitInExplorer();
      });
      item.appendChild(pathBtn);

      const meta = el('div', 'mr-st-unit-meta');
      meta.appendChild(
        el(
          'span',
          'mr-st-pill mr-st-pill--info',
          u.type === 'unc' ? l.typeUnc : u.type === 'usb' ? l.typeUsb : l.typeLocal,
        ),
      );
      meta.appendChild(
        el(
          'span',
          'mr-st-pill ' + (u.access === 'rw' ? 'mr-st-pill--warn' : ''),
          u.access === 'rw' ? l.accessRw : l.accessRo,
        ),
      );
      if (u.fileCount > 0) {
        meta.appendChild(el('span', 'mr-st-pill', u.fileCount + ' ' + l.filesLbl));
      }
      item.appendChild(meta);

      const qLabel = el('div', 'mr-st-quota-label');
      const track = el('div', 'mr-st-quota-track');
      const fill = el('div', 'mr-st-quota-fill');
      if (u.totalGiB === null) {
        qLabel.append(
          el('span', '', l.unknownQuota),
          el('span', 'text-warning', u.usedGiB + ' GiB / ?'),
        );
        fill.classList.add('mr-st-quota-fill--unknown');
        track.appendChild(fill);
        item.append(qLabel, track, el('div', 'small text-warning', l.unknownQuotaWarn));
      } else {
        const pct = Math.min(100, Math.round((u.usedGiB / u.totalGiB) * 100));
        qLabel.append(
          el('span', '', u.usedGiB + ' / ' + u.totalGiB + ' GiB'),
          el('span', '', pct + '%'),
        );
        if (u.status === 'offline') fill.classList.add('mr-st-quota-fill--offline');
        else if (pct >= 85) fill.classList.add('mr-st-quota-fill--high');
        fill.style.width = pct + '%';
        track.appendChild(fill);
        item.append(qLabel, track);
      }

      if (S.lastTestByUnit[u.id]) {
        const tr = S.lastTestByUnit[u.id];
        item.appendChild(
          el('span', 'mr-st-pill ' + (tr.ok ? 'mr-st-pill--ok' : 'mr-st-pill--error'), tr.msg),
        );
      }

      const acts = el('div', 'mr-st-unit-actions');
      const onTest = () => {
        if (u.status === 'offline') {
          S.lastTestByUnit[u.id] = { ok: false, msg: l.connFail };
          window.MovieRecordShell.toast(u.name + ' — ' + l.connFail, 'error');
        } else {
          const latency = 18 + (store().hashString(u.path + Date.now()) % 115);
          const msg = l.connOk(latency);
          S.lastTestByUnit[u.id] = { ok: true, msg };
          window.MovieRecordShell.toast(u.name + ' — ' + msg, '');
        }
        S.render(main);
      };
      const onEdit = () => openUnitModal(u, main);
      const onDel = () => {
        if (!window.confirm(l.confirmDelete(u.name))) return;
        saveUnits(S.units.filter((x) => x.id !== u.id));
        S.scanState.selectedUnits = S.scanState.selectedUnits.filter((id) => id !== u.id);
        if (state.postAddUnit && state.postAddUnit.id === u.id) state.postAddUnit = null;
        window.MovieRecordShell.toast(l.unitDeleted + u.name, 'warn');
        S.render(main);
      };

      const testBtn = window.MovieRecordIcons.button({
        icon: 'plug',
        label: l.testConn,
        variant: 'btn-outline-info',
        onClick: onTest,
      });
      const editBtn = window.MovieRecordIcons.button({
        icon: 'edit',
        label: l.editUnit,
        variant: 'btn-outline-secondary',
        onClick: onEdit,
      });
      const delBtn = window.MovieRecordIcons.button({
        icon: 'trash',
        label: l.deleteUnit,
        variant: 'btn-outline-danger ms-auto',
        onClick: onDel,
      });

      acts.append(testBtn, editBtn, delBtn);
      item.appendChild(acts);
      grid.appendChild(item);
    });
    card.appendChild(grid);
    return card;
  }

  /* ---------------- Hub Tab 2: Explorer (CatalogStore strictly) ---------------- */


  S.openHubTab = openHubTab;
  S.launchWizard = launchWizard;
  S.getWizardStepDefinitions = getWizardStepDefinitions;
  S.isWizardStepUnlocked = isWizardStepUnlocked;
  S.navigateWizardStep = navigateWizardStep;
  S.buildWizardFooter = buildWizardFooter;
  S.makeChipBox = makeChipBox;
  S.openUnitModal = openUnitModal;
  S.closeUnitModal = closeUnitModal;
  S.closeConfigModal = closeConfigModal;
  S.refreshConfigModal = refreshConfigModal;
  S.openConfigModal = openConfigModal;
  S.renderRuleChainEditor = renderRuleChainEditor;
  S.renderUnitsTab = renderUnitsTab;
})();
