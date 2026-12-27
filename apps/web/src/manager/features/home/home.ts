import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  signal,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { ButtonDirective } from 'primeng/button';
import { ProgressBar } from 'primeng/progressbar';
import { Table } from 'primeng/table';
import { Tag } from 'primeng/tag';
import {
  CollectionDto,
  JobDto,
  LibraryDto,
  ManagerApiService,
  StorageUnitDto,
  ViewerMediaDto,
} from '../../core/api/manager-api.service';
import { AuthService } from '../../core/auth/auth.service';
import { I18nService } from '../../core/i18n/i18n.service';
import { BreadcrumbsService } from '../../core/navigation/breadcrumbs.service';
import { PageHeading } from '../../shared/page-heading/page-heading';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'mr-home',
  imports: [RouterLink, ButtonDirective, ProgressBar, Table, Tag, PageHeading],
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class Home {
  private readonly api = inject(ManagerApiService);
  private readonly breadcrumbs = inject(BreadcrumbsService);
  protected readonly auth = inject(AuthService);
  protected readonly i18n = inject(I18nService);
  protected readonly t = this.i18n.t;

  protected readonly loading = signal(false);
  protected readonly units = signal<StorageUnitDto[]>([]);
  protected readonly jobs = signal<JobDto[]>([]);
  protected readonly libraries = signal<LibraryDto[]>([]);
  protected readonly collections = signal<CollectionDto[]>([]);
  protected readonly viewerItems = signal<ViewerMediaDto[]>([]);

  protected readonly onlineUnitsCount = computed(
    () => this.units().filter((u) => this.isUnitOnline(u.status)).length,
  );
  protected readonly pendingProposalsCount = computed(() =>
    this.libraries().reduce((sum, lib) => sum + (lib.pendingProposals || 0), 0),
  );
  protected readonly mediaTotalCount = computed(
    () => this.collections().length + this.viewerItems().length,
  );
  protected readonly recentJobs = computed(() => this.jobs().slice(0, 5));

  constructor() {
    effect(() => {
      const dict = this.t();
      this.breadcrumbs.setItems([{ key: 'home', label: dict.home, current: true }], () => {});
    });
    void this.loadDashboard();
  }

  protected isUnitOnline(status: string): boolean {
    const normalized = status.toUpperCase();
    return normalized === 'ONLINE' || normalized === 'UP' || normalized === 'ACTIVE';
  }

  protected jobSeverity(status: string): 'success' | 'info' | 'warn' | 'danger' {
    const normalized = status.toUpperCase();
    if (normalized === 'COMPLETED' || normalized === 'DONE') return 'success';
    if (normalized === 'RUNNING') return 'info';
    if (normalized === 'FAILED' || normalized === 'ERROR') return 'danger';
    return 'warn';
  }

  protected formatBytes(bytes: number | null): string {
    if (bytes === null || Number.isNaN(bytes)) {
      return this.t().storageUnknownQuota;
    }
    const tib = bytes / 1099511627776;
    if (tib >= 1) return `${tib.toFixed(1)} TiB`;
    const gib = bytes / 1073741824;
    if (gib >= 1) return `${gib.toFixed(0)} GiB`;
    return `${Math.max(0, Math.round(bytes / 1048576))} MiB`;
  }

  private async loadDashboard(): Promise<void> {
    this.loading.set(true);
    try {
      const isAdmin = this.auth.isAdmin();
      const [unitsRes, jobsRes, libsRes, colsRes, viewerRes] = await Promise.allSettled([
        isAdmin ? this.api.getStorageUnits() : Promise.resolve<StorageUnitDto[]>([]),
        isAdmin ? this.api.getJobs() : Promise.resolve<JobDto[]>([]),
        isAdmin ? this.api.getLibraries() : Promise.resolve<LibraryDto[]>([]),
        this.api.getCollections(),
        this.api.getViewerItems(),
      ]);

      this.units.set(unitsRes.status === 'fulfilled' ? unitsRes.value : []);
      this.jobs.set(jobsRes.status === 'fulfilled' ? jobsRes.value : []);
      this.libraries.set(libsRes.status === 'fulfilled' ? libsRes.value : []);
      this.collections.set(colsRes.status === 'fulfilled' ? colsRes.value : []);
      this.viewerItems.set(viewerRes.status === 'fulfilled' ? viewerRes.value : []);
    } finally {
      this.loading.set(false);
    }
  }
}
