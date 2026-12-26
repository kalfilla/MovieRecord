import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  OnInit,
  computed,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Popover } from 'primeng/popover';
import { Select } from 'primeng/select';
import { Tag } from 'primeng/tag';
import { LocalAgentStatusService } from '../../core/agent/local-agent-status.service';
import { AuthService } from '../../core/auth/auth.service';
import { I18nService } from '../../core/i18n/i18n.service';
import {
  BUILTIN_DENSITIES,
  BUILTIN_LOCALES,
  BUILTIN_THEMES,
  DensityPreference,
  HeaderSizePreference,
  Locale,
  ThemePreference,
} from '../../core/models/manager.models';
import { PreferencesService } from '../../core/preferences/preferences.service';
import { BrandLogo } from '../../shared/brand-logo/brand-logo';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'mr-header',
  imports: [FormsModule, Popover, Select, Tag, BrandLogo],
  templateUrl: './header.html',
  styleUrl: './header.css',
})
export class Header implements OnInit {
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly auth = inject(AuthService);
  protected readonly i18n = inject(I18nService);
  protected readonly preferences = inject(PreferencesService);
  protected readonly localAgent = inject(LocalAgentStatusService);

  readonly mobileMenuOpen = input(false);
  readonly mobileMenuToggle = output<void>();

  private readonly scrolled = signal(false);

  protected readonly t = this.i18n.t;
  protected readonly densities = BUILTIN_DENSITIES;
  protected readonly themeOptions = computed(() => {
    const names = this.t().themeNames;
    return BUILTIN_THEMES.map((value) => ({
      value,
      label: names[value] ?? value,
    }));
  });
  protected readonly languageOptions: { value: Locale; label: string }[] = [
    { value: BUILTIN_LOCALES[0], label: 'EN' },
    { value: BUILTIN_LOCALES[1], label: 'ES' },
    { value: BUILTIN_LOCALES[2], label: 'CA' },
  ];

  protected readonly isShrunk = computed(
    () =>
      this.preferences.headerSize() === 'tall' &&
      this.preferences.headerScrollShrink() &&
      this.scrolled(),
  );

  ngOnInit(): void {
    if (this.auth.isAdmin()) {
      this.localAgent.startPolling(15000);
      this.destroyRef.onDestroy(() => this.localAgent.stopPolling());
    }

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (typeof window === 'undefined' || prefersReducedMotion) return;

    const onScroll = (): void => {
      if (this.preferences.headerSize() !== 'tall' || !this.preferences.headerScrollShrink()) {
        if (this.scrolled()) this.scrolled.set(false);
        return;
      }
      const y = window.scrollY;
      if (!this.scrolled() && y > 28) this.scrolled.set(true);
      else if (this.scrolled() && y < 12) this.scrolled.set(false);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    this.destroyRef.onDestroy(() => window.removeEventListener('scroll', onScroll));
  }

  protected goHome(): void {
    void this.router.navigateByUrl('/manager');
  }

  protected goProfile(): void {
    void this.router.navigateByUrl('/manager/profile');
  }

  protected goStorage(): void {
    void this.router.navigateByUrl('/manager/storage');
  }

  protected goDesignSystem(): void {
    void this.router.navigateByUrl('/manager/design-system');
  }

  protected setTheme(theme: ThemePreference): void {
    void this.preferences.update({ theme });
  }

  protected setDensity(density: DensityPreference): void {
    void this.preferences.update({ density });
  }

  protected setHeaderSize(headerSize: HeaderSizePreference): void {
    void this.preferences.update({ headerSize });
  }

  protected toggleScrollShrink(): void {
    void this.preferences.update({ headerScrollShrink: !this.preferences.headerScrollShrink() });
  }

  protected setLanguage(language: Locale): void {
    void this.preferences.update({ language });
  }

  protected logout(): void {
    void this.auth.logout();
  }
}
