import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { ApplicationConfig, provideZonelessChangeDetection } from '@angular/core';
import { provideRouter, withDisabledInitialNavigation } from '@angular/router';
import { ConfirmationService, MessageService } from 'primeng/api';
import { providePrimeNG } from 'primeng/config';
import { routes } from './app.routes';
import { authInterceptor } from './core/auth/auth.interceptor';
import { StarfieldPreset } from './core/theme/starfield.preset';

export function createAppConfig(primeUiLicense = ''): ApplicationConfig {
  return {
    providers: [
      provideZonelessChangeDetection(),
      provideRouter(routes, withDisabledInitialNavigation()),
      provideHttpClient(withInterceptors([authInterceptor])),
      providePrimeNG({
        ...(primeUiLicense ? { license: primeUiLicense } : {}),
        theme: {
          preset: StarfieldPreset,
          options: {
            darkModeSelector: '.mr-dark-theme',
          },
        },
      }),
      MessageService,
      ConfirmationService,
    ],
  };
}
