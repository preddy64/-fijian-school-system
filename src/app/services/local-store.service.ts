import { Injectable } from '@angular/core';

// Generic local storage backed CRUD service. Each collection is stored under a key.
// Provides minimal in-memory caching; simple and synchronous for this prototype.

@Injectable({ providedIn: 'root' })
export class LocalStoreService {
  private cache: Record<string, any[]> = {};

  private readCollection<T>(key: string): T[] {
    if (this.cache[key]) return this.cache[key] as T[];
    const raw = localStorage.getItem(key);
    const data: T[] = raw ? JSON.parse(raw) : [];
    this.cache[key] = data;
    return data;
  }

  private writeCollection<T>(key: string, data: T[]): void {
    this.cache[key] = data;
    localStorage.setItem(key, JSON.stringify(data));
  }

  list<T>(key: string): T[] {
    return [...this.readCollection<T>(key)];
  }

  getById<T extends { id?: string }>(key: string, id: string): T | undefined {
    return this.readCollection<T>(key).find(i => i.id === id);
  }

  upsert<T extends { id?: string }>(key: string, item: T): T {
    const coll = this.readCollection<T>(key);
    if (!item.id) {
      item.id = `${key}_${Math.random().toString(36).slice(2, 10)}`;
      coll.push(item);
    } else {
      const idx = coll.findIndex(i => i.id === item.id);
      if (idx >= 0) coll[idx] = { ...coll[idx], ...item }; else coll.push(item);
    }
    this.writeCollection<T>(key, coll);
    return item;
  }

  delete(key: string, id: string): void {
    const coll = this.readCollection<any>(key);
    const updated = coll.filter(i => i.id !== id);
    this.writeCollection<any>(key, updated);
  }

  clear(key: string): void {
    this.writeCollection<any>(key, []);
  }
}
