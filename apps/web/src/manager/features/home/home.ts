import { Component, effect, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth/auth.service';
import { I18nService } from '../../core/i18n/i18n.service';
import { BreadcrumbsService } from '../../core/navigation/breadcrumbs.service';
import { Icon } from '../../shared/icon/icon';
import { PageHeading } from '../../shared/page-heading/page-heading';

@Component({
  selector: 'mr-home',
  imports: [RouterLink, Icon, PageHeading],
  templateUrl: './home.html',
  styleUrl: './home.scss',
})
export class Home {
  private readonly breadcrumbs = inject(BreadcrumbsService);

  protected readonly auth = inject(AuthService);
  protected readonly i18n = inject(I18nService);
  protected readonly t = this.i18n.t;

  constructor() {
    effect(() => {
      this.breadcrumbs.setItems([{ key: 'home', label: this.t().home, current: true }]);
    });
  }
}
