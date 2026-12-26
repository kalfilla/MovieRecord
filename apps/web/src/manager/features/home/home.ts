import { Component, effect, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { TagModule } from 'primeng/tag';
import { AuthService } from '../../core/auth/auth.service';
import { I18nService } from '../../core/i18n/i18n.service';
import { BreadcrumbsService } from '../../core/navigation/breadcrumbs.service';
import { PageHeading } from '../../shared/page-heading/page-heading';

@Component({
  selector: 'mr-home',
  imports: [RouterLink, ButtonModule, CardModule, TagModule, PageHeading],
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class Home {
  private readonly breadcrumbs = inject(BreadcrumbsService);
  protected readonly auth = inject(AuthService);
  protected readonly i18n = inject(I18nService);
  protected readonly t = this.i18n.t;

  constructor() {
    effect(() => {
      const dict = this.t();
      this.breadcrumbs.setItems([{ key: 'home', label: dict.home, current: true }], () => {});
    });
  }
}
