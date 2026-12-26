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

const API_BASE = '/api/v1/manager';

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
    return firstValueFrom(this.http.get<ManagerConfig>(`${API_BASE}/config`));
  }

  getMe(): Promise<Profile> {
    return firstValueFrom(this.http.get<Profile>(`${API_BASE}/me`));
  }

  getPreferences(): Promise<UiPreferences> {
    return firstValueFrom(this.http.get<UiPreferences>(`${API_BASE}/me/preferences`));
  }

  updatePreferences(patch: Partial<UiPreferences>): Promise<UiPreferences> {
    return firstValueFrom(this.http.put<UiPreferences>(`${API_BASE}/me/preferences`, patch));
  }

  setAvatarPreset(avatar: string): Promise<void> {
    return firstValueFrom(this.http.put<void>(`${API_BASE}/me/avatar`, { avatar }));
  }

  uploadAvatarImage(file: File): Promise<void> {
    const data = new FormData();
    data.append('file', file);
    return firstValueFrom(this.http.put<void>(`${API_BASE}/me/avatar/image`, data));
  }

  getAvatarImage(): Promise<Blob> {
    return firstValueFrom(this.http.get(`${API_BASE}/me/avatar/image`, { responseType: 'blob' }));
  }

  removeAvatarImage(): Promise<void> {
    return firstValueFrom(this.http.delete<void>(`${API_BASE}/me/avatar/image`));
  }

  getUsers(page = 0, size = 20): Promise<UsersPage> {
    const params = new HttpParams().set('page', page).set('size', size);
    return firstValueFrom(this.http.get<UsersPage>(`${API_BASE}/users`, { params }));
  }

  getUser(id: string): Promise<UserRecord> {
    return firstValueFrom(this.http.get<UserRecord>(`${API_BASE}/users/${encodeURIComponent(id)}`));
  }

  createUser(payload: CreateUserPayload): Promise<void> {
    return firstValueFrom(this.http.post<void>(`${API_BASE}/users`, payload));
  }

  updateUser(id: string, payload: UpdateUserPayload): Promise<void> {
    return firstValueFrom(
      this.http.put<void>(`${API_BASE}/users/${encodeURIComponent(id)}`, payload),
    );
  }

  getStorageRoots(): Promise<StorageRootsResponse> {
    return firstValueFrom(this.http.get<StorageRootsResponse>(`${API_BASE}/storage/roots`));
  }

  getStorageEntries(rootId: string, path = ''): Promise<StorageEntriesResponse> {
    const options = path ? { params: new HttpParams().set('path', path) } : {};
    return firstValueFrom(
      this.http.get<StorageEntriesResponse>(
        `${API_BASE}/storage/roots/${encodeURIComponent(rootId)}/entries`,
        options,
      ),
    );
  }

  getStorageUnits(): Promise<StorageUnitDto[]> {
    return firstValueFrom(this.http.get<StorageUnitDto[]>(`${API_BASE}/storage/units`));
  }

  planStorageMove(payload: MovePlanRequest): Promise<MovePlanResponse> {
    return firstValueFrom(this.http.post<MovePlanResponse>(`${API_BASE}/storage/moves`, payload));
  }

  getAgents(): Promise<DiscoveryAgentDto[]> {
    return firstValueFrom(this.http.get<DiscoveryAgentDto[]>(`${API_BASE}/agents`));
  }

  sendAgentHeartbeat(id: string): Promise<{ id: string; status: string }> {
    return firstValueFrom(
      this.http.post<{ id: string; status: string }>(
        `${API_BASE}/agents/${encodeURIComponent(id)}/heartbeat`,
        {},
      ),
    );
  }

  getJobs(): Promise<JobDto[]> {
    return firstValueFrom(this.http.get<JobDto[]>(`${API_BASE}/jobs`));
  }

  getNormalizationItems(): Promise<NormalizationItemDto[]> {
    return firstValueFrom(this.http.get<NormalizationItemDto[]>(`${API_BASE}/jobs/normalization`));
  }

  quarantineNormalizationItem(id: string): Promise<{ id: string; quarantineState: string }> {
    return firstValueFrom(
      this.http.post<{ id: string; quarantineState: string }>(
        `${API_BASE}/jobs/normalization/${encodeURIComponent(id)}/quarantine`,
        {},
      ),
    );
  }

  getMasters(): Promise<MasterEntryDto[]> {
    return firstValueFrom(this.http.get<MasterEntryDto[]>(`${API_BASE}/masters`));
  }

  getLibraries(): Promise<LibraryDto[]> {
    return firstValueFrom(this.http.get<LibraryDto[]>(`${API_BASE}/libraries`));
  }

  getLibraryProposals(): Promise<LibraryProposalDto[]> {
    return firstValueFrom(this.http.get<LibraryProposalDto[]>(`${API_BASE}/libraries/proposals`));
  }

  decideLibraryProposal(
    id: string,
    decision: 'approve' | 'reject',
  ): Promise<{ id: string; status: string }> {
    return firstValueFrom(
      this.http.post<{ id: string; status: string }>(
        `${API_BASE}/libraries/proposals/${encodeURIComponent(id)}/${decision}`,
        {},
      ),
    );
  }

  getCollections(): Promise<CollectionDto[]> {
    return firstValueFrom(this.http.get<CollectionDto[]>(`${API_BASE}/collections`));
  }

  publishCollection(id: string): Promise<{ id: string; revisionNumber: number }> {
    return firstValueFrom(
      this.http.post<{ id: string; revisionNumber: number }>(
        `${API_BASE}/collections/${encodeURIComponent(id)}/publish`,
        {},
      ),
    );
  }

  getViewerProfiles(): Promise<ViewerProfileDto[]> {
    return firstValueFrom(this.http.get<ViewerProfileDto[]>(`${API_BASE}/viewer-profiles`));
  }

  getViewerItems(): Promise<ViewerMediaDto[]> {
    return firstValueFrom(this.http.get<ViewerMediaDto[]>(`${API_BASE}/viewer/items`));
  }

  getViewerItemStream(id: string): Promise<Blob> {
    return firstValueFrom(
      this.http.get(`${API_BASE}/viewer/items/${encodeURIComponent(id)}/stream`, {
        responseType: 'blob',
      }),
    );
  }

  getSystemHealth(range = '1h'): Promise<SystemHealthDto> {
    const params = new HttpParams().set('range', range);
    return firstValueFrom(this.http.get<SystemHealthDto>(`${API_BASE}/system-health`, { params }));
  }
}
