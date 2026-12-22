import {
  DestroyRef,
  Component,
  OnInit,
  computed,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import { MatMenuModule } from '@angular/material/menu';
import { Router } from '@angular/router';
import { AuthService } from '../../core/auth/auth.service';
import { I18nService } from '../../core/i18n/i18n.service';
import { PreferencesService } from '../../core/preferences/preferences.service';
import { BrandLogo } from '../../shared/brand-logo/brand-logo';
import { Icon } from '../../shared/icon/icon';

@Component({
  selector: 'mr-header',
  imports: [MatMenuModule, BrandLogo, Icon],
  templateUrl: './header.html',
  styleUrl: './header.scss',
})
export class Header implements OnInit {
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly auth = inject(AuthService);
  protected readonly i18n = inject(I18nService);
  protected readonly preferences = inject(PreferencesService);

  readonly mobileMenuOpen = input(false);
  readonly mobileMenuToggle = output<void>();

  private readonly scrolled = signal(false);

  protected readonly isShrunk = computed(
    () =>
      this.preferences.headerSize() === 'tall' &&
      this.preferences.headerScrollShrink() &&
      this.scrolled(),
  );

  protected readonly t = this.i18n.t;

  ngOnInit(): void {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (typeof window === 'undefined' || prefersReducedMotion) {
      return;
    }

    const onScroll = (): void => {
      if (this.preferences.headerSize() !== 'tall' || !this.preferences.headerScrollShrink()) {
        if (this.scrolled()) this.scrolled.set(false);
        return;
      }
      const y = window.scrollY;
      if (!this.scrolled() && y > 28) {
        this.scrolled.set(true);
      } else if (this.scrolled() && y < 12) {
        this.scrolled.set(false);
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    this.destroyRef.onDestroy(() => {
      window.removeEventListener('scroll', onScroll);
    });
  }

  protected goHome(): void {
    void this.router.navigateByUrl('/manager');
  }

  protected goProfile(): void {
    void this.router.navigateByUrl('/manager/profile');
  }

  protected logout(): void {
    void this.auth.logout();
  }
}
