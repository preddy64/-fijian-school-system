import { LocalStoreService } from './local-store.service';

describe('LocalStoreService', () => {
  let service: LocalStoreService;
  const testKey = 'testEntities';

  beforeEach(() => {
    // Clear any existing data in localStorage for a clean slate
    localStorage.removeItem(testKey);
    service = new LocalStoreService();
  });

  interface TestEntity { id?: string; name: string; value: number; }

  it('upserts a new entity and assigns an id', () => {
    const created = service.upsert<TestEntity>(testKey, { name: 'Alpha', value: 1 });
    expect(created.id).toBeTruthy();
    const all = service.list<TestEntity>(testKey);
    expect(all.length).toBe(1);
    expect(all[0].name).toBe('Alpha');
  });

  it('updates an existing entity retaining id', () => {
    const created = service.upsert<TestEntity>(testKey, { name: 'Beta', value: 2 });
    const updated = service.upsert<TestEntity>(testKey, { id: created.id, name: 'Beta Updated', value: 3 });
    expect(updated.id).toBe(created.id);
    const all = service.list<TestEntity>(testKey);
    expect(all[0].name).toBe('Beta Updated');
    expect(all[0].value).toBe(3);
  });

  it('deletes an entity', () => {
    const a = service.upsert<TestEntity>(testKey, { name: 'A', value: 1 });
    const b = service.upsert<TestEntity>(testKey, { name: 'B', value: 2 });
    service.delete(testKey, a.id!);
    const all = service.list<TestEntity>(testKey);
    expect(all.length).toBe(1);
    expect(all[0].id).toBe(b.id);
  });

  it('clears a collection', () => {
    service.upsert<TestEntity>(testKey, { name: 'X', value: 9 });
    service.clear(testKey);
    const all = service.list<TestEntity>(testKey);
    expect(all.length).toBe(0);
  });

  it('getById returns existing entity', () => {
    const created = service.upsert<TestEntity>(testKey, { name: 'FindMe', value: 7 });
    const found = service.getById<TestEntity>(testKey, created.id!);
    expect(found).toBeTruthy();
    expect(found!.name).toBe('FindMe');
  });

  it('getById returns undefined for missing id', () => {
    const found = service.getById<TestEntity>(testKey, 'missing');
    expect(found).toBeUndefined();
  });
});
