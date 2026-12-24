/* MovieRecord v1.0b — Shared Windows-Style Natural Sorter Component
 * Sorts directories before files, then compares naturally (Ep 2 < Ep 10).
 * Exposes window.MovieRecordSorter = { compareNatural, sortEntries, render }.
 */
(function (global) {
  'use strict';

  const collator = new Intl.Collator(undefined, { numeric: true, sensitivity: 'base' });

  function compareNatural(a, b) {
    return collator.compare(String(a == null ? '' : a), String(b == null ? '' : b));
  }

  function isDirectory(item) {
    if (!item || typeof item !== 'object') return false;
    if (item.type === 'file' || item.entryType === 'FILE') return false;
    if (item.type === 'dir' || item.type === 'folder' || item.entryType === 'DIRECTORY') {
      return true;
    }
    return Array.isArray(item.children) && item.children.length > 0;
  }

  function fieldValue(item, field) {
    if (!item) return '';
    if (field === 'size') return Number(item.size || item.bytes || 0);
    if (field === 'files') return Number(item.files || item.fileCount || 0);
    if (field === 'year') return Number(item.year || (item.meta && item.meta.year) || 0);
    if (field === 'mediaType')
      return String(item.mediaType || (item.meta && item.meta.mediaType) || '');
    return String(item.name || item.title || item.label || '');
  }

  function sortEntries(list, opts) {
    const o = opts || {};
    const field = o.field || 'name';
    const dir = o.dir === 'desc' ? -1 : 1;
    const dirsFirst = o.dirsFirst !== false;

    return (Array.isArray(list) ? list.slice() : []).sort((a, b) => {
      if (dirsFirst) {
        const aDir = isDirectory(a) ? 0 : 1;
        const bDir = isDirectory(b) ? 0 : 1;
        if (aDir !== bDir) return aDir - bDir;
      }
      const va = fieldValue(a, field);
      const vb = fieldValue(b, field);
      let cmp = 0;
      if (typeof va === 'number' && typeof vb === 'number') {
        cmp = va - vb;
      } else {
        cmp = compareNatural(va, vb);
      }
      if (cmp !== 0) return cmp * dir;
      return compareNatural(fieldValue(a, 'name'), fieldValue(b, 'name'));
    });
  }

  function render(container, opts) {
    if (!container) return;
    const o = opts || {};
    const fields = Array.isArray(o.fields)
      ? o.fields
      : [
          { value: 'name', label: 'Nombre' },
          { value: 'size', label: 'Tamaño' },
          { value: 'files', label: 'Archivos' },
        ];
    const currentField = o.field || (fields[0] && fields[0].value) || 'name';
    const currentDir = o.dir === 'desc' ? 'desc' : 'asc';
    const dirsFirst = o.dirsFirst !== false;

    container.textContent = '';
    const bar = document.createElement('div');
    bar.className = 'mr-sorter';
    bar.style.cssText =
      'display:inline-flex;flex-wrap:wrap;align-items:center;gap:var(--mr-space-1-5);font-family:var(--mr-font-mono);font-size:var(--mr-font-xs);color:var(--mr-text-muted);';

    const lbl = document.createElement('span');
    lbl.textContent = o.label || 'Ordenar:';

    const sel = document.createElement('select');
    sel.className = 'form-select form-select-sm';
    sel.style.cssText = 'width:auto;min-width:118px;';
    fields.forEach((f) => {
      const opt = document.createElement('option');
      opt.value = f.value;
      opt.textContent = f.label;
      if (f.value === currentField) opt.selected = true;
      sel.appendChild(opt);
    });
    sel.addEventListener('change', () => {
      if (typeof o.onChange === 'function') {
        o.onChange({ field: sel.value, dir: currentDir, dirsFirst });
      }
    });

    const dirBtn = document.createElement('button');
    dirBtn.type = 'button';
    dirBtn.className = 'btn btn-sm btn-outline-secondary';
    dirBtn.textContent = currentDir === 'asc' ? '↑ ASC' : '↓ DESC';
    dirBtn.title = currentDir === 'asc' ? 'Ascendente' : 'Descendente';
    dirBtn.addEventListener('click', () => {
      if (typeof o.onChange === 'function') {
        o.onChange({
          field: currentField,
          dir: currentDir === 'asc' ? 'desc' : 'asc',
          dirsFirst,
        });
      }
    });

    const dfLabel = document.createElement('label');
    dfLabel.style.cssText =
      'display:inline-flex;align-items:center;gap:4px;cursor:pointer;white-space:nowrap;';
    const dfCheck = document.createElement('input');
    dfCheck.type = 'checkbox';
    dfCheck.className = 'form-check-input m-0';
    dfCheck.checked = dirsFirst;
    dfCheck.addEventListener('change', () => {
      if (typeof o.onChange === 'function') {
        o.onChange({ field: currentField, dir: currentDir, dirsFirst: dfCheck.checked });
      }
    });
    dfLabel.append(dfCheck, document.createTextNode(o.dirsFirstLabel || 'Carpetas primero'));

    bar.append(lbl, sel, dirBtn, dfLabel);
    container.appendChild(bar);
  }

  global.MovieRecordSorter = { compareNatural, sortEntries, isDirectory, render };
})(window);
