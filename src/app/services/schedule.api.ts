import { Injectable } from '@angular/core';
import { BaseApiService } from './base-api.service';
import { TeachingScheduleEntry } from '../models/domain.models';
import { HttpParams } from '@angular/common/http';

@Injectable({ providedIn: 'root' })
export class ScheduleApi extends BaseApiService {
  list(schoolId?: string, grade?: string) {
    let params = new HttpParams();
    if (schoolId) params = params.set('schoolId', schoolId);
    if (grade) params = params.set('grade', grade);
    return this.http.get<TeachingScheduleEntry[]>(this.url('schedule'), { params });
  }
  create(body: TeachingScheduleEntry) { return this.http.post<TeachingScheduleEntry>(this.url('schedule'), body); }
  update(id: string, body: TeachingScheduleEntry) { return this.http.put<TeachingScheduleEntry>(this.url(`schedule/${id}`), body); }
  remove(id: string) { return this.http.delete<void>(this.url(`schedule/${id}`)); }
}
