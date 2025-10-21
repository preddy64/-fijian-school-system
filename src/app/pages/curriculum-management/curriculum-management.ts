import { Component, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DataExportService } from '../../services/data-export.service';
import { School, CurriculumItem } from '../../models/domain.models';
import { SchoolRepository } from '../../services/school.repository';
import { CurriculumRepository } from '../../services/curriculum.repository';

@Component({
  selector: 'app-curriculum-management',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './curriculum-management.html',
  styleUrl: './curriculum-management.scss'
})
export class CurriculumManagementComponent {
  schools = signal<School[]>([]);
  items = signal<CurriculumItem[]>([]);
  selectedSchoolId = signal<string>('');
  filterGrade = signal<string>('');
  editing = signal<CurriculumItem | null>(null);

  filteredItems = computed(() => {
    const sid = this.selectedSchoolId();
    const grade = this.filterGrade();
    return this.items().filter(i => i.schoolId === sid && (!grade || i.grade === grade));
  });

  grades = computed(() => {
    const sid = this.selectedSchoolId();
    const list = this.items().filter(i => i.schoolId === sid).map(i => i.grade);
    return Array.from(new Set(list)).sort();
  });

  constructor(private schoolsRepo: SchoolRepository, private curriculumRepo: CurriculumRepository, private exporter: DataExportService) { this.refresh(); }

  async refresh() {
    this.schools.set(await this.schoolsRepo.list());
    this.items.set(await this.curriculumRepo.list());
    if (!this.selectedSchoolId() && this.schools().length) this.selectedSchoolId.set(this.schools()[0].id!);
  }

  startAdd() {
    const sid = this.selectedSchoolId(); if (!sid) return;
    this.editing.set({ schoolId: sid, grade: '', subject: '', topic: '', objectives: '', resources: '' });
  }
  edit(item: CurriculumItem) { this.editing.set({ ...item }); }
  cancel() { this.editing.set(null); }
  async save() {
    const i = this.editing(); if (!i) return;
    if (!i.grade.trim() || !i.subject.trim() || !i.topic.trim()) return;
    await this.curriculumRepo.save(i);
    this.editing.set(null); this.refresh();
  }
  async delete(item: CurriculumItem) {
    if (!item.id) return; if (!confirm('Delete curriculum item?')) return;
    await this.curriculumRepo.remove(item.id); this.refresh();
  }

  exportCsv() {
    const rows = this.filteredItems();
    const csv = this.exporter.exportFilteredCsv(rows);
    if (!csv) { alert('No data to export.'); return; }
    const blob = new Blob([csv], { type: 'text/csv' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    const base = this.selectedSchoolId() ? `curriculum_${this.selectedSchoolId()}` : 'curriculum-items';
    a.download = this.filterGrade() ? `${base}_grade_${this.filterGrade()}.csv` : `${base}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
  }
}
