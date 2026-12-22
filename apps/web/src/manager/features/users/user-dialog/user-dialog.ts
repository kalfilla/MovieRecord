import { Component, computed, effect, inject, input, output } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { I18nService } from '../../../core/i18n/i18n.service';
import { USERNAME_PATTERN, UserRecord } from '../../../core/models/manager.models';
import { Dialog } from '../../../shared/dialog/dialog';
import { Feedback } from '../../../shared/feedback/feedback';
import { Icon } from '../../../shared/icon/icon';
import { userDeepLinkUrl } from '../../../shared/routing/deep-link';

export type UserDialogMode = 'view' | 'edit' | 'create';

export interface UserSavePayload {
  username: string;
  name: string;
  password: string;
  enabled: boolean;
}

@Component({
  selector: 'mr-user-dialog',
  imports: [ReactiveFormsModule, Dialog, Feedback, Icon],
  templateUrl: './user-dialog.html',
  styleUrl: './user-dialog.scss',
})
export class UserDialog {
  private readonly fb = inject(FormBuilder);
  protected readonly i18n = inject(I18nService);
  protected readonly t = this.i18n.t;

  readonly mode = input.required<UserDialogMode>();
  readonly user = input<UserRecord | null>(null);
  readonly busy = input(false);
  readonly formError = input('');

  readonly close = output<void>();
  readonly switchToEdit = output<void>();
  readonly save = output<UserSavePayload>();

  protected readonly form = this.fb.nonNullable.group({
    username: ['', [Validators.pattern(USERNAME_PATTERN), Validators.maxLength(64)]],
    name: ['', [Validators.required, Validators.maxLength(100)]],
    password: ['', [Validators.maxLength(256)]],
    enabled: [true],
  });

  protected readonly title = computed(() => {
    const dict = this.t();
    const currentMode = this.mode();
    if (currentMode === 'create') return dict.addUser;
    if (currentMode === 'edit') return dict.editUser;
    return dict.viewUser;
  });

  protected readonly shareUrl = computed<string | null>(() => {
    const currentMode = this.mode();
    const person = this.user();
    if ((currentMode === 'view' || currentMode === 'edit') && person) {
      return userDeepLinkUrl(person.id, currentMode);
    }
    return null;
  });

  constructor() {
    effect(() => {
      const currentMode = this.mode();
      const person = this.user();
      if (currentMode === 'create') {
        this.form.reset({ username: '', name: '', password: '', enabled: true });
        this.form.controls.username.setValidators([
          Validators.required,
          Validators.pattern(USERNAME_PATTERN),
          Validators.maxLength(64),
        ]);
        this.form.controls.password.setValidators([Validators.required, Validators.maxLength(256)]);
        this.form.controls.username.enable({ emitEvent: false });
        this.form.controls.password.enable({ emitEvent: false });
        this.form.controls.enabled.disable({ emitEvent: false });
      } else if (person) {
        this.form.reset({
          username: person.username,
          name: person.name,
          password: '',
          enabled: person.enabled,
        });
        this.form.controls.username.clearValidators();
        this.form.controls.password.clearValidators();
        this.form.controls.username.disable({ emitEvent: false });
        this.form.controls.password.disable({ emitEvent: false });
        this.form.controls.enabled.enable({ emitEvent: false });
      }
      this.form.controls.username.updateValueAndValidity({ emitEvent: false });
      this.form.controls.password.updateValueAndValidity({ emitEvent: false });
    });
  }

  protected onSubmit(): void {
    const raw = this.form.getRawValue();
    this.save.emit({
      username: raw.username.trim(),
      name: raw.name.trim(),
      password: raw.password,
      enabled: raw.enabled,
    });
  }
}
