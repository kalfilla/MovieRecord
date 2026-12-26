import {
  BUILTIN_LOCALES,
  DARK_THEMES,
  DEFAULT_UI_PREFERENCES,
  DensityPreference,
  HeaderSizePreference,
  Locale,
  ThemePreference,
  UiPreferences,
} from '../models/manager.models';

export const PREFERENCES_STORAGE_KEY = 'mr.ui.preferences';

const SAFE_PREFERENCE_VALUE = /^[a-z0-9][a-z0-9_-]{0,63}$/;
const ALLOWED_LOCALES: ReadonlySet<string> = new Set(BUILTIN_LOCALES);

export function isSafePreferenceValue(value: unknown): value is string {
  return typeof value === 'string' && SAFE_PREFERENCE_VALUE.test(value);
}

export function isThemePreference(value: unknown): value is ThemePreference {
  return isSafePreferenceValue(value);
}

export function isDensityPreference(value: unknown): value is DensityPreference {
  return isSafePreferenceValue(value);
}

export function isHeaderSizePreference(value: unknown): value is HeaderSizePreference {
  return isSafePreferenceValue(value);
}

export function isLocale(value: unknown): value is Locale {
  return typeof value === 'string' && ALLOWED_LOCALES.has(value);
}

export function sanitizePreferences(
  input: unknown,
  fallback: UiPreferences = DEFAULT_UI_PREFERENCES,
): UiPreferences {
  if (typeof input !== 'object' || input === null || Array.isArray(input)) {
    return { ...fallback };
  }
  const record = input as Record<string, unknown>;
  return {
    theme: isThemePreference(record['theme']) ? record['theme'] : fallback.theme,
    density: isDensityPreference(record['density']) ? record['density'] : fallback.density,
    headerSize: isHeaderSizePreference(record['headerSize'])
      ? record['headerSize']
      : fallback.headerSize,
    headerScrollShrink:
      typeof record['headerScrollShrink'] === 'boolean'
        ? record['headerScrollShrink']
        : fallback.headerScrollShrink,
    sidebarCollapsed:
      typeof record['sidebarCollapsed'] === 'boolean'
        ? record['sidebarCollapsed']
        : fallback.sidebarCollapsed,
    language: isLocale(record['language']) ? record['language'] : fallback.language,
  };
}

export function sanitizePreferencesPatch(patch: Partial<UiPreferences>): Partial<UiPreferences> {
  const clean: Partial<UiPreferences> = {};
  if (isThemePreference(patch.theme)) clean.theme = patch.theme;
  if (isDensityPreference(patch.density)) clean.density = patch.density;
  if (isHeaderSizePreference(patch.headerSize)) clean.headerSize = patch.headerSize;
  if (typeof patch.headerScrollShrink === 'boolean') {
    clean.headerScrollShrink = patch.headerScrollShrink;
  }
  if (typeof patch.sidebarCollapsed === 'boolean') {
    clean.sidebarCollapsed = patch.sidebarCollapsed;
  }
  if (isLocale(patch.language)) clean.language = patch.language;
  return clean;
}

export function detectBrowserLocale(): Locale {
  if (typeof navigator === 'undefined') return DEFAULT_UI_PREFERENCES.language;
  const candidate = navigator.language.slice(0, 2).toLowerCase();
  return isLocale(candidate) ? candidate : DEFAULT_UI_PREFERENCES.language;
}

export function readStoredPreferences(storage: Storage | null): UiPreferences {
  const base: UiPreferences = {
    ...DEFAULT_UI_PREFERENCES,
    language: detectBrowserLocale(),
  };
  if (!storage) return base;
  try {
    const raw = storage.getItem(PREFERENCES_STORAGE_KEY);
    return raw ? sanitizePreferences(JSON.parse(raw), base) : base;
  } catch {
    return base;
  }
}

export function applyPreferencesToDom(prefs: UiPreferences, root: HTMLElement): void {
  root.dataset['theme'] = prefs.theme;
  root.dataset['density'] = prefs.density;
  root.dataset['headerSize'] = prefs.headerSize;
  root.lang = prefs.language;

  const prefersDark =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-color-scheme: dark)').matches;
  const isDark =
    DARK_THEMES.has(prefs.theme) || (prefs.theme === 'system' && prefersDark);
  root.classList.toggle('mr-dark-theme', isDark);
}
