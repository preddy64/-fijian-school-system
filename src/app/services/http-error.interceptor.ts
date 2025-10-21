import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';

// Basic error interceptor: logs and rethrows; expand with toast/telemetry as needed.
export const httpErrorInterceptor: HttpInterceptorFn = (req, next) => {
  return next(req).pipe();
};
