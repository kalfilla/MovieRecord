import { ChangeDetectionStrategy, Component, computed, effect, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ButtonDirective } from 'primeng/button';
import { ProgressBar } from 'primeng/progressbar';
import { Select } from 'primeng/select';
import { Table } from 'primeng/table';
import { Tag } from 'primeng/tag';
import {
  CircuitBreakerDto,
  JobDto,
  ManagerApiService,
  NormalizationItemDto,
} from '../../core/api/manager-api.service';
import { I18nService } from '../../core/i18n/i18n.service';
import { BreadcrumbsService } from '../../core/navigation/breadcrumbs.service';
import { NotificationService } from '../../core/navigation/notification.service';
import { PageHeading } from '../../shared/page-heading/page-heading';

export type JobStatusFilter = 'all' | 'RUNNING' | 'COMPLETED';

export const JOB_PROCESS_TYPES = [
  'STORAGE_SCAN',
  'STORAGE_NORMALIZE',
  'STORAGE_MOVE',
  'DUPLICATE_DETECTION',
  'METADATA_ENRICH',
  'SERIES_GAP_REPORT',
  'LIBRARY_PUBLISH',
  'QUARANTINE_PURGE',
  'LOG_PURGE',
] as const;

export type JobProcessType = (typeof JOB_PROCESS_TYPES)[number];

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'mr-jobs',
  imports: [FormsModule, PageHeading, Table, Tag, ProgressBar, ButtonDirective, Select],
  templateUrl: './jobs.html',
  styleUrl: './jobs.css',
})
export class Jobs {
  private readonly api = inject(ManagerApiService);
  private readonly breadcrumbs = inject(BreadcrumbsService);
  private readonly notifications = inject(NotificationService);
  private readonly router = inject(Router);
  private readonly i18n = inject(I18nService);

  protected readonly t = this.i18n.t;
  protected readonly jobs = signal<JobDto[]>([]);
  protected readonly diffs = signal<NormalizationItemDto[]>([]);
  protected readonly circuitBreakers = signal<CircuitBreakerDto[]>([]);
  protected readonly loading = signal(false);
  protected readonly launching = signal(false);
  protected readonly statusFilter = signal<JobStatusFilter>('all');
  protected readonly selectedProcess = signal<JobProcessType>('STORAGE_SCAN');
  protected readonly processOptions = JOB_PROCESS_TYPES.map((code) => ({
    label: code,
    value: code,
  }));

  protected readonly filteredJobs = computed(() => {
    const filter = this.statusFilter();
    if (filter === 'all') return this.jobs();
    return this.jobs().filter((job) => job.status.toUpperCase() === filter);
  });

  constructor() {
    effect(() => {
      const dict = this.i18n.t();
      this.breadcrumbs.setItems(
        [
          { key: 'home', label: dict.home },
          { key: 'jobs', label: dict.navJobs, current: true },
        ],
        (key) => {
          if (key === 'home') void this.router.navigateByUrl('/manager');
        },
      );
    });
    void this.load();
  }

  protected async load(): Promise<void> {
    this.loading.set(true);
    try {
      const [jobs, diffs, breakers] = await Promise.all([
        this.api.getJobs(),
        this.api.getNormalizationItems(),
        this.api.getCircuitBreakers().catch(() => [] as CircuitBreakerDto[]),
      ]);
      this.jobs.set(jobs);
      this.diffs.set(diffs);
      this.circuitBreakers.set(breakers);
    } catch {
      this.notifications.setError(this.t().error);
    } finally {
      this.loading.set(false);
    }
  }

  protected async launchJob(): Promise<void> {
    const jobType = this.selectedProcess();
    this.launching.set(true);
    try {
      await this.api.createJob({ jobType });
      this.notifications.showNotice(
        this.t().jobsLaunchedNotice.replace('{type}', jobType),
      );
      await this.load();
    } catch {
      this.notifications.setError(this.t().error);
    } finally {
      this.launching.set(false);
    }
  }

  protected async cancelJob(job: JobDto): Promise<void> {
    try {
      await this.api.cancelJob(job.id);
      this.notifications.showNotice(this.t().jobsCancelledNotice);
      await this.load();
    } catch {
      this.notifications.setError(this.t().error);
    }
  }

  protected async retryJob(job: JobDto): Promise<void> {
    try {
      await this.api.retryJob(job.id);
      this.notifications.showNotice(this.t().jobsRetriedNotice);
      await this.load();
    } catch {
      this.notifications.setError(this.t().error);
    }
  }

  protected async resetBreaker(cb: CircuitBreakerDto): Promise<void> {
    try {
      await this.api.resetCircuitBreaker(cb.key);
      this.notifications.showNotice(
        this.t().jobsCbResetNotice.replace('{key}', cb.key),
      );
      await this.load();
    } catch {
      this.notifications.setError(this.t().error);
    }
  }

  protected canCancel(status: string): boolean {
    const s = status.toUpperCase();
    return s === 'PENDING' || s === 'QUEUED' || s === 'RUNNING';
  }

  protected canRetry(status: string): boolean {
    const s = status.toUpperCase();
    return s === 'FAILED' || s === 'CANCELLED';
  }

  protected breakerSeverity(state: string): 'success' | 'danger' | 'warn' {
    const s = state.toUpperCase();
    if (s === 'CLOSED') return 'success';
    if (s === 'OPEN') return 'danger';
    return 'warn';
  }

  protected async quarantine(item: NormalizationItemDto): Promise<void> {
    try {
      await this.api.quarantineNormalizationItem(item.id);
      this.notifications.showNotice(this.t().jobsQuarantinedNotice);
      await this.load();
    } catch {
      this.notifications.setError(this.t().error);
    }
  }
}
