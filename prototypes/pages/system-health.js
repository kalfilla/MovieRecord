/* MovieRecord v1.0b — Stack Health & Telemetry Console
 * Features:
 * - Admin-only access guard
 * - Shared time-range selector (1h, 6h, 24h, 7d)
 * - Overall grouped system SVG area/line charts (--mr-chart-1..4):
 *     CPU (%), RAM (%), Network/Disk I/O (MiB/s), Request latency (ms)
 * - Interactive container/service cards:
 *     API, Workers/Runners, PostgreSQL 17, Keycloak 26.4.7, NGINX, Storage Mounts
 * - Per-container historical drill-down panel synced to the active time range
 *   with CPU, RAM, I/O SVG charts and recent events
 * Localized es/en/ca, --mr-* tokens only, safe DOM construction, zero external CDNs.
 */
(function () {
  'use strict';

  const SVG_NS = 'http://www.w3.org/2000/svg';
  const TIME_RANGES = ['1h', '6h', '24h', '7d'];

  const RANGE_META = {
    '1h': { points: 24, labels: ['-60m', '-45m', '-30m', '-15m', 'now'] },
    '6h': { points: 24, labels: ['-6h', '-4.5h', '-3h', '-1.5h', 'now'] },
    '24h': { points: 24, labels: ['-24h', '-18h', '-12h', '-6h', 'now'] },
    '7d': { points: 28, labels: ['-7d', '-5d', '-3d', '-1d', 'now'] },
  };

  const BASE_SERVICES = [
    {
      id: 'api',
      name: 'API · Spring Boot 4.2.0',
      category: 'JVM / Backend',
      status: 'UP',
      uptime: '14d 06h 42m',
      cpu: 18,
      ram: 46,
      io: 14.2,
      ramDetail: '740 MiB / 1.5 GiB',
      endpoint: '/actuator/health',
      events: {
        es: [
          { ts: '14:22:08', lvl: 'info', msg: 'Health probe HTTP 200 (11 ms)' },
          { ts: '13:55:41', lvl: 'info', msg: 'HikariPool active=4 idle=6 total=10' },
          { ts: '12:18:03', lvl: 'info', msg: 'GC pause G1 young gen 7 ms' },
        ],
        en: [
          { ts: '14:22:08', lvl: 'info', msg: 'Health probe HTTP 200 (11 ms)' },
          { ts: '13:55:41', lvl: 'info', msg: 'HikariPool active=4 idle=6 total=10' },
          { ts: '12:18:03', lvl: 'info', msg: 'GC pause G1 young gen 7 ms' },
        ],
        ca: [
          { ts: '14:22:08', lvl: 'info', msg: 'Health probe HTTP 200 (11 ms)' },
          { ts: '13:55:41', lvl: 'info', msg: 'HikariPool active=4 idle=6 total=10' },
          { ts: '12:18:03', lvl: 'info', msg: 'GC pause G1 young gen 7 ms' },
        ],
      },
    },
    {
      id: 'workers',
      name: 'Workers / Runners',
      category: 'JVM / Jobs',
      status: 'UP',
      uptime: '14d 06h 40m',
      cpu: 32,
      ram: 54,
      io: 38.6,
      ramDetail: '550 MiB / 1.0 GiB',
      endpoint: 'lease-heartbeat:ok',
      events: {
        es: [
          { ts: '14:21:54', lvl: 'info', msg: 'Lease heartbeat renovado (runner-01)' },
          { ts: '14:10:12', lvl: 'info', msg: 'Escaneo STORAGE_SCAN completado (412 items)' },
          { ts: '13:04:29', lvl: 'info', msg: 'Cola durable: 0 trabajos bloqueados' },
        ],
        en: [
          { ts: '14:21:54', lvl: 'info', msg: 'Lease heartbeat renewed (runner-01)' },
          { ts: '14:10:12', lvl: 'info', msg: 'STORAGE_SCAN completed (412 items)' },
          { ts: '13:04:29', lvl: 'info', msg: 'Durable queue: 0 stalled jobs' },
        ],
        ca: [
          { ts: '14:21:54', lvl: 'info', msg: 'Lease heartbeat renovat (runner-01)' },
          { ts: '14:10:12', lvl: 'info', msg: 'STORAGE_SCAN completat (412 elements)' },
          { ts: '13:04:29', lvl: 'info', msg: 'Cua durable: 0 treballs bloquejats' },
        ],
      },
    },
    {
      id: 'postgres',
      name: 'PostgreSQL 17',
      category: 'Database',
      status: 'UP',
      uptime: '28d 11h 05m',
      cpu: 11,
      ram: 38,
      io: 21.4,
      ramDetail: '390 MiB / 1.0 GiB',
      endpoint: 'jdbc:pg:5432/movierecord',
      events: {
        es: [
          { ts: '14:20:00', lvl: 'info', msg: 'Checkpoint completado en 1.8 s (sync=24 ms)' },
          { ts: '13:42:15', lvl: 'info', msg: 'Autovacuum finalizado en media_items' },
          {
            ts: '11:30:02',
            lvl: 'info',
            msg: 'Esquema Flyway al día (sin migraciones pendientes)',
          },
        ],
        en: [
          { ts: '14:20:00', lvl: 'info', msg: 'Checkpoint completed in 1.8 s (sync=24 ms)' },
          { ts: '13:42:15', lvl: 'info', msg: 'Autovacuum finished on media_items' },
          { ts: '11:30:02', lvl: 'info', msg: 'Flyway schema up to date' },
        ],
        ca: [
          { ts: '14:20:00', lvl: 'info', msg: 'Checkpoint completat en 1.8 s (sync=24 ms)' },
          { ts: '13:42:15', lvl: 'info', msg: 'Autovacuum finalitzat a media_items' },
          { ts: '11:30:02', lvl: 'info', msg: 'Esquema Flyway al dia' },
        ],
      },
    },
    {
      id: 'keycloak',
      name: 'Keycloak 26.4.7',
      category: 'Identity / OIDC',
      status: 'UP',
      uptime: '28d 11h 02m',
      cpu: 9,
      ram: 61,
      io: 4.5,
      ramDetail: '625 MiB / 1.0 GiB',
      endpoint: '/realms/movierecord',
      events: {
        es: [
          { ts: '14:19:44', lvl: 'info', msg: 'JWKS RS256 cache hit rate: 99.4%' },
          { ts: '13:33:10', lvl: 'info', msg: 'Token OIDC emitido (PKCE S256)' },
          { ts: '10:05:19', lvl: 'info', msg: 'Realm movierecord sincronizado' },
        ],
        en: [
          { ts: '14:19:44', lvl: 'info', msg: 'JWKS RS256 cache hit rate: 99.4%' },
          { ts: '13:33:10', lvl: 'info', msg: 'OIDC token issued (PKCE S256)' },
          { ts: '10:05:19', lvl: 'info', msg: 'Realm movierecord synchronized' },
        ],
        ca: [
          { ts: '14:19:44', lvl: 'info', msg: 'JWKS RS256 cache hit rate: 99.4%' },
          { ts: '13:33:10', lvl: 'info', msg: 'Token OIDC emès (PKCE S256)' },
          { ts: '10:05:19', lvl: 'info', msg: 'Realm movierecord sincronitzat' },
        ],
      },
    },
    {
      id: 'nginx',
      name: 'NGINX',
      category: 'Reverse Proxy',
      status: 'UP',
      uptime: '28d 11h 12m',
      cpu: 4,
      ram: 12,
      io: 28.9,
      ramDetail: '32 MiB / 256 MiB',
      endpoint: 'https://localhost:4200',
      events: {
        es: [
          { ts: '14:22:01', lvl: 'info', msg: 'Upstream latency p95: 19 ms' },
          { ts: '13:48:00', lvl: 'info', msg: 'TLS handshake OK (TLSv1.3)' },
          { ts: '09:15:30', lvl: 'info', msg: 'Workers recargados sin cortes' },
        ],
        en: [
          { ts: '14:22:01', lvl: 'info', msg: 'Upstream latency p95: 19 ms' },
          { ts: '13:48:00', lvl: 'info', msg: 'TLS handshake OK (TLSv1.3)' },
          { ts: '09:15:30', lvl: 'info', msg: 'Workers reloaded gracefully' },
        ],
        ca: [
          { ts: '14:22:01', lvl: 'info', msg: 'Upstream latency p95: 19 ms' },
          { ts: '13:48:00', lvl: 'info', msg: 'TLS handshake OK (TLSv1.3)' },
          { ts: '09:15:30', lvl: 'info', msg: 'Workers recarregats sense talls' },
        ],
      },
    },
    {
      id: 'storage',
      name: 'Storage Mounts',
      category: 'Read-Only Catalog',
      status: 'DEGRADED',
      uptime: '14d 06h 38m',
      cpu: 2,
      ram: 19,
      io: 8.1,
      ramDetail: '3 / 4 online',
      endpoint: 'DISCO-OFFLINE (offline)',
      events: {
        es: [
          { ts: '14:15:11', lvl: 'warn', msg: 'DISCO-OFFLINE no responde (catálogo conservado)' },
          { ts: '14:00:00', lvl: 'info', msg: '3 de 4 montajes verificados en modo lectura' },
          { ts: '12:40:22', lvl: 'info', msg: 'I/O medio dentro de umbral normal' },
        ],
        en: [
          { ts: '14:15:11', lvl: 'warn', msg: 'DISCO-OFFLINE unreachable (catalog preserved)' },
          { ts: '14:00:00', lvl: 'info', msg: '3 of 4 mounts verified read-only' },
          { ts: '12:40:22', lvl: 'info', msg: 'Average I/O within normal threshold' },
        ],
        ca: [
          { ts: '14:15:11', lvl: 'warn', msg: 'DISCO-OFFLINE no respon (catàleg conservat)' },
          { ts: '14:00:00', lvl: 'info', msg: '3 de 4 muntatges verificats en lectura' },
          { ts: '12:40:22', lvl: 'info', msg: 'I/O mitjà dins el llindar normal' },
        ],
      },
    },
  ];

  const TXT = {
    es: {
      crumbGroup: 'Administración',
      crumb: 'Salud del stack',
      title: 'Salud del stack',
      sub: 'Estado operativo y telemetría histórica de los servicios y contenedores de MovieRecord.',
      guardTitle: 'Acceso restringido a Administración',
      guardDesc: 'El estado operativo del stack está reservado al rol admin.',
      switchAdmin: 'Cambiar a rol admin',
      refreshBtn: 'Refrescar',
      refreshedToast: 'Telemetría actualizada.',
      lastCheckLbl: 'Última comprobación:',
      rangeLbl: 'Rango:',
      summaryUp: 'UP',
      summaryDegraded: 'DEGRADED',
      overallTitle: 'Métricas globales del sistema',
      chartCpu: 'CPU global',
      chartRam: 'RAM global',
      chartIo: 'Red / Disco I/O',
      chartLatency: 'Latencia de peticiones',
      avgLbl: 'media',
      peakLbl: 'pico',
      uptimeLbl: 'Uptime',
      cpuLbl: 'CPU',
      ramLbl: 'RAM',
      ioLbl: 'I/O',
      endpointLbl: 'Probe',
      drillHint: 'Pulsa para ver el histórico detallado',
      drillTitle: 'Histórico detallado',
      drillClose: 'Cerrar panel',
      drillEvents: 'Eventos recientes',
      drillCpu: 'CPU del contenedor',
      drillRam: 'RAM del contenedor',
      drillIo: 'I/O del contenedor',
    },
    en: {
      crumbGroup: 'Administration',
      crumb: 'Stack health',
      title: 'Stack health',
      sub: 'Operational status and historical telemetry for MovieRecord services and containers.',
      guardTitle: 'Administration access required',
      guardDesc: 'Stack health telemetry is reserved for the admin role.',
      switchAdmin: 'Switch to admin role',
      refreshBtn: 'Refresh',
      refreshedToast: 'Telemetry updated.',
      lastCheckLbl: 'Last check:',
      rangeLbl: 'Range:',
      summaryUp: 'UP',
      summaryDegraded: 'DEGRADED',
      overallTitle: 'Overall system metrics',
      chartCpu: 'Overall CPU',
      chartRam: 'Overall RAM',
      chartIo: 'Network / Disk I/O',
      chartLatency: 'Request latency',
      avgLbl: 'avg',
      peakLbl: 'peak',
      uptimeLbl: 'Uptime',
      cpuLbl: 'CPU',
      ramLbl: 'RAM',
      ioLbl: 'I/O',
      endpointLbl: 'Probe',
      drillHint: 'Select to inspect historical drill-down',
      drillTitle: 'Historical drill-down',
      drillClose: 'Close panel',
      drillEvents: 'Recent events',
      drillCpu: 'Container CPU',
      drillRam: 'Container RAM',
      drillIo: 'Container I/O',
    },
    ca: {
      crumbGroup: 'Administració',
      crumb: 'Salut del stack',
      title: 'Salut del stack',
      sub: 'Estat operatiu i telemetria històrica dels serveis i contenidors de MovieRecord.',
      guardTitle: 'Accés restringit a Administració',
      guardDesc: 'L’estat operatiu del stack està reservat al rol admin.',
      switchAdmin: 'Canvia a rol admin',
      refreshBtn: 'Refresca',
      refreshedToast: 'Telemetria actualitzada.',
      lastCheckLbl: 'Última comprovació:',
      rangeLbl: 'Rang:',
      summaryUp: 'UP',
      summaryDegraded: 'DEGRADED',
      overallTitle: 'Mètriques globals del sistema',
      chartCpu: 'CPU global',
      chartRam: 'RAM global',
      chartIo: 'Xarxa / Disc I/O',
      chartLatency: 'Latència de peticions',
      avgLbl: 'mitjana',
      peakLbl: 'pic',
      uptimeLbl: 'Uptime',
      cpuLbl: 'CPU',
      ramLbl: 'RAM',
      ioLbl: 'I/O',
      endpointLbl: 'Probe',
      drillHint: 'Prem per veure l’històric detallat',
      drillTitle: 'Històric detallat',
      drillClose: 'Tanca panell',
      drillEvents: 'Esdeveniments recents',
      drillCpu: 'CPU del contenidor',
      drillRam: 'RAM del contenidor',
      drillIo: 'I/O del contenidor',
    },
  };

  function injectStyles() {
    if (document.getElementById('mr-health-styles')) return;
    const st = document.createElement('style');
    st.id = 'mr-health-styles';
    st.textContent = [
      '.mr-hlth-guard { display: grid; gap: var(--mr-space-3); padding: var(--mr-space-5); border: 1px solid var(--mr-warn); border-radius: var(--mr-radius); background: var(--mr-surface); max-width: 64ch; }',
      '.mr-hlth-guard__title { margin: 0; font-family: var(--mr-font-display); font-size: var(--mr-font-h2); color: var(--mr-warn); }',
      '.mr-hlth-bar { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--mr-space-3); padding: var(--mr-space-3) var(--mr-space-4); border: 1px solid var(--mr-border); border-radius: var(--mr-radius); background: var(--mr-surface); font-family: var(--mr-font-mono); font-size: var(--mr-font-xs); font-variant-numeric: tabular-nums; }',
      '.mr-hlth-bar__group { display: flex; flex-wrap: wrap; align-items: center; gap: var(--mr-space-2); }',
      '.mr-hlth-range { display: inline-flex; border: 1px solid var(--mr-border); border-radius: var(--mr-radius-sm); overflow: hidden; background: var(--mr-surface-sunken); }',
      '.mr-hlth-range__btn { border: 0; background: transparent; color: var(--mr-text-muted); padding: 4px 10px; font-family: var(--mr-font-mono); font-size: var(--mr-font-xs); cursor: pointer; }',
      '.mr-hlth-range__btn[aria-pressed="true"] { background: var(--mr-accent); color: var(--mr-on-accent, #041016); font-weight: 700; }',
      '.mr-hlth-section { display: grid; gap: var(--mr-space-3); }',
      '.mr-hlth-section__title { margin: 0; font-family: var(--mr-font-display); font-size: var(--mr-font-h2); color: var(--mr-text); }',
      '.mr-hlth-charts { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: var(--mr-space-3); }',
      '.mr-hlth-chart { display: grid; gap: var(--mr-space-2); padding: var(--mr-space-3) var(--mr-space-4); border: 1px solid var(--mr-border); border-radius: var(--mr-radius); background: var(--mr-surface); }',
      '.mr-hlth-chart__head { display: flex; align-items: baseline; justify-content: space-between; gap: var(--mr-space-2); }',
      '.mr-hlth-chart__title { font-family: var(--mr-font-mono); font-size: var(--mr-font-xs); color: var(--mr-text-muted); }',
      '.mr-hlth-chart__val { font-family: var(--mr-font-mono); font-size: var(--mr-font-md); font-weight: 700; color: var(--mr-text); font-variant-numeric: tabular-nums; }',
      '.mr-hlth-chart__svg { width: 100%; height: 112px; display: block; }',
      '.mr-hlth-chart__meta { display: flex; justify-content: space-between; font-family: var(--mr-font-mono); font-size: 11px; color: var(--mr-text-muted); font-variant-numeric: tabular-nums; }',
      '.mr-hlth-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(290px, 1fr)); gap: var(--mr-space-3); }',
      '.mr-hlth-card { display: grid; gap: var(--mr-space-2-5); padding: var(--mr-space-4); border: 1px solid var(--mr-border); border-radius: var(--mr-radius); background: var(--mr-surface); align-content: start; cursor: pointer; text-align: left; width: 100%; color: inherit; transition: border-color var(--mr-dur-fast) var(--mr-ease-standard), background var(--mr-dur-fast) var(--mr-ease-standard); }',
      '.mr-hlth-card:hover { border-color: var(--mr-accent); background: var(--mr-surface-raised); }',
      '.mr-hlth-card:focus-visible { outline: 2px solid var(--mr-accent); outline-offset: 2px; }',
      '.mr-hlth-card--selected { border-color: var(--mr-accent); box-shadow: 0 0 0 1px var(--mr-accent); background: var(--mr-surface-raised); }',
      '.mr-hlth-card--degraded { border-color: var(--mr-warn); }',
      '.mr-hlth-card__head { display: flex; align-items: flex-start; justify-content: space-between; gap: var(--mr-space-2); }',
      '.mr-hlth-card__name { margin: 0; font-size: var(--mr-font-md); font-weight: 600; color: var(--mr-text); }',
      '.mr-hlth-card__cat { font-family: var(--mr-font-mono); font-size: 11px; color: var(--mr-text-muted); }',
      '.mr-hlth-pill { display: inline-flex; align-items: center; gap: 5px; padding: 2px 9px; border-radius: var(--mr-radius-pill); font-family: var(--mr-font-mono); font-size: 11px; font-weight: 700; border: 1px solid var(--mr-border-strong); white-space: nowrap; }',
      '.mr-hlth-pill--up { border-color: var(--mr-ok); color: var(--mr-ok); }',
      '.mr-hlth-pill--degraded { border-color: var(--mr-warn); color: var(--mr-warn); }',
      '.mr-hlth-kv { display: grid; grid-template-columns: 64px minmax(0, 1fr); gap: 4px var(--mr-space-2); font-size: var(--mr-font-xs); align-items: center; }',
      '.mr-hlth-kv__lbl { font-family: var(--mr-font-mono); color: var(--mr-text-muted); }',
      '.mr-hlth-kv__val { font-family: var(--mr-font-mono); color: var(--mr-text); font-variant-numeric: tabular-nums; word-break: break-word; }',
      '.mr-meter { display: inline-flex; align-items: center; gap: var(--mr-space-2); width: 100%; }',
      '.mr-meter__track { flex: 1; min-width: 72px; height: max(5px, calc(7px * var(--density-scale))); border-radius: var(--mr-radius-pill); background: var(--mr-surface-sunken); border: 1px solid var(--mr-border); overflow: hidden; }',
      '.mr-meter__fill { height: 100%; background: var(--bar-color, var(--mr-accent)); transition: width var(--mr-dur-normal) var(--mr-ease-standard); }',
      '.mr-meter__fill--warn { background: var(--mr-warn); }',
      '.mr-meter__fill--ok { background: var(--mr-ok); }',
      '.mr-meter__val { font-family: var(--mr-font-mono); font-size: 11px; color: var(--mr-text); min-width: 34px; text-align: right; font-variant-numeric: tabular-nums; }',
      '.mr-hlth-drill { display: grid; gap: var(--mr-space-3); padding: var(--mr-space-4); border: 1px solid var(--mr-accent); border-left: 3px solid var(--mr-accent); border-radius: var(--mr-radius); background: var(--mr-surface); }',
      '.mr-hlth-drill__head { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--mr-space-2); }',
      '.mr-hlth-drill__title { margin: 0; font-family: var(--mr-font-display); font-size: var(--mr-font-h2); color: var(--mr-text); }',
      '.mr-hlth-drill__charts { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: var(--mr-space-3); }',
      '.mr-hlth-events { list-style: none; margin: 0; padding: 0; display: grid; gap: 6px; font-family: var(--mr-font-mono); font-size: var(--mr-font-xs); }',
      '.mr-hlth-events li { display: flex; flex-wrap: wrap; gap: var(--mr-space-2); align-items: baseline; padding: 6px 10px; border-radius: var(--mr-radius-sm); background: var(--mr-surface-sunken); border: 1px solid var(--mr-border); }',
      '.mr-hlth-events__ts { color: var(--mr-text-muted); font-variant-numeric: tabular-nums; }',
      '.mr-hlth-events__warn { color: var(--mr-warn); font-weight: 600; }',
    ].join('\n');
    document.head.appendChild(st);
  }

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = String(text);
    return node;
  }

  function svgEl(tag, attrs) {
    const node = document.createElementNS(SVG_NS, tag);
    if (attrs) {
      Object.keys(attrs).forEach((k) => node.setAttribute(k, String(attrs[k])));
    }
    return node;
  }

  function hashSeed(str) {
    let h = 2166136261;
    const s = String(str || '');
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function buildSeries(seedKey, base, spread, min, max, count, tick) {
    const seed = hashSeed(seedKey);
    const out = [];
    for (let i = 0; i < count; i++) {
      const wave = Math.sin((i + (seed % 7) + tick * 0.6) * 0.62) * (spread * 0.55);
      const micro = (((seed + (i + tick) * 9301) % 100) / 100 - 0.5) * (spread * 0.75);
      const v = Math.max(min, Math.min(max, base + wave + micro));
      out.push(Number(v.toFixed(1)));
    }
    return out;
  }

  function createAreaChartCard(opts) {
    const card = el('article', 'mr-hlth-chart');
    const data = opts.data;
    const current = data[data.length - 1] != null ? data[data.length - 1] : 0;
    const avg = data.reduce((a, b) => a + b, 0) / Math.max(1, data.length);
    const peak = Math.max.apply(null, data);
    const unit = opts.unit || '';
    const formatVal = (n) => (opts.decimals ? n.toFixed(opts.decimals) : Math.round(n)) + unit;

    const head = el('div', 'mr-hlth-chart__head');
    head.appendChild(el('span', 'mr-hlth-chart__title', opts.title));
    head.appendChild(el('span', 'mr-hlth-chart__val', formatVal(current)));
    card.appendChild(head);

    const w = 320;
    const h = 112;
    const padL = 6;
    const padR = 6;
    const padT = 8;
    const padB = 18;
    const plotW = w - padL - padR;
    const plotH = h - padT - padB;
    const maxVal = Math.max(opts.maxVal || 0, peak * 1.15, 1);
    const minVal = opts.minVal != null ? opts.minVal : 0;
    const span = Math.max(0.001, maxVal - minVal);

    const svg = svgEl('svg', {
      viewBox: '0 0 ' + w + ' ' + h,
      class: 'mr-hlth-chart__svg',
      role: 'img',
      'aria-label': opts.title + ': ' + formatVal(current),
    });

    // Horizontal grid lines
    [0, 0.5, 1].forEach((f) => {
      const y = padT + plotH * (1 - f);
      svg.appendChild(
        svgEl('line', {
          x1: padL,
          y1: y,
          x2: w - padR,
          y2: y,
          stroke: 'var(--mr-border)',
          'stroke-width': '1',
          'stroke-dasharray': f === 0 ? '' : '3 3',
        }),
      );
    });

    const pts = data.map((v, i) => {
      const x = padL + (i / Math.max(1, data.length - 1)) * plotW;
      const y = padT + plotH * (1 - (v - minVal) / span);
      return [x, y];
    });

    const linePath = pts
      .map((p, i) => (i === 0 ? 'M' : 'L') + p[0].toFixed(1) + ' ' + p[1].toFixed(1))
      .join(' ');
    const areaPath =
      linePath +
      ' L' +
      pts[pts.length - 1][0].toFixed(1) +
      ' ' +
      (padT + plotH).toFixed(1) +
      ' L' +
      pts[0][0].toFixed(1) +
      ' ' +
      (padT + plotH).toFixed(1) +
      ' Z';

    svg.appendChild(
      svgEl('path', {
        d: areaPath,
        fill: opts.color,
        'fill-opacity': '0.16',
      }),
    );
    svg.appendChild(
      svgEl('path', {
        d: linePath,
        fill: 'none',
        stroke: opts.color,
        'stroke-width': '2',
        'stroke-linejoin': 'round',
        'stroke-linecap': 'round',
      }),
    );

    const last = pts[pts.length - 1];
    svg.appendChild(
      svgEl('circle', {
        cx: last[0].toFixed(1),
        cy: last[1].toFixed(1),
        r: '3.2',
        fill: opts.color,
        stroke: 'var(--mr-surface)',
        'stroke-width': '1.5',
      }),
    );

    // X-axis tick labels
    const labels = opts.labels || [];
    labels.forEach((lbl, idx) => {
      const x = padL + (idx / Math.max(1, labels.length - 1)) * plotW;
      const anchor = idx === 0 ? 'start' : idx === labels.length - 1 ? 'end' : 'middle';
      const t = svgEl('text', {
        x: x.toFixed(1),
        y: h - 3,
        'text-anchor': anchor,
        fill: 'var(--mr-text-muted)',
        'font-size': '9',
        'font-family': 'var(--mr-font-mono)',
      });
      t.textContent = lbl;
      svg.appendChild(t);
    });

    card.appendChild(svg);

    const meta = el('div', 'mr-hlth-chart__meta');
    meta.append(
      el('span', '', opts.avgLbl + ': ' + formatVal(avg)),
      el('span', '', opts.peakLbl + ': ' + formatVal(peak)),
    );
    card.appendChild(meta);
    return card;
  }

  function makeMeter(pct) {
    const meter = el('div', 'mr-meter');
    const track = el('div', 'mr-meter__track');
    const fillClass =
      pct >= 75
        ? 'mr-meter__fill mr-meter__fill--warn'
        : pct <= 35
          ? 'mr-meter__fill mr-meter__fill--ok'
          : 'mr-meter__fill';
    const fill = el('div', fillClass);
    fill.style.width = Math.max(0, Math.min(100, pct)) + '%';
    track.appendChild(fill);
    meter.append(track, el('span', 'mr-meter__val', pct + '%'));
    return meter;
  }

  function jitter(base, spread, min, max) {
    const delta = Math.round((Math.random() - 0.5) * 2 * spread);
    return Math.max(min, Math.min(max, base + delta));
  }

  async function init() {
    const shell = window.MovieRecordShell;
    if (!shell) return;
    injectStyles();

    const { main } = await shell.mountShell('system-health');

    let services = BASE_SERVICES.map((s) => Object.assign({}, s));
    let lastChecked = new Date();
    let timeRange = '1h';
    let selectedId = null;
    let tick = 0;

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
      const meta = RANGE_META[timeRange] || RANGE_META['1h'];
      main.textContent = '';

      // Breadcrumbs
      const bc = el('nav', 'mr-breadcrumbs');
      bc.setAttribute('aria-label', 'Breadcrumb');
      bc.append(el('span', '', L.crumbGroup), el('span', '', '/'), el('span', '', L.crumb));
      main.appendChild(bc);

      // Header
      const head = el('div', 'mr-page-head');
      const headTxt = el('div');
      headTxt.appendChild(el('h1', 'mr-page-head__title', L.title));
      headTxt.appendChild(el('p', 'mr-page-head__sub', L.sub));
      head.appendChild(headTxt);

      if (role === 'admin') {
        const actions = el('div', 'mr-page-head__actions');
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
      barRight.appendChild(el('span', '', L.rangeLbl));
      const rangeGroup = el('div', 'mr-hlth-range');
      rangeGroup.setAttribute('role', 'group');
      rangeGroup.setAttribute('aria-label', L.rangeLbl);
      TIME_RANGES.forEach((r) => {
        const rb = el('button', 'mr-hlth-range__btn', r);
        rb.type = 'button';
        rb.setAttribute('aria-pressed', String(timeRange === r));
        rb.addEventListener('click', () => {
          timeRange = r;
          render();
        });
        rangeGroup.appendChild(rb);
      });
      barRight.appendChild(rangeGroup);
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
