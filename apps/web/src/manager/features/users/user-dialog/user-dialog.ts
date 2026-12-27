import {
  ChangeDetectionStrategy,
  Component,
  effect,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ButtonDirective } from 'primeng/button';
import { Dialog } from 'primeng/dialog';
import { InputText } from 'primeng/inputtext';
import { Message } from 'primeng/message';
import { Tag } from 'primeng/tag';
import { I18nService } from '../../../core/i18n/i18n.service';
import { UserRecord } from '../../../core/models/manager.models';

export type UserDialogMode = 'create' | 'view' | 'edit';

export interface UserSavePayload {
  username: string;
  name: string;
}

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'mr-user-dialog',
  imports: [FormsModule, Dialog, InputText, ButtonDirective, Message, Tag],
  templateUrl: './user-dialog.html',
  styleUrl: './user-dialog.css',
})
export class UserDialog {
  protected readonly i18n = inject(I18nService);
  protected readonly t = this.i18n.t;

  readonly mode = input<UserDialogMode | null>(null);
  readonly user = input<UserRecord | null>(null);
  readonly busy = input(false);
  readonly formError = input('');

  readonly closed = output<void>();
  readonly saved = output<UserSavePayload>();
  readonly editRequested = output<void>();
  readonly toggleEnabledRequested = output<void>();

  protected readonly username = signal('');
  protected readonly displayName = signal('');

  constructor() {
    effect(() => {
      const m = this.mode();
      const u = this.user();
      if (m === 'create') {
        this.username.set('');
        this.displayName.set('');
      } else if (u) {
        this.username.set(u.username);
        this.displayName.set(u.name);
      }
    });
  }

  protected submit(): void {
    this.saved.emit({
      username: this.username().trim(),
      name: this.displayName().trim(),
    });
  }
}
