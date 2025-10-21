import { Injectable } from '@angular/core';
import { BaseApiService } from './base-api.service';
import { AssessmentTemplate } from '../models/domain.models';
import { HttpParams } from '@angular/common/http';

@Injectable({ providedIn: 'root' })
export class AssessmentTemplatesApi extends BaseApiService {
  list(schoolId?: string, grade?: string) {
    let params = new HttpParams();
    if (schoolId) params = params.set('schoolId', schoolId);
    if (grade) params = params.set('grade', grade);
    return this.http.get<AssessmentTemplate[]>(this.url('assessment-templates'), { params });
  }
  create(body: AssessmentTemplate) { return this.http.post<AssessmentTemplate>(this.url('assessment-templates'), body); }
  update(id: string, body: AssessmentTemplate) { return this.http.put<AssessmentTemplate>(this.url(`assessment-templates/${id}`), body); }
  remove(id: string) { return this.http.delete<void>(this.url(`assessment-templates/${id}`)); }
}
