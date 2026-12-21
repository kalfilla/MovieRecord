import { Component, inject } from '@angular/core';
import { AuthService } from '../../core/auth/auth.service';
import { I18nService } from '../../core/i18n/i18n.service';
import { Footer } from '../../layout/footer/footer';
import { BrandLogo } from '../../shared/brand-logo/brand-logo';
import { Feedback } from '../../shared/feedback/feedback';

@Component({
  selector: 'mr-login',
  imports: [Footer, BrandLogo, Feedback],
  templateUrl: './login.html',
  styleUrl: './login.scss',
})
export class Login {
  protected readonly auth = inject(AuthService);
  protected readonly i18n = inject(I18nService);

  protected readonly t = this.i18n.t;

  protected signIn(): void {
    void this.auth.login();
  }
}
