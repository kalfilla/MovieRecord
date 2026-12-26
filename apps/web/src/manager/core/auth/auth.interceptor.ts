import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { from, switchMap } from 'rxjs';
import { AuthTokenService } from './auth-token.service';

export function shouldAttachBearerToken(url: string): boolean {
  return (
    (url === '/api/v1/manager' || url.startsWith('/api/v1/manager/')) &&
    !url.startsWith('/api/v1/manager/config')
  );
}

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  if (!shouldAttachBearerToken(req.url)) {
    return next(req);
  }

  const authTokens = inject(AuthTokenService);
  return from(authTokens.getAccessToken()).pipe(
    switchMap((token) => {
      if (!token) {
        return next(req);
      }
      const cloned = req.clone({
        setHeaders: { Authorization: `Bearer ${token}` },
      });
      return next(cloned);
    }),
  );
};
