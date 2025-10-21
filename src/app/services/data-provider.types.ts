// Generic asynchronous data provider abstraction.
// Methods return Promises to allow swapping localStorage with HTTP seamlessly.

export interface QueryOptions { filter?: Record<string, any>; }

export interface DataProvider {
  list<T extends Record<string, any>>(collection: string, opts?: QueryOptions): Promise<T[]>;
  getById<T extends Record<string, any>>(collection: string, id: string): Promise<T | undefined>;
  upsert<T extends { id?: string } & Record<string, any>>(collection: string, entity: T): Promise<T>;
  delete(collection: string, id: string): Promise<void>;
  clear(collection: string): Promise<void>;
}