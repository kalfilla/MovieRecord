import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import {
  ManagerConfig,
  Profile,
  StorageEntriesResponse,
  StorageRootsResponse,
  UiPreferences,
  UserRecord,
  UsersPage,
} from '../models/manager.models';

const API_ROOT = '/api/v1';
const MANAGER_API_BASE = `${API_ROOT}/manager`;
const STORAGE_API_BASE = `${API_ROOT}/storage`;
const JOBS_API_BASE = `${API_ROOT}/jobs`;
const CIRCUIT_BREAKERS_API_BASE = `${API_ROOT}/circuit-breakers`;
const CATALOG_API_BASE = `${API_ROOT}/catalog`;
const VIEWER_API_BASE = `${API_ROOT}/viewer`;

export interface CreateUserPayload {
  username: string;
  name: string;
  password: string;
}

export interface UpdateUserPayload {
  name: string;
  enabled: boolean;
}

export interface StorageUnitDto {
  id: string;
  code: string;
  label: string;
  mountPath: string;
  accessMode: 'RO' | 'RW';
  status: string;
  totalBytes: number | null;
  freeBytes: number | null;
}

export interface DiscoveryAgentDto {
  id: string;
  name: string;
  hostLabel: string;
  allowMutations: boolean;
  status: string;
  allowedRootsJson: string;
  lastHeartbeatAt: string | null;
}

export interface CreatePairingTokenPayload {
  agentName: string;
  serverUrl: string;
}

export interface PairingTokenResponse {
  pairingCode: string;
  agentName: string;
  serverUrl: string;
  expiresAt: string;
  iniTemplate: string;
  windowsInstallerCommand: string;
}

export interface AgentPackageOptionDto {
  id: string;
  label: string;
  mode: 'jpackage-native' | 'portable-bundle' | 'portable-jar' | string;
  nativeJpackage: boolean;
  available: boolean;
}

export interface AgentPackageOptionsResponse {
  hostOs: string;
  jpackageAvailable: boolean;
  baseJarAvailable: boolean;
  targets: AgentPackageOptionDto[];
}

export interface CreateAgentPackagePayload {
  os: string;
  agentName: string;
  serverUrl: string;
}

export interface DownloadedAgentPackage {
  blob: Blob;
  filename: string;
  mode: string;
}

export interface MovePlanRequest {
  sourceUnitId: string;
  targetUnitId: string;
  sourcePath: string;
  targetPath: string;
}

export interface MovePlanResponse {
  id: string;
  mode: string;
  status: string;
}

export interface JobDto {
  id: string;
  jobType: string;
  status: string;
  progressPct: number;
  leaseOwner: string | null;
  fencingToken: number;
}

export interface CreateJobPayload {
  jobType: string;
  payloadJson?: string;
  idempotencyKey?: string;
  parentJobId?: string;
}

export interface CircuitBreakerDto {
  key: string;
  state: 'CLOSED' | 'OPEN' | 'HALF_OPEN' | string;
  failureCount: number;
  lastFailureReason: string | null;
  nextRetryAt: string | null;
}

export interface CreateMasterPayload {
  category: 'CONTENT_TYPE' | 'PLATFORM' | 'SIDECAR_EXT' | 'ACCESS_GROUP' | string;
  code: string;
  label: string;
}

export interface CreateLibraryPayload {
  code: string;
  name: string;
  catalogProfile: string;
}

export interface CreateCollectionPayload {
  name: string;
  tier: 'PRIVATE' | 'SHARED' | 'PUBLIC' | string;
}

export interface GrantCollectionAclPayload {
  granteeSubject: string;
  accessLevel: 'RO' | 'RW' | string;
}

export interface CollectionAclDto {
  id?: string;
  collectionId: string;
  granteeSubject: string;
  accessLevel: string;
}

export interface CreateViewerProfilePayload {
  displayName: string;
  avatar?: string;
  kidsMode: boolean;
  pin?: string;
}

export interface VerifyViewerProfilePinResponse {
  profileId: string;
  verified: boolean;
  failedAttempts: number;
  lockedUntil: string | null;
}

export interface NormalizationItemDto {
  id: string;
  jobId: string;
  originalPath: string;
  proposedPath: string;
  ruleSource: string;
  blockedReason: string | null;
  quarantineState: string;
  reviewed: boolean;
}

export interface MasterEntryDto {
  id: string;
  category: string;
  code: string;
  label: string;
}

export interface LibraryDto {
  id: string;
  code: string;
  name: string;
  catalogProfile: string;
  pendingProposals: number;
}

export interface LibraryProposalDto {
  id: string;
  libraryId: string;
  libraryCode: string;
  title: string;
  sourcePath: string;
  status: string;
}

export interface CollectionDto {
  id: string;
  ownerSubject: string;
  name: string;
  tier: string;
  revisionNumber: number;
}

export interface ViewerProfileDto {
  id: string;
  displayName: string;
  avatar: string;
  kidsMode: boolean;
  pinProtected: boolean;
}

export interface ViewerMediaDto {
  id: string;
  title: string;
  mediaKind: 'video' | 'audio' | 'markdown' | 'game';
  mimeType: string;
  summary: string;
  inlineContent: string | null;
}

export interface SystemMetricSeriesDto {
  label: string;
  unit: string;
  current: number;
  avg: number;
  peak: number;
  points: number[];
}

export interface SystemServiceHealthDto {
  id: string;
  name: string;
  role: string;
  status: 'UP' | 'DEGRADED' | 'DOWN' | 'STANDBY' | string;
  uptime: string;
  cpuPct: number;
  ramPct: number;
  ioLabel: string;
  endpoint: string;
  detail: string;
  series: {
    cpu: number[];
    ram: number[];
    latency: number[];
  };
  events: { time: string; level: string; message: string }[];
}

export interface SystemHealthDto {
  range: string;
  overallStatus?: string;
  upCount?: number;
  degradedCount?: number;
  checkedAt?: string;
  labels?: string[];
  jvm?: {
    memoryUsedBytes: number;
    memoryTotalBytes: number;
    availableProcessors: number;
  };
  globalMetrics?: {
    cpu: SystemMetricSeriesDto;
    ram: SystemMetricSeriesDto;
    io: SystemMetricSeriesDto;
    latency: SystemMetricSeriesDto;
  };
  services?: SystemServiceHealthDto[];
  circuitBreakers?: CircuitBreakerDto[];
  // Legacy fallback fields
  status?: string;
  jvmMemoryUsedBytes?: number;
  jvmMemoryTotalBytes?: number;
  availableProcessors?: number;
  timestamp?: string;
}

@Injectable({ providedIn: 'root' })
export class ManagerApiService {
  private readonly http = inject(HttpClient);

  getConfig(): Promise<ManagerConfig> {
    return firstValueFrom(this.http.get<ManagerConfig>(`${MANAGER_API_BASE}/config`));
  }

  getMe(): Promise<Profile> {
    return firstValueFrom(this.http.get<Profile>(`${MANAGER_API_BASE}/me`));
  }

  getPreferences(): Promise<UiPreferences> {
    return firstValueFrom(this.http.get<UiPreferences>(`${MANAGER_API_BASE}/me/preferences`));
  }

  updatePreferences(patch: Partial<UiPreferences>): Promise<UiPreferences> {
    return firstValueFrom(
      this.http.put<UiPreferences>(`${MANAGER_API_BASE}/me/preferences`, patch),
    );
  }

  setAvatarPreset(avatar: string): Promise<void> {
    return firstValueFrom(this.http.put<void>(`${MANAGER_API_BASE}/me/avatar`, { avatar }));
  }

  uploadAvatarImage(file: File): Promise<void> {
    const data = new FormData();
    data.append('file', file);
    return firstValueFrom(this.http.put<void>(`${MANAGER_API_BASE}/me/avatar/image`, data));
  }

  getAvatarImage(): Promise<Blob> {
    return firstValueFrom(
      this.http.get(`${MANAGER_API_BASE}/me/avatar/image`, { responseType: 'blob' }),
    );
  }

  removeAvatarImage(): Promise<void> {
    return firstValueFrom(this.http.delete<void>(`${MANAGER_API_BASE}/me/avatar/image`));
  }

  getUsers(page = 0, size = 20): Promise<UsersPage> {
    const params = new HttpParams().set('page', page).set('size', size);
    return firstValueFrom(this.http.get<UsersPage>(`${MANAGER_API_BASE}/users`, { params }));
  }

  getUser(id: string): Promise<UserRecord> {
    return firstValueFrom(
      this.http.get<UserRecord>(`${MANAGER_API_BASE}/users/${encodeURIComponent(id)}`),
    );
  }

  createUser(payload: CreateUserPayload): Promise<void> {
    return firstValueFrom(this.http.post<void>(`${MANAGER_API_BASE}/users`, payload));
  }

  updateUser(id: string, payload: UpdateUserPayload): Promise<void> {
    return firstValueFrom(
      this.http.put<void>(`${MANAGER_API_BASE}/users/${encodeURIComponent(id)}`, payload),
    );
  }

  getStorageRoots(): Promise<StorageRootsResponse> {
    return firstValueFrom(this.http.get<StorageRootsResponse>(`${STORAGE_API_BASE}/roots`));
  }

  getStorageEntries(rootId: string, path = ''): Promise<StorageEntriesResponse> {
    const options = path ? { params: new HttpParams().set('path', path) } : {};
    return firstValueFrom(
      this.http.get<StorageEntriesResponse>(
        `${STORAGE_API_BASE}/roots/${encodeURIComponent(rootId)}/entries`,
        options,
      ),
    );
  }

  getStorageUnits(): Promise<StorageUnitDto[]> {
    return firstValueFrom(this.http.get<StorageUnitDto[]>(`${STORAGE_API_BASE}/units`));
  }

  planStorageMove(payload: MovePlanRequest): Promise<MovePlanResponse> {
    return firstValueFrom(this.http.post<MovePlanResponse>(`${STORAGE_API_BASE}/moves`, payload));
  }

  getAgents(): Promise<DiscoveryAgentDto[]> {
    return firstValueFrom(this.http.get<DiscoveryAgentDto[]>(`${STORAGE_API_BASE}/agents`));
  }

  sendAgentHeartbeat(id: string): Promise<{ id: string; status: string }> {
    return firstValueFrom(
      this.http.post<{ id: string; status: string }>(
        `${STORAGE_API_BASE}/agents/${encodeURIComponent(id)}/heartbeat`,
        {},
      ),
    );
  }

  createAgentPairingToken(payload: CreatePairingTokenPayload): Promise<PairingTokenResponse> {
    return firstValueFrom(
      this.http.post<PairingTokenResponse>(`${STORAGE_API_BASE}/agents/pairing-tokens`, payload),
    );
  }

  revokeAgent(id: string): Promise<{ id: string; status: string }> {
    return firstValueFrom(
      this.http.post<{ id: string; status: string }>(
        `${STORAGE_API_BASE}/agents/${encodeURIComponent(id)}/revoke`,
        {},
      ),
    );
  }

  getAgentPackageOptions(): Promise<AgentPackageOptionsResponse> {
    return firstValueFrom(
      this.http.get<AgentPackageOptionsResponse>(`${STORAGE_API_BASE}/agents/packages/options`),
    );
  }

  async downloadAgentPackage(
    payload: CreateAgentPackagePayload,
  ): Promise<DownloadedAgentPackage> {
    const response = await firstValueFrom(
      this.http.post(`${STORAGE_API_BASE}/agents/packages`, payload, {
        responseType: 'blob',
        observe: 'response',
      }),
    );
    const disposition = response.headers.get('Content-Disposition') ?? '';
    const match = disposition.match(/filename="?([^";]+)"?/i);
    const filename = match?.[1] ?? `movierecord-agent-${payload.os}.zip`;
    const mode = response.headers.get('X-MovieRecord-Package-Mode') ?? 'portable-jar';
    return {
      blob: response.body ?? new Blob(),
      filename,
      mode,
    };
  }

  getJobs(): Promise<JobDto[]> {
    return firstValueFrom(this.http.get<JobDto[]>(JOBS_API_BASE));
  }

  createJob(payload: CreateJobPayload): Promise<JobDto> {
    return firstValueFrom(this.http.post<JobDto>(JOBS_API_BASE, payload));
  }

  cancelJob(id: string): Promise<JobDto> {
    return firstValueFrom(
      this.http.post<JobDto>(`${JOBS_API_BASE}/${encodeURIComponent(id)}/cancel`, {}),
    );
  }

  retryJob(id: string): Promise<JobDto> {
    return firstValueFrom(
      this.http.post<JobDto>(`${JOBS_API_BASE}/${encodeURIComponent(id)}/retry`, {}),
    );
  }

  getCircuitBreakers(): Promise<CircuitBreakerDto[]> {
    return firstValueFrom(this.http.get<CircuitBreakerDto[]>(CIRCUIT_BREAKERS_API_BASE));
  }

  resetCircuitBreaker(key: string): Promise<CircuitBreakerDto> {
    return firstValueFrom(
      this.http.post<CircuitBreakerDto>(
        `${CIRCUIT_BREAKERS_API_BASE}/${encodeURIComponent(key)}/reset`,
        {},
      ),
    );
  }

  getNormalizationItems(): Promise<NormalizationItemDto[]> {
    return firstValueFrom(this.http.get<NormalizationItemDto[]>(`${JOBS_API_BASE}/normalization`));
  }

  quarantineNormalizationItem(id: string): Promise<{ id: string; quarantineState: string }> {
    return firstValueFrom(
      this.http.post<{ id: string; quarantineState: string }>(
        `${JOBS_API_BASE}/normalization/${encodeURIComponent(id)}/quarantine`,
        {},
      ),
    );
  }

  getMasters(): Promise<MasterEntryDto[]> {
    return firstValueFrom(this.http.get<MasterEntryDto[]>(`${CATALOG_API_BASE}/masters`));
  }

  createMaster(payload: CreateMasterPayload): Promise<MasterEntryDto> {
    return firstValueFrom(this.http.post<MasterEntryDto>(`${CATALOG_API_BASE}/masters`, payload));
  }

  deleteMaster(id: string): Promise<void> {
    return firstValueFrom(
      this.http.delete<void>(`${CATALOG_API_BASE}/masters/${encodeURIComponent(id)}`),
    );
  }

  getLibraries(): Promise<LibraryDto[]> {
    return firstValueFrom(this.http.get<LibraryDto[]>(`${CATALOG_API_BASE}/libraries`));
  }

  createLibrary(payload: CreateLibraryPayload): Promise<LibraryDto> {
    return firstValueFrom(this.http.post<LibraryDto>(`${CATALOG_API_BASE}/libraries`, payload));
  }

  getLibraryProposals(): Promise<LibraryProposalDto[]> {
    return firstValueFrom(
      this.http.get<LibraryProposalDto[]>(`${CATALOG_API_BASE}/libraries/proposals`),
    );
  }

  decideLibraryProposal(
    id: string,
    decision: 'approve' | 'reject',
  ): Promise<{ id: string; status: string }> {
    return firstValueFrom(
      this.http.post<{ id: string; status: string }>(
        `${CATALOG_API_BASE}/libraries/proposals/${encodeURIComponent(id)}/${decision}`,
        {},
      ),
    );
  }

  getCollections(): Promise<CollectionDto[]> {
    return firstValueFrom(this.http.get<CollectionDto[]>(`${CATALOG_API_BASE}/collections`));
  }

  createCollection(payload: CreateCollectionPayload): Promise<CollectionDto> {
    return firstValueFrom(
      this.http.post<CollectionDto>(`${CATALOG_API_BASE}/collections`, payload),
    );
  }

  grantCollectionAcl(
    id: string,
    payload: GrantCollectionAclPayload,
  ): Promise<CollectionAclDto> {
    return firstValueFrom(
      this.http.post<CollectionAclDto>(
        `${CATALOG_API_BASE}/collections/${encodeURIComponent(id)}/acl`,
        payload,
      ),
    );
  }

  publishCollection(id: string): Promise<{ id: string; revisionNumber: number }> {
    return firstValueFrom(
      this.http.post<{ id: string; revisionNumber: number }>(
        `${CATALOG_API_BASE}/collections/${encodeURIComponent(id)}/publish`,
        {},
      ),
    );
  }

  getViewerProfiles(): Promise<ViewerProfileDto[]> {
    return firstValueFrom(this.http.get<ViewerProfileDto[]>(`${VIEWER_API_BASE}/profiles`));
  }

  createViewerProfile(payload: CreateViewerProfilePayload): Promise<ViewerProfileDto> {
    return firstValueFrom(
      this.http.post<ViewerProfileDto>(`${VIEWER_API_BASE}/profiles`, payload),
    );
  }

  verifyViewerProfilePin(id: string, pin: string): Promise<VerifyViewerProfilePinResponse> {
    return firstValueFrom(
      this.http.post<VerifyViewerProfilePinResponse>(
        `${VIEWER_API_BASE}/profiles/${encodeURIComponent(id)}/verify-pin`,
        { pin },
      ),
    );
  }

  getViewerItems(): Promise<ViewerMediaDto[]> {
    return firstValueFrom(this.http.get<ViewerMediaDto[]>(`${VIEWER_API_BASE}/items`));
  }

  getViewerItemStream(id: string): Promise<Blob> {
    return firstValueFrom(
      this.http.get(`${VIEWER_API_BASE}/items/${encodeURIComponent(id)}/stream`, {
        responseType: 'blob',
      }),
    );
  }

  getSystemHealth(range = '1h'): Promise<SystemHealthDto> {
    const params = new HttpParams().set('range', range);
    return firstValueFrom(
      this.http.get<SystemHealthDto>(`${MANAGER_API_BASE}/system-health`, { params }),
    );
  }
}
