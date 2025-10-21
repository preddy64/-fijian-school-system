import { LocalDataProvider } from './local-data.provider';
import { LocalStoreService } from './local-store.service';

interface TestEntity { id?: string; name: string; type?: string; }

describe('LocalDataProvider', () => {
  let provider: LocalDataProvider;
  let store: LocalStoreService;
  const collection = 'testEntities';

  beforeEach(() => {
    localStorage.clear();
    store = new LocalStoreService();
    provider = new LocalDataProvider(store);
  });

  it('creates and lists entities', async () => {
    await provider.upsert<TestEntity>(collection, { name: 'A' });
    await provider.upsert<TestEntity>(collection, { name: 'B' });
    const list = await provider.list<TestEntity>(collection);
    expect(list.length).toBe(2);
    expect(list.map(e => e.name)).toContain('A');
  });

  it('filters list by options.filter', async () => {
    await provider.upsert<TestEntity>(collection, { name: 'Alpha', type: 'x' });
    await provider.upsert<TestEntity>(collection, { name: 'Beta', type: 'y' });
    const filtered = await provider.list<TestEntity>(collection, { filter: { type: 'x' } });
    expect(filtered.length).toBe(1);
    expect(filtered[0].name).toBe('Alpha');
  });

  it('getById returns entity', async () => {
    const saved = await provider.upsert<TestEntity>(collection, { name: 'Find' });
    const found = await provider.getById<TestEntity>(collection, saved.id!);
    expect(found).toBeTruthy();
    expect(found!.name).toBe('Find');
  });

  it('delete removes entity', async () => {
    const a = await provider.upsert<TestEntity>(collection, { name: 'A' });
    const b = await provider.upsert<TestEntity>(collection, { name: 'B' });
    await provider.delete(collection, a.id!);
    const list = await provider.list<TestEntity>(collection);
    expect(list.length).toBe(1);
    expect(list[0].id).toBe(b.id);
  });

  it('clear removes all entities', async () => {
    await provider.upsert<TestEntity>(collection, { name: 'X' });
    await provider.clear(collection);
    const list = await provider.list<TestEntity>(collection);
    expect(list.length).toBe(0);
  });
});
