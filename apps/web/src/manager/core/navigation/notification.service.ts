import { DestroyRef, Injectable, inject, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class NotificationService {
  private readonly destroyRef = inject(DestroyRef);
  private noticeTimer: number | null = null;

  readonly error = signal('');
  readonly notice = signal('');

  constructor() {
    this.destroyRef.onDestroy(() => {
      if (this.noticeTimer !== null) {
        window.clearTimeout(this.noticeTimer);
      }
    });
  }

  showNotice(message: string, durationMs = 3200): void {
    this.notice.set(message);
    if (this.noticeTimer !== null) {
      window.clearTimeout(this.noticeTimer);
    }
    this.noticeTimer = window.setTimeout(() => this.notice.set(''), durationMs);
  }

  setError(message: string): void {
    this.error.set(message);
  }

  clearError(): void {
    this.error.set('');
  }

  clearNotice(): void {
    this.notice.set('');
    if (this.noticeTimer !== null) {
      window.clearTimeout(this.noticeTimer);
      this.noticeTimer = null;
    }
  }
}
