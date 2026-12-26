import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ButtonDirective } from 'primeng/button';
import { Message } from 'primeng/message';
import { Select } from 'primeng/select';
import { AuthService } from '../../core/auth/auth.service';
import { I18nService } from '../../core/i18n/i18n.service';
import {
  BUILTIN_THEMES,
  DensityPreference,
  Locale,
  ThemePreference,
} from '../../core/models/manager.models';
import { PreferencesService } from '../../core/preferences/preferences.service';
import { BrandLogo } from '../../shared/brand-logo/brand-logo';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'mr-login',
  imports: [FormsModule, ButtonDirective, Message, Select, BrandLogo],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login {
  protected readonly auth = inject(AuthService);
  protected readonly i18n = inject(I18nService);
  protected readonly preferences = inject(PreferencesService);
  protected readonly t = this.i18n.t;

  protected readonly themeOptions = computed(() => {
    const names = this.t().themeNames;
    return BUILTIN_THEMES.map((value) => ({
      value,
      label: names[value] ?? value,
    }));
  });

  protected readonly densityOptions = computed(() => {
    const dict = this.t();
    return [
      { value: 'compact' as DensityPreference, label: dict.densityCompact },
      { value: 'standard' as DensityPreference, label: dict.densityStandard },
      { value: 'spacious' as DensityPreference, label: 'Spacious (1.15)' },
    ];
  });

  protected readonly languageOptions: { value: Locale; label: string }[] = [
    { value: 'en', label: 'English' },
    { value: 'es', label: 'Español' },
    { value: 'ca', label: 'Català' },
  ];

  protected setTheme(theme: ThemePreference): void {
    void this.preferences.update({ theme });
  }

  protected setDensity(density: DensityPreference): void {
    void this.preferences.update({ density });
  }

  protected setLanguage(language: Locale): void {
    void this.preferences.update({ language });
  }
}
