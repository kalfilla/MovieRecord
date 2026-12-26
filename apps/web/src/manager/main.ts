import { bootstrapApplication } from '@angular/platform-browser';
import { App } from './app';
import { createAppConfig } from './app.config';
import type { ManagerConfig } from './core/models/manager.models';

async function loadPrimeUiLicense(): Promise<string> {
  try {
    const response = await fetch('/api/v1/manager/config', { cache: 'no-store' });
    if (!response.ok) return '';
    const config = (await response.json()) as Partial<ManagerConfig>;
    return typeof config.primeUiLicense === 'string' ? config.primeUiLicense.trim() : '';
  } catch {
    return '';
  }
}

void loadPrimeUiLicense()
  .then((license) => bootstrapApplication(App, createAppConfig(license)))
  .catch((err) => console.error(err));
