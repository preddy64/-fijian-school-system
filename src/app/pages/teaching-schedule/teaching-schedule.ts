import { Component, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DataExportService } from '../../services/data-export.service';
import { School, TeachingScheduleEntry, CurriculumItem } from '../../models/domain.models';
import { SchoolRepository } from '../../services/school.repository';
import { ScheduleRepository } from '../../services/schedule.repository';
import { CurriculumRepository } from '../../services/curriculum.repository';

@Component({
  selector: 'app-teaching-schedule',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './teaching-schedule.html',
  styleUrl: './teaching-schedule.scss'
})
export class TeachingScheduleComponent {
  schools = signal<School[]>([]);
  entries = signal<TeachingScheduleEntry[]>([]);
  curriculum = signal<CurriculumItem[]>([]);
  selectedSchoolId = signal<string>('');
  filterGrade = signal<string>('');
  editing = signal<TeachingScheduleEntry | null>(null);

  grades = computed(() => {
    const sid = this.selectedSchoolId();
    return Array.from(new Set(this.curriculum().filter(c => c.schoolId === sid).map(c => c.grade))).sort();
  });

  filteredEntries = computed(() => {
    const sid = this.selectedSchoolId();
    const grade = this.filterGrade();
    return this.entries().filter(e => e.schoolId === sid && (!grade || e.grade === grade)).sort((a,b) => a.week - b.week);
  });

  curriculumForGrade = computed(() => {
    const sid = this.selectedSchoolId();
    const grade = this.filterGrade();
    return this.curriculum().filter(c => c.schoolId === sid && (!grade || c.grade === grade));
  });

  constructor(private schoolsRepo: SchoolRepository, private scheduleRepo: ScheduleRepository, private curriculumRepo: CurriculumRepository, private exporter: DataExportService) { this.refresh(); }

  async refresh() {
    this.schools.set(await this.schoolsRepo.list());
    this.entries.set(await this.scheduleRepo.list());
    this.curriculum.set(await this.curriculumRepo.list());
    if (!this.selectedSchoolId() && this.schools().length) this.selectedSchoolId.set(this.schools()[0].id!);
  }

  startAdd() {
    const sid = this.selectedSchoolId(); if (!sid) return;
    this.editing.set({ schoolId: sid, grade: this.filterGrade() || '', week: 1, day: 'Monday', curriculumItemId: '', focus: '' });
  }
  edit(e: TeachingScheduleEntry) { this.editing.set({ ...e }); }
  cancel() { this.editing.set(null); }
  async save() {
    const e = this.editing(); if (!e) return;
    if (!e.grade.trim() || !e.day.trim() || !e.focus.trim()) return;
    await this.scheduleRepo.save(e);
    this.editing.set(null); this.refresh();
  }
  async delete(e: TeachingScheduleEntry) {
    if (!e.id) return; if (!confirm('Delete schedule entry?')) return;
    await this.scheduleRepo.remove(e.id); this.refresh();
  }

  curriculumTopic(id?: string): string {
    if (!id) return '—';
    const c = this.curriculum().find(c => c.id === id);
    return c ? c.topic : '—';
  }

  printView() { window.print(); }

  exportCsv() {
    const rows = this.filteredEntries();
    const csv = this.exporter.exportFilteredCsv(rows);
    if (!csv) { alert('No data to export.'); return; }
    const blob = new Blob([csv], { type: 'text/csv' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    const base = this.selectedSchoolId() ? `schedule_${this.selectedSchoolId()}` : 'teaching-schedule';
    a.download = this.filterGrade() ? `${base}_grade_${this.filterGrade()}.csv` : `${base}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
  }
}
