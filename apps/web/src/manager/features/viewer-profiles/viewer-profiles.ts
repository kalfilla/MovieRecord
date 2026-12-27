import { ChangeDetectionStrategy, Component, effect, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ButtonDirective } from 'primeng/button';
import { Card } from 'primeng/card';
import { Dialog } from 'primeng/dialog';
import { InputText } from 'primeng/inputtext';
import { Tag } from 'primeng/tag';
import { ToggleSwitch } from 'primeng/toggleswitch';
import { ManagerApiService, ViewerProfileDto } from '../../core/api/manager-api.service';
import { I18nService } from '../../core/i18n/i18n.service';
import { BreadcrumbsService } from '../../core/navigation/breadcrumbs.service';
import { NotificationService } from '../../core/navigation/notification.service';
import { PageHeading } from '../../shared/page-heading/page-heading';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'mr-viewer-profiles',
  imports: [FormsModule, PageHeading, Card, Tag, ButtonDirective, Dialog, InputText, ToggleSwitch],
  templateUrl: './viewer-profiles.html',
  styleUrl: './viewer-profiles.css',
})
export class ViewerProfiles {
  private readonly api = inject(ManagerApiService);
  private readonly breadcrumbs = inject(BreadcrumbsService);
  private readonly notifications = inject(NotificationService);
  private readonly router = inject(Router);
  private readonly i18n = inject(I18nService);

  protected readonly t = this.i18n.t;
  protected readonly profiles = signal<ViewerProfileDto[]>([]);
  protected readonly dialogOpen = signal(false);
  protected readonly saving = signal(false);
  protected readonly formDisplayName = signal('');
  protected readonly formKidsMode = signal(false);
  protected readonly formPin = signal('');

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
    void this.load();
  }

  protected async load(): Promise<void> {
    this.profiles.set(await this.api.getViewerProfiles());
  }

  protected openCreateDialog(): void {
    this.formDisplayName.set('');
    this.formKidsMode.set(false);
    this.formPin.set('');
    this.dialogOpen.set(true);
  }

  protected async createProfile(): Promise<void> {
    const displayName = this.formDisplayName().trim();
    if (!displayName) return;
    const pin = this.formPin().trim();
    this.saving.set(true);
    try {
      await this.api.createViewerProfile({
        displayName,
        kidsMode: this.formKidsMode(),
        ...(pin ? { pin } : {}),
      });
      this.dialogOpen.set(false);
      this.notifications.showNotice(
        this.t().viewerProfilesCreatedNotice.replace('{name}', displayName),
      );
      await this.load();
    } catch {
      this.notifications.setError(this.t().error);
    } finally {
      this.saving.set(false);
    }
  }
}
