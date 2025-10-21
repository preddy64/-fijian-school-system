import { Injectable, inject } from '@angular/core';
import { DATA_PROVIDER } from './data-provider.token';
import { DataProvider } from './data-provider.types';
import { AssessmentTemplate } from '../models/domain.models';

@Injectable({ providedIn: 'root' })
export class AssessmentTemplateRepository {
  private provider: DataProvider = inject(DATA_PROVIDER);
  private collection = 'assessmentTemplates';
  list(): Promise<AssessmentTemplate[]> { return this.provider.list<AssessmentTemplate>(this.collection); }
  get(id: string): Promise<AssessmentTemplate | undefined> { return this.provider.getById<AssessmentTemplate>(this.collection, id); }
  save(template: AssessmentTemplate): Promise<AssessmentTemplate> { return this.provider.upsert<AssessmentTemplate>(this.collection, template); }
  remove(id: string): Promise<void> { return this.provider.delete(this.collection, id); }
  clear(): Promise<void> { return this.provider.clear(this.collection); }
}
