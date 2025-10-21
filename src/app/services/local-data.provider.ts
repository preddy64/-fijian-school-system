import { Injectable } from '@angular/core';
import { DataProvider, QueryOptions } from './data-provider.types';
import { LocalStoreService } from './local-store.service';

// Wraps existing synchronous LocalStoreService in async Promise-based interface.
@Injectable({ providedIn: 'root' })
export class LocalDataProvider implements DataProvider {
  constructor(private store: LocalStoreService) {}

  async list<T extends Record<string, any>>(collection: string, opts?: QueryOptions): Promise<T[]> {
    let rows = this.store.list<T>(collection);
    if (opts?.filter) {
      rows = rows.filter(r => Object.entries(opts.filter!).every(([k,v]) => (r as any)[k] === v));
    }
    return Promise.resolve(rows);
  }
  async getById<T extends Record<string, any>>(collection: string, id: string): Promise<T | undefined> {
    return Promise.resolve(this.store.getById<T>(collection, id));
  }
  async upsert<T extends { id?: string } & Record<string, any>>(collection: string, entity: T): Promise<T> {
    return Promise.resolve(this.store.upsert<T>(collection, entity));
  }
  async delete(collection: string, id: string): Promise<void> {
    this.store.delete(collection, id); return Promise.resolve();
  }
  async clear(collection: string): Promise<void> {
    this.store.clear(collection); return Promise.resolve();
  }
}