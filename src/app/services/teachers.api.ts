import { Injectable } from '@angular/core';
import { BaseApiService } from './base-api.service';
import { Teacher } from '../models/domain.models';
import { HttpParams } from '@angular/common/http';

@Injectable({ providedIn: 'root' })
export class TeachersApi extends BaseApiService {
  list(schoolId?: string) {
    let params = new HttpParams();
    if (schoolId) params = params.set('schoolId', schoolId);
    return this.http.get<Teacher[]>(this.url('teachers'), { params });
  }
  create(body: Teacher) { return this.http.post<Teacher>(this.url('teachers'), body); }
  update(id: string, body: Teacher) { return this.http.put<Teacher>(this.url(`teachers/${id}`), body); }
  remove(id: string) { return this.http.delete<void>(this.url(`teachers/${id}`)); }
}
