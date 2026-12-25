(function () {
  'use strict';
  const NS = (window.__MR_HEALTH__ = window.__MR_HEALTH__ || {});
  const {
    SVG_NS,
    RANGE_META,
    BASE_SERVICES,
    TXT,
    el,
    svgEl,
    hashSeed,
    buildSeries,
    createAreaChartCard,
    makeMeter,
    jitter,
  } = NS;

  async function init() {
    const shell = window.MovieRecordShell;
    if (!shell) return;

    const { main } = await shell.mountShell('system-health');

    let services = BASE_SERVICES.map((s) => Object.assign({}, s));
    let lastChecked = new Date();
    let timeRange = '1h';
    let customRange = null;
    let refreshInterval = 'Off';
    let selectedId = null;
    let tick = 0;
    let pickerInstance = null;

    function computeRangeMeta() {
      if (timeRange === 'custom' && customRange && customRange.from && customRange.to) {
        const start = new Date(customRange.from).getTime();
        const end = new Date(customRange.to).getTime();
        if (Number.isFinite(start) && Number.isFinite(end) && end > start) {
          const steps = 4;
          const labels = [];
          for (let i = 0; i <= steps; i++) {
            const d = new Date(start + ((end - start) * i) / steps);
            labels.push(
              String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'),
            );
          }
          return { points: 24, labels };
        }
      }
      return RANGE_META[timeRange] || RANGE_META['1h'];
    }

    function getL() {
      return TXT[shell.prefs.get().language] || TXT.es;
    }

    function refreshMetrics() {
      tick += 1;
      services = BASE_SERVICES.map((s) =>
        Object.assign({}, s, {
          cpu: jitter(s.cpu, 6, 1, 92),
          ram: jitter(s.ram, 5, 8, 95),
          io: Number(Math.max(0.5, s.io + (Math.random() - 0.5) * 6).toFixed(1)),
        }),
      );
      lastChecked = new Date();
      shell.toast(getL().refreshedToast);
      render();
    }

    function render() {
      const L = getL();
      const lang = shell.prefs.get().language || 'es';
      const role = shell.prefs.get().role;
      const meta = computeRangeMeta();
      if (pickerInstance && typeof pickerInstance.destroy === 'function') {
        pickerInstance.destroy();
        pickerInstance = null;
      }
      main.textContent = '';

      // Breadcrumbs (wired to shell)
      const selectedSvc = services.find((s) => s.id === selectedId);
      if (typeof shell.setBreadcrumb === 'function') {
        const homeLabel = lang === 'en' ? 'Home' : lang === 'ca' ? 'Inici' : 'Inicio';
        const crumbs = [
          { label: homeLabel, href: 'panel.html' },
          { label: L.crumbGroup },
          selectedSvc
            ? {
                label: L.crumb,
                onClick: () => {
                  selectedId = null;
                  render();
                },
              }
            : { label: L.crumb },
        ];
        if (selectedSvc) crumbs.push({ label: selectedSvc.name });
        shell.setBreadcrumb(crumbs);
      }

      // Header
      const head = el('div', 'mr-page-head');
      const headTxt = el('div');
      headTxt.appendChild(el('h1', 'mr-page-head__title', L.title));
      headTxt.appendChild(el('p', 'mr-page-head__sub', L.sub));
      head.appendChild(headTxt);

      if (role === 'admin') {
        const actions = el('div', 'mr-page-head__actions');
        if (selectedSvc) {
          const backBtn = el('button', 'btn btn-sm btn-outline-secondary', L.backOverview);
          backBtn.type = 'button';
          backBtn.addEventListener('click', () => {
            selectedId = null;
            render();
          });
          actions.appendChild(backBtn);
        }
        const refreshBtn = el('button', 'btn btn-sm btn-primary', L.refreshBtn);
        refreshBtn.type = 'button';
        refreshBtn.addEventListener('click', refreshMetrics);
        actions.appendChild(refreshBtn);
        head.appendChild(actions);
      }
      main.appendChild(head);

      if (role !== 'admin') {
        const guard = el('section', 'mr-hlth-guard');
        guard.setAttribute('role', 'alert');
        guard.appendChild(el('h2', 'mr-hlth-guard__title', L.guardTitle));
        guard.appendChild(el('p', '', L.guardDesc));
        const btnWrap = el('div');
        const swBtn = el('button', 'btn btn-sm btn-primary', L.switchAdmin);
        swBtn.type = 'button';
        swBtn.addEventListener('click', () => {
          shell.prefs.set({ role: 'admin' });
        });
        btnWrap.appendChild(swBtn);
        guard.appendChild(btnWrap);
        main.appendChild(guard);
        return;
      }

      // Status & shared time-range bar
      const upCount = services.filter((s) => s.status === 'UP').length;
      const degCount = services.length - upCount;
      const bar = el('div', 'mr-hlth-bar');

      const barLeft = el('div', 'mr-hlth-bar__group');
      barLeft.appendChild(
        el('span', 'mr-hlth-pill mr-hlth-pill--up', L.summaryUp + ': ' + upCount),
      );
      barLeft.appendChild(
        el(
          'span',
          'mr-hlth-pill ' + (degCount ? 'mr-hlth-pill--degraded' : 'mr-hlth-pill--up'),
          L.summaryDegraded + ': ' + degCount,
        ),
      );
      barLeft.appendChild(el('span', '', L.lastCheckLbl + ' ' + lastChecked.toLocaleTimeString()));

      const barRight = el('div', 'mr-hlth-bar__group');
      const trpHost = el('div', '');
      if (
        window.MovieRecordTimeRangePicker &&
        typeof window.MovieRecordTimeRangePicker.create === 'function'
      ) {
        pickerInstance = window.MovieRecordTimeRangePicker.create(trpHost, {
          lang: lang,
          preset: RANGE_META[timeRange] ? timeRange : '1h',
          refreshInterval: refreshInterval,
          onRangeChange: (next) => {
            if (next && next.preset) {
              timeRange = next.preset;
              customRange = null;
            } else if (next && next.from && next.to) {
              timeRange = 'custom';
              customRange = { from: next.from, to: next.to };
            }
            tick += 1;
            lastChecked = new Date();
            render();
          },
          onRefresh: (info) => {
            if (info && info.refreshInterval) refreshInterval = info.refreshInterval;
            refreshMetrics();
          },
        });
      }
      barRight.appendChild(trpHost);
      bar.append(barLeft, barRight);
      main.appendChild(bar);

      // Overall grouped system SVG charts
      const avgCpu = Math.round(services.reduce((a, s) => a + s.cpu, 0) / services.length);
      const avgRam = Math.round(services.reduce((a, s) => a + s.ram, 0) / services.length);
      const sumIo = services.reduce((a, s) => a + s.io, 0);

      const overallSec = el('section', 'mr-hlth-section');
      overallSec.appendChild(el('h2', 'mr-hlth-section__title', L.overallTitle));
      const chartsGrid = el('div', 'mr-hlth-charts');
      chartsGrid.appendChild(
        createAreaChartCard({
          title: L.chartCpu,
          unit: '%',
          color: 'var(--mr-chart-1)',
          maxVal: 100,
          labels: meta.labels,
          avgLbl: L.avgLbl,
          peakLbl: L.peakLbl,
          data: buildSeries('sys-cpu-' + timeRange, avgCpu + 10, 18, 4, 98, meta.points, tick),
        }),
      );
      chartsGrid.appendChild(
        createAreaChartCard({
          title: L.chartRam,
          unit: '%',
          color: 'var(--mr-chart-2)',
          maxVal: 100,
          labels: meta.labels,
          avgLbl: L.avgLbl,
          peakLbl: L.peakLbl,
          data: buildSeries('sys-ram-' + timeRange, avgRam + 6, 10, 15, 96, meta.points, tick),
        }),
      );
      chartsGrid.appendChild(
        createAreaChartCard({
          title: L.chartIo,
          unit: ' MiB/s',
          decimals: 1,
          color: 'var(--mr-chart-3)',
          labels: meta.labels,
          avgLbl: L.avgLbl,
          peakLbl: L.peakLbl,
          data: buildSeries('sys-io-' + timeRange, sumIo, 45, 8, 280, meta.points, tick),
        }),
      );
      chartsGrid.appendChild(
        createAreaChartCard({
          title: L.chartLatency,
          unit: ' ms',
          color: 'var(--mr-chart-4)',
          labels: meta.labels,
          avgLbl: L.avgLbl,
          peakLbl: L.peakLbl,
          data: buildSeries('sys-lat-' + timeRange, 22, 16, 6, 120, meta.points, tick),
        }),
      );
      overallSec.appendChild(chartsGrid);
      main.appendChild(overallSec);

      // Service cards grid (click to open drill-down)
      const grid = el('section', 'mr-hlth-grid');
      services.forEach((svc) => {
        const isUp = svc.status === 'UP';
        const isSelected = selectedId === svc.id;
        const card = el(
          'button',
          'mr-hlth-card' +
            (isUp ? '' : ' mr-hlth-card--degraded') +
            (isSelected ? ' mr-hlth-card--selected' : ''),
        );
        card.type = 'button';
        card.setAttribute('aria-pressed', String(isSelected));
        card.title = L.drillHint;
        card.addEventListener('click', () => {
          selectedId = isSelected ? null : svc.id;
          render();
        });

        const cHead = el('div', 'mr-hlth-card__head');
        const titleWrap = el('div');
        titleWrap.appendChild(el('h2', 'mr-hlth-card__name', svc.name));
        titleWrap.appendChild(el('div', 'mr-hlth-card__cat', svc.category));
        const pill = el(
          'span',
          'mr-hlth-pill ' + (isUp ? 'mr-hlth-pill--up' : 'mr-hlth-pill--degraded'),
          svc.status,
        );
        cHead.append(titleWrap, pill);
        card.appendChild(cHead);

        const kv = el('div', 'mr-hlth-kv');
        kv.append(
          el('span', 'mr-hlth-kv__lbl', L.uptimeLbl),
          el('span', 'mr-hlth-kv__val', svc.uptime),
        );
        kv.append(el('span', 'mr-hlth-kv__lbl', L.cpuLbl), makeMeter(svc.cpu));
        const ramWrap = el('div');
        ramWrap.appendChild(makeMeter(svc.ram));
        ramWrap.appendChild(el('div', 'mr-hlth-card__cat', svc.ramDetail));
        kv.append(el('span', 'mr-hlth-kv__lbl', L.ramLbl), ramWrap);
        kv.append(
          el('span', 'mr-hlth-kv__lbl', L.ioLbl),
          el('span', 'mr-hlth-kv__val', svc.io.toFixed(1) + ' MiB/s'),
        );
        kv.append(
          el('span', 'mr-hlth-kv__lbl', L.endpointLbl),
          el('span', 'mr-hlth-kv__val', svc.endpoint),
        );
        card.appendChild(kv);
        grid.appendChild(card);
      });
      main.appendChild(grid);

      // Per-container historical drill-down panel
      const selected = services.find((s) => s.id === selectedId);
      if (selected) {
        const drill = el('section', 'mr-hlth-drill');
        drill.setAttribute('aria-label', selected.name + ' ' + L.drillTitle);

        const dHead = el('div', 'mr-hlth-drill__head');
        const dLeft = el('div');
        dLeft.appendChild(
          el(
            'h2',
            'mr-hlth-drill__title',
            selected.name + ' — ' + L.drillTitle + ' (' + timeRange + ')',
          ),
        );
        dLeft.appendChild(
          el('div', 'mr-hlth-card__cat', selected.category + ' · ' + selected.endpoint),
        );
        const closeBtn = el('button', 'btn btn-sm btn-outline-secondary', L.drillClose);
        closeBtn.type = 'button';
        closeBtn.addEventListener('click', () => {
          selectedId = null;
          render();
        });
        dHead.append(dLeft, closeBtn);
        drill.appendChild(dHead);

        const dCharts = el('div', 'mr-hlth-drill__charts');
        dCharts.appendChild(
          createAreaChartCard({
            title: L.drillCpu,
            unit: '%',
            color: 'var(--mr-chart-1)',
            maxVal: 100,
            labels: meta.labels,
            avgLbl: L.avgLbl,
            peakLbl: L.peakLbl,
            data: buildSeries(
              selected.id + '-cpu-' + timeRange,
              selected.cpu,
              16,
              1,
              98,
              meta.points,
              tick,
            ),
          }),
        );
        dCharts.appendChild(
          createAreaChartCard({
            title: L.drillRam,
            unit: '%',
            color: 'var(--mr-chart-2)',
            maxVal: 100,
            labels: meta.labels,
            avgLbl: L.avgLbl,
            peakLbl: L.peakLbl,
            data: buildSeries(
              selected.id + '-ram-' + timeRange,
              selected.ram,
              9,
              5,
              98,
              meta.points,
              tick,
            ),
          }),
        );
        dCharts.appendChild(
          createAreaChartCard({
            title: L.drillIo,
            unit: ' MiB/s',
            decimals: 1,
            color: 'var(--mr-chart-3)',
            labels: meta.labels,
            avgLbl: L.avgLbl,
            peakLbl: L.peakLbl,
            data: buildSeries(
              selected.id + '-io-' + timeRange,
              selected.io,
              selected.io * 0.65,
              0.2,
              160,
              meta.points,
              tick,
            ),
          }),
        );
        drill.appendChild(dCharts);

        const evTitle = el('h3', 'mr-hlth-card__name', L.drillEvents);
        drill.appendChild(evTitle);
        const evList = el('ul', 'mr-hlth-events');
        const items = (selected.events && (selected.events[lang] || selected.events.es)) || [];
        items.forEach((ev) => {
          const li = el('li');
          li.appendChild(el('span', 'mr-hlth-events__ts', ev.ts));
          li.appendChild(el('span', ev.lvl === 'warn' ? 'mr-hlth-events__warn' : '', ev.msg));
          evList.appendChild(li);
        });
        drill.appendChild(evList);
        main.appendChild(drill);
      }
    }

    shell.prefs.subscribe(() => render());
    render();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
