import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Breadcrumb } from 'primeng/breadcrumb';
import { ConfirmDialog } from 'primeng/confirmdialog';
import { Toast } from 'primeng/toast';
import { BreadcrumbsService } from '../../core/navigation/breadcrumbs.service';
import { PreferencesService } from '../../core/preferences/preferences.service';
import { Footer } from '../footer/footer';
import { Header } from '../header/header';
import { Sidebar } from '../sidebar/sidebar';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'mr-shell',
  imports: [RouterOutlet, Toast, ConfirmDialog, Breadcrumb, Header, Sidebar, Footer],
  templateUrl: './shell.html',
  styleUrl: './shell.css',
})
export class Shell {
  protected readonly breadcrumbs = inject(BreadcrumbsService);
  protected readonly preferences = inject(PreferencesService);
  protected readonly mobileMenuOpen = signal(false);
}
