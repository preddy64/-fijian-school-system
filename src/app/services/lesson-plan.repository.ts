import { Injectable, inject } from '@angular/core';
import { DATA_PROVIDER } from './data-provider.token';
import { DataProvider } from './data-provider.types';
import { LessonPlan } from '../models/domain.models';

@Injectable({ providedIn: 'root' })
export class LessonPlanRepository {
  private provider: DataProvider = inject(DATA_PROVIDER);
  private collection = 'lessonPlans';
  list(): Promise<LessonPlan[]> { return this.provider.list<LessonPlan>(this.collection); }
  get(id: string): Promise<LessonPlan | undefined> { return this.provider.getById<LessonPlan>(this.collection, id); }
  save(plan: LessonPlan): Promise<LessonPlan> { return this.provider.upsert<LessonPlan>(this.collection, plan); }
  remove(id: string): Promise<void> { return this.provider.delete(this.collection, id); }
  clear(): Promise<void> { return this.provider.clear(this.collection); }
}
