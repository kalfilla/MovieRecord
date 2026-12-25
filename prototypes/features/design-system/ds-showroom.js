(function () {
  'use strict';
  var NS = (window.__MR_DS__ = window.__MR_DS__ || {});
  var THEMES = NS.THEMES;
  var STRINGS = NS.STRINGS;
  var FAMILIES = NS.FAMILIES;

  var localState = {
    search: '',
    codeTab: 'preview', // 'preview' | 'html' | 'js'
    simState: 'data',
    progressPct: 62,
    selectClearable: 'hevc',
    selectFilterQuery: '',
    selectFilterValue: 'mkv',
    activeTabDemo: 'overview',
    pageDemo: 1,
    ratingDemo: 4,
    knobDemo: 68,
    folderDemo: '/synthetic/movies',
    pickSrc: ['HDR10', 'Dolby Vision', 'Atmos'],
    pickDst: ['HEVC 10-bit'],
    tripleConfirmCount: 0,
  };

  var USAGE_COPY = {
    selects: {
      es: 'Usa selectores simples para elegir un único valor de un catálogo cerrado. Activa clearable cuando el filtro sea opcional, usa tamaño sm en barras de herramientas y md en formularios principales.',
      en: 'Use single selects to pick one value from a closed catalog. Enable clearable when the filter is optional, use sm in toolbars and md in primary forms.',
      ca: 'Usa selectors simples per triar un únic valor d’un catàleg tancat. Activa clearable quan el filtre sigui opcional, usa mida sm en barres d’eines i md en formularis principals.',
    },
    'multi-select': {
      es: 'MultiSelect (MovieRecordMultiSelect) restringe la selección estrictamente a las opciones provistas y nunca crea nuevos valores. Usa maxSelectedLabels para evitar desbordamientos en tablas y barras de filtros.',
      en: 'MultiSelect (MovieRecordMultiSelect) strictly selects from provided options and never creates new values. Use maxSelectedLabels to keep toolbars and tables compact.',
      ca: 'MultiSelect (MovieRecordMultiSelect) restringeix la selecció estrictament a les opcions proporcionades i mai crea nous valors. Usa maxSelectedLabels per evitar desbordaments.',
    },
    'tag-picker': {
      es: 'InputTags / Tag Picker muestra chips removibles con un botón compacto «+». Usa allowCreate: false para taxonomías cerradas, allowCreate: true para etiquetas libres y masterName cuando añadir un valor requiera confirmación en el maestro global.',
      en: 'InputTags / Tag Picker displays removable chips with a compact "+" button. Use allowCreate: false for closed taxonomies, allowCreate: true for free tags, and masterName when new values require global master confirmation.',
      ca: 'InputTags / Tag Picker mostra xips removibles amb un botó compacte «+». Usa allowCreate: false per a taxonomies tancades, allowCreate: true per a etiquetes lliures i masterName quan afegir un valor requereixi confirmació.',
    },
  };

  function esc(val) {
    return String(val == null ? '' : val)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function langOf(ctx) {
    var l = (ctx && ctx.state && ctx.state.language) || 'es';
    return STRINGS[l] ? l : 'es';
  }

  function S(ctx) {
    return STRINGS[langOf(ctx)];
  }

  function findItem(slug) {
    for (var i = 0; i < FAMILIES.length; i++) {
      var fam = FAMILIES[i];
      for (var j = 0; j < fam.items.length; j++) {
        if (fam.items[j].slug === slug) {
          return { family: fam, item: fam.items[j] };
        }
      }
    }
    return null;
  }

  function activeSlug() {
    var h = (window.location.hash || '').replace(/^#/, '').trim();
    if (!h || h === 'overview') return 'overview';
    return findItem(h) ? h : 'overview';
  }

  function syncBreadcrumb(ctx, slug) {
    if (!window.MovieRecordShell || typeof window.MovieRecordShell.setBreadcrumb !== 'function') {
      return;
    }
    var s = S(ctx);
    var l = langOf(ctx);
    if (slug === 'overview') {
      window.MovieRecordShell.setBreadcrumb([s.bcRoot, s.overview]);
      return;
    }
    var found = findItem(slug);
    if (found) {
      window.MovieRecordShell.setBreadcrumb([
        s.bcRoot,
        found.family.label[l] || found.family.label.es,
        found.item.title,
      ]);
    }
  }

  function statusBadge(ctx, status) {
    var s = S(ctx);
    if (status === 'live')
      return '<span class="badge bg-info text-dark">' + esc(s.statusLive) + '</span>';
    if (status === 'proto')
      return '<span class="badge bg-warning text-dark">' + esc(s.statusProto) + '</span>';
    return '<span class="badge bg-success">' + esc(s.statusStable) + '</span>';
  }

  function copyText(text, btn, ctx) {
    var s = S(ctx);
    var done = function () {
      if (!btn) return;
      var orig = btn.getAttribute('data-orig-label') || btn.textContent;
      btn.setAttribute('data-orig-label', orig);
      btn.textContent = s.copied;
      setTimeout(function () {
        btn.textContent = orig;
      }, 1200);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, done);
    } else {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand('copy');
      } catch (err) {}
      document.body.removeChild(ta);
      done();
    }
  }

  /* Builds live HTML + code snippet + JS API + Props table for every component slug. */
  function buildComponentSpec(slug, ctx) {
    var s = S(ctx);
    var currentTheme = (ctx && ctx.state && ctx.state.theme) || 'dark';
    var html = '';
    var codeHtml = '';
    var jsApi = '';
    var props = [];

    switch (slug) {
      case 'glitch-logo':
        html =
          '<div class="d-grid gap-3">' +
          '<div id="ds-glitch-stage" class="p-3 border rounded-2 d-flex align-items-center justify-content-center" style="min-height:96px;background:var(--mr-surface-raised);"></div>' +
          '<div class="d-flex flex-wrap gap-2">' +
          ['rgb-split', 'text-scramble', 'crt-scanlines', 'vhs-skew', 'hologram-drift']
            .map(function (fx) {
              return (
                '<button type="button" class="btn btn-sm btn-outline-primary" data-ds-glitch-fx="' +
                fx +
                '">' +
                esc(fx) +
                '</button>'
              );
            })
            .join('') +
          '</div></div>';
        jsApi = "window.MovieRecordLogoGlitch.mount(el, { variant: 'hero', effect: 'rgb-split' });";
        props = [
          [
            'variant',
            'Prop',
            "'header' | 'hero'",
            "'hero'",
            'Controls logo scale and glow calibration.',
          ],
          [
            'effect',
            'Prop',
            'string (20 effect IDs)',
            "'character-swap'",
            'Triggers a specific MovieRecord glitch animation.',
          ],
        ];
        break;

      case 'palette':
        html =
          '<div class="d-grid gap-3">' +
          '<div class="d-flex flex-wrap align-items-center justify-content-between gap-2">' +
          '<p class="small text-secondary mb-0">' +
          esc(s.themeSwitcher) +
          '</p>' +
          '<a class="btn btn-sm btn-primary" href="theme-studio.html">' +
          esc(s.openThemeStudio) +
          '</a>' +
          '</div>' +
          '<div class="mr-ds-theme-grid">' +
          THEMES.map(function (t) {
            return (
              '<button type="button" class="mr-ds-theme-btn" data-ds-set-theme="' +
              esc(t.id) +
              '" aria-pressed="' +
              (currentTheme === t.id) +
              '">' +
              '<span>' +
              esc(t.label) +
              '</span><span>' +
              (currentTheme === t.id ? '●' : '○') +
              '</span></button>'
            );
          }).join('') +
          '</div>' +
          '<div class="mr-ds-swatches">' +
          [
            ['--mr-bg', 'Background'],
            ['--mr-surface-raised', 'Raised'],
            ['--mr-surface-overlay', 'Overlay'],
            ['--mr-accent', 'Accent'],
            ['--mr-text', 'Text'],
            ['--mr-text-muted', 'Muted'],
            ['--mr-border', 'Border'],
            ['--mr-state-hover', 'State Hover'],
          ]
            .map(function (sw) {
              return (
                '<div class="mr-ds-swatch">' +
                '<div class="mr-ds-swatch__chip" style="background:var(' +
                sw[0] +
                ');"></div>' +
                '<div class="mr-mono small mt-1">' +
                esc(sw[0]) +
                '</div>' +
                '<div class="small text-secondary">' +
                esc(sw[1]) +
                '</div></div>'
              );
            })
            .join('') +
          '</div></div>';
        jsApi = "window.MovieRecordShell.prefs.set({ theme: 'light-atelier' });";
        props = [
          [
            'data-theme',
            'Attr',
            "'dark' | 'light' | 'system' | 'neutral-dark' | 'neutral-light' | 'light-atelier' | 'office-daylight' | 'nordic-paper' | 'swiss-grid' | 'slate-dusk'",
            "'dark'",
            'Root attribute driving semantic CSS tokens.',
          ],
          [
            'onPrefChange(key, value)',
            'Event',
            '(key: string, value: string) => void',
            '—',
            'Persists theme preference in the shell.',
          ],
        ];
        break;

      case 'surfaces':
        html =
          '<div class="d-grid gap-2">' +
          [
            ['--mr-bg', 'Level 0 · Canvas background'],
            ['--mr-surface', 'Level 1 · Shell / Sidebar base'],
            ['--mr-surface-raised', 'Level 2 · Cards & sections'],
            ['--mr-surface-overlay', 'Level 3 · Modals, popovers, drawers'],
            ['--mr-state-hover', 'Interactive layer · Hover / Active tint'],
          ]
            .map(function (lv) {
              return (
                '<div class="mr-ds-surface-step" style="background:var(' +
                lv[0] +
                ');">' +
                '<span class="mr-mono small">' +
                esc(lv[0]) +
                '</span>' +
                '<span class="small text-secondary">' +
                esc(lv[1]) +
                '</span></div>'
              );
            })
            .join('') +
          '</div>';
        jsApi = '/* Surfaces adapt automatically across all 7 themes via CSS custom properties. */';
        props = [
          ['--mr-bg', 'Token', 'CSS color', 'theme-dependent', 'Base canvas surface token.'],
          [
            '--mr-surface-raised',
            'Token',
            'CSS color',
            'theme-dependent',
            'Card and container elevation token.',
          ],
          [
            '--mr-surface-overlay',
            'Token',
            'CSS color',
            'theme-dependent',
            'Dialogs, drawers and dropdown overlay token.',
          ],
        ];
        break;

      case 'typography':
        html =
          '<div class="d-grid gap-3">' +
          '<div class="mr-ds-demo-card"><span class="mr-ds-demo-label">Display · Allerta Stencil</span><div style="font-family:var(--mr-font-display);font-size:1.5rem;">MovieRecord Command Center</div></div>' +
          '<div class="mr-ds-demo-card"><span class="mr-ds-demo-label">Mono · Cascadia Code</span><div class="mr-mono" style="font-variant-ligatures:none;">/synthetic/movies/sample_01.mkv · SHA-256 a94f…c12b · 4.2 GiB</div></div>' +
          '<div class="mr-ds-demo-card"><span class="mr-ds-demo-label">Body · system-ui (max 68ch)</span><p class="mb-0 small" style="max-width:68ch;">Long-form descriptions, validation messages and accessibility hints stay in native sans-serif capped at 68 characters per line for comfortable reading.</p></div>' +
          '</div>';
        jsApi = '/* Locally hosted fonts: --mr-font-display, --mr-font-mono, --mr-font-body */';
        props = [
          [
            '--mr-font-display',
            'Token',
            'font-family',
            'Allerta Stencil',
            'Hero headings and command banner titles.',
          ],
          [
            '--mr-font-mono',
            'Token',
            'font-family',
            'Cascadia Code',
            'Navigation, metrics, badges, paths and IDs (ligatures disabled on literals).',
          ],
          [
            '--mr-font-xs..xl',
            'Token',
            'length',
            'scaled',
            'Proportional type ramp driven by --density-scale.',
          ],
        ];
        break;

      case 'spacing-density':
        html =
          '<div class="mr-ds-demo-grid">' +
          [
            ['compact', '0.75× · line-height 1.35', 'High-density operator view'],
            ['standard', '1.0× · line-height 1.5 (default)', 'Balanced daily workspace'],
            ['spacious', '1.15× · line-height 1.6', 'Relaxed reading comfort'],
          ]
            .map(function (d) {
              return (
                '<div class="mr-ds-demo-card">' +
                '<span class="mr-ds-demo-label">data-density="' +
                d[0] +
                '"</span>' +
                '<div class="mr-mono small">' +
                esc(d[1]) +
                '</div>' +
                '<p class="mr-ds-demo-hint">' +
                esc(d[2]) +
                '</p>' +
                '<button type="button" class="btn btn-sm btn-outline-primary" data-ds-set-density="' +
                d[0] +
                '">Apply ' +
                d[0] +
                '</button>' +
                '</div>'
              );
            })
            .join('') +
          '</div>';
        jsApi =
          "window.MovieRecordShell.prefs.set({ density: 'compact' }); // 'compact' | 'standard' | 'spacious'";
        props = [
          [
            'data-density',
            'Attr',
            "'compact' | 'standard' | 'spacious'",
            "'standard'",
            'Drives proportional --density-scale tokens on :root.',
          ],
          [
            '--mr-space-1..6',
            'Token',
            'length',
            'scaled',
            'Spacing steps scaled without CSS transform: scale().',
          ],
        ];
        break;

      case 'charts':
        html =
          '<div class="d-grid gap-3">' +
          '<div class="mr-ds-chart-bars" role="img" aria-label="Chart color series 1 to 6">' +
          [
            ['--mr-chart-1', '78%'],
            ['--mr-chart-2', '56%'],
            ['--mr-chart-3', '92%'],
            ['--mr-chart-4', '44%'],
            ['--mr-chart-5', '68%'],
            ['--mr-chart-6', '35%'],
          ]
            .map(function (c, i) {
              return (
                '<div class="mr-ds-chart-bar" style="height:' +
                c[1] +
                ';background:var(' +
                c[0] +
                ');" title="--mr-chart-' +
                (i + 1) +
                '"></div>'
              );
            })
            .join('') +
          '</div>' +
          '<div class="d-flex flex-wrap gap-2">' +
          [1, 2, 3, 4, 5, 6]
            .map(function (i) {
              return (
                '<span class="badge border mr-mono" style="background:var(--mr-chart-' +
                i +
                ');color:var(--mr-bg);">--mr-chart-' +
                i +
                '</span>'
              );
            })
            .join('') +
          '</div></div>';
        jsApi =
          'const colors = [1,2,3,4,5,6].map(i => getComputedStyle(document.documentElement).getPropertyValue(`--mr-chart-${i}`).trim());';
        props = [
          [
            '--mr-chart-1..6',
            'Token',
            'CSS color',
            'theme-dependent',
            'Ordered categorical palette for telemetry and storage charts.',
          ],
        ];
        break;

      case 'icons':
        html =
          '<div class="d-flex flex-wrap gap-2">' +
          ['film', 'folder', 'search', 'filter', 'check', 'alert', 'settings', 'refresh']
            .map(function (name) {
              return (
                '<div class="mr-ds-demo-card d-flex align-items-center justify-content-center" style="min-width:92px;">' +
                '<span class="mr-mono small" style="color:var(--mr-accent);">◆</span>' +
                '<span class="mr-mono small">' +
                esc(name) +
                '</span></div>'
              );
            })
            .join('') +
          '</div>';
        jsApi = "const svg = window.MovieRecordIcons.get('film', { size: 16 });";
        props = [
          ['name', 'Prop', 'string', '—', 'Local vector icon key from shared/icons.js.'],
          ['size', 'Prop', 'number (px)', '16', 'Icon dimensions scaled by density tokens.'],
        ];
        break;

      case 'tokens-matrix':
        html =
          '<div class="mr-ds-props-wrap"><table class="mr-ds-props-table">' +
          '<thead><tr><th>Token</th><th>Category</th><th>Role</th></tr></thead><tbody>' +
          '<tr><td><code>--mr-radius-sm / md / lg</code></td><td>Radius</td><td>Chips, inputs, cards and dialogs.</td></tr>' +
          '<tr><td><code>--mr-shadow-elevated</code></td><td>Shadow</td><td>Floating popovers, modals and drawers.</td></tr>' +
          '<tr><td><code>--mr-z-dropdown / modal / toast</code></td><td>Z-Index</td><td>Deterministic stacking context layers.</td></tr>' +
          '<tr><td><code>--mr-backdrop</code></td><td>Overlay</td><td>Native &lt;dialog&gt; backdrop tint.</td></tr>' +
          '</tbody></table></div>';
        jsApi = "getComputedStyle(document.documentElement).getPropertyValue('--mr-radius-md');";
        props = [
          [
            '--mr-radius-*',
            'Token',
            'length',
            'sm/md/lg',
            'Border radius ramp shared across controls and containers.',
          ],
          [
            '--mr-z-*',
            'Token',
            'integer',
            'layered',
            'Prevents popover, header and toast overlap conflicts.',
          ],
        ];
        break;

      case 'buttons':
        html =
          '<div class="d-grid gap-3">' +
          '<div class="d-flex flex-wrap align-items-center gap-2">' +
          '<button type="button" class="btn btn-primary">Primary</button>' +
          '<button type="button" class="btn btn-outline-primary">Outline</button>' +
          '<button type="button" class="btn btn-secondary">Secondary</button>' +
          '<button type="button" class="btn btn-success">Approve</button>' +
          '<button type="button" class="btn btn-danger">Delete</button>' +
          '<button type="button" class="btn btn-outline-secondary" disabled>Disabled</button>' +
          '</div>' +
          '<div class="d-flex flex-wrap align-items-center gap-2">' +
          '<button type="button" class="btn btn-sm btn-primary">Small (sm)</button>' +
          '<button type="button" class="btn btn-primary">Default (md)</button>' +
          '<button type="button" class="btn btn-lg btn-primary">Large (lg)</button>' +
          '</div></div>';
        jsApi = "btn.addEventListener('click', (ev) => { /* action */ });";
        props = [
          [
            'variant',
            'Prop',
            'primary | secondary | outline | success | danger',
            'primary',
            'Visual emphasis mapped to MovieRecord tokens.',
          ],
          ['size', 'Prop', "'sm' | 'md' | 'lg'", "'md'", 'Button height and horizontal padding.'],
          ['disabled', 'Prop', 'boolean', 'false', 'Prevents interaction and dims surface layer.'],
        ];
        break;

      case 'inputs':
        html =
          '<div class="mr-ds-demo-grid">' +
          '<div class="mr-ds-demo-card"><label class="mr-ds-demo-label" for="ds-in-basic">Basic text</label><input id="ds-in-basic" class="form-control form-control-sm" type="text" placeholder="Synthetic title…" /></div>' +
          '<div class="mr-ds-demo-card"><label class="mr-ds-demo-label" for="ds-in-err">Invalid state</label><input id="ds-in-err" class="form-control form-control-sm is-invalid" type="text" value="bad/path:?" aria-invalid="true" /><div class="invalid-feedback d-block">Contains disallowed path characters.</div></div>' +
          '<div class="mr-ds-demo-card"><label class="mr-ds-demo-label" for="ds-in-dis">Disabled</label><input id="ds-in-dis" class="form-control form-control-sm" type="text" value="Read-only value" disabled /></div>' +
          '</div>';
        jsApi = "input.addEventListener('input', () => validate(input.value));";
        props = [
          [
            'type',
            'Attr',
            'text | search | number | password',
            "'text'",
            'Native HTML input type.',
          ],
          [
            'aria-invalid',
            'Attr',
            'boolean',
            'false',
            'Marks validation failure with .is-invalid styling.',
          ],
          ['disabled', 'Attr', 'boolean', 'false', 'Disables editing and focus.'],
        ];
        break;

      case 'selects':
        var filterQ = (localState.selectFilterQuery || '').trim().toLowerCase();
        var filterOpts = [
          ['mkv', 'MKV (Matroska)'],
          ['mp4', 'MP4 (MPEG-4)'],
          ['mov', 'MOV (QuickTime)'],
          ['avi', 'AVI (Legacy)'],
          ['webm', 'WebM (VP9/AV1)'],
        ].filter(function (o) {
          return (
            !filterQ || o[1].toLowerCase().indexOf(filterQ) !== -1 || o[0].indexOf(filterQ) !== -1
          );
        });
        html =
          '<div class="mr-ds-demo-grid">' +
          '<div class="mr-ds-demo-card">' +
          '<label class="mr-ds-demo-label" for="ds-sel-basic">Basic (sm)</label>' +
          '<select id="ds-sel-basic" class="form-select form-select-sm">' +
          '<option value="hevc">HEVC 10-bit</option><option value="av1">AV1 Main10</option><option value="h264">H.264 High</option>' +
          '</select>' +
          '</div>' +
          '<div class="mr-ds-demo-card">' +
          '<label class="mr-ds-demo-label" for="ds-sel-clear">Clearable</label>' +
          '<div class="input-group input-group-sm">' +
          '<select id="ds-sel-clear" class="form-select" data-ds-sel-clear="1">' +
          '<option value=""' +
          (!localState.selectClearable ? ' selected' : '') +
          '>— None —</option>' +
          '<option value="hevc"' +
          (localState.selectClearable === 'hevc' ? ' selected' : '') +
          '>HEVC 10-bit</option>' +
          '<option value="av1"' +
          (localState.selectClearable === 'av1' ? ' selected' : '') +
          '>AV1 Main10</option>' +
          '<option value="h264"' +
          (localState.selectClearable === 'h264' ? ' selected' : '') +
          '>H.264 High</option>' +
          '</select>' +
          '<button type="button" class="btn btn-outline-secondary" data-ds-sel-clear-btn="1" aria-label="Clear selection">✕</button>' +
          '</div>' +
          '<div class="mr-ds-demo-out">value: ' +
          esc(localState.selectClearable || 'null') +
          '</div>' +
          '</div>' +
          '<div class="mr-ds-demo-card">' +
          '<label class="mr-ds-demo-label" for="ds-sel-fq">Filterable</label>' +
          '<input id="ds-sel-fq" class="form-control form-control-sm" type="search" placeholder="Filter containers…" value="' +
          esc(localState.selectFilterQuery) +
          '" data-ds-sel-fq="1" />' +
          '<select class="form-select form-select-sm" data-ds-sel-fval="1">' +
          (filterOpts.length
            ? filterOpts
                .map(function (o) {
                  return (
                    '<option value="' +
                    o[0] +
                    '"' +
                    (localState.selectFilterValue === o[0] ? ' selected' : '') +
                    '>' +
                    esc(o[1]) +
                    '</option>'
                  );
                })
                .join('')
            : '<option value="" disabled>No matches</option>') +
          '</select>' +
          '</div>' +
          '<div class="mr-ds-demo-card">' +
          '<label class="mr-ds-demo-label" for="ds-sel-md">Size md</label>' +
          '<select id="ds-sel-md" class="form-select">' +
          '<option>1080p Full HD</option><option>2160p 4K UHD</option><option>720p HD</option>' +
          '</select>' +
          '</div>' +
          '<div class="mr-ds-demo-card">' +
          '<label class="mr-ds-demo-label" for="ds-sel-err">Validation / Error</label>' +
          '<select id="ds-sel-err" class="form-select form-select-sm is-invalid" aria-invalid="true">' +
          '<option value="">Select profile…</option><option value="std">Standard</option>' +
          '</select>' +
          '<div class="invalid-feedback d-block">Target profile is required.</div>' +
          '</div>' +
          '<div class="mr-ds-demo-card">' +
          '<label class="mr-ds-demo-label" for="ds-sel-dis">Disabled</label>' +
          '<select id="ds-sel-dis" class="form-select form-select-sm" disabled><option>Locked by policy</option></select>' +
          '</div>' +
          '</div>';
        codeHtml =
          '<select class="form-select form-select-sm" aria-label="Codec">\n' +
          '  <option value="hevc">HEVC 10-bit</option>\n' +
          '  <option value="av1">AV1 Main10</option>\n' +
          '  <option value="h264">H.264 High</option>\n' +
          '</select>\n\n' +
          '<!-- Invalid state -->\n' +
          '<select class="form-select form-select-sm is-invalid" aria-invalid="true">\n' +
          '  <option value="">Select profile…</option>\n' +
          '</select>';
        jsApi =
          "const sel = document.querySelector('#ds-sel-clear');\n" +
          "sel.addEventListener('change', (ev) => console.log('value:', ev.target.value));\n" +
          "clearBtn.addEventListener('click', () => { sel.value = ''; });";
        props = [
          ['value', 'Prop', 'string', "''", 'Currently selected option value.'],
          [
            'size',
            'Class',
            '.form-select-sm | default (md)',
            'sm',
            'Toolbar compact (sm) or form default (md).',
          ],
          [
            'clearable',
            'Pattern',
            'button + empty option',
            'false',
            'Resets selection back to empty value.',
          ],
          [
            'filter',
            'Pattern',
            'search input + option list',
            'false',
            'Narrows options by label or value substring.',
          ],
          ['disabled', 'Attr', 'boolean', 'false', 'Prevents selection changes.'],
          [
            'aria-invalid',
            'Attr',
            'boolean',
            'false',
            'Marks required/invalid select state with .is-invalid.',
          ],
          ['change', 'Event', '(ev: Event) => void', '—', 'Fired when selected option changes.'],
        ];
        break;

      case 'multi-select':
        html =
          '<div class="mr-ds-demo-grid">' +
          '<div class="mr-ds-demo-card"><span class="mr-ds-demo-label">Basic (sm · clearable · filter)</span><div id="ds-ms-basic" class="mr-ds-demo-host"></div><div id="ds-ms-basic-out" class="mr-ds-demo-out"></div></div>' +
          '<div class="mr-ds-demo-card"><span class="mr-ds-demo-label">Max selected labels (+N)</span><div id="ds-ms-max" class="mr-ds-demo-host"></div><div id="ds-ms-max-out" class="mr-ds-demo-out"></div></div>' +
          '<div class="mr-ds-demo-card"><span class="mr-ds-demo-label">Size md · no filter</span><div id="ds-ms-md" class="mr-ds-demo-host"></div></div>' +
          '<div class="mr-ds-demo-card"><span class="mr-ds-demo-label">Validation / Error</span><div id="ds-ms-invalid" class="mr-ds-demo-host"></div><p class="mr-ds-demo-hint text-danger">Select at least one codec.</p></div>' +
          '<div class="mr-ds-demo-card"><span class="mr-ds-demo-label">Disabled</span><div id="ds-ms-disabled" class="mr-ds-demo-host"></div></div>' +
          '</div>';
        codeHtml =
          '<div id="codec-multi-select"></div>\n' +
          '<script src="shared/multi-select.js"></script>\n' +
          '<link rel="stylesheet" href="shared/multi-select.css" />';
        jsApi =
          'window.MovieRecordMultiSelect.render(el, {\n' +
          '  options: [\n' +
          "    { value: 'hevc', label: 'HEVC 10-bit' },\n" +
          "    { value: 'av1', label: 'AV1 Main10' },\n" +
          "    { value: 'h264', label: 'H.264 High' },\n" +
          "    { value: 'vp9', label: 'VP9' }\n" +
          '  ],\n' +
          "  value: ['hevc', 'av1'],\n" +
          '  maxSelectedLabels: 2,\n' +
          '  clearable: true,\n' +
          '  filter: true,\n' +
          "  size: 'sm',\n" +
          "  onChange: (vals) => console.log('selected:', vals)\n" +
          '});';
        props = [
          [
            'options',
            'Prop',
            'Array<{ value, label } | string>',
            '[]',
            'Closed list of selectable options. Never creates new values.',
          ],
          [
            'value / selected',
            'Prop',
            'string[] | string',
            '[]',
            'Initially selected option values.',
          ],
          [
            'maxSelectedLabels',
            'Prop',
            'number',
            '2',
            'Shows "+N" summary once selected count exceeds this limit.',
          ],
          [
            'clearable',
            'Prop',
            'boolean',
            'true',
            'Shows inline clear button when at least one option is active.',
          ],
          [
            'filter',
            'Prop',
            'boolean',
            'true',
            'Displays search input inside the dropdown popover.',
          ],
          ['size', 'Prop', "'sm' | 'md'", "'sm'", 'Control height and padding token variant.'],
          ['invalid', 'Prop', 'boolean', 'false', 'Applies error border and aria-invalid="true".'],
          ['disabled / readOnly', 'Prop', 'boolean', 'false', 'Locks interactive toggling.'],
          [
            'onChange',
            'Event',
            '(values: string[]) => void',
            '—',
            'Fired whenever the selected array changes.',
          ],
        ];
        break;

      case 'tag-picker':
        html =
          '<div class="mr-ds-demo-grid">' +
          '<div class="mr-ds-demo-card"><span class="mr-ds-demo-label">Closed list (allowCreate: false)</span><div id="ds-tp-closed" class="mr-ds-demo-host"></div><div id="ds-tp-closed-out" class="mr-ds-demo-out"></div></div>' +
          '<div class="mr-ds-demo-card"><span class="mr-ds-demo-label">Free tags (allowCreate: true)</span><div id="ds-tp-create" class="mr-ds-demo-host"></div><div id="ds-tp-create-out" class="mr-ds-demo-out"></div></div>' +
          '<div class="mr-ds-demo-card"><span class="mr-ds-demo-label">Master-linked (masterName)</span><div id="ds-tp-master" class="mr-ds-demo-host"></div><p class="mr-ds-demo-hint">Prompts confirmation dialog before adding a new master entry.</p></div>' +
          '<div class="mr-ds-demo-card"><span class="mr-ds-demo-label">Read-only (readOnly: true)</span><div id="ds-tp-readonly" class="mr-ds-demo-host"></div></div>' +
          '</div>';
        codeHtml =
          '<div id="genres-tag-picker"></div>\n' +
          '<script src="shared/tag-picker.js"></script>\n' +
          '<link rel="stylesheet" href="shared/tag-picker.css" />';
        jsApi =
          'window.MovieRecordTagPicker.render(el, {\n' +
          "  options: ['Sci-Fi', 'Drama', 'Documentary', 'Classic'],\n" +
          "  selected: ['Sci-Fi'],\n" +
          '  allowCreate: true,\n' +
          "  masterName: 'Genres',\n" +
          "  onCreateMaster: (name) => console.log('master created:', name),\n" +
          "  onChange: (vals) => console.log('tags:', vals)\n" +
          '});';
        props = [
          [
            'options',
            'Prop',
            'Array<{ value, label } | string>',
            '[]',
            'Initial tag options shown in the popover.',
          ],
          ['selected', 'Prop', 'string[]', '[]', 'Currently active tag values rendered as chips.'],
          [
            'multiple',
            'Prop',
            'boolean',
            'true',
            'Allows multiple chips or single-tag replacement.',
          ],
          [
            'allowCreate',
            'Prop',
            'boolean',
            'false',
            'Enables inline creation when query does not match an option.',
          ],
          [
            'masterName',
            'Prop',
            'string',
            'undefined',
            'Shows native confirmation dialog before adding to a global master.',
          ],
          ['readOnly', 'Prop', 'boolean', 'false', 'Hides remove buttons and the "+" add trigger.'],
          [
            'onChange',
            'Event',
            '(values: string[]) => void',
            '—',
            'Fired whenever tags are added or removed.',
          ],
          [
            'onCreateMaster',
            'Event',
            '(value: string) => void',
            '—',
            'Fired after the user confirms adding a new master entry.',
          ],
        ];
        break;

      case 'filter-bar':
        html =
          '<div class="d-flex flex-wrap align-items-center gap-2 p-2 border rounded-2" style="background:var(--mr-surface-raised);">' +
          '<input type="search" class="form-control form-control-sm" style="max-width:220px;" placeholder="Search synthetic catalog…" aria-label="Search" />' +
          '<select class="form-select form-select-sm" style="max-width:150px;" aria-label="Status"><option>All statuses</option><option>Pending</option><option>Approved</option></select>' +
          '<button type="button" class="btn btn-sm btn-outline-secondary">Reset</button>' +
          '<span class="badge bg-info text-dark ms-auto">3 results</span>' +
          '</div>';
        jsApi = 'window.MovieRecordFilterBar.render(el, { filters, onChange });';
        props = [
          [
            'filters',
            'Prop',
            'FilterDef[]',
            '[]',
            'Facet definitions rendered inside the shared bar.',
          ],
          [
            'onChange',
            'Event',
            '(state: Record<string, any>) => void',
            '—',
            'Emits normalized filter state on change or reset.',
          ],
        ];
        break;

      case 'time-range-picker':
        html =
          '<div class="d-flex flex-wrap align-items-center gap-2">' +
          '<button type="button" class="btn btn-sm btn-outline-secondary">15m</button>' +
          '<button type="button" class="btn btn-sm btn-primary">1h</button>' +
          '<button type="button" class="btn btn-sm btn-outline-secondary">24h</button>' +
          '<button type="button" class="btn btn-sm btn-outline-secondary">7d</button>' +
          '<span class="mr-ds-demo-out">Last 1h (UTC)</span>' +
          '</div>';
        jsApi = "window.MovieRecordTimeRangePicker.render(el, { preset: '1h', onChange });";
        props = [
          [
            'preset',
            'Prop',
            "'15m' | '1h' | '24h' | '7d' | 'custom'",
            "'1h'",
            'Active quick-select range window.',
          ],
          [
            'onChange',
            'Event',
            '({ from, to, preset }) => void',
            '—',
            'Fired when the operator selects a new window.',
          ],
        ];
        break;

      case 'folder-tree-picker':
        html =
          '<div class="d-grid gap-2">' +
          '<div class="d-flex flex-wrap gap-2">' +
          ['/synthetic/movies', '/synthetic/series', '/synthetic/staging']
            .map(function (p) {
              var active = localState.folderDemo === p;
              return (
                '<button type="button" class="btn btn-sm ' +
                (active ? 'btn-primary' : 'btn-outline-secondary') +
                ' mr-mono" data-ds-folder="' +
                p +
                '">' +
                esc(p) +
                '</button>'
              );
            })
            .join('') +
          '</div>' +
          '<div class="mr-ds-demo-out">Selected root: ' +
          esc(localState.folderDemo) +
          '</div>' +
          '</div>';
        jsApi = "onSelect('/synthetic/movies'); // Always synthetic paths in prototype mode.";
        props = [
          ['roots', 'Prop', 'string[]', '[]', 'Allowlisted synthetic root directories.'],
          [
            'onSelect',
            'Event',
            '(path: string) => void',
            '—',
            'Fired when a folder node is chosen.',
          ],
        ];
        break;

      case 'rating-knob':
        html =
          '<div class="mr-ds-demo-grid">' +
          '<div class="mr-ds-demo-card"><span class="mr-ds-demo-label">Rating (1–5)</span><div class="d-flex gap-1">' +
          [1, 2, 3, 4, 5]
            .map(function (n) {
              return (
                '<button type="button" class="btn btn-sm ' +
                (n <= localState.ratingDemo ? 'btn-warning' : 'btn-outline-secondary') +
                '" data-ds-rating="' +
                n +
                '">★</button>'
              );
            })
            .join('') +
          '</div><div class="mr-ds-demo-out">' +
          localState.ratingDemo +
          ' / 5</div></div>' +
          '<div class="mr-ds-demo-card"><label class="mr-ds-demo-label" for="ds-knob">Numeric level (' +
          localState.knobDemo +
          '%)</label><input id="ds-knob" type="range" class="form-range" min="0" max="100" value="' +
          localState.knobDemo +
          '" data-ds-knob="1" /></div>' +
          '</div>';
        jsApi = 'rangeEl.addEventListener("input", () => setValue(Number(rangeEl.value)));';
        props = [
          ['min / max', 'Prop', 'number', '0 / 100', 'Numeric bounds for the control.'],
          ['value', 'Prop', 'number', '68', 'Current rating or dial value.'],
        ];
        break;

      case 'form-patterns':
        html =
          '<div class="alert alert-danger mb-0">' +
          '<div class="fw-semibold mb-1">RFC 9457 · ProblemDetail (422 Unprocessable Content)</div>' +
          '<div class="mr-mono small">code: ERR_VALIDATION_FAILED · detail: "Target folder must be inside an active synthetic root."</div>' +
          '</div>';
        jsApi =
          '/* Map RFC 9457 problem.errors[] fields directly onto form inputs with aria-invalid="true". */';
        props = [
          [
            'type / title / status',
            'Contract',
            'RFC 9457 fields',
            '422',
            'Standard ProblemDetail error envelope.',
          ],
          ['detail', 'Contract', 'string', '—', 'Localized human-readable error message.'],
        ];
        break;

      case 'data-grid':
        html =
          '<div class="mr-ds-props-wrap"><table class="mr-ds-props-table">' +
          '<thead><tr><th>Title</th><th>Codec</th><th>Size</th><th>Status</th></tr></thead><tbody>' +
          '<tr><td>Synthetic Horizon (2024)</td><td class="mr-mono">HEVC 10-bit</td><td class="mr-mono">4.2 GiB</td><td><span class="badge bg-success">Verified</span></td></tr>' +
          '<tr><td>Orbital Echoes (2025)</td><td class="mr-mono">AV1 Main10</td><td class="mr-mono">2.8 GiB</td><td><span class="badge bg-warning text-dark">Pending</span></td></tr>' +
          '<tr><td>Signal Archive (2022)</td><td class="mr-mono">H.264 High</td><td class="mr-mono">1.4 GiB</td><td><span class="badge bg-info text-dark">Staged</span></td></tr>' +
          '</tbody></table></div>';
        jsApi =
          '/* Wire page index is 0-based (page=0); UI displays 1-based page numbers (Page 1). */';
        props = [
          [
            'page',
            'Prop',
            'number (0-based wire)',
            '0',
            'Converted to 1-based in the UI controls.',
          ],
          ['pageSize', 'Prop', '10 | 25 | 50 | 100', '25', 'Rows requested per page.'],
        ];
        break;

      case 'tree-table':
        html =
          '<div class="mr-ds-props-wrap"><table class="mr-ds-props-table">' +
          '<thead><tr><th>Node</th><th>Type</th><th>Size</th></tr></thead><tbody>' +
          '<tr><td>▾ /synthetic/movies</td><td class="mr-mono">root</td><td class="mr-mono">8.4 GiB</td></tr>' +
          '<tr><td style="padding-left:2rem;">• sample_01.mkv</td><td class="mr-mono">video</td><td class="mr-mono">4.2 GiB</td></tr>' +
          '<tr><td style="padding-left:2rem;">• sample_02.mkv</td><td class="mr-mono">video</td><td class="mr-mono">4.2 GiB</td></tr>' +
          '</tbody></table></div>';
        jsApi = '/* Expand/collapse parent rows by toggling child row hidden state. */';
        props = [
          ['expanded', 'Prop', 'boolean', 'true', 'Controls visibility of child hierarchy rows.'],
        ];
        break;

      case 'selectable-explorer':
        html =
          '<div class="mr-ds-demo-grid">' +
          ['Synthetic Horizon', 'Orbital Echoes', 'Signal Archive']
            .map(function (t, i) {
              return (
                '<label class="mr-ds-demo-card d-flex align-items-center justify-content-between" style="cursor:pointer;">' +
                '<span><input type="checkbox" class="form-check-input me-2"' +
                (i === 0 ? ' checked' : '') +
                ' />' +
                esc(t) +
                '</span>' +
                '<span class="badge bg-secondary mr-mono">MKV</span></label>'
              );
            })
            .join('') +
          '</div>';
        jsApi =
          'window.MovieRecordSelectableExplorer.render(el, { items, selectedIds, onChange });';
        props = [
          ['items', 'Prop', 'Array<{ id, title }>', '[]', 'Synthetic cards displayed in the grid.'],
          ['selectedIds', 'Prop', 'string[]', '[]', 'Currently checked card IDs.'],
        ];
        break;

      case 'pagination':
        html =
          '<div class="d-flex flex-wrap align-items-center justify-content-between gap-2">' +
          '<span class="mr-mono small text-secondary">Wire page: ' +
          (localState.pageDemo - 1) +
          ' · UI page: ' +
          localState.pageDemo +
          ' / 4</span>' +
          '<div class="btn-group btn-group-sm">' +
          [1, 2, 3, 4]
            .map(function (p) {
              return (
                '<button type="button" class="btn ' +
                (localState.pageDemo === p ? 'btn-primary' : 'btn-outline-secondary') +
                '" data-ds-page="' +
                p +
                '">' +
                p +
                '</button>'
              );
            })
            .join('') +
          '</div></div>';
        jsApi = 'const wirePage = uiPage - 1; // 0-based API contract';
        props = [
          ['uiPage', 'Prop', 'number (1-based)', '1', 'Displayed active page button.'],
          ['wirePage', 'Computed', 'number (0-based)', '0', 'Sent to backend REST endpoints.'],
        ];
        break;

      case 'picklist':
        html =
          '<div class="mr-ds-demo-grid">' +
          '<div class="mr-ds-demo-card"><span class="mr-ds-demo-label">Source</span>' +
          localState.pickSrc
            .map(function (item) {
              return (
                '<button type="button" class="btn btn-sm btn-outline-secondary text-start" data-ds-pick-to="dst" data-ds-pick-val="' +
                esc(item) +
                '">+ ' +
                esc(item) +
                '</button>'
              );
            })
            .join('') +
          '</div>' +
          '<div class="mr-ds-demo-card"><span class="mr-ds-demo-label">Target</span>' +
          localState.pickDst
            .map(function (item) {
              return (
                '<button type="button" class="btn btn-sm btn-outline-primary text-start" data-ds-pick-to="src" data-ds-pick-val="' +
                esc(item) +
                '">× ' +
                esc(item) +
                '</button>'
              );
            })
            .join('') +
          '</div></div>';
        jsApi = '/* Move items between source[] and target[] arrays without losing sort order. */';
        props = [['source / target', 'Prop', 'string[]', '[]', 'Two synchronized item lists.']];
        break;

      case 'timeline':
        html =
          '<ol class="mr-ds-timeline">' +
          '<li class="mr-ds-timeline__item"><div class="fw-semibold">Scan completed</div><div class="mr-mono small text-secondary">14:02 UTC · 3 synthetic assets indexed</div></li>' +
          '<li class="mr-ds-timeline__item"><div class="fw-semibold">Normalization plan staged</div><div class="mr-mono small text-secondary">14:05 UTC · Rev #15 awaiting approval</div></li>' +
          '<li class="mr-ds-timeline__item"><div class="fw-semibold">Library published</div><div class="mr-mono small text-secondary">14:11 UTC · Zero destructive operations</div></li>' +
          '</ol>';
        jsApi = '/* Chronological event stream rendered with ordered list semantics (<ol>). */';
        props = [
          [
            'events',
            'Prop',
            'Array<{ title, meta }>',
            '[]',
            'Ordered audit or job lifecycle items.',
          ],
        ];
        break;

      case 'badges-pills':
        html =
          '<div class="d-flex flex-wrap gap-2">' +
          '<span class="badge bg-primary">Primary</span>' +
          '<span class="badge bg-success">Stable</span>' +
          '<span class="badge bg-info text-dark">Interactive</span>' +
          '<span class="badge bg-warning text-dark">Prototype</span>' +
          '<span class="badge bg-danger">Error</span>' +
          '<span class="badge rounded-pill bg-secondary mr-mono">HEVC 10-bit</span>' +
          '</div>';
        jsApi = '/* Use short status labels with high contrast tokens. */';
        props = [
          [
            'tone',
            'Class',
            'primary | success | info | warning | danger',
            'primary',
            'Semantic status tone.',
          ],
        ];
        break;

      case 'shell-header':
        html =
          '<div class="d-flex flex-wrap gap-2">' +
          '<button type="button" class="btn btn-sm btn-outline-primary" data-ds-set-header="tall">Tall header (~88px)</button>' +
          '<button type="button" class="btn btn-sm btn-outline-primary" data-ds-set-header="short">Short header (~54px)</button>' +
          '</div>';
        jsApi = "window.MovieRecordShell.prefs.set({ headerSize: 'tall' }); // 'tall' | 'short'";
        props = [
          [
            'data-header-size',
            'Attr',
            "'tall' | 'short'",
            "'tall'",
            'Switches between Starfield command banner and compact bar.',
          ],
        ];
        break;

      case 'sidebar-tooltips':
        html =
          '<div class="mr-ds-demo-card"><span class="mr-ds-demo-label">Collapsible Sidebar</span>' +
          '<p class="mr-ds-demo-hint">The left rail toggles independently of header height and displays accessible tooltips in collapsed icon mode.</p>' +
          '</div>';
        jsApi = 'window.MovieRecordShell.prefs.set({ sidebarCollapsed: true });';
        props = [
          [
            'sidebarCollapsed',
            'Pref',
            'boolean',
            'false',
            'Persists expanded vs icon-only navigation rail.',
          ],
        ];
        break;

      case 'breadcrumbs':
        html =
          '<nav class="mr-breadcrumbs" aria-label="Breadcrumb">MovieRecord / Design System / Navigation / Breadcrumbs</nav>';
        jsApi =
          "window.MovieRecordShell.setBreadcrumb(['Design System', 'Navigation', 'Breadcrumbs']);";
        props = [
          [
            'items',
            'Arg',
            'string[]',
            '[]',
            'Ordered trail segments synced with the active hash route.',
          ],
        ];
        break;

      case 'tabs':
        html =
          '<div class="d-grid gap-2">' +
          '<div class="mr-ds-codepanel__tabs" role="tablist">' +
          ['overview', 'metadata', 'audit']
            .map(function (t) {
              return (
                '<button type="button" role="tab" class="mr-ds-codepanel__tab" data-ds-tab-demo="' +
                t +
                '" aria-selected="' +
                (localState.activeTabDemo === t) +
                '">' +
                esc(t) +
                '</button>'
              );
            })
            .join('') +
          '</div>' +
          '<div class="mr-ds-demo-out">Active tabpanel: ' +
          esc(localState.activeTabDemo) +
          '</div>' +
          '</div>';
        jsApi = '/* Maintain role="tablist", role="tab" and aria-selected="true|false". */';
        props = [['aria-selected', 'Attr', 'boolean', 'false', 'Indicates currently active tab.']];
        break;

      case 'stepper':
        html =
          '<ol class="mr-ds-stepper">' +
          '<li class="mr-ds-stepper__step is-done">1. Discover</li>' +
          '<li class="mr-ds-stepper__step is-current">2. Review Plan</li>' +
          '<li class="mr-ds-stepper__step">3. Apply Safely</li>' +
          '</ol>';
        jsApi = '/* Linear wizard progress indicator with is-done and is-current classes. */';
        props = [
          [
            'currentStep',
            'Prop',
            'number (1-based)',
            '2',
            'Active step highlighted with --mr-accent.',
          ],
        ];
        break;

      case 'accordion-fieldset':
        html =
          '<details class="mr-ds-demo-card" open>' +
          '<summary class="fw-semibold" style="cursor:pointer;">Synthetic Storage Options</summary>' +
          '<p class="mr-ds-demo-hint mt-2">Powered by native &lt;details&gt; and &lt;summary&gt; for zero-JS keyboard accessibility.</p>' +
          '</details>';
        jsApi = '/* Native HTML <details> dispatches toggle event when expanded or collapsed. */';
        props = [['open', 'Attr', 'boolean', 'false', 'Controls initial expanded state.']];
        break;

      case 'splitter-toolbar':
        html =
          '<div class="mr-ds-splitter">' +
          '<div class="mr-ds-splitter__pane"><span class="mr-ds-demo-label">Left Pane</span><div class="small text-secondary mt-1">Tree / Filters</div></div>' +
          '<div class="mr-ds-splitter__bar" aria-hidden="true"></div>' +
          '<div class="mr-ds-splitter__pane"><span class="mr-ds-demo-label">Right Pane</span><div class="small text-secondary mt-1">Inspector / Preview</div></div>' +
          '</div>';
        jsApi = '/* CSS grid split layout with token-styled divider bar. */';
        props = [
          [
            'grid-template-columns',
            'CSS',
            'track list',
            '1fr 4px 1.6fr',
            'Defines relative pane proportions.',
          ],
        ];
        break;

      case 'modals':
        html =
          '<button type="button" class="btn btn-primary" data-ds-open-modal="1">Open Modal (&lt;dialog&gt;)</button>';
        jsApi = "ctx.openModal({ title: 'Review', body: '<p>Synthetic batch</p>' });";
        props = [
          [
            'title',
            'Prop',
            'string',
            "'Dialog'",
            'Accessible dialog title linked via aria-labelledby.',
          ],
          [
            'close',
            'Event',
            '() => void',
            '—',
            'Fired on backdrop click, Escape key or close button.',
          ],
        ];
        break;

      case 'preview-drawer':
        html =
          '<button type="button" class="btn btn-outline-primary" data-ds-open-offcanvas="1">Open Preview Drawer</button>';
        jsApi =
          "ctx.openOffcanvas({ title: 'Inspector', body: '<div class=\"mr-mono\">HEVC 10-bit</div>' });";
        props = [
          ['title', 'Prop', 'string', "'Inspector'", 'Drawer heading text.'],
          [
            '--mr-backdrop',
            'Token',
            'CSS color',
            'rgba(...)',
            'Backdrop overlay behind the native dialog.',
          ],
        ];
        break;

      case 'toasts-alerts':
        html =
          '<div class="d-grid gap-2">' +
          '<div class="d-flex flex-wrap gap-2">' +
          '<button type="button" class="btn btn-sm btn-success" data-ds-toast="success">Success toast</button>' +
          '<button type="button" class="btn btn-sm btn-info" data-ds-toast="info">Info toast</button>' +
          '<button type="button" class="btn btn-sm btn-warning" data-ds-toast="warn">Warn toast</button>' +
          '<button type="button" class="btn btn-sm btn-danger" data-ds-toast="danger">Error toast</button>' +
          '</div>' +
          '<div class="alert alert-info mb-0 py-2">Synthetic persistent alert styled with MovieRecord tokens.</div>' +
          '</div>';
        jsApi =
          "ctx.showToast({ tone: 'success', title: 'Saved', message: 'Synthetic item updated.' });";
        props = [
          [
            'tone',
            'Prop',
            "'success' | 'info' | 'warn' | 'danger'",
            "'info'",
            'Semantic feedback tone.',
          ],
          ['message', 'Prop', 'string', "''", 'Localized notification text.'],
        ];
        break;

      case 'progress-meter':
        html =
          '<div class="d-grid gap-2">' +
          '<div class="progress" style="height:18px;">' +
          '<div id="ds-progress-bar" class="progress-bar progress-bar-striped progress-bar-animated" role="progressbar" style="width:' +
          localState.progressPct +
          '%;" aria-valuenow="' +
          localState.progressPct +
          '" aria-valuemin="0" aria-valuemax="100">' +
          localState.progressPct +
          '%</div>' +
          '</div>' +
          '<div><button type="button" class="btn btn-sm btn-outline-primary" data-ds-sim-progress="1">Simulate 0→100%</button></div>' +
          '</div>';
        jsApi = 'bar.style.width = pct + "%"; bar.setAttribute("aria-valuenow", String(pct));';
        props = [
          ['aria-valuenow', 'Prop', 'number (0..100)', '62', 'Current progress percentage.'],
          ['aria-valuemax', 'Prop', 'number', '100', 'Upper bound for progressbar.'],
        ];
        break;

      case 'triple-confirm':
        var step = localState.tripleConfirmCount;
        var label =
          step === 0
            ? 'Step 1/3: Prepare delete'
            : step === 1
              ? 'Step 2/3: Confirm impact'
              : 'Step 3/3: Reset demo';
        html =
          '<div class="d-flex flex-wrap align-items-center gap-2">' +
          '<button type="button" class="btn btn-sm ' +
          (step === 2 ? 'btn-danger' : 'btn-outline-danger') +
          '" data-ds-triple="1">' +
          esc(label) +
          '</button>' +
          '<span class="mr-ds-demo-out">Stage: ' +
          step +
          ' / 2</span>' +
          '</div>';
        jsApi =
          '/* Destructive operations require explicit multi-step confirmation before execution. */';
        props = [
          [
            'steps',
            'Prop',
            'number',
            '3',
            'Confirmation gates before enabling the destructive action.',
          ],
        ];
        break;

      case 'ui-state-simulator':
      default:
        var st = localState.simState;
        var body =
          st === 'loading'
            ? '<div class="d-flex align-items-center gap-2"><span class="spinner-border spinner-border-sm"></span><span>Loading synthetic catalog…</span></div>'
            : st === 'empty'
              ? '<p class="mb-0 text-secondary">No synthetic records match the current filter.</p>'
              : st === 'error'
                ? '<div class="alert alert-danger mb-0 py-2">RFC 9457 · <code>ERR_SOURCE_INVALID</code> — Synthetic validation error.</div>'
                : st === 'offline'
                  ? '<div class="alert alert-warning mb-0 py-2">Offline — changes will retry when connection returns.</div>'
                  : '<div class="mr-mono small">OK · 3 synthetic records loaded (page 0 wire / 1 UI).</div>';
        html =
          '<div class="d-grid gap-3">' +
          '<div class="btn-group btn-group-sm" role="group">' +
          ['data', 'loading', 'empty', 'error', 'offline']
            .map(function (k) {
              return (
                '<button type="button" class="btn ' +
                (st === k ? 'btn-primary' : 'btn-outline-secondary') +
                '" data-ds-sim-state="' +
                k +
                '">' +
                esc(k) +
                '</button>'
              );
            })
            .join('') +
          '</div>' +
          '<div class="p-3 border rounded-2" style="background:var(--mr-surface-raised);">' +
          body +
          '</div>' +
          '</div>';
        jsApi = "setState('loading' | 'empty' | 'error' | 'offline' | 'data');";
        props = [
          [
            'state',
            'Prop',
            "'data' | 'loading' | 'empty' | 'error' | 'offline'",
            "'data'",
            'Active UI state rendered in the container.',
          ],
        ];
        break;
    }

    return { html: html, codeHtml: codeHtml || html, jsApi: jsApi, props: props };
  }

  function renderSidebar(ctx, slug) {
    var s = S(ctx);
    var l = langOf(ctx);
    var q = (localState.search || '').trim().toLowerCase();

    var html =
      '<aside class="mr-ds-sidebar" aria-label="Design System components">' +
      '<input type="search" class="mr-ds-sidebar__search" data-ds-search="1" ' +
      'value="' +
      esc(localState.search) +
      '" placeholder="' +
      esc(s.searchPlaceholder) +
      '" ' +
      'aria-label="' +
      esc(s.searchPlaceholder) +
      '" />' +
      '<a class="mr-ds-sidebar__overview' +
      (slug === 'overview' ? ' is-active' : '') +
      '" href="#overview" data-ds-route="overview">' +
      '<span>◈ ' +
      esc(s.overview) +
      '</span>' +
      '</a>';

    var totalShown = 0;
    FAMILIES.forEach(function (fam) {
      var famLabel = fam.label[l] || fam.label.es;
      var items = fam.items.filter(function (it) {
        if (!q) return true;
        var d = (it.desc[l] || it.desc.es || '').toLowerCase();
        return (
          it.title.toLowerCase().indexOf(q) !== -1 ||
          it.slug.toLowerCase().indexOf(q) !== -1 ||
          d.indexOf(q) !== -1 ||
          famLabel.toLowerCase().indexOf(q) !== -1
        );
      });
      if (!items.length) return;
      totalShown += items.length;
      var hasActive = items.some(function (it) {
        return it.slug === slug;
      });
      html +=
        '<details class="mr-ds-sidebar__family"' +
        (q || hasActive || fam.id === 'foundations' || fam.id === 'forms' ? ' open' : '') +
        '>' +
        '<summary><span>' +
        esc(famLabel) +
        '</span><span class="mr-ds-sidebar__family-count">' +
        items.length +
        '</span></summary>' +
        '<ul class="mr-ds-sidebar__list">' +
        items
          .map(function (it) {
            var isAct = it.slug === slug;
            return (
              '<li><a class="mr-ds-sidebar__link' +
              (isAct ? ' is-active' : '') +
              '" href="#' +
              esc(it.slug) +
              '" data-ds-route="' +
              esc(it.slug) +
              '">' +
              '<span>' +
              esc(it.title) +
              '</span>' +
              '</a></li>'
            );
          })
          .join('') +
        '</ul></details>';
    });

    if (!totalShown) {
      html += '<p class="small text-secondary mb-0">' + esc(s.searchEmpty) + '</p>';
    }
    html += '</aside>';
    return html;
  }

  function renderOverview(ctx) {
    var s = S(ctx);
    var l = langOf(ctx);
    var currentTheme = (ctx && ctx.state && ctx.state.theme) || 'dark';

    var html =
      '<div class="mr-ds-comp-head">' +
      '<div><div class="mr-ds-comp-head__badges"><span class="badge bg-primary">v1.0b · proto 6.9</span><span class="badge bg-secondary">' +
      esc(s.overview) +
      '</span></div>' +
      '<h1 class="mr-ds-comp-head__title">' +
      esc(s.portalTitle) +
      '</h1>' +
      '<p class="mr-ds-comp-head__desc">' +
      esc(s.overviewSub) +
      '</p></div>' +
      '</div>' +
      '<section class="mr-ds-section">' +
      '<div class="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-2">' +
      '<h2 class="mr-ds-section__title mb-0">' +
      esc(s.themeSwitcher) +
      '</h2>' +
      '<a class="btn btn-sm btn-primary" href="theme-studio.html">' +
      esc(s.openThemeStudio) +
      '</a>' +
      '</div>' +
      '<div class="mr-ds-theme-grid">' +
      THEMES.map(function (t) {
        return (
          '<button type="button" class="mr-ds-theme-btn" data-ds-set-theme="' +
          esc(t.id) +
          '" aria-pressed="' +
          (currentTheme === t.id) +
          '">' +
          '<span>' +
          esc(t.label) +
          '</span><span>' +
          (currentTheme === t.id ? '●' : '○') +
          '</span></button>'
        );
      }).join('') +
      '</div></section>';

    FAMILIES.forEach(function (fam) {
      var famLabel = fam.label[l] || fam.label.es;
      html +=
        '<section class="mr-ds-showcase-family">' +
        '<div class="mr-ds-showcase-family__head">' +
        '<h2 class="mr-ds-showcase-family__title">' +
        esc(famLabel) +
        '</h2>' +
        '<span class="small text-secondary mr-mono">' +
        esc(s.componentsCount(fam.items.length)) +
        '</span>' +
        '</div>' +
        '<div class="mr-ds-showcase-grid">' +
        fam.items
          .map(function (it) {
            return (
              '<a class="mr-ds-showcase-card" href="#' +
              esc(it.slug) +
              '" data-ds-route="' +
              esc(it.slug) +
              '">' +
              '<div class="mr-ds-showcase-card__top"><h3 class="mr-ds-showcase-card__title">' +
              esc(it.title) +
              '</h3>' +
              statusBadge(ctx, it.status) +
              '</div>' +
              '<p class="mr-ds-showcase-card__desc">' +
              esc(it.desc[l] || it.desc.es) +
              '</p>' +
              '<div class="mr-ds-showcase-card__meta"><span>#' +
              esc(it.slug) +
              '</span><span>→</span></div>' +
              '</a>'
            );
          })
          .join('') +
        '</div></section>';
    });
    return html;
  }

  function buildCasesForComponent(slug, spec, ctx) {
    var filterQ = (localState.selectFilterQuery || '').trim().toLowerCase();
    var filterOpts = [
      ['mkv', 'MKV (Matroska)'],
      ['mp4', 'MP4 (MPEG-4)'],
      ['mov', 'MOV (QuickTime)'],
      ['avi', 'AVI (Legacy)'],
      ['webm', 'WebM (VP9/AV1)'],
    ].filter(function (o) {
      return !filterQ || o[1].toLowerCase().indexOf(filterQ) !== -1 || o[0].indexOf(filterQ) !== -1;
    });

    if (slug === 'selects') {
      return [
        {
          id: 'basic',
          title: 'Básico',
          desc: 'Selector simple para elegir un único valor de un catálogo cerrado.',
          html:
            '<label class="mr-ds-demo-label" for="ds-sel-basic">Códec de vídeo</label>' +
            '<select id="ds-sel-basic" class="form-select form-select-sm" style="max-width:320px;">' +
            '<option value="hevc">HEVC 10-bit</option><option value="av1">AV1 Main10</option><option value="h264">H.264 High</option>' +
            '</select>',
          codeHtml:
            '<select class="form-select form-select-sm" aria-label="Codec">\n' +
            '  <option value="hevc">HEVC 10-bit</option>\n' +
            '  <option value="av1">AV1 Main10</option>\n' +
            '  <option value="h264">H.264 High</option>\n' +
            '</select>',
          jsApi:
            "const sel = document.querySelector('#ds-sel-basic');\nsel.addEventListener('change', (ev) => console.log(ev.target.value));",
        },
        {
          id: 'clearable',
          title: 'Con botón limpiar',
          desc: 'Permite restablecer el filtro opcional a vacío con un solo clic.',
          html:
            '<label class="mr-ds-demo-label" for="ds-sel-clear">Códec opcional</label>' +
            '<div class="input-group input-group-sm" style="max-width:320px;">' +
            '<select id="ds-sel-clear" class="form-select" data-ds-sel-clear="1">' +
            '<option value=""' + (!localState.selectClearable ? ' selected' : '') + '>— Ninguno —</option>' +
            '<option value="hevc"' + (localState.selectClearable === 'hevc' ? ' selected' : '') + '>HEVC 10-bit</option>' +
            '<option value="av1"' + (localState.selectClearable === 'av1' ? ' selected' : '') + '>AV1 Main10</option>' +
            '<option value="h264"' + (localState.selectClearable === 'h264' ? ' selected' : '') + '>H.264 High</option>' +
            '</select>' +
            '<button type="button" class="btn btn-outline-secondary" data-ds-sel-clear-btn="1" aria-label="Limpiar selección">✕</button>' +
            '</div>' +
            '<div class="mr-ds-demo-out mt-2" style="max-width:320px;">value: ' + esc(localState.selectClearable || 'null') + '</div>',
          codeHtml:
            '<div class="input-group input-group-sm">\n' +
            '  <select class="form-select"><option value="">— Ninguno —</option></select>\n' +
            '  <button type="button" class="btn btn-outline-secondary" aria-label="Limpiar">✕</button>\n' +
            '</div>',
          jsApi: "clearBtn.addEventListener('click', () => { sel.value = ''; });",
        },
        {
          id: 'filter',
          title: 'Con buscador',
          desc: 'Filtra las opciones por subcadena de etiqueta o identificador.',
          html:
            '<div class="d-grid gap-2" style="max-width:320px;">' +
            '<label class="mr-ds-demo-label" for="ds-sel-fq">Contenedor</label>' +
            '<input id="ds-sel-fq" class="form-control form-control-sm" type="search" placeholder="Filtrar contenedores…" value="' + esc(localState.selectFilterQuery) + '" data-ds-sel-fq="1" />' +
            '<select class="form-select form-select-sm" data-ds-sel-fval="1">' +
            (filterOpts.length
              ? filterOpts.map(function (o) {
                  return '<option value="' + o[0] + '"' + (localState.selectFilterValue === o[0] ? ' selected' : '') + '>' + esc(o[1]) + '</option>';
                }).join('')
              : '<option value="" disabled>Sin coincidencias</option>') +
            '</select></div>',
          codeHtml:
            '<input class="form-control form-control-sm" type="search" placeholder="Filtrar…" />\n' +
            '<select class="form-select form-select-sm">...</select>',
          jsApi: "input.addEventListener('input', () => filterOptions(input.value));",
        },
        {
          id: 'sizes',
          title: 'Tamaños sm / md',
          desc: 'Usa sm en barras de herramientas densas y md en formularios principales.',
          html:
            '<div class="mr-ds-demo-grid">' +
            '<div class="mr-ds-demo-card"><label class="mr-ds-demo-label" for="ds-sel-sz-sm">Compacto (sm)</label><select id="ds-sel-sz-sm" class="form-select form-select-sm"><option>1080p Full HD</option><option>2160p 4K UHD</option></select></div>' +
            '<div class="mr-ds-demo-card"><label class="mr-ds-demo-label" for="ds-sel-sz-md">Estándar (md)</label><select id="ds-sel-sz-md" class="form-select"><option>1080p Full HD</option><option>2160p 4K UHD</option></select></div>' +
            '</div>',
          codeHtml:
            '<select class="form-select form-select-sm">...</select>\n' +
            '<select class="form-select">...</select>',
          jsApi: '/* Usa .form-select-sm para sm o .form-select para md */',
        },
        {
          id: 'invalid',
          title: 'Estado de error',
          desc: 'Comunica errores de validación con .is-invalid y aria-invalid="true".',
          html:
            '<div style="max-width:320px;">' +
            '<label class="mr-ds-demo-label" for="ds-sel-err">Perfil destino</label>' +
            '<select id="ds-sel-err" class="form-select form-select-sm is-invalid" aria-invalid="true"><option value="">Selecciona un perfil…</option><option value="std">Standard</option></select>' +
            '<div class="invalid-feedback d-block">El perfil destino es obligatorio.</div>' +
            '</div>',
          codeHtml:
            '<select class="form-select form-select-sm is-invalid" aria-invalid="true">\n' +
            '  <option value="">Selecciona un perfil…</option>\n' +
            '</select>\n<div class="invalid-feedback d-block">El perfil destino es obligatorio.</div>',
          jsApi: "sel.setAttribute('aria-invalid', 'true'); sel.classList.add('is-invalid');",
        },
        {
          id: 'disabled',
          title: 'Deshabilitado',
          desc: 'Bloquea cambios cuando el valor está fijado por política o permiso.',
          html:
            '<div style="max-width:320px;">' +
            '<label class="mr-ds-demo-label" for="ds-sel-dis">Modo de escritura</label>' +
            '<select id="ds-sel-dis" class="form-select form-select-sm" disabled><option>Bloqueado por política</option></select>' +
            '</div>',
          codeHtml: '<select class="form-select form-select-sm" disabled><option>Bloqueado por política</option></select>',
          jsApi: 'sel.disabled = true;',
        },
      ];
    }

    if (slug === 'multi-select') {
      return [
        {
          id: 'basic',
          title: 'Básico: Checkboxes + Seleccionar todo',
          desc: 'Selección múltiple sobre una lista cerrada de opciones con botón Seleccionar todo.',
          html: '<div id="ds-ms-basic" class="mr-ds-demo-host" style="max-width:360px;"></div><div id="ds-ms-basic-out" class="mr-ds-demo-out mt-2" style="max-width:360px;"></div>',
          codeHtml: '<div id="ds-ms-basic"></div>',
          jsApi: "window.MovieRecordMultiSelect.render(el, {\n  options: codecs,\n  value: ['hevc', 'av1'],\n  size: 'sm',\n  onChange: (vals) => console.log(vals)\n});",
        },
        {
          id: 'filter',
          title: 'Con buscador y limpiar',
          desc: 'Incluye campo de búsqueda dentro del panel desplegable y botón rápido para vaciar la selección.',
          html: '<div id="ds-ms-filter" class="mr-ds-demo-host" style="max-width:360px;"></div>',
          codeHtml: '<div id="ds-ms-filter"></div>',
          jsApi: "window.MovieRecordMultiSelect.render(el, {\n  options: codecs,\n  value: ['hevc'],\n  clearable: true,\n  filter: true,\n  size: 'sm'\n});",
        },
        {
          id: 'max-labels',
          title: 'Máximo de etiquetas (+N)',
          desc: 'Colapsa las etiquetas excedentes en un resumen +N para mantener compactas las barras de herramientas.',
          html: '<div id="ds-ms-max" class="mr-ds-demo-host" style="max-width:360px;"></div><div id="ds-ms-max-out" class="mr-ds-demo-out mt-2" style="max-width:360px;"></div>',
          codeHtml: '<div id="ds-ms-max"></div>',
          jsApi: "window.MovieRecordMultiSelect.render(el, {\n  options: codecs,\n  value: ['hevc', 'av1', 'h264'],\n  maxSelectedLabels: 1\n});",
        },
        {
          id: 'size-md',
          title: 'Tamaño estándar md',
          desc: 'Altura y padding cómodos para formularios de edición fuera de barras compactas.',
          html: '<div id="ds-ms-md" class="mr-ds-demo-host" style="max-width:360px;"></div>',
          codeHtml: '<div id="ds-ms-md"></div>',
          jsApi: "window.MovieRecordMultiSelect.render(el, {\n  options: codecs.slice(0, 3),\n  value: ['hevc'],\n  filter: false,\n  size: 'md'\n});",
        },
        {
          id: 'invalid',
          title: 'Validación / Error',
          desc: 'Resalta el borde de error y expone aria-invalid="true" cuando falta una selección obligatoria.',
          html: '<div id="ds-ms-invalid" class="mr-ds-demo-host" style="max-width:360px;"></div><p class="mr-ds-demo-hint text-danger mt-1">Selecciona al menos un códec.</p>',
          codeHtml: '<div id="ds-ms-invalid"></div>',
          jsApi: 'window.MovieRecordMultiSelect.render(el, { options: codecs, value: [], invalid: true });',
        },
        {
          id: 'disabled',
          title: 'Deshabilitado / Solo lectura',
          desc: 'Impide modificar la selección manteniendo visibles los valores actuales.',
          html: '<div id="ds-ms-disabled" class="mr-ds-demo-host" style="max-width:360px;"></div>',
          codeHtml: '<div id="ds-ms-disabled"></div>',
          jsApi: "window.MovieRecordMultiSelect.render(el, { options: codecs, value: ['hevc'], disabled: true });",
        },
      ];
    }

    if (slug === 'tag-picker') {
      return [
        {
          id: 'search-only',
          title: 'Búsqueda y autocompletado (allowCreate: false)',
          desc: 'Muestra chips removibles y un botón + para elegir exclusivamente entre etiquetas existentes.',
          html: '<div id="ds-tp-closed" class="mr-ds-demo-host" style="max-width:420px;"></div><div id="ds-tp-closed-out" class="mr-ds-demo-out mt-2" style="max-width:420px;"></div>',
          codeHtml: '<div id="ds-tp-closed"></div>',
          jsApi: "window.MovieRecordTagPicker.render(el, {\n  options: genres,\n  selected: ['Sci-Fi'],\n  allowCreate: false,\n  onChange: (vals) => console.log(vals)\n});",
        },
        {
          id: 'create',
          title: 'Creación de etiquetas personales (allowCreate: true)',
          desc: 'Permite crear nuevas etiquetas al vuelo cuando el texto introducido no coincide con ninguna opción.',
          html: '<div id="ds-tp-create" class="mr-ds-demo-host" style="max-width:420px;"></div><div id="ds-tp-create-out" class="mr-ds-demo-out mt-2" style="max-width:420px;"></div>',
          codeHtml: '<div id="ds-tp-create"></div>',
          jsApi: "window.MovieRecordTagPicker.render(el, {\n  options: genres,\n  selected: ['Documentary'],\n  allowCreate: true\n});",
        },
        {
          id: 'master',
          title: 'Vinculado a Maestro con confirmación',
          desc: 'Al crear un valor nuevo, solicita confirmación antes de darlo de alta en el maestro global.',
          html: '<div id="ds-tp-master" class="mr-ds-demo-host" style="max-width:420px;"></div><p class="mr-ds-demo-hint mt-1">Abre un diálogo de confirmación antes de añadir una entrada al maestro Genres.</p>',
          codeHtml: '<div id="ds-tp-master"></div>',
          jsApi: "window.MovieRecordTagPicker.render(el, {\n  options: genres,\n  selected: ['Classic'],\n  allowCreate: true,\n  masterName: 'Genres',\n  onCreateMaster: (name) => console.log('master created:', name)\n});",
        },
        {
          id: 'readonly',
          title: 'Solo lectura',
          desc: 'Renderiza los chips activos sin botón de añadir ni controles de eliminación.',
          html: '<div id="ds-tp-readonly" class="mr-ds-demo-host" style="max-width:420px;"></div>',
          codeHtml: '<div id="ds-tp-readonly"></div>',
          jsApi: "window.MovieRecordTagPicker.render(el, { options: genres, selected: ['Sci-Fi', 'Drama'], readOnly: true });",
        },
      ];
    }

    if (slug === 'buttons') {
      return [
        {
          id: 'semantic',
          title: 'Variantes semánticas',
          desc: 'Acciones principales, secundarias y destructivas alineadas con los tokens semánticos.',
          html:
            '<div class="d-flex flex-wrap align-items-center gap-2">' +
            '<button type="button" class="btn btn-primary">Primary</button>' +
            '<button type="button" class="btn btn-secondary">Secondary</button>' +
            '<button type="button" class="btn btn-success">Approve</button>' +
            '<button type="button" class="btn btn-danger">Delete</button>' +
            '</div>',
          codeHtml:
            '<button type="button" class="btn btn-primary">Primary</button>\n' +
            '<button type="button" class="btn btn-secondary">Secondary</button>\n' +
            '<button type="button" class="btn btn-success">Approve</button>\n' +
            '<button type="button" class="btn btn-danger">Delete</button>',
          jsApi: "btn.addEventListener('click', (ev) => { /* action */ });",
        },
        {
          id: 'outline',
          title: 'Botones outline',
          desc: 'Menor peso visual para acciones complementarias en barras y tarjetas.',
          html:
            '<div class="d-flex flex-wrap align-items-center gap-2">' +
            '<button type="button" class="btn btn-outline-primary">Outline Primary</button>' +
            '<button type="button" class="btn btn-outline-secondary">Outline Secondary</button>' +
            '<button type="button" class="btn btn-outline-danger">Outline Danger</button>' +
            '</div>',
          codeHtml:
            '<button type="button" class="btn btn-outline-primary">Outline Primary</button>\n' +
            '<button type="button" class="btn btn-outline-secondary">Outline Secondary</button>\n' +
            '<button type="button" class="btn btn-outline-danger">Outline Danger</button>',
          jsApi: '/* Variantes outline compatibles con dark y light themes */',
        },
        {
          id: 'sizes',
          title: 'Tamaños sm / md / lg',
          desc: 'Escala proporcional según jerarquía y densidad de la vista.',
          html:
            '<div class="d-flex flex-wrap align-items-center gap-2">' +
            '<button type="button" class="btn btn-sm btn-primary">Small (sm)</button>' +
            '<button type="button" class="btn btn-primary">Default (md)</button>' +
            '<button type="button" class="btn btn-lg btn-primary">Large (lg)</button>' +
            '</div>',
          codeHtml:
            '<button type="button" class="btn btn-sm btn-primary">Small (sm)</button>\n' +
            '<button type="button" class="btn btn-primary">Default (md)</button>\n' +
            '<button type="button" class="btn btn-lg btn-primary">Large (lg)</button>',
          jsApi: '/* Clases: .btn-sm | default | .btn-lg */',
        },
        {
          id: 'states',
          title: 'Estados deshabilitado y cargando',
          desc: 'Bloquea clics duplicados mientras una operación asíncrona está en curso.',
          html:
            '<div class="d-flex flex-wrap align-items-center gap-2">' +
            '<button type="button" class="btn btn-outline-secondary" disabled>Disabled</button>' +
            '<button type="button" class="btn btn-primary" disabled><span class="spinner-border spinner-border-sm me-2" aria-hidden="true"></span>Guardando…</button>' +
            '</div>',
          codeHtml:
            '<button type="button" class="btn btn-outline-secondary" disabled>Disabled</button>\n' +
            '<button type="button" class="btn btn-primary" disabled>\n  <span class="spinner-border spinner-border-sm me-2" aria-hidden="true"></span>Guardando…\n</button>',
          jsApi: 'btn.disabled = true;',
        },
      ];
    }

    if (slug === 'inputs') {
      return [
        {
          id: 'text',
          title: 'Texto y búsqueda',
          desc: 'Campos estándar para títulos, rutas y filtros rápidos.',
          html:
            '<div class="mr-ds-demo-grid">' +
            '<div class="mr-ds-demo-card"><label class="mr-ds-demo-label" for="ds-in-basic">Texto básico</label><input id="ds-in-basic" class="form-control form-control-sm" type="text" placeholder="Synthetic title…" /></div>' +
            '<div class="mr-ds-demo-card"><label class="mr-ds-demo-label" for="ds-in-search">Búsqueda</label><input id="ds-in-search" class="form-control form-control-sm" type="search" placeholder="Buscar en catálogo…" /></div>' +
            '</div>',
          codeHtml:
            '<input class="form-control form-control-sm" type="text" placeholder="Synthetic title…" />\n' +
            '<input class="form-control form-control-sm" type="search" placeholder="Buscar en catálogo…" />',
          jsApi: "input.addEventListener('input', () => validate(input.value));",
        },
        {
          id: 'password',
          title: 'Contraseña y textarea',
          desc: 'Entrada enmascarada para credenciales y área multilínea para notas o sinopsis.',
          html:
            '<div class="mr-ds-demo-grid">' +
            '<div class="mr-ds-demo-card"><label class="mr-ds-demo-label" for="ds-in-pw">Contraseña</label><input id="ds-in-pw" class="form-control form-control-sm" type="password" value="synthetic-pass" /></div>' +
            '<div class="mr-ds-demo-card"><label class="mr-ds-demo-label" for="ds-in-ta">Notas</label><textarea id="ds-in-ta" class="form-control form-control-sm" rows="2" placeholder="Observaciones técnicas…"></textarea></div>' +
            '</div>',
          codeHtml:
            '<input class="form-control form-control-sm" type="password" />\n' +
            '<textarea class="form-control form-control-sm" rows="2"></textarea>',
          jsApi: '/* Usa rows="2..4" para descripciones cortas */',
        },
        {
          id: 'checks',
          title: 'Checkboxes, radios y switches',
          desc: 'Controles booleanos y de elección exclusiva accesibles por teclado.',
          html:
            '<div class="d-flex flex-wrap gap-4 align-items-center">' +
            '<div class="form-check"><input class="form-check-input" type="checkbox" id="ds-chk-1" checked><label class="form-check-label small" for="ds-chk-1">Incluir subtítulos</label></div>' +
            '<div class="form-check"><input class="form-check-input" type="radio" name="ds-rad" id="ds-rad-1" checked><label class="form-check-label small" for="ds-rad-1">Estándar</label></div>' +
            '<div class="form-check form-switch"><input class="form-check-input" type="checkbox" role="switch" id="ds-sw-1" checked><label class="form-check-label small" for="ds-sw-1">Auto-escanear</label></div>' +
            '</div>',
          codeHtml:
            '<div class="form-check"><input class="form-check-input" type="checkbox" checked><label class="form-check-label">Incluir subtítulos</label></div>\n' +
            '<div class="form-check form-switch"><input class="form-check-input" type="checkbox" role="switch" checked><label class="form-check-label">Auto-escanear</label></div>',
          jsApi: "sw.addEventListener('change', (ev) => console.log(ev.target.checked));",
        },
        {
          id: 'validation',
          title: 'Validación y deshabilitado',
          desc: 'Estados visuales claros para errores de formato y campos de solo lectura.',
          html:
            '<div class="mr-ds-demo-grid">' +
            '<div class="mr-ds-demo-card"><label class="mr-ds-demo-label" for="ds-in-err">Estado inválido</label><input id="ds-in-err" class="form-control form-control-sm is-invalid" type="text" value="bad/path:?" aria-invalid="true" /><div class="invalid-feedback d-block">Contiene caracteres no permitidos.</div></div>' +
            '<div class="mr-ds-demo-card"><label class="mr-ds-demo-label" for="ds-in-dis">Deshabilitado</label><input id="ds-in-dis" class="form-control form-control-sm" type="text" value="Solo lectura" disabled /></div>' +
            '</div>',
          codeHtml:
            '<input class="form-control form-control-sm is-invalid" aria-invalid="true" />\n' +
            '<input class="form-control form-control-sm" disabled />',
          jsApi: "input.setAttribute('aria-invalid', 'true');",
        },
      ];
    }

    var found = findItem(slug);
    var l = langOf(ctx);
    return [
      {
        id: 'overview',
        title: (found && found.item.title) || slug,
        desc: (found && (found.item.desc[l] || found.item.desc.es)) || '',
        html: spec.html,
        codeHtml: spec.codeHtml,
        jsApi: spec.jsApi,
      },
    ];
  }

  function renderToc(cases, s) {
    var links = cases.map(function (c, idx) {
      return (
        '<li><a class="mr-ds-toc__link' +
        (idx === 0 ? ' is-active' : '') +
        '" href="#ds-case-' +
        esc(c.id) +
        '" data-ds-toc-link="ds-case-' +
        esc(c.id) +
        '">' +
        esc(c.title) +
        '</a></li>'
      );
    });
    links.push(
      '<li><a class="mr-ds-toc__link" href="#ds-case-api" data-ds-toc-link="ds-case-api">' +
        esc(s.apiTitle) +
        '</a></li>',
    );
    links.push(
      '<li><a class="mr-ds-toc__link" href="#ds-case-usage" data-ds-toc-link="ds-case-usage">' +
        esc(s.usageTitle) +
        '</a></li>',
    );
    return (
      '<aside class="mr-ds-toc" aria-label="En esta página">' +
      '<h2 class="mr-ds-toc__title">En esta página</h2>' +
      '<ul class="mr-ds-toc__list">' +
      links.join('') +
      '</ul>' +
      '</aside>'
    );
  }

  function renderComponentPage(ctx, slug) {
    var s = S(ctx);
    var l = langOf(ctx);
    var found = findItem(slug);
    if (!found) return renderOverview(ctx);
    var fam = found.family;
    var item = found.item;
    var spec = buildComponentSpec(slug, ctx);
    var cases = buildCasesForComponent(slug, spec, ctx);
    var famLabel = fam.label[l] || fam.label.es;
    var usageText =
      (USAGE_COPY[slug] && (USAGE_COPY[slug][l] || USAGE_COPY[slug].es)) ||
      item.desc[l] ||
      item.desc.es;

    var casesHtml = cases
      .map(function (c) {
        return (
          '<section class="mr-ds-case" id="ds-case-' +
          esc(c.id) +
          '" data-ds-case-id="' +
          esc(c.id) +
          '">' +
          '<div>' +
          '<h2 class="mr-ds-case__title">' +
          esc(c.title) +
          '</h2>' +
          (c.desc ? '<p class="mr-ds-case__desc">' + esc(c.desc) + '</p>' : '') +
          '</div>' +
          '<div class="mr-ds-codepanel">' +
          '<div class="mr-ds-codepanel__bar">' +
          '<div class="mr-ds-codepanel__tabs" role="tablist">' +
          '<button type="button" role="tab" class="mr-ds-codepanel__tab" data-ds-case-tab="preview" aria-selected="true">' +
          esc(s.tabPreview) +
          '</button>' +
          '<button type="button" role="tab" class="mr-ds-codepanel__tab" data-ds-case-tab="html" aria-selected="false">' +
          esc(s.tabHtml) +
          '</button>' +
          '<button type="button" role="tab" class="mr-ds-codepanel__tab" data-ds-case-tab="js" aria-selected="false">' +
          esc(s.tabJs) +
          '</button>' +
          '</div>' +
          '<button type="button" class="btn btn-sm btn-outline-secondary" data-ds-case-copy="' +
          esc(c.id) +
          '">' +
          esc(s.copy) +
          '</button>' +
          '</div>' +
          '<div class="p-3" data-ds-case-panel="preview">' +
          '<div class="mr-ds-case__stage">' +
          c.html +
          '</div>' +
          '</div>' +
          '<pre class="mr-ds-codepanel__pre" data-ds-case-panel="html" data-ds-case-raw-html="' +
          esc(c.id) +
          '" hidden></pre>' +
          '<pre class="mr-ds-codepanel__pre" data-ds-case-panel="js" data-ds-case-raw-js="' +
          esc(c.id) +
          '" hidden></pre>' +
          '</div>' +
          '</section>'
        );
      })
      .join('');

    return {
      cases: cases,
      html:
        '<div class="mr-ds-comp-head">' +
        '<div>' +
        '<div class="mr-ds-comp-head__badges">' +
        '<span class="badge bg-secondary">' +
        esc(famLabel) +
        '</span>' +
        statusBadge(ctx, item.status) +
        '<span class="badge bg-dark border mr-mono">#' +
        esc(item.slug) +
        '</span>' +
        '</div>' +
        '<h1 class="mr-ds-comp-head__title">' +
        esc(item.title) +
        '</h1>' +
        '<p class="mr-ds-comp-head__desc">' +
        esc(item.desc[l] || item.desc.es) +
        '</p>' +
        '</div>' +
        '<div class="mr-page-head__actions">' +
        '<a class="btn btn-sm btn-outline-secondary" href="#overview" data-ds-route="overview">' +
        esc(s.backShowcase) +
        '</a>' +
        '</div>' +
        '</div>' +
        casesHtml +
        '<section class="mr-ds-case" id="ds-case-api">' +
        '<h2 class="mr-ds-case__title">' +
        esc(s.apiTitle) +
        '</h2>' +
        '<div class="mr-ds-props-wrap"><table class="mr-ds-props-table">' +
        '<thead><tr><th>' +
        esc(s.colName) +
        '</th><th>' +
        esc(s.colKind) +
        '</th><th>' +
        esc(s.colType) +
        '</th><th>' +
        esc(s.colDefault) +
        '</th><th>' +
        esc(s.colDesc) +
        '</th></tr></thead>' +
        '<tbody>' +
        spec.props
          .map(function (row) {
            return (
              '<tr><td><code>' +
              esc(row[0]) +
              '</code></td><td>' +
              esc(row[1]) +
              '</td>' +
              '<td><code>' +
              esc(row[2]) +
              '</code></td><td><code>' +
              esc(row[3]) +
              '</code></td><td>' +
              esc(row[4]) +
              '</td></tr>'
            );
          })
          .join('') +
        '</tbody></table></div>' +
        '</section>' +
        '<section class="mr-ds-case" id="ds-case-usage">' +
        '<h2 class="mr-ds-case__title">' +
        esc(s.usageTitle) +
        '</h2>' +
        '<p class="mb-0 small text-secondary" style="max-width:68ch;">' +
        esc(usageText) +
        '</p>' +
        '</section>',
    };
  }

  function render(ctx) {
    var slug = activeSlug();
    syncBreadcrumb(ctx, slug);
    var s = S(ctx);
    if (slug === 'overview') {
      return (
        '<div class="mr-ds-layout">' +
        renderSidebar(ctx, slug) +
        '<div id="ds-showroom-body">' +
        renderOverview(ctx) +
        '</div>' +
        '</div>'
      );
    }
    var page = renderComponentPage(ctx, slug);
    return (
      '<div class="mr-ds-layout mr-ds-layout--component">' +
      renderSidebar(ctx, slug) +
      '<div id="ds-showroom-body">' +
      page.html +
      '</div>' +
      renderToc(page.cases, s) +
      '</div>'
    );
  }

  function rerender(root, ctx) {
    if (!root) return;
    root.innerHTML = render(ctx);
    bind(root, ctx);
  }

  function bindInteractiveComponents(root, slug, ctx) {
    var l = langOf(ctx);

    if (slug === 'multi-select' && window.MovieRecordMultiSelect) {
      var codecs = [
        { value: 'hevc', label: 'HEVC 10-bit' },
        { value: 'av1', label: 'AV1 Main10' },
        { value: 'h264', label: 'H.264 High' },
        { value: 'vp9', label: 'VP9' },
        { value: 'prores', label: 'ProRes 422' },
      ];
      var basicOut = root.querySelector('#ds-ms-basic-out');
      var setOut = function (el, vals) {
        if (el) el.textContent = 'selected: [' + vals.join(', ') + ']';
      };
      setOut(basicOut, ['hevc', 'av1']);
      window.MovieRecordMultiSelect.render(root.querySelector('#ds-ms-basic'), {
        lang: l,
        options: codecs,
        value: ['hevc', 'av1'],
        clearable: true,
        filter: true,
        size: 'sm',
        onChange: function (vals) {
          setOut(basicOut, vals);
        },
      });

      var msFilterEl = root.querySelector('#ds-ms-filter');
      if (msFilterEl) {
        window.MovieRecordMultiSelect.render(msFilterEl, {
          lang: l,
          options: codecs,
          value: ['hevc'],
          clearable: true,
          filter: true,
          size: 'sm',
        });
      }

      var maxOut = root.querySelector('#ds-ms-max-out');
      setOut(maxOut, ['hevc', 'av1', 'h264']);
      window.MovieRecordMultiSelect.render(root.querySelector('#ds-ms-max'), {
        lang: l,
        options: codecs,
        value: ['hevc', 'av1', 'h264'],
        maxSelectedLabels: 1,
        clearable: true,
        filter: true,
        size: 'sm',
        onChange: function (vals) {
          setOut(maxOut, vals);
        },
      });

      window.MovieRecordMultiSelect.render(root.querySelector('#ds-ms-md'), {
        lang: l,
        options: codecs.slice(0, 3),
        value: ['hevc'],
        filter: false,
        size: 'md',
      });

      window.MovieRecordMultiSelect.render(root.querySelector('#ds-ms-invalid'), {
        lang: l,
        options: codecs,
        value: [],
        invalid: true,
        size: 'sm',
      });

      window.MovieRecordMultiSelect.render(root.querySelector('#ds-ms-disabled'), {
        lang: l,
        options: codecs,
        value: ['hevc'],
        disabled: true,
        size: 'sm',
      });
    }

    if (slug === 'tag-picker' && window.MovieRecordTagPicker) {
      var genres = ['Sci-Fi', 'Drama', 'Documentary', 'Classic', 'Thriller'];
      var closedOut = root.querySelector('#ds-tp-closed-out');
      var createOut = root.querySelector('#ds-tp-create-out');
      var setTpOut = function (el, vals) {
        if (el) el.textContent = 'tags: [' + vals.join(', ') + ']';
      };
      setTpOut(closedOut, ['Sci-Fi']);
      window.MovieRecordTagPicker.render(root.querySelector('#ds-tp-closed'), {
        options: genres.slice(),
        selected: ['Sci-Fi'],
        allowCreate: false,
        onChange: function (vals) {
          setTpOut(closedOut, vals);
        },
      });

      setTpOut(createOut, ['Documentary']);
      window.MovieRecordTagPicker.render(root.querySelector('#ds-tp-create'), {
        options: genres.slice(),
        selected: ['Documentary'],
        allowCreate: true,
        onChange: function (vals) {
          setTpOut(createOut, vals);
        },
      });

      window.MovieRecordTagPicker.render(root.querySelector('#ds-tp-master'), {
        options: genres.slice(),
        selected: ['Classic'],
        allowCreate: true,
        masterName: 'Genres',
        onCreateMaster: function (val) {
          if (ctx && typeof ctx.showToast === 'function') {
            ctx.showToast({
              tone: 'success',
              title: 'Master updated',
              message: 'Added «' + val + '» to Genres.',
            });
          }
        },
      });

      window.MovieRecordTagPicker.render(root.querySelector('#ds-tp-readonly'), {
        options: genres.slice(),
        selected: ['Sci-Fi', 'Drama'],
        readOnly: true,
      });
    }

    if (slug === 'selects') {
      var clearSel = root.querySelector('[data-ds-sel-clear]');
      if (clearSel) {
        clearSel.addEventListener('change', function () {
          localState.selectClearable = clearSel.value;
          rerender(root, ctx);
        });
      }
      var clearBtn = root.querySelector('[data-ds-sel-clear-btn]');
      if (clearBtn) {
        clearBtn.addEventListener('click', function () {
          localState.selectClearable = '';
          rerender(root, ctx);
        });
      }
      var fq = root.querySelector('[data-ds-sel-fq]');
      if (fq) {
        fq.addEventListener('input', function () {
          var pos = fq.selectionStart;
          localState.selectFilterQuery = fq.value;
          rerender(root, ctx);
          var next = root.querySelector('[data-ds-sel-fq]');
          if (next) {
            next.focus();
            try {
              next.setSelectionRange(pos, pos);
            } catch (err) {}
          }
        });
      }
      var fval = root.querySelector('[data-ds-sel-fval]');
      if (fval) {
        fval.addEventListener('change', function () {
          localState.selectFilterValue = fval.value;
        });
      }
    }
  }

  function bind(root, ctx) {
    if (!root) return;
    var slug = activeSlug();

    // Populate per-case code blocks via textContent (never innerHTML)
    var casesList = [];
    if (slug !== 'overview') {
      var spec = buildComponentSpec(slug, ctx);
      casesList = buildCasesForComponent(slug, spec, ctx);
      casesList.forEach(function (c) {
        var htmlPre = root.querySelector('[data-ds-case-raw-html="' + c.id + '"]');
        var jsPre = root.querySelector('[data-ds-case-raw-js="' + c.id + '"]');
        if (htmlPre) htmlPre.textContent = c.codeHtml || '';
        if (jsPre) jsPre.textContent = c.jsApi || '';
      });
    }

    bindInteractiveComponents(root, slug, ctx);

    // Per-case independent tabs (Vista previa | HTML | JS API) & Copy
    root.querySelectorAll('.mr-ds-case[data-ds-case-id]').forEach(function (section) {
      var caseId = section.getAttribute('data-ds-case-id');
      var activeCaseTab = 'preview';
      var tabBtns = section.querySelectorAll('[data-ds-case-tab]');
      var panels = section.querySelectorAll('[data-ds-case-panel]');
      tabBtns.forEach(function (btn) {
        btn.addEventListener('click', function () {
          activeCaseTab = btn.getAttribute('data-ds-case-tab') || 'preview';
          tabBtns.forEach(function (b) {
            b.setAttribute(
              'aria-selected',
              String(b.getAttribute('data-ds-case-tab') === activeCaseTab),
            );
          });
          panels.forEach(function (p) {
            p.hidden = p.getAttribute('data-ds-case-panel') !== activeCaseTab;
          });
        });
      });
      var caseCopyBtn = section.querySelector('[data-ds-case-copy="' + caseId + '"]');
      if (caseCopyBtn) {
        caseCopyBtn.addEventListener('click', function () {
          var foundCase = casesList.filter(function (x) {
            return x.id === caseId;
          })[0];
          if (!foundCase) return;
          var payload = activeCaseTab === 'js' ? foundCase.jsApi : foundCase.codeHtml;
          copyText(payload || '', caseCopyBtn, ctx);
        });
      }
    });

    // Right Bookmarks TOC click + IntersectionObserver scroll spy
    var tocLinks = root.querySelectorAll('[data-ds-toc-link]');
    var setActiveToc = function (targetId) {
      tocLinks.forEach(function (lnk) {
        lnk.classList.toggle('is-active', lnk.getAttribute('data-ds-toc-link') === targetId);
      });
    };
    tocLinks.forEach(function (lnk) {
      lnk.addEventListener('click', function (ev) {
        var targetId = lnk.getAttribute('data-ds-toc-link');
        var targetEl = targetId ? document.getElementById(targetId) : null;
        if (targetEl) {
          ev.preventDefault();
          setActiveToc(targetId);
          targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    });
    if (window.__mrDsTocObserver && typeof window.__mrDsTocObserver.disconnect === 'function') {
      window.__mrDsTocObserver.disconnect();
      window.__mrDsTocObserver = null;
    }
    if (tocLinks.length && typeof IntersectionObserver !== 'undefined') {
      var observed = [];
      tocLinks.forEach(function (lnk) {
        var targetId = lnk.getAttribute('data-ds-toc-link');
        var targetEl = targetId ? document.getElementById(targetId) : null;
        if (targetEl) observed.push(targetEl);
      });
      if (observed.length) {
        var obs = new IntersectionObserver(
          function (entries) {
            var visible = entries.filter(function (e) {
              return e.isIntersecting;
            });
            if (visible.length) {
              setActiveToc(visible[0].target.id);
            }
          },
          { rootMargin: '-15% 0px -65% 0px', threshold: 0 },
        );
        observed.forEach(function (el) {
          obs.observe(el);
        });
        window.__mrDsTocObserver = obs;
      }
    }

    // Sidebar search filter
    var searchEl = root.querySelector('[data-ds-search]');
    if (searchEl) {
      searchEl.addEventListener('input', function () {
        var pos = searchEl.selectionStart;
        localState.search = searchEl.value;
        rerender(root, ctx);
        var next = root.querySelector('[data-ds-search]');
        if (next) {
          next.focus();
          try {
            next.setSelectionRange(pos, pos);
          } catch (err) {}
        }
      });
    }

    // Hash route links
    root.querySelectorAll('[data-ds-route]').forEach(function (link) {
      link.addEventListener('click', function (ev) {
        var target = link.getAttribute('data-ds-route') || 'overview';
        ev.preventDefault();
        if (window.location.hash !== '#' + target) {
          window.location.hash = '#' + target;
        }
        localState.codeTab = 'preview';
        rerender(root, ctx);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    });

    // Listen once for external hashchange
    if (!window.__mrDsHashBound) {
      window.__mrDsHashBound = true;
      window.addEventListener('hashchange', function () {
        var host = document.getElementById('ds-showroom-host');
        if (host && window.MovieRecordDsShowroom) {
          rerender(host, ctx);
        }
      });
    }

    // Code panel tabs (Vista previa | HTML | JS API)
    root.querySelectorAll('[data-ds-code-tab]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        localState.codeTab = btn.getAttribute('data-ds-code-tab') || 'preview';
        rerender(root, ctx);
      });
    });

    // Copy button
    var copyBtn = root.querySelector('[data-ds-copy]');
    if (copyBtn && slug !== 'overview') {
      copyBtn.addEventListener('click', function () {
        var sp = buildComponentSpec(slug, ctx);
        var payload = localState.codeTab === 'js' ? sp.jsApi : sp.codeHtml;
        copyText(payload, copyBtn, ctx);
      });
    }

    // Theme switcher
    root.querySelectorAll('[data-ds-set-theme]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var theme = btn.getAttribute('data-ds-set-theme');
        if (ctx && typeof ctx.onPrefChange === 'function') {
          ctx.onPrefChange('theme', theme);
        } else {
          document.documentElement.setAttribute('data-theme', theme);
        }
        if (ctx && ctx.state) ctx.state.theme = theme;
        rerender(root, ctx);
      });
    });

    // Density switcher
    root.querySelectorAll('[data-ds-set-density]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var density = btn.getAttribute('data-ds-set-density');
        if (ctx && typeof ctx.onPrefChange === 'function') {
          ctx.onPrefChange('density', density);
        } else {
          document.documentElement.setAttribute('data-density', density);
        }
      });
    });

    // Header size switcher
    root.querySelectorAll('[data-ds-set-header]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var headerSize = btn.getAttribute('data-ds-set-header');
        if (ctx && typeof ctx.onPrefChange === 'function') {
          ctx.onPrefChange('headerSize', headerSize);
        } else {
          document.documentElement.setAttribute('data-header-size', headerSize);
        }
      });
    });

    // Folder, rating, knob, pagination, tabs, picklist, triple confirm
    root.querySelectorAll('[data-ds-folder]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        localState.folderDemo = btn.getAttribute('data-ds-folder');
        rerender(root, ctx);
      });
    });
    root.querySelectorAll('[data-ds-rating]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        localState.ratingDemo = Number(btn.getAttribute('data-ds-rating')) || 1;
        rerender(root, ctx);
      });
    });
    var knobEl = root.querySelector('[data-ds-knob]');
    if (knobEl) {
      knobEl.addEventListener('input', function () {
        localState.knobDemo = Number(knobEl.value) || 0;
        rerender(root, ctx);
      });
    }
    root.querySelectorAll('[data-ds-page]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        localState.pageDemo = Number(btn.getAttribute('data-ds-page')) || 1;
        rerender(root, ctx);
      });
    });
    root.querySelectorAll('[data-ds-tab-demo]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        localState.activeTabDemo = btn.getAttribute('data-ds-tab-demo') || 'overview';
        rerender(root, ctx);
      });
    });
    root.querySelectorAll('[data-ds-pick-to]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var to = btn.getAttribute('data-ds-pick-to');
        var val = btn.getAttribute('data-ds-pick-val');
        if (to === 'dst') {
          localState.pickSrc = localState.pickSrc.filter(function (x) {
            return x !== val;
          });
          localState.pickDst.push(val);
        } else {
          localState.pickDst = localState.pickDst.filter(function (x) {
            return x !== val;
          });
          localState.pickSrc.push(val);
        }
        rerender(root, ctx);
      });
    });
    var tripleBtn = root.querySelector('[data-ds-triple]');
    if (tripleBtn) {
      tripleBtn.addEventListener('click', function () {
        localState.tripleConfirmCount = (localState.tripleConfirmCount + 1) % 3;
        rerender(root, ctx);
      });
    }

    // Glitch logo mount
    var glitchStage = root.querySelector('#ds-glitch-stage');
    if (glitchStage && ctx && typeof ctx.mountGlitchHero === 'function') {
      var glitchHandle = ctx.mountGlitchHero(glitchStage, { variant: 'hero' });
      root.querySelectorAll('[data-ds-glitch-fx]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var fx = btn.getAttribute('data-ds-glitch-fx');
          if (glitchHandle && typeof glitchHandle.trigger === 'function') {
            glitchHandle.trigger(fx);
          }
        });
      });
    }

    // Modal & Offcanvas triggers
    var openModalBtn = root.querySelector('[data-ds-open-modal]');
    if (openModalBtn && ctx && typeof ctx.openModal === 'function') {
      openModalBtn.addEventListener('click', function () {
        ctx.openModal({
          title: 'Normalization Batch Review',
          body: '<p class="mb-2">Ready to stage <strong>4 deterministic renames</strong> using synthetic fixtures.</p><div class="mr-mono small p-2 border rounded-1">Rev #14 → #15 · zero deletions</div>',
        });
      });
    }
    var openOffcanvasBtn = root.querySelector('[data-ds-open-offcanvas]');
    if (openOffcanvasBtn && ctx && typeof ctx.openOffcanvas === 'function') {
      openOffcanvasBtn.addEventListener('click', function () {
        ctx.openOffcanvas({
          title: 'Asset Inspector',
          body: '<div class="mr-mono small"><div><strong>Codec:</strong> HEVC 10-bit</div><div><strong>Container:</strong> MKV</div><div><strong>SHA-256:</strong> a94f…c12b</div></div>',
        });
      });
    }

    // Toasts
    root.querySelectorAll('[data-ds-toast]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var tone = btn.getAttribute('data-ds-toast');
        if (ctx && typeof ctx.showToast === 'function') {
          ctx.showToast({
            tone: tone,
            title: tone.toUpperCase() + ' notification',
            message: 'MovieRecord × MovieRecord toast sample (' + tone + ').',
          });
        }
      });
    });

    // Progress simulation
    var simBtn = root.querySelector('[data-ds-sim-progress]');
    if (simBtn) {
      simBtn.addEventListener('click', function () {
        localState.progressPct = 0;
        var bar = root.querySelector('#ds-progress-bar');
        var tick = function () {
          localState.progressPct = Math.min(100, localState.progressPct + 10);
          if (bar) {
            bar.style.width = localState.progressPct + '%';
            bar.setAttribute('aria-valuenow', String(localState.progressPct));
            bar.textContent = localState.progressPct + '%';
          }
          if (localState.progressPct < 100) setTimeout(tick, 90);
        };
        tick();
      });
    }

    // UI state simulator
    root.querySelectorAll('[data-ds-sim-state]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        localState.simState = btn.getAttribute('data-ds-sim-state') || 'data';
        rerender(root, ctx);
      });
    });
  }

  window.MovieRecordDsShowroom = {
    render: render,
    bind: bind,
  };
})();
