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

    function emit() {
      if (typeof o.onChange === 'function') o.onChange(Array.from(selected));
    }

    function draw(focusSearch) {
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

      if (selected.size === 0) {
        const ph = document.createElement('span');
        ph.className = 'mr-tp__placeholder';
        ph.textContent = o.placeholder || 'Sin etiquetas — pulsa +';
        root.appendChild(ph);
      }

      if (!readOnly) {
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
          draw(isOpen);
        });
        root.appendChild(addBtn);
      }

      if (isOpen && !readOnly) {
        const pop = document.createElement('div');
        pop.className = 'mr-tp__popover';
        pop.addEventListener('click', (ev) => ev.stopPropagation());

        const search = document.createElement('input');
        search.type = 'search';
        search.className = 'form-control form-control-sm';
        search.placeholder = o.searchPlaceholder || 'Buscar…';
        search.value = query;
        search.addEventListener('input', () => {
          query = search.value;
          draw(true);
        });
        pop.appendChild(search);

        const qLower = query.trim().toLowerCase();
        const filtered = options.filter(
          (it) =>
            !qLower ||
            String(it.label).toLowerCase().includes(qLower) ||
            String(it.value).toLowerCase().includes(qLower),
        );

        const list = document.createElement('div');
        list.className = 'mr-tp__list';
        filtered.forEach((it) => {
          const row = document.createElement('label');
          row.className = 'mr-tp__opt';
          const cb = document.createElement('input');
          cb.type = multiple ? 'checkbox' : 'radio';
          cb.className = 'form-check-input m-0';
          cb.checked = selected.has(it.value);
          cb.addEventListener('change', () => {
            if (!multiple) selected.clear();
            if (cb.checked) selected.add(it.value);
            else selected.delete(it.value);
            emit();
            if (!multiple) isOpen = false;
            draw(false);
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
          createBtn.addEventListener('click', async () => {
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
            emit();
            draw(false);
          });
          pop.appendChild(createBtn);
        }

        const closeOnOutside = (ev) => {
          if (!root.contains(ev.target)) {
            document.removeEventListener('click', closeOnOutside);
            isOpen = false;
            draw(false);
          }
        };
        setTimeout(() => document.addEventListener('click', closeOnOutside), 0);

        root.appendChild(pop);
        if (focusSearch) {
          setTimeout(() => {
            search.focus();
            try {
              search.setSelectionRange(search.value.length, search.value.length);
            } catch (_e) {
              // ignore
            }
          }, 0);
        }
      }

      container.appendChild(root);
    }

    draw(false);
  }

  global.MovieRecordTagPicker = { render, confirmMasterCreate };
})(window);
