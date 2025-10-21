import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { lastValueFrom } from 'rxjs';
import { DataProvider, QueryOptions } from './data-provider.types';
import { API_BASE_URL } from './api-base.token';

@Injectable({ providedIn: 'root' })
export class HttpDataProvider implements DataProvider {
  private http = inject(HttpClient);
  private base = inject(API_BASE_URL);

  private collectionPath(collection: string): string {
    // Map collection keys to endpoint segments (camelCase -> kebab or custom)
    switch (collection) {
      case 'committeeMembers': return 'committee-members';
      case 'curriculumItems': return 'curriculum';
      case 'teachingScheduleEntries': return 'schedule';
      case 'lessonPlans': return 'lesson-plans';
      case 'assessmentTemplates': return 'assessment-templates';
      case 'assessmentResults': return 'assessment-results';
      default: return collection; // regions, schools, teachers already match
    }
  }

  private url(collection: string): string { return `${this.base}/${this.collectionPath(collection)}`; }

  async list<T extends Record<string, any>>(collection: string, opts?: QueryOptions): Promise<T[]> {
    let params = new HttpParams();
    if (opts?.filter) {
      Object.entries(opts.filter).forEach(([k, v]) => {
        if (v !== undefined && v !== null && v !== '') params = params.set(k, String(v));
      });
    }
  return lastValueFrom(this.http.get<T[]>(this.url(collection), { params }));
  }

  async getById<T extends Record<string, any>>(collection: string, id: string): Promise<T | undefined> {
  return lastValueFrom(this.http.get<T>(`${this.url(collection)}/${id}`));
  }

  async upsert<T extends { id?: string } & Record<string, any>>(collection: string, entity: T): Promise<T> {
    if (entity.id) {
      return lastValueFrom(this.http.put<T>(`${this.url(collection)}/${entity.id}`, entity));
    }
    return lastValueFrom(this.http.post<T>(this.url(collection), entity));
  }

  async delete(collection: string, id: string): Promise<void> {
  await lastValueFrom(this.http.delete<void>(`${this.url(collection)}/${id}`));
  }

  async clear(collection: string): Promise<void> {
    // If backend lacks bulk clear, fetch list then delete sequentially.
    const items = await this.list<any>(collection);
    for (const item of items) {
      if (item.id) await this.delete(collection, item.id);
    }
  }
}
