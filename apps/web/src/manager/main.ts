import { Component, computed, provideZonelessChangeDetection, signal } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { UserManager } from 'oidc-client-ts';
import { messages } from './messages';

type Locale = keyof typeof messages;
type Message = keyof typeof messages.en;
interface Film {
  id: string;
  title: string;
  releaseYear: number | null;
}
interface FilmPage {
  content: Film[];
  page: { number: number; totalPages: number };
}
interface Config {
  issuer: string;
  client: string;
  base: string;
}
const api = '/api/v1/manager';

class RequestError extends Error {
  constructor(readonly status: number) {
    super(String(status));
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(api + path, init);
  if (!response.ok) throw new RequestError(response.status);
  return response.json();
}

@Component({ selector: 'mr-manager', templateUrl: 'manager.html' })
class Manager {
  protected readonly locale = signal<Locale>('en');
  protected readonly copy = computed(() => messages[this.locale()]);
  protected readonly signedIn = signal(false);
  protected readonly access = signal(false);
  protected readonly ready = signal(false);
  protected readonly loading = signal(false);
  protected readonly saving = signal(false);
  protected readonly page = signal<FilmPage | null>(null);
  protected readonly failure = signal<Message | null>(null);
  protected readonly formFailure = signal<Message | null>(null);
  protected readonly notice = signal<Message | null>(null);
  protected readonly edit = signal<Film | null>(null);
  private auth?: UserManager;

  constructor() {
    this.setLocale(localStorage.getItem('manager-language') ?? navigator.language.split('-')[0]);
    void this.start();
  }

  protected setLocale(locale: string) {
    const selected = locale === 'es' || locale === 'ca' ? locale : 'en';
    this.locale.set(selected);
    document.documentElement.lang = selected;
    localStorage.setItem('manager-language', selected);
  }

  protected async start() {
    this.failure.set(null);
    this.ready.set(false);
    try {
      const config = await request<Config>('/config');
      const redirect = config.base + '/manager/';
      this.auth = new UserManager({
        authority: config.issuer,
        client_id: config.client,
        redirect_uri: redirect,
        response_type: 'code',
        scope: 'openid profile',
      });
      const query = new URLSearchParams(location.search);
      const callback = query.has('state') && (query.has('code') || query.has('error'));
      const user = callback ? await this.auth.signinRedirectCallback() : await this.auth.getUser();
      this.signedIn.set(!!user && !user.expired);
      if (this.signedIn()) await this.load();
    } catch (error) {
      this.failure.set(this.messageFor(error));
    } finally {
      history.replaceState(null, '', location.pathname);
      this.ready.set(true);
    }
  }

  protected async login() {
    try {
      await this.auth?.signinRedirect({ prompt: 'login' });
    } catch (error) {
      this.failure.set(this.messageFor(error));
    }
  }

  protected async logout() {
    try {
      await this.auth?.removeUser();
      this.signedIn.set(false);
      this.access.set(false);
      this.page.set(null);
      this.edit.set(null);
      this.failure.set(null);
      this.notice.set(null);
    } catch (error) {
      this.failure.set(this.messageFor(error));
    }
  }

  protected async load(index = 0) {
    this.loading.set(true);
    this.failure.set(null);
    try {
      const headers = await this.headers();
      this.page.set(await request<FilmPage>(`/films?page=${index}&size=20`, { headers }));
      this.access.set(true);
    } catch (error) {
      this.failure.set(this.messageFor(error));
    } finally {
      this.loading.set(false);
    }
  }

  protected open(film?: Film) {
    this.notice.set(null);
    this.formFailure.set(null);
    this.edit.set(film ?? { id: '', title: '', releaseYear: null });
    requestAnimationFrame(() => document.getElementById('film-title')?.focus());
  }

  protected async save(title: string, year: string) {
    const current = this.edit();
    if (!current || this.saving()) return;
    this.formFailure.set(null);
    const releaseYear = year ? Number(year) : null;
    title = title.trim();
    if (!title || title.length > 200 ||
        (releaseYear !== null && (!Number.isInteger(releaseYear) || releaseYear < 1888 || releaseYear > 2100))) {
      this.formFailure.set('invalid');
      return;
    }
    this.saving.set(true);
    try {
      const headers = await this.headers();
      await request<Film>(current.id ? '/films/' + encodeURIComponent(current.id) : '/films', {
        headers,
        method: current.id ? 'PUT' : 'POST',
        body: JSON.stringify({ title, releaseYear }),
      });
      this.close();
      this.notice.set('saved');
      await this.load(current.id ? this.page()?.page.number : 0);
    } catch (error) {
      this.formFailure.set(this.messageFor(error));
    } finally {
      this.saving.set(false);
    }
  }

  protected close() {
    const id = this.edit()?.id;
    this.edit.set(null);
    requestAnimationFrame(() =>
      (document.getElementById('edit-' + id) ?? document.getElementById('add-film'))?.focus(),
    );
  }

  private async headers() {
    const user = await this.auth?.getUser();
    if (!user || user.expired) throw new RequestError(401);
    return { Authorization: 'Bearer ' + user.access_token, 'Content-Type': 'application/json' };
  }

  private messageFor(error: unknown): Message {
    if (!(error instanceof RequestError)) return 'error';
    switch (error.status) {
      case 400: return 'invalid';
      case 401: return 'session';
      case 403: return 'denied';
      case 404: return 'missing';
      default: return 'error';
    }
  }
}

void bootstrapApplication(Manager, { providers: [provideZonelessChangeDetection()] });
