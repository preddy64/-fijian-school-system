import { Injectable } from '@angular/core';
import { BaseApiService } from './base-api.service';
import { LessonPlan } from '../models/domain.models';
import { HttpParams } from '@angular/common/http';

@Injectable({ providedIn: 'root' })
export class LessonPlansApi extends BaseApiService {
  list(schoolId?: string, grade?: string) {
    let params = new HttpParams();
    if (schoolId) params = params.set('schoolId', schoolId);
    if (grade) params = params.set('grade', grade);
    return this.http.get<LessonPlan[]>(this.url('lesson-plans'), { params });
  }
  create(body: LessonPlan) { return this.http.post<LessonPlan>(this.url('lesson-plans'), body); }
  update(id: string, body: LessonPlan) { return this.http.put<LessonPlan>(this.url(`lesson-plans/${id}`), body); }
  remove(id: string) { return this.http.delete<void>(this.url(`lesson-plans/${id}`)); }
}
