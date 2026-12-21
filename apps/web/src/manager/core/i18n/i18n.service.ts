import { Injectable, computed, inject } from '@angular/core';
import { Locale } from '../models/manager.models';
import { PreferencesService } from '../preferences/preferences.service';
import { messages } from './messages';

@Injectable({ providedIn: 'root' })
export class I18nService {
  private readonly preferences = inject(PreferencesService);

  readonly locale = computed<Locale>(() => this.preferences.language());
  readonly t = computed(() => messages[this.locale()]);
}
