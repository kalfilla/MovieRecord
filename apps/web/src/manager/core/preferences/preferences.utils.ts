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
export const CUSTOM_THEMES_STORAGE_KEY = 'mr.ui.customThemes.v1';

const SAFE_PREFERENCE_VALUE = /^[a-z0-9][a-z0-9_-]{0,63}$/;
const SAFE_CSS_TOKEN_KEY = /^--mr-[a-z0-9-]+$/;
const SAFE_CSS_TOKEN_VALUE = /^(?!.*(?:url\s*\(|expression\s*\(|\/\*))[^;{}\\\r\n]+$/i;
const MAX_CSS_TOKEN_VALUE_LENGTH = 128;
const ALLOWED_LOCALES: ReadonlySet<string> = new Set(BUILTIN_LOCALES);
const injectedCustomThemeProps = new WeakMap<HTMLElement, Set<string>>();

export function isSafeCssTokenValue(value: string): boolean {
  if (typeof value !== 'string') return false;
  const trimmed = value.trim();
  return (
    trimmed.length > 0 &&
    trimmed.length <= MAX_CSS_TOKEN_VALUE_LENGTH &&
    SAFE_CSS_TOKEN_VALUE.test(trimmed)
  );
}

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
  const rawDensity = record['density'];
  const normalizedDensity = rawDensity === 'comfy' ? 'compact' : rawDensity;
  return {
    theme: isThemePreference(record['theme']) ? record['theme'] : fallback.theme,
    density: isDensityPreference(normalizedDensity) ? normalizedDensity : fallback.density,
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
  const rawDensity = patch.density as unknown;
  const normalizedDensity = rawDensity === 'comfy' ? 'compact' : rawDensity;
  if (isDensityPreference(normalizedDensity)) clean.density = normalizedDensity;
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

function clearInjectedCustomThemeTokens(root: HTMLElement): void {
  const previous = injectedCustomThemeProps.get(root);
  if (!previous) return;
  for (const key of previous) {
    root.style.removeProperty(key);
  }
  previous.clear();
}

function readCustomThemeTokens(themeId: string): Record<string, string> | null {
  if (typeof localStorage === 'undefined') return null;
  try {
    const raw = localStorage.getItem(CUSTOM_THEMES_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return null;
    const match = parsed.find(
      (entry): entry is { id: string; tokens: Record<string, unknown> } =>
        typeof entry === 'object' &&
        entry !== null &&
        (entry as Record<string, unknown>)['id'] === themeId &&
        typeof (entry as Record<string, unknown>)['tokens'] === 'object' &&
        (entry as Record<string, unknown>)['tokens'] !== null,
    );
    if (!match) return null;
    const tokens: Record<string, string> = {};
    for (const [key, value] of Object.entries(match.tokens)) {
      if (SAFE_CSS_TOKEN_KEY.test(key) && typeof value === 'string' && isSafeCssTokenValue(value)) {
        tokens[key] = value.trim();
      }
    }
    return tokens;
  } catch {
    return null;
  }
}

export function applyPreferencesToDom(prefs: UiPreferences, root: HTMLElement): void {
  root.dataset['theme'] = prefs.theme;
  root.dataset['density'] = prefs.density;
  root.dataset['headerSize'] = prefs.headerSize;
  root.lang = prefs.language;

  clearInjectedCustomThemeTokens(root);
  if (prefs.theme.startsWith('custom-')) {
    const tokens = readCustomThemeTokens(prefs.theme);
    if (tokens) {
      const applied = new Set<string>();
      for (const [key, value] of Object.entries(tokens)) {
        root.style.setProperty(key, value);
        applied.add(key);
      }
      injectedCustomThemeProps.set(root, applied);
    }
  }

  const prefersDark =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-color-scheme: dark)').matches;
  const isDark =
    DARK_THEMES.has(prefs.theme) || (prefs.theme === 'system' && prefersDark);
  root.classList.toggle('mr-dark-theme', isDark);
}
