import { Component, inject } from '@angular/core';
import { AuthService } from './core/auth/auth.service';
import { I18nService } from './core/i18n/i18n.service';
import { PreferencesService } from './core/preferences/preferences.service';
import { Login } from './features/login/login';
import { Shell } from './layout/shell/shell';

@Component({
  selector: 'mr-manager',
  imports: [Shell, Login],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {
  // Eagerly instantiate PreferencesService so localStorage values apply before first paint.
  protected readonly preferences = inject(PreferencesService);
  protected readonly auth = inject(AuthService);
  protected readonly i18n = inject(I18nService);
  protected readonly t = this.i18n.t;

  constructor() {
    void this.auth.start();
  }
}
