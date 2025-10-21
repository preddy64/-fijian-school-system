import { Injectable, inject } from '@angular/core';
import { DATA_PROVIDER } from './data-provider.token';
import { DataProvider } from './data-provider.types';
import { CurriculumItem } from '../models/domain.models';

@Injectable({ providedIn: 'root' })
export class CurriculumRepository {
    private provider: DataProvider = inject(DATA_PROVIDER);
    private collection = 'curriculumItems';
    
    list(): Promise<CurriculumItem[]> { 
        return this.provider.list<CurriculumItem>(this.collection); 
    }
    
    get(id: string): Promise<CurriculumItem | undefined> { 
        return this.provider.getById<CurriculumItem>(this.collection, id); 
    }
    
    save(item: CurriculumItem): Promise<CurriculumItem> { 
        return this.provider.upsert<CurriculumItem>(this.collection, item); 
    }
    
    remove(id: string): Promise<void> { 
        return this.provider.delete(this.collection, id); 
    }
    
    clear(): Promise<void> { 
        return this.provider.clear(this.collection); 
    }
}
