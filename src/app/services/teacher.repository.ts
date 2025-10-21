import { Injectable, inject } from '@angular/core';
import { DATA_PROVIDER } from './data-provider.token';
import { DataProvider } from './data-provider.types';
import { Teacher } from '../models/domain.models';

@Injectable({ providedIn: 'root' })
export class TeacherRepository {
  private provider: DataProvider = inject(DATA_PROVIDER);
  private collection = 'teachers';
  list(): Promise<Teacher[]> { return this.provider.list<Teacher>(this.collection); }
  get(id: string): Promise<Teacher | undefined> { return this.provider.getById<Teacher>(this.collection, id); }
  save(teacher: Teacher): Promise<Teacher> { return this.provider.upsert<Teacher>(this.collection, teacher); }
  remove(id: string): Promise<void> { return this.provider.delete(this.collection, id); }
  clear(): Promise<void> { return this.provider.clear(this.collection); }
}
