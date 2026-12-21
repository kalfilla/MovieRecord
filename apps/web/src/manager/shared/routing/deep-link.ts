export type UserDeepLinkMode = 'view' | 'edit';

export function userQueryParams(
  id: string,
  mode: UserDeepLinkMode = 'view',
): Record<string, string> {
  return { registro: id, modo: mode };
}

export function userDeepLinkUrl(id: string, mode: UserDeepLinkMode = 'view'): string {
  const query = new URLSearchParams(userQueryParams(id, mode));
  return `/manager/users?${query.toString()}`;
}

export function storageQueryParams(rootId: string, path = ''): Record<string, string | null> {
  return { root: rootId, path: path || null };
}

export function storageDeepLinkUrl(rootId: string, path = ''): string {
  const query = new URLSearchParams();
  query.set('root', rootId);
  if (path) {
    query.set('path', path);
  }
  return `/manager/storage?${query.toString()}`;
}

export function toAbsoluteUrl(relativePath: string): string {
  return new URL(relativePath, location.origin).toString();
}
