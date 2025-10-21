import { Injectable } from '@angular/core';
import { BaseApiService } from './base-api.service';
import { CommitteeMember } from '../models/domain.models';
import { HttpParams } from '@angular/common/http';

@Injectable({ providedIn: 'root' })
export class CommitteeApi extends BaseApiService {
  list(schoolId?: string) {
    let params = new HttpParams();
    if (schoolId) params = params.set('schoolId', schoolId);
    return this.http.get<CommitteeMember[]>(this.url('committee-members'), { params });
  }
  create(body: CommitteeMember) { return this.http.post<CommitteeMember>(this.url('committee-members'), body); }
  update(id: string, body: CommitteeMember) { return this.http.put<CommitteeMember>(this.url(`committee-members/${id}`), body); }
  remove(id: string) { return this.http.delete<void>(this.url(`committee-members/${id}`)); }
}
