/* MovieRecord Standalone Local Agent Mini-Frontend (127.0.0.1:4820)
 * Syncs live with storage.html via localStorage keys:
 *   - mr.proto.localAgents.v1
 *   - mr.proto.agentPairing.v1
 *   - mr.proto.units
 * Zero external dependencies. Strict textContent DOM construction.
 */
(function () {
  'use strict';

  const LOCAL_AGENTS_KEY = 'mr.proto.localAgents.v1';
  const AGENT_PAIRING_KEY = 'mr.proto.agentPairing.v1';
  const UNITS_KEY = 'mr.proto.units';
  const PREFS_KEY = 'mr.proto.prefs';

  const THEMES = [
    'dark',
    'light',
    'light-atelier',
    'office-daylight',
    'nordic-paper',
    'swiss-grid',
    'slate-dusk',
    'system',
  ];

  const AG = (window.__MR_AGENT_UI__ = window.__MR_AGENT_UI__ || {});
  const I18N = AG.I18N || {};

  let curLang = 'es';
  let curTheme = 'dark';
  let activeAgentId = null;
  let pairInput = '';
  let rootInput = '';
  let rootError = '';
  let showMutConfirm = false;
  let autoHb = true;
  let hbHandle = null;
  let activeHbSec = 5;
  let hotDraft = null;
  let hotDraftAgentId = null;
  let claimLogs = [
    {
      time: new Date().toISOString().slice(11, 19),
      endpoint: 'POST /api/v1/jobs/claim',
      status: '204 No Content',
      detail: 'Idle — outbound TLS OK',
    },
  ];

  function readJson(key, fallback) {
    try {
      const raw = window.localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (_) {
      return fallback;
    }
  }

  function writeJson(key, val) {
    try {
      window.localStorage.setItem(key, JSON.stringify(val));
    } catch (_) {
      /* ignore quota errors */
    }
  }

  function el(tag, cls, text) {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined && text !== null) node.textContent = String(text);
    return node;
  }

  function applyTheme(t) {
    curTheme = THEMES.includes(t) ? t : 'dark';
    const resolved =
      curTheme === 'system'
        ? window.matchMedia('(prefers-color-scheme: light)').matches
          ? 'light'
          : 'dark'
        : curTheme;
    document.documentElement.setAttribute('data-theme', resolved);
    document.documentElement.setAttribute('data-bs-theme', resolved === 'dark' ? 'dark' : 'light');
  }

  function loadAgents() {
    const list = readJson(LOCAL_AGENTS_KEY, []);
    return Array.isArray(list) ? list : [];
  }

  function getActiveAgent() {
    const list = loadAgents();
    if (activeAgentId) {
      const found = list.find((a) => a.id === activeAgentId);
      if (found) return found;
    }
    return list[0] || null;
  }

  function upsertAgentUnits(agent) {
    if (!agent || !Array.isArray(agent.allowedRoots)) return;
    const rawUnits = readJson(UNITS_KEY, []);
    const list = Array.isArray(rawUnits) ? rawUnits.slice() : [];
    const access = agent.allowMutations ? 'rw' : 'ro';
    const status = agent.status === 'online' ? 'online' : 'offline';
    agent.allowedRoots.forEach((rootPath, idx) => {
      const uid = 'UNIT-' + agent.id + '-' + String(idx + 1);
      const ex = list.find((u) => u.id === uid);
      if (!ex) {
        list.push({
          id: uid,
          name: agent.label + ' · ' + String(rootPath).split(/[\\/]/).filter(Boolean).pop(),
          type: 'local',
          kind: 'local_agent',
          agentId: agent.id,
          reachable: status === 'online',
          path: rootPath,
          access,
          status,
          totalGiB: 2048,
          usedGiB: 640,
          fileCount: 0,
        });
      } else {
        ex.path = rootPath;
        ex.access = access;
        ex.status = status;
        ex.reachable = status === 'online';
      }
    });
    writeJson(UNITS_KEY, list);
  }

  function saveAgentPatch(patch) {
    const list = loadAgents();
    const ag = getActiveAgent();
    if (!ag) return null;
    const next = list.map((x) => (x.id === ag.id ? Object.assign({}, x, patch) : x));
    writeJson(LOCAL_AGENTS_KEY, next);
    const updated = next.find((x) => x.id === ag.id);
    if (updated) upsertAgentUnits(updated);
    return updated;
  }

  function getAgentConfig(agent) {
    const cfg = agent && agent.config && typeof agent.config === 'object' ? agent.config : {};
    const hbSec = [5, 10, 15, 30, 60].includes(
      Number((agent && agent.heartbeatIntervalSec) || cfg.heartbeatIntervalSec),
    )
      ? Number((agent && agent.heartbeatIntervalSec) || cfg.heartbeatIntervalSec)
      : 5;
    const pollSec = [5, 10, 30].includes(
      Number((agent && agent.jobPollIntervalSec) || cfg.jobPollIntervalSec),
    )
      ? Number((agent && agent.jobPollIntervalSec) || cfg.jobPollIntervalSec)
      : 10;
    const port = Number((agent && agent.localUiPort) || cfg.localUiPort) || 4820;
    const tlsVerify =
      typeof (agent && agent.tlsVerify) === 'boolean'
        ? agent.tlsVerify
        : typeof cfg.tlsVerify === 'boolean'
          ? cfg.tlsVerify
          : true;
    return {
      serverUrl: String(
        (agent && agent.serverUrl) || cfg.serverUrl || 'https://movierecord.local:8443',
      ),
      label: String((agent && agent.label) || 'PC-Local'),
      heartbeatIntervalSec: hbSec,
      jobPollIntervalSec: pollSec,
      localUiPort: port,
      tlsVerify,
    };
  }

  function showToast(msg) {
    let stack = document.getElementById('mr-ag-toast-stack');
    if (!stack) {
      stack = el('div', 'mr-ag-toast-stack');
      stack.id = 'mr-ag-toast-stack';
      stack.setAttribute('aria-live', 'polite');
      document.body.appendChild(stack);
    }
    const toast = el('div', 'mr-ag-toast', msg);
    stack.appendChild(toast);
    window.setTimeout(() => {
      toast.remove();
    }, 3200);
  }

  function restartHeartbeatTimer(intervalSec) {
    const sec = [5, 10, 15, 30, 60].includes(Number(intervalSec)) ? Number(intervalSec) : 5;
    activeHbSec = sec;
    if (hbHandle !== null) {
      window.clearInterval(hbHandle);
      hbHandle = null;
    }
    hbHandle = window.setInterval(() => {
      if (!autoHb) return;
      const ag = getActiveAgent();
      if (ag && ag.status === 'online') {
        saveAgentPatch({ lastHeartbeat: new Date().toISOString() });
        claimLogs.unshift({
          time: new Date().toISOString().slice(11, 19),
          endpoint: 'POST /api/v1/jobs/claim',
          status: '204 No Content',
          detail: 'Heartbeat OK (' + activeHbSec + 's)',
        });
        if (claimLogs.length > 20) claimLogs.length = 20;
      }
    }, sec * 1000);
  }

  function buildIni(agent) {
    const cfg = getAgentConfig(agent);
    const roots = agent && Array.isArray(agent.allowedRoots) ? agent.allowedRoots : [];
    return [
      '[agent]',
      'id = ' + (agent ? agent.id : 'unpaired'),
      'label = ' + cfg.label,
      'listen = 127.0.0.1:' + String(cfg.localUiPort),
      'allow_mutations = ' + (agent && agent.allowMutations ? 'true' : 'false'),
      'heartbeat_interval_sec = ' + String(cfg.heartbeatIntervalSec),
      'job_poll_interval_sec = ' + String(cfg.jobPollIntervalSec),
      'allowed_roots =',
      ...(roots.length ? roots.map((r) => '  ' + r) : ['  (none)']),
      '',
      '[server]',
      'url = ' + cfg.serverUrl,
      'tls_verify = ' + (cfg.tlsVerify ? 'true' : 'false'),
    ].join('\n');
  }

  function completePairing(code, label) {
    const nowIso = new Date().toISOString();
    const id = 'AGT-' + String(Date.now()).slice(-5);
    const agent = {
      id,
      label: label || 'PC-Local-' + String(Date.now()).slice(-3),
      host: '127.0.0.1:4820',
      status: 'online',
      lastHeartbeat: nowIso,
      allowedRoots: ['D:\\Media\\Peliculas', 'E:\\Series'],
      allowMutations: false,
      activeJob: '—',
      version: 'v1.0b-proto',
      tokenRotatedAt: nowIso,
    };
    const list = loadAgents();
    list.unshift(agent);
    writeJson(LOCAL_AGENTS_KEY, list);
    writeJson(AGENT_PAIRING_KEY, {
      code: code || 'MR-DEMO-0001',
      label: agent.label,
      allowMutations: false,
      status: 'verified',
      agentId: id,
      expiresAt: Date.now() + 600000,
    });
    activeAgentId = id;
    upsertAgentUnits(agent);
    claimLogs.unshift({
      time: nowIso.slice(11, 19),
      endpoint: 'POST /api/v1/agents/pair',
      status: '200 OK',
      detail: 'Paired ' + agent.id + ' (' + (code || 'MR-DEMO-0001') + ')',
    });
  }

  function render() {
    const main = document.getElementById('agent-main');
    if (!main) return;
    const t = I18N[curLang] || I18N.es;
    const agent = getActiveAgent();
    main.textContent = '';

    // Header
    const header = el('header', 'mr-ag-header');
    const brand = el('div', 'mr-ag-brand');
    const logoHost = el('div');
    if (window.MovieRecordGlitchLogo && typeof window.MovieRecordGlitchLogo.mount === 'function') {
      window.MovieRecordGlitchLogo.mount(logoHost, { variant: 'header' });
    } else {
      logoHost.appendChild(el('strong', '', 'MovieRecord'));
    }
    brand.append(logoHost, el('span', 'mr-ag-pill', t.badge));

    const hRight = el('div', 'd-flex flex-wrap align-items-center gap-2');
    const themeSel = el('select', 'form-select form-select-sm');
    themeSel.style.width = 'auto';
    THEMES.forEach((th) => {
      const o = el('option', '', th);
      o.value = th;
      if (th === curTheme) o.selected = true;
      themeSel.appendChild(o);
    });
    themeSel.addEventListener('change', () => {
      applyTheme(themeSel.value);
      const prefs = readJson(PREFS_KEY, {});
      prefs.theme = themeSel.value;
      writeJson(PREFS_KEY, prefs);
    });

    const langSel = el('select', 'form-select form-select-sm');
    langSel.style.width = 'auto';
    ['es', 'en', 'ca'].forEach((lg) => {
      const o = el('option', '', lg.toUpperCase());
      o.value = lg;
      if (lg === curLang) o.selected = true;
      langSel.appendChild(o);
    });
    langSel.addEventListener('change', () => {
      curLang = langSel.value;
      document.documentElement.lang = curLang;
      render();
    });

    const backA = el('a', 'btn btn-sm btn-outline-secondary', t.back);
    backA.href = 'storage.html?tab=agents';
    hRight.append(themeSel, langSel, backA);
    header.append(brand, hRight);
    main.appendChild(header);

    // 1. Status & Pairing
    const pairCard = el('section', 'mr-ag-card');
    const pHead = el('div', 'mr-ag-card__head');
    pHead.appendChild(el('h2', 'mr-ag-card__title', t.pairTitle));
    const stText = !agent ? t.stUnpaired : agent.status === 'revoked' ? t.stRevoked : t.stOnline;
    const stCls = !agent
      ? 'mr-ag-pill--warn'
      : agent.status === 'revoked'
        ? 'mr-ag-pill--error'
        : 'mr-ag-pill--ok';
    pHead.appendChild(el('span', 'mr-ag-pill ' + stCls, stText));
    pairCard.appendChild(pHead);

    const pRow = el('div', 'd-flex flex-wrap gap-2');
    const pIn = el('input', 'form-control form-control-sm mr-mono');
    pIn.type = 'text';
    pIn.style.maxWidth = '220px';
    pIn.placeholder = t.pairPlaceholder;
    pIn.value = pairInput;
    pIn.addEventListener('input', () => {
      pairInput = pIn.value;
    });
    const pairBtn = el('button', 'btn btn-sm btn-primary', t.btnPair);
    pairBtn.type = 'button';
    pairBtn.addEventListener('click', () => {
      const pending = readJson(AGENT_PAIRING_KEY, null);
      completePairing(pairInput || (pending && pending.code), pending && pending.label);
      render();
    });
    const simPairBtn = el('button', 'btn btn-sm btn-outline-success', t.btnSimPair);
    simPairBtn.type = 'button';
    simPairBtn.addEventListener('click', () => {
      completePairing('MR-SIM-' + String(Date.now()).slice(-4), 'PC-Local-Sim');
      render();
    });
    pRow.append(pIn, pairBtn, simPairBtn);
    pairCard.appendChild(pRow);
    main.appendChild(pairCard);

    // 2. allowed_roots & allow_mutations
    const rootsCard = el('section', 'mr-ag-card');
    rootsCard.appendChild(el('h2', 'mr-ag-card__title', t.rootsTitle));
    const addRow = el('div', 'd-flex flex-wrap gap-2');
    const rIn = el('input', 'form-control form-control-sm mr-mono');
    rIn.type = 'text';
    rIn.style.flex = '1';
    rIn.placeholder = t.rootsPlaceholder;
    rIn.value = rootInput;
    rIn.addEventListener('input', () => {
      rootInput = rIn.value;
    });

    const dirFallback = document.createElement('input');
    dirFallback.type = 'file';
    dirFallback.hidden = true;
    dirFallback.setAttribute('webkitdirectory', '');
    dirFallback.setAttribute('directory', '');
    dirFallback.addEventListener('change', () => {
      const files = dirFallback.files;
      if (!files || !files.length) return;
      const rel = String(files[0].webkitRelativePath || '');
      const folderName = rel ? rel.split('/')[0] : files[0].name;
      if (folderName) {
        rootInput = /^[a-zA-Z]:[\\/]/.test(folderName) ? folderName : 'E:\\' + folderName;
        rootError = '';
        render();
      }
      dirFallback.value = '';
    });

    const browseBtn = el('button', 'btn btn-sm btn-outline-secondary', t.btnBrowseFolder);
    browseBtn.type = 'button';
    browseBtn.disabled = !agent;
    browseBtn.addEventListener('click', async () => {
      if (typeof window.showDirectoryPicker === 'function') {
        try {
          const handle = await window.showDirectoryPicker();
          if (handle && handle.name) {
            rootInput = /^[a-zA-Z]:[\\/]/.test(handle.name) ? handle.name : 'E:\\' + handle.name;
            rootError = '';
            render();
          }
          return;
        } catch (err) {
          if (err && err.name === 'AbortError') return;
        }
      }
      dirFallback.click();
    });

    const addBtn = el('button', 'btn btn-sm btn-outline-primary', t.btnAddRoot);
    addBtn.type = 'button';
    addBtn.disabled = !agent;
    addBtn.addEventListener('click', () => {
      const val = rootInput.trim();
      if (!val) return;
      if (val.includes('..')) {
        rootError = t.traversalErr;
        render();
        return;
      }
      rootError = '';
      const roots = Array.isArray(agent.allowedRoots) ? agent.allowedRoots.slice() : [];
      if (!roots.includes(val)) roots.push(val);
      rootInput = '';
      saveAgentPatch({ allowedRoots: roots });
      render();
    });
    addRow.append(rIn, browseBtn, dirFallback, addBtn);
    rootsCard.appendChild(addRow);
    rootsCard.appendChild(el('div', 'mr-ag-helper', t.browseHint));
    if (rootError) {
      rootsCard.appendChild(el('div', 'small text-danger', rootError));
    }

    const rList = el('div', 'd-grid gap-2');
    (agent && Array.isArray(agent.allowedRoots) ? agent.allowedRoots : []).forEach((r) => {
      const row = el('div', 'mr-ag-root-row');
      row.appendChild(el('span', 'mr-mono small', r));
      const rem = el('button', 'btn btn-sm btn-outline-danger', t.btnRemove);
      rem.type = 'button';
      rem.addEventListener('click', () => {
        const nextRoots = agent.allowedRoots.filter((x) => x !== r);
        saveAgentPatch({ allowedRoots: nextRoots });
        render();
      });
      row.appendChild(rem);
      rList.appendChild(row);
    });
    rootsCard.appendChild(rList);

    const mutWrap = el('div', 'form-check form-switch mt-2');
    const mutSw = el('input', 'form-check-input');
    mutSw.type = 'checkbox';
    mutSw.id = 'ag-mut-switch';
    mutSw.disabled = !agent || agent.status === 'revoked';
    mutSw.checked = !!(agent && agent.allowMutations);
    mutSw.addEventListener('change', () => {
      if (mutSw.checked) {
        showMutConfirm = true;
        render();
      } else {
        showMutConfirm = false;
        saveAgentPatch({ allowMutations: false });
        render();
      }
    });
    const mutLbl = el('label', 'form-check-label small fw-semibold', t.mutLabel);
    mutLbl.htmlFor = 'ag-mut-switch';
    mutWrap.append(mutSw, mutLbl);
    rootsCard.appendChild(mutWrap);

    if (showMutConfirm && agent && !agent.allowMutations) {
      const warn = el(
        'div',
        'alert alert-warning py-2 px-3 small mb-0 d-flex flex-wrap align-items-center justify-content-between gap-2',
      );
      warn.appendChild(el('span', '', t.mutWarn));
      const confB = el('button', 'btn btn-sm btn-warning', 'Confirmar RW');
      confB.type = 'button';
      confB.addEventListener('click', () => {
        showMutConfirm = false;
        saveAgentPatch({ allowMutations: true });
        render();
      });
      warn.appendChild(confB);
      rootsCard.appendChild(warn);
    }
    main.appendChild(rootsCard);

    // 3. Hot-reload configuration (zero restart)
    const curCfg = getAgentConfig(agent);
    if (!hotDraft || hotDraftAgentId !== (agent ? agent.id : null)) {
      hotDraft = Object.assign({}, curCfg);
      hotDraftAgentId = agent ? agent.id : null;
    }

    const hotCard = el('section', 'mr-ag-card');
    const hotHead = el('div', 'mr-ag-card__head');
    hotHead.appendChild(el('h2', 'mr-ag-card__title', t.hotTitle));
    hotHead.appendChild(el('span', 'mr-ag-pill mr-ag-pill--ok', t.hotBadge));
    hotCard.appendChild(hotHead);

    const hotGrid = el('div', 'mr-ag-form-grid');

    const makeField = (labelText, inputEl) => {
      const wrap = el('label', 'mr-ag-field');
      wrap.appendChild(el('span', 'mr-ag-field__label', labelText));
      wrap.appendChild(inputEl);
      return wrap;
    };

    const urlIn = el('input', 'form-control form-control-sm mr-mono');
    urlIn.type = 'url';
    urlIn.value = hotDraft.serverUrl;
    urlIn.disabled = !agent;
    urlIn.addEventListener('input', () => {
      hotDraft.serverUrl = urlIn.value;
    });

    const lblIn = el('input', 'form-control form-control-sm');
    lblIn.type = 'text';
    lblIn.value = hotDraft.label;
    lblIn.disabled = !agent;
    lblIn.addEventListener('input', () => {
      hotDraft.label = lblIn.value;
    });

    const hbSel = el('select', 'form-select form-select-sm mr-mono');
    hbSel.disabled = !agent;
    [5, 10, 15, 30, 60].forEach((sec) => {
      const o = el('option', '', String(sec) + ' s');
      o.value = String(sec);
      if (Number(hotDraft.heartbeatIntervalSec) === sec) o.selected = true;
      hbSel.appendChild(o);
    });
    hbSel.addEventListener('change', () => {
      hotDraft.heartbeatIntervalSec = Number(hbSel.value);
    });

    const pollSel = el('select', 'form-select form-select-sm mr-mono');
    pollSel.disabled = !agent;
    [5, 10, 30].forEach((sec) => {
      const o = el('option', '', String(sec) + ' s');
      o.value = String(sec);
      if (Number(hotDraft.jobPollIntervalSec) === sec) o.selected = true;
      pollSel.appendChild(o);
    });
    pollSel.addEventListener('change', () => {
      hotDraft.jobPollIntervalSec = Number(pollSel.value);
    });

    const portIn = el('input', 'form-control form-control-sm mr-mono');
    portIn.type = 'number';
    portIn.min = '1024';
    portIn.max = '65535';
    portIn.value = String(hotDraft.localUiPort || 4820);
    portIn.disabled = !agent;
    portIn.addEventListener('input', () => {
      hotDraft.localUiPort = Number(portIn.value) || 4820;
    });

    hotGrid.append(
      makeField(t.hotServerUrl, urlIn),
      makeField(t.hotLabel, lblIn),
      makeField(t.hotHbInterval, hbSel),
      makeField(t.hotPollInterval, pollSel),
      makeField(t.hotLocalPort, portIn),
    );
    hotCard.appendChild(hotGrid);

    const hotFoot = el('div', 'd-flex flex-wrap align-items-center justify-content-between gap-2');
    const tlsWrap = el('div', 'form-check mb-0');
    const tlsChk = el('input', 'form-check-input');
    tlsChk.type = 'checkbox';
    tlsChk.id = 'ag-tls-verify';
    tlsChk.checked = !!hotDraft.tlsVerify;
    tlsChk.disabled = !agent;
    tlsChk.addEventListener('change', () => {
      hotDraft.tlsVerify = tlsChk.checked;
    });
    const tlsLbl = el('label', 'form-check-label small', t.hotTlsVerify);
    tlsLbl.htmlFor = 'ag-tls-verify';
    tlsWrap.append(tlsChk, tlsLbl);

    const applyHotBtn = el('button', 'btn btn-sm btn-primary', t.btnHotApply);
    applyHotBtn.type = 'button';
    applyHotBtn.disabled = !agent;
    applyHotBtn.addEventListener('click', () => {
      const nextLabel = String(hotDraft.label || '').trim() || curCfg.label;
      const nextUrl = String(hotDraft.serverUrl || '').trim() || curCfg.serverUrl;
      const nextHb = [5, 10, 15, 30, 60].includes(Number(hotDraft.heartbeatIntervalSec))
        ? Number(hotDraft.heartbeatIntervalSec)
        : 5;
      const nextPoll = [5, 10, 30].includes(Number(hotDraft.jobPollIntervalSec))
        ? Number(hotDraft.jobPollIntervalSec)
        : 10;
      const nextPort = Number(hotDraft.localUiPort) || 4820;
      const nextTls = !!hotDraft.tlsVerify;
      const nowIso = new Date().toISOString();

      const nextCfg = {
        serverUrl: nextUrl,
        label: nextLabel,
        heartbeatIntervalSec: nextHb,
        jobPollIntervalSec: nextPoll,
        localUiPort: nextPort,
        tlsVerify: nextTls,
      };
      saveAgentPatch({
        label: nextLabel,
        host: '127.0.0.1:' + String(nextPort),
        serverUrl: nextUrl,
        heartbeatIntervalSec: nextHb,
        jobPollIntervalSec: nextPoll,
        localUiPort: nextPort,
        tlsVerify: nextTls,
        config: nextCfg,
        lastHeartbeat: nowIso,
      });
      hotDraft = Object.assign({}, nextCfg);
      restartHeartbeatTimer(nextHb);
      claimLogs.unshift({
        time: nowIso.slice(11, 19),
        endpoint: 'CONFIG_HOT_RELOAD',
        status: '0 ms downtime',
        detail:
          'hb=' +
          nextHb +
          's · poll=' +
          nextPoll +
          's · port=' +
          nextPort +
          ' · tls=' +
          (nextTls ? 'on' : 'off'),
      });
      showToast(t.hotAppliedToast);
      render();
    });

    hotFoot.append(tlsWrap, applyHotBtn);
    hotCard.appendChild(hotFoot);
    main.appendChild(hotCard);

    // 4. Live .ini preview
    const iniCard = el('section', 'mr-ag-card');
    const iniHead = el('div', 'mr-ag-card__head');
    iniHead.appendChild(el('h2', 'mr-ag-card__title', t.iniTitle));
    const iniActs = el('div', 'd-flex gap-2');
    const iniText = buildIni(agent);
    const copyBtn = el('button', 'btn btn-sm btn-outline-secondary', t.btnCopyIni);
    copyBtn.type = 'button';
    copyBtn.addEventListener('click', () => {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(iniText).catch(() => {});
      }
      copyBtn.textContent = t.copied;
      setTimeout(() => {
        copyBtn.textContent = t.btnCopyIni;
      }, 1500);
    });
    const dlBtn = el('button', 'btn btn-sm btn-outline-info', t.btnDlIni);
    dlBtn.type = 'button';
    dlBtn.addEventListener('click', () => {
      const blob = new Blob([iniText], { type: 'text/plain;charset=utf-8' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'movierecord-agent.ini';
      document.body.appendChild(a);
      a.click();
      setTimeout(() => {
        URL.revokeObjectURL(a.href);
        a.remove();
      }, 100);
    });
    iniActs.append(copyBtn, dlBtn);
    iniHead.appendChild(iniActs);
    iniCard.append(iniHead, el('pre', 'mr-ag-ini', iniText));
    main.appendChild(iniCard);

    // 4. Heartbeat & Claim Log
    const hbCard = el('section', 'mr-ag-card');
    const hbHead = el('div', 'mr-ag-card__head');
    hbHead.appendChild(el('h2', 'mr-ag-card__title', t.hbTitle));
    const hbActs = el('div', 'd-flex flex-wrap align-items-center gap-2');
    const hbChkWrap = el('div', 'form-check form-switch mb-0');
    const hbChk = el('input', 'form-check-input');
    hbChk.type = 'checkbox';
    hbChk.checked = autoHb;
    hbChk.addEventListener('change', () => {
      autoHb = hbChk.checked;
    });
    hbChkWrap.append(
      hbChk,
      el(
        'label',
        'form-check-label small',
        t.hbToggle + ' (' + String(curCfg.heartbeatIntervalSec) + 's)',
      ),
    );
    const simJobBtn = el('button', 'btn btn-sm btn-outline-primary', t.btnSimJob);
    simJobBtn.type = 'button';
    simJobBtn.disabled = !agent || agent.status !== 'online';
    simJobBtn.addEventListener('click', () => {
      const jid = 'JOB-AG-' + String(Date.now()).slice(-4);
      claimLogs.unshift({
        time: new Date().toISOString().slice(11, 19),
        endpoint: 'POST /api/v1/jobs/claim',
        status: '200 OK',
        detail: 'Claimed ' + jid + ' (STORAGE_SCAN)',
      });
      saveAgentPatch({ activeJob: jid, lastHeartbeat: new Date().toISOString() });
      render();
    });
    hbActs.append(hbChkWrap, simJobBtn);
    hbHead.appendChild(hbActs);
    hbCard.appendChild(hbHead);

    const tbl = el('table', 'table table-sm mb-0');
    const thead = el('thead');
    const hr = el('tr');
    [t.colTime, t.colMethod, t.colStatus, t.colDetail].forEach((h) =>
      hr.appendChild(el('th', 'small', h)),
    );
    thead.appendChild(hr);
    const tbody = el('tbody');
    claimLogs.slice(0, 8).forEach((row) => {
      const tr = el('tr');
      tr.append(
        el('td', 'mr-mono small', row.time),
        el('td', 'mr-mono small', row.endpoint),
        el('td', 'mr-mono small', row.status),
        el('td', 'small', row.detail),
      );
      tbody.appendChild(tr);
    });
    tbl.append(thead, tbody);
    hbCard.appendChild(tbl);
    main.appendChild(hbCard);
  }

  document.addEventListener('DOMContentLoaded', () => {
    const prefs = readJson(PREFS_KEY, {});
    if (prefs.lang && I18N[prefs.lang]) curLang = prefs.lang;
    document.documentElement.lang = curLang;
    applyTheme(prefs.theme || 'dark');

    const params = new URLSearchParams(window.location.search);
    const qPair = params.get('pair');
    const qAgent = params.get('agent');
    if (qAgent) activeAgentId = qAgent;
    if (qPair) {
      pairInput = qPair;
    } else {
      const pending = readJson(AGENT_PAIRING_KEY, null);
      if (pending && pending.status === 'pending' && pending.code) {
        pairInput = pending.code;
      }
    }

    render();

    window.addEventListener('storage', (ev) => {
      if (ev.key === LOCAL_AGENTS_KEY || ev.key === AGENT_PAIRING_KEY) {
        render();
      }
    });

    const initialAgent = getActiveAgent();
    restartHeartbeatTimer(getAgentConfig(initialAgent).heartbeatIntervalSec);
  });
})();
