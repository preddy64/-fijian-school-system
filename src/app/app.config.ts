import { ApplicationConfig, provideBrowserGlobalErrorListeners, provideZoneChangeDetection } from '@angular/core';
import { provideRouter } from '@angular/router';
import { routes } from './app.routes';
import { DATA_PROVIDER } from './services/data-provider.token';
import { LocalDataProvider } from './services/local-data.provider';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { API_BASE_URL } from './services/api-base.token';
import { httpErrorInterceptor } from './services/http-error.interceptor';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(routes),
    provideHttpClient(withInterceptors([httpErrorInterceptor])),
    { provide: API_BASE_URL, useValue: 'http://localhost:3000/api/v1' },
    { provide: DATA_PROVIDER, useClass: LocalDataProvider }
  ]
};
