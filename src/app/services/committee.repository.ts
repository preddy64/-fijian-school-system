import { Injectable, inject } from '@angular/core';
import { DATA_PROVIDER } from './data-provider.token';
import { DataProvider } from './data-provider.types';
import { CommitteeMember } from '../models/domain.models';

@Injectable({ providedIn: 'root' })
export class CommitteeRepository {
  private provider: DataProvider = inject(DATA_PROVIDER);
  private collection = 'committeeMembers';
  list(): Promise<CommitteeMember[]> { return this.provider.list<CommitteeMember>(this.collection); }
  get(id: string): Promise<CommitteeMember | undefined> { return this.provider.getById<CommitteeMember>(this.collection, id); }
  save(member: CommitteeMember): Promise<CommitteeMember> { return this.provider.upsert<CommitteeMember>(this.collection, member); }
  remove(id: string): Promise<void> { return this.provider.delete(this.collection, id); }
  clear(): Promise<void> { return this.provider.clear(this.collection); }
}
