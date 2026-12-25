/* MovieRecord Prototype Studio v4 — Reusable Standard DataGrid Component
 * Features:
 * - Clickable rows (Enter/Space accessible) opening a detail callback or built-in drawer
 * - Pagination with 10 / 25 / 50 / 100 page-size selector (default 25)
 * - Column sorting (ASC / DESC)
 * - Optional local search filter
 * Zero external dependencies. Safe DOM rendering via textContent or trusted render callbacks.
 */
(function (global) {
  'use strict';

  const PAGE_SIZES = [10, 25, 50, 100];

  function openDetailDrawer(title, fields) {
    closeDetailDrawer();
    const backdrop = document.createElement('div');
    backdrop.className = 'mr-dg-drawer-backdrop';
    backdrop.id = 'mr-dg-drawer-backdrop';

    const drawer = document.createElement('aside');
    drawer.className = 'mr-dg-drawer';
    drawer.id = 'mr-dg-drawer';
    drawer.setAttribute('role', 'dialog');
    drawer.setAttribute('aria-modal', 'true');
    drawer.setAttribute('aria-label', title || 'Detail');

    const head = document.createElement('div');
    head.className = 'mr-dg-drawer__head';
    const h = document.createElement('h3');
    h.className = 'mr-dg-drawer__title';
    h.textContent = title || 'Detalle';
    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'btn btn-sm btn-outline-secondary';
    closeBtn.textContent = '✕';
    closeBtn.setAttribute('aria-label', 'Cerrar');
    head.append(h, closeBtn);

    const body = document.createElement('div');
    body.className = 'mr-dg-drawer__body';
    const dl = document.createElement('dl');
    dl.className = 'mr-dg-kv';
    (fields || []).forEach((pair) => {
      const dt = document.createElement('dt');
      dt.textContent = String(pair.label || '');
      const dd = document.createElement('dd');
      if (pair.mono) dd.className = 'mr-mono';
      dd.textContent = pair.value == null ? '—' : String(pair.value);
      dl.append(dt, dd);
    });
    body.appendChild(dl);
    drawer.append(head, body);

    const onKey = (ev) => {
      if (ev.key === 'Escape') closeDetailDrawer();
    };
    const cleanup = () => {
      document.removeEventListener('keydown', onKey);
      closeDetailDrawer();
    };
    closeBtn.addEventListener('click', cleanup);
    backdrop.addEventListener('click', cleanup);
    document.addEventListener('keydown', onKey);

    document.body.append(backdrop, drawer);
    closeBtn.focus();
  }

  function closeDetailDrawer() {
    const b = document.getElementById('mr-dg-drawer-backdrop');
    const d = document.getElementById('mr-dg-drawer');
    if (b) b.remove();
    if (d) d.remove();
  }

  function create(container, opts) {
    const options = opts || {};
    const columns = Array.isArray(options.columns) ? options.columns : [];
    const allRows = Array.isArray(options.rows) ? options.rows : [];
    const state = {
      search: '',
      page: 1,
      pageSize: PAGE_SIZES.includes(options.pageSize) ? options.pageSize : 25,
      sortKey: options.sortKey || (columns[0] && columns[0].key) || '',
      sortDir: options.sortDir === 'desc' ? 'desc' : 'asc',
      selectedId: options.selectedId || null,
    };

    const labels = Object.assign(
      {
        searchPlaceholder: 'Buscar…',
        rowsPerPage: 'Filas:',
        empty: 'Sin resultados.',
        prev: 'Anterior',
        next: 'Siguiente',
        pageOf: (p, t) => 'Página ' + p + ' de ' + t,
        showing: (from, to, total) => from + '–' + to + ' de ' + total,
      },
      options.labels || {},
    );

    const root = document.createElement('div');
    root.className = 'mr-dg';
    container.appendChild(root);

    function getFilteredSorted() {
      const q = state.search.trim().toLowerCase();
      let list = allRows.filter((row) => {
        if (!q) return true;
        return columns.some((col) => {
          const val = col.sortValue ? col.sortValue(row) : row[col.key];
          return String(val == null ? '' : val)
            .toLowerCase()
            .includes(q);
        });
      });

      const sortCol = columns.find((c) => c.key === state.sortKey);
      const useDirsFirst =
        !!options.dirsFirst &&
        global.MovieRecordSorter &&
        typeof global.MovieRecordSorter.isDirectory === 'function';
      const cmpNatural =
        global.MovieRecordSorter && typeof global.MovieRecordSorter.compareNatural === 'function'
          ? global.MovieRecordSorter.compareNatural
          : (x, y) => String(x == null ? '' : x).localeCompare(String(y == null ? '' : y));

      if ((sortCol && sortCol.sortable !== false) || useDirsFirst) {
        list = list.slice().sort((a, b) => {
          if (useDirsFirst) {
            const aDir = global.MovieRecordSorter.isDirectory(a) ? 0 : 1;
            const bDir = global.MovieRecordSorter.isDirectory(b) ? 0 : 1;
            if (aDir !== bDir) return aDir - bDir;
          }
          if (!sortCol || sortCol.sortable === false) return 0;
          const va = sortCol.sortValue ? sortCol.sortValue(a) : a[sortCol.key];
          const vb = sortCol.sortValue ? sortCol.sortValue(b) : b[sortCol.key];
          let cmp = 0;
          if (typeof va === 'number' && typeof vb === 'number') {
            cmp = va - vb;
          } else {
            cmp = cmpNatural(va, vb);
          }
          return state.sortDir === 'desc' ? -cmp : cmp;
        });
      }
      return list;
    }

    function render(restoreSearchFocus) {
      let caretStart = null;
      let caretEnd = null;
      const oldInput = root.querySelector('.mr-dg__search');
      if (restoreSearchFocus && oldInput) {
        caretStart = oldInput.selectionStart;
        caretEnd = oldInput.selectionEnd;
      }

      root.textContent = '';
      const filtered = getFilteredSorted();
      const total = filtered.length;
      const totalPages = Math.max(1, Math.ceil(total / state.pageSize));
      if (state.page > totalPages) state.page = totalPages;
      if (state.page < 1) state.page = 1;
      const startIdx = (state.page - 1) * state.pageSize;
      const slice = filtered.slice(startIdx, startIdx + state.pageSize);

      if (options.showSearch !== false) {
        const toolbar = document.createElement('div');
        toolbar.className = 'mr-dg__toolbar';
        const input = document.createElement('input');
        input.type = 'search';
        input.className = 'form-control form-control-sm mr-dg__search';
        input.placeholder = labels.searchPlaceholder;
        input.value = state.search;
        input.addEventListener('input', () => {
          state.search = input.value;
          state.page = 1;
          render(true);
        });
        const meta = document.createElement('span');
        meta.className = 'mr-dg__meta';
        meta.textContent = total
          ? labels.showing(startIdx + 1, Math.min(startIdx + state.pageSize, total), total)
          : '0';
        toolbar.append(input, meta);
        root.appendChild(toolbar);
      }

      const wrap = document.createElement('div');
      wrap.className = 'mr-dg__wrap';
      const table = document.createElement('table');
      table.className = 'mr-dg__table';

      const thead = document.createElement('thead');
      const hr = document.createElement('tr');
      columns.forEach((col) => {
        const th = document.createElement('th');
        if (col.align === 'end') th.style.textAlign = 'right';
        if (col.sortable !== false) {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'mr-dg__sort-btn';
          const arrow = state.sortKey === col.key ? (state.sortDir === 'asc' ? ' ▲' : ' ▼') : ' ↕';
          btn.textContent = col.label + arrow;
          btn.addEventListener('click', () => {
            if (state.sortKey === col.key) {
              state.sortDir = state.sortDir === 'asc' ? 'desc' : 'asc';
            } else {
              state.sortKey = col.key;
              state.sortDir = 'asc';
            }
            render(false);
          });
          th.appendChild(btn);
        } else {
          th.textContent = col.label;
        }
        hr.appendChild(th);
      });
      thead.appendChild(hr);
      table.appendChild(thead);

      const tbody = document.createElement('tbody');
      if (!slice.length) {
        const tr = document.createElement('tr');
        const td = document.createElement('td');
        td.colSpan = Math.max(1, columns.length);
        td.className = 'mr-dg__empty';
        td.textContent = labels.empty;
        tr.appendChild(td);
        tbody.appendChild(tr);
      } else {
        slice.forEach((row) => {
          const tr = document.createElement('tr');
          const rowId = typeof options.getRowId === 'function' ? options.getRowId(row) : row.id;
          if (rowId != null && rowId === state.selectedId) tr.classList.add('mr-dg__row--selected');

          if (typeof options.onRowClick === 'function') {
            tr.classList.add('mr-dg__row--clickable');
            tr.tabIndex = 0;
            const activate = () => {
              state.selectedId = rowId;
              options.onRowClick(row);
              render(false);
            };
            tr.addEventListener('click', (ev) => {
              if (ev.target && ev.target.closest('button, a, input, select')) return;
              activate();
            });
            tr.addEventListener('keydown', (ev) => {
              if (ev.key === 'Enter' || ev.key === ' ') {
                if (ev.target && ev.target.closest('button, a, input, select')) return;
                ev.preventDefault();
                activate();
              }
            });
          }

          columns.forEach((col) => {
            const td = document.createElement('td');
            if (col.align === 'end') td.style.textAlign = 'right';
            if (col.mono) td.classList.add('mr-mono');
            if (typeof col.render === 'function') {
              const out = col.render(row);
              if (out instanceof Node) td.appendChild(out);
              else td.textContent = out == null ? '' : String(out);
            } else {
              const val = row[col.key];
              td.textContent = val == null ? '' : String(val);
            }
            tr.appendChild(td);
          });
          tbody.appendChild(tr);
        });
      }
      table.appendChild(tbody);
      wrap.appendChild(table);
      root.appendChild(wrap);

      const footer = document.createElement('div');
      footer.className = 'mr-dg__footer';

      const sizeWrap = document.createElement('label');
      sizeWrap.className = 'mr-dg__pagesize';
      sizeWrap.appendChild(document.createTextNode(labels.rowsPerPage));
      const sizeSel = document.createElement('select');
      sizeSel.className = 'form-select form-select-sm';
      PAGE_SIZES.forEach((n) => {
        const o = document.createElement('option');
        o.value = String(n);
        o.textContent = String(n);
        if (state.pageSize === n) o.selected = true;
        sizeSel.appendChild(o);
      });
      sizeSel.addEventListener('change', () => {
        state.pageSize = Number(sizeSel.value) || 25;
        state.page = 1;
        render(false);
      });
      sizeWrap.appendChild(sizeSel);

      const pager = document.createElement('div');
      pager.className = 'mr-dg__pager';
      const prevBtn = document.createElement('button');
      prevBtn.type = 'button';
      prevBtn.className = 'btn btn-sm btn-outline-secondary';
      prevBtn.textContent = labels.prev;
      prevBtn.disabled = state.page <= 1;
      prevBtn.addEventListener('click', () => {
        state.page -= 1;
        render(false);
      });
      const info = document.createElement('span');
      info.textContent = labels.pageOf(state.page, totalPages);
      const nextBtn = document.createElement('button');
      nextBtn.type = 'button';
      nextBtn.className = 'btn btn-sm btn-outline-secondary';
      nextBtn.textContent = labels.next;
      nextBtn.disabled = state.page >= totalPages;
      nextBtn.addEventListener('click', () => {
        state.page += 1;
        render(false);
      });
      pager.append(prevBtn, info, nextBtn);

      footer.append(sizeWrap, pager);
      root.appendChild(footer);

      if (restoreSearchFocus) {
        const newInput = root.querySelector('.mr-dg__search');
        if (newInput) {
          newInput.focus();
          try {
            if (typeof caretStart === 'number' && typeof caretEnd === 'number') {
              newInput.setSelectionRange(caretStart, caretEnd);
            }
          } catch (_e) {
            // ignore
          }
        }
      }
    }

    render(false);
    return {
      refresh() {
        render(false);
      },
      setRows(nextRows) {
        allRows.length = 0;
        if (Array.isArray(nextRows)) allRows.push.apply(allRows, nextRows);
        state.page = 1;
        render(false);
      },
      getState() {
        return Object.assign({}, state);
      },
    };
  }

  global.MovieRecordDataGrid = {
    create,
    openDetailDrawer,
    closeDetailDrawer,
    PAGE_SIZES,
  };
})(window);
