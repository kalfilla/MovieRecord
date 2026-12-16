import {
  Component,
  provideZonelessChangeDetection,
  signal,
  inject,
  Injectable,
} from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { UserManager } from 'oidc-client-ts';
import QRCode from 'qrcode';
interface TV {
  id: string;
  name: string;
  online: boolean;
  status: string;
}
interface Pair {
  code: string;
  token: string;
  url: string;
}
interface Frame {
  code?: string;
  name: string;
  seq: number;
  command: string;
}
@Injectable({ providedIn: 'root' })
class Api {
  token = '';
  async request<T>(action: string, data: object = {}): Promise<T> {
    const response = await fetch('/api/tv', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + this.token },
      body: JSON.stringify({ action, ...data }),
    });
    if (!response.ok) throw Error(String(response.status));
    return response.json();
  }
}
@Component({ selector: 'mr-root', templateUrl: 'app.html' })
class App {
  api = inject(Api);
  local = signal(false);
  receiver = location.search === '?tv';
  devices = signal<TV[]>([]);
  user = signal('');
  notice = signal('');
  code = signal(
    location.hash.match(/^#pair=(\d{6})$/)?.[1] || sessionStorage.getItem('pair') || '',
  );
  qr = signal('');
  linked = signal(false);
  name = signal('');
  failed = signal(false);
  labels: Record<string, string> = {
    idle: 'Disponible',
    playing: 'Reproduciendo',
    paused: 'En pausa',
    offline: 'Sin conexión',
    pending: 'Orden enviada',
    loading: 'Cargando',
    error: 'Error de reproducción',
  };
  auth?: UserManager;
  version = 0;
  constructor() {
    this.start().catch(() =>
      this.notice.set('No se pudo iniciar la sesión. Comprueba el servidor y vuelve a entrar.'),
    );
  }
  async start() {
    if (this.receiver) {
      await new Promise<void>((resolve) => setTimeout(resolve, 0));
      await this.receive();
      return;
    }
    const config = await (await fetch('/api/config')).json();
    this.local.set(config.local);
    if (this.code()) {
      sessionStorage.setItem('pair', this.code());
      if (location.hash) history.replaceState(null, '', '/');
    }
    if (config.local) this.switchUser('Alex');
    else {
      this.auth = new UserManager({
        authority: config.issuer,
        client_id: config.client,
        redirect_uri: config.base + '/',
        response_type: 'code',
        scope: 'openid profile',
      });
      const user = location.search.includes('code=')
        ? await this.auth.signinRedirectCallback()
        : await this.auth.getUser();
      if (user && !user.expired) {
        history.replaceState(null, '', '/');
        this.api.token = user.access_token;
        this.user.set(user.profile.name || user.profile.sub);
        await this.update();
      }
      this.auth.events.addUserLoaded((u) => {
        this.api.token = u.access_token;
      });
    }
    setInterval(() => {
      if (this.user()) void this.update();
    }, 2000);
  }
  switchUser(user: string) {
    this.user.set(user);
    this.api.token = user;
    this.devices.set([]);
    this.notice.set('');
    void this.update();
  }
  async update(action = 'list', data: object = {}) {
    const v = ++this.version;
    try {
      const result = await this.api.request<TV[]>(action, data);
      if (v !== this.version) return;
      this.devices.set(result);
      if (action === 'link') {
        sessionStorage.removeItem('pair');
        this.code.set('');
        this.notice.set('TV vinculada.');
      } else if (action !== 'list')
        this.notice.set(action === 'remove' ? 'TV desvinculada.' : 'Orden enviada.');
    } catch (e) {
      if (v === this.version)
        this.notice.set(
          String(e).endsWith('401')
            ? 'Sesión caducada. Vuelve a entrar.'
            : action === 'link'
              ? 'Código no válido o caducado.'
              : 'No se pudo completar la operación.',
        );
    }
  }
  async receive() {
    let pair: Pair = JSON.parse(sessionStorage.getItem('receiver') || 'null');
    if (!pair) {
      pair = await this.api.request<Pair>('start');
      sessionStorage.setItem('receiver', JSON.stringify(pair));
    }
    this.qr.set(await QRCode.toDataURL(pair.url, { width: 320 }));
    const video = document.querySelector('video')!;
    let seq = -1;
    const poll = async () => {
      try {
        const status = video.error
          ? 'error'
          : !video.paused
            ? 'playing'
            : video.currentTime
              ? 'paused'
              : 'idle';
        const d = await this.api.request<Frame>('poll', { token: pair.token, status, seq });
        if (d.code) this.code.set(d.code);
        else {
          this.linked.set(true);
          this.name.set(d.name);
          if (seq !== d.seq) {
            seq = d.seq;
            if (d.command === 'play')
              await video.play().catch(() => this.notice.set('Pulsa reproducir en esta pantalla.'));
            else {
              video.pause();
              if (d.command === 'stop') video.currentTime = 0;
            }
          }
        }
        setTimeout(poll, 900);
      } catch (e) {
        video.pause();
        this.linked.set(false);
        this.failed.set(true);
        this.notice.set('TV desconectada o código caducado.');
        if (!String(e).endsWith('410')) setTimeout(() => location.reload(), 3500);
      }
    };
    await poll();
  }
  renew() {
    sessionStorage.removeItem('receiver');
    location.reload();
  }
}
bootstrapApplication(App, { providers: [provideZonelessChangeDetection()] });
