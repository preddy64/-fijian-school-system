import { Component, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DataExportService } from '../../services/data-export.service';
import { School, TeachingScheduleEntry, LessonPlan, CurriculumItem } from '../../models/domain.models';
import { SchoolRepository } from '../../services/school.repository';
import { ScheduleRepository } from '../../services/schedule.repository';
import { LessonPlanRepository } from '../../services/lesson-plan.repository';
import { CurriculumRepository } from '../../services/curriculum.repository';

@Component({
  selector: 'app-lesson-plans',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './lesson-plans.html',
  styleUrl: './lesson-plans.scss'
})
export class LessonPlansComponent {
  schools = signal<School[]>([]);
  schedule = signal<TeachingScheduleEntry[]>([]);
  lessons = signal<LessonPlan[]>([]);
  curriculum = signal<CurriculumItem[]>([]);
  selectedSchoolId = signal<string>('');
  filterGrade = signal<string>('');
  editing = signal<LessonPlan | null>(null);

  grades = computed(() => {
    const sid = this.selectedSchoolId();
    return Array.from(new Set(this.schedule().filter(e => e.schoolId === sid).map(e => e.grade))).sort();
  });

  filteredLessons = computed(() => {
    const sid = this.selectedSchoolId();
    const grade = this.filterGrade();
    return this.lessons().filter(l => l.schoolId === sid && (!grade || l.grade === grade));
  });

  scheduleForGrade = computed(() => {
    const sid = this.selectedSchoolId();
    const grade = this.filterGrade();
    return this.schedule().filter(e => e.schoolId === sid && (!grade || e.grade === grade));
  });

  constructor(private schoolsRepo: SchoolRepository, private scheduleRepo: ScheduleRepository, private lessonsRepo: LessonPlanRepository, private curriculumRepo: CurriculumRepository, private exporter: DataExportService) { this.refresh(); }

  async refresh() {
    this.schools.set(await this.schoolsRepo.list());
    this.schedule.set(await this.scheduleRepo.list());
    this.lessons.set(await this.lessonsRepo.list());
    this.curriculum.set(await this.curriculumRepo.list());
    if (!this.selectedSchoolId() && this.schools().length) this.selectedSchoolId.set(this.schools()[0].id!);
  }

  startAdd() {
    const sid = this.selectedSchoolId(); if (!sid) return;
    this.editing.set({ schoolId: sid, grade: this.filterGrade() || '', scheduleEntryId: '', title: '', objectives: '', activities: '', assessmentStrategy: '', resources: '', reflections: '' });
  }
  edit(l: LessonPlan) { this.editing.set({ ...l }); }
  cancel() { this.editing.set(null); }
  async save() {
    const l = this.editing(); if (!l) return;
    if (!l.title.trim() || !l.grade.trim()) return;
    await this.lessonsRepo.save(l); this.editing.set(null); this.refresh();
  }
  async delete(l: LessonPlan) {
    if (!l.id) return; if (!confirm('Delete lesson plan?')) return;
    await this.lessonsRepo.remove(l.id); this.refresh();
  }

  scheduleFocus(id: string): string {
    const s = this.schedule().find(e => e.id === id);
    return s ? s.focus : '—';
  }

  printView() { window.print(); }

  exportCsv() {
    const rows = this.filteredLessons();
    const csv = this.exporter.exportFilteredCsv(rows);
    if (!csv) { alert('No data to export.'); return; }
    const blob = new Blob([csv], { type: 'text/csv' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    const base = this.selectedSchoolId() ? `lessons_${this.selectedSchoolId()}` : 'lesson-plans';
    a.download = this.filterGrade() ? `${base}_grade_${this.filterGrade()}.csv` : `${base}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
  }
}
