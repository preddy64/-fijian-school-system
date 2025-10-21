import { Component, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DataExportService } from '../../services/data-export.service';
import { Region, School, SchoolType } from '../../models/domain.models';
import { RegionRepository } from '../../services/region.repository';
import { SchoolRepository } from '../../services/school.repository';

@Component({
  selector: 'app-school-management',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './school-management.html',
  styleUrl: './school-management.scss'
})
export class SchoolManagementComponent {
  regions = signal<Region[]>([]);
  schools = signal<School[]>([]);
  editing = signal<School | null>(null);
  filterRegion = signal<string>('');

  filteredSchools = computed(() => {
    const regionId = this.filterRegion();
    const list = this.schools();
    return regionId ? list.filter(s => s.regionId === regionId) : list;
  });

  constructor(private regionsRepo: RegionRepository, private schoolsRepo: SchoolRepository, private exporter: DataExportService) {
    this.refresh();
  }

  async refresh() {
    this.regions.set(await this.regionsRepo.list());
    this.schools.set(await this.schoolsRepo.list());
  }

  startAdd() {
    this.editing.set({ name: '', regionId: this.filterRegion() || (this.regions()[0]?.id || ''), type: 'govt', studentCount: 0 });
  }

  edit(school: School) {
    this.editing.set({ ...school });
  }

  cancel() { this.editing.set(null); }

  async save() {
    const s = this.editing();
    if (!s) return;
    if (!s.name.trim() || !s.regionId) return;
    // Update region's schoolIds if new
    const isNew = !s.id;
    const saved = await this.schoolsRepo.save(s);
    if (isNew) {
      const region = this.regions().find(r => r.id === saved.regionId);
      if (region) { region.schoolIds.push(saved.id!); await this.regionsRepo.save(region); }
    }
    this.editing.set(null);
    this.refresh();
  }

  async delete(school: School) {
    if (!school.id) return;
    if (!confirm('Delete school?')) return;
    await this.schoolsRepo.remove(school.id);
    const region = this.regions().find(r => r.id === school.regionId);
    if (region) {
      region.schoolIds = region.schoolIds.filter(id => id !== school.id);
      await this.regionsRepo.save(region);
    }
    this.refresh();
  }

  changeType(s: School, type: SchoolType) { s.type = type; }

  regionName(id: string): string {
    const r = this.regions().find(r => r.id === id);
    return r ? r.name : '—';
  }

  exportCsv() {
    const rows = this.filteredSchools();
    const csv = this.exporter.exportFilteredCsv(rows);
    if (!csv) { alert('No data to export.'); return; }
    const blob = new Blob([csv], { type: 'text/csv' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = this.filterRegion() ? `schools_region_${this.filterRegion()}.csv` : 'schools.csv';
    a.click();
    URL.revokeObjectURL(a.href);
  }
}
