import { inject } from '@angular/core';
import { HttpInterceptorFn } from '@angular/common/http';
import { AuthService } from './auth.service';
import { from, switchMap } from 'rxjs';

export const authTokenInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  
  // Ensure token is valid before attaching (refresh if needed)
  return from(auth.ensureValidToken()).pipe(
    switchMap(valid => {
      if (valid) {
        const token = auth.accessToken();
        if (token) {
          req = req.clone({ setHeaders: { Authorization: `Bearer ${token}` } });
        }
      }
      return next(req);
    })
  );
};
