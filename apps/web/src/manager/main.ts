import {
  Component,
  DestroyRef,
  computed,
  inject,
  provideZonelessChangeDetection,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { bootstrapApplication } from '@angular/platform-browser';
import {
  ActivatedRoute,
  NavigationEnd,
  Router,
  RouterOutlet,
  Routes,
  provideRouter,
} from '@angular/router';
import { UserManager } from 'oidc-client-ts';
import { filter } from 'rxjs';
import { messages } from './messages';
import {
  AVATAR_PRESETS,
  Locale,
  ManagerConfig,
  ManagerPage,
  Profile,
  StorageEntriesResponse,
  StorageEntry,
  StorageReason,
  StorageRoot,
  StorageRootsResponse,
  ThemePreference,
  UserRecord,
  UsersPage,
  isStorageReason,
  safeReturnUrl,
} from './models';
import { BreadcrumbItem, Breadcrumbs } from './shared/breadcrumbs/breadcrumbs';
import { DataGrid } from './shared/data-grid/data-grid';
import { Dialog } from './shared/dialog/dialog';
import { Feedback } from './shared/feedback/feedback';
import { Icon } from './shared/icon/icon';
import { PageHeading } from './shared/page-heading/page-heading';
import {
  storageDeepLinkUrl,
  storageQueryParams,
  toAbsoluteUrl,
  userDeepLinkUrl,
  userQueryParams,
} from './shared/routing/deep-link';

@Component({
  selector: 'mr-route-marker',
  template: '',
})
class RouteMarker {}

const routes: Routes = [
  { path: 'manager', pathMatch: 'full', component: RouteMarker, data: { page: 'home' } },
  { path: 'manager/profile', component: RouteMarker, data: { page: 'profile' } },
  { path: 'manager/users', component: RouteMarker, data: { page: 'users' } },
  { path: 'manager/storage', component: RouteMarker, data: { page: 'storage' } },
  { path: '**', redirectTo: 'manager' },
];

const USERNAME_PATTERN = /^[A-Za-z0-9._-]{1,64}$/;

@Component({
  selector: 'mr-manager',
  imports: [RouterOutlet, Icon, Feedback, PageHeading, Breadcrumbs, Dialog, DataGrid],
  templateUrl: 'manager.html',
})
class Manager {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly destroyRef = inject(DestroyRef);

  private auth?: UserManager;
  private personGeneration = 0;
  private storageGeneration = 0;
  private usersGeneration = 0;
  private copiedTimer: number | null = null;
  private noticeTimer: number | null = null;

  protected readonly avatarPresets = AVATAR_PRESETS;
  protected readonly year = new Date().getFullYear();

  protected readonly locale = signal<Locale>('en');
  protected readonly theme = signal<ThemePreference>(this.readStoredTheme());
  protected readonly collapsed = signal(
    localStorage.getItem('manager-sidebar-collapsed') === 'true',
  );
  protected readonly menuOpen = signal(false);

  protected readonly page = signal<ManagerPage>('home');
  protected readonly me = signal<Profile | null>(null);
  protected readonly authReady = signal(false);
  protected readonly error = signal('');
  protected readonly notice = signal('');
  protected readonly pageCopied = signal(false);
  protected readonly busy = signal(false);

  protected readonly avatarUrl = signal<string | null>(null);
  protected readonly previewUrl = signal<string | null>(null);
  protected readonly selectedFile = signal<File | null>(null);

  // Users state
  protected readonly usersPage = signal<UsersPage | null>(null);
  protected readonly usersLoading = signal(false);
  protected readonly usersPageIndex = signal(0);
  protected readonly activeUser = signal<UserRecord | null>(null);
  protected readonly dialogMode = signal<'view' | 'edit' | 'create' | null>(null);
  protected readonly formError = signal('');

  // Storage state
  protected readonly storageAvailable = signal(true);
  protected readonly storageReason = signal<StorageReason | null>(null);
  protected readonly storageRoots = signal<StorageRoot[]>([]);
  protected readonly storageLoaded = signal(false);
  protected readonly selectedRootId = signal<string | null>(null);
  protected readonly storagePath = signal('');
  protected readonly storageEntries = signal<StorageEntry[]>([]);
  protected readonly storageBusy = signal(false);
  protected readonly storageError = signal('');

  protected readonly t = computed(() => messages[this.locale()]);

  protected readonly selectedRoot = computed(
    () => this.storageRoots().find((r) => r.id === this.selectedRootId()) ?? null,
  );

  protected readonly storageReasonText = computed(() => {
    const reason = this.storageReason();
    if (!reason) return this.t().unavailable;
    return this.t().storageReasons[reason];
  });

  protected readonly breadcrumbs = computed<BreadcrumbItem[]>(() => {
    const dict = this.t();
    const currentPage = this.page();
    if (currentPage === 'home') {
      return [{ key: 'home', label: dict.home, current: true }];
    }
    const items: BreadcrumbItem[] = [{ key: 'home', label: dict.home }];
    if (currentPage === 'profile') {
      items.push({ key: 'profile', label: dict.profile, current: true });
      return items;
    }
    if (currentPage === 'users') {
      items.push({ key: 'users', label: dict.users, current: true });
      return items;
    }
    const root = this.selectedRoot();
    if (!root) {
      items.push({ key: 'storage', label: dict.storage, current: true });
      return items;
    }
    items.push({ key: 'storage', label: dict.storage });
    const path = this.storagePath();
    if (!path) {
      items.push({ key: `root:${root.id}`, label: root.label, current: true });
      return items;
    }
    items.push({ key: `root:${root.id}`, label: root.label });
    const parts = path.split('/').filter(Boolean);
    let acc = '';
    for (let i = 0; i < parts.length; i += 1) {
      acc = acc ? `${acc}/${parts[i]}` : parts[i];
      items.push({
        key: `path:${acc}`,
        label: parts[i],
        current: i === parts.length - 1,
      });
    }
    return items;
  });

  protected readonly activeShareUrl = computed<string | null>(() => {
    const mode = this.dialogMode();
    const user = this.activeUser();
    if ((mode === 'view' || mode === 'edit') && user) {
      return userDeepLinkUrl(user.id, mode);
    }
    return null;
  });

  protected readonly pageShareUrl = computed<string>(() => {
    const currentPage = this.page();
    if (currentPage === 'storage') {
      const rootId = this.selectedRootId();
      if (rootId) return storageDeepLinkUrl(rootId, this.storagePath());
      return '/manager/storage';
    }
    if (currentPage === 'users') {
      const share = this.activeShareUrl();
      if (share) return share;
      return '/manager/users';
    }
    if (currentPage === 'profile') {
      return '/manager/profile';
    }
    return '/manager/';
  });

  protected readonly dialogTitle = computed(() => {
    const dict = this.t();
    const mode = this.dialogMode();
    if (mode === 'create') return dict.addUser;
    if (mode === 'edit') return dict.editUser;
    return dict.viewUser;
  });

  protected readonly parentPath = computed<string | null>(() => {
    const path = this.storagePath();
    if (!path) return null;
    const idx = path.lastIndexOf('/');
    return idx === -1 ? '' : path.slice(0, idx);
  });

  protected readonly profileInitials = computed(() => {
    const name = this.me()?.name?.trim() || this.me()?.username || '';
    if (!name) return '';
    return name
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() || '')
      .join('');
  });

  constructor() {
    const storedLang = localStorage.getItem('manager-language') || navigator.language.slice(0, 2);
    this.setLocale(storedLang);
    this.setTheme(this.theme());

    const onDocClick = (event: MouseEvent) => {
      if (!this.menuOpen()) return;
      const target = event.target as HTMLElement | null;
      if (!target?.closest('.account')) {
        this.menuOpen.set(false);
      }
    };
    const onDocKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && this.menuOpen()) {
        this.menuOpen.set(false);
      }
    };
    document.addEventListener('click', onDocClick);
    document.addEventListener('keydown', onDocKey);
    this.destroyRef.onDestroy(() => {
      document.removeEventListener('click', onDocClick);
      document.removeEventListener('keydown', onDocKey);
      if (this.copiedTimer !== null) window.clearTimeout(this.copiedTimer);
      if (this.noticeTimer !== null) window.clearTimeout(this.noticeTimer);
      const avatar = this.avatarUrl();
      if (avatar) URL.revokeObjectURL(avatar);
      const preview = this.previewUrl();
      if (preview) URL.revokeObjectURL(preview);
    });

    this.router.events
      .pipe(
        filter((event): event is NavigationEnd => event instanceof NavigationEnd),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe(() => {
        void this.syncFromRouter();
      });

    void this.start();
  }

  private readStoredTheme(): ThemePreference {
    const value = localStorage.getItem('manager-theme');
    return value === 'light' || value === 'system' ? value : 'dark';
  }

  private deepestRoute(): ActivatedRoute {
    let current = this.route;
    while (current.firstChild) {
      current = current.firstChild;
    }
    return current;
  }

  private async syncFromRouter(): Promise<void> {
    const active = this.deepestRoute();
    const rawPage = active.snapshot.data['page'];
    const nextPage: ManagerPage =
      rawPage === 'profile' || rawPage === 'users' || rawPage === 'storage' ? rawPage : 'home';
    this.page.set(nextPage);
    this.menuOpen.set(false);

    if (!this.me()) return;

    const query = active.snapshot.queryParamMap;
    if (nextPage === 'users' && this.me()?.admin) {
      await this.loadUsers(this.usersPageIndex());
      await this.syncUserDialog(query.get('registro'), query.get('modo'));
    } else if (nextPage === 'storage' && this.me()?.admin) {
      await this.syncStorage(query.get('root'), query.get('path') ?? '');
    } else {
      this.activeUser.set(null);
      if (this.dialogMode() !== 'create') {
        this.dialogMode.set(null);
      }
    }
  }

  private async syncUserDialog(id: string | null, modeParam: string | null): Promise<void> {
    const generation = ++this.personGeneration;
    if (!id) {
      if (this.dialogMode() !== 'create') {
        this.activeUser.set(null);
        this.dialogMode.set(null);
        this.formError.set('');
      }
      return;
    }
    const mode = modeParam === 'edit' ? 'edit' : 'view';
    this.formError.set('');
    try {
      const person = await this.request<UserRecord>(`/users/${encodeURIComponent(id)}`);
      if (generation !== this.personGeneration) return;
      this.activeUser.set(person);
      this.dialogMode.set(mode);
    } catch (err) {
      if (generation !== this.personGeneration) return;
      const status = err instanceof Error ? err.message : '';
      this.error.set(status === '404' ? this.t().notFound : this.t().error);
      this.activeUser.set(null);
      this.dialogMode.set(null);
    }
  }

  private async syncStorage(rootId: string | null, relPath: string): Promise<void> {
    const generation = ++this.storageGeneration;
    this.storageError.set('');
    if (!this.storageLoaded()) {
      await this.loadStorageRoots();
      if (generation !== this.storageGeneration) return;
    }
    if (!this.storageAvailable() || !rootId) {
      this.selectedRootId.set(null);
      this.storagePath.set('');
      this.storageEntries.set([]);
      return;
    }
    const exists = this.storageRoots().some((r) => r.id === rootId);
    if (!exists) {
      this.selectedRootId.set(null);
      this.storagePath.set('');
      this.storageEntries.set([]);
      this.storageError.set(this.t().notFound);
      return;
    }
    await this.loadStorageEntries(rootId, relPath, generation);
  }

  private async loadStorageRoots(): Promise<void> {
    this.storageBusy.set(true);
    this.storageError.set('');
    try {
      const data = await this.request<StorageRootsResponse>('/storage/roots');
      this.storageAvailable.set(Boolean(data.available));
      this.storageRoots.set(Array.isArray(data.roots) ? data.roots : []);
      this.storageReason.set(
        data.available ? null : isStorageReason(data.reason) ? data.reason : 'io_error',
      );
      this.storageLoaded.set(true);
    } catch {
      this.storageAvailable.set(false);
      this.storageRoots.set([]);
      this.storageReason.set('io_error');
      this.storageLoaded.set(true);
    } finally {
      this.storageBusy.set(false);
    }
  }

  private async loadStorageEntries(
    rootId: string,
    path: string,
    generation = ++this.storageGeneration,
  ): Promise<void> {
    this.storageBusy.set(true);
    this.storageError.set('');
    try {
      const query = path ? `?path=${encodeURIComponent(path)}` : '';
      const data = await this.request<StorageEntriesResponse>(
        `/storage/roots/${encodeURIComponent(rootId)}/entries${query}`,
      );
      if (generation !== this.storageGeneration) return;
      this.selectedRootId.set(rootId);
      this.storagePath.set(path);
      this.storageEntries.set(Array.isArray(data.entries) ? data.entries : []);
    } catch (err) {
      if (generation !== this.storageGeneration) return;
      const status = err instanceof Error ? err.message : '';
      if (status === '503') {
        this.storageAvailable.set(false);
        this.storageReason.set('io_error');
      } else if (status === '404') {
        this.storageError.set(this.t().notFound);
      } else {
        this.storageError.set(this.t().error);
      }
      this.storageEntries.set([]);
    } finally {
      if (generation === this.storageGeneration) {
        this.storageBusy.set(false);
      }
    }
  }

  protected async refreshStorage(): Promise<void> {
    this.storageLoaded.set(false);
    const active = this.deepestRoute().snapshot.queryParamMap;
    await this.syncStorage(active.get('root'), active.get('path') ?? '');
  }

  protected async openRoot(root: StorageRoot): Promise<void> {
    await this.router.navigate(['/manager/storage'], {
      queryParams: storageQueryParams(root.id, ''),
    });
  }

  protected async openDirectory(path: string): Promise<void> {
    const rootId = this.selectedRootId();
    if (!rootId) return;
    await this.router.navigate(['/manager/storage'], {
      queryParams: storageQueryParams(rootId, path),
    });
  }

  protected async onBreadcrumbSelect(key: string): Promise<void> {
    if (key === 'home') {
      await this.navigate('home');
      return;
    }
    if (key === 'profile') {
      await this.navigate('profile');
      return;
    }
    if (key === 'users') {
      await this.navigate('users');
      return;
    }
    if (key === 'storage') {
      await this.router.navigate(['/manager/storage']);
      return;
    }
    if (key.startsWith('root:')) {
      await this.router.navigate(['/manager/storage'], {
        queryParams: storageQueryParams(key.slice(5), ''),
      });
      return;
    }
    if (key.startsWith('path:')) {
      await this.openDirectory(key.slice(5));
    }
  }

  protected setLocale(lang: string): void {
    const next: Locale = lang === 'es' || lang === 'ca' ? lang : 'en';
    this.locale.set(next);
    document.documentElement.lang = next;
    localStorage.setItem('manager-language', next);
  }

  protected setTheme(theme: ThemePreference): void {
    this.theme.set(theme);
    document.documentElement.dataset['theme'] = theme;
    localStorage.setItem('manager-theme', theme);
  }

  protected toggleSidebar(): void {
    this.collapsed.update((value) => !value);
    localStorage.setItem('manager-sidebar-collapsed', String(this.collapsed()));
  }

  protected async navigate(page: ManagerPage): Promise<void> {
    this.error.set('');
    this.menuOpen.set(false);
    const target = page === 'home' ? '/manager/' : `/manager/${page}`;
    await this.router.navigateByUrl(target);
  }

  protected async copyPageLink(): Promise<void> {
    try {
      await navigator.clipboard.writeText(toAbsoluteUrl(this.pageShareUrl()));
      this.pageCopied.set(true);
      if (this.copiedTimer !== null) window.clearTimeout(this.copiedTimer);
      this.copiedTimer = window.setTimeout(() => this.pageCopied.set(false), 1800);
    } catch {
      this.pageCopied.set(false);
    }
  }

  private showNotice(message: string): void {
    this.notice.set(message);
    if (this.noticeTimer !== null) window.clearTimeout(this.noticeTimer);
    this.noticeTimer = window.setTimeout(() => this.notice.set(''), 3000);
  }

  private async request<T>(path: string, method = 'GET', body?: unknown): Promise<T> {
    const user = await this.auth?.getUser();
    const headers: Record<string, string> = {};
    if (user && !user.expired) {
      headers['Authorization'] = `Bearer ${user.access_token}`;
    }
    if (body && !(body instanceof FormData)) {
      headers['Content-Type'] = 'application/json';
    }
    const response = await fetch('/api/v1/manager' + path, {
      method,
      headers,
      body: body instanceof FormData ? body : body ? JSON.stringify(body) : undefined,
    });
    if (!response.ok) {
      throw new Error(String(response.status));
    }
    const text = await response.text();
    return text ? (JSON.parse(text) as T) : (undefined as T);
  }

  private async start(): Promise<void> {
    try {
      const config = await this.request<ManagerConfig>('/config');
      this.auth = new UserManager({
        authority: config.issuer,
        client_id: config.client,
        redirect_uri: config.base + '/manager/',
        post_logout_redirect_uri: config.base + '/manager/',
        response_type: 'code',
        scope: 'openid profile',
        accessTokenExpiringNotificationTimeInSeconds: 15,
      });

      const query = new URLSearchParams(location.search);
      if (query.has('state') && (query.has('code') || query.has('error'))) {
        await this.auth.signinRedirectCallback();
        const storedReturn = sessionStorage.getItem('manager-return');
        sessionStorage.removeItem('manager-return');
        const target = safeReturnUrl(storedReturn);
        await this.router.navigateByUrl(target, { replaceUrl: true });
      } else if (query.has('state')) {
        await this.auth.signoutRedirectCallback();
        await this.router.navigateByUrl('/manager/', { replaceUrl: true });
      }

      const user = await this.auth.getUser();
      if (user && !user.expired) {
        await this.refreshProfile();
        await this.syncFromRouter();
      }
    } catch {
      this.error.set(this.t().error);
    } finally {
      this.authReady.set(true);
    }
  }

  protected async login(): Promise<void> {
    try {
      const current = safeReturnUrl(location.pathname + location.search);
      sessionStorage.setItem('manager-return', current);
      await this.auth?.signinRedirect();
    } catch {
      this.error.set(this.t().error);
    }
  }

  protected async logout(): Promise<void> {
    try {
      this.menuOpen.set(false);
      await this.auth?.signoutRedirect();
    } catch {
      this.error.set(this.t().error);
    }
  }

  private async refreshProfile(): Promise<void> {
    const profile = await this.request<Profile>('/me');
    this.me.set(profile);
    const old = this.avatarUrl();
    this.avatarUrl.set(null);
    if (old) URL.revokeObjectURL(old);
    if (profile.avatar === 'custom') {
      const user = await this.auth?.getUser();
      const response = await fetch('/api/v1/manager/me/avatar/image', {
        headers: { Authorization: `Bearer ${user?.access_token}` },
      });
      if (!response.ok) throw new Error(String(response.status));
      this.avatarUrl.set(URL.createObjectURL(await response.blob()));
    }
  }

  protected async loadUsers(index = 0): Promise<void> {
    const generation = ++this.usersGeneration;
    this.usersLoading.set(true);
    this.error.set('');
    try {
      const data = await this.request<UsersPage>(`/users?page=${index}&size=20`);
      if (generation !== this.usersGeneration) return;
      this.usersPage.set(data);
      this.usersPageIndex.set(data.page.number);
    } catch {
      if (generation !== this.usersGeneration) return;
      this.error.set(this.t().error);
    } finally {
      if (generation === this.usersGeneration) {
        this.usersLoading.set(false);
      }
    }
  }

  protected async openUserDialog(user: UserRecord, mode: 'view' | 'edit'): Promise<void> {
    this.error.set('');
    this.formError.set('');
    await this.router.navigate(['/manager/users'], {
      queryParams: userQueryParams(user.id, mode),
    });
  }

  protected openCreateUser(): void {
    this.error.set('');
    this.formError.set('');
    this.activeUser.set(null);
    this.dialogMode.set('create');
  }

  protected async switchToEdit(): Promise<void> {
    const user = this.activeUser();
    if (!user) return;
    await this.openUserDialog(user, 'edit');
  }

  protected async closeUserDialog(): Promise<void> {
    this.formError.set('');
    const wasCreate = this.dialogMode() === 'create';
    this.activeUser.set(null);
    this.dialogMode.set(null);
    if (!wasCreate) {
      await this.router.navigate(['/manager/users']);
    }
  }

  protected async saveUser(
    usernameRaw: string,
    nameRaw: string,
    passwordRaw: string,
    enabled: boolean,
  ): Promise<void> {
    const person = this.activeUser();
    const name = nameRaw.trim();
    const username = usernameRaw.trim();

    if (!name || name.length > 100) {
      this.formError.set(this.t().invalidUserForm);
      return;
    }
    if (!person) {
      if (!USERNAME_PATTERN.test(username) || !passwordRaw || passwordRaw.length > 256) {
        this.formError.set(this.t().invalidUserForm);
        return;
      }
    }

    try {
      this.busy.set(true);
      this.formError.set('');
      await this.request(
        person ? `/users/${encodeURIComponent(person.id)}` : '/users',
        person ? 'PUT' : 'POST',
        person ? { name, enabled } : { username, name, password: passwordRaw },
      );
      await this.closeUserDialog();
      this.showNotice(this.t().userSaved);
      await this.loadUsers(this.usersPageIndex());
    } catch (err) {
      const status = err instanceof Error ? err.message : '';
      this.formError.set(
        status === '409'
          ? this.t().duplicateUser
          : status === '403'
            ? this.t().protectedUser
            : this.t().error,
      );
    } finally {
      this.busy.set(false);
    }
  }

  protected async selectAvatar(avatar: string): Promise<void> {
    try {
      this.error.set('');
      await this.request('/me/avatar', 'PUT', { avatar });
      await this.refreshProfile();
      this.showNotice(this.t().avatarSaved);
    } catch {
      this.error.set(this.t().error);
    }
  }

  protected onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    if (file.size > 2097152 || !['image/png', 'image/jpeg'].includes(file.type)) {
      this.error.set(this.t().invalidImage);
      input.value = '';
      return;
    }
    this.error.set('');
    const old = this.previewUrl();
    if (old) URL.revokeObjectURL(old);
    this.previewUrl.set(URL.createObjectURL(file));
    this.selectedFile.set(file);
  }

  protected async saveImage(): Promise<void> {
    const file = this.selectedFile();
    if (!file) return;
    const data = new FormData();
    data.append('file', file);
    try {
      this.busy.set(true);
      this.error.set('');
      await this.request('/me/avatar/image', 'PUT', data);
      const preview = this.previewUrl();
      if (preview) URL.revokeObjectURL(preview);
      this.previewUrl.set(null);
      this.selectedFile.set(null);
      await this.refreshProfile();
      this.showNotice(this.t().avatarSaved);
    } catch (err) {
      this.error.set(
        err instanceof Error && err.message === '400' ? this.t().invalidImage : this.t().error,
      );
    } finally {
      this.busy.set(false);
    }
  }

  protected async removeImage(): Promise<void> {
    try {
      this.error.set('');
      await this.request('/me/avatar/image', 'DELETE');
      await this.refreshProfile();
      this.showNotice(this.t().avatarSaved);
    } catch {
      this.error.set(this.t().error);
    }
  }
}

void bootstrapApplication(Manager, {
  providers: [provideZonelessChangeDetection(), provideRouter(routes)],
});
