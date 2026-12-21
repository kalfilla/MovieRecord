export type Locale = 'en' | 'es' | 'ca';

export type ThemePreference = 'dark' | 'light' | 'system';

export type ManagerPage = 'home' | 'profile' | 'users' | 'storage';

export type FeedbackTone = 'info' | 'warning' | 'error' | 'success';

export type ManagerConfig = {
  issuer: string;
  client: string;
  base: string;
};

/** Authenticated caller profile returned by GET /api/v1/manager/me. */
export type Profile = {
  id: string;
  username: string;
  name: string;
  admin: boolean;
  avatar: string;
};

/** Directory user record returned by /api/v1/manager/users and /users/{id}. */
export type UserRecord = {
  id: string;
  username: string;
  name: string;
  enabled: boolean;
};

export type PageMetadata = {
  number: number;
  size: number;
  totalElements: number;
  totalPages: number;
};

export type UsersPage = {
  content: UserRecord[];
  page: PageMetadata;
};

export type StorageReason =
  | 'disabled'
  | 'missing'
  | 'too_large'
  | 'invalid_json'
  | 'invalid_path'
  | 'io_error';

export type StorageRoot = {
  id: string;
  label: string;
};

export type StorageRootsResponse = {
  available: boolean;
  roots: StorageRoot[];
  reason: StorageReason | null;
};

export type StorageEntry = {
  name: string;
  path: string;
  type: 'directory' | 'file';
};

export type StorageEntriesResponse = {
  entries: StorageEntry[];
};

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
