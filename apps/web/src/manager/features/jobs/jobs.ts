import { Component, effect, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { ProgressBarModule } from 'primeng/progressbar';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { I18nService } from '../../core/i18n/i18n.service';
import { BreadcrumbsService } from '../../core/navigation/breadcrumbs.service';
import { PageHeading } from '../../shared/page-heading/page-heading';

interface JobRow {
  id: string;
  type: string;
  status: 'RUNNING' | 'COMPLETED' | 'WAITING';
  progress: number;
  leaseOwner: string;
  fencingToken: number;
}

interface NormalizationDiff {
  original: string;
  proposed: string;
  source: 'DETERMINISTIC' | 'UNTRUSTED_AI';
  state: 'READY' | 'BLOCKED' | 'QUARANTINE';
}

@Component({
  selector: 'mr-jobs',
  imports: [PageHeading, TableModule, TagModule, ProgressBarModule, ButtonModule],
  templateUrl: './jobs.html',
  styleUrl: './jobs.css',
})
export class Jobs {
  private readonly breadcrumbs = inject(BreadcrumbsService);
  private readonly router = inject(Router);
  private readonly i18n = inject(I18nService);

  protected readonly jobs = signal<JobRow[]>([
    { id: 'job-101', type: 'STORAGE_SCAN', status: 'RUNNING', progress: 68, leaseOwner: 'kals-win-agent-01', fencingToken: 14 },
    { id: 'job-102', type: 'STORAGE_NORMALIZE', status: 'WAITING', progress: 15, leaseOwner: '—', fencingToken: 9 },
    { id: 'job-103', type: 'SERIES_GAP_REPORT', status: 'COMPLETED', progress: 100, leaseOwner: 'backend-runner', fencingToken: 22 },
  ]);

  protected readonly diffs = signal<NormalizationDiff[]>([
    { original: '/Anime/One.Piece.1080p.mkv', proposed: '/Anime/One Piece/S01E01.mkv', source: 'DETERMINISTIC', state: 'READY' },
    { original: '/Anime/Kimetsu_no_Yaiba_01.mkv', proposed: '/Anime/Kimetsu no Yaiba/S01E01.mkv', source: 'UNTRUSTED_AI', state: 'READY' },
    { original: '/Films/Dup_Sample.mkv', proposed: '/Films/Sample (2024)/Sample.mkv', source: 'DETERMINISTIC', state: 'BLOCKED' },
  ]);

  constructor() {
    effect(() => {
      const dict = this.i18n.t();
      this.breadcrumbs.setItems(
        [
          { key: 'home', label: dict.home },
          { key: 'jobs', label: 'Jobs', current: true },
        ],
        (key) => {
          if (key === 'home') void this.router.navigateByUrl('/manager');
        },
      );
    });
  }

  protected quarantine(item: NormalizationDiff): void {
    this.diffs.update((rows) =>
      rows.map((r) => (r.original === item.original ? { ...r, state: 'QUARANTINE' } : r)),
    );
  }
}
