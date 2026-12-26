import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ButtonDirective } from 'primeng/button';
import { Select } from 'primeng/select';
import { ToggleSwitch } from 'primeng/toggleswitch';
import { I18nService } from '../../../core/i18n/i18n.service';
import {
  BUILTIN_DENSITIES,
  BUILTIN_HEADER_SIZES,
  BUILTIN_LOCALES,
  BUILTIN_THEMES,
  DensityPreference,
  HeaderSizePreference,
  Locale,
  ThemePreference,
} from '../../../core/models/manager.models';
import { NotificationService } from '../../../core/navigation/notification.service';
import { PreferencesService } from '../../../core/preferences/preferences.service';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'mr-profile-appearance',
  imports: [FormsModule, ButtonDirective, Select, ToggleSwitch],
  templateUrl: './profile-appearance.html',
  styleUrl: './profile-appearance.css',
})
export class ProfileAppearance {
  private readonly notifications = inject(NotificationService);

  protected readonly i18n = inject(I18nService);
  protected readonly preferences = inject(PreferencesService);
  protected readonly t = this.i18n.t;

  protected readonly themeOptions = BUILTIN_THEMES.map((value) => ({
    value,
    label: value
      .split('-')
      .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
      .join(' '),
  }));

  protected readonly densityOptions = BUILTIN_DENSITIES.map((value) => ({
    value,
    label: value.charAt(0).toUpperCase() + value.slice(1),
  }));

  protected readonly headerOptions = BUILTIN_HEADER_SIZES.map((value) => ({
    value,
    label: value.charAt(0).toUpperCase() + value.slice(1),
  }));

  protected readonly languageOptions = [
    { value: BUILTIN_LOCALES[0], label: 'English' },
    { value: BUILTIN_LOCALES[1], label: 'Español' },
    { value: BUILTIN_LOCALES[2], label: 'Català' },
  ];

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
