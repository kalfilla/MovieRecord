/* MovieRecord Design System — Selectable TreeTable / Table Explorer
 * window.MovieRecordSelectableExplorer.create(container, opts)
 */
(function (global) {
  'use strict';

  const STATE_CACHE = new Map();
  const DEFAULT_SIDECARS = [
    '.nfo',
    '.srt',
    '.ass',
    '.ssa',
    '.sub',
    '.idx',
    '.jpg',
    '.jpeg',
    '.png',
    '.webp',
    '.txt',
  ];

  const I18N = {
    es: {
      name: 'Nombre',
      catalogName: 'Obra / Serie / Carpeta',
      library: 'Biblioteca',
      yearRes: 'Año / Res.',
      type: 'Tipo',
      size: 'Tamaño',
      actions: 'Acción',
      catalogActions: 'Acciones',
      dir: 'Carpeta',
      file: 'Fichero',
      preview: 'Ver',
      empty: 'No hay elementos para mostrar.',
      folders: 'carpetas',
      mainFiles: 'ficheros principales',
      sidecars: 'sidecars excluidos',
      pageSize: 'Por página',
      works: 'obras',
    },
    en: {
      name: 'Name',
      catalogName: 'Work / Series / Folder',
      library: 'Library',
      yearRes: 'Year / Res.',
      type: 'Type',
      size: 'Size',
      actions: 'Action',
      catalogActions: 'Actions',
      dir: 'Folder',
      file: 'File',
      preview: 'View',
      empty: 'No items to display.',
      folders: 'folders',
      mainFiles: 'main files',
      sidecars: 'sidecars excluded',
      pageSize: 'Per page',
      works: 'works',
    },
    ca: {
      name: 'Nom',
      catalogName: 'Obra / Sèrie / Carpeta',
      library: 'Biblioteca',
      yearRes: 'Any / Res.',
      type: 'Tipus',
      size: 'Mida',
      actions: 'Acció',
      catalogActions: 'Accions',
      dir: 'Carpeta',
      file: 'Fitxer',
      preview: 'Veure',
      empty: 'No hi ha elements per mostrar.',
      folders: 'carpetes',
      mainFiles: 'fitxers principals',
      sidecars: 'sidecars exclosos',
      pageSize: 'Per pàgina',
      works: 'obres',
    },
  };

  function readSidecarExts() {
    try {
      const mastersRaw = global.localStorage.getItem('mr.proto.masters');
      if (mastersRaw) {
        const mastersObj = JSON.parse(mastersRaw);
        if (
          mastersObj &&
          Array.isArray(mastersObj.sidecarExtensions) &&
          mastersObj.sidecarExtensions.length
        ) {
          return new Set(
            mastersObj.sidecarExtensions.map((e) => {
              const s = String(e || '')
                .trim()
                .toLowerCase();
              return s.startsWith('.') ? s : '.' + s;
            }),
          );
        }
      }
      const raw = global.localStorage.getItem('mr.proto.masters.sidecarExtensions');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length) {
          return new Set(
            parsed.map((e) => {
              const s = String(e || '')
                .trim()
                .toLowerCase();
              return s.startsWith('.') ? s : '.' + s;
            }),
          );
        }
      }
    } catch (_e) {
      // ignore storage errors
    }
    return new Set(DEFAULT_SIDECARS);
  }

  function getExt(name) {
    const s = String(name || '');
    const idx = s.lastIndexOf('.');
    return idx >= 0 ? s.slice(idx).toLowerCase() : '';
  }

  function isSidecar(node, extSet) {
    if (!node || node.type === 'dir') return false;
    return extSet.has(getExt(node.name || node.path));
  }

  function naturalCompare(a, b) {
    return String(a || '').localeCompare(String(b || ''), undefined, {
      numeric: true,
      sensitivity: 'base',
    });
  }

  function sortNodes(list) {
    const copy = list.slice();
    if (global.MovieRecordSorter && typeof global.MovieRecordSorter.sort === 'function') {
      try {
        return global.MovieRecordSorter.sort(copy, {
          field: 'name',
          dir: 'asc',
          foldersFirst: true,
        });
      } catch (_e) {
        // fallback below
      }
    }
    return copy.sort((a, b) => {
      const ad = a.type === 'dir' ? 0 : 1;
      const bd = b.type === 'dir' ? 0 : 1;
      if (ad !== bd) return ad - bd;
      return naturalCompare(a.name, b.name);
    });
  }

  function formatSize(bytes) {
    const n = Number(bytes || 0);
    if (!Number.isFinite(n) || n <= 0) return '—';
    const units = ['B', 'KiB', 'MiB', 'GiB', 'TiB'];
    let v = n;
    let i = 0;
    while (v >= 1024 && i < units.length - 1) {
      v /= 1024;
      i += 1;
    }
    return (i === 0 ? Math.round(v) : v.toFixed(1)) + ' ' + units[i];
  }

  function getNodeIcon(node, isDir, variant) {
    if (variant === 'catalog') {
      const nt = String(node.nodeType || '').toLowerCase();
      if (nt === 'library') return '📚';
      if (nt === 'series') return '📺';
      if (nt === 'season') return '🗂';
      if (nt === 'folder') return '📁';
      if (nt === 'work' || !isDir) return '🎬';
    }
    return isDir ? '📁' : '📄';
  }

  function create(container, opts) {
    const o = opts || {};
    const rawTree = o.tree;
    const tree = Array.isArray(rawTree)
      ? { name: 'ROOT', path: 'ROOT', type: 'dir', children: rawTree }
      : rawTree || { name: 'ROOT', path: 'ROOT', type: 'dir', children: [] };
    const allowFiles = o.allowFiles !== false;
    const mode = o.mode === 'table' ? 'table' : 'treetable';
    const variant = o.variant === 'catalog' ? 'catalog' : 'fs';
    const isCatalog = variant === 'catalog';
    const readOnly = !!o.readOnly;
    const selectLeavesOnly = !!o.selectLeavesOnly;
    const getNodeKey =
      typeof o.getNodeKey === 'function' ? o.getNodeKey : (n) => n.workId || n.path;
    const renderActions = typeof o.renderActions === 'function' ? o.renderActions : null;
    const lang = I18N[o.lang] ? o.lang : 'es';
    const dict = I18N[lang];
    const stateKey = typeof o.stateKey === 'string' && o.stateKey.trim() ? o.stateKey.trim() : null;
    const onChange = typeof o.onChange === 'function' ? o.onChange : () => {};
    const onPreview = typeof o.onPreview === 'function' ? o.onPreview : null;
    let filterFn = typeof o.filterFn === 'function' ? o.filterFn : null;

    let cached = stateKey ? STATE_CACHE.get(stateKey) : null;
    if (stateKey && !cached) {
      cached = { expanded: new Set(), scrollTop: 0, page: 1, pageSize: 25 };
      STATE_CACHE.set(stateKey, cached);
    }

    const selected = new Set(Array.isArray(o.selectedPaths) ? o.selectedPaths : []);
    const expanded = cached ? cached.expanded : new Set();
    let page = cached ? cached.page : 1;
    let pageSize = cached ? cached.pageSize : 25;

    if (expanded.size === 0) {
      (tree.children || []).forEach((c) => {
        if (c && c.type === 'dir') expanded.add(c.path);
      });
    }

    function collectDescendantKeys(node, out) {
      if (!node) return out;
      const isDir = node.type === 'dir';
      if (selectLeavesOnly) {
        if (!isDir && node.path !== 'ROOT') {
          const k = getNodeKey(node);
          if (k) out.push(k);
        } else if (isDir && Array.isArray(node.children)) {
          node.children.forEach((c) => collectDescendantKeys(c, out));
        }
        return out;
      }
      if (node.path && node.path !== 'ROOT') {
        if (isDir || allowFiles) {
          const k = getNodeKey(node);
          if (k) out.push(k);
        }
      }
      if (isDir && Array.isArray(node.children)) {
        node.children.forEach((c) => collectDescendantKeys(c, out));
      }
      return out;
    }

    function flattenRows(extSet) {
      const rows = [];
      let sidecarCount = 0;

      function walk(nodes, depth) {
        const sorted = sortNodes(nodes || []);
        sorted.forEach((node) => {
          if (!node) return;
          if (node.type !== 'dir' && isSidecar(node, extSet)) {
            sidecarCount += 1;
            return;
          }
          if (node.type !== 'dir' && !allowFiles) return;
          const matchesFilter = !filterFn || filterFn(node);
          if (mode === 'table') {
            if (matchesFilter) rows.push({ node, depth: 0 });
            if (node.type === 'dir' && Array.isArray(node.children)) {
              walk(node.children, 0);
            }
          } else {
            if (matchesFilter) rows.push({ node, depth });
            if (node.type === 'dir' && expanded.has(node.path) && Array.isArray(node.children)) {
              walk(node.children, depth + 1);
            }
          }
        });
      }

      walk(tree.children || [], 0);
      return { rows, sidecarCount };
    }

    function countSummary(extSet) {
      let dirs = 0;
      let files = 0;
      function scan(node) {
        if (!node) return;
        const key = getNodeKey(node);
        if (node.path && node.path !== 'ROOT' && key && selected.has(key)) {
          if (node.type === 'dir') dirs += 1;
          else if (!isSidecar(node, extSet)) files += 1;
        }
        if (Array.isArray(node.children)) node.children.forEach(scan);
      }
      scan(tree);
      return { dirs, files };
    }

    function render() {
      const prevScrollEl = container.querySelector('.mr-sexp__scroll');
      const savedScrollTop = prevScrollEl
        ? prevScrollEl.scrollTop
        : cached && typeof cached.scrollTop === 'number'
          ? cached.scrollTop
          : 0;

      const extSet = readSidecarExts();
      const { rows, sidecarCount } = flattenRows(extSet);
      const totalPages = Math.max(1, Math.ceil(rows.length / pageSize));
      if (page > totalPages) page = totalPages;
      if (page < 1) page = 1;
      if (cached) {
        cached.page = page;
        cached.pageSize = pageSize;
      }

      const start = (page - 1) * pageSize;
      const slice = rows.slice(start, start + pageSize);

      container.textContent = '';
      const wrap = document.createElement('div');
      wrap.className = 'mr-sexp' + (readOnly ? ' is-readonly' : '') + (isCatalog ? ' is-catalog' : '');

      const scrollEl = document.createElement('div');
      scrollEl.className = 'mr-sexp__scroll';
      scrollEl.addEventListener('scroll', () => {
        if (cached) cached.scrollTop = scrollEl.scrollTop;
      });

      const showActionsCol = isCatalog ? Boolean(onPreview || renderActions) : Boolean(onPreview);
      const totalCols = isCatalog ? (showActionsCol ? 6 : 5) : showActionsCol ? 5 : 4;

      const table = document.createElement('table');
      table.className = 'mr-sexp__table';
      const thead = document.createElement('thead');
      const hr = document.createElement('tr');
      const thCheck = document.createElement('th');
      thCheck.style.width = '34px';
      if (isCatalog) {
        const thName = document.createElement('th');
        thName.textContent = dict.catalogName;
        const thLib = document.createElement('th');
        thLib.textContent = dict.library;
        const thYr = document.createElement('th');
        thYr.textContent = dict.yearRes;
        const thSize = document.createElement('th');
        thSize.textContent = dict.size;
        hr.append(thCheck, thName, thLib, thYr, thSize);
        if (showActionsCol) {
          const thAct = document.createElement('th');
          thAct.textContent = dict.catalogActions;
          hr.appendChild(thAct);
        }
      } else {
        const thName = document.createElement('th');
        thName.textContent = dict.name;
        const thType = document.createElement('th');
        thType.textContent = dict.type;
        const thSize = document.createElement('th');
        thSize.textContent = dict.size;
        hr.append(thCheck, thName, thType, thSize);
        if (showActionsCol) {
          const thAct = document.createElement('th');
          thAct.textContent = dict.actions;
          hr.appendChild(thAct);
        }
      }
      thead.appendChild(hr);
      table.appendChild(thead);

      const tbody = document.createElement('tbody');
      if (!slice.length) {
        const tr = document.createElement('tr');
        const td = document.createElement('td');
        td.colSpan = totalCols;
        td.className = 'mr-sexp__empty';
        td.textContent = dict.empty;
        tr.appendChild(td);
        tbody.appendChild(tr);
      } else {
        slice.forEach(({ node, depth }) => {
          const isDir = node.type === 'dir';
          const descendants = isDir
            ? collectDescendantKeys(node, [])
            : (() => {
                const k = getNodeKey(node);
                return k ? [k] : [];
              })();
          const checkedCount = descendants.filter((p) => selected.has(p)).length;
          const allChecked = descendants.length > 0 && checkedCount === descendants.length;
          const partial = isDir && checkedCount > 0 && checkedCount < descendants.length;

          const tr = document.createElement('tr');
          tr.className = 'mr-sexp__row' + (allChecked ? ' is-selected' : '');

          const tdCheck = document.createElement('td');
          const cb = document.createElement('input');
          cb.type = 'checkbox';
          cb.className = 'form-check-input m-0';
          cb.checked = allChecked;
          cb.indeterminate = partial;
          cb.disabled = readOnly || descendants.length === 0;
          cb.setAttribute('aria-label', node.name || node.path);
          if (!readOnly) {
            cb.addEventListener('change', () => {
              if (cb.checked) descendants.forEach((p) => selected.add(p));
              else descendants.forEach((p) => selected.delete(p));
              if (cached) cached.scrollTop = scrollEl.scrollTop;
              onChange(Array.from(selected));
              render();
            });
          }
          tdCheck.appendChild(cb);

          const tdName = document.createElement('td');
          const nameCell = document.createElement('div');
          nameCell.className = 'mr-sexp__name-cell';
          nameCell.style.paddingLeft = depth * 18 + 'px';

          if (mode === 'treetable') {
            const twist = document.createElement('button');
            twist.type = 'button';
            twist.className = 'mr-sexp__twist';
            const hasChildren = isDir && Array.isArray(node.children) && node.children.length > 0;
            twist.textContent = hasChildren ? (expanded.has(node.path) ? '▾' : '▸') : '';
            twist.disabled = !hasChildren;
            twist.addEventListener('click', () => {
              if (expanded.has(node.path)) expanded.delete(node.path);
              else expanded.add(node.path);
              render();
            });
            nameCell.appendChild(twist);
          }

          const icon = document.createElement('span');
          icon.className = 'mr-sexp__icon';
          icon.setAttribute('aria-hidden', 'true');
          icon.textContent = getNodeIcon(node, isDir, variant);

          if (isCatalog && node.relativePath) {
            const stack = document.createElement('div');
            stack.className = 'mr-sexp__name-stack';
            const lbl = document.createElement('span');
            lbl.className = 'mr-sexp__label';
            lbl.textContent = node.name || node.path;
            const sub = document.createElement('span');
            sub.className = 'mr-sexp__relpath';
            sub.textContent = node.relativePath;
            stack.append(lbl, sub);
            nameCell.append(icon, stack);
          } else {
            const lbl = document.createElement('span');
            lbl.className = 'mr-sexp__label';
            lbl.textContent = node.name || node.path;
            nameCell.append(icon, lbl);
          }
          tdName.appendChild(nameCell);

          if (isCatalog) {
            const tdLib = document.createElement('td');
            if (node.libraryName) {
              const badge = document.createElement('span');
              badge.className = 'mr-sexp__lib-badge';
              badge.textContent = node.libraryName;
              tdLib.appendChild(badge);
            } else {
              tdLib.textContent = '—';
            }

            const tdYr = document.createElement('td');
            const yrParts = [];
            if (node.year) yrParts.push(String(node.year));
            if (node.resolution) yrParts.push(String(node.resolution));
            tdYr.textContent = yrParts.length ? yrParts.join(' · ') : '—';

            const tdSize = document.createElement('td');
            tdSize.textContent = isDir
              ? node.files != null
                ? node.files + ' f.'
                : '—'
              : formatSize(node.size);

            tr.append(tdCheck, tdName, tdLib, tdYr, tdSize);

            if (showActionsCol) {
              const tdAct = document.createElement('td');
              const actWrap = document.createElement('div');
              actWrap.className = 'mr-sexp__actions';
              if (!isDir && renderActions) {
                const custom = renderActions(node);
                if (custom) actWrap.appendChild(custom);
              } else if (!isDir && onPreview) {
                const pBtn = document.createElement('button');
                pBtn.type = 'button';
                pBtn.className = 'mr-sexp__preview-btn';
                pBtn.textContent = dict.preview;
                pBtn.addEventListener('click', () => onPreview(node));
                actWrap.appendChild(pBtn);
              }
              tdAct.appendChild(actWrap);
              tr.appendChild(tdAct);
            }
          } else {
            const tdType = document.createElement('td');
            tdType.textContent = isDir ? dict.dir : dict.file;

            const tdSize = document.createElement('td');
            tdSize.textContent = isDir
              ? node.files != null
                ? node.files + ' f.'
                : '—'
              : formatSize(node.size);

            tr.append(tdCheck, tdName, tdType, tdSize);

            if (showActionsCol) {
              const tdAct = document.createElement('td');
              const pBtn = document.createElement('button');
              pBtn.type = 'button';
              pBtn.className = 'mr-sexp__preview-btn';
              pBtn.textContent = dict.preview;
              pBtn.addEventListener('click', () => onPreview(node));
              tdAct.appendChild(pBtn);
              tr.appendChild(tdAct);
            }
          }

          tbody.appendChild(tr);
        });
      }

      table.appendChild(tbody);
      scrollEl.appendChild(table);

      const summary = countSummary(extSet);
      const footer = document.createElement('div');
      footer.className = 'mr-sexp__footer';

      const stats = document.createElement('span');
      if (isCatalog) {
        stats.textContent = summary.files + ' ' + dict.works;
      } else {
        stats.textContent =
          summary.dirs +
          ' ' +
          dict.folders +
          ' · ' +
          summary.files +
          ' ' +
          dict.mainFiles +
          ' · ' +
          sidecarCount +
          ' ' +
          dict.sidecars;
      }

      const pager = document.createElement('div');
      pager.className = 'mr-sexp__pager';

      const sizeSel = document.createElement('select');
      sizeSel.setAttribute('aria-label', dict.pageSize);
      [10, 25, 50, 100].forEach((n) => {
        const opt = document.createElement('option');
        opt.value = String(n);
        opt.textContent = String(n);
        if (n === pageSize) opt.selected = true;
        sizeSel.appendChild(opt);
      });
      sizeSel.addEventListener('change', () => {
        pageSize = Number(sizeSel.value) || 25;
        page = 1;
        render();
      });

      const prevBtn = document.createElement('button');
      prevBtn.type = 'button';
      prevBtn.textContent = '‹';
      prevBtn.disabled = page <= 1;
      prevBtn.addEventListener('click', () => {
        page -= 1;
        render();
      });

      const pageLbl = document.createElement('span');
      pageLbl.textContent = page + ' / ' + totalPages;

      const nextBtn = document.createElement('button');
      nextBtn.type = 'button';
      nextBtn.textContent = '›';
      nextBtn.disabled = page >= totalPages;
      nextBtn.addEventListener('click', () => {
        page += 1;
        render();
      });

      pager.append(sizeSel, prevBtn, pageLbl, nextBtn);
      footer.append(stats, pager);

      wrap.append(scrollEl, footer);
      container.appendChild(wrap);
      scrollEl.scrollTop = savedScrollTop;
    }

    render();

    return {
      getSelectedPaths() {
        return Array.from(selected);
      },
      setFilter(nextFn) {
        filterFn = typeof nextFn === 'function' ? nextFn : null;
        page = 1;
        render();
      },
      refresh() {
        render();
      },
      destroy() {
        container.textContent = '';
      },
    };
  }

  global.MovieRecordSelectableExplorer = { create, DEFAULT_SIDECARS };
})(window);
