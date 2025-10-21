import { Injectable, inject } from '@angular/core';
import { DATA_PROVIDER } from './data-provider.token';
import { DataProvider } from './data-provider.types';
import { Region } from '../models/domain.models';

@Injectable({ providedIn: 'root' })
export class RegionRepository {
  private provider: DataProvider = inject(DATA_PROVIDER);
  private collection = 'regions';

  list(): Promise<Region[]> { return this.provider.list<Region>(this.collection); }
  get(id: string): Promise<Region | undefined> { return this.provider.getById<Region>(this.collection, id); }
  save(region: Region): Promise<Region> { return this.provider.upsert<Region>(this.collection, region); }
  remove(id: string): Promise<void> { return this.provider.delete(this.collection, id); }
  clear(): Promise<void> { return this.provider.clear(this.collection); }
}