import { Component, inject, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { I18nService } from '../../core/i18n/i18n.service';
import { BreadcrumbsService } from '../../core/navigation/breadcrumbs.service';
import { NotificationService } from '../../core/navigation/notification.service';
import { PreferencesService } from '../../core/preferences/preferences.service';
import { Breadcrumbs } from '../../shared/breadcrumbs/breadcrumbs';
import { Feedback } from '../../shared/feedback/feedback';
import { Footer } from '../footer/footer';
import { Header } from '../header/header';
import { Sidebar } from '../sidebar/sidebar';

@Component({
  selector: 'mr-shell',
  imports: [RouterOutlet, Header, Sidebar, Footer, Breadcrumbs, Feedback],
  templateUrl: './shell.html',
  styleUrl: './shell.scss',
})
export class Shell {
  protected readonly i18n = inject(I18nService);
  protected readonly preferences = inject(PreferencesService);
  protected readonly breadcrumbs = inject(BreadcrumbsService);
  protected readonly notifications = inject(NotificationService);

  protected readonly t = this.i18n.t;
  protected readonly mobileMenuOpen = signal(false);

  protected toggleMobileMenu(): void {
    this.mobileMenuOpen.update((open) => !open);
  }

  protected closeMobileMenu(): void {
    this.mobileMenuOpen.set(false);
  }
}
