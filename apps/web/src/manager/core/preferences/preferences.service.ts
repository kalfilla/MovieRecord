import { Injectable, computed, inject, signal } from '@angular/core';
import { ManagerApiService } from '../api/manager-api.service';
import { AuthTokenService } from '../auth/auth-token.service';
import { DEFAULT_UI_PREFERENCES, UiPreferences } from '../models/manager.models';
import {
  PREFERENCES_STORAGE_KEY,
  applyPreferencesToDom,
  readStoredPreferences,
  sanitizePreferences,
  sanitizePreferencesPatch,
} from './preferences.utils';

@Injectable({ providedIn: 'root' })
export class PreferencesService {
  private readonly api = inject(ManagerApiService);
  private readonly authTokens = inject(AuthTokenService);

  private readonly state = signal<UiPreferences>(this.bootFromStorage());
  private lastConfirmed: UiPreferences = this.state();
  private requestVersion = 0;

  readonly preferences = this.state.asReadonly();
  readonly theme = computed(() => this.state().theme);
  readonly density = computed(() => this.state().density);
  readonly headerSize = computed(() => this.state().headerSize);
  readonly headerScrollShrink = computed(() => this.state().headerScrollShrink);
  readonly sidebarCollapsed = computed(() => this.state().sidebarCollapsed);
  readonly language = computed(() => this.state().language);

  readonly syncError = signal(false);
  readonly saving = signal(false);

  private bootFromStorage(): UiPreferences {
    const storage = typeof localStorage !== 'undefined' ? localStorage : null;
    const prefs = readStoredPreferences(storage);
    if (typeof document !== 'undefined') {
      applyPreferencesToDom(prefs, document.documentElement);
    }
    return prefs;
  }

  /**
   * Merge sanitized server preferences from /api/v1/manager/me into local state.
   */
  hydrateFromServer(serverPrefs: Partial<UiPreferences> | null | undefined): void {
    const merged = sanitizePreferences(serverPrefs, DEFAULT_UI_PREFERENCES);
    this.lastConfirmed = merged;
    this.commitLocal(merged);
    this.syncError.set(false);
  }

  /**
   * Optimistically update UI preferences in DOM + localStorage, then persist to backend
   * when authenticated. Out-of-order responses are guarded with a monotonic requestVersion.
   */
  async update(patch: Partial<UiPreferences>): Promise<void> {
    const cleanPatch = sanitizePreferencesPatch(patch);
    if (Object.keys(cleanPatch).length === 0) return;

    const version = ++this.requestVersion;
    const optimistic: UiPreferences = { ...this.state(), ...cleanPatch };
    this.commitLocal(optimistic);
    this.syncError.set(false);

    if (!this.authTokens.isAuthenticated()) {
      this.lastConfirmed = optimistic;
      return;
    }

    this.saving.set(true);
    try {
      const serverResult = await this.api.updatePreferences(cleanPatch);
      const canonical = sanitizePreferences(serverResult, optimistic);
      if (version === this.requestVersion) {
        this.lastConfirmed = canonical;
        this.commitLocal(canonical);
      }
    } catch {
      if (version === this.requestVersion) {
        this.commitLocal(this.lastConfirmed);
        this.syncError.set(true);
      }
    } finally {
      if (version === this.requestVersion) {
        this.saving.set(false);
      }
    }
  }

  async resetToDefaults(): Promise<void> {
    await this.update(DEFAULT_UI_PREFERENCES);
  }

  clearSyncError(): void {
    this.syncError.set(false);
  }

  private commitLocal(prefs: UiPreferences): void {
    this.state.set(prefs);
    if (typeof document !== 'undefined') {
      applyPreferencesToDom(prefs, document.documentElement);
    }
    if (typeof localStorage !== 'undefined') {
      try {
        localStorage.setItem(PREFERENCES_STORAGE_KEY, JSON.stringify(prefs));
      } catch {
        // Ignore storage quota/privacy failures.
      }
    }
  }
}
