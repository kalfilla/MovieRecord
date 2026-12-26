import { Routes } from '@angular/router';
import { adminGuard } from './core/auth/admin.guard';
import { designSystemGuard } from './core/auth/design-system.guard';

export const routes: Routes = [
  {
    path: 'manager',
    pathMatch: 'full',
    loadComponent: () => import('./features/home/home').then((m) => m.Home),
  },
  {
    path: 'manager/profile',
    loadComponent: () => import('./features/profile/profile').then((m) => m.Profile),
  },
  {
    path: 'manager/users',
    canActivate: [adminGuard],
    loadComponent: () => import('./features/users/users').then((m) => m.Users),
  },
  {
    path: 'manager/storage',
    canActivate: [adminGuard],
    loadComponent: () => import('./features/storage/storage').then((m) => m.Storage),
  },
  {
    path: 'manager/jobs',
    canActivate: [adminGuard],
    loadComponent: () => import('./features/jobs/jobs').then((m) => m.Jobs),
  },
  {
    path: 'manager/masters',
    canActivate: [adminGuard],
    loadComponent: () => import('./features/masters/masters').then((m) => m.Masters),
  },
  {
    path: 'manager/libraries',
    canActivate: [adminGuard],
    loadComponent: () => import('./features/libraries/libraries').then((m) => m.Libraries),
  },
  {
    path: 'manager/collections',
    loadComponent: () =>
      import('./features/collections/collections').then((m) => m.Collections),
  },
  {
    path: 'manager/viewer-profiles',
    loadComponent: () =>
      import('./features/viewer-profiles/viewer-profiles').then((m) => m.ViewerProfiles),
  },
  {
    path: 'manager/viewer',
    loadComponent: () => import('./features/viewer/viewer').then((m) => m.Viewer),
  },
  {
    path: 'manager/system-health',
    canActivate: [adminGuard],
    loadComponent: () =>
      import('./features/system-health/system-health').then((m) => m.SystemHealth),
  },
  {
    path: 'manager/design-system',
    canActivate: [designSystemGuard],
    loadComponent: () =>
      import('./features/design-system/design-system').then((m) => m.DesignSystem),
  },
  {
    path: 'manager/theme-editor',
    canActivate: [designSystemGuard],
    loadComponent: () =>
      import('./features/theme-editor/theme-editor').then((m) => m.ThemeEditor),
  },
  { path: '**', redirectTo: 'manager' },
];
