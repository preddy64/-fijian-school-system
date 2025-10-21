import { inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { API_BASE_URL } from './api-base.token';

export abstract class BaseApiService {
  protected http = inject(HttpClient);
  protected base = inject(API_BASE_URL);
  protected url(path: string) { return `${this.base}/${path}`; }
}
