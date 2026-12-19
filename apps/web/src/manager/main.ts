import { Component, signal, inject, provideZonelessChangeDetection } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { UserManager } from 'oidc-client-ts';
import { NavigationEnd, Router, provideRouter } from '@angular/router';
import { messages } from './messages';

type Locale = keyof typeof messages;
type Person = {
  id: string;
  username: string;
  name: string;
  admin: boolean;
  avatar: string;
  enabled?: boolean;
};
type Entry = {name: string; path: string; type: string};
type Root = {id: string; label: string};
type Page = { content: Person[]; page: { number: number; totalPages: number } };
@Component({ selector: 'mr-manager', templateUrl: 'manager.html' })
class Manager {
  protected locale = signal<Locale>('en');
  protected collapsed = signal(localStorage.getItem('manager-sidebar-collapsed') === 'true');
  protected menuOpen = signal(false);
  protected year = new Date().getFullYear();
  protected toggleSidebar() {
    this.collapsed.update((value) => !value);
    localStorage.setItem('manager-sidebar-collapsed', String(this.collapsed()));
  }
  protected page = signal<'home' | 'profile' | 'users' | 'storage'>('home');
  protected me = signal<Person | null>(null);
  protected people = signal<Page | null>(null);
  protected error = signal('');
  protected busy = signal(false);
  protected avatarUrl = signal<string | null>(null);
  protected previewUrl = signal<string | null>(null);
  protected selectedFile = signal<File | null>(null);
  protected theme = signal(localStorage.getItem('manager-theme') || 'dark');
  protected edit = signal<Person | null>(null);
  protected create = signal(false);
  protected view = signal(false);
  protected shareMessage = signal('');
  protected roots = signal<Root[]>([]);
  protected entries = signal<Entry[]>([]);
  protected root = signal<Root | null>(null);
  protected storagePath = signal('');
  protected storageAvailable = signal(true);
  protected storageBusy = signal(false);
  private routeGeneration = 0;
  protected async loadRoots() {
    this.storageBusy.set(true);
    try { const data = await this.request<{available:boolean; roots:Root[]}>('/storage/roots'); this.storageAvailable.set(data.available); this.roots.set(data.roots); }
    catch { this.storageAvailable.set(false); } finally { this.storageBusy.set(false); }
  }
  protected async openRoot(root:Root, path = '') {
    this.storageBusy.set(true);
    try { const data = await this.request<{entries:Entry[]}>(`/storage/roots/${encodeURIComponent(root.id)}/entries?path=${encodeURIComponent(path)}`); this.root.set(root); this.storagePath.set(path); this.entries.set(data.entries); }
    catch { this.error.set(this.t.error); } finally { this.storageBusy.set(false); }
  }
  protected async openPerson(person:Person, mode:'view'|'edit') {
    await this.router.navigate([], {queryParams: {registro:person.id, modo:mode}, queryParamsHandling:'merge'});
  }
  protected async closePerson() {
    await this.router.navigate([], {queryParams:{registro:null,modo:null}, queryParamsHandling:'merge'});
  }
  protected async copyLink() {
    try { await navigator.clipboard.writeText(location.href); this.shareMessage.set(this.t.copied); }
    catch { this.shareMessage.set(location.href); }
  }
  private async syncPerson() {
    const generation = ++this.routeGeneration;
    const query = new URLSearchParams(location.search); const id=query.get('registro');
    if (!id || !this.me()?.admin || this.page() !== 'users') { this.edit.set(null); this.view.set(false); return; }
    try { const person = await this.request<Person>('/users/'+encodeURIComponent(id)); if (generation !== this.routeGeneration) return; this.create.set(false); this.edit.set(person); this.view.set(query.get('modo') !== 'edit'); }
    catch { if (generation === this.routeGeneration) this.error.set(this.t.error); }
  }

  private auth?: UserManager;
  private router = inject(Router);
  private routePage() {
    const path = location.pathname.replace(/\/$/, '');
    const next = path.endsWith('/profile') ? 'profile' : path.endsWith('/users') ? 'users' : path.endsWith('/storage') ? 'storage' : 'home';
    this.page.set(next);
    if (next === 'users' && this.me()?.admin) { void this.loadUsers(); void this.syncPerson(); }
    if (next === 'storage' && this.me()?.admin) void this.loadRoots();
  }
  protected get t() {
    return messages[this.locale()];
  }
  constructor() {
    const lang = localStorage.getItem('manager-language') || navigator.language.slice(0, 2);
    this.setLocale(lang);
    this.setTheme(this.theme());
    this.router.events.subscribe((event) => {
      if (event instanceof NavigationEnd) this.routePage();
    });
    this.routePage();
    void this.start();
  }
  protected setLocale(lang: string) {
    this.locale.set(lang === 'es' || lang === 'ca' ? lang : 'en');
    document.documentElement.lang = this.locale();
    localStorage.setItem('manager-language', this.locale());
  }
  protected setTheme(theme: string) {
    this.theme.set(theme);
    document.documentElement.dataset['theme'] = theme;
    localStorage.setItem('manager-theme', theme);
  }
  private async request<T>(path: string, method = 'GET', body?: unknown): Promise<T> {
    const user = await this.auth?.getUser();
    const headers: Record<string, string> = {};
    if (user && !user.expired) headers['Authorization'] = `Bearer ${user.access_token}`;
    if (body && !(body instanceof FormData)) headers['Content-Type'] = 'application/json';
    const response = await fetch('/api/v1/manager' + path, {
      method,
      headers,
      body: body instanceof FormData ? body : body ? JSON.stringify(body) : undefined,
    });
    if (!response.ok) throw new Error(String(response.status));
    const text = await response.text();
    return text ? (JSON.parse(text) as T) : (undefined as T);
  }
  private async start() {
    try {
      const config = await this.request<{ issuer: string; client: string; base: string }>(
        '/config',
      );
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
        const target = sessionStorage.getItem('manager-return') || '/manager/';
        sessionStorage.removeItem('manager-return');
        history.replaceState(null, '', target);
        this.routePage();
      } else if (query.has('state')) {
        await this.auth.signoutRedirectCallback();
        history.replaceState(null, '', '/manager/');
      }
      const user = await this.auth.getUser();
      if (user && !user.expired) {
        await this.refresh();
        this.routePage();
      }
    } catch {
      this.error.set(this.t.error);
    }
  }
  protected async login() {
    try {
      sessionStorage.setItem('manager-return', location.pathname + location.search);
      await this.auth?.signinRedirect();
    } catch {
      this.error.set(this.t.error);
    }
  }
  protected async logout() {
    try {
      await this.auth?.signoutRedirect();
    } catch {
      this.error.set(this.t.error);
    }
  }
  private async refresh() {
    const person = await this.request<Person>('/me');
    this.me.set(person);
    const old = this.avatarUrl();
    this.avatarUrl.set(null);
    if (old) URL.revokeObjectURL(old);
    if (person.avatar === 'custom') {
      const user = await this.auth?.getUser();
      const response = await fetch('/api/v1/manager/me/avatar/image', {
        headers: { Authorization: `Bearer ${user?.access_token}` },
      });
      if (!response.ok) throw new Error(String(response.status));
      this.avatarUrl.set(URL.createObjectURL(await response.blob()));
    }
  }
  protected async navigate(page: 'home' | 'profile' | 'users' | 'storage') {
    this.error.set('');
    await this.router.navigateByUrl('/manager/' + (page === 'home' ? '' : page));
  }
  protected async loadUsers(index = 0) {
    try {
      this.people.set(await this.request<Page>(`/users?page=${index}&size=20`));
    } catch {
      this.error.set(this.t.error);
    }
  }
  protected async selectAvatar(avatar: string) {
    try {
      await this.request('/me/avatar', 'PUT', { avatar });
      await this.refresh();
    } catch {
      this.error.set(this.t.error);
    }
  }
  protected async upload(event: Event) {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (!file) return;
    if (file.size > 2097152 || !['image/png', 'image/jpeg'].includes(file.type)) {
      this.error.set(this.t.invalidImage);
      return;
    }
    const old = this.previewUrl();
    if (old) URL.revokeObjectURL(old);
    this.previewUrl.set(URL.createObjectURL(file));
    this.selectedFile.set(file);
  }
  protected async saveImage() {
    const file = this.selectedFile();
    if (!file) return;
    const data = new FormData();
    data.append('file', file);
    try {
      await this.request('/me/avatar/image', 'PUT', data);
      const preview = this.previewUrl();
      if (preview) URL.revokeObjectURL(preview);
      this.previewUrl.set(null);
      this.selectedFile.set(null);
      await this.refresh();
    } catch (error) {
      this.error.set(
        error instanceof Error && error.message === '400' ? this.t.invalidImage : this.t.error,
      );
    }
  }
  protected async removeImage() {
    try {
      await this.request('/me/avatar/image', 'DELETE');

      await this.refresh();
    } catch {
      this.error.set(this.t.error);
    }
  }
  protected async saveUser(username: string, name: string, password: string, enabled: boolean) {
    try {
      this.busy.set(true);
      const person = this.edit();
      await this.request(
        person ? `/users/${encodeURIComponent(person.id)}` : '/users',
        person ? 'PUT' : 'POST',
        person ? { name, enabled } : { username, name, password },
      );
      this.edit.set(null);
      this.create.set(false);
      await this.closePerson();
      await this.loadUsers();
    } catch (error) {
      const status = error instanceof Error ? error.message : '';
      this.error.set(
        status === '409'
          ? this.t.duplicateUser
          : status === '403'
            ? this.t.protectedUser
            : this.t.error,
      );
    } finally {
      this.busy.set(false);
    }
  }
}
void bootstrapApplication(Manager, {
  providers: [provideZonelessChangeDetection(), provideRouter([{ path: '**', children: [] }])],
});
