import { DestroyRef, Component, computed, effect, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { parseApiError } from '../../core/api/api-error';
import { ManagerApiService } from '../../core/api/manager-api.service';
import { I18nService } from '../../core/i18n/i18n.service';
import {
  StorageEntry,
  StorageReason,
  StorageRoot,
  isStorageReason,
} from '../../core/models/manager.models';
import { BreadcrumbsService } from '../../core/navigation/breadcrumbs.service';
import { BreadcrumbItem } from '../../shared/breadcrumbs/breadcrumbs';
import { Feedback } from '../../shared/feedback/feedback';
import { Icon } from '../../shared/icon/icon';
import { PageHeading } from '../../shared/page-heading/page-heading';
import {
  storageDeepLinkUrl,
  storageQueryParams,
  toAbsoluteUrl,
} from '../../shared/routing/deep-link';

@Component({
  selector: 'mr-storage',
  imports: [PageHeading, Feedback, Icon],
  templateUrl: './storage.html',
  styleUrl: './storage.scss',
})
export class Storage {
  private readonly api = inject(ManagerApiService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly breadcrumbs = inject(BreadcrumbsService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly i18n = inject(I18nService);
  protected readonly t = this.i18n.t;

  private storageGeneration = 0;
  private copiedTimer: number | null = null;

  protected readonly available = signal(true);
  protected readonly reason = signal<StorageReason | null>(null);
  protected readonly roots = signal<StorageRoot[]>([]);
  protected readonly loaded = signal(false);
  protected readonly selectedRootId = signal<string | null>(null);
  protected readonly storagePath = signal('');
  protected readonly entries = signal<StorageEntry[]>([]);
  protected readonly busy = signal(false);
  protected readonly error = signal('');
  protected readonly pageCopied = signal(false);

  protected readonly selectedRoot = computed(
    () => this.roots().find((r) => r.id === this.selectedRootId()) ?? null,
  );

  protected readonly reasonText = computed(() => {
    const r = this.reason();
    if (!r) return this.t().unavailable;
    return this.t().storageReasons[r];
  });

  protected readonly parentPath = computed<string | null>(() => {
    const path = this.storagePath();
    if (!path) return null;
    const idx = path.lastIndexOf('/');
    return idx === -1 ? '' : path.slice(0, idx);
  });

  protected readonly pageShareUrl = computed(() => {
    const rootId = this.selectedRootId();
    if (rootId) return storageDeepLinkUrl(rootId, this.storagePath());
    return '/manager/storage';
  });

  constructor() {
    effect(() => {
      const dict = this.t();
      const root = this.selectedRoot();
      const path = this.storagePath();
      const items: BreadcrumbItem[] = [{ key: 'home', label: dict.home }];

      if (!root) {
        items.push({ key: 'storage', label: dict.storage, current: true });
      } else {
        items.push({ key: 'storage', label: dict.storage });
        if (!path) {
          items.push({ key: `root:${root.id}`, label: root.label, current: true });
        } else {
          items.push({ key: `root:${root.id}`, label: root.label });
          const parts = path.split('/').filter(Boolean);
          let acc = '';
          for (let i = 0; i < parts.length; i += 1) {
            acc = acc ? `${acc}/${parts[i]}` : parts[i];
            items.push({
              key: `path:${acc}`,
              label: parts[i],
              current: i === parts.length - 1,
            });
          }
        }
      }

      this.breadcrumbs.setItems(items, (key) => this.onBreadcrumbSelect(key));
    });

    this.destroyRef.onDestroy(() => {
      if (this.copiedTimer !== null) {
        window.clearTimeout(this.copiedTimer);
      }
    });

    this.route.queryParamMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((params) => {
      void this.syncStorage(params.get('root'), params.get('path') ?? '');
    });
  }

  protected async refresh(): Promise<void> {
    this.loaded.set(false);
    const params = this.route.snapshot.queryParamMap;
    await this.syncStorage(params.get('root'), params.get('path') ?? '');
  }

  protected async openRoot(root: StorageRoot): Promise<void> {
    await this.router.navigate(['/manager/storage'], {
      queryParams: storageQueryParams(root.id, ''),
    });
  }

  protected async openDirectory(path: string): Promise<void> {
    const rootId = this.selectedRootId();
    if (!rootId) return;
    await this.router.navigate(['/manager/storage'], {
      queryParams: storageQueryParams(rootId, path),
    });
  }

  protected async backToRoots(): Promise<void> {
    await this.router.navigate(['/manager/storage']);
  }

  protected async copyPageLink(): Promise<void> {
    try {
      await navigator.clipboard.writeText(toAbsoluteUrl(this.pageShareUrl()));
      this.pageCopied.set(true);
      if (this.copiedTimer !== null) window.clearTimeout(this.copiedTimer);
      this.copiedTimer = window.setTimeout(() => this.pageCopied.set(false), 1800);
    } catch {
      this.pageCopied.set(false);
    }
  }

  private async onBreadcrumbSelect(key: string): Promise<void> {
    if (key === 'home') {
      await this.router.navigateByUrl('/manager');
      return;
    }
    if (key === 'storage') {
      await this.backToRoots();
      return;
    }
    if (key.startsWith('root:')) {
      await this.router.navigate(['/manager/storage'], {
        queryParams: storageQueryParams(key.slice(5), ''),
      });
      return;
    }
    if (key.startsWith('path:')) {
      await this.openDirectory(key.slice(5));
    }
  }

  private async syncStorage(rootId: string | null, relPath: string): Promise<void> {
    const generation = ++this.storageGeneration;
    this.error.set('');
    if (!this.loaded()) {
      await this.loadRoots();
      if (generation !== this.storageGeneration) return;
    }
    if (!this.available() || !rootId) {
      this.selectedRootId.set(null);
      this.storagePath.set('');
      this.entries.set([]);
      return;
    }
    const exists = this.roots().some((r) => r.id === rootId);
    if (!exists) {
      this.selectedRootId.set(null);
      this.storagePath.set('');
      this.entries.set([]);
      this.error.set(this.t().notFound);
      return;
    }
    await this.loadEntries(rootId, relPath, generation);
  }

  private async loadRoots(): Promise<void> {
    this.busy.set(true);
    this.error.set('');
    try {
      const data = await this.api.getStorageRoots();
      this.available.set(Boolean(data.available));
      this.roots.set(Array.isArray(data.roots) ? data.roots : []);
      this.reason.set(
        data.available ? null : isStorageReason(data.reason) ? data.reason : 'io_error',
      );
      this.loaded.set(true);
    } catch {
      this.available.set(false);
      this.roots.set([]);
      this.reason.set('io_error');
      this.loaded.set(true);
    } finally {
      this.busy.set(false);
    }
  }

  private async loadEntries(rootId: string, path: string, generation: number): Promise<void> {
    this.busy.set(true);
    this.error.set('');
    try {
      const data = await this.api.getStorageEntries(rootId, path);
      if (generation !== this.storageGeneration) return;
      this.selectedRootId.set(rootId);
      this.storagePath.set(path);
      this.entries.set(Array.isArray(data.entries) ? data.entries : []);
    } catch (err) {
      if (generation !== this.storageGeneration) return;
      const parsed = parseApiError(err);
      if (parsed.status === 503) {
        this.available.set(false);
        this.reason.set('io_error');
      } else if (parsed.status === 404) {
        this.error.set(this.t().notFound);
      } else {
        this.error.set(this.t().error);
      }
      this.entries.set([]);
    } finally {
      if (generation === this.storageGeneration) {
        this.busy.set(false);
      }
    }
  }
}
