/* MovieRecord Storage — Hub orchestrator, render(), deep links & boot */
(function () {
  'use strict';
  const S = (window.__MR_STORAGE__ = window.__MR_STORAGE__ || {});
  const { TXT, lang, l10n, AGENT_PAIRING_KEY, HUB_TABS, LOCAL_AGENTS_KEY, UNITS_KEY, WIZARD_STEP_IDS, agentsL10n, el, getWizardStepDefinitions, isWizardStepUnlocked, launchWizard, loadUnits, navigateWizardStep, openConfigModal, openHubTab, openMoveFlow, openUnitModal, readJson, refreshConfigModal, renderAgentsTab, renderExplorerTab, renderJobsTab, renderMoveFlow, renderPlanStep, renderScanStep, renderSuggestionsAndDupsStep, renderUnitsTab, renderWizardRulesStep, saveFlow, state, store, syncUrl } = S;

  function renderHub(l, main) {
    const wrapper = el('div', 'mr-st-flow');

    // Open horizontal role="tablist" bar (zero locks, direct click access)
    const tablist = el('div', 'mr-st-hub-tabs');
    tablist.setAttribute('role', 'tablist');
    tablist.setAttribute('aria-label', l.title);

    const al = agentsL10n();
    const tabDefs = [
      { id: 'units', label: l.tabUnits },
      { id: 'explorer', label: l.tabExplorer },
      { id: 'agents', label: al.tab },
      { id: 'jobs', label: l.tabJobs },
    ];

    const tabButtons = [];
    tabDefs.forEach((td, idx) => {
      const selected = state.activeTab === td.id;
      const btn = el('button', 'mr-st-hub-tab');
      btn.type = 'button';
      btn.id = 'mr-st-tab-' + td.id;
      btn.setAttribute('role', 'tab');
      btn.setAttribute('aria-selected', String(selected));
      btn.setAttribute('aria-controls', 'mr-st-panel-' + td.id);
      btn.tabIndex = selected ? 0 : -1;
      btn.appendChild(document.createTextNode(td.label));
      if (td.badge) {
        btn.appendChild(el('span', 'mr-st-pill mr-st-pill--override', td.badge));
      }
      btn.addEventListener('click', () => openHubTab(td.id, main));
      btn.addEventListener('keydown', (ev) => {
        let nextIdx = -1;
        if (ev.key === 'ArrowRight') nextIdx = (idx + 1) % tabDefs.length;
        else if (ev.key === 'ArrowLeft') nextIdx = (idx - 1 + tabDefs.length) % tabDefs.length;
        else if (ev.key === 'Home') nextIdx = 0;
        else if (ev.key === 'End') nextIdx = tabDefs.length - 1;
        if (nextIdx >= 0) {
          ev.preventDefault();
          openHubTab(tabDefs[nextIdx].id, main);
          const nextEl = document.getElementById('mr-st-tab-' + tabDefs[nextIdx].id);
          if (nextEl) nextEl.focus();
        }
      });
      tabButtons.push(btn);
      tablist.appendChild(btn);
    });
    wrapper.appendChild(tablist);

    // Post-add inline banner offering immediate guided scan
    if (state.postAddUnit) {
      const added = state.postAddUnit;
      const banner = el('div', 'mr-st-post-add-banner');
      banner.setAttribute('role', 'status');
      banner.appendChild(el('span', 'fw-semibold small', l.postAddPrompt(added.name)));
      const bActs = el('div', 'd-flex flex-wrap gap-2');
      const goBtn = el('button', 'btn btn-sm btn-primary', l.postAddCta);
      goBtn.type = 'button';
      goBtn.addEventListener('click', () => launchWizard(main, added.id, 'scan'));
      const disBtn = el('button', 'btn btn-sm btn-outline-secondary', l.dismiss);
      disBtn.type = 'button';
      disBtn.addEventListener('click', () => {
        state.postAddUnit = null;
        render(main);
      });
      bActs.append(goBtn, disBtn);
      banner.appendChild(bActs);
      wrapper.appendChild(banner);
    }

    const panel = el('div');
    panel.id = 'mr-st-panel-' + state.activeTab;
    panel.setAttribute('role', 'tabpanel');
    panel.setAttribute('aria-labelledby', 'mr-st-tab-' + state.activeTab);

    if (state.activeTab === 'units') panel.appendChild(renderUnitsTab(l, main));
    else if (state.activeTab === 'explorer') panel.appendChild(renderExplorerTab(l, main));
    else if (state.activeTab === 'agents') panel.appendChild(renderAgentsTab(l, main));
    else panel.appendChild(renderJobsTab(l));

    wrapper.appendChild(panel);
    return wrapper;
  }

  const STORAGE_MOVE_QUEUE_KEY = 'mr.proto.storageMoveJobs';

  const moveState = {
    step: 1, // 1: Origin, 2: Destination, 3: Policies, 4: Dry-Run & Launch
    mode: 'move', // 'move' | 'copy'
    sourceUnitId: '',
    sourcePaths: [],
    targetUnitId: '',
    targetSubpath: '/media/series/',
    newSubfolder: '',
    sidecarPolicy: 'move_with_main', // 'move_with_main' | 'leave_source' | 'review_orphans'
    collisionPolicy: 'block', // 'block' | 'skip' | 'keep_both' | 'quarantine_existing'
    sourceDisposition: 'quarantine', // 'quarantine' | 'delete_after_sha256'
    confirmAutoDelete: false,
    explorerFilters: {},
  };


  function renderWizard(l, main) {
    if (!isWizardStepUnlocked(state.wizardStep, l)) {
      state.wizardStep = 'scan';
    }

    const panel = el('div', 'mr-st-wizard-panel');

    // Top return bar with selected units badge + back CTA
    const bar = el('div', 'mr-st-wizard-bar');
    const barLeft = el('div', 'd-flex flex-wrap align-items-center gap-2');
    barLeft.appendChild(el('span', 'small fw-semibold', l.wizardUnitsLbl));
    const selectedNames = S.units
      .filter((u) => u.status === 'online' && S.scanState.selectedUnits.includes(u.id))
      .map((u) => u.name);
    if (selectedNames.length) {
      selectedNames.forEach((n) =>
        barLeft.appendChild(el('span', 'mr-st-pill mr-st-pill--info', n)),
      );
    } else {
      barLeft.appendChild(el('span', 'mr-st-pill mr-st-pill--warn', l.wizardNoUnits));
    }

    bar.append(barLeft);
    panel.appendChild(bar);

    const stepperHost = el('div');
    window.MovieRecordStepper.render(stepperHost, {
      steps: getWizardStepDefinitions(l),
      activeId: state.wizardStep,
      demoFreeJump: S.flow.demoFreeJump,
      demoLabel: l.demoUnlock,
      onSelect: (id) => navigateWizardStep(id, main),
      onToggleDemo: (checked) => {
        S.flow.demoFreeJump = checked;
        saveFlow();
        render(main);
      },
    });
    panel.appendChild(stepperHost);

    if (state.wizardStep === 'scan') panel.appendChild(renderScanStep(l, main));
    else if (state.wizardStep === 'rules') panel.appendChild(renderWizardRulesStep(l, main));
    else if (state.wizardStep === 'suggestions')
      panel.appendChild(renderSuggestionsAndDupsStep(l, main));
    else panel.appendChild(renderPlanStep(l, main));

    return panel;
  }

  function render(main) {
    const l = l10n();
    const curLang = lang();
    main.textContent = '';

    const shell = window.MovieRecordShell;
    if (shell && typeof shell.setBreadcrumb === 'function') {
      const bcWiz = curLang === 'en' ? 'Guided wizard' : curLang === 'ca' ? 'Assistent guiat' : 'Asistente guiado';
      const bcMove = curLang === 'en' ? 'Move files' : curLang === 'ca' ? 'Mou fitxers' : 'Mover ficheros';
      const bcStep = curLang === 'en' ? 'Step ' : curLang === 'ca' ? 'Pas ' : 'Paso ';
      const bcAgents = curLang === 'en' ? 'Local agents' : curLang === 'ca' ? 'Agents locals' : 'Agentes locales';
      const bc = [
        { label: l.crumbHome, href: 'panel.html' },
        { label: l.crumb, href: 'storage.html' },
      ];
      if (state.viewMode === 'wizard') {
        bc.push({ label: bcWiz });
      } else if (state.viewMode === 'move') {
        bc.push({ label: bcMove });
        bc.push({ label: bcStep + String(moveState.step || 1) });
      } else if (state.activeTab === 'agents') {
        bc.push({ label: bcAgents });
      } else if (state.activeTab === 'explorer') {
        bc.push({ label: l.tabExplorer || 'Explorer' });
        if (S.explorerState.pathStack && S.explorerState.pathStack.length) {
          S.explorerState.pathStack.forEach((seg) => bc.push({ label: String(seg) }));
        }
      } else if (state.activeTab === 'jobs') {
        bc.push({ label: l.tabJobs || 'Jobs' });
      } else if (state.activeTab === 'units') {
        bc.push({ label: l.tabUnits || 'Units' });
      }
      shell.setBreadcrumb(bc);
    }

    const head = el('div', 'mr-page-head');
    const hLeft = el('div');
    hLeft.append(el('h1', 'mr-page-head__title', l.title), el('p', 'mr-page-head__sub', l.sub));
    const hRight = el('div', 'mr-page-head__actions mr-st-quick-actions');

    if (state.viewMode === 'hub') {
      const qaAdd = el('button', 'btn btn-sm btn-outline-secondary', l.qaAddUnit);
      qaAdd.type = 'button';
      qaAdd.addEventListener('click', () => openUnitModal(null, main));

      const qaRules = el('button', 'btn btn-sm btn-outline-secondary', l.qaGlobalRules);
      qaRules.type = 'button';
      qaRules.addEventListener('click', () => openConfigModal('global-rules', main));

      const qaDup = el('button', 'btn btn-sm btn-outline-secondary', l.qaDupConfig);
      qaDup.type = 'button';
      qaDup.addEventListener('click', () => openConfigModal('dup-config', main));

      const qaMove = el('button', 'btn btn-sm btn-outline-info', 'Mover ficheros');
      qaMove.type = 'button';
      qaMove.addEventListener('click', () => openMoveFlow(main));

      const qaWiz = el('button', 'btn btn-sm btn-primary', l.qaLaunchWizard);
      qaWiz.type = 'button';
      qaWiz.addEventListener('click', () => launchWizard(main, null, 'scan'));

      hRight.append(qaAdd, qaRules, qaDup, qaMove, qaWiz);
    } else if (state.viewMode === 'wizard' || state.viewMode === 'move') {
      const backBtn = el('button', 'btn btn-sm btn-outline-secondary', l.wizardBack);
      backBtn.type = 'button';
      backBtn.addEventListener('click', () => {
        state.viewMode = 'hub';
        syncUrl();
        render(main);
      });
      hRight.appendChild(backBtn);
    }

    head.append(hLeft, hRight);
    main.appendChild(head);

    // Admin-only UI notice (UI visibility != server authorization)
    const currentRole = window.MovieRecordShell.prefs.get().role;
    if (currentRole !== 'admin') {
      const notice = el('div', 'mr-st-admin-notice mb-3');
      notice.setAttribute('role', 'status');
      const nLeft = el('div');
      nLeft.appendChild(el('strong', 'd-block small', l.adminOnlyTitle));
      nLeft.appendChild(el('span', 'small text-body-secondary', l.adminOnlyDesc));
      const swBtn = el('button', 'btn btn-sm btn-outline-primary', l.switchAdminBtn);
      swBtn.type = 'button';
      swBtn.addEventListener('click', () => {
        window.MovieRecordShell.prefs.set({ role: 'admin' });
      });
      notice.append(nLeft, swBtn);
      main.appendChild(notice);
    }

    if (state.viewMode === 'wizard') {
      main.appendChild(renderWizard(l, main));
    } else if (state.viewMode === 'move') {
      main.appendChild(renderMoveFlow(l, main));
    } else {
      main.appendChild(renderHub(l, main));
    }

    if (state.activeModal) {
      refreshConfigModal(main);
    }
  }

  /* ---------------- Boot & Deep-Link Mapping ---------------- */

  function applyDeepLinks() {
    const params = new URLSearchParams(window.location.search);
    const qMode = params.get('mode');
    const qStep = params.get('step');
    const qTab = params.get('tab');

    if (qMode === 'wizard') {
      state.viewMode = 'wizard';
      state.wizardStep = qStep && WIZARD_STEP_IDS.includes(qStep) ? qStep : 'scan';
    } else if (qStep === 'scan' || qStep === 'plan' || qStep === 'suggestions') {
      state.viewMode = 'wizard';
      state.wizardStep = qStep;
    } else if (qStep === 'rules' || qTab === 'global-rules') {
      state.viewMode = 'hub';
      state.activeTab = 'units';
      state.activeModal = 'global-rules';
    } else if (qStep === 'dup-config' || qTab === 'dup-config') {
      state.viewMode = 'hub';
      state.activeTab = 'units';
      state.activeModal = 'dup-config';
    } else if (qStep && HUB_TABS.includes(qStep)) {
      state.viewMode = 'hub';
      state.activeTab = qStep;
    } else if (qTab && HUB_TABS.includes(qTab)) {
      state.viewMode = 'hub';
      state.activeTab = qTab;
    }

    if (state.viewMode === 'wizard') {
      const targetIdx = WIZARD_STEP_IDS.indexOf(state.wizardStep);
      for (let i = 0; i < targetIdx; i++) {
        S.flow.completed[WIZARD_STEP_IDS[i]] = true;
      }
      saveFlow();
    }
  }

  document.addEventListener('DOMContentLoaded', async () => {
    const res = await window.MovieRecordShell.mountShell({ page: 'storage' });
    await store().ensureRuntimeLoaded();

    S.units = loadUnits();
    S.scanState.selectedUnits = S.units.filter((u) => u.status === 'online').map((u) => u.id);

    applyDeepLinks();
    const initialModal = state.activeModal;
    state.activeModal = null;
    render(res.main);
    if (initialModal) {
      openConfigModal(initialModal, res.main);
    }

    window.MovieRecordShell.prefs.subscribe(() => render(res.main));
    window.addEventListener('storage', (ev) => {
      if (
        ev.key === LOCAL_AGENTS_KEY ||
        ev.key === AGENT_PAIRING_KEY ||
        ev.key === UNITS_KEY
      ) {
        S.units = loadUnits();
        render(res.main);
      }
    });
    document.addEventListener('mr:catalog-change', () => {
      if (!readJson(UNITS_KEY, null)) {
        S.units = loadUnits();
      }
      render(res.main);
    });
  });

  S.renderHub = renderHub;
  S.STORAGE_MOVE_QUEUE_KEY = STORAGE_MOVE_QUEUE_KEY;
  S.moveState = moveState;
  S.renderWizard = renderWizard;
  S.render = render;
  S.applyDeepLinks = applyDeepLinks;
})();
