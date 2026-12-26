import { ChangeDetectionStrategy, Component, computed, effect, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { ButtonDirective } from 'primeng/button';
import { Table } from 'primeng/table';
import { Tag } from 'primeng/tag';
import { CollectionDto, ManagerApiService } from '../../core/api/manager-api.service';
import { I18nService } from '../../core/i18n/i18n.service';
import { BreadcrumbsService } from '../../core/navigation/breadcrumbs.service';
import { NotificationService } from '../../core/navigation/notification.service';
import { PageHeading } from '../../shared/page-heading/page-heading';

export type CollectionTierFilter = 'all' | 'PRIVATE' | 'SHARED' | 'PUBLIC';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'mr-collections',
  imports: [PageHeading, Table, Tag, ButtonDirective],
  templateUrl: './collections.html',
  styleUrl: './collections.css',
})
export class Collections {
  private readonly api = inject(ManagerApiService);
  private readonly breadcrumbs = inject(BreadcrumbsService);
  private readonly notifications = inject(NotificationService);
  private readonly router = inject(Router);
  private readonly i18n = inject(I18nService);

  protected readonly t = this.i18n.t;
  protected readonly collections = signal<CollectionDto[]>([]);
  protected readonly tierFilter = signal<CollectionTierFilter>('all');

  protected readonly filteredCollections = computed(() => {
    const tier = this.tierFilter();
    if (tier === 'all') return this.collections();
    return this.collections().filter((col) => col.tier.toUpperCase() === tier);
  });

  constructor() {
    effect(() => {
      const dict = this.i18n.t();
      this.breadcrumbs.setItems(
        [
          { key: 'home', label: dict.home },
          { key: 'collections', label: dict.navCollections, current: true },
        ],
        (key) => {
          if (key === 'home') void this.router.navigateByUrl('/manager');
        },
      );
    });
    void this.load();
  }

  protected async load(): Promise<void> {
    this.collections.set(await this.api.getCollections());
  }

  protected async publish(col: CollectionDto): Promise<void> {
    try {
      const res = await this.api.publishCollection(col.id);
      this.notifications.showNotice(
        this.t().collectionsPublishedNotice.replace('{rev}', String(res.revisionNumber)),
      );
      await this.load();
    } catch {
      this.notifications.setError(this.t().error);
    }
  }
}
