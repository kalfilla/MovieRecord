/* MovieRecord Design System — Grafana-style Time Range Picker
 * window.MovieRecordTimeRangePicker.create(container, opts)
 */
(function (global) {
  'use strict';

  const PRESETS = [
    { id: '5m', ms: 5 * 60 * 1000, es: 'Últimos 5m', en: 'Last 5m', ca: 'Últims 5m' },
    { id: '15m', ms: 15 * 60 * 1000, es: 'Últimos 15m', en: 'Last 15m', ca: 'Últims 15m' },
    { id: '30m', ms: 30 * 60 * 1000, es: 'Últimos 30m', en: 'Last 30m', ca: 'Últims 30m' },
    { id: '1h', ms: 60 * 60 * 1000, es: 'Última 1h', en: 'Last 1h', ca: 'Última 1h' },
    { id: '3h', ms: 3 * 60 * 60 * 1000, es: 'Últimas 3h', en: 'Last 3h', ca: 'Últimes 3h' },
    { id: '6h', ms: 6 * 60 * 60 * 1000, es: 'Últimas 6h', en: 'Last 6h', ca: 'Últimes 6h' },
    { id: '12h', ms: 12 * 60 * 60 * 1000, es: 'Últimas 12h', en: 'Last 12h', ca: 'Últimes 12h' },
    { id: '24h', ms: 24 * 60 * 60 * 1000, es: 'Últimas 24h', en: 'Last 24h', ca: 'Últimes 24h' },
    { id: '2d', ms: 2 * 24 * 60 * 60 * 1000, es: 'Últimos 2d', en: 'Last 2d', ca: 'Últims 2d' },
  ];

  const REFRESH_OPTIONS = [
    { id: 'Off', ms: 0 },
    { id: '5s', ms: 5 * 1000 },
    { id: '10s', ms: 10 * 1000 },
    { id: '30s', ms: 30 * 1000 },
    { id: '1m', ms: 60 * 1000 },
    { id: '5m', ms: 5 * 60 * 1000 },
    { id: '15m', ms: 15 * 60 * 1000 },
    { id: '1h', ms: 60 * 60 * 1000 },
  ];

  const I18N = {
    es: {
      absolute: 'Rango absoluto',
      from: 'Desde',
      to: 'Hasta',
      apply: 'Aplicar rango',
      quick: 'Rangos rápidos',
      search: 'Buscar rango…',
      invalid: '«Desde» debe ser anterior a «Hasta».',
      refresh: 'Actualizar ahora',
      autoRefresh: 'Auto-refresco',
      rangeLabel: 'Selector de rango temporal',
    },
    en: {
      absolute: 'Absolute range',
      from: 'From',
      to: 'To',
      apply: 'Apply range',
      quick: 'Quick ranges',
      search: 'Search range…',
      invalid: '"From" must be earlier than "To".',
      refresh: 'Refresh now',
      autoRefresh: 'Auto-refresh',
      rangeLabel: 'Time range picker',
    },
    ca: {
      absolute: 'Rang absolut',
      from: 'Des de',
      to: 'Fins a',
      apply: 'Aplicar rang',
      quick: 'Rangs ràpids',
      search: 'Cercar rang…',
      invalid: '«Des de» ha de ser anterior a «Fins a».',
      refresh: 'Actualitzar ara',
      autoRefresh: 'Auto-refresc',
      rangeLabel: 'Selector de rang temporal',
    },
  };

  function pad2(n) {
    return String(n).padStart(2, '0');
  }

  function toLocalInputValue(date) {
    const d = date instanceof Date ? date : new Date(date);
    if (Number.isNaN(d.getTime())) return '';
    return (
      d.getFullYear() +
      '-' +
      pad2(d.getMonth() + 1) +
      '-' +
      pad2(d.getDate()) +
      'T' +
      pad2(d.getHours()) +
      ':' +
      pad2(d.getMinutes())
    );
  }

  function formatShort(date) {
    const d = new Date(date);
    if (Number.isNaN(d.getTime())) return '';
    return (
      pad2(d.getDate()) +
      '/' +
      pad2(d.getMonth() + 1) +
      ' ' +
      pad2(d.getHours()) +
      ':' +
      pad2(d.getMinutes())
    );
  }

  function create(container, opts) {
    const o = opts || {};
    const lang = I18N[o.lang] ? o.lang : 'es';
    const dict = I18N[lang];
    const onRangeChange = typeof o.onRangeChange === 'function' ? o.onRangeChange : () => {};
    const onRefresh = typeof o.onRefresh === 'function' ? o.onRefresh : () => {};

    const state = {
      mode: 'preset',
      preset: PRESETS.some((p) => p.id === o.preset) ? o.preset : '1h',
      from: null,
      to: null,
      refreshInterval: REFRESH_OPTIONS.some((r) => r.id === o.refreshInterval)
        ? o.refreshInterval
        : 'Off',
    };

    const initialPreset = PRESETS.find((p) => p.id === state.preset);
    const now = Date.now();
    state.from = new Date(now - initialPreset.ms).toISOString();
    state.to = new Date(now).toISOString();

    let openMenu = null; // 'range' | 'refresh' | null
    let timerId = null;

    const root = document.createElement('div');
    root.className = 'mr-trp';
    root.setAttribute('role', 'group');
    root.setAttribute('aria-label', dict.rangeLabel);

    const triggerBtn = document.createElement('button');
    triggerBtn.type = 'button';
    triggerBtn.className = 'mr-trp__trigger';
    triggerBtn.setAttribute('aria-haspopup', 'true');
    triggerBtn.setAttribute('aria-expanded', 'false');

    const split = document.createElement('div');
    split.className = 'mr-trp__split';

    const refreshBtn = document.createElement('button');
    refreshBtn.type = 'button';
    refreshBtn.className = 'mr-trp__refresh-btn';
    refreshBtn.setAttribute('aria-label', dict.refresh);
    refreshBtn.title = dict.refresh;
    refreshBtn.textContent = '↻';

    const refreshCaret = document.createElement('button');
    refreshCaret.type = 'button';
    refreshCaret.className = 'mr-trp__refresh-caret';
    refreshCaret.setAttribute('aria-label', dict.autoRefresh);
    refreshCaret.setAttribute('aria-haspopup', 'true');
    refreshCaret.setAttribute('aria-expanded', 'false');

    const cadencePill = document.createElement('span');
    cadencePill.className = 'mr-trp__cadence-pill';
    refreshCaret.appendChild(cadencePill);
    refreshCaret.appendChild(document.createTextNode(' ▾'));

    split.append(refreshBtn, refreshCaret);

    const rangePopover = document.createElement('div');
    rangePopover.className = 'mr-trp__popover';
    rangePopover.hidden = true;

    const colAbs = document.createElement('div');
    colAbs.className = 'mr-trp__col';
    const absHeading = document.createElement('div');
    absHeading.className = 'mr-trp__heading';
    absHeading.textContent = dict.absolute;

    const fromId = 'mr-trp-from-' + Math.random().toString(36).slice(2, 8);
    const toId = 'mr-trp-to-' + Math.random().toString(36).slice(2, 8);

    const fromField = document.createElement('div');
    fromField.className = 'mr-trp__field';
    const fromLbl = document.createElement('label');
    fromLbl.htmlFor = fromId;
    fromLbl.textContent = dict.from;
    const fromInput = document.createElement('input');
    fromInput.id = fromId;
    fromInput.type = 'datetime-local';
    fromInput.className = 'mr-trp__input';
    fromField.append(fromLbl, fromInput);

    const toField = document.createElement('div');
    toField.className = 'mr-trp__field';
    const toLbl = document.createElement('label');
    toLbl.htmlFor = toId;
    toLbl.textContent = dict.to;
    const toInput = document.createElement('input');
    toInput.id = toId;
    toInput.type = 'datetime-local';
    toInput.className = 'mr-trp__input';
    toField.append(toLbl, toInput);

    const errEl = document.createElement('div');
    errEl.className = 'mr-trp__error';
    errEl.hidden = true;

    const applyBtn = document.createElement('button');
    applyBtn.type = 'button';
    applyBtn.className = 'mr-trp__apply';
    applyBtn.textContent = dict.apply;

    colAbs.append(absHeading, fromField, toField, errEl, applyBtn);

    const colPresets = document.createElement('div');
    colPresets.className = 'mr-trp__col mr-trp__col--presets';
    const presetHeading = document.createElement('div');
    presetHeading.className = 'mr-trp__heading';
    presetHeading.textContent = dict.quick;

    const searchInput = document.createElement('input');
    searchInput.type = 'search';
    searchInput.className = 'mr-trp__input';
    searchInput.placeholder = dict.search;
    searchInput.setAttribute('aria-label', dict.search);

    const presetList = document.createElement('div');
    presetList.className = 'mr-trp__presets';

    colPresets.append(presetHeading, searchInput, presetList);
    rangePopover.append(colAbs, colPresets);

    const refreshPopover = document.createElement('div');
    refreshPopover.className = 'mr-trp__popover mr-trp__popover--narrow';
    refreshPopover.hidden = true;

    root.append(triggerBtn, split, rangePopover, refreshPopover);
    container.textContent = '';
    container.appendChild(root);

    function syncTriggerText() {
      if (state.mode === 'preset') {
        const p = PRESETS.find((x) => x.id === state.preset) || PRESETS[3];
        triggerBtn.textContent = '🕒 ' + p[lang] + ' ▾';
      } else {
        triggerBtn.textContent =
          '🕒 ' + formatShort(state.from) + ' → ' + formatShort(state.to) + ' ▾';
      }
      cadencePill.textContent = state.refreshInterval;
    }

    function renderPresets(query) {
      presetList.textContent = '';
      const q = String(query || '')
        .trim()
        .toLowerCase();
      PRESETS.forEach((p) => {
        const label = p[lang];
        if (q && !label.toLowerCase().includes(q) && !p.id.toLowerCase().includes(q)) return;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'mr-trp__preset-btn';
        btn.textContent = label;
        btn.setAttribute('aria-pressed', String(state.mode === 'preset' && state.preset === p.id));
        btn.addEventListener('click', () => {
          setRange({ preset: p.id });
          closePopovers(true);
        });
        presetList.appendChild(btn);
      });
    }

    function renderRefreshOptions() {
      refreshPopover.textContent = '';
      REFRESH_OPTIONS.forEach((opt) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'mr-trp__preset-btn';
        btn.textContent = opt.id;
        btn.setAttribute('aria-pressed', String(state.refreshInterval === opt.id));
        btn.addEventListener('click', () => {
          setRefresh(opt.id);
          closePopovers(true);
        });
        refreshPopover.appendChild(btn);
      });
    }

    function closePopovers(restoreFocus) {
      const prev = openMenu;
      openMenu = null;
      rangePopover.hidden = true;
      refreshPopover.hidden = true;
      triggerBtn.setAttribute('aria-expanded', 'false');
      refreshCaret.setAttribute('aria-expanded', 'false');
      errEl.hidden = true;
      if (restoreFocus) {
        if (prev === 'range') triggerBtn.focus();
        else if (prev === 'refresh') refreshCaret.focus();
      }
    }

    function clearTimer() {
      if (timerId !== null) {
        clearInterval(timerId);
        timerId = null;
      }
    }

    function scheduleTimer() {
      clearTimer();
      const opt = REFRESH_OPTIONS.find((x) => x.id === state.refreshInterval);
      if (!opt || opt.ms <= 0) return;
      if (document.hidden) return;
      timerId = setInterval(() => {
        if (!document.hidden) onRefresh(getState());
      }, opt.ms);
    }

    function getState() {
      return Object.assign({}, state);
    }

    function setRange(next) {
      if (!next) return;
      if (next.preset) {
        const p = PRESETS.find((x) => x.id === next.preset);
        if (!p) return;
        const tNow = Date.now();
        state.mode = 'preset';
        state.preset = p.id;
        state.from = new Date(tNow - p.ms).toISOString();
        state.to = new Date(tNow).toISOString();
      } else if (next.from && next.to) {
        const f = new Date(next.from);
        const t = new Date(next.to);
        if (Number.isNaN(f.getTime()) || Number.isNaN(t.getTime()) || f.getTime() >= t.getTime()) {
          return;
        }
        state.mode = 'absolute';
        state.preset = null;
        state.from = f.toISOString();
        state.to = t.toISOString();
      }
      fromInput.value = toLocalInputValue(state.from);
      toInput.value = toLocalInputValue(state.to);
      syncTriggerText();
      renderPresets(searchInput.value);
      onRangeChange(getState());
    }

    function setRefresh(intervalId) {
      const opt = REFRESH_OPTIONS.find((x) => x.id === intervalId) || REFRESH_OPTIONS[0];
      state.refreshInterval = opt.id;
      syncTriggerText();
      renderRefreshOptions();
      scheduleTimer();
    }

    triggerBtn.addEventListener('click', (ev) => {
      ev.stopPropagation();
      if (openMenu === 'range') {
        closePopovers(false);
        return;
      }
      closePopovers(false);
      openMenu = 'range';
      fromInput.value = toLocalInputValue(state.from);
      toInput.value = toLocalInputValue(state.to);
      searchInput.value = '';
      renderPresets('');
      rangePopover.hidden = false;
      triggerBtn.setAttribute('aria-expanded', 'true');
      searchInput.focus();
    });

    refreshBtn.addEventListener('click', () => {
      onRefresh(getState());
    });

    refreshCaret.addEventListener('click', (ev) => {
      ev.stopPropagation();
      if (openMenu === 'refresh') {
        closePopovers(false);
        return;
      }
      closePopovers(false);
      openMenu = 'refresh';
      renderRefreshOptions();
      refreshPopover.hidden = false;
      refreshCaret.setAttribute('aria-expanded', 'true');
    });

    searchInput.addEventListener('input', () => {
      renderPresets(searchInput.value);
    });

    applyBtn.addEventListener('click', () => {
      const f = new Date(fromInput.value);
      const t = new Date(toInput.value);
      if (Number.isNaN(f.getTime()) || Number.isNaN(t.getTime()) || f.getTime() >= t.getTime()) {
        errEl.textContent = dict.invalid;
        errEl.hidden = false;
        return;
      }
      errEl.hidden = true;
      setRange({ from: f.toISOString(), to: t.toISOString() });
      closePopovers(true);
    });

    const onDocClick = (ev) => {
      if (openMenu && !root.contains(ev.target)) closePopovers(false);
    };
    const onDocKeydown = (ev) => {
      if (ev.key === 'Escape' && openMenu) {
        ev.preventDefault();
        closePopovers(true);
      }
    };
    const onVisibility = () => {
      if (document.hidden) clearTimer();
      else scheduleTimer();
    };

    document.addEventListener('click', onDocClick);
    document.addEventListener('keydown', onDocKeydown);
    document.addEventListener('visibilitychange', onVisibility);

    syncTriggerText();
    renderPresets('');
    renderRefreshOptions();
    scheduleTimer();

    return {
      getState,
      setRange,
      setRefresh,
      destroy() {
        clearTimer();
        document.removeEventListener('click', onDocClick);
        document.removeEventListener('keydown', onDocKeydown);
        document.removeEventListener('visibilitychange', onVisibility);
        root.remove();
      },
    };
  }

  global.MovieRecordTimeRangePicker = { create, PRESETS, REFRESH_OPTIONS };
})(window);
