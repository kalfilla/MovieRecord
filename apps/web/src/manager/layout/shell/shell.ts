import { Component, inject, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { ToastModule } from 'primeng/toast';
import { I18nService } from '../../core/i18n/i18n.service';
import { Breadcrumbs } from '../../shared/breadcrumbs/breadcrumbs';
import { Footer } from '../footer/footer';
import { Header } from '../header/header';
import { Sidebar } from '../sidebar/sidebar';

@Component({
  selector: 'mr-shell',
  imports: [RouterOutlet, ToastModule, ConfirmDialogModule, Header, Sidebar, Breadcrumbs, Footer],
  templateUrl: './shell.html',
  styleUrl: './shell.css',
})
export class Shell {
  protected readonly i18n = inject(I18nService);
  protected readonly t = this.i18n.t;
  protected readonly mobileMenuOpen = signal(false);
}
