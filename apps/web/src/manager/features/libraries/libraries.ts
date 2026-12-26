import { Component, effect, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { I18nService } from '../../core/i18n/i18n.service';
import { BreadcrumbsService } from '../../core/navigation/breadcrumbs.service';
import { PageHeading } from '../../shared/page-heading/page-heading';

@Component({
  selector: 'mr-libraries',
  imports: [PageHeading, TableModule, TagModule, ButtonModule],
  templateUrl: './libraries.html',
  styleUrl: './libraries.css',
})
export class Libraries {
  private readonly breadcrumbs = inject(BreadcrumbsService);
  private readonly router = inject(Router);
  private readonly i18n = inject(I18nService);

  protected readonly libraries = signal([
    { code: 'LIB-FILMS', name: 'Películas', profile: 'FILM', items: 142, pendingPrs: 1 },
    { code: 'LIB-SERIES', name: 'Series', profile: 'SERIES', items: 38, pendingPrs: 0 },
    { code: 'LIB-ANIME', name: 'Anime', profile: 'ANIME', items: 24, pendingPrs: 1 },
  ]);

  protected readonly proposals = signal([
    { id: 'pr-1', library: 'LIB-FILMS', title: 'Synthetic Film (2026)', source: '/incoming/synth.mkv', status: 'PENDING' },
    { id: 'pr-2', library: 'LIB-ANIME', title: 'One Piece · Batch 10', source: '/incoming/op10/', status: 'PENDING' },
  ]);

  constructor() {
    effect(() => {
      const dict = this.i18n.t();
      this.breadcrumbs.setItems(
        [
          { key: 'home', label: dict.home },
          { key: 'libraries', label: 'Libraries', current: true },
        ],
        (key) => {
          if (key === 'home') void this.router.navigateByUrl('/manager');
        },
      );
    });
  }

  protected setProposalStatus(id: string, status: 'APPROVED' | 'REJECTED'): void {
    this.proposals.update((rows) => rows.map((r) => (r.id === id ? { ...r, status } : r)));
  }
}
