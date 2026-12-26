import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { ApplicationConfig, provideZonelessChangeDetection } from '@angular/core';
import { provideRouter, withDisabledInitialNavigation } from '@angular/router';
import { ConfirmationService, MessageService } from 'primeng/api';
import { providePrimeNG } from 'primeng/config';
import { routes } from './app.routes';
import { authInterceptor } from './core/auth/auth.interceptor';
import { MovieRecordPreset } from './core/theme/movierecord.preset';

export function createAppConfig(primeUiLicense = ''): ApplicationConfig {
  return {
    providers: [
      provideZonelessChangeDetection(),
      provideRouter(routes, withDisabledInitialNavigation()),
      provideHttpClient(withInterceptors([authInterceptor])),
      providePrimeNG({
        ...(primeUiLicense ? { license: primeUiLicense } : {}),
        theme: {
          preset: MovieRecordPreset,
          options: {
            darkModeSelector: '.mr-dark-theme',
            cssLayer: {
              name: 'primeng',
              order: 'theme, base, primeng, utilities',
            },
          },
        },
      }),
      MessageService,
      ConfirmationService,
    ],
  };
}
