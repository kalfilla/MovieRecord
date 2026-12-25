/* MovieRecord Prototype Studio v6.9 — MultiSelect Component (OptimusUI style)
 * API: window.MovieRecordMultiSelect.render(container, opts) / .create(container, opts)
 * Strictly selects from provided options — NEVER creates new values.
 */
(function (global) {
  'use strict';

  const I18N = {
    es: {
      placeholder: 'Seleccionar…',
      search: 'Buscar…',
      selectAll: 'Seleccionar todo',
      selected: (n) => n + ' seleccionados',
      clear: 'Limpiar selección',
      empty: 'Sin coincidencias',
    },
    en: {
      placeholder: 'Select…',
      search: 'Search…',
      selectAll: 'Select all',
      selected: (n) => n + ' selected',
      clear: 'Clear selection',
      empty: 'No matches',
    },
    ca: {
      placeholder: 'Selecciona…',
      search: 'Cerca…',
      selectAll: 'Selecciona-ho tot',
      selected: (n) => n + ' seleccionats',
      clear: 'Neteja la selecció',
      empty: 'Sense coincidències',
    },
  };

  function getLabels(lang) {
    if (lang && I18N[lang]) return I18N[lang];
    const docLang = (document.documentElement.lang || '').slice(0, 2).toLowerCase();
    return I18N[docLang] || I18N.es;
  }

  function normalizeOptions(raw) {
    if (!Array.isArray(raw)) return [];
    const seen = new Set();
    const out = [];
    raw.forEach((item) => {
      let value = '';
      let label = '';
      if (item && typeof item === 'object') {
        value = String(item.value != null ? item.value : item.id != null ? item.id : '').trim();
        label = String(item.label != null ? item.label : item.name != null ? item.name : value).trim();
      } else {
        value = String(item != null ? item : '').trim();
        label = value;
      }
      if (!value || seen.has(value)) return;
      seen.add(value);
      out.push({ value, label: label || value });
    });
    return out;
  }

  function normalizeSelected(raw, optionMap) {
    const arr = Array.isArray(raw)
      ? raw
      : typeof raw === 'string' && raw.trim()
        ? raw.split(',')
        : [];
    const seen = new Set();
    const out = [];
    arr.forEach((v) => {
      const s = String(v != null ? v : '').trim();
      if (!s || seen.has(s)) return;
      if (optionMap && optionMap.size > 0 && !optionMap.has(s)) return;
      seen.add(s);
      out.push(s);
    });
    return out;
  }

  function render(container, opts) {
    if (!container) return null;
    const o = opts || {};
    const labels = getLabels(o.lang);
    const options = normalizeOptions(o.options);
    const optionMap = new Map(options.map((opt) => [opt.value, opt.label]));
    const maxSelectedLabels =
      typeof o.maxSelectedLabels === 'number' && o.maxSelectedLabels >= 0
        ? o.maxSelectedLabels
        : 2;
    const clearable = o.clearable !== false;
    const enableFilter = o.filter !== false;
    const disabled = Boolean(o.disabled);
    const readOnly = Boolean(o.readOnly);
    const invalid = Boolean(o.invalid);
    const size = o.size === 'md' ? 'md' : 'sm';
    const placeholder = o.placeholder || labels.placeholder;

    let selected = normalizeSelected(o.value != null ? o.value : o.selected, optionMap);
    let isOpen = false;
    let query = '';
    let docListener = null;
    let keyListener = null;

    container.textContent = '';

    const root = document.createElement('div');
    root.className = 'mr-ms mr-ms--' + size;
    if (disabled) root.classList.add('is-disabled');
    if (readOnly) root.classList.add('is-readonly');
    if (invalid) root.classList.add('is-invalid');

    const trigger = document.createElement('button');
    trigger.type = 'button';
    trigger.className = 'mr-ms__trigger';
    trigger.disabled = disabled;
    trigger.setAttribute('aria-haspopup', 'listbox');
    trigger.setAttribute('aria-expanded', 'false');
    if (readOnly) trigger.setAttribute('aria-readonly', 'true');
    if (invalid) trigger.setAttribute('aria-invalid', 'true');

    const valuesWrap = document.createElement('span');
    valuesWrap.className = 'mr-ms__values';

    const actionsWrap = document.createElement('span');
    actionsWrap.className = 'mr-ms__actions';

    const chevron = document.createElement('span');
    chevron.className = 'mr-ms__chevron';
    chevron.setAttribute('aria-hidden', 'true');
    chevron.textContent = '▾';

    trigger.append(valuesWrap, actionsWrap);
    root.appendChild(trigger);

    const panel = document.createElement('div');
    panel.className = 'mr-ms__panel';
    panel.setAttribute('role', 'listbox');
    panel.setAttribute('aria-multiselectable', 'true');
    panel.hidden = true;

    let searchInp = null;
    if (enableFilter) {
      const searchWrap = document.createElement('div');
      searchWrap.className = 'mr-ms__search-wrap';
      searchInp = document.createElement('input');
      searchInp.type = 'search';
      searchInp.className = 'mr-ms__search';
      searchInp.placeholder = o.searchPlaceholder || labels.search;
      searchInp.setAttribute('aria-label', o.searchPlaceholder || labels.search);
      searchInp.addEventListener('input', () => {
        query = searchInp.value.trim().toLowerCase();
        drawList();
      });
      searchWrap.appendChild(searchInp);
      panel.appendChild(searchWrap);
    }

    const header = document.createElement('div');
    header.className = 'mr-ms__header';

    const selectAllLbl = document.createElement('label');
    selectAllLbl.className = 'mr-ms__select-all';
    const selectAllChk = document.createElement('input');
    selectAllChk.type = 'checkbox';
    selectAllChk.addEventListener('change', () => {
      if (disabled || readOnly) return;
      const visible = getFilteredOptions();
      const selSet = new Set(selected);
      if (selectAllChk.checked) {
        visible.forEach((opt) => selSet.add(opt.value));
      } else {
        visible.forEach((opt) => selSet.delete(opt.value));
      }
      selected = options.filter((opt) => selSet.has(opt.value)).map((opt) => opt.value);
      emitChange();
      drawTrigger();
      drawList();
    });
    selectAllLbl.append(selectAllChk, document.createTextNode(labels.selectAll));

    const countEl = document.createElement('span');
    countEl.className = 'mr-ms__count';

    header.append(selectAllLbl, countEl);
    panel.appendChild(header);

    const listEl = document.createElement('div');
    listEl.className = 'mr-ms__list';
    panel.appendChild(listEl);

    root.appendChild(panel);
    container.appendChild(root);

    function getFilteredOptions() {
      if (!query) return options;
      return options.filter(
        (opt) =>
          opt.label.toLowerCase().includes(query) ||
          opt.value.toLowerCase().includes(query),
      );
    }

    function emitChange() {
      if (typeof o.onChange === 'function') {
        o.onChange(selected.slice());
      }
    }

    function drawTrigger() {
      valuesWrap.textContent = '';
      actionsWrap.textContent = '';

      if (selected.length === 0) {
        const ph = document.createElement('span');
        ph.className = 'mr-ms__placeholder';
        ph.textContent = placeholder;
        valuesWrap.appendChild(ph);
      } else if (selected.length <= maxSelectedLabels) {
        selected.forEach((val) => {
          const chip = document.createElement('span');
          chip.className = 'mr-ms__chip';
          chip.textContent = optionMap.get(val) || val;
          valuesWrap.appendChild(chip);
        });
      } else {
        const summary = document.createElement('span');
        summary.className = 'mr-ms__chip mr-ms__chip--summary';
        summary.textContent = labels.selected(selected.length);
        valuesWrap.appendChild(summary);
      }

      if (clearable && !disabled && !readOnly && selected.length > 0) {
        const clearBtn = document.createElement('span');
        clearBtn.className = 'mr-ms__clear';
        clearBtn.setAttribute('role', 'button');
        clearBtn.setAttribute('tabindex', '0');
        clearBtn.setAttribute('aria-label', labels.clear);
        clearBtn.title = labels.clear;
        clearBtn.textContent = '×';
        clearBtn.addEventListener('click', (ev) => {
          ev.stopPropagation();
          selected = [];
          emitChange();
          drawTrigger();
          drawList();
        });
        clearBtn.addEventListener('keydown', (ev) => {
          if (ev.key === 'Enter' || ev.key === ' ') {
            ev.preventDefault();
            ev.stopPropagation();
            selected = [];
            emitChange();
            drawTrigger();
            drawList();
          }
        });
        actionsWrap.appendChild(clearBtn);
      }

      actionsWrap.appendChild(chevron);
    }

    function drawList() {
      listEl.textContent = '';
      const visible = getFilteredOptions();
      const selSet = new Set(selected);

      const visibleSelectedCount = visible.filter((opt) => selSet.has(opt.value)).length;
      selectAllChk.disabled = visible.length === 0 || disabled || readOnly;
      selectAllChk.checked = visible.length > 0 && visibleSelectedCount === visible.length;
      selectAllChk.indeterminate =
        visibleSelectedCount > 0 && visibleSelectedCount < visible.length;
      countEl.textContent = selected.length + '/' + options.length;

      if (visible.length === 0) {
        const empty = document.createElement('div');
        empty.className = 'mr-ms__empty';
        empty.textContent = labels.empty;
        listEl.appendChild(empty);
        return;
      }

      visible.forEach((opt) => {
        const row = document.createElement('label');
        row.className = 'mr-ms__option' + (selSet.has(opt.value) ? ' is-selected' : '');
        row.setAttribute('role', 'option');
        row.setAttribute('aria-selected', String(selSet.has(opt.value)));

        const chk = document.createElement('input');
        chk.type = 'checkbox';
        chk.checked = selSet.has(opt.value);
        chk.disabled = disabled || readOnly;
        chk.addEventListener('change', () => {
          if (disabled || readOnly) return;
          if (chk.checked) {
            selSet.add(opt.value);
          } else {
            selSet.delete(opt.value);
          }
          selected = options.filter((x) => selSet.has(x.value)).map((x) => x.value);
          emitChange();
          drawTrigger();
          drawList();
        });

        const txt = document.createElement('span');
        txt.textContent = opt.label;
        row.append(chk, txt);
        listEl.appendChild(row);
      });
    }

    function bindGlobalListeners() {
      if (docListener) return;
      docListener = (ev) => {
        if (!root.contains(ev.target)) {
          close();
        }
      };
      keyListener = (ev) => {
        if (ev.key === 'Escape' && isOpen) {
          close();
          trigger.focus();
        }
      };
      document.addEventListener('mousedown', docListener);
      document.addEventListener('keydown', keyListener);
    }

    function unbindGlobalListeners() {
      if (docListener) {
        document.removeEventListener('mousedown', docListener);
        docListener = null;
      }
      if (keyListener) {
        document.removeEventListener('keydown', keyListener);
        keyListener = null;
      }
    }

    function open() {
      if (disabled || readOnly || isOpen) return;
      isOpen = true;
      root.classList.add('is-open');
      panel.hidden = false;
      trigger.setAttribute('aria-expanded', 'true');
      drawList();
      bindGlobalListeners();
      if (searchInp) {
        setTimeout(() => searchInp.focus(), 0);
      }
    }

    function close() {
      if (!isOpen) return;
      isOpen = false;
      root.classList.remove('is-open');
      panel.hidden = true;
      trigger.setAttribute('aria-expanded', 'false');
      unbindGlobalListeners();
    }

    trigger.addEventListener('click', () => {
      if (isOpen) {
        close();
      } else {
        open();
      }
    });

    drawTrigger();
    drawList();

    return {
      getValue: () => selected.slice(),
      setValue(next) {
        selected = normalizeSelected(next, optionMap);
        drawTrigger();
        drawList();
      },
      open,
      close,
      destroy() {
        unbindGlobalListeners();
        container.textContent = '';
      },
    };
  }

  global.MovieRecordMultiSelect = {
    render,
    create: render,
  };
})(window);
