import { Injectable } from '@angular/core';
import { BaseApiService } from './base-api.service';
import { School } from '../models/domain.models';
import { HttpParams } from '@angular/common/http';

@Injectable({ providedIn: 'root' })
export class SchoolsApi extends BaseApiService {
  list(regionId?: string) {
    let params = new HttpParams();
    if (regionId) params = params.set('regionId', regionId);
    return this.http.get<School[]>(this.url('schools'), { params });
  }
  create(body: School) { return this.http.post<School>(this.url('schools'), body); }
  update(id: string, body: School) { return this.http.put<School>(this.url(`schools/${id}`), body); }
  remove(id: string) { return this.http.delete<void>(this.url(`schools/${id}`)); }
}
