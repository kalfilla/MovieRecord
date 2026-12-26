import { DestroyRef, Injectable, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { UserManager } from 'oidc-client-ts';
import { ManagerApiService } from '../api/manager-api.service';
import { I18nService } from '../i18n/i18n.service';
import { Profile, safeReturnUrl } from '../models/manager.models';
import { PreferencesService } from '../preferences/preferences.service';
import { AuthTokenService } from './auth-token.service';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly api = inject(ManagerApiService);
  private readonly authTokens = inject(AuthTokenService);
  private readonly preferences = inject(PreferencesService);
  private readonly i18n = inject(I18nService);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);

  private initialized = false;
  private profileVersion = 0;

  readonly me = signal<Profile | null>(null);
  readonly authReady = signal(false);
  readonly authError = signal('');
  readonly avatarUrl = signal<string | null>(null);
  readonly isAdmin = computed(() => this.me()?.admin ?? false);
  readonly isDev = computed(() => this.me()?.dev ?? false);
  readonly canAccessDesignSystem = computed(() => this.isAdmin() || this.isDev());

  readonly profileInitials = computed(() => {
    const profile = this.me();
    const name = profile?.name?.trim() || profile?.username || '';
    if (!name) return '';
    return name
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() || '')
      .join('');
  });

  constructor() {
    this.destroyRef.onDestroy(() => {
      this.revokeAvatarUrl();
    });
  }

  async start(): Promise<void> {
    if (this.initialized) return;
    this.initialized = true;

    let pendingReturnTarget: string | null = null;

    try {
      const config = await this.api.getConfig();
      const manager = new UserManager({
        authority: config.issuer,
        client_id: config.client,
        redirect_uri: `${config.base}/manager/`,
        post_logout_redirect_uri: `${config.base}/manager/`,
        response_type: 'code',
        scope: 'openid profile',
        accessTokenExpiringNotificationTimeInSeconds: 15,
      });
      this.authTokens.setUserManager(manager);

      const query = new URLSearchParams(location.search);
      if (query.has('state') && (query.has('code') || query.has('error'))) {
        await manager.signinRedirectCallback();
        const storedReturn = sessionStorage.getItem('manager-return');
        sessionStorage.removeItem('manager-return');
        pendingReturnTarget = safeReturnUrl(storedReturn);
      } else if (query.has('state')) {
        await manager.signoutRedirectCallback();
        pendingReturnTarget = '/manager';
      }

      const user = await manager.getUser();
      if (user && !user.expired) {
        this.authTokens.setAuthenticated(true);
        await this.refreshProfile(true);
      } else {
        this.authTokens.setAuthenticated(false);
      }
    } catch {
      this.authTokens.setAuthenticated(false);
      this.authError.set(this.i18n.t().error);
    } finally {
      this.authReady.set(true);
      this.router.initialNavigation();
      if (pendingReturnTarget) {
        await this.router.navigateByUrl(pendingReturnTarget, { replaceUrl: true });
      }
    }
  }

  async login(): Promise<void> {
    const manager = this.authTokens.getUserManager();
    if (!manager) return;
    try {
      this.authError.set('');
      const current = safeReturnUrl(location.pathname + location.search);
      sessionStorage.setItem('manager-return', current);
      await manager.signinRedirect({
        extraQueryParams: {
          ui_locales: this.preferences.language(),
          mr_theme: this.preferences.theme(),
          mr_density: this.preferences.density(),
        },
      });
    } catch {
      this.authError.set(this.i18n.t().error);
    }
  }

  async logout(): Promise<void> {
    const manager = this.authTokens.getUserManager();
    if (!manager) return;
    try {
      this.authTokens.setAuthenticated(false);
      await manager.signoutRedirect();
    } catch {
      this.authError.set(this.i18n.t().error);
    }
  }

  async refreshProfile(hydratePreferences = false): Promise<void> {
    const version = ++this.profileVersion;
    const profile = await this.api.getMe();
    if (version !== this.profileVersion) return;

    this.me.set(profile);
    this.authTokens.setAuthenticated(true);
    if (hydratePreferences && profile.preferences) {
      this.preferences.hydrateFromServer(profile.preferences);
    }

    if (profile.avatar !== 'custom') {
      this.revokeAvatarUrl();
      return;
    }

    try {
      const blob = await this.api.getAvatarImage();
      const nextUrl = URL.createObjectURL(blob);
      if (version !== this.profileVersion) {
        URL.revokeObjectURL(nextUrl);
        return;
      }
      this.revokeAvatarUrl();
      this.avatarUrl.set(nextUrl);
    } catch {
      if (version === this.profileVersion) {
        this.revokeAvatarUrl();
      }
    }
  }

  private revokeAvatarUrl(): void {
    const current = this.avatarUrl();
    if (current) {
      this.avatarUrl.set(null);
      URL.revokeObjectURL(current);
    }
  }
}
