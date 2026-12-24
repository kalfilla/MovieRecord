/* MovieRecord Prototype Studio V6 — Multi-Select Folder Tree Picker
 * Recursive <ul role="tree"> backed by MovieRecordCatalogStore.getTree().
 * Supports downward check propagation and indeterminate parent checkboxes.
 */
(function (global) {
  'use strict';

  function collectDirPaths(node, out) {
    if (!node || node.type !== 'dir') return out;
    if (node.path && node.path !== 'ROOT') out.push(node.path);
    (node.children || []).forEach((c) => {
      if (c.type === 'dir') collectDirPaths(c, out);
    });
    return out;
  }

  function render(container, opts) {
    const o = opts || {};
    const tree = o.tree || { name: 'ROOT', path: 'ROOT', type: 'dir', children: [] };
    const selected = new Set(Array.isArray(o.selectedPaths) ? o.selectedPaths : []);
    const expanded = new Set(Array.isArray(o.expandedPaths) ? o.expandedPaths : []);
    const onChange = typeof o.onChange === 'function' ? o.onChange : () => {};

    // Start top-level folders expanded by default
    if (expanded.size === 0) {
      (tree.children || []).forEach((c) => {
        if (c.type === 'dir') expanded.add(c.path);
      });
    }

    function draw() {
      container.textContent = '';
      const box = document.createElement('div');
      box.style.cssText =
        'border:1px solid var(--mr-border);border-radius:var(--mr-radius-sm);background:var(--mr-surface-sunken);padding:var(--mr-space-2);max-height:280px;overflow:auto;';

      const ulRoot = document.createElement('ul');
      ulRoot.setAttribute('role', 'tree');
      ulRoot.style.cssText = 'list-style:none;margin:0;padding:0;display:grid;gap:2px;';

      function renderNode(node, parentUl, depth) {
        if (!node || node.type !== 'dir') return;
        const dirChildren = (node.children || []).filter((c) => c.type === 'dir');
        const allSubPaths = collectDirPaths(node, []);
        const checkedCount = allSubPaths.filter((p) => selected.has(p)).length;
        const allChecked = allSubPaths.length > 0 && checkedCount === allSubPaths.length;
        const partial = checkedCount > 0 && checkedCount < allSubPaths.length;

        const li = document.createElement('li');
        li.setAttribute('role', 'treeitem');
        li.setAttribute('aria-expanded', String(expanded.has(node.path)));

        const row = document.createElement('div');
        row.style.cssText =
          'display:flex;align-items:center;gap:6px;padding:3px 6px;border-radius:4px;padding-left:' +
          (6 + depth * 18) +
          'px;font-family:var(--mr-font-mono);font-size:var(--mr-font-xs);';

        const twist = document.createElement('button');
        twist.type = 'button';
        twist.style.cssText =
          'border:0;background:transparent;color:var(--mr-text-muted);width:18px;padding:0;cursor:pointer;';
        twist.textContent = dirChildren.length ? (expanded.has(node.path) ? '▾' : '▸') : ' ';
        twist.disabled = !dirChildren.length;
        twist.addEventListener('click', () => {
          if (expanded.has(node.path)) expanded.delete(node.path);
          else expanded.add(node.path);
          draw();
        });

        const cb = document.createElement('input');
        cb.type = 'checkbox';
        cb.className = 'form-check-input m-0';
        cb.checked = allChecked;
        cb.indeterminate = partial;
        cb.addEventListener('change', () => {
          if (cb.checked) {
            allSubPaths.forEach((p) => selected.add(p));
          } else {
            allSubPaths.forEach((p) => selected.delete(p));
          }
          onChange(Array.from(selected));
          draw();
        });

        const lbl = document.createElement('span');
        lbl.textContent = node.name + ' (' + (node.files || 0) + ')';
        lbl.style.color = 'var(--mr-text)';

        row.append(twist, cb, lbl);
        li.appendChild(row);

        if (dirChildren.length && expanded.has(node.path)) {
          const childUl = document.createElement('ul');
          childUl.setAttribute('role', 'group');
          childUl.style.cssText = 'list-style:none;margin:0;padding:0;display:grid;gap:2px;';
          dirChildren.forEach((ch) => renderNode(ch, childUl, depth + 1));
          li.appendChild(childUl);
        }

        parentUl.appendChild(li);
      }

      const topDirs = (tree.children || []).filter((c) => c.type === 'dir');
      topDirs.forEach((d) => renderNode(d, ulRoot, 0));

      box.appendChild(ulRoot);
      container.appendChild(box);
    }

    draw();
  }

  global.MovieRecordFolderTreePicker = { render };
})(window);
