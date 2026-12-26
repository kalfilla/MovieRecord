import { ChangeDetectionStrategy, Component, computed, effect, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { ButtonDirective } from 'primeng/button';
import { ProgressBar } from 'primeng/progressbar';
import { Table } from 'primeng/table';
import { Tag } from 'primeng/tag';
import {
  JobDto,
  ManagerApiService,
  NormalizationItemDto,
} from '../../core/api/manager-api.service';
import { I18nService } from '../../core/i18n/i18n.service';
import { BreadcrumbsService } from '../../core/navigation/breadcrumbs.service';
import { NotificationService } from '../../core/navigation/notification.service';
import { PageHeading } from '../../shared/page-heading/page-heading';

export type JobStatusFilter = 'all' | 'RUNNING' | 'COMPLETED';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'mr-jobs',
  imports: [PageHeading, Table, Tag, ProgressBar, ButtonDirective],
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
  protected readonly loading = signal(false);
  protected readonly statusFilter = signal<JobStatusFilter>('all');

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
      const [jobs, diffs] = await Promise.all([
        this.api.getJobs(),
        this.api.getNormalizationItems(),
      ]);
      this.jobs.set(jobs);
      this.diffs.set(diffs);
    } catch {
      this.notifications.setError(this.t().error);
    } finally {
      this.loading.set(false);
    }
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
