/* MovieRecord Prototype Studio V6 — Reusable Filter Bar Component
 * Default row (search, mediaType, library/unit, year) + collapsible Advanced Filters
 * (genre/style, cast, director, language, subtitle, resolution, codec, HDR, console, duration, enriched).
 */
(function (global) {
  'use strict';

  function createDefaultFilters() {
    return {
      query: '',
      mediaType: 'all',
      unitId: 'all',
      yearFrom: '',
      yearTo: '',
      genre: '',
      cast: '',
      director: '',
      language: 'all',
      subtitle: 'all',
      resolution: 'all',
      videoCodec: 'all',
      audioCodec: 'all',
      hdr: 'all',
      platform: 'all',
      enrichedStatus: 'all',
    };
  }

  function countAdvanced(filters) {
    const keys = [
      'yearFrom',
      'yearTo',
      'genre',
      'cast',
      'director',
      'language',
      'subtitle',
      'resolution',
      'videoCodec',
      'audioCodec',
      'hdr',
      'platform',
      'enrichedStatus',
    ];
    return keys.filter((k) => filters[k] && filters[k] !== 'all').length;
  }

  function render(container, opts) {
    const o = opts || {};
    const f = Object.assign(createDefaultFilters(), o.value || {});
    let advOpen = !!o.advancedOpen;

    function notify(patch, restoreFocusId, selStart, selEnd) {
      Object.assign(f, patch);
      if (typeof o.onChange === 'function') o.onChange(Object.assign({}, f), advOpen);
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

      const typeSel = document.createElement('select');
      typeSel.className = 'form-select form-select-sm mr-fb__sel';
      [
        ['all', 'Todos los tipos'],
        ['movie', 'Películas'],
        ['series', 'Series'],
        ['anime', 'Anime'],
        ['game', 'Juegos'],
        ['audio', 'Audio'],
        ['doc', 'Documentales'],
      ].forEach(([v, t]) => {
        const opt = document.createElement('option');
        opt.value = v;
        opt.textContent = t;
        if (f.mediaType === v) opt.selected = true;
        typeSel.appendChild(opt);
      });
      typeSel.addEventListener('change', () => notify({ mediaType: typeSel.value }));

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

      const resetBtn = document.createElement('button');
      resetBtn.type = 'button';
      resetBtn.className = 'btn btn-sm btn-outline-secondary';
      resetBtn.textContent = o.resetLabel || 'Limpiar';
      resetBtn.addEventListener('click', () => {
        notify(createDefaultFilters());
      });

      row.append(search, typeSel);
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

        adv.append(
          mkGroup('Contenido y personas', [
            mkText('genre', 'Estilo / Género', 'Sci-Fi, Drama…'),
            mkText('cast', 'Actores / Reparto', 'Nombre…'),
            mkText('director', 'Director', 'Nombre…'),
            mkText('yearFrom', 'Año desde', '1990'),
            mkText('yearTo', 'Año hasta', '2026'),
          ]),
          mkGroup('Audio y técnica', [
            mkSel('language', 'Idioma audio', [
              ['all', 'Cualquiera'],
              ['es', 'Español'],
              ['en', 'Inglés'],
              ['ja', 'Japonés'],
              ['ca', 'Catalán'],
            ]),
            mkSel('subtitle', 'Subtítulos', [
              ['all', 'Cualquiera'],
              ['es', 'Español'],
              ['en', 'Inglés'],
              ['ca', 'Catalán'],
            ]),
            mkSel('resolution', 'Calidad / Resolución', [
              ['all', 'Cualquiera'],
              ['4K', '4K / 2160p'],
              ['1080p', '1080p'],
              ['720p', '720p'],
            ]),
            mkSel('videoCodec', 'Códec vídeo', [
              ['all', 'Cualquiera'],
              ['hevc', 'HEVC / x265'],
              ['h264', 'H.264'],
              ['av1', 'AV1'],
            ]),
            mkSel('hdr', 'HDR', [
              ['all', 'Cualquiera'],
              ['hdr10', 'HDR10'],
              ['dv', 'Dolby Vision'],
              ['sdr', 'SDR'],
            ]),
          ]),
          mkGroup('Catálogo y plataforma', [
            mkSel('platform', 'Consola (Juegos)', [
              ['all', 'Todas'],
              ['SNES', 'SNES'],
              ['NES', 'NES'],
              ['GBA', 'GBA'],
              ['N64', 'N64'],
              ['PS1', 'PS1'],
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
