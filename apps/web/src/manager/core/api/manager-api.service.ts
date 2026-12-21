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
}
