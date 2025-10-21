import { Injectable } from '@angular/core';
import { BaseApiService } from './base-api.service';
import { Region } from '../models/domain.models';

@Injectable({ providedIn: 'root' })
export class RegionsApi extends BaseApiService {
  list() { return this.http.get<Region[]>(this.url('regions')); }
  create(body: Region) { return this.http.post<Region>(this.url('regions'), body); }
  update(id: string, body: Region) { return this.http.put<Region>(this.url(`regions/${id}`), body); }
  remove(id: string) { return this.http.delete<void>(this.url(`regions/${id}`)); }
}
