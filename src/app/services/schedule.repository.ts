import { Injectable, inject } from '@angular/core';
import { DATA_PROVIDER } from './data-provider.token';
import { DataProvider } from './data-provider.types';
import { TeachingScheduleEntry } from '../models/domain.models';

@Injectable({ providedIn: 'root' })
export class ScheduleRepository {
  private provider: DataProvider = inject(DATA_PROVIDER);
  private collection = 'teachingScheduleEntries';
  list(): Promise<TeachingScheduleEntry[]> { return this.provider.list<TeachingScheduleEntry>(this.collection); }
  get(id: string): Promise<TeachingScheduleEntry | undefined> { return this.provider.getById<TeachingScheduleEntry>(this.collection, id); }
  save(entry: TeachingScheduleEntry): Promise<TeachingScheduleEntry> { return this.provider.upsert<TeachingScheduleEntry>(this.collection, entry); }
  remove(id: string): Promise<void> { return this.provider.delete(this.collection, id); }
  clear(): Promise<void> { return this.provider.clear(this.collection); }
}
