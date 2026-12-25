/* MovieRecord Storage — Explorer tab (Table / Tree / Baobab) */
(function () {
  'use strict';
  const S = (window.__MR_STORAGE__ = window.__MR_STORAGE__ || {});
  const { TXT, lang, l10n, MEDIA_TYPES, el, fmtBytes, saveGlobalRules, store } = S;

  function getActiveTreeNode() {
    const root = store().getTree();
    let cur = root;
    const validStack = [];
    for (let i = 0; i < S.explorerState.pathStack.length; i++) {
      const seg = S.explorerState.pathStack[i];
      const next = (cur.children || []).find((c) => c.type === 'dir' && c.name === seg);
      if (!next) break;
      cur = next;
      validStack.push(seg);
    }
    S.explorerState.pathStack = validStack;
    return cur;
  }

  const VIDEO_EXTS = new Set(['.mkv', '.mp4', '.avi', '.mov', '.wmv', '.m4v', '.webm', '.ts', '.m2ts', '.iso']);
  const AUDIO_EXTS = new Set(['.flac', '.mp3', '.m4a', '.aac', '.ogg', '.opus', '.wav', '.alac', '.ape', '.wma']);
  const IMAGE_EXTS = new Set(['.jpg', '.jpeg', '.png', '.webp', '.gif', '.bmp', '.tiff', '.avif', '.svg']);
  const SIDECAR_EXTS = new Set(['.srt', '.ass', '.ssa', '.sub', '.idx', '.vtt', '.nfo', '.xml', '.txt', '.lrc']);
  const ROM_EXTS = new Set([
    '.sfc',
    '.smc',
    '.nes',
    '.gba',
    '.gb',
    '.gbc',
    '.n64',
    '.z64',
    '.v64',
    '.bin',
    '.cue',
    '.chd',
    '.nsp',
    '.xci',
    '.zip',
    '.7z',
    '.rar',
    '.tar',
    '.gz',
  ]);

  function getFileExt(nameOrPath) {
    const s = String(nameOrPath || '').toLowerCase();
    const dot = s.lastIndexOf('.');
    return dot >= 0 ? s.slice(dot) : '';
  }

  function getTechnicalFileKind(node, l) {
    if (!node || node.type === 'dir') {
      return { key: 'dir', label: l.kindDir || l.dir, pillClass: 'mr-st-pill--info' };
    }
    const ext = getFileExt(node.name || node.path);
    if (VIDEO_EXTS.has(ext)) {
      return { key: 'video', label: l.kindVideo || 'Vídeo', pillClass: '' };
    }
    if (AUDIO_EXTS.has(ext)) {
      return { key: 'audio', label: l.kindAudio || 'Audio', pillClass: 'mr-st-pill--ok' };
    }
    if (IMAGE_EXTS.has(ext)) {
      return { key: 'image', label: l.kindImage || 'Imagen', pillClass: '' };
    }
    if (SIDECAR_EXTS.has(ext)) {
      return { key: 'sidecar', label: l.kindSidecar || 'Sidecar', pillClass: 'mr-st-pill--warn' };
    }
    if (ROM_EXTS.has(ext)) {
      return { key: 'rom', label: l.kindRom || 'ROM/Archivo', pillClass: 'mr-st-pill--info' };
    }
    return { key: 'file', label: l.kindFile || l.file, pillClass: '' };
  }

  function openNodeDrawer(node, l) {
    if (
      window.MovieRecordPreviewDrawer &&
      typeof window.MovieRecordPreviewDrawer.open === 'function'
    ) {
      window.MovieRecordPreviewDrawer.open(node, { from: 'storage.html?tab=explorer' });
      return;
    }
    const m = node.meta || {};
    const kind = getTechnicalFileKind(node, l);
    const fields = [
      { label: l.drPath, value: node.path || node.name, mono: true },
      { label: l.drType, value: kind.label },
      {
        label: l.drSize,
        value: (node.estimated ? '~' : '') + fmtBytes(node.size),
        mono: true,
      },
      { label: l.drFiles, value: String(node.files || 1), mono: true },
    ];
    if (node.type === 'file') {
      if (m.videoCodec || m.audioCodec) {
        fields.push({
          label: l.drCodec,
          value: [m.videoCodec, m.audioCodec].filter(Boolean).join(' / '),
          mono: true,
        });
      }
      if (m.resolution) fields.push({ label: l.drRes, value: m.resolution, mono: true });
      if (m.durationSec) {
        const mins = Math.floor(m.durationSec / 60);
        const secs = m.durationSec % 60;
        fields.push({ label: l.drDuration, value: mins + 'm ' + secs + 's', mono: true });
      }
      if (Array.isArray(m.subtitles) && m.subtitles.length) {
        fields.push({ label: l.drSubs, value: m.subtitles.join(', '), mono: true });
      }
      fields.push({ label: l.drEst, value: node.estimated ? l.yes : l.no });
    }
    window.MovieRecordDataGrid.openDetailDrawer(node.name, fields);
  }

  function excludeNode(node, l, main) {
    const target = node.path || node.name;
    const list = Array.isArray(S.globalRules.exclusions) ? S.globalRules.exclusions.slice() : [];
    if (!list.includes(target)) {
      list.push(target);
      S.globalRules.exclusions = list;
      saveGlobalRules(S.globalRules);
    }
    window.MovieRecordShell.toast(l.excludedToast + target, 'warn');
    S.render(main);
  }

  function buildInlineUnitTree(rootTree, l, main) {
    const panel = el('div', 'mr-st-tree-jump');
    panel.style.cssText =
      'border:1px solid var(--mr-border);border-radius:var(--mr-radius-sm);background:var(--mr-surface-sunken);padding:var(--mr-space-2) var(--mr-space-3);margin-top:var(--mr-space-2);max-height:280px;overflow:auto;';

    const head = el('div', 'd-flex align-items-center justify-content-between mb-2');
    head.appendChild(el('span', 'small fw-semibold mr-mono', l.jumpToFolder));
    const closeBtn = window.MovieRecordIcons.button({
      icon: 'x',
      label: l.close,
      variant: 'btn-outline-secondary',
      onClick: () => {
        S.explorerState.treeJumpOpen = false;
        S.render(main);
      },
    });
    head.appendChild(closeBtn);
    panel.appendChild(head);

    const topDirs = (rootTree.children || []).filter((c) => c.type === 'dir');
    const activeUnitName = S.explorerState.pathStack.length ? S.explorerState.pathStack[0] : null;
    const activeUnitNode = activeUnitName ? topDirs.find((d) => d.name === activeUnitName) : null;
    const roots = activeUnitNode ? [activeUnitNode] : topDirs;
    const baseStack = activeUnitNode ? [activeUnitNode.name] : [];

    if (!S.explorerState.treeJumpExpanded.size) {
      roots.forEach((r) => S.explorerState.treeJumpExpanded.add(r.path));
    }

    const ulRoot = document.createElement('ul');
    ulRoot.setAttribute('role', 'tree');
    ulRoot.style.cssText = 'list-style:none;margin:0;padding:0;display:grid;gap:2px;';

    const currentKey = S.explorerState.pathStack.join('/');

    function renderNode(node, parentUl, depth, stack) {
      const dirChildren = (node.children || []).filter(
        (c) => c.type === 'dir' && ((c.children && c.children.length) || (Number(c.size) || 0) > 0),
      );
      const nodeKey = stack.join('/');
      const isExpanded = S.explorerState.treeJumpExpanded.has(node.path);
      const isCurrent = nodeKey === currentKey;

      const li = document.createElement('li');
      li.setAttribute('role', 'treeitem');
      li.setAttribute('aria-expanded', String(isExpanded));

      const row = document.createElement('div');
      row.style.cssText =
        'display:flex;align-items:center;gap:4px;padding:2px 6px;border-radius:4px;padding-left:' +
        (4 + depth * 18) +
        'px;font-family:var(--mr-font-mono);font-size:var(--mr-font-xs);' +
        (isCurrent ? 'background:var(--mr-surface-raised);font-weight:700;' : '');

      const twist = document.createElement('button');
      twist.type = 'button';
      twist.style.cssText =
        'border:0;background:transparent;color:var(--mr-text-muted);width:18px;padding:0;cursor:pointer;flex:none;';
      twist.textContent = dirChildren.length ? (isExpanded ? '▾' : '▸') : ' ';
      twist.disabled = !dirChildren.length;
      twist.addEventListener('click', (ev) => {
        ev.stopPropagation();
        if (isExpanded) S.explorerState.treeJumpExpanded.delete(node.path);
        else S.explorerState.treeJumpExpanded.add(node.path);
        S.render(main);
      });

      const jumpBtn = document.createElement('button');
      jumpBtn.type = 'button';
      jumpBtn.style.cssText =
        'border:0;background:transparent;color:' +
        (isCurrent ? 'var(--mr-accent)' : 'var(--mr-text)') +
        ';text-align:left;cursor:pointer;display:inline-flex;align-items:center;gap:6px;padding:2px 4px;flex:1;min-width:0;';
      jumpBtn.appendChild(window.MovieRecordIcons.svg('folder', 13));
      const nameSpan = el('span', 'text-truncate', node.name);
      const countSpan = el('span', 'text-body-secondary ms-auto', '(' + (node.files || 0) + ')');
      jumpBtn.append(nameSpan, countSpan);
      jumpBtn.addEventListener('click', () => {
        S.explorerState.pathStack = stack.slice();
        S.explorerState.treeJumpOpen = false;
        S.render(main);
      });

      row.append(twist, jumpBtn);
      li.appendChild(row);

      if (dirChildren.length && isExpanded) {
        const childUl = document.createElement('ul');
        childUl.setAttribute('role', 'group');
        childUl.style.cssText = 'list-style:none;margin:0;padding:0;display:grid;gap:2px;';
        dirChildren.forEach((ch) => renderNode(ch, childUl, depth + 1, stack.concat(ch.name)));
        li.appendChild(childUl);
      }

      parentUl.appendChild(li);
    }

    roots.forEach((r) => renderNode(r, ulRoot, 0, activeUnitNode ? baseStack : [r.name]));
    panel.appendChild(ulRoot);
    return panel;
  }

  function isViewableMedia(node) {
    return (
      node &&
      node.type === 'file' &&
      node.id &&
      MEDIA_TYPES.has(node.mediaType || (node.meta && node.meta.mediaType))
    );
  }

  function renderExplorerTab(l, main) {
    const snap = store().getSnapshot();
    const rootTree = store().getTree();
    const curNode = getActiveTreeNode();
    const children = (curNode.children || []).filter(
      (c) =>
        !(c.type === 'dir' && (!c.children || !c.children.length) && (Number(c.size) || 0) === 0),
    );

    const card = el('section', 'mr-st-card');
    const head = el('div', 'mr-st-card__head');
    const hLeft = el('div');
    hLeft.append(el('h2', 'mr-st-card__title', l.explorerTitle));
    hLeft.append(el('p', 'small text-body-secondary mb-0', l.explorerSub));
    head.appendChild(hLeft);

    const srcBadge = el(
      'span',
      'mr-st-pill ' + (snap.sourceLabel === 'synthetic' ? 'mr-st-pill--warn' : 'mr-st-pill--ok'),
      l.srcLabel +
        ' ' +
        snap.sourceLabel +
        ' · ' +
        snap.entries.length +
        ' ' +
        l.entriesLbl +
        ' · ' +
        (rootTree.estimated ? '~' : '') +
        fmtBytes(rootTree.size) +
        (rootTree.estimated ? l.estimatedNote : ''),
    );
    head.appendChild(srcBadge);
    card.appendChild(head);

    const toolbar = el('div', 'mr-st-toolbar');
    const gLeft = el('div', 'mr-st-toolbar__group');

    const fileInput = el('input', 'mr-st-file-input');
    fileInput.type = 'file';
    fileInput.accept = '.json,application/json';
    fileInput.addEventListener('change', async () => {
      const f = fileInput.files && fileInput.files[0];
      if (!f) return;
      try {
        const text = await f.text();
        const json = JSON.parse(text);
        const loaded = store().loadDataset(json, 'local: ' + f.name);
        S.explorerState.pathStack = [];
        S.explorerState.expanded.clear();
        window.MovieRecordShell.toast(
          l.jsonLoaded + loaded.entries.length + ' ' + l.entriesLbl,
          '',
        );
        S.render(main);
      } catch (_err) {
        window.MovieRecordShell.toast(l.jsonErr, 'error');
      } finally {
        fileInput.value = '';
      }
    });

    const loadBtn = el('button', 'btn btn-sm btn-outline-primary', l.loadJson);
    loadBtn.type = 'button';
    loadBtn.addEventListener('click', () => fileInput.click());

    const retryBtn = el('button', 'btn btn-sm btn-outline-secondary', l.retryFetch);
    retryBtn.type = 'button';
    retryBtn.addEventListener('click', async () => {
      await store().ensureRuntimeLoaded();
      S.explorerState.pathStack = [];
      S.render(main);
    });

    gLeft.append(fileInput, loadBtn, retryBtn);

    const gRight = el('div', 'mr-st-toolbar__group');
    [
      ['table', l.viewTable],
      ['tree', l.viewTree],
      ['heatmap', l.viewHeatmap],
    ].forEach(([mode, txt]) => {
      const b = el(
        'button',
        'btn btn-sm ' + (S.explorerState.view === mode ? 'btn-primary' : 'btn-outline-secondary'),
        txt,
      );
      b.type = 'button';
      b.addEventListener('click', () => {
        S.explorerState.view = mode;
        if (mode === 'tree' && typeof curNode === 'object' && curNode && curNode.path) {
          S.explorerState.expanded.add(curNode.path);
          (children || []).forEach((n) => {
            if (n.type === 'dir') S.explorerState.expanded.add(n.path);
          });
        }
        S.render(main);
      });
      gRight.appendChild(b);
    });
    toolbar.append(gLeft, gRight);
    card.appendChild(toolbar);

    const pBar = el('div', 'mr-st-path');
    const rootBtn = el('button', 'mr-st-path__btn', l.allUnits);
    rootBtn.type = 'button';
    rootBtn.setAttribute(
      'aria-expanded',
      String(S.explorerState.treeJumpOpen && !S.explorerState.pathStack.length),
    );
    rootBtn.addEventListener('click', () => {
      if (!S.explorerState.pathStack.length) {
        S.explorerState.treeJumpOpen = !S.explorerState.treeJumpOpen;
      } else {
        S.explorerState.pathStack = [];
        S.explorerState.treeJumpOpen = false;
      }
      S.render(main);
    });
    pBar.appendChild(rootBtn);
    S.explorerState.pathStack.forEach((seg, idx) => {
      pBar.appendChild(el('span', 'mr-st-path__sep', '/'));
      const isLast = idx === S.explorerState.pathStack.length - 1;
      const sb = el('button', 'mr-st-path__btn', seg);
      sb.type = 'button';
      if (isLast) {
        sb.setAttribute('aria-expanded', String(S.explorerState.treeJumpOpen));
        sb.title = l.jumpToFolder;
      }
      sb.addEventListener('click', () => {
        if (isLast) {
          S.explorerState.treeJumpOpen = !S.explorerState.treeJumpOpen;
        } else {
          S.explorerState.pathStack = S.explorerState.pathStack.slice(0, idx + 1);
          S.explorerState.treeJumpOpen = false;
        }
        S.render(main);
      });
      pBar.appendChild(sb);
    });
    if (S.explorerState.pathStack.length) {
      const upBtn = el('button', 'btn btn-sm btn-outline-secondary ms-auto', l.goUp);
      upBtn.type = 'button';
      upBtn.addEventListener('click', () => {
        S.explorerState.pathStack.pop();
        S.explorerState.treeJumpOpen = false;
        S.render(main);
      });
      pBar.appendChild(upBtn);
    }
    card.appendChild(pBar);
    if (S.explorerState.treeJumpOpen) {
      card.appendChild(buildInlineUnitTree(rootTree, l, main));
    }

    if (!children.length) {
      card.appendChild(el('p', 'text-body-secondary mb-0', l.emptyFolder));
    } else if (S.explorerState.view === 'table') {
      const sortBar = el('div', 'mb-2');
      card.appendChild(sortBar);
      if (window.MovieRecordSorter && typeof window.MovieRecordSorter.render === 'function') {
        window.MovieRecordSorter.render(sortBar, {
          field: S.explorerState.sortField,
          dir: S.explorerState.sortDir,
          dirsFirst: S.explorerState.dirsFirst,
          fields: [
            { value: 'name', label: l.colName },
            { value: 'size', label: l.colSize },
            { value: 'files', label: l.colFiles },
          ],
          onChange: (next) => {
            S.explorerState.sortField = next.field;
            S.explorerState.sortDir = next.dir;
            S.explorerState.dirsFirst = next.dirsFirst;
            S.render(main);
          },
        });
      }
      const sortedRows =
        window.MovieRecordSorter && typeof window.MovieRecordSorter.sortEntries === 'function'
          ? window.MovieRecordSorter.sortEntries(children, {
              field: S.explorerState.sortField,
              dir: S.explorerState.sortDir,
              dirsFirst: S.explorerState.dirsFirst,
            })
          : children;
      const wrap = el('div');
      card.appendChild(wrap);
      window.MovieRecordDataGrid.create(wrap, {
        rows: sortedRows,
        pageSize: 25,
        dirsFirst: S.explorerState.dirsFirst,
        sortKey: S.explorerState.sortField,
        sortDir: S.explorerState.sortDir,
        showSearch: true,
        getRowId: (n) => n.path || n.name,
        labels: { searchPlaceholder: l.searchPlaceholder },
        onRowClick: (row) => {
          if (row.type === 'dir') {
            S.explorerState.pathStack.push(row.name);
            S.explorerState.treeJumpOpen = false;
            S.render(main);
          } else {
            openNodeDrawer(row, l);
          }
        },
        columns: [
          {
            key: 'name',
            label: l.colName,
            render: (n) => {
              const btn = el('button', 'mr-st-name-btn', (n.type === 'dir' ? '▸ ' : '• ') + n.name);
              btn.type = 'button';
              btn.addEventListener('click', (ev) => {
                ev.stopPropagation();
                if (n.type === 'dir') {
                  S.explorerState.pathStack.push(n.name);
                  S.explorerState.treeJumpOpen = false;
                  S.render(main);
                } else {
                  openNodeDrawer(n, l);
                }
              });
              return btn;
            },
          },
          {
            key: 'type',
            label: l.colType,
            sortValue: (n) => {
              const k = getTechnicalFileKind(n, l);
              return k.key === 'dir' ? '0-dir' : k.label;
            },
            render: (n) => {
              const k = getTechnicalFileKind(n, l);
              return el(
                'span',
                'mr-st-pill' + (k.pillClass ? ' ' + k.pillClass : ''),
                k.label,
              );
            },
          },
          {
            key: 'size',
            label: l.colSize,
            align: 'end',
            mono: true,
            sortValue: (n) => Number(n.size) || 0,
            render: (n) => (n.estimated ? '~' : '') + fmtBytes(n.size),
          },
          {
            key: 'files',
            label: l.colFiles,
            align: 'end',
            mono: true,
            sortValue: (n) => Number(n.files) || 1,
            render: (n) => String(n.files || 1),
          },
          {
            key: 'codec',
            label: l.colCodec,
            mono: true,
            sortValue: (n) => (n.meta && (n.meta.videoCodec || n.meta.audioCodec)) || '',
            render: (n) => {
              if (n.type === 'dir') return '—';
              const m = n.meta || {};
              return (
                [m.resolution, m.videoCodec || m.audioCodec].filter(Boolean).join(' · ') || '—'
              );
            },
          },
          {
            key: 'actions',
            label: l.colActions,
            sortable: false,
            render: (n) => {
              const box = el('div', 'd-flex gap-1 align-items-center');
              const eyeBtn = window.MovieRecordIcons.button({
                icon: 'eye',
                label: l.previewItem,
                variant: 'btn-outline-secondary',
                onClick: () => openNodeDrawer(n, l),
              });
              box.appendChild(eyeBtn);
              if (n.type !== 'dir' && isViewableMedia(n)) {
                const detailLink = window.MovieRecordIcons.link({
                  icon: 'externalLink',
                  label: l.viewInViewer,
                  variant: 'btn-outline-primary',
                  href:
                    'viewer-detail.html?item=' +
                    encodeURIComponent(n.id) +
                    '&from=storage.html%3Ftab%3Dexplorer',
                });
                detailLink.addEventListener('click', (ev) => ev.stopPropagation());
                box.appendChild(detailLink);
              }
              const banBtn = window.MovieRecordIcons.button({
                icon: 'ban',
                label: l.excludeItem,
                variant: 'btn-outline-warning',
                onClick: () => excludeNode(n, l, main),
              });
              box.appendChild(banBtn);
              return box;
            },
          },
        ],
      });
    } else if (S.explorerState.view === 'tree') {
      const tCtrl = el('div', 'd-flex flex-wrap align-items-center justify-content-between gap-2');
      const tBtns = el('div', 'd-flex gap-2');
      const expAll = el('button', 'btn btn-sm btn-outline-secondary', l.expandAll);
      expAll.type = 'button';
      expAll.addEventListener('click', () => {
        const walk = (nodes) => {
          nodes.forEach((n) => {
            if (n.type === 'dir') {
              S.explorerState.expanded.add(n.path);
              walk(n.children || []);
            }
          });
        };
        walk(children);
        S.render(main);
      });
      const colAll = el('button', 'btn btn-sm btn-outline-secondary', l.collapseAll);
      colAll.type = 'button';
      colAll.addEventListener('click', () => {
        S.explorerState.expanded.clear();
        S.render(main);
      });
      tBtns.append(expAll, colAll);
      const sortBar = el('div');
      if (window.MovieRecordSorter && typeof window.MovieRecordSorter.render === 'function') {
        window.MovieRecordSorter.render(sortBar, {
          field: S.explorerState.sortField,
          dir: S.explorerState.sortDir,
          dirsFirst: S.explorerState.dirsFirst,
          fields: [
            { value: 'name', label: l.colName },
            { value: 'size', label: l.colSize },
            { value: 'files', label: l.colFiles },
          ],
          onChange: (next) => {
            S.explorerState.sortField = next.field;
            S.explorerState.sortDir = next.dir;
            S.explorerState.dirsFirst = next.dirsFirst;
            S.render(main);
          },
        });
      }
      tCtrl.append(tBtns, sortBar);
      card.appendChild(tCtrl);

      const dgWrap = el('div', 'mr-dg__wrap');
      const tsRoot = el('div', 'mr-st-treesize');

      const tsHead = el('div', 'mr-st-ts-head');
      const makeSortTh = (field, label, alignClass) => {
        const cell = el('div', alignClass || '');
        const btn = el(
          'button',
          'mr-st-ts-sort-btn' + (S.explorerState.sortField === field ? ' is-active' : ''),
          label +
            (S.explorerState.sortField === field
              ? S.explorerState.sortDir === 'asc'
                ? ' ↑'
                : ' ↓'
              : ''),
        );
        btn.type = 'button';
        btn.addEventListener('click', () => {
          if (S.explorerState.sortField === field) {
            S.explorerState.sortDir = S.explorerState.sortDir === 'asc' ? 'desc' : 'asc';
          } else {
            S.explorerState.sortField = field;
            S.explorerState.sortDir = field === 'name' ? 'asc' : 'desc';
          }
          S.render(main);
        });
        cell.appendChild(btn);
        return cell;
      };
      tsHead.append(
        makeSortTh('name', l.colName),
        el('div', '', 'Uso'),
        makeSortTh('size', l.colSize, 'text-end'),
        makeSortTh('files', l.colFiles, 'text-end'),
        el('div', 'text-end', l.colActions),
      );
      tsRoot.appendChild(tsHead);

      const parentTotal = Math.max(1, Number(curNode.size) || 1);

      const renderBranch = (nodes, totalRef, container) => {
        const sorted =
          window.MovieRecordSorter && typeof window.MovieRecordSorter.sortEntries === 'function'
            ? window.MovieRecordSorter.sortEntries(nodes, {
                field: S.explorerState.sortField,
                dir: S.explorerState.sortDir,
                dirsFirst: S.explorerState.dirsFirst,
              })
            : nodes.slice().sort((a, b) => (Number(b.size) || 0) - (Number(a.size) || 0));
        sorted.forEach((n) => {
          const wrap = el('div', 'mr-st-ts-node');
          const row = el('div', 'mr-st-ts-row' + (n.type === 'file' ? ' mr-st-ts-row--file' : ''));
          const nameCell = el('div', 'mr-st-ts-name');
          const isDir = n.type === 'dir' && Array.isArray(n.children) && n.children.length > 0;
          const isOpen = isDir && S.explorerState.expanded.has(n.path);

          if (isDir) {
            const tog = el('button', 'mr-st-ts-toggle', isOpen ? '▾' : '▸');
            tog.type = 'button';
            tog.setAttribute('aria-expanded', String(isOpen));
            tog.addEventListener('click', () => {
              if (isOpen) S.explorerState.expanded.delete(n.path);
              else S.explorerState.expanded.add(n.path);
              S.render(main);
            });
            nameCell.appendChild(tog);
          } else {
            nameCell.appendChild(el('span', 'mr-st-ts-spacer'));
          }

          const lblBtn = el('button', 'mr-st-ts-label', n.name);
          lblBtn.type = 'button';
          lblBtn.addEventListener('click', () => {
            if (isDir) {
              if (isOpen) S.explorerState.expanded.delete(n.path);
              else S.explorerState.expanded.add(n.path);
              S.render(main);
            } else {
              openNodeDrawer(n, l);
            }
          });
          nameCell.appendChild(lblBtn);

          const pct = Math.min(100, Math.round(((Number(n.size) || 0) / totalRef) * 100));
          const barWrap = el('div', 'mr-st-ts-barwrap');
          const track = el('div', 'mr-st-ts-track');
          const fill = el(
            'div',
            'mr-st-ts-fill' +
              (n.mediaType === 'audio'
                ? ' mr-st-ts-fill--audio'
                : pct >= 50
                  ? ' mr-st-ts-fill--heavy'
                  : n.type === 'dir'
                    ? ' mr-st-ts-fill--dir'
                    : ''),
          );
          fill.style.width = Math.max(2, pct) + '%';
          track.appendChild(fill);
          barWrap.append(el('span', 'mr-st-ts-pct', pct + '%'), track);

          const sizeCell = el(
            'span',
            'mr-mono small text-end',
            (n.estimated ? '~' : '') + fmtBytes(n.size),
          );
          const filesCell = el(
            'span',
            'mr-st-ts-files mr-mono small text-body-secondary text-end',
            String(n.files || 1),
          );

          const actCell = el('div', 'd-flex gap-1 justify-content-end');
          actCell.appendChild(
            window.MovieRecordIcons.button({
              icon: 'eye',
              label: l.previewItem,
              variant: 'btn-outline-secondary',
              onClick: () => openNodeDrawer(n, l),
            }),
          );
          if (n.type !== 'dir' && isViewableMedia(n)) {
            const vb = window.MovieRecordIcons.link({
              icon: 'externalLink',
              label: l.viewInViewer,
              variant: 'btn-outline-primary',
              href:
                'viewer-detail.html?item=' +
                encodeURIComponent(n.id) +
                '&from=storage.html%3Ftab%3Dexplorer',
            });
            actCell.appendChild(vb);
          }
          actCell.appendChild(
            window.MovieRecordIcons.button({
              icon: 'ban',
              label: l.excludeItem,
              variant: 'btn-outline-warning',
              onClick: () => excludeNode(n, l, main),
            }),
          );

          row.append(nameCell, barWrap, sizeCell, filesCell, actCell);
          wrap.appendChild(row);

          if (isOpen) {
            const childWrap = el('div', 'mr-st-ts-children');
            renderBranch(n.children, Math.max(1, Number(n.size) || 1), childWrap);
            wrap.appendChild(childWrap);
          }
          container.appendChild(wrap);
        });
      };

      const topSorted =
        window.MovieRecordSorter && typeof window.MovieRecordSorter.sortEntries === 'function'
          ? window.MovieRecordSorter.sortEntries(children, {
              field: S.explorerState.sortField,
              dir: S.explorerState.sortDir,
              dirsFirst: S.explorerState.dirsFirst,
            })
          : children.slice();
      const totalTop = topSorted.length;
      const pageSize = S.explorerState.treePageSize || 25;
      const totalPages = Math.max(1, Math.ceil(totalTop / pageSize));
      if (S.explorerState.treePage > totalPages) S.explorerState.treePage = totalPages;
      if (S.explorerState.treePage < 1) S.explorerState.treePage = 1;
      const startIdx = (S.explorerState.treePage - 1) * pageSize;
      const pagedTop = topSorted.slice(startIdx, startIdx + pageSize);

      renderBranch(pagedTop, parentTotal, tsRoot);
      dgWrap.appendChild(tsRoot);
      card.appendChild(dgWrap);

      const footer = el('div', 'mr-dg__footer');
      const sizeWrap = el('label', 'mr-dg__pagesize');
      sizeWrap.appendChild(document.createTextNode('Filas: '));
      const sizeSel = document.createElement('select');
      sizeSel.className = 'form-select form-select-sm';
      [10, 25, 50, 100].forEach((n) => {
        const o = document.createElement('option');
        o.value = String(n);
        o.textContent = String(n);
        if (pageSize === n) o.selected = true;
        sizeSel.appendChild(o);
      });
      sizeSel.addEventListener('change', () => {
        S.explorerState.treePageSize = Number(sizeSel.value) || 25;
        S.explorerState.treePage = 1;
        S.render(main);
      });
      sizeWrap.appendChild(sizeSel);

      const pager = el('div', 'mr-dg__pager');
      const prevBtn = el('button', 'btn btn-sm btn-outline-secondary', 'Anterior');
      prevBtn.type = 'button';
      prevBtn.disabled = S.explorerState.treePage <= 1;
      prevBtn.addEventListener('click', () => {
        S.explorerState.treePage -= 1;
        S.render(main);
      });
      const info = el(
        'span',
        '',
        'Página ' + S.explorerState.treePage + ' de ' + totalPages + ' (' + totalTop + ')',
      );
      const nextBtn = el('button', 'btn btn-sm btn-outline-secondary', 'Siguiente');
      nextBtn.type = 'button';
      nextBtn.disabled = S.explorerState.treePage >= totalPages;
      nextBtn.addEventListener('click', () => {
        S.explorerState.treePage += 1;
        S.render(main);
      });
      pager.append(prevBtn, info, nextBtn);
      footer.append(sizeWrap, pager);
      card.appendChild(footer);
    } else {
      const sorted = children
        .filter((c) => (Number(c.size) || 0) > 0)
        .slice()
        .sort((a, b) => (Number(b.size) || 0) - (Number(a.size) || 0));
      const total = sorted.reduce((s, it) => s + (Number(it.size) || 0), 0);
      const rects = store().layoutTreemap(sorted, 0, 0, 100, 100, total, []);
      const tm = el('div', 'mr-st-treemap');
      tm.setAttribute('role', 'region');
      tm.setAttribute('aria-label', l.viewHeatmap);

      rects.forEach((r, idx) => {
        const it = r.item;
        const pct = ((Number(it.size) || 0) / Math.max(1, total)) * 100;
        const colorIdx = (idx % 6) + 1;
        const tile = el('button', 'mr-st-tm-tile mr-st-tm-tile--c' + colorIdx);
        tile.type = 'button';
        tile.style.left = r.x + '%';
        tile.style.top = r.y + '%';
        tile.style.width = r.w + '%';
        tile.style.height = r.h + '%';
        tile.title =
          it.name +
          ' — ' +
          (it.estimated ? '~' : '') +
          fmtBytes(it.size) +
          ' (' +
          pct.toFixed(1) +
          '%, ' +
          (it.files || 1) +
          ' ' +
          l.filesLbl +
          ')';

        if (r.w >= 11 && r.h >= 12) {
          tile.appendChild(el('span', 'mr-st-tm-tile__name', it.name));
        }
        if (r.w >= 14 && r.h >= 20) {
          tile.appendChild(
            el(
              'span',
              'mr-st-tm-tile__meta',
              (it.estimated ? '~' : '') + fmtBytes(it.size) + ' · ' + pct.toFixed(1) + '%',
            ),
          );
        }

        tile.addEventListener('click', () => {
          if (it.type === 'dir') {
            S.explorerState.pathStack.push(it.name);
            S.render(main);
          } else {
            openNodeDrawer(it, l);
          }
        });
        tm.appendChild(tile);
      });
      card.appendChild(tm);
    }

    return card;
  }

  /* ---------------- Hub Tab 3: Global Rules (mr.proto.globalRules) ---------------- */


  S.getActiveTreeNode = getActiveTreeNode;
  S.openNodeDrawer = openNodeDrawer;
  S.excludeNode = excludeNode;
  S.buildInlineUnitTree = buildInlineUnitTree;
  S.isViewableMedia = isViewableMedia;
  S.renderExplorerTab = renderExplorerTab;
})();
