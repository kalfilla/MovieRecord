import { Component, effect, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { CardModule } from 'primeng/card';
import { TagModule } from 'primeng/tag';
import { I18nService } from '../../core/i18n/i18n.service';
import { BreadcrumbsService } from '../../core/navigation/breadcrumbs.service';
import { PageHeading } from '../../shared/page-heading/page-heading';

@Component({
  selector: 'mr-viewer-profiles',
  imports: [PageHeading, CardModule, TagModule],
  templateUrl: './viewer-profiles.html',
  styleUrl: './viewer-profiles.css',
})
export class ViewerProfiles {
  private readonly breadcrumbs = inject(BreadcrumbsService);
  private readonly router = inject(Router);
  private readonly i18n = inject(I18nService);

  protected readonly profiles = signal([
    { name: 'Adultos', mode: 'FULL', pinProtected: true, playlists: 3 },
    { name: 'Infantil', mode: 'KIDS', pinProtected: false, playlists: 2 },
  ]);

  constructor() {
    effect(() => {
      const dict = this.i18n.t();
      this.breadcrumbs.setItems(
        [
          { key: 'home', label: dict.home },
          { key: 'viewer-profiles', label: 'Viewer Profiles', current: true },
        ],
        (key) => {
          if (key === 'home') void this.router.navigateByUrl('/manager');
        },
      );
    });
  }
}
