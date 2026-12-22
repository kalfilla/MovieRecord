import { Injectable, signal } from '@angular/core';
import { UserManager } from 'oidc-client-ts';

@Injectable({ providedIn: 'root' })
export class AuthTokenService {
  private userManager: UserManager | null = null;
  private readonly authenticatedState = signal(false);

  readonly isAuthenticated = this.authenticatedState.asReadonly();

  setUserManager(manager: UserManager): void {
    this.userManager = manager;
  }

  getUserManager(): UserManager | null {
    return this.userManager;
  }

  setAuthenticated(value: boolean): void {
    this.authenticatedState.set(value);
  }

  async getAccessToken(): Promise<string | null> {
    if (!this.userManager) return null;
    try {
      const user = await this.userManager.getUser();
      if (!user || user.expired) return null;
      return user.access_token;
    } catch {
      return null;
    }
  }
}
