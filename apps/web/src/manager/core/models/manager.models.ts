export type Locale = 'en' | 'es' | 'ca';

export type ThemePreference = string;

export type DensityPreference = string;

export type HeaderSizePreference = string;

export type ManagerPage = 'home' | 'profile' | 'users' | 'storage' | 'design-system';

export const BUILTIN_THEMES = [
  'dark',
  'dark-gray',
  'slate-dusk',
  'light',
  'light-gray',
  'light-atelier',
  'office-daylight',
  'nordic-paper',
  'swiss-grid',
  'system',
] as const;

export const DARK_THEMES: ReadonlySet<string> = new Set(['dark', 'dark-gray', 'slate-dusk']);

export const BUILTIN_DENSITIES = ['compact', 'standard', 'spacious'] as const;

export const BUILTIN_HEADER_SIZES = ['tall', 'short'] as const;

export const BUILTIN_LOCALES = ['en', 'es', 'ca'] as const;

export type FeedbackTone = 'info' | 'warning' | 'error' | 'success';

/** Cross-browser UI preferences persisted as JSONB on the user record. */
export interface UiPreferences {
  theme: ThemePreference;
  density: DensityPreference;
  headerSize: HeaderSizePreference;
  headerScrollShrink: boolean;
  sidebarCollapsed: boolean;
  language: Locale;
}

export const DEFAULT_UI_PREFERENCES: UiPreferences = {
  theme: 'dark',
  density: 'standard',
  headerSize: 'tall',
  headerScrollShrink: true,
  sidebarCollapsed: false,
  language: 'en',
};

export interface ProblemDetail {
  type?: string;
  title?: string;
  status?: number;
  detail?: string;
  instance?: string;
  code?: string;
  errors?: readonly string[] | Record<string, string | string[]>;
}

export interface ManagerConfig {
  issuer: string;
  client: string;
  base: string;
  primeUiLicense?: string;
}

/** Authenticated caller profile returned by GET /api/v1/manager/me. */
export interface Profile {
  id: string;
  username: string;
  name: string;
  admin: boolean;
  dev: boolean;
  avatar: string;
  preferences?: Partial<UiPreferences>;
}

/** Directory user record returned by /api/v1/manager/users and /users/{id}. */
export interface UserRecord {
  id: string;
  username: string;
  name: string;
  enabled: boolean;
}

export interface PageMetadata {
  number: number;
  size: number;
  totalElements: number;
  totalPages: number;
}

export interface UsersPage {
  content: UserRecord[];
  page: PageMetadata;
}

export type StorageReason =
  | 'disabled'
  | 'missing'
  | 'too_large'
  | 'invalid_json'
  | 'invalid_path'
  | 'io_error';

export interface StorageRoot {
  id: string;
  label: string;
}

export interface StorageRootsResponse {
  available: boolean;
  roots: StorageRoot[];
  reason: StorageReason | null;
}

export interface StorageEntry {
  name: string;
  path: string;
  type: 'directory' | 'file';
}

export interface StorageEntriesResponse {
  entries: StorageEntry[];
}

export const AVATAR_PRESETS = [
  'avatar-1',
  'avatar-2',
  'avatar-3',
  'avatar-4',
  'avatar-5',
  'avatar-6',
] as const;

export const STORAGE_REASONS: readonly StorageReason[] = [
  'disabled',
  'missing',
  'too_large',
  'invalid_json',
  'invalid_path',
  'io_error',
];

export const USERNAME_PATTERN = /^[A-Za-z0-9._-]{1,64}$/;

export function isStorageReason(value: unknown): value is StorageReason {
  return typeof value === 'string' && (STORAGE_REASONS as readonly string[]).includes(value);
}

/**
 * Validate an OIDC return target stored in sessionStorage.
 * Accepts only same-origin URLs whose pathname starts with '/manager/'
 * and rejects protocol-relative ('//') or backslash bypasses.
 */
export function safeReturnUrl(raw: string | null): string {
  if (!raw || raw.startsWith('//') || raw.includes('\\')) {
    return '/manager/';
  }
  try {
    const parsed = new URL(raw, location.origin);
    if (parsed.origin !== location.origin || !parsed.pathname.startsWith('/manager/')) {
      return '/manager/';
    }
    return parsed.pathname + parsed.search + parsed.hash;
  } catch {
    return '/manager/';
  }
}
