import { ChangeDetectionStrategy, Component, computed, effect, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ButtonDirective } from 'primeng/button';
import { Dialog } from 'primeng/dialog';
import { InputText } from 'primeng/inputtext';
import { Select } from 'primeng/select';
import { Table } from 'primeng/table';
import { Tabs, TabList, Tab, TabPanels, TabPanel } from 'primeng/tabs';
import { Tag } from 'primeng/tag';
import { ManagerApiService, MasterEntryDto } from '../../core/api/manager-api.service';
import { I18nService } from '../../core/i18n/i18n.service';
import { BreadcrumbsService } from '../../core/navigation/breadcrumbs.service';
import { NotificationService } from '../../core/navigation/notification.service';
import { PageHeading } from '../../shared/page-heading/page-heading';

export type MasterCategory = 'CONTENT_TYPE' | 'PLATFORM' | 'SIDECAR_EXT' | 'ACCESS_GROUP';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'mr-masters',
  imports: [
    FormsModule,
    ButtonDirective,
    Dialog,
    InputText,
    Select,
    PageHeading,
    Tabs,
    TabList,
    Tab,
    TabPanels,
    TabPanel,
    Table,
    Tag,
  ],
  templateUrl: './masters.html',
  styleUrl: './masters.css',
})
export class Masters {
  private readonly api = inject(ManagerApiService);
  private readonly breadcrumbs = inject(BreadcrumbsService);
  private readonly notifications = inject(NotificationService);
  private readonly router = inject(Router);
  private readonly i18n = inject(I18nService);

  protected readonly t = this.i18n.t;
  protected readonly searchQuery = signal('');
  protected readonly dialogOpen = signal(false);
  protected readonly saving = signal(false);
  protected readonly formCategory = signal<MasterCategory>('CONTENT_TYPE');
  protected readonly formCode = signal('');
  protected readonly formLabel = signal('');

  protected readonly categoryOptions = computed(() => [
    { label: this.t().mastersTabTypes, value: 'CONTENT_TYPE' as MasterCategory },
    { label: this.t().mastersTabPlatforms, value: 'PLATFORM' as MasterCategory },
    { label: this.t().mastersTabSidecars, value: 'SIDECAR_EXT' as MasterCategory },
    { label: this.t().mastersTabAccessGroups, value: 'ACCESS_GROUP' as MasterCategory },
  ]);

  private readonly all = signal<MasterEntryDto[]>([]);
  private readonly filtered = computed(() => {
    const q = this.searchQuery().trim().toLowerCase();
    if (!q) return this.all();
    return this.all().filter(
      (m) => m.code.toLowerCase().includes(q) || m.label.toLowerCase().includes(q),
    );
  });

  protected readonly contentTypes = computed(() =>
    this.filtered().filter((m) => m.category === 'CONTENT_TYPE'),
  );
  protected readonly platforms = computed(() =>
    this.filtered().filter((m) => m.category === 'PLATFORM'),
  );
  protected readonly sidecars = computed(() =>
    this.filtered().filter((m) => m.category === 'SIDECAR_EXT'),
  );
  protected readonly accessGroups = computed(() =>
    this.filtered().filter((m) => m.category === 'ACCESS_GROUP'),
  );

  constructor() {
    effect(() => {
      const dict = this.i18n.t();
      this.breadcrumbs.setItems(
        [
          { key: 'home', label: dict.home },
          { key: 'masters', label: dict.navMasters, current: true },
        ],
        (key) => {
          if (key === 'home') void this.router.navigateByUrl('/manager');
        },
      );
    });
    void this.load();
  }

  protected async load(): Promise<void> {
    this.all.set(await this.api.getMasters());
  }

  protected openCreateDialog(): void {
    this.formCode.set('');
    this.formLabel.set('');
    this.formCategory.set('CONTENT_TYPE');
    this.dialogOpen.set(true);
  }

  protected async createMaster(): Promise<void> {
    const code = this.formCode().trim();
    const label = this.formLabel().trim();
    if (!code || !label) return;
    this.saving.set(true);
    try {
      await this.api.createMaster({
        category: this.formCategory(),
        code,
        label,
      });
      this.dialogOpen.set(false);
      this.notifications.showNotice(
        this.t().mastersCreatedNotice.replace('{code}', code),
      );
      await this.load();
    } catch {
      this.notifications.setError(this.t().error);
    } finally {
      this.saving.set(false);
    }
  }

  protected async deleteMaster(row: MasterEntryDto): Promise<void> {
    try {
      await this.api.deleteMaster(row.id);
      this.notifications.showNotice(
        this.t().mastersDeletedNotice.replace('{code}', row.code),
      );
      await this.load();
    } catch {
      this.notifications.setError(this.t().error);
    }
  }
}
