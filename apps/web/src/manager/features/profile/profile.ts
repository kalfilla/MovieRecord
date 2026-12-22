import { Component, effect, inject } from '@angular/core';
import { MatTabsModule } from '@angular/material/tabs';
import { Router } from '@angular/router';
import { AuthService } from '../../core/auth/auth.service';
import { I18nService } from '../../core/i18n/i18n.service';
import { BreadcrumbsService } from '../../core/navigation/breadcrumbs.service';
import { Icon } from '../../shared/icon/icon';
import { PageHeading } from '../../shared/page-heading/page-heading';
import { ProfileAccount } from './profile-account/profile-account';
import { ProfileAppearance } from './profile-appearance/profile-appearance';

@Component({
  selector: 'mr-profile',
  imports: [MatTabsModule, Icon, PageHeading, ProfileAccount, ProfileAppearance],
  templateUrl: './profile.html',
  styleUrl: './profile.scss',
})
export class Profile {
  private readonly breadcrumbs = inject(BreadcrumbsService);
  private readonly router = inject(Router);

  protected readonly auth = inject(AuthService);
  protected readonly i18n = inject(I18nService);
  protected readonly t = this.i18n.t;

  constructor() {
    effect(() => {
      const dict = this.t();
      this.breadcrumbs.setItems(
        [
          { key: 'home', label: dict.home },
          { key: 'profile', label: dict.profile, current: true },
        ],
        (key) => {
          if (key === 'home') {
            void this.router.navigateByUrl('/manager');
          }
        },
      );
    });
  }
}
