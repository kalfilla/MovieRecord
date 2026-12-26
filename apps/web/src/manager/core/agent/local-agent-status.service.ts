import { Injectable, signal } from '@angular/core';

export type LocalAgentStatus = 'online' | 'standby';

export interface LocalAgentState {
  status: LocalAgentStatus;
  version?: string;
  hostname?: string;
}

/**
 * Lightweight browser probe for the optional MovieRecord Local Agent companion
 * running on 127.0.0.1:4820. Uses native fetch() with credentials omitted so
 * Angular HttpClient auth interceptors never leak bearer tokens to loopback.
 */
@Injectable({ providedIn: 'root' })
export class LocalAgentStatusService {
  private readonly _state = signal<LocalAgentState>({ status: 'standby' });
  readonly state = this._state.asReadonly();

  private pollingTimer: ReturnType<typeof setInterval> | null = null;
  private active = false;

  startPolling(intervalMs = 15000): void {
    if (this.active || typeof window === 'undefined') return;
    this.active = true;
    void this.probe();
    this.pollingTimer = setInterval(() => {
      void this.probe();
    }, intervalMs);
  }

  stopPolling(): void {
    this.active = false;
    if (this.pollingTimer !== null) {
      clearInterval(this.pollingTimer);
      this.pollingTimer = null;
    }
  }

  async probe(): Promise<LocalAgentState> {
    if (typeof fetch !== 'function') {
      const next: LocalAgentState = { status: 'standby' };
      this._state.set(next);
      return next;
    }

    try {
      const response = await fetch('http://127.0.0.1:4820/api/status', {
        credentials: 'omit',
        signal: AbortSignal.timeout(1500),
      });
      if (!response.ok) {
        const next: LocalAgentState = { status: 'standby' };
        this._state.set(next);
        return next;
      }
      const data = (await response.json().catch(() => ({}))) as {
        version?: string;
        hostname?: string;
      };
      const next: LocalAgentState = {
        status: 'online',
        version: data.version,
        hostname: data.hostname,
      };
      this._state.set(next);
      return next;
    } catch {
      const next: LocalAgentState = { status: 'standby' };
      this._state.set(next);
      return next;
    }
  }
}
