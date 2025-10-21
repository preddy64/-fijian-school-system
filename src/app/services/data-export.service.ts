import { Injectable } from '@angular/core';
import { LocalStoreService } from './local-store.service';

// Service to export/import localStorage-backed entities with robust CSV escaping.
// CSV rules implemented: wrap all fields in quotes; escape internal quotes by doubling; preserve newlines; convert objects/arrays to JSON string.

@Injectable({ providedIn: 'root' })
export class DataExportService {
  constructor(private store: LocalStoreService) {}

  // Keys to include in full export
  private keys = [
    'regions','schools','committeeMembers','teachers','curriculumItems','teachingScheduleEntries','lessonPlans','assessmentTemplates','assessmentResults'
  ];

  exportAllAsJson(): string {
    const payload: Record<string, any[]> = {};
    this.keys.forEach(k => payload[k] = this.store.list<any>(k));
    return JSON.stringify(payload, null, 2);
  }

  /** Export all rows for a given key as CSV */
  exportCsv(key: string): string {
    return this.rowsToCsv(this.store.list<any>(key));
  }

  /** Export a provided filtered subset as CSV (caller supplies rows). */
  exportFilteredCsv(rows: any[]): string {
    return this.rowsToCsv(rows);
  }

  private rowsToCsv(rows: any[]): string {
    if (!rows.length) return '';
    const headers = Array.from(new Set(rows.flatMap(r => Object.keys(r))));
    const esc = (v: any) => {
      if (v === null || v === undefined) return '""';
      let s: string;
      if (typeof v === 'object') {
        try { s = JSON.stringify(v); } catch { s = String(v); }
      } else {
        s = String(v);
      }
      s = s.replace(/"/g, '""');
      return `"${s}"`;
    };
    const lines = [headers.map(h => `"${h.replace(/"/g,'""')}"`).join(',')];
    for (const r of rows) {
      lines.push(headers.map(h => esc(r[h])).join(','));
    }
    return lines.join('\n');
  }

  importAllJson(jsonText: string): { success: boolean; errors: string[] } {
    const errors: string[] = [];
    try {
      const data = JSON.parse(jsonText);
      if (typeof data !== 'object' || Array.isArray(data)) {
        return { success: false, errors: ['Root must be an object.'] };
      }
      this.keys.forEach(k => {
        if (Array.isArray(data[k])) {
          // overwrite collection
          localStorage.setItem(k, JSON.stringify(data[k]));
        }
      });
      return { success: true, errors };
    } catch (e: any) {
      errors.push(e.message || 'Unknown parse error');
      return { success: false, errors };
    }
  }
}
