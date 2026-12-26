import { Component, effect, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { MessageModule } from 'primeng/message';
import { TagModule } from 'primeng/tag';
import { I18nService } from '../../core/i18n/i18n.service';
import { BreadcrumbsService } from '../../core/navigation/breadcrumbs.service';
import { MediaKind, MediaViewerRegistry } from '../../core/viewer/media-viewer.registry';
import { PageHeading } from '../../shared/page-heading/page-heading';

interface ViewerSampleItem {
  id: string;
  title: string;
  kind: MediaKind;
  format: string;
  summary: string;
  content?: string;
}

@Component({
  selector: 'mr-viewer',
  imports: [PageHeading, CardModule, TagModule, ButtonModule, MessageModule],
  templateUrl: './viewer.html',
  styleUrl: './viewer.css',
})
export class Viewer {
  private readonly breadcrumbs = inject(BreadcrumbsService);
  private readonly router = inject(Router);
  private readonly i18n = inject(I18nService);

  protected readonly registry = inject(MediaViewerRegistry);
  protected readonly activeItem = signal<ViewerSampleItem | null>(null);

  protected readonly items = signal<readonly ViewerSampleItem[]>([
    {
      id: 'm-video-1',
      title: 'Synthetic Clip · Starfield Demo',
      kind: 'video',
      format: '.mp4 / .webm',
      summary: 'HTTP Range (206 Partial Content) streaming target.',
    },
    {
      id: 'm-audio-1',
      title: 'Ambient Synth Track (Synthetic)',
      kind: 'audio',
      format: '.mp3',
      summary: 'Audio playback strategy with seek support.',
    },
    {
      id: 'm-md-1',
      title: 'Release Notes & Sidecar README',
      kind: 'markdown',
      format: '.md',
      summary: 'Safe sanitized text viewer for documentation and sidecars.',
      content: '# MovieRecord Synthetic Notes\n\nRendered safely as text — never executing HTML or sidecar scripts.',
    },
    {
      id: 'm-game-1',
      title: 'Homebrew Sandbox Cartridge',
      kind: 'game',
      format: '.nes / .gba',
      summary: 'Opt-in Nostalgist isolated launcher (zero copyrighted ROMs bundled).',
    },
  ]);

  constructor() {
    effect(() => {
      const dict = this.i18n.t();
      this.breadcrumbs.setItems(
        [
          { key: 'home', label: dict.home },
          { key: 'viewer', label: 'Viewer', current: true },
        ],
        (key) => {
          if (key === 'home') void this.router.navigateByUrl('/manager');
        },
      );
    });
  }
}
