/* MovieRecord v1.0b — PrimeNG InputTags-inspired Tag Picker Component
 * Displays selected chips + compact '+' button opening a searchable multi-select popover.
 * Supports optional inline creation with a coherent confirmation dialog for Master-linked tags.
 */
(function (global) {
  'use strict';

  function confirmMasterCreate(value, masterName) {
    return new Promise((resolve) => {
      const dlg = document.createElement('dialog');
      dlg.className = 'mr-tp__dialog';

      const h = document.createElement('h3');
      h.className = 'h6 mb-2';
      h.textContent = 'Añadir entrada al maestro';

      const p = document.createElement('p');
      p.className = 'small mb-3';
      p.style.color = 'var(--mr-text-muted)';
      p.textContent =
        'Vas a añadir «' +
        value +
        '» al maestro «' +
        masterName +
        '». Quedará disponible como opción global en toda la aplicación. ¿Deseas continuar?';

      const foot = document.createElement('div');
      foot.className = 'd-flex justify-content-end gap-2';
      const cancelBtn = document.createElement('button');
      cancelBtn.type = 'button';
      cancelBtn.className = 'btn btn-sm btn-outline-secondary';
      cancelBtn.textContent = 'Cancelar';
      const okBtn = document.createElement('button');
      okBtn.type = 'button';
      okBtn.className = 'btn btn-sm btn-primary';
      okBtn.textContent = 'Confirmar';

      const finish = (res) => {
        dlg.close();
        dlg.remove();
        resolve(res);
      };
      cancelBtn.addEventListener('click', () => finish(false));
      okBtn.addEventListener('click', () => finish(true));
      dlg.addEventListener('cancel', (ev) => {
        ev.preventDefault();
        finish(false);
      });

      foot.append(cancelBtn, okBtn);
      dlg.append(h, p, foot);
      document.body.appendChild(dlg);
      dlg.showModal();
    });
  }

  function render(container, opts) {
    if (!container) return;
    const o = opts || {};
    const options = Array.isArray(o.options)
      ? o.options.map((x) => (typeof x === 'string' ? { value: x, label: x } : x))
      : [];
    const selected = new Set(Array.isArray(o.selected) ? o.selected : []);
    const multiple = o.multiple !== false;
    const allowCreate = !!o.allowCreate;
    const readOnly = !!o.readOnly;
    let isOpen = false;
    let query = '';
    let activeIdx = -1;

    function emit() {
      if (typeof o.onChange === 'function') o.onChange(Array.from(selected));
    }

    function getFiltered() {
      const qLower = query.trim().toLowerCase();
      return options.filter(
        (it) =>
          !qLower ||
          String(it.label).toLowerCase().includes(qLower) ||
          String(it.value).toLowerCase().includes(qLower),
      );
    }

    async function createTag(trimmed) {
      if (o.masterName) {
        const ok = await confirmMasterCreate(trimmed, o.masterName);
        if (!ok) return;
        if (typeof o.onCreateMaster === 'function') o.onCreateMaster(trimmed);
      }
      const newVal =
        typeof o.normalizeValue === 'function' ? o.normalizeValue(trimmed) : trimmed;
      options.push({ value: newVal, label: trimmed });
      if (!multiple) selected.clear();
      selected.add(newVal);
      query = '';
      activeIdx = -1;
      emit();
      draw(true);
    }

    function draw(focusInline) {
      container.textContent = '';
      const root = document.createElement('div');
      root.className = 'mr-tp';

      Array.from(selected).forEach((val) => {
        const meta = options.find((it) => it.value === val);
        const chip = document.createElement('span');
        chip.className = 'mr-tp__chip';
        chip.appendChild(document.createTextNode(meta ? meta.label : val));
        if (!readOnly) {
          const rm = document.createElement('button');
          rm.type = 'button';
          rm.className = 'mr-tp__chip-rm';
          rm.setAttribute('aria-label', 'Quitar ' + (meta ? meta.label : val));
          rm.textContent = '×';
          rm.addEventListener('click', (ev) => {
            ev.stopPropagation();
            selected.delete(val);
            emit();
            draw(false);
          });
          chip.appendChild(rm);
        }
        root.appendChild(chip);
      });

      if (readOnly && selected.size === 0) {
        const ph = document.createElement('span');
        ph.className = 'mr-tp__placeholder';
        ph.textContent = o.placeholder || 'Sin etiquetas';
        root.appendChild(ph);
      }

      let inlineInput = null;
      let pop = null;

      function renderPopoverContent() {
        if (!pop) return;
        pop.textContent = '';
        const filtered = getFiltered();
        if (activeIdx >= filtered.length) activeIdx = filtered.length - 1;

        const list = document.createElement('div');
        list.className = 'mr-tp__list';
        list.setAttribute('role', 'listbox');
        filtered.forEach((it, idx) => {
          const row = document.createElement('label');
          row.className = 'mr-tp__opt' + (idx === activeIdx ? ' is-active' : '');
          row.setAttribute('role', 'option');
          row.setAttribute('aria-selected', String(selected.has(it.value)));
          const cb = document.createElement('input');
          cb.type = multiple ? 'checkbox' : 'radio';
          cb.className = 'form-check-input m-0';
          cb.checked = selected.has(it.value);
          cb.addEventListener('change', () => {
            if (!multiple) selected.clear();
            if (cb.checked) selected.add(it.value);
            else selected.delete(it.value);
            query = '';
            activeIdx = -1;
            emit();
            if (!multiple) isOpen = false;
            draw(multiple);
          });
          row.addEventListener('mouseenter', () => {
            activeIdx = idx;
            const prev = list.querySelector('.mr-tp__opt.is-active');
            if (prev) prev.classList.remove('is-active');
            row.classList.add('is-active');
          });
          row.append(cb, document.createTextNode(it.label));
          list.appendChild(row);
        });
        pop.appendChild(list);

        const trimmed = query.trim();
        const exists = options.some(
          (it) =>
            String(it.label).toLowerCase() === trimmed.toLowerCase() ||
            String(it.value).toLowerCase() === trimmed.toLowerCase(),
        );
        if (allowCreate && trimmed && !exists) {
          const createBtn = document.createElement('button');
          createBtn.type = 'button';
          createBtn.className = 'mr-tp__create';
          createBtn.textContent = '+ Añadir «' + trimmed + '»';
          createBtn.addEventListener('click', () => createTag(trimmed));
          pop.appendChild(createBtn);
        }
      }

      if (!readOnly) {
        inlineInput = document.createElement('input');
        inlineInput.type = 'text';
        inlineInput.className = 'mr-tp__inline-input';
        inlineInput.autocomplete = 'off';
        inlineInput.value = query;
        inlineInput.placeholder =
          selected.size === 0 ? o.placeholder || o.searchPlaceholder || 'Escribe o pulsa +…' : '';
        inlineInput.setAttribute('aria-label', o.searchPlaceholder || o.addLabel || 'Añadir etiqueta');
        inlineInput.addEventListener('focus', () => {
          if (!isOpen) {
            isOpen = true;
            ensurePopover();
          }
        });
        inlineInput.addEventListener('input', () => {
          query = inlineInput.value;
          activeIdx = 0;
          if (!isOpen) {
            isOpen = true;
            ensurePopover();
          } else {
            renderPopoverContent();
          }
        });
        inlineInput.addEventListener('keydown', (ev) => {
          if (ev.key === 'ArrowDown') {
            ev.preventDefault();
            if (!isOpen) {
              isOpen = true;
              ensurePopover();
            }
            const filtered = getFiltered();
            if (filtered.length > 0) {
              activeIdx = activeIdx < filtered.length - 1 ? activeIdx + 1 : 0;
              renderPopoverContent();
              const activeEl = pop && pop.querySelector('.mr-tp__opt.is-active');
              if (activeEl && activeEl.scrollIntoView) activeEl.scrollIntoView({ block: 'nearest' });
            }
          } else if (ev.key === 'ArrowUp') {
            ev.preventDefault();
            const filtered = getFiltered();
            if (filtered.length > 0) {
              activeIdx = activeIdx > 0 ? activeIdx - 1 : filtered.length - 1;
              renderPopoverContent();
              const activeEl = pop && pop.querySelector('.mr-tp__opt.is-active');
              if (activeEl && activeEl.scrollIntoView) activeEl.scrollIntoView({ block: 'nearest' });
            }
          } else if (ev.key === 'Enter') {
            ev.preventDefault();
            const filtered = getFiltered();
            const trimmed = query.trim();
            if (activeIdx >= 0 && filtered[activeIdx]) {
              const target = filtered[activeIdx];
              if (!multiple) selected.clear();
              if (selected.has(target.value) && multiple) selected.delete(target.value);
              else selected.add(target.value);
              query = '';
              activeIdx = -1;
              emit();
              if (!multiple) isOpen = false;
              draw(multiple);
            } else if (allowCreate && trimmed) {
              const exists = options.some(
                (it) =>
                  String(it.label).toLowerCase() === trimmed.toLowerCase() ||
                  String(it.value).toLowerCase() === trimmed.toLowerCase(),
              );
              if (!exists) {
                createTag(trimmed);
              }
            }
          } else if (ev.key === 'Escape') {
            if (isOpen) {
              ev.stopPropagation();
              isOpen = false;
              activeIdx = -1;
              removePopover();
            }
          } else if (ev.key === 'Backspace' && !inlineInput.value && selected.size > 0) {
            const arr = Array.from(selected);
            selected.delete(arr[arr.length - 1]);
            emit();
            draw(true);
          }
        });
        root.appendChild(inlineInput);

        const addBtn = document.createElement('button');
        addBtn.type = 'button';
        addBtn.className = 'mr-tp__add';
        addBtn.setAttribute('aria-label', o.addLabel || 'Añadir etiqueta');
        addBtn.setAttribute('aria-expanded', String(isOpen));
        addBtn.title = o.addLabel || 'Añadir';
        addBtn.textContent = '+';
        addBtn.addEventListener('click', (ev) => {
          ev.stopPropagation();
          isOpen = !isOpen;
          activeIdx = -1;
          draw(isOpen);
        });
        root.appendChild(addBtn);
      }

      let outsideHandler = null;

      function removePopover() {
        if (pop && pop.parentNode) pop.parentNode.removeChild(pop);
        pop = null;
        if (outsideHandler) {
          document.removeEventListener('click', outsideHandler);
          outsideHandler = null;
        }
        const addBtn = root.querySelector('.mr-tp__add');
        if (addBtn) addBtn.setAttribute('aria-expanded', 'false');
      }

      function ensurePopover() {
        if (readOnly) return;
        if (!pop) {
          pop = document.createElement('div');
          pop.className = 'mr-tp__popover';
          pop.addEventListener('click', (ev) => ev.stopPropagation());
          root.appendChild(pop);
          outsideHandler = (ev) => {
            if (!root.contains(ev.target)) {
              isOpen = false;
              activeIdx = -1;
              removePopover();
            }
          };
          setTimeout(() => {
            if (outsideHandler) document.addEventListener('click', outsideHandler);
          }, 0);
        }
        const addBtn = root.querySelector('.mr-tp__add');
        if (addBtn) addBtn.setAttribute('aria-expanded', 'true');
        renderPopoverContent();
      }

      if (isOpen && !readOnly) {
        ensurePopover();
      }

      container.appendChild(root);
      if (focusInline && inlineInput) {
        setTimeout(() => {
          inlineInput.focus();
          try {
            inlineInput.setSelectionRange(inlineInput.value.length, inlineInput.value.length);
          } catch (_e) {
            // ignore
          }
        }, 0);
      }
    }

    draw(false);
  }

  global.MovieRecordTagPicker = { render, confirmMasterCreate };
})(window);
