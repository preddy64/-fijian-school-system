import { Injectable } from '@angular/core';
import { BaseApiService } from './base-api.service';
import { CurriculumItem } from '../models/domain.models';
import { HttpParams } from '@angular/common/http';

@Injectable({ providedIn: 'root' })
export class CurriculumApi extends BaseApiService {
  list(schoolId?: string, grade?: string) {
    let params = new HttpParams();
    if (schoolId) params = params.set('schoolId', schoolId);
    if (grade) params = params.set('grade', grade);
    return this.http.get<CurriculumItem[]>(this.url('curriculum'), { params });
  }
  create(body: CurriculumItem) { return this.http.post<CurriculumItem>(this.url('curriculum'), body); }
  update(id: string, body: CurriculumItem) { return this.http.put<CurriculumItem>(this.url(`curriculum/${id}`), body); }
  remove(id: string) { return this.http.delete<void>(this.url(`curriculum/${id}`)); }
}
