/* MovieRecord Prototype Studio v6.9 — Reusable Filter Bar Component
 * Modes: 'storage' | 'library' (default) | 'collection'
 * - No mediaType selector anywhere (removed in v1.0b proto 6.8).
 * - cast & director use MovieRecordTagPicker with allowCreate: false + OR/AND toggle.
 * - Multi-value filter fields (genre, language, subtitle, resolution, videoCodec,
 *   platform, libraryIds) use MovieRecordMultiSelect with tolerant legacy migration.
 */
(function (global) {
  'use strict';

  function normalizeArray(val) {
    if (Array.isArray(val)) {
      return val
        .map((v) => String(v || '').trim())
        .filter((v) => v && v !== 'all');
    }
    if (typeof val === 'string' && val.trim() && val.trim() !== 'all') {
      return val
        .split(',')
        .map((v) => v.trim())
        .filter((v) => v && v !== 'all');
    }
    return [];
  }

  function normalizeLogic(val) {
    return val === 'AND' ? 'AND' : 'OR';
  }

  function normalizeFilters(raw) {
    const out = Object.assign(createDefaultFilters(), raw || {});
    out.genre = normalizeArray(out.genre);
    out.genreMode = normalizeLogic(out.genreMode);
    out.cast = normalizeArray(out.cast);
    out.castMode = normalizeLogic(out.castMode);
    out.director = normalizeArray(out.director);
    out.directorMode = normalizeLogic(out.directorMode);
    out.language = normalizeArray(out.language);
    out.languageMode = normalizeLogic(out.languageMode);
    out.subtitle = normalizeArray(out.subtitle);
    out.subtitleMode = normalizeLogic(out.subtitleMode);
    out.resolution = normalizeArray(out.resolution);
    out.videoCodec = normalizeArray(out.videoCodec);
    out.platform = normalizeArray(out.platform);
    out.libraryIds = normalizeArray(out.libraryIds);
    out.folder = typeof out.folder === 'string' ? out.folder : '';
    delete out.mediaType;
    return out;
  }

  function createDefaultFilters() {
    return {
      query: '',
      unitId: 'all',
      libraryIds: [],
      folder: '',
      yearFrom: '',
      yearTo: '',
      genre: [],
      genreMode: 'OR',
      cast: [],
      castMode: 'OR',
      director: [],
      directorMode: 'OR',
      language: [],
      languageMode: 'OR',
      subtitle: [],
      subtitleMode: 'OR',
      resolution: [],
      videoCodec: [],
      audioCodec: 'all',
      hdr: 'all',
      platform: [],
      enrichedStatus: 'all',
    };
  }

  function countAdvanced(filters) {
    const f = filters || {};
    let count = 0;
    const scalarKeys = ['yearFrom', 'yearTo', 'audioCodec', 'hdr', 'enrichedStatus'];
    scalarKeys.forEach((k) => {
      if (f[k] && f[k] !== 'all') count += 1;
    });
    const arrayKeys = [
      'genre',
      'cast',
      'director',
      'language',
      'subtitle',
      'resolution',
      'videoCodec',
      'platform',
    ];
    arrayKeys.forEach((k) => {
      const v = f[k];
      if (Array.isArray(v) ? v.length > 0 : Boolean(v && v !== 'all')) count += 1;
    });
    return count;
  }

  function render(container, opts) {
    if (!container) return;
    const o = opts || {};
    const mode =
      o.mode === 'storage' || o.mode === 'collection' ? o.mode : 'library';
    const f = normalizeFilters(o.value);
    let advOpen = !!o.advancedOpen;
    let advBtnRef = null;

    function cloneFilters() {
      return Object.assign({}, f, {
        genre: f.genre.slice(),
        cast: f.cast.slice(),
        director: f.director.slice(),
        language: f.language.slice(),
        subtitle: f.subtitle.slice(),
        resolution: f.resolution.slice(),
        videoCodec: f.videoCodec.slice(),
        platform: f.platform.slice(),
        libraryIds: f.libraryIds.slice(),
      });
    }

    function updateAdvBadge() {
      if (!advBtnRef) return;
      const existing = advBtnRef.querySelector('.mr-fb__badge');
      const count = countAdvanced(f);
      if (count > 0) {
        if (existing) {
          existing.textContent = String(count);
        } else {
          const b = document.createElement('span');
          b.className = 'mr-fb__badge';
          b.textContent = String(count);
          advBtnRef.appendChild(b);
        }
      } else if (existing) {
        existing.remove();
      }
    }

    function emitOnly(patch) {
      Object.assign(f, patch);
      if (typeof o.onChange === 'function') o.onChange(cloneFilters(), advOpen);
      updateAdvBadge();
    }

    function notify(patch, restoreFocusId, selStart, selEnd) {
      Object.assign(f, patch);
      if (typeof o.onChange === 'function') o.onChange(cloneFilters(), advOpen);
      draw(restoreFocusId, selStart, selEnd);
    }

    function draw(restoreFocusId, selStart, selEnd) {
      container.textContent = '';
      const wrap = document.createElement('div');
      wrap.className = 'mr-fb';

      const row = document.createElement('div');
      row.className = 'mr-fb__row';

      const search = document.createElement('input');
      search.type = 'search';
      search.id = (o.idPrefix || 'mr-fb') + '-q';
      search.className = 'form-control form-control-sm mr-fb__search';
      search.placeholder = o.searchPlaceholder || 'Buscar título, actor, ruta…';
      search.value = f.query;
      search.addEventListener('input', () => {
        notify({ query: search.value }, search.id, search.selectionStart, search.selectionEnd);
      });
      row.appendChild(search);

      // Mode-specific primary row controls (never mediaType)
      if (mode === 'storage' || mode === 'library') {
        if (Array.isArray(o.units) && o.units.length) {
          const unitSel = document.createElement('select');
          unitSel.className = 'form-select form-select-sm mr-fb__sel';
          const allO = document.createElement('option');
          allO.value = 'all';
          allO.textContent = 'Todas las unidades';
          unitSel.appendChild(allO);
          o.units.forEach((u) => {
            const opt = document.createElement('option');
            opt.value = u.id;
            opt.textContent = u.name || u.id;
            if (f.unitId === u.id) opt.selected = true;
            unitSel.appendChild(opt);
          });
          unitSel.addEventListener('change', () => notify({ unitId: unitSel.value }));
          row.appendChild(unitSel);
        }
      }

      if (mode === 'collection' && !o.hideLibrariesFilter && Array.isArray(o.libraries) && o.libraries.length) {
        const libWrap = document.createElement('div');
        libWrap.className = 'mr-fb__sel mr-fb__ms-wrap';
        const libOpts = o.libraries.map((lib) => ({
          value: lib.id,
          label: lib.name || lib.id,
        }));
        if (global.MovieRecordMultiSelect && typeof global.MovieRecordMultiSelect.render === 'function') {
          global.MovieRecordMultiSelect.render(libWrap, {
            options: libOpts,
            value: f.libraryIds.slice(),
            placeholder: 'Todas las bibliotecas',
            size: 'sm',
            maxSelectedLabels: 2,
            onChange(nextValues) {
              emitOnly({ libraryIds: normalizeArray(nextValues) });
            },
          });
        } else {
          const libSel = document.createElement('select');
          libSel.className = 'form-select form-select-sm mr-fb__sel';
          const allL = document.createElement('option');
          allL.value = '';
          allL.textContent = 'Todas las bibliotecas';
          libSel.appendChild(allL);
          libOpts.forEach((optItem) => {
            const opt = document.createElement('option');
            opt.value = optItem.value;
            opt.textContent = optItem.label;
            if (f.libraryIds.includes(optItem.value)) opt.selected = true;
            libSel.appendChild(opt);
          });
          libSel.addEventListener('change', () => {
            notify({ libraryIds: libSel.value ? [libSel.value] : [] });
          });
          libWrap.appendChild(libSel);
        }
        row.appendChild(libWrap);
      }

      if (mode === 'library' || mode === 'collection') {
        const folderInp = document.createElement('input');
        folderInp.type = 'text';
        folderInp.id = (o.idPrefix || 'mr-fb') + '-folder';
        folderInp.className = 'form-control form-control-sm mr-fb__sel';
        folderInp.placeholder = mode === 'collection' ? 'Carpeta / Serie…' : 'Carpeta…';
        folderInp.value = f.folder || '';
        folderInp.addEventListener('input', () => {
          notify({ folder: folderInp.value }, folderInp.id, folderInp.selectionStart, folderInp.selectionEnd);
        });
        row.appendChild(folderInp);
      }

      const advCount = countAdvanced(f);
      const advBtn = document.createElement('button');
      advBtn.type = 'button';
      advBtn.className = 'btn btn-sm btn-outline-secondary';
      advBtn.setAttribute('aria-expanded', String(advOpen));
      advBtn.textContent = (advOpen ? '▾ ' : '▸ ') + (o.advancedLabel || 'Filtros avanzados');
      if (advCount > 0) {
        const b = document.createElement('span');
        b.className = 'mr-fb__badge';
        b.textContent = String(advCount);
        advBtn.appendChild(b);
      }
      advBtn.addEventListener('click', () => {
        advOpen = !advOpen;
        if (typeof o.onToggleAdvanced === 'function') o.onToggleAdvanced(advOpen);
        draw();
      });
      advBtnRef = advBtn;

      const resetBtn = document.createElement('button');
      resetBtn.type = 'button';
      resetBtn.className = 'btn btn-sm btn-outline-secondary';
      resetBtn.textContent = o.resetLabel || 'Limpiar';
      resetBtn.addEventListener('click', () => {
        notify(createDefaultFilters());
      });

      row.append(advBtn, resetBtn);
      wrap.appendChild(row);

      if (advOpen) {
        const adv = document.createElement('div');
        adv.className = 'mr-fb__adv';

        const mkText = (key, label, placeholder) => {
          const lbl = document.createElement('label');
          lbl.className = 'mr-fb__field';
          lbl.appendChild(document.createTextNode(label));
          const inp = document.createElement('input');
          inp.type = 'text';
          inp.id = (o.idPrefix || 'mr-fb') + '-' + key;
          inp.className = 'form-control form-control-sm';
          inp.placeholder = placeholder || '';
          inp.value = f[key] || '';
          inp.addEventListener('input', () => {
            const patch = {};
            patch[key] = inp.value;
            notify(patch, inp.id, inp.selectionStart, inp.selectionEnd);
          });
          lbl.appendChild(inp);
          return lbl;
        };

        const mkMultiTagField = (key, modeKey, label, placeholder, optionsList) => {
          const box = document.createElement('div');
          box.className = 'mr-fb__field mr-fb__field--wide';

          const head = document.createElement('div');
          head.className = 'mr-fb__field-head';
          const lbl = document.createElement('span');
          lbl.textContent = label;

          const toggle = document.createElement('button');
          toggle.type = 'button';
          const isAnd = f[modeKey] === 'AND';
          toggle.className = 'mr-fb__logic-toggle' + (isAnd ? ' is-and' : '');
          toggle.textContent = isAnd ? 'AND' : 'OR';
          toggle.title = isAnd
            ? 'Deben coincidir todos (AND)'
            : 'Basta con que coincida alguno (OR)';
          toggle.addEventListener('click', () => {
            const nextMode = f[modeKey] === 'AND' ? 'OR' : 'AND';
            toggle.textContent = nextMode;
            toggle.classList.toggle('is-and', nextMode === 'AND');
            const patch = {};
            patch[modeKey] = nextMode;
            emitOnly(patch);
          });

          head.append(lbl, toggle);
          box.appendChild(head);

          const pickerHost = document.createElement('div');
          box.appendChild(pickerHost);

          if (global.MovieRecordTagPicker && typeof global.MovieRecordTagPicker.render === 'function') {
            global.MovieRecordTagPicker.render(pickerHost, {
              options: Array.isArray(optionsList) ? optionsList : [],
              selected: f[key].slice(),
              placeholder: placeholder || 'Buscar…',
              allowCreate: false,
              multiple: true,
              onChange(nextValues) {
                const patch = {};
                patch[key] = normalizeArray(nextValues);
                emitOnly(patch);
              },
            });
          } else {
            const fallback = document.createElement('input');
            fallback.type = 'text';
            fallback.className = 'form-control form-control-sm';
            fallback.placeholder = placeholder || '';
            fallback.value = f[key].join(', ');
            fallback.addEventListener('input', () => {
              const patch = {};
              patch[key] = normalizeArray(fallback.value);
              emitOnly(patch);
            });
            pickerHost.appendChild(fallback);
          }

          return box;
        };

        const mkSel = (key, label, options) => {
          const lbl = document.createElement('label');
          lbl.className = 'mr-fb__field';
          lbl.appendChild(document.createTextNode(label));
          const sel = document.createElement('select');
          sel.className = 'form-select form-select-sm';
          options.forEach(([v, txt]) => {
            const opt = document.createElement('option');
            opt.value = v;
            opt.textContent = txt;
            if (f[key] === v) opt.selected = true;
            sel.appendChild(opt);
          });
          sel.addEventListener('change', () => {
            const patch = {};
            patch[key] = sel.value;
            notify(patch);
          });
          lbl.appendChild(sel);
          return lbl;
        };

        const mkGroup = (title, nodes) => {
          const box = document.createElement('fieldset');
          box.className = 'mr-fb__group';
          const legend = document.createElement('legend');
          legend.className = 'mr-fb__group-title';
          legend.textContent = title;
          const grid = document.createElement('div');
          grid.className = 'mr-fb__group-grid';
          nodes.forEach((n) => grid.appendChild(n));
          box.append(legend, grid);
          return box;
        };

        const mkMultiSelect = (key, label, options, modeKey) => {
          const box = document.createElement('div');
          box.className = 'mr-fb__field';

          if (modeKey) {
            const head = document.createElement('div');
            head.className = 'mr-fb__field-head';
            const lbl = document.createElement('span');
            lbl.textContent = label;
            const toggle = document.createElement('button');
            toggle.type = 'button';
            const isAnd = f[modeKey] === 'AND';
            toggle.className = 'mr-fb__logic-toggle' + (isAnd ? ' is-and' : '');
            toggle.textContent = isAnd ? 'AND' : 'OR';
            toggle.title = isAnd
              ? 'Deben coincidir todos (AND)'
              : 'Basta con que coincida alguno (OR)';
            toggle.addEventListener('click', () => {
              const nextMode = f[modeKey] === 'AND' ? 'OR' : 'AND';
              toggle.textContent = nextMode;
              toggle.classList.toggle('is-and', nextMode === 'AND');
              const patch = {};
              patch[modeKey] = nextMode;
              emitOnly(patch);
            });
            head.append(lbl, toggle);
            box.appendChild(head);
          } else {
            const lbl = document.createElement('span');
            lbl.textContent = label;
            box.appendChild(lbl);
          }

          const host = document.createElement('div');
          box.appendChild(host);

          const msOpts = options
            .filter(([v]) => v !== 'all')
            .map(([value, txt]) => ({ value, label: txt }));

          if (global.MovieRecordMultiSelect && typeof global.MovieRecordMultiSelect.render === 'function') {
            global.MovieRecordMultiSelect.render(host, {
              options: msOpts,
              value: f[key].slice(),
              placeholder: 'Cualquiera',
              size: 'sm',
              maxSelectedLabels: 2,
              onChange(nextValues) {
                const patch = {};
                patch[key] = normalizeArray(nextValues);
                emitOnly(patch);
              },
            });
          } else {
            const sel = document.createElement('select');
            sel.className = 'form-select form-select-sm';
            const allOpt = document.createElement('option');
            allOpt.value = 'all';
            allOpt.textContent = 'Cualquiera';
            sel.appendChild(allOpt);
            msOpts.forEach((optItem) => {
              const opt = document.createElement('option');
              opt.value = optItem.value;
              opt.textContent = optItem.label;
              if (f[key].includes(optItem.value)) opt.selected = true;
              sel.appendChild(opt);
            });
            sel.addEventListener('change', () => {
              const patch = {};
              patch[key] = sel.value === 'all' ? [] : [sel.value];
              notify(patch);
            });
            host.appendChild(sel);
          }

          return box;
        };

        const DEFAULT_GENRE_OPTIONS = [
          ['Sci-Fi', 'Sci-Fi'],
          ['Drama', 'Drama'],
          ['Acción', 'Acción'],
          ['Thriller', 'Thriller'],
          ['Comedia', 'Comedia'],
          ['Animación', 'Animación'],
          ['Documental', 'Documental'],
          ['Fantasía', 'Fantasía'],
          ['Terror', 'Terror'],
          ['RPG', 'RPG'],
          ['Aventura', 'Aventura'],
        ];
        const genreOpts = Array.isArray(o.genreOptions) && o.genreOptions.length
          ? o.genreOptions.map((g) => (typeof g === 'string' ? [g, g] : [g.value, g.label || g.value]))
          : DEFAULT_GENRE_OPTIONS;

        adv.append(
          mkGroup('Contenido y personas', [
            mkMultiSelect('genre', 'Género / Estilo', genreOpts, 'genreMode'),
            mkText('yearFrom', 'Año desde', '1990'),
            mkText('yearTo', 'Año hasta', '2026'),
            mkMultiTagField(
              'cast',
              'castMode',
              'Actores / Reparto',
              'Buscar actor…',
              o.castOptions,
            ),
            mkMultiTagField(
              'director',
              'directorMode',
              'Director / Dirección',
              'Buscar director…',
              o.directorOptions,
            ),
          ]),
          mkGroup('Audio y técnica', [
            mkMultiSelect('language', 'Idioma audio', [
              ['es', 'Español'],
              ['en', 'Inglés'],
              ['ja', 'Japonés'],
              ['ca', 'Catalán'],
              ['fr', 'Francés'],
              ['de', 'Alemán'],
            ], 'languageMode'),
            mkMultiSelect('subtitle', 'Subtítulos', [
              ['es', 'Español'],
              ['en', 'Inglés'],
              ['ca', 'Catalán'],
              ['fr', 'Francés'],
            ], 'subtitleMode'),
            mkMultiSelect('resolution', 'Resolución', [
              ['4K', '4K / 2160p'],
              ['1080p', '1080p'],
              ['720p', '720p'],
              ['SD', 'SD'],
            ]),
            mkMultiSelect('videoCodec', 'Códec vídeo', [
              ['hevc', 'HEVC / x265'],
              ['h264', 'H.264'],
              ['av1', 'AV1'],
              ['vp9', 'VP9'],
            ]),
            mkSel('hdr', 'HDR', [
              ['all', 'Cualquiera'],
              ['hdr10', 'HDR10'],
              ['dv', 'Dolby Vision'],
              ['sdr', 'SDR'],
            ]),
          ]),
          mkGroup('Catálogo y plataforma', [
            mkMultiSelect('platform', 'Plataforma / Consola', [
              ['SNES', 'SNES'],
              ['NES', 'NES'],
              ['GBA', 'GBA'],
              ['N64', 'N64'],
              ['PS1', 'PS1'],
              ['PS2', 'PS2'],
            ]),
            mkSel('enrichedStatus', 'Estado metadatos', [
              ['all', 'Todos'],
              ['matched', 'Enriquecido'],
              ['pending', 'Pendiente'],
              ['manual', 'Manual'],
            ]),
          ]),
        );
        wrap.appendChild(adv);
      }

      container.appendChild(wrap);

      if (restoreFocusId) {
        const el = document.getElementById(restoreFocusId);
        if (el) {
          el.focus();
          try {
            if (typeof selStart === 'number' && typeof selEnd === 'number') {
              el.setSelectionRange(selStart, selEnd);
            }
          } catch (_e) {
            // ignore
          }
        }
      }
    }

    draw();
  }

  global.MovieRecordFilterBar = {
    createDefaultFilters,
    countAdvanced,
    render,
  };
})(window);
