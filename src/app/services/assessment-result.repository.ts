import { Injectable, inject } from '@angular/core';
import { DATA_PROVIDER } from './data-provider.token';
import { DataProvider } from './data-provider.types';
import { AssessmentResult } from '../models/domain.models';

@Injectable({ providedIn: 'root' })
export class AssessmentResultRepository {
  private provider: DataProvider = inject(DATA_PROVIDER);
  private collection = 'assessmentResults';
  list(): Promise<AssessmentResult[]> { return this.provider.list<AssessmentResult>(this.collection); }
  get(id: string): Promise<AssessmentResult | undefined> { return this.provider.getById<AssessmentResult>(this.collection, id); }
  save(result: AssessmentResult): Promise<AssessmentResult> { return this.provider.upsert<AssessmentResult>(this.collection, result); }
  remove(id: string): Promise<void> { return this.provider.delete(this.collection, id); }
  clear(): Promise<void> { return this.provider.clear(this.collection); }
}