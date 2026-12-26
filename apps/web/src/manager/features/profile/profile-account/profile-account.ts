import { ChangeDetectionStrategy, Component, DestroyRef, inject, signal } from '@angular/core';
import { ButtonDirective } from 'primeng/button';
import { parseApiError } from '../../../core/api/api-error';
import { ManagerApiService } from '../../../core/api/manager-api.service';
import { AuthService } from '../../../core/auth/auth.service';
import { I18nService } from '../../../core/i18n/i18n.service';
import { AVATAR_PRESETS } from '../../../core/models/manager.models';
import { NotificationService } from '../../../core/navigation/notification.service';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'mr-profile-account',
  imports: [ButtonDirective],
  templateUrl: './profile-account.html',
  styleUrl: './profile-account.css',
})
export class ProfileAccount {
  private readonly api = inject(ManagerApiService);
  private readonly notifications = inject(NotificationService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly auth = inject(AuthService);
  protected readonly i18n = inject(I18nService);
  protected readonly t = this.i18n.t;
  protected readonly avatarPresets = AVATAR_PRESETS;

  protected readonly previewUrl = signal<string | null>(null);
  protected readonly selectedFile = signal<File | null>(null);
  protected readonly busy = signal(false);

  constructor() {
    this.destroyRef.onDestroy(() => this.revokePreviewUrl());
  }

  protected async selectAvatar(avatar: string): Promise<void> {
    try {
      this.notifications.clearError();
      await this.api.setAvatarPreset(avatar);
      await this.auth.refreshProfile();
      this.notifications.showNotice(this.t().avatarSaved);
    } catch {
      this.notifications.setError(this.t().error);
    }
  }

  protected onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    if (file.size > 2097152 || !['image/png', 'image/jpeg'].includes(file.type)) {
      this.notifications.setError(this.t().invalidImage);
      input.value = '';
      return;
    }
    this.notifications.clearError();
    this.revokePreviewUrl();
    this.previewUrl.set(URL.createObjectURL(file));
    this.selectedFile.set(file);
  }

  protected async saveImage(): Promise<void> {
    const file = this.selectedFile();
    if (!file) return;
    try {
      this.busy.set(true);
      this.notifications.clearError();
      await this.api.uploadAvatarImage(file);
      this.revokePreviewUrl();
      this.selectedFile.set(null);
      await this.auth.refreshProfile();
      this.notifications.showNotice(this.t().avatarSaved);
    } catch (err) {
      const parsed = parseApiError(err);
      this.notifications.setError(parsed.status === 400 ? this.t().invalidImage : this.t().error);
    } finally {
      this.busy.set(false);
    }
  }

  protected async removeImage(): Promise<void> {
    try {
      this.notifications.clearError();
      await this.api.removeAvatarImage();
      await this.auth.refreshProfile();
      this.notifications.showNotice(this.t().avatarSaved);
    } catch {
      this.notifications.setError(this.t().error);
    }
  }

  private revokePreviewUrl(): void {
    const current = this.previewUrl();
    if (current) {
      this.previewUrl.set(null);
      URL.revokeObjectURL(current);
    }
  }
}
