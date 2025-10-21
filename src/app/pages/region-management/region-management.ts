import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DataExportService } from '../../services/data-export.service';
import { Region } from '../../models/domain.models';
import { RegionRepository } from '../../services/region.repository';

@Component({
  selector: 'app-region-management',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './region-management.html',
  styleUrl: './region-management.scss'
})
export class RegionManagementComponent {
  private readonly key = 'regions';
  regions = signal<Region[]>([]);
  editing = signal<Region | null>(null);
  newName = '';

  constructor(private regionsRepo: RegionRepository, private exporter: DataExportService) {
    this.refresh();
  }

  async refresh() {
    const data = await this.regionsRepo.list();
    this.regions.set(data);
  }

  startAdd() {
    this.editing.set({ name: '', schoolIds: [] });
  }

  edit(region: Region) {
    this.editing.set({ ...region });
  }

  cancel() {
    this.editing.set(null);
  }

  save() {
    const r = this.editing();
    if (!r) return;
    if (!r.name.trim()) return;
    this.regionsRepo.save(r).then(() => {
      this.editing.set(null);
      this.refresh();
    });
  }

  delete(region: Region) {
    if (!region.id) return;
    if (!confirm('Delete region and its school references?')) return;
    this.regionsRepo.remove(region.id).then(() => this.refresh());
  }

  exportCsv() {
    const rows = this.regions();
    const csv = this.exporter.exportFilteredCsv(rows);
    if (!csv) { alert('No data to export.'); return; }
    const blob = new Blob([csv], { type: 'text/csv' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'regions.csv';
    a.click();
    URL.revokeObjectURL(a.href);
  }
}
