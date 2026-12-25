(function () {
  'use strict';

  var P = window.MovieRecordThemeStudioPresets;
  var I18N = window.MovieRecordThemeStudioI18n;

  function esc(val) {
    return String(val == null ? '' : val)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function cloneObj(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function slugify(name) {
    return (
      String(name || 'custom')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '') || 'custom'
    );
  }

  function loadCustomThemes() {
    try {
      var raw = localStorage.getItem(P.STORAGE_KEY);
      if (!raw) return [];
      var parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch (err) {
      return [];
    }
  }

  function saveCustomThemes(list) {
    try {
      localStorage.setItem(P.STORAGE_KEY, JSON.stringify(list));
    } catch (err) {}
  }

  function showToast(msg) {
    var existing = document.querySelector('.mr-ts-toast');
    if (existing) existing.remove();
    var el = document.createElement('div');
    el.className = 'mr-ts-toast';
    el.setAttribute('role', 'status');
    el.textContent = msg;
    document.body.appendChild(el);
    setTimeout(function () {
      el.remove();
    }, 2400);
  }

  function applyCustomStyleTag(themeObj) {
    var styleId = 'mr-custom-theme-style';
    var styleEl = document.getElementById(styleId);
    if (!styleEl) {
      styleEl = document.createElement('style');
      styleEl.id = styleId;
      document.head.appendChild(styleEl);
    }
    var lines = [];
    P.TOKEN_KEYS.forEach(function (k) {
      if (themeObj.tokens && themeObj.tokens[k]) {
        lines.push('  ' + k + ': ' + themeObj.tokens[k] + ';');
      }
    });
    if (themeObj.colorScheme) {
      lines.push('  color-scheme: ' + themeObj.colorScheme + ';');
    }
    var selector = ":root[data-theme='custom:" + themeObj.id + "']";
    styleEl.textContent = selector + ' {\n' + lines.join('\n') + '\n}';
  }

  function buildCssExport(draft) {
    var id = slugify(draft.name);
    var lines = [
      '/* MovieRecord Theme Studio export: ' + draft.name + ' */',
      ":root[data-theme='custom:" + id + "'] {",
      '  color-scheme: ' + draft.colorScheme + ';',
    ];
    P.TOKEN_KEYS.forEach(function (k) {
      lines.push('  ' + k + ': ' + draft.tokens[k] + ';');
    });
    lines.push('  --mr-radius-md: ' + draft.personality.radius + ';');
    lines.push('  --mr-heading-font: ' + P.fontStack(draft.personality.headingFont) + ';');
    lines.push('}');
    return lines.join('\n');
  }

  function downloadFile(filename, content, mime) {
    try {
      var blob = new Blob([content], { type: mime });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(function () {
        URL.revokeObjectURL(url);
      }, 1000);
    } catch (err) {}
  }

  function previewStyleVars(draft) {
    var t = draft.tokens;
    var p = draft.personality;
    return [
      '--pv-bg:' + t['--mr-bg'],
      '--pv-surface:' + t['--mr-surface'],
      '--pv-surface-raised:' + t['--mr-surface-raised'],
      '--pv-sidebar-bg:' + t['--mr-sidebar-bg'],
      '--pv-header-bg:' + t['--mr-header-bg'],
      '--pv-text:' + t['--mr-text'],
      '--pv-text-muted:' + t['--mr-text-muted'],
      '--pv-accent:' + t['--mr-accent'],
      '--pv-accent-secondary:' + t['--mr-accent-secondary'],
      '--pv-success:' + t['--mr-success'],
      '--pv-warn:' + t['--mr-warn'],
      '--pv-error:' + t['--mr-error'],
      '--pv-border:' + t['--mr-border'],
      '--pv-radius:' + p.radius,
      '--pv-heading-font:' + P.fontStack(p.headingFont),
      '--pv-shadow:' + P.elevationShadow(p.elevation),
    ].join(';');
  }

  function renderThemeCard(theme, opts, s) {
    var t = theme.tokens || {};
    var p = theme.personality || {
      headingFont: 'sans',
      radius: '8px',
      elevation: 'soft',
      atmosphere: 'clean',
    };
    var swatchKeys = [
      '--mr-bg',
      '--mr-surface',
      '--mr-surface-raised',
      '--mr-accent',
      '--mr-accent-secondary',
      '--mr-success',
    ];
    var activeClass = opts.isActive ? ' mr-ts-card--active' : '';
    var badge = opts.isCustom
      ? '<span class="badge bg-info text-dark">' + esc(s.badgeCustom) + '</span>'
      : '<span class="badge bg-secondary">' + esc(s.badgeBuiltIn) + '</span>';
    if (opts.isActive) {
      badge += ' <span class="badge bg-success">' + esc(s.badgeActive) + '</span>';
    }

    return (
      '<article class="mr-ts-card' +
      activeClass +
      '">' +
      '<div class="mr-ts-card__head">' +
      '<h3 class="mr-ts-card__name">' +
      esc(theme.name) +
      '</h3>' +
      '<div>' +
      badge +
      '</div>' +
      '</div>' +
      '<div class="mr-ts-swatches">' +
      swatchKeys
        .map(function (k) {
          return (
            '<div class="mr-ts-swatch" title="' +
            esc(k + ': ' + (t[k] || '')) +
            '" style="background:' +
            esc(t[k] || '#000') +
            ';"></div>'
          );
        })
        .join('') +
      '</div>' +
      '<div class="mr-ts-mini" style="background:' +
      esc(t['--mr-bg']) +
      ';border-color:' +
      esc(t['--mr-border']) +
      ';color:' +
      esc(t['--mr-text']) +
      ';border-radius:' +
      esc(p.radius) +
      ';">' +
      '<div class="mr-ts-mini__heading" style="font-family:' +
      esc(P.fontStack(p.headingFont)) +
      ';">' +
      esc(s.headingSample) +
      '</div>' +
      '<div style="font-size:0.75rem;color:' +
      esc(t['--mr-text-muted']) +
      ';">' +
      esc(theme.colorScheme) +
      ' · ' +
      esc(p.radius) +
      ' · ' +
      esc(p.elevation) +
      '</div>' +
      '<div class="mr-ts-mini__bar" style="background:' +
      esc(t['--mr-accent']) +
      ';"></div>' +
      '</div>' +
      '<div class="mr-ts-card__actions">' +
      '<button type="button" class="btn btn-sm btn-primary" data-ts-apply="' +
      esc(opts.applyId) +
      '">' +
      esc(s.btnApply) +
      '</button>' +
      '<button type="button" class="btn btn-sm btn-outline-secondary" data-ts-clone="' +
      esc(opts.applyId) +
      '">' +
      esc(s.btnCloneEdit) +
      '</button>' +
      (opts.isCustom
        ? '<button type="button" class="btn btn-sm btn-outline-danger ms-auto" data-ts-delete="' +
          esc(theme.id) +
          '">' +
          esc(s.btnDelete) +
          '</button>'
        : '') +
      '</div>' +
      '</article>'
    );
  }

  function renderPreview(draft, s) {
    var atmClass = draft.personality.atmosphere === 'grid' ? ' mr-ts-preview-shell--grid' : '';
    var t = draft.tokens;
    return (
      '<section class="mr-ts-panel">' +
      '<div>' +
      '<h2 class="mr-ts-section-title mb-1">' +
      esc(s.previewTitle) +
      '</h2>' +
      '<p class="small text-secondary mb-0">' +
      esc(s.previewSub) +
      '</p>' +
      '</div>' +
      '<div id="mr-ts-preview-shell" class="mr-ts-preview-shell' +
      atmClass +
      '" style="' +
      esc(previewStyleVars(draft)) +
      '">' +
      '<div class="mr-ts-pv-header">' +
      '<span class="mr-ts-pv-brand">MovieRecord</span>' +
      '<span class="mr-ts-pv-badge" style="background:' +
      esc(t['--mr-accent-secondary']) +
      ';">' +
      esc(draft.name || s.defaultCustomName) +
      '</span>' +
      '</div>' +
      '<div class="mr-ts-pv-body">' +
      '<aside class="mr-ts-pv-sidebar">' +
      '<div class="mr-ts-pv-nav-item mr-ts-pv-nav-item--active">Dashboard</div>' +
      '<div class="mr-ts-pv-nav-item">Catalog</div>' +
      '<div class="mr-ts-pv-nav-item">Review Queue</div>' +
      '<div class="mr-ts-pv-nav-item">Settings</div>' +
      '</aside>' +
      '<div class="mr-ts-pv-main">' +
      '<div class="mr-ts-pv-kpis">' +
      '<div class="mr-ts-pv-card">' +
      '<div class="mr-ts-pv-kpi-label">' +
      esc(s.previewKpi1Label) +
      '</div>' +
      '<div class="mr-ts-pv-kpi-val">1,284</div>' +
      '</div>' +
      '<div class="mr-ts-pv-card mr-ts-pv-card--raised">' +
      '<div class="mr-ts-pv-kpi-label">' +
      esc(s.previewKpi2Label) +
      '</div>' +
      '<div class="mr-ts-pv-kpi-val">19</div>' +
      '</div>' +
      '</div>' +
      '<div class="mr-ts-pv-row">' +
      '<button type="button" class="mr-ts-pv-btn" style="background:var(--pv-accent);color:#fff;">' +
      esc(s.previewBtnPrimary) +
      '</button>' +
      '<button type="button" class="mr-ts-pv-btn" style="background:var(--pv-surface-raised);color:var(--pv-text);border-color:var(--pv-border);">' +
      esc(s.previewBtnSecondary) +
      '</button>' +
      '<button type="button" class="mr-ts-pv-btn" style="background:transparent;color:var(--pv-accent);border-color:var(--pv-accent);">' +
      esc(s.previewBtnOutline) +
      '</button>' +
      '</div>' +
      '<div class="row g-2">' +
      '<div class="col-sm-7">' +
      '<label class="form-label small mb-1" style="color:var(--pv-text-muted);">' +
      esc(s.previewInputLabel) +
      '</label>' +
      '<input type="text" class="form-control form-control-sm" placeholder="' +
      esc(s.previewInputPlaceholder) +
      '" style="background:var(--pv-surface-raised);color:var(--pv-text);border-color:var(--pv-border);" />' +
      '</div>' +
      '<div class="col-sm-5">' +
      '<label class="form-label small mb-1" style="color:var(--pv-text-muted);">' +
      esc(s.previewSelectLabel) +
      '</label>' +
      '<select class="form-select form-select-sm" style="background:var(--pv-surface-raised);color:var(--pv-text);border-color:var(--pv-border);">' +
      '<option>' +
      esc(s.previewOptAll) +
      '</option>' +
      '<option>' +
      esc(s.previewOptReady) +
      '</option>' +
      '<option>' +
      esc(s.previewOptReview) +
      '</option>' +
      '</select>' +
      '</div>' +
      '</div>' +
      '<div class="mr-ts-pv-row">' +
      '<span class="mr-ts-pv-badge" style="background:var(--pv-success);">' +
      esc(s.previewBadgeOk) +
      '</span>' +
      '<span class="mr-ts-pv-badge" style="background:var(--pv-warn);color:#111;">' +
      esc(s.previewBadgeWarn) +
      '</span>' +
      '<span class="mr-ts-pv-badge" style="background:var(--pv-error);">' +
      esc(s.previewBadgeErr) +
      '</span>' +
      '</div>' +
      '<div class="mr-ts-pv-card p-2">' +
      '<table class="mr-ts-pv-table">' +
      '<thead><tr><th>' +
      esc(s.previewTableColTitle) +
      '</th><th>' +
      esc(s.previewTableColFormat) +
      '</th><th>' +
      esc(s.previewTableColStatus) +
      '</th></tr></thead>' +
      '<tbody><tr><td>' +
      esc(s.previewTableSample) +
      '</td><td>4K · MKV</td><td><span class="mr-ts-pv-badge" style="background:var(--pv-success);">' +
      esc(s.previewBadgeOk) +
      '</span></td></tr></tbody>' +
      '</table>' +
      '</div>' +
      '<div class="mr-ts-pv-alert">' +
      esc(s.previewAlert) +
      '</div>' +
      '</div></div></div></section>'
    );
  }

  async function boot() {
    var shell = window.MovieRecordShell;
    var res = await shell.mountShell({ page: 'theme-studio' });
    var main = res.main;
    var prefs = shell.prefs.get();
    var lang = prefs.language || 'es';
    var s = I18N.get(lang);

    if (typeof shell.setBreadcrumb === 'function') {
      shell.setBreadcrumb([s.bcHome, s.bcDesignSystem, s.bcThemeStudio]);
    }

    var state = {
      tab: 'gallery', // 'gallery' | 'editor'
      basePresetId: 'dark',
      customThemes: loadCustomThemes(),
      draft: cloneObj(P.byId('dark')),
    };
    state.draft.name = s.defaultCustomName;

    function updatePreviewOnly() {
      var pv = document.getElementById('mr-ts-preview-shell');
      if (!pv) return;
      pv.setAttribute('style', previewStyleVars(state.draft));
      pv.classList.toggle(
        'mr-ts-preview-shell--grid',
        state.draft.personality.atmosphere === 'grid',
      );
    }

    function render() {
      var activeTheme = shell.prefs.get().theme || 'dark';
      var html =
        '<div class="mr-ts-page">' +
        '<header class="mr-ts-head">' +
        '<div>' +
        '<h1 class="mr-ts-title">' +
        esc(s.pageTitle) +
        '</h1>' +
        '<p class="mr-ts-sub">' +
        esc(s.pageSub) +
        '</p>' +
        '</div>' +
        '</header>' +
        '<div class="mr-ts-tabs" role="tablist">' +
        '<button type="button" class="btn btn-sm ' +
        (state.tab === 'gallery' ? 'btn-primary' : 'btn-outline-secondary') +
        '" data-ts-tab="gallery" role="tab" aria-selected="' +
        (state.tab === 'gallery') +
        '">' +
        esc(s.tabGallery) +
        '</button>' +
        '<button type="button" class="btn btn-sm ' +
        (state.tab === 'editor' ? 'btn-primary' : 'btn-outline-secondary') +
        '" data-ts-tab="editor" role="tab" aria-selected="' +
        (state.tab === 'editor') +
        '">' +
        esc(s.tabEditor) +
        '</button>' +
        '</div>';

      if (state.tab === 'gallery') {
        html +=
          '<section>' +
          '<h2 class="mr-ts-section-title">' +
          esc(s.galleryBuiltInTitle) +
          '</h2>' +
          '<div class="mr-ts-grid">' +
          P.PRESETS.map(function (preset) {
            return renderThemeCard(
              preset,
              { applyId: preset.id, isCustom: false, isActive: activeTheme === preset.id },
              s,
            );
          }).join('') +
          '</div></section>' +
          '<section>' +
          '<h2 class="mr-ts-section-title">' +
          esc(s.galleryCustomTitle) +
          ' (' +
          state.customThemes.length +
          ')</h2>';
        if (state.customThemes.length === 0) {
          html += '<p class="small text-secondary mb-0">' + esc(s.galleryCustomEmpty) + '</p>';
        } else {
          html +=
            '<div class="mr-ts-grid">' +
            state.customThemes
              .map(function (ct) {
                return renderThemeCard(
                  ct,
                  {
                    applyId: 'custom:' + ct.id,
                    isCustom: true,
                    isActive: activeTheme === 'custom:' + ct.id,
                  },
                  s,
                );
              })
              .join('') +
            '</div>';
        }
        html += '</section>';
      } else {
        var d = state.draft;
        html +=
          '<div class="mr-ts-editor">' +
          '<section class="mr-ts-panel">' +
          '<h2 class="mr-ts-section-title mb-0">' +
          esc(s.editorControlsTitle) +
          '</h2>' +
          '<div class="row g-2">' +
          '<div class="col-12">' +
          '<label class="form-label small mb-1" for="ts-base-preset">' +
          esc(s.labelBasePreset) +
          '</label>' +
          '<select id="ts-base-preset" class="form-select form-select-sm">' +
          P.PRESETS.map(function (preset) {
            return (
              '<option value="' +
              esc(preset.id) +
              '"' +
              (state.basePresetId === preset.id ? ' selected' : '') +
              '>' +
              esc(preset.name) +
              '</option>'
            );
          }).join('') +
          '</select>' +
          '</div>' +
          '<div class="col-sm-7">' +
          '<label class="form-label small mb-1" for="ts-theme-name">' +
          esc(s.labelThemeName) +
          '</label>' +
          '<input id="ts-theme-name" type="text" class="form-control form-control-sm" value="' +
          esc(d.name) +
          '" />' +
          '</div>' +
          '<div class="col-sm-5">' +
          '<label class="form-label small mb-1" for="ts-color-scheme">' +
          esc(s.labelColorScheme) +
          '</label>' +
          '<select id="ts-color-scheme" class="form-select form-select-sm">' +
          '<option value="dark"' +
          (d.colorScheme === 'dark' ? ' selected' : '') +
          '>' +
          esc(s.schemeDark) +
          '</option>' +
          '<option value="light"' +
          (d.colorScheme === 'light' ? ' selected' : '') +
          '>' +
          esc(s.schemeLight) +
          '</option>' +
          '</select>' +
          '</div>' +
          '</div>' +
          '<div>' +
          '<h3 class="mr-ts-section-title mt-1">' +
          esc(s.sectionTokens) +
          '</h3>' +
          '<div class="mr-ts-token-list">' +
          P.TOKEN_KEYS.map(function (k) {
            var val = d.tokens[k] || '#000000';
            return (
              '<div class="mr-ts-token-row">' +
              '<label for="ts-col-' +
              esc(k) +
              '">' +
              esc(k) +
              '</label>' +
              '<input id="ts-col-' +
              esc(k) +
              '" type="color" value="' +
              esc(val) +
              '" data-ts-color="' +
              esc(k) +
              '" />' +
              '<input type="text" class="form-control form-control-sm mr-mono" value="' +
              esc(val) +
              '" data-ts-hex="' +
              esc(k) +
              '" />' +
              '</div>'
            );
          }).join('') +
          '</div></div>' +
          '<div>' +
          '<h3 class="mr-ts-section-title mt-1">' +
          esc(s.sectionPersonality) +
          '</h3>' +
          '<div class="row g-2">' +
          '<div class="col-6">' +
          '<label class="form-label small mb-1" for="ts-font">' +
          esc(s.labelHeadingFont) +
          '</label>' +
          '<select id="ts-font" class="form-select form-select-sm">' +
          '<option value="sans"' +
          (d.personality.headingFont === 'sans' ? ' selected' : '') +
          '>' +
          esc(s.fontSans) +
          '</option>' +
          '<option value="serif"' +
          (d.personality.headingFont === 'serif' ? ' selected' : '') +
          '>' +
          esc(s.fontSerif) +
          '</option>' +
          '<option value="stencil"' +
          (d.personality.headingFont === 'stencil' ? ' selected' : '') +
          '>' +
          esc(s.fontStencil) +
          '</option>' +
          '<option value="mono"' +
          (d.personality.headingFont === 'mono' ? ' selected' : '') +
          '>' +
          esc(s.fontMono) +
          '</option>' +
          '</select>' +
          '</div>' +
          '<div class="col-6">' +
          '<label class="form-label small mb-1" for="ts-radius">' +
          esc(s.labelRadius) +
          '</label>' +
          '<select id="ts-radius" class="form-select form-select-sm">' +
          ['0px', '4px', '8px', '10px', '12px', '16px']
            .map(function (r) {
              return (
                '<option value="' +
                r +
                '"' +
                (d.personality.radius === r ? ' selected' : '') +
                '>' +
                r +
                '</option>'
              );
            })
            .join('') +
          '</select>' +
          '</div>' +
          '<div class="col-6">' +
          '<label class="form-label small mb-1" for="ts-elev">' +
          esc(s.labelElevation) +
          '</label>' +
          '<select id="ts-elev" class="form-select form-select-sm">' +
          '<option value="flat"' +
          (d.personality.elevation === 'flat' ? ' selected' : '') +
          '>' +
          esc(s.elevFlat) +
          '</option>' +
          '<option value="soft"' +
          (d.personality.elevation === 'soft' ? ' selected' : '') +
          '>' +
          esc(s.elevSoft) +
          '</option>' +
          '<option value="elevated"' +
          (d.personality.elevation === 'elevated' ? ' selected' : '') +
          '>' +
          esc(s.elevElevated) +
          '</option>' +
          '</select>' +
          '</div>' +
          '<div class="col-6">' +
          '<label class="form-label small mb-1" for="ts-atm">' +
          esc(s.labelAtmosphere) +
          '</label>' +
          '<select id="ts-atm" class="form-select form-select-sm">' +
          '<option value="clean"' +
          (d.personality.atmosphere === 'clean' ? ' selected' : '') +
          '>' +
          esc(s.atmClean) +
          '</option>' +
          '<option value="grid"' +
          (d.personality.atmosphere === 'grid' ? ' selected' : '') +
          '>' +
          esc(s.atmMovieRecord) +
          '</option>' +
          '</select>' +
          '</div>' +
          '</div></div>' +
          '<div class="mr-ts-actions">' +
          '<button type="button" class="btn btn-sm btn-primary" data-ts-save>' +
          esc(s.btnSaveApply) +
          '</button>' +
          '<button type="button" class="btn btn-sm btn-outline-secondary" data-ts-export>' +
          esc(s.btnExportCss) +
          '</button>' +
          '<button type="button" class="btn btn-sm btn-outline-secondary" data-ts-import>' +
          esc(s.btnImportJson) +
          '</button>' +
          '<button type="button" class="btn btn-sm btn-outline-danger ms-auto" data-ts-reset>' +
          esc(s.btnReset) +
          '</button>' +
          '<input id="ts-import-file" type="file" accept="application/json,.json" hidden />' +
          '</div>' +
          '</section>' +
          renderPreview(d, s) +
          '</div>';
      }

      html += '</div>';
      main.innerHTML = html;
      bind();
    }

    function findByApplyId(applyId) {
      if (applyId.indexOf('custom:') === 0) {
        var cid = applyId.slice(7);
        for (var i = 0; i < state.customThemes.length; i++) {
          if (state.customThemes[i].id === cid) return state.customThemes[i];
        }
      }
      return P.byId(applyId);
    }

    function bind() {
      main.querySelectorAll('[data-ts-tab]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          state.tab = btn.getAttribute('data-ts-tab');
          render();
        });
      });

      main.querySelectorAll('[data-ts-apply]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var id = btn.getAttribute('data-ts-apply');
          if (id.indexOf('custom:') === 0) {
            var found = findByApplyId(id);
            if (found) applyCustomStyleTag(found);
          }
          shell.prefs.set({ theme: id });
          showToast(s.toastApplied);
          render();
        });
      });

      main.querySelectorAll('[data-ts-clone]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var id = btn.getAttribute('data-ts-clone');
          var src = findByApplyId(id);
          state.basePresetId = id.indexOf('custom:') === 0 ? 'dark' : id;
          state.draft = cloneObj(src);
          state.draft.name = src.name + ' Copy';
          state.tab = 'editor';
          render();
        });
      });

      main.querySelectorAll('[data-ts-delete]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var cid = btn.getAttribute('data-ts-delete');
          if (!window.confirm(s.confirmDelete)) return;
          state.customThemes = state.customThemes.filter(function (c) {
            return c.id !== cid;
          });
          saveCustomThemes(state.customThemes);
          showToast(s.toastDeleted);
          render();
        });
      });

      if (state.tab !== 'editor') return;

      var baseSel = document.getElementById('ts-base-preset');
      if (baseSel) {
        baseSel.addEventListener('change', function () {
          state.basePresetId = baseSel.value;
          var currentName = state.draft.name;
          state.draft = cloneObj(P.byId(baseSel.value));
          state.draft.name = currentName;
          render();
        });
      }

      var nameEl = document.getElementById('ts-theme-name');
      if (nameEl) {
        nameEl.addEventListener('input', function () {
          state.draft.name = nameEl.value;
        });
      }

      var schemeEl = document.getElementById('ts-color-scheme');
      if (schemeEl) {
        schemeEl.addEventListener('change', function () {
          state.draft.colorScheme = schemeEl.value;
          updatePreviewOnly();
        });
      }

      main.querySelectorAll('[data-ts-color]').forEach(function (input) {
        input.addEventListener('input', function () {
          var k = input.getAttribute('data-ts-color');
          state.draft.tokens[k] = input.value;
          var hex = main.querySelector('[data-ts-hex="' + k + '"]');
          if (hex) hex.value = input.value;
          updatePreviewOnly();
        });
      });

      main.querySelectorAll('[data-ts-hex]').forEach(function (input) {
        input.addEventListener('change', function () {
          var k = input.getAttribute('data-ts-hex');
          var val = input.value.trim();
          if (/^#[0-9a-fA-F]{6}$/.test(val)) {
            state.draft.tokens[k] = val;
            var col = main.querySelector('[data-ts-color="' + k + '"]');
            if (col) col.value = val;
            updatePreviewOnly();
          }
        });
      });

      var fontEl = document.getElementById('ts-font');
      if (fontEl) {
        fontEl.addEventListener('change', function () {
          state.draft.personality.headingFont = fontEl.value;
          updatePreviewOnly();
        });
      }
      var radiusEl = document.getElementById('ts-radius');
      if (radiusEl) {
        radiusEl.addEventListener('change', function () {
          state.draft.personality.radius = radiusEl.value;
          updatePreviewOnly();
        });
      }
      var elevEl = document.getElementById('ts-elev');
      if (elevEl) {
        elevEl.addEventListener('change', function () {
          state.draft.personality.elevation = elevEl.value;
          updatePreviewOnly();
        });
      }
      var atmEl = document.getElementById('ts-atm');
      if (atmEl) {
        atmEl.addEventListener('change', function () {
          state.draft.personality.atmosphere = atmEl.value;
          updatePreviewOnly();
        });
      }

      var saveBtn = main.querySelector('[data-ts-save]');
      if (saveBtn) {
        saveBtn.addEventListener('click', function () {
          var id = slugify(state.draft.name || s.defaultCustomName);
          var entry = cloneObj(state.draft);
          entry.id = id;
          entry.name = (state.draft.name || s.defaultCustomName).trim();
          state.customThemes = state.customThemes.filter(function (c) {
            return c.id !== id;
          });
          state.customThemes.push(entry);
          saveCustomThemes(state.customThemes);
          applyCustomStyleTag(entry);
          shell.prefs.set({ theme: 'custom:' + id });
          showToast(s.toastSaved);
        });
      }

      var exportBtn = main.querySelector('[data-ts-export]');
      if (exportBtn) {
        exportBtn.addEventListener('click', function () {
          var css = buildCssExport(state.draft);
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(css).catch(function () {});
          }
          downloadFile('movierecord-theme-' + slugify(state.draft.name) + '.css', css, 'text/css');
          showToast(s.toastExported);
        });
      }

      var importBtn = main.querySelector('[data-ts-import]');
      var importFile = document.getElementById('ts-import-file');
      if (importBtn && importFile) {
        importBtn.addEventListener('click', function () {
          importFile.click();
        });
        importFile.addEventListener('change', function () {
          var file = importFile.files && importFile.files[0];
          if (!file) return;
          var reader = new FileReader();
          reader.onload = function () {
            try {
              var parsed = JSON.parse(String(reader.result));
              if (!parsed || typeof parsed !== 'object' || !parsed.tokens) {
                throw new Error('Invalid theme');
              }
              state.draft = Object.assign(cloneObj(P.byId('dark')), parsed);
              showToast(s.toastImported);
              render();
            } catch (err) {
              showToast(s.toastImportError);
            }
          };
          reader.readAsText(file);
        });
      }

      var resetBtn = main.querySelector('[data-ts-reset]');
      if (resetBtn) {
        resetBtn.addEventListener('click', function () {
          var name = state.draft.name;
          state.draft = cloneObj(P.byId(state.basePresetId));
          state.draft.name = name;
          showToast(s.toastReset);
          render();
        });
      }
    }

    render();
  }

  document.addEventListener('DOMContentLoaded', boot);
})();
