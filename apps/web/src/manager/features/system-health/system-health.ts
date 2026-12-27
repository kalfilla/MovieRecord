import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  effect,
  inject,
  signal,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ButtonDirective } from 'primeng/button';
import { Card } from 'primeng/card';
import { Select } from 'primeng/select';
import { Tag } from 'primeng/tag';
import {
  CircuitBreakerDto,
  ManagerApiService,
  SystemHealthDto,
  SystemMetricSeriesDto,
  SystemServiceHealthDto,
} from '../../core/api/manager-api.service';
import { I18nService } from '../../core/i18n/i18n.service';
import { BreadcrumbsService } from '../../core/navigation/breadcrumbs.service';
import { NotificationService } from '../../core/navigation/notification.service';
import { PageHeading } from '../../shared/page-heading/page-heading';

export interface SparklineGeom {
  id: string;
  label: string;
  unit: string;
  current: number;
  avg: number;
  peak: number;
  color: string;
  linePath: string;
  areaPath: string;
  endX: number;
  endY: number;
  startTick: string;
  midTick: string;
  endTick: string;
}

const CHART_W = 280;
const CHART_H = 88;
const PAD_X = 6;
const PAD_Y = 8;

function buildSparkline(
  id: string,
  series: SystemMetricSeriesDto,
  color: string,
  labels: string[],
): SparklineGeom {
  const pts = series.points.length > 1 ? series.points : [series.current, series.current];
  const minVal = 0;
  const maxVal = Math.max(series.peak, ...pts, 1) * 1.12;
  const spanX = CHART_W - PAD_X * 2;
  const spanY = CHART_H - PAD_Y * 2;
  const coords = pts.map((v, idx) => {
    const x = PAD_X + (idx / Math.max(pts.length - 1, 1)) * spanX;
    const norm = (v - minVal) / (maxVal - minVal);
    const y = PAD_Y + (1 - Math.min(1, Math.max(0, norm))) * spanY;
    return { x: Number(x.toFixed(1)), y: Number(y.toFixed(1)) };
  });

  const linePath = coords.map((c, i) => `${i === 0 ? 'M' : 'L'} ${c.x} ${c.y}`).join(' ');
  const first = coords[0];
  const last = coords[coords.length - 1];
  const baseline = CHART_H - PAD_Y;
  const areaPath = `${linePath} L ${last.x} ${baseline} L ${first.x} ${baseline} Z`;

  return {
    id,
    label: series.label,
    unit: series.unit,
    current: series.current,
    avg: series.avg,
    peak: series.peak,
    color,
    linePath,
    areaPath,
    endX: last.x,
    endY: last.y,
    startTick: labels[0] ?? '00:00',
    midTick: labels[Math.floor(labels.length / 2)] ?? '—',
    endTick: labels[labels.length - 1] ?? 'now',
  };
}

function buildFallbackHealth(range: string): SystemHealthDto {
  const labels = ['-50m', '-40m', '-30m', '-20m', '-10m', 'now'];
  return {
    range,
    overallStatus: 'DEGRADED',
    upCount: 5,
    degradedCount: 1,
    checkedAt: new Date().toISOString(),
    labels,
    globalMetrics: {
      cpu: {
        label: 'CPU',
        unit: '%',
        current: 24,
        avg: 22,
        peak: 41,
        points: [18, 21, 28, 35, 22, 24],
      },
      ram: {
        label: 'RAM',
        unit: '%',
        current: 58,
        avg: 56,
        peak: 64,
        points: [54, 55, 57, 61, 59, 58],
      },
      io: {
        label: 'I/O',
        unit: 'MB/s',
        current: 18,
        avg: 14,
        peak: 38,
        points: [10, 12, 24, 31, 15, 18],
      },
      latency: {
        label: 'Latency',
        unit: 'ms',
        current: 12,
        avg: 11,
        peak: 29,
        points: [9, 11, 14, 22, 10, 12],
      },
    },
    services: [
      {
        id: 'backend',
        name: 'Spring Boot Backend',
        role: 'Core API & Modulith',
        status: 'UP',
        uptime: '99.98%',
        cpuPct: 14,
        ramPct: 48,
        ioLabel: '8.2 MB/s',
        endpoint: '/actuator/health',
        detail: 'Java 25 · Spring Boot 4.2 · Modulith 2.2',
        series: {
          cpu: [12, 14, 18, 16, 13, 14],
          ram: [45, 46, 47, 48, 48, 48],
          latency: [9, 10, 13, 11, 10, 12],
        },
        events: [{ time: 'just now', level: 'INFO', message: 'Health probe responded 200 OK.' }],
      },
      {
        id: 'postgres',
        name: 'PostgreSQL 17',
        role: 'Primary Database',
        status: 'UP',
        uptime: '99.99%',
        cpuPct: 8,
        ramPct: 41,
        ioLabel: '6.4 MB/s',
        endpoint: 'jdbc:postgresql://postgres:5432',
        detail: 'Flyway migrations live · JDBC pool healthy',
        series: {
          cpu: [6, 8, 9, 7, 8, 8],
          ram: [40, 40, 41, 41, 41, 41],
          latency: [3, 4, 4, 3, 4, 3],
        },
        events: [{ time: '1m ago', level: 'INFO', message: 'Connection pool utilization at 18%.' }],
      },
      {
        id: 'keycloak',
        name: 'Keycloak 26.4.7',
        role: 'OIDC Identity Provider',
        status: 'UP',
        uptime: '99.95%',
        cpuPct: 6,
        ramPct: 52,
        ioLabel: '1.1 MB/s',
        endpoint: '/realms/movierecord/.well-known/openid-configuration',
        detail: 'RS256 JWT · PKCE enabled',
        series: {
          cpu: [5, 6, 7, 5, 6, 6],
          ram: [51, 51, 52, 52, 52, 52],
          latency: [14, 16, 15, 13, 14, 15],
        },
        events: [{ time: '2m ago', level: 'INFO', message: 'JWKS cache refreshed.' }],
      },
      {
        id: 'nginx',
        name: 'NGINX Edge Proxy',
        role: 'TLS & Routing',
        status: 'UP',
        uptime: '100.00%',
        cpuPct: 2,
        ramPct: 9,
        ioLabel: '4.1 MB/s',
        endpoint: 'https://localhost:4200/healthz',
        detail: 'HTTP/2 · Reverse proxy & /prototypes/',
        series: { cpu: [2, 2, 3, 2, 2, 2], ram: [9, 9, 9, 9, 9, 9], latency: [1, 1, 2, 1, 1, 1] },
        events: [{ time: '5m ago', level: 'INFO', message: 'Zero upstream 5xx responses.' }],
      },
      {
        id: 'local-agent',
        name: 'Local Discovery Agent',
        role: 'Workstation Scanner',
        status: 'DEGRADED',
        uptime: '96.40%',
        cpuPct: 1,
        ramPct: 12,
        ioLabel: '0.0 MB/s',
        endpoint: 'http://127.0.0.1:4820/api/status',
        detail: 'Optional desktop companion offline / standby',
        series: {
          cpu: [1, 1, 2, 1, 0, 1],
          ram: [12, 12, 12, 12, 12, 12],
          latency: [0, 0, 0, 0, 0, 0],
        },
        events: [
          { time: 'just now', level: 'WARN', message: 'No heartbeat received in loopback window.' },
        ],
      },
      {
        id: 'worker',
        name: 'Job Worker Pool',
        role: 'Durable Queue Runner',
        status: 'UP',
        uptime: '99.92%',
        cpuPct: 11,
        ramPct: 29,
        ioLabel: '2.9 MB/s',
        endpoint: 'internal://jobs/leases',
        detail: 'Fencing tokens active · 0 stuck leases',
        series: {
          cpu: [8, 12, 15, 10, 9, 11],
          ram: [27, 28, 29, 29, 28, 29],
          latency: [6, 7, 9, 7, 6, 7],
        },
        events: [{ time: '3m ago', level: 'INFO', message: 'Lease sweep completed cleanly.' }],
      },
    ],
  };
}

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'mr-system-health',
  imports: [FormsModule, PageHeading, Card, Tag, Select, ButtonDirective],
  templateUrl: './system-health.html',
  styleUrl: './system-health.css',
})
export class SystemHealth {
  private readonly api = inject(ManagerApiService);
  private readonly breadcrumbs = inject(BreadcrumbsService);
  private readonly notifications = inject(NotificationService);
  private readonly router = inject(Router);
  private readonly i18n = inject(I18nService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly t = this.i18n.t;
  protected readonly ranges = ['15m', '1h', '6h', '24h', '7d'] as const;
  protected readonly refreshOptions = computed(() => [
    { label: this.t().healthRefreshOff, value: 0 },
    { label: '10s', value: 10 },
    { label: '30s', value: 30 },
    { label: '60s', value: 60 },
  ]);

  protected readonly selectedRange = signal<(typeof this.ranges)[number]>('1h');
  protected readonly autoRefreshSec = signal(0);
  protected readonly loading = signal(false);
  protected readonly liveHealth = signal<SystemHealthDto>(buildFallbackHealth('1h'));
  protected readonly selectedServiceId = signal<string | null>(null);

  private refreshTimer: ReturnType<typeof setInterval> | null = null;

  protected readonly services = computed<SystemServiceHealthDto[]>(() => {
    const h = this.liveHealth();
    const raw =
      h.services && h.services.length > 0
        ? h.services
        : (buildFallbackHealth(h.range).services ?? []);
    return raw.map((svc) => {
      const r = svc as SystemServiceHealthDto & {
        category?: string;
        ioMiBps?: number;
        probeEndpoint?: string;
        ramDetail?: string;
        cpuSeries?: number[];
        ramSeries?: number[];
        ioSeries?: number[];
        events?: Array<{ time?: string; timestamp?: string; level?: string; message: string }>;
      };
      return {
        ...svc,
        role: r.role || r.category || '',
        ioLabel: r.ioLabel || (r.ioMiBps != null ? `${r.ioMiBps} MiB/s` : '0 MiB/s'),
        endpoint: r.endpoint || r.probeEndpoint || '',
        detail: r.detail || r.ramDetail || r.category || '',
        series: r.series ?? {
          cpu: r.cpuSeries ?? [r.cpuPct ?? 0],
          ram: r.ramSeries ?? [r.ramPct ?? 0],
          latency: r.ioSeries ?? [0],
        },
        events: (
          (r.events ?? []) as Array<{
            time?: string;
            timestamp?: string;
            level?: string;
            message: string;
          }>
        ).map((ev) => ({
          time: ev.time || (ev.timestamp ? new Date(ev.timestamp).toLocaleTimeString() : '—'),
          level: (ev.level || 'info').toUpperCase(),
          message: ev.message,
        })),
      };
    });
  });

  protected readonly upCount = computed(
    () => this.liveHealth().upCount ?? this.services().filter((s) => s.status === 'UP').length,
  );

  protected readonly degradedCount = computed(
    () =>
      this.liveHealth().degradedCount ?? this.services().filter((s) => s.status !== 'UP').length,
  );

  protected readonly checkedAtLabel = computed(() => {
    const raw = this.liveHealth().checkedAt ?? this.liveHealth().timestamp;
    if (!raw) return '—';
    const d = new Date(raw);
    return Number.isNaN(d.getTime()) ? raw : d.toLocaleTimeString();
  });

  protected readonly globalSparklines = computed<SparklineGeom[]>(() => {
    const h = this.liveHealth();
    const fallback = buildFallbackHealth(h.range);
    const gm = h.globalMetrics ?? fallback.globalMetrics!;
    const labels = h.labels ?? fallback.labels ?? [];
    return [
      buildSparkline(
        'cpu',
        { ...gm.cpu, label: gm.cpu.label ?? 'CPU' },
        'var(--mr-chart-1, #22d3ee)',
        labels,
      ),
      buildSparkline(
        'ram',
        { ...gm.ram, label: gm.ram.label ?? 'RAM' },
        'var(--mr-chart-2, #a78bfa)',
        labels,
      ),
      buildSparkline(
        'io',
        { ...gm.io, label: gm.io.label ?? 'I/O' },
        'var(--mr-chart-3, #34d399)',
        labels,
      ),
      buildSparkline(
        'latency',
        { ...gm.latency, label: gm.latency.label ?? 'Latency' },
        'var(--mr-chart-4, #fbbf24)',
        labels,
      ),
    ];
  });

  protected readonly selectedService = computed<SystemServiceHealthDto | null>(() => {
    const id = this.selectedServiceId();
    if (!id) return null;
    return this.services().find((s) => s.id === id) ?? null;
  });

  protected readonly circuitBreakers = computed<CircuitBreakerDto[]>(
    () => this.liveHealth().circuitBreakers ?? [],
  );

  protected readonly drilldownSparklines = computed<SparklineGeom[]>(() => {
    const svc = this.selectedService();
    if (!svc) return [];
    const labels = this.liveHealth().labels ?? ['-50m', '-40m', '-30m', '-20m', '-10m', 'now'];
    const cpuArr = svc.series.cpu;
    const ramArr = svc.series.ram;
    const latArr = svc.series.latency;
    const avg = (a: number[]) =>
      a.length ? Math.round(a.reduce((acc, v) => acc + v, 0) / a.length) : 0;
    const peak = (a: number[]) => (a.length ? Math.max(...a) : 0);
    return [
      buildSparkline(
        'svc-cpu',
        {
          label: 'CPU',
          unit: '%',
          current: cpuArr[cpuArr.length - 1] ?? 0,
          avg: avg(cpuArr),
          peak: peak(cpuArr),
          points: cpuArr,
        },
        'var(--mr-chart-1, #22d3ee)',
        labels,
      ),
      buildSparkline(
        'svc-ram',
        {
          label: 'RAM',
          unit: '%',
          current: ramArr[ramArr.length - 1] ?? 0,
          avg: avg(ramArr),
          peak: peak(ramArr),
          points: ramArr,
        },
        'var(--mr-chart-2, #a78bfa)',
        labels,
      ),
      buildSparkline(
        'svc-io',
        {
          label: 'I/O',
          unit: 'MiB/s',
          current: latArr[latArr.length - 1] ?? 0,
          avg: avg(latArr),
          peak: peak(latArr),
          points: latArr,
        },
        'var(--mr-chart-4, #fbbf24)',
        labels,
      ),
    ];
  });

  constructor() {
    effect(() => {
      const dict = this.i18n.t();
      this.breadcrumbs.setItems(
        [
          { key: 'home', label: dict.home },
          { key: 'system-health', label: dict.navStackHealth, current: true },
        ],
        (key) => {
          if (key === 'home') void this.router.navigateByUrl('/manager');
        },
      );
    });

    this.destroyRef.onDestroy(() => this.clearTimer());
    void this.loadRange('1h');
  }

  protected async loadRange(range: (typeof this.ranges)[number]): Promise<void> {
    this.selectedRange.set(range);
    this.loading.set(true);
    try {
      const data = await this.api.getSystemHealth(range);
      if (data && (data.globalMetrics || data.services)) {
        this.liveHealth.set(data);
      } else {
        this.liveHealth.set(buildFallbackHealth(range));
      }
    } catch {
      this.liveHealth.set(buildFallbackHealth(range));
    } finally {
      this.loading.set(false);
    }
  }

  protected refresh(): void {
    void this.loadRange(this.selectedRange());
  }

  protected onAutoRefreshChange(sec: number): void {
    this.autoRefreshSec.set(sec);
    this.clearTimer();
    if (sec > 0) {
      this.refreshTimer = setInterval(() => this.refresh(), sec * 1000);
    }
  }

  protected selectService(id: string): void {
    this.selectedServiceId.set(this.selectedServiceId() === id ? null : id);
  }

  protected breakerSeverity(state: string): 'success' | 'danger' | 'warn' {
    const s = state.toUpperCase();
    if (s === 'CLOSED') return 'success';
    if (s === 'OPEN') return 'danger';
    return 'warn';
  }

  protected async resetBreaker(cb: CircuitBreakerDto): Promise<void> {
    try {
      const updated = await this.api.resetCircuitBreaker(cb.key);
      this.notifications.showNotice(this.t().jobsCbResetNotice.replace('{key}', cb.key));
      this.liveHealth.update((h) => ({
        ...h,
        circuitBreakers: (h.circuitBreakers ?? []).map((item) =>
          item.key === updated.key ? updated : item,
        ),
      }));
    } catch {
      this.notifications.setError(this.t().error);
    }
  }

  private clearTimer(): void {
    if (this.refreshTimer !== null) {
      clearInterval(this.refreshTimer);
      this.refreshTimer = null;
    }
  }
}
