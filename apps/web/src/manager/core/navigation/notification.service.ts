import { Injectable, inject, signal } from '@angular/core';
import { MessageService } from 'primeng/api';

@Injectable({ providedIn: 'root' })
export class NotificationService {
  private readonly messages = inject(MessageService);

  readonly error = signal('');
  readonly notice = signal('');

  showNotice(message: string, durationMs = 3200): void {
    this.notice.set(message);
    this.messages.add({ severity: 'success', detail: message, life: durationMs });
  }

  setError(message: string): void {
    this.error.set(message);
    this.messages.add({ severity: 'error', detail: message, life: 5000 });
  }

  clearError(): void {
    this.error.set('');
  }

  clearNotice(): void {
    this.notice.set('');
  }
}
