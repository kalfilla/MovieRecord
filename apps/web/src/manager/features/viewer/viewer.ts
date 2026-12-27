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
import { InputText } from 'primeng/inputtext';
import { Message } from 'primeng/message';
import { Tag } from 'primeng/tag';
import { ManagerApiService, ViewerMediaDto } from '../../core/api/manager-api.service';
import { I18nService } from '../../core/i18n/i18n.service';
import { BreadcrumbsService } from '../../core/navigation/breadcrumbs.service';
import { MediaViewerRegistry } from '../../core/viewer/media-viewer.registry';
import { PageHeading } from '../../shared/page-heading/page-heading';

export type ViewerKindFilter = 'all' | 'video' | 'audio' | 'markdown' | 'game';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'mr-viewer',
  imports: [FormsModule, PageHeading, Card, InputText, Tag, ButtonDirective, Message],
  templateUrl: './viewer.html',
  styleUrl: './viewer.css',
})
export class Viewer {
  private readonly api = inject(ManagerApiService);
  private readonly breadcrumbs = inject(BreadcrumbsService);
  private readonly router = inject(Router);
  private readonly i18n = inject(I18nService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly t = this.i18n.t;
  protected readonly registry = inject(MediaViewerRegistry);

  protected readonly activeItem = signal<ViewerMediaDto | null>(null);
  protected readonly items = signal<ViewerMediaDto[]>([]);
  protected readonly searchQuery = signal('');
  protected readonly kindFilter = signal<ViewerKindFilter>('all');

  protected readonly mediaBlobUrl = signal<string | null>(null);
  protected readonly mediaLoading = signal(false);
  protected readonly mediaError = signal('');

  private streamGeneration = 0;

  protected readonly filteredItems = computed(() => {
    const kind = this.kindFilter();
    const query = this.searchQuery().trim().toLowerCase();
    return this.items().filter((item) => {
      if (kind !== 'all' && item.mediaKind !== kind) return false;
      if (!query) return true;
      return (
        item.title.toLowerCase().includes(query) ||
        item.summary.toLowerCase().includes(query) ||
        item.mimeType.toLowerCase().includes(query)
      );
    });
  });

  protected readonly filterOptions: readonly {
    value: ViewerKindFilter;
    labelKey: 'filterAll' | 'filterVideo' | 'filterAudio' | 'filterMarkdown' | 'filterGame';
  }[] = [
    { value: 'all', labelKey: 'filterAll' },
    { value: 'video', labelKey: 'filterVideo' },
    { value: 'audio', labelKey: 'filterAudio' },
    { value: 'markdown', labelKey: 'filterMarkdown' },
    { value: 'game', labelKey: 'filterGame' },
  ];

  constructor() {
    effect(() => {
      const dict = this.i18n.t();
      this.breadcrumbs.setItems(
        [
          { key: 'home', label: dict.home },
          { key: 'viewer', label: dict.navContentViewer, current: true },
        ],
        (key) => {
          if (key === 'home') void this.router.navigateByUrl('/manager');
        },
      );
    });

    this.destroyRef.onDestroy(() => {
      this.revokeMediaUrl();
    });

    void this.api.getViewerItems().then((rows) => this.items.set(rows));
  }

  protected async selectItem(item: ViewerMediaDto): Promise<void> {
    this.activeItem.set(item);
    this.revokeMediaUrl();
    this.mediaError.set('');

    const needsBlob =
      item.mimeType === 'video/mp4' ||
      item.mediaKind === 'video' ||
      item.mimeType.startsWith('audio/') ||
      item.mediaKind === 'audio';

    if (!needsBlob) {
      this.mediaLoading.set(false);
      return;
    }

    const generation = ++this.streamGeneration;
    this.mediaLoading.set(true);
    try {
      const blob = await this.api.getViewerItemStream(item.id);
      if (generation !== this.streamGeneration) {
        return;
      }
      const objectUrl = URL.createObjectURL(blob);
      this.mediaBlobUrl.set(objectUrl);
    } catch {
      if (generation === this.streamGeneration) {
        this.mediaError.set(this.t().viewerStreamError);
      }
    } finally {
      if (generation === this.streamGeneration) {
        this.mediaLoading.set(false);
      }
    }
  }

  protected closePreview(): void {
    this.streamGeneration += 1;
    this.activeItem.set(null);
    this.mediaLoading.set(false);
    this.mediaError.set('');
    this.revokeMediaUrl();
  }

  protected isVideoItem(item: ViewerMediaDto): boolean {
    return item.mimeType === 'video/mp4' || item.mediaKind === 'video';
  }

  protected isAudioItem(item: ViewerMediaDto): boolean {
    return item.mimeType.startsWith('audio/') || item.mediaKind === 'audio';
  }

  private revokeMediaUrl(): void {
    const current = this.mediaBlobUrl();
    if (current) {
      URL.revokeObjectURL(current);
      this.mediaBlobUrl.set(null);
    }
  }
}
