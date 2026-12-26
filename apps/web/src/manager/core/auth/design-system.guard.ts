import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from './auth.service';

export const designSystemGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  const profile = auth.me();
  if (profile && (profile.admin || profile.dev)) {
    return true;
  }
  return router.createUrlTree(['/manager']);
};
