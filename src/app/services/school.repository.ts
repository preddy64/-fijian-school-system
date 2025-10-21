import { Injectable, inject } from '@angular/core';
import { DATA_PROVIDER } from './data-provider.token';
import { DataProvider } from './data-provider.types';
import { School } from '../models/domain.models';

@Injectable({ providedIn: 'root' })
export class SchoolRepository {
  private provider: DataProvider = inject(DATA_PROVIDER);
  private collection = 'schools';
  list(): Promise<School[]> { return this.provider.list<School>(this.collection); }
  get(id: string): Promise<School | undefined> { return this.provider.getById<School>(this.collection, id); }
  save(school: School): Promise<School> { return this.provider.upsert<School>(this.collection, school); }
  remove(id: string): Promise<void> { return this.provider.delete(this.collection, id); }
  clear(): Promise<void> { return this.provider.clear(this.collection); }
}
