import { Injectable } from '@angular/core';
import { BaseApiService } from './base-api.service';
import { AssessmentResult } from '../models/domain.models';
import { HttpParams } from '@angular/common/http';

@Injectable({ providedIn: 'root' })
export class AssessmentResultsApi extends BaseApiService {
  list(templateId?: string) {
    let params = new HttpParams();
    if (templateId) params = params.set('templateId', templateId);
    return this.http.get<AssessmentResult[]>(this.url('assessment-results'), { params });
  }
  create(body: AssessmentResult) { return this.http.post<AssessmentResult>(this.url('assessment-results'), body); }
  update(id: string, body: AssessmentResult) { return this.http.put<AssessmentResult>(this.url(`assessment-results/${id}`), body); }
  remove(id: string) { return this.http.delete<void>(this.url(`assessment-results/${id}`)); }
}
