import { ChangeDetectionStrategy, Component, computed, effect, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ButtonDirective } from 'primeng/button';
import { Dialog } from 'primeng/dialog';
import { InputText } from 'primeng/inputtext';
import { Select } from 'primeng/select';
import { Table } from 'primeng/table';
import { Tag } from 'primeng/tag';
import { CollectionDto, ManagerApiService } from '../../core/api/manager-api.service';
import { I18nService } from '../../core/i18n/i18n.service';
import { BreadcrumbsService } from '../../core/navigation/breadcrumbs.service';
import { NotificationService } from '../../core/navigation/notification.service';
import { PageHeading } from '../../shared/page-heading/page-heading';

export type CollectionTierFilter = 'all' | 'PRIVATE' | 'SHARED' | 'PUBLIC';
export type CollectionTier = 'PRIVATE' | 'SHARED' | 'PUBLIC';
export type CollectionAccessLevel = 'RO' | 'RW';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'mr-collections',
  imports: [FormsModule, PageHeading, Table, Tag, ButtonDirective, Dialog, InputText, Select],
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

  protected readonly createDialogOpen = signal(false);
  protected readonly creating = signal(false);
  protected readonly formName = signal('');
  protected readonly formTier = signal<CollectionTier>('PRIVATE');

  protected readonly aclDialogOpen = signal(false);
  protected readonly grantingAcl = signal(false);
  protected readonly aclTarget = signal<CollectionDto | null>(null);
  protected readonly aclGrantee = signal('');
  protected readonly aclLevel = signal<CollectionAccessLevel>('RO');

  protected readonly tierOptions = computed(() => [
    { label: this.t().filterPrivate, value: 'PRIVATE' as CollectionTier },
    { label: this.t().filterShared, value: 'SHARED' as CollectionTier },
    { label: this.t().filterPublic, value: 'PUBLIC' as CollectionTier },
  ]);

  protected readonly accessLevelOptions = [
    { label: 'RO', value: 'RO' as CollectionAccessLevel },
    { label: 'RW', value: 'RW' as CollectionAccessLevel },
  ];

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

  protected openCreateDialog(): void {
    this.formName.set('');
    this.formTier.set('PRIVATE');
    this.createDialogOpen.set(true);
  }

  protected async createCollection(): Promise<void> {
    const name = this.formName().trim();
    if (!name) return;
    this.creating.set(true);
    try {
      await this.api.createCollection({
        name,
        tier: this.formTier(),
      });
      this.createDialogOpen.set(false);
      this.notifications.showNotice(
        this.t().collectionsCreatedNotice.replace('{name}', name),
      );
      await this.load();
    } catch {
      this.notifications.setError(this.t().error);
    } finally {
      this.creating.set(false);
    }
  }

  protected openAclDialog(col: CollectionDto): void {
    this.aclTarget.set(col);
    this.aclGrantee.set('');
    this.aclLevel.set('RO');
    this.aclDialogOpen.set(true);
  }

  protected async grantAcl(): Promise<void> {
    const target = this.aclTarget();
    const granteeSubject = this.aclGrantee().trim();
    if (!target || !granteeSubject) return;
    this.grantingAcl.set(true);
    try {
      const accessLevel = this.aclLevel();
      await this.api.grantCollectionAcl(target.id, { granteeSubject, accessLevel });
      this.aclDialogOpen.set(false);
      this.notifications.showNotice(
        this.t()
          .collectionsAclGrantedNotice.replace('{subject}', granteeSubject)
          .replace('{level}', accessLevel),
      );
    } catch {
      this.notifications.setError(this.t().error);
    } finally {
      this.grantingAcl.set(false);
    }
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
