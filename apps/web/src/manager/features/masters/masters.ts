import { ChangeDetectionStrategy, Component, computed, effect, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { InputText } from 'primeng/inputtext';
import { Table } from 'primeng/table';
import { Tabs, TabList, Tab, TabPanels, TabPanel } from 'primeng/tabs';
import { Tag } from 'primeng/tag';
import { ManagerApiService, MasterEntryDto } from '../../core/api/manager-api.service';
import { I18nService } from '../../core/i18n/i18n.service';
import { BreadcrumbsService } from '../../core/navigation/breadcrumbs.service';
import { PageHeading } from '../../shared/page-heading/page-heading';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'mr-masters',
  imports: [FormsModule, InputText, PageHeading, Tabs, TabList, Tab, TabPanels, TabPanel, Table, Tag],
  templateUrl: './masters.html',
  styleUrl: './masters.css',
})
export class Masters {
  private readonly api = inject(ManagerApiService);
  private readonly breadcrumbs = inject(BreadcrumbsService);
  private readonly router = inject(Router);
  private readonly i18n = inject(I18nService);

  protected readonly t = this.i18n.t;
  protected readonly searchQuery = signal('');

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
    void this.api.getMasters().then((rows) => this.all.set(rows));
  }
}
