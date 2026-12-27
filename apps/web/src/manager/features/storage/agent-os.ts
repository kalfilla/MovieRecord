export type AgentPackageOs =
  | 'windows'
  | 'windows-msi'
  | 'linux-deb'
  | 'linux-app-image'
  | 'macos'
  | 'portable-jar';

/**
 * Best-effort browser OS detection used to preselect a recommended Local Discovery Agent package.
 */
export function detectBrowserAgentOs(platform?: string, userAgent?: string): AgentPackageOs {
  const rawPlatform =
    platform ??
    (typeof navigator !== 'undefined' ? navigator.platform ?? '' : '');
  const rawUa =
    userAgent ??
    (typeof navigator !== 'undefined' ? navigator.userAgent ?? '' : '');
  const fingerprint = `${rawPlatform} ${rawUa}`.toLowerCase();

  if (fingerprint.includes('win')) {
    return 'windows';
  }
  if (fingerprint.includes('mac') || fingerprint.includes('darwin')) {
    return 'macos';
  }
  if (fingerprint.includes('linux') && !fingerprint.includes('android')) {
    return 'linux-deb';
  }
  return 'portable-jar';
}
