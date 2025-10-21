import { TestBed } from '@angular/core/testing';
import { RegionRepository } from './region.repository';
import { LocalDataProvider } from './local-data.provider';
import { LocalStoreService } from './local-store.service';
import { DATA_PROVIDER } from './data-provider.token';
import { Region } from '../models/domain.models';

describe('RegionRepository', () => {
  let repo: RegionRepository;
  let provider: LocalDataProvider;

  beforeEach(() => {
    localStorage.removeItem('regions');
    provider = new LocalDataProvider(new LocalStoreService());
    TestBed.configureTestingModule({
      providers: [
        RegionRepository,
        { provide: DATA_PROVIDER, useValue: provider }
      ]
    });
    repo = TestBed.inject(RegionRepository);
  });

  it('saves and lists regions', async () => {
    await repo.save({ name: 'North', schoolIds: [] });
    await repo.save({ name: 'South', schoolIds: [] });
    const list = await repo.list();
    expect(list.length).toBe(2);
    expect(list.map(r => r.name)).toContain('North');
  });

  it('updates existing region', async () => {
    const r = await repo.save({ name: 'Central', schoolIds: [] });
    r.name = 'Central Updated';
    await repo.save(r);
    const found = (await repo.list()).find(x => x.id === r.id);
    expect(found!.name).toBe('Central Updated');
  });

  it('removes region', async () => {
    const a = await repo.save({ name: 'A', schoolIds: [] });
    const b = await repo.save({ name: 'B', schoolIds: [] });
    await repo.remove(a.id!);
    const list = await repo.list();
    expect(list.length).toBe(1);
    expect(list[0].id).toBe(b.id);
  });

  it('clear empties collection', async () => {
    await repo.save({ name: 'X', schoolIds: [] });
    await repo.clear();
    const list = await repo.list();
    expect(list.length).toBe(0);
  });
});
