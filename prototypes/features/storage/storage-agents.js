/* MovieRecord Storage — Local agents tab & pairing modal */
(function () {
  'use strict';
  const S = (window.__MR_STORAGE__ = window.__MR_STORAGE__ || {});
  const { TXT, lang, l10n, LOCAL_AGENTS_KEY, normalizeUnit, readJson, saveUnits, writeJson, AGENT_PAIRING_KEY, el } = S;

  function loadLocalAgents() {
    const list = readJson(LOCAL_AGENTS_KEY, []);
    if (Array.isArray(list) && list.length) return list;
    const seeded = [
      {
        id: 'AGT-SALON-01',
        label: 'PC-Salon (Win11)',
        host: '127.0.0.1:4820',
        status: 'online',
        lastHeartbeat: new Date().toISOString(),
        allowedRoots: ['D:\\Media\\Peliculas', 'E:\\Series'],
        allowMutations: false,
        activeJob: '—',
        version: 'v1.0b-proto',
        tokenRotatedAt: new Date(Date.now() - 86400000 * 3).toISOString(),
      },
    ];
    writeJson(LOCAL_AGENTS_KEY, seeded);
    return seeded;
  }

  function saveLocalAgents(list) {
    writeJson(LOCAL_AGENTS_KEY, list);
  }

  function upsertAgentUnits(agent) {
    if (!agent || !Array.isArray(agent.allowedRoots)) return;
    let changed = false;
    const nextUnits = S.units.slice();
    agent.allowedRoots.forEach((rootPath, idx) => {
      const uid = 'UNIT-' + agent.id + '-' + String(idx + 1);
      const exists = nextUnits.find((u) => u.id === uid);
      const access = agent.allowMutations ? 'rw' : 'ro';
      if (!exists) {
        nextUnits.push(
          normalizeUnit({
            id: uid,
            name: agent.label + ' · ' + String(rootPath).split(/[\\/]/).filter(Boolean).pop(),
            type: 'local',
            kind: 'local_agent',
            agentId: agent.id,
            reachable: agent.status === 'online',
            path: rootPath,
            access,
            status: agent.status === 'online' ? 'online' : 'offline',
            totalGiB: 2048,
            usedGiB: 640,
            fileCount: 0,
          }),
        );
        changed = true;
      } else if (exists.access !== access || exists.status !== (agent.status === 'online' ? 'online' : 'offline')) {
        exists.access = access;
        exists.status = agent.status === 'online' ? 'online' : 'offline';
        exists.reachable = agent.status === 'online';
        changed = true;
      }
    });
    if (changed) saveUnits(nextUnits);
  }

  function generatePairingCode() {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    const pick = (n) => {
      let out = '';
      for (let i = 0; i < n; i++) out += chars[(Date.now() + i * 7 + Math.floor(Math.random() * 31)) % chars.length];
      return out;
    };
    return 'MR-' + pick(4) + '-' + pick(4);
  }

  function agentsL10n() {
    const cur = lang();
    if (cur === 'en') {
      return {
        tab: 'Local agents',
        kpiOnline: 'Agents online',
        kpiRoots: 'Monitored roots',
        kpiMut: 'Mutations enabled',
        kpiHb: 'Last heartbeat',
        btnRegister: '+ Register agent',
        btnSimulate: 'Simulate registration',
        btnOpenConsole: 'Open agent console →',
        colAgent: 'Agent / Host',
        colStatus: 'Status / Heartbeat',
        colRoots: 'Allowed roots',
        colMut: 'allow_mutations',
        colJob: 'Active job',
        colActions: 'Actions',
        actPing: 'Ping',
        actConsole: 'Console',
        actRotate: 'Rotate token',
        actRevoke: 'Revoke',
        empty: 'No local agents registered yet.',
        modalTitle: 'Register local agent',
        step1Title: 'Step 1 · Host & safety default',
        labelHost: 'Host label',
        labelMutLock: 'allow_mutations (locked to false by default)',
        step2Title: 'Step 2 · Ephemeral pairing code',
        pairingHint: 'Open the local agent console and enter this code within 10 minutes.',
        btnSimConnect: 'Simulate connection now',
        btnDownloadIni: 'Download .ini template',
        step3Title: 'Step 3 · Handshake verified',
        step3Body: 'The agent is connected via outbound HTTPS. Drives were synced to Units.',
        btnNext: 'Next',
        btnBack: 'Back',
        btnClose: 'Close',
      };
    }
    if (cur === 'ca') {
      return {
        tab: 'Agents locals',
        kpiOnline: 'Agents online',
        kpiRoots: 'Arrels monitorades',
        kpiMut: 'Mutacions habilitades',
        kpiHb: 'Últim heartbeat',
        btnRegister: '+ Registra agent',
        btnSimulate: 'Simula registre',
        btnOpenConsole: 'Obre consola de l’agent →',
        colAgent: 'Agent / Host',
        colStatus: 'Estat / Heartbeat',
        colRoots: 'Arrels permeses',
        colMut: 'allow_mutations',
        colJob: 'Treball actiu',
        colActions: 'Accions',
        actPing: 'Ping',
        actConsole: 'Consola',
        actRotate: 'Rota token',
        actRevoke: 'Revoca',
        empty: 'Encara no hi ha agents locals registrats.',
        modalTitle: 'Registrar agent local',
        step1Title: 'Pas 1 · Host i seguretat per defecte',
        labelHost: 'Etiqueta del host',
        labelMutLock: 'allow_mutations (bloquejat a false per defecte)',
        step2Title: 'Pas 2 · Codi de vinculació efímer',
        pairingHint: 'Obre la consola de l’agent local i introdueix aquest codi en menys de 10 minuts.',
        btnSimConnect: 'Simula connexió ara',
        btnDownloadIni: 'Descarrega plantilla .ini',
        step3Title: 'Pas 3 · Handshake verificat',
        step3Body: 'L’agent està connectat per HTTPS sortint. Les unitats s’han sincronitzat.',
        btnNext: 'Següent',
        btnBack: 'Enrere',
        btnClose: 'Tanca',
      };
    }
    return {
      tab: 'Agentes locales',
      kpiOnline: 'Agentes online',
      kpiRoots: 'Raíces monitorizadas',
      kpiMut: 'Mutaciones habilitadas',
      kpiHb: 'Último heartbeat',
      btnRegister: '+ Registrar agente',
      btnSimulate: 'Simular registro',
      btnOpenConsole: 'Abrir consola del agente →',
      colAgent: 'Agente / Host',
      colStatus: 'Estado / Heartbeat',
      colRoots: 'Raíces permitidas',
      colMut: 'allow_mutations',
      colJob: 'Trabajo activo',
      colActions: 'Acciones',
      actPing: 'Ping',
      actConsole: 'Consola',
      actRotate: 'Rotar token',
      actRevoke: 'Revocar',
      empty: 'No hay agentes locales registrados todavía.',
      modalTitle: 'Registrar agente local',
      step1Title: 'Paso 1 · Host y seguridad por defecto',
      labelHost: 'Etiqueta del host',
      labelMutLock: 'allow_mutations (bloqueado en false por defecto)',
      step2Title: 'Paso 2 · Código de vinculación efímero',
      pairingHint: 'Abre la consola del agente local e introduce este código antes de 10 minutos.',
      btnSimConnect: 'Simular conexión ahora',
      btnDownloadIni: 'Descargar plantilla .ini',
      step3Title: 'Paso 3 · Handshake verificado',
      step3Body: 'El agente está conectado por HTTPS saliente. Sus unidades se han sincronizado.',
      btnNext: 'Siguiente',
      btnBack: 'Atrás',
      btnClose: 'Cerrar',
    };
  }

  function downloadTextFile(filename, content) {
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => {
      URL.revokeObjectURL(a.href);
      a.remove();
    }, 100);
  }

  function buildAgentIni(agentLabel, code) {
    return [
      '[agent]',
      'label = ' + (agentLabel || 'PC-Local'),
      'pairing_code = ' + (code || 'MR-0000-0000'),
      'allow_mutations = false',
      'heartbeat_interval_sec = 30',
      'allowed_roots =',
      '  D:\\Media\\Peliculas',
      '  E:\\Series',
      '',
      '[server]',
      'url = https://movierecord.local:8443',
      'tls_verify = true',
    ].join('\n');
  }

  function simulateAgentRegistration(main, customLabel) {
    const label = customLabel || 'PC-Studio-' + String(Date.now()).slice(-3);
    const code = generatePairingCode();
    const id = 'AGT-' + String(Date.now()).slice(-5);
    const nowIso = new Date().toISOString();
    const pairing = {
      code,
      label,
      allowMutations: false,
      status: 'verified',
      agentId: id,
      expiresAt: Date.now() + 10 * 60 * 1000,
    };
    writeJson(AGENT_PAIRING_KEY, pairing);
    const list = loadLocalAgents();
    const nextAgent = {
      id,
      label,
      host: '127.0.0.1:4820',
      status: 'online',
      lastHeartbeat: nowIso,
      allowedRoots: ['D:\\Media\\Peliculas', 'F:\\Documentales'],
      allowMutations: false,
      activeJob: '—',
      version: 'v1.0b-proto',
      tokenRotatedAt: nowIso,
    };
    list.unshift(nextAgent);
    saveLocalAgents(list);
    upsertAgentUnits(nextAgent);
    if (window.MovieRecordShell && window.MovieRecordShell.toast) {
      window.MovieRecordShell.toast('Agente conectado: ' + label + ' (' + code + ')', '');
    }
    if (main) S.render(main);
    return nextAgent;
  }

  function openAgentRegisterModal(main) {
    const al = agentsL10n();
    let step = 1;
    let hostLabel = 'PC-Oficina';
    let pairingCode = generatePairingCode();
    let expiresAt = Date.now() + 10 * 60 * 1000;
    let countdownHandle = null;

    const backdrop = el('div', 'mr-st-modal-backdrop');
    const dialog = el('div', 'mr-st-modal');
    dialog.setAttribute('role', 'dialog');
    dialog.setAttribute('aria-modal', 'true');
    dialog.style.maxWidth = '560px';

    const closeModal = () => {
      if (countdownHandle) window.clearInterval(countdownHandle);
      backdrop.remove();
    };

    const draw = () => {
      if (countdownHandle) {
        window.clearInterval(countdownHandle);
        countdownHandle = null;
      }
      dialog.textContent = '';
      const head = el('div', 'mr-st-card__head mb-2');
      head.appendChild(el('h2', 'mr-st-card__title', al.modalTitle));
      const xBtn = el('button', 'btn btn-sm btn-outline-secondary', '×');
      xBtn.type = 'button';
      xBtn.addEventListener('click', closeModal);
      head.appendChild(xBtn);
      dialog.appendChild(head);

      if (step === 1) {
        dialog.appendChild(el('div', 'small fw-semibold mb-2', al.step1Title));
        const lbl = el('label', 'form-label small', al.labelHost);
        const inp = el('input', 'form-control form-control-sm mb-3');
        inp.type = 'text';
        inp.value = hostLabel;
        inp.addEventListener('input', () => {
          hostLabel = inp.value.trim() || 'PC-Local';
        });
        const lockWrap = el('div', 'form-check mb-3');
        const chk = el('input', 'form-check-input');
        chk.type = 'checkbox';
        chk.checked = false;
        chk.disabled = true;
        const chkLbl = el('label', 'form-check-label small text-body-secondary', al.labelMutLock);
        lockWrap.append(chk, chkLbl);
        dialog.append(lbl, inp, lockWrap);

        const nav = el('div', 'd-flex justify-content-end gap-2');
        const nextBtn = el('button', 'btn btn-sm btn-primary', al.btnNext);
        nextBtn.type = 'button';
        nextBtn.addEventListener('click', () => {
          pairingCode = generatePairingCode();
          expiresAt = Date.now() + 10 * 60 * 1000;
          writeJson(AGENT_PAIRING_KEY, {
            code: pairingCode,
            label: hostLabel,
            allowMutations: false,
            status: 'pending',
            expiresAt,
          });
          step = 2;
          draw();
        });
        nav.appendChild(nextBtn);
        dialog.appendChild(nav);
      } else if (step === 2) {
        dialog.appendChild(el('div', 'small fw-semibold mb-2', al.step2Title));
        dialog.appendChild(el('p', 'small text-body-secondary mb-2', al.pairingHint));
        const codeBox = el('div', 'mr-mono fs-4 fw-bold p-2 border rounded text-center mb-2', pairingCode);
        const timerEl = el('div', 'small mr-mono text-body-secondary text-center mb-3');
        const updateTimer = () => {
          const left = Math.max(0, Math.floor((expiresAt - Date.now()) / 1000));
          const mm = String(Math.floor(left / 60)).padStart(2, '0');
          const ss = String(left % 60).padStart(2, '0');
          timerEl.textContent = 'TTL ' + mm + ':' + ss;
        };
        updateTimer();
        countdownHandle = window.setInterval(updateTimer, 1000);
        dialog.append(codeBox, timerEl);

        const acts = el('div', 'd-flex flex-wrap gap-2 mb-3');
        const dlBtn = el('button', 'btn btn-sm btn-outline-secondary', al.btnDownloadIni);
        dlBtn.type = 'button';
        dlBtn.addEventListener('click', () =>
          downloadTextFile('movierecord-agent.ini', buildAgentIni(hostLabel, pairingCode)),
        );
        const openA = el('a', 'btn btn-sm btn-outline-info', al.btnOpenConsole);
        openA.href = 'agent-ui.html?pair=' + encodeURIComponent(pairingCode);
        openA.target = '_blank';
        openA.rel = 'noopener';
        const simBtn = el('button', 'btn btn-sm btn-primary', al.btnSimConnect);
        simBtn.type = 'button';
        simBtn.addEventListener('click', () => {
          simulateAgentRegistration(main, hostLabel);
          step = 3;
          draw();
        });
        acts.append(dlBtn, openA, simBtn);
        dialog.appendChild(acts);

        const nav = el('div', 'd-flex justify-content-between');
        const backBtn = el('button', 'btn btn-sm btn-outline-secondary', al.btnBack);
        backBtn.type = 'button';
        backBtn.addEventListener('click', () => {
          step = 1;
          draw();
        });
        nav.append(backBtn);
        dialog.appendChild(nav);
      } else {
        dialog.appendChild(el('div', 'small fw-semibold text-success mb-2', al.step3Title));
        dialog.appendChild(el('p', 'small mb-3', al.step3Body));
        const nav = el('div', 'd-flex justify-content-end');
        const doneBtn = el('button', 'btn btn-sm btn-primary', al.btnClose);
        doneBtn.type = 'button';
        doneBtn.addEventListener('click', () => {
          closeModal();
          S.render(main);
        });
        nav.appendChild(doneBtn);
        dialog.appendChild(nav);
      }
    };

    draw();
    backdrop.appendChild(dialog);
    backdrop.addEventListener('click', (ev) => {
      if (ev.target === backdrop) closeModal();
    });
    document.body.appendChild(backdrop);
  }

  function renderAgentsTab(l, main) {
    const al = agentsL10n();
    const agents = loadLocalAgents();
    const wrap = el('div', 'mr-st-flow');

    const onlineCount = agents.filter((a) => a.status === 'online').length;
    const totalRoots = agents.reduce((acc, a) => acc + (Array.isArray(a.allowedRoots) ? a.allowedRoots.length : 0), 0);
    const mutCount = agents.filter((a) => a.allowMutations === true).length;
    const latestHb = agents.reduce((best, a) => (!best || String(a.lastHeartbeat) > best ? String(a.lastHeartbeat) : best), '');

    const kpiRow = el('div', 'row g-2 mb-2');
    [
      [al.kpiOnline, String(onlineCount)],
      [al.kpiRoots, String(totalRoots)],
      [al.kpiMut, String(mutCount)],
      [al.kpiHb, latestHb ? latestHb.slice(11, 19) : '—'],
    ].forEach(([lbl, val]) => {
      const col = el('div', 'col-6 col-lg-3');
      const card = el('div', 'mr-st-card p-3');
      card.append(el('div', 'small text-body-secondary', lbl), el('div', 'fs-5 fw-bold mr-mono', val));
      col.appendChild(card);
      kpiRow.appendChild(col);
    });
    wrap.appendChild(kpiRow);

    const card = el('section', 'mr-st-card');
    const head = el('div', 'mr-st-card__head');
    head.appendChild(el('h2', 'mr-st-card__title', al.tab));
    const acts = el('div', 'd-flex flex-wrap gap-2');
    const regBtn = el('button', 'btn btn-sm btn-primary', al.btnRegister);
    regBtn.type = 'button';
    regBtn.addEventListener('click', () => openAgentRegisterModal(main));
    const simBtn = el('button', 'btn btn-sm btn-outline-success', al.btnSimulate);
    simBtn.type = 'button';
    simBtn.addEventListener('click', () => simulateAgentRegistration(main));
    const consoleA = el('a', 'btn btn-sm btn-outline-info', al.btnOpenConsole);
    consoleA.href = 'agent-ui.html';
    consoleA.target = '_blank';
    consoleA.rel = 'noopener';
    acts.append(regBtn, simBtn, consoleA);
    head.appendChild(acts);
    card.appendChild(head);

    if (!agents.length) {
      card.appendChild(el('p', 'small text-body-secondary mb-0', al.empty));
      wrap.appendChild(card);
      return wrap;
    }

    const tblWrap = el('div', 'table-responsive');
    const tbl = el('table', 'table table-sm align-middle mb-0');
    const thead = el('thead');
    const hr = el('tr');
    [al.colAgent, al.colStatus, al.colRoots, al.colMut, al.colJob, al.colActions].forEach((h) =>
      hr.appendChild(el('th', 'small', h)),
    );
    thead.appendChild(hr);
    const tbody = el('tbody');
    agents.forEach((ag) => {
      const tr = el('tr');
      const tdAgent = el('td');
      tdAgent.append(el('div', 'fw-semibold small', ag.label), el('div', 'mr-mono small text-body-secondary', ag.host || ag.id));
      const tdStatus = el('td');
      const pill = el(
        'span',
        'mr-st-pill ' + (ag.status === 'online' ? 'mr-st-pill--ok' : ag.status === 'revoked' ? 'mr-st-pill--error' : 'mr-st-pill--warn'),
        ag.status + ' · ' + (ag.lastHeartbeat ? String(ag.lastHeartbeat).slice(11, 19) : '—'),
      );
      tdStatus.appendChild(pill);
      const tdRoots = el('td', 'mr-mono small', Array.isArray(ag.allowedRoots) ? ag.allowedRoots.join(', ') : '—');
      const tdMut = el('td');
      tdMut.appendChild(
        el(
          'span',
          'mr-st-pill ' + (ag.allowMutations ? 'mr-st-pill--warn' : 'mr-st-pill--info'),
          ag.allowMutations ? 'RW' : 'RO',
        ),
      );
      const tdJob = el('td', 'mr-mono small', ag.activeJob || '—');
      const tdAct = el('td');
      const btnGrp = el('div', 'd-flex flex-wrap gap-1');
      const pingB = el('button', 'btn btn-sm btn-outline-secondary', al.actPing);
      pingB.type = 'button';
      pingB.addEventListener('click', () => {
        const next = loadLocalAgents().map((x) =>
          x.id === ag.id ? Object.assign({}, x, { status: 'online', lastHeartbeat: new Date().toISOString() }) : x,
        );
        saveLocalAgents(next);
        S.render(main);
      });
      const conA = el('a', 'btn btn-sm btn-outline-info', al.actConsole);
      conA.href = 'agent-ui.html?agent=' + encodeURIComponent(ag.id);
      conA.target = '_blank';
      conA.rel = 'noopener';
      const rotB = el('button', 'btn btn-sm btn-outline-warning', al.actRotate);
      rotB.type = 'button';
      rotB.addEventListener('click', () => {
        const next = loadLocalAgents().map((x) =>
          x.id === ag.id ? Object.assign({}, x, { tokenRotatedAt: new Date().toISOString() }) : x,
        );
        saveLocalAgents(next);
        if (window.MovieRecordShell && window.MovieRecordShell.toast) {
          window.MovieRecordShell.toast('Token rotado: ' + ag.label, '');
        }
        S.render(main);
      });
      const revB = el('button', 'btn btn-sm btn-outline-danger', al.actRevoke);
      revB.type = 'button';
      revB.addEventListener('click', () => {
        const next = loadLocalAgents().map((x) =>
          x.id === ag.id ? Object.assign({}, x, { status: 'revoked', allowMutations: false }) : x,
        );
        saveLocalAgents(next);
        S.render(main);
      });
      btnGrp.append(pingB, conA, rotB, revB);
      tdAct.appendChild(btnGrp);
      tr.append(tdAgent, tdStatus, tdRoots, tdMut, tdJob, tdAct);
      tbody.appendChild(tr);
    });
    tbl.append(thead, tbody);
    tblWrap.appendChild(tbl);
    card.appendChild(tblWrap);
    wrap.appendChild(card);
    return wrap;
  }


  S.loadLocalAgents = loadLocalAgents;
  S.saveLocalAgents = saveLocalAgents;
  S.upsertAgentUnits = upsertAgentUnits;
  S.generatePairingCode = generatePairingCode;
  S.agentsL10n = agentsL10n;
  S.downloadTextFile = downloadTextFile;
  S.buildAgentIni = buildAgentIni;
  S.simulateAgentRegistration = simulateAgentRegistration;
  S.openAgentRegisterModal = openAgentRegisterModal;
  S.renderAgentsTab = renderAgentsTab;
})();
