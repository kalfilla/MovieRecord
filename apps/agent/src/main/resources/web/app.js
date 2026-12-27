(() => {
  const byId = (id) => document.getElementById(id);

  const toastEl = byId("toast");
  const headerSubtitle = byId("headerSubtitle");
  const pairedBadge = byId("pairedBadge");
  const safetyBadge = byId("safetyBadge");
  const statAgentId = byId("statAgentId");
  const statHeartbeat = byId("statHeartbeat");
  const statHeartbeatStatus = byId("statHeartbeatStatus");
  const statConfigPath = byId("statConfigPath");
  const cfgAgentName = byId("cfgAgentName");
  const cfgHostLabel = byId("cfgHostLabel");
  const cfgServerUrl = byId("cfgServerUrl");
  const iniPreview = byId("iniPreview");
  const safetyToggle = byId("safetyToggle");
  const rootsList = byId("rootsList");
  const rootsEmpty = byId("rootsEmpty");
  const logBox = byId("logBox");

  let toastTimer = null;

  function showToast(message, isError = false) {
    toastEl.textContent = message;
    toastEl.classList.remove("hidden", "toast-error");
    if (isError) {
      toastEl.classList.add("toast-error");
    }
    if (toastTimer) {
      clearTimeout(toastTimer);
    }
    toastTimer = setTimeout(() => toastEl.classList.add("hidden"), 4500);
  }

  async function apiJson(url, options = {}) {
    const resp = await fetch(url, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...(options.headers || {}),
      },
    });
    const text = await resp.text();
    let data = null;
    try {
      data = text ? JSON.parse(text) : null;
    } catch {
      data = null;
    }
    if (!resp.ok) {
      const msg = (data && (data.error || data.reason)) || `HTTP ${resp.status}`;
      throw new Error(msg);
    }
    return data;
  }

  function renderStatus(s) {
    headerSubtitle.textContent = `${s.agentName} (${s.hostLabel}) · Loopback 127.0.0.1 · Outbound-only HTTPS`;

    pairedBadge.textContent = s.paired ? "PAIRED" : "UNPAIRED";
    pairedBadge.className = s.paired ? "badge badge-ok" : "badge badge-warn";

    safetyBadge.textContent = s.allowMutations ? "MUTATIONS ENABLED" : "READ-ONLY";
    safetyBadge.className = s.allowMutations ? "badge badge-warn" : "badge badge-ok";

    statAgentId.textContent = s.agentId || "—";
    statHeartbeat.textContent = s.lastHeartbeat || "Never";
    statHeartbeatStatus.textContent = s.lastHeartbeatStatus || "NEVER";
    statConfigPath.textContent = s.configPath || "—";
    safetyToggle.checked = Boolean(s.allowMutations);

    renderRoots(s.allowedRoots || []);
    logBox.textContent = (s.recentLogs || []).join("\n") || "No activity logged yet.";
  }

  function renderConfig(cfg) {
    cfgAgentName.value = cfg.agentName || "";
    cfgHostLabel.value = cfg.hostLabel || "";
    cfgServerUrl.value = cfg.serverUrl || "";
    iniPreview.textContent = cfg.iniPreview || "";
  }

  function renderRoots(roots) {
    while (rootsList.firstChild) {
      rootsList.removeChild(rootsList.firstChild);
    }
    if (!roots.length) {
      rootsEmpty.classList.remove("hidden");
      return;
    }
    rootsEmpty.classList.add("hidden");
    for (const root of roots) {
      const li = document.createElement("li");
      li.className = "root-item";

      const pathSpan = document.createElement("span");
      pathSpan.className = "mono break-all";
      pathSpan.textContent = root;

      const delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.className = "btn btn-danger";
      delBtn.textContent = "Remove";
      delBtn.addEventListener("click", async () => {
        try {
          const updated = await apiJson("/api/roots", {
            method: "DELETE",
            body: JSON.stringify({ path: root }),
          });
          renderStatus(updated);
          const cfg = await apiJson("/api/config");
          renderConfig(cfg);
          showToast(`Removed root: ${root}`);
        } catch (err) {
          showToast(err.message, true);
        }
      });

      li.appendChild(pathSpan);
      li.appendChild(delBtn);
      rootsList.appendChild(li);
    }
  }

  async function loadAll() {
    const [status, config] = await Promise.all([
      apiJson("/api/status"),
      apiJson("/api/config"),
    ]);
    renderStatus(status);
    renderConfig(config);
  }

  byId("configForm").addEventListener("submit", async (ev) => {
    ev.preventDefault();
    try {
      const cfg = await apiJson("/api/config", {
        method: "PUT",
        body: JSON.stringify({
          agentName: cfgAgentName.value.trim(),
          hostLabel: cfgHostLabel.value.trim(),
          serverUrl: cfgServerUrl.value.trim(),
        }),
      });
      renderConfig(cfg);
      const s = await apiJson("/api/status");
      renderStatus(s);
      showToast("Settings saved to agent.ini.");
    } catch (err) {
      showToast(err.message, true);
    }
  });

  byId("pairForm").addEventListener("submit", async (ev) => {
    ev.preventDefault();
    const input = byId("pairCodeInput");
    const code = input.value.trim();
    if (!code) return;
    try {
      const s = await apiJson("/api/pair", {
        method: "POST",
        body: JSON.stringify({ pairingCode: code }),
      });
      input.value = "";
      renderStatus(s);
      const cfg = await apiJson("/api/config");
      renderConfig(cfg);
      showToast("Agent paired successfully.");
    } catch (err) {
      showToast(err.message, true);
    }
  });

  byId("rootForm").addEventListener("submit", async (ev) => {
    ev.preventDefault();
    const input = byId("rootInput");
    const path = input.value.trim();
    if (!path) return;
    try {
      const s = await apiJson("/api/roots", {
        method: "POST",
        body: JSON.stringify({ path }),
      });
      input.value = "";
      renderStatus(s);
      const cfg = await apiJson("/api/config");
      renderConfig(cfg);
      showToast(`Added root: ${path}`);
    } catch (err) {
      showToast(err.message, true);
    }
  });

  safetyToggle.addEventListener("change", async () => {
    try {
      const s = await apiJson("/api/safety", {
        method: "POST",
        body: JSON.stringify({ allowMutations: safetyToggle.checked }),
      });
      renderStatus(s);
      const cfg = await apiJson("/api/config");
      renderConfig(cfg);
      showToast(`allow_mutations set to ${s.allowMutations}`);
    } catch (err) {
      safetyToggle.checked = !safetyToggle.checked;
      showToast(err.message, true);
    }
  });

  byId("heartbeatBtn").addEventListener("click", async () => {
    try {
      const s = await apiJson("/api/heartbeat", { method: "POST" });
      renderStatus(s);
      showToast(`Heartbeat status: ${s.lastHeartbeatStatus}`);
    } catch (err) {
      showToast(err.message, true);
    }
  });

  byId("refreshBtn").addEventListener("click", () => {
    loadAll().catch((err) => showToast(err.message, true));
  });

  loadAll().catch((err) => showToast(err.message, true));
})();
