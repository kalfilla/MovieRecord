import {
  DEFAULT_UI_PREFERENCES,
  DensityPreference,
  HeaderSizePreference,
  Locale,
  ThemePreference,
  UiPreferences,
} from '../models/manager.models';

export const PREFERENCES_STORAGE_KEY = 'mr.ui.preferences';
const LEGACY_THEME_KEY = 'manager-theme';
const LEGACY_LANGUAGE_KEY = 'manager-language';
const LEGACY_SIDEBAR_KEY = 'manager-sidebar-collapsed';

const ALLOWED_THEMES: ReadonlySet<ThemePreference> = new Set(['dark', 'light', 'system']);
const ALLOWED_DENSITIES: ReadonlySet<DensityPreference> = new Set(['standard', 'comfy', 'compact']);
const ALLOWED_HEADERS: ReadonlySet<HeaderSizePreference> = new Set(['tall', 'short']);
const ALLOWED_LOCALES: ReadonlySet<Locale> = new Set(['en', 'es', 'ca']);

export function isThemePreference(value: unknown): value is ThemePreference {
  return typeof value === 'string' && ALLOWED_THEMES.has(value as ThemePreference);
}

export function isDensityPreference(value: unknown): value is DensityPreference {
  return typeof value === 'string' && ALLOWED_DENSITIES.has(value as DensityPreference);
}

export function isHeaderSizePreference(value: unknown): value is HeaderSizePreference {
  return typeof value === 'string' && ALLOWED_HEADERS.has(value as HeaderSizePreference);
}

export function isLocale(value: unknown): value is Locale {
  return typeof value === 'string' && ALLOWED_LOCALES.has(value as Locale);
}

/**
 * Sanitize an arbitrary object into a full canonical UiPreferences object,
 * falling back per field to the provided baseline (or DEFAULT_UI_PREFERENCES).
 */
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

/**
 * Sanitize a partial patch object, retaining only valid allowlisted keys.
 */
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

/**
 * Read persisted preferences from localStorage with one-time fallback from legacy keys.
 */
export function readStoredPreferences(storage: Storage | null): UiPreferences {
  const base: UiPreferences = {
    ...DEFAULT_UI_PREFERENCES,
    language: detectBrowserLocale(),
  };
  if (!storage) return base;

  try {
    const raw = storage.getItem(PREFERENCES_STORAGE_KEY);
    if (raw) {
      return sanitizePreferences(JSON.parse(raw), base);
    }

    // One-time read fallback from legacy Phase 1 Manager keys
    const legacyTheme = storage.getItem(LEGACY_THEME_KEY);
    const legacyLang = storage.getItem(LEGACY_LANGUAGE_KEY);
    const legacySidebar = storage.getItem(LEGACY_SIDEBAR_KEY);

    return sanitizePreferences(
      {
        theme: legacyTheme ?? undefined,
        language: legacyLang ?? undefined,
        sidebarCollapsed:
          legacySidebar === 'true' ? true : legacySidebar === 'false' ? false : undefined,
      },
      base,
    );
  } catch {
    return base;
  }
}

/**
 * Apply UI preference attributes to the root HTML element synchronously.
 */
export function applyPreferencesToDom(prefs: UiPreferences, root: HTMLElement): void {
  root.dataset['theme'] = prefs.theme;
  root.dataset['density'] = prefs.density;
  root.dataset['headerSize'] = prefs.headerSize;
  root.lang = prefs.language;
}
