import { ChangeDetectionStrategy, Component, effect, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Card } from 'primeng/card';
import { Tag } from 'primeng/tag';
import { ManagerApiService, ViewerProfileDto } from '../../core/api/manager-api.service';
import { I18nService } from '../../core/i18n/i18n.service';
import { BreadcrumbsService } from '../../core/navigation/breadcrumbs.service';
import { PageHeading } from '../../shared/page-heading/page-heading';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'mr-viewer-profiles',
  imports: [PageHeading, Card, Tag],
  templateUrl: './viewer-profiles.html',
  styleUrl: './viewer-profiles.css',
})
export class ViewerProfiles {
  private readonly api = inject(ManagerApiService);
  private readonly breadcrumbs = inject(BreadcrumbsService);
  private readonly router = inject(Router);
  private readonly i18n = inject(I18nService);

  protected readonly t = this.i18n.t;
  protected readonly profiles = signal<ViewerProfileDto[]>([]);

  constructor() {
    effect(() => {
      const dict = this.i18n.t();
      this.breadcrumbs.setItems(
        [
          { key: 'home', label: dict.home },
          { key: 'viewer-profiles', label: dict.navViewerProfiles, current: true },
        ],
        (key) => {
          if (key === 'home') void this.router.navigateByUrl('/manager');
        },
      );
    });
    void this.api.getViewerProfiles().then((rows) => this.profiles.set(rows));
  }
}
