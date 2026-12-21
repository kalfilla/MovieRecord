import { Component, computed, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { I18nService } from '../../../core/i18n/i18n.service';
import {
  DensityPreference,
  HeaderSizePreference,
  Locale,
  ThemePreference,
} from '../../../core/models/manager.models';
import { NotificationService } from '../../../core/navigation/notification.service';
import { PreferencesService } from '../../../core/preferences/preferences.service';
import { Icon } from '../../../shared/icon/icon';

@Component({
  selector: 'mr-profile-appearance',
  imports: [
    MatButtonToggleModule,
    MatFormFieldModule,
    MatSelectModule,
    MatSlideToggleModule,
    MatButtonModule,
    Icon,
  ],
  templateUrl: './profile-appearance.html',
  styleUrl: './profile-appearance.scss',
})
export class ProfileAppearance {
  private readonly notifications = inject(NotificationService);

  protected readonly i18n = inject(I18nService);
  protected readonly preferences = inject(PreferencesService);
  protected readonly t = this.i18n.t;

  protected readonly scrollShrinkDisabled = computed(
    () => this.preferences.headerSize() === 'short',
  );

  protected async setTheme(theme: ThemePreference): Promise<void> {
    await this.preferences.update({ theme });
  }

  protected async setDensity(density: DensityPreference): Promise<void> {
    await this.preferences.update({ density });
  }

  protected async setHeaderSize(headerSize: HeaderSizePreference): Promise<void> {
    await this.preferences.update({ headerSize });
  }

  protected async setHeaderScrollShrink(headerScrollShrink: boolean): Promise<void> {
    await this.preferences.update({ headerScrollShrink });
  }

  protected async setLanguage(language: Locale): Promise<void> {
    await this.preferences.update({ language });
  }

  protected async resetDefaults(): Promise<void> {
    await this.preferences.resetToDefaults();
    if (!this.preferences.syncError()) {
      this.notifications.showNotice(this.t().preferencesSaved);
    }
  }
}
