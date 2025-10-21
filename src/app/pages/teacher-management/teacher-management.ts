import { Component, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DataExportService } from '../../services/data-export.service';
import { School, Teacher, Region } from '../../models/domain.models';
import { SchoolRepository } from '../../services/school.repository';
import { TeacherRepository } from '../../services/teacher.repository';
import { RegionRepository } from '../../services/region.repository';

@Component({
  selector: 'app-teacher-management',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './teacher-management.html',
  styleUrl: './teacher-management.scss'
})
export class TeacherManagementComponent {
  schools = signal<School[]>([]);
  teachers = signal<Teacher[]>([]);
  regions = signal<Region[]>([]);
  filterSchoolId = signal<string>('');
  editing = signal<Teacher | null>(null);

  filteredTeachers = computed(() => {
    const sid = this.filterSchoolId();
    return sid ? this.teachers().filter(t => t.schoolId === sid) : this.teachers();
  });

  constructor(private schoolsRepo: SchoolRepository, private teachersRepo: TeacherRepository, private regionsRepo: RegionRepository, private exporter: DataExportService) {
    this.refresh();
  }

  async refresh() {
    this.schools.set(await this.schoolsRepo.list());
    this.teachers.set(await this.teachersRepo.list());
    this.regions.set(await this.regionsRepo.list());
    if (!this.filterSchoolId() && this.schools().length) this.filterSchoolId.set(this.schools()[0].id!);
  }

  startAdd() {
    const sid = this.filterSchoolId() || this.schools()[0]?.id || '';
    const school = this.schools().find(s => s.id === sid);
    this.editing.set({ schoolId: sid, name: '', subjectSpecialty: '', salaryPaidByGovt: school?.type === 'govt' || false, receivesTeacherGrant: school?.type === 'private' || false });
  }

  edit(t: Teacher) { this.editing.set({ ...t }); }
  cancel() { this.editing.set(null); }

  async save() {
    const t = this.editing();
    if (!t) return; if (!t.name.trim() || !t.schoolId) return;
    const saved = await this.teachersRepo.save(t);
    // Add teacher id to school list if new
    if (!t.id || t.id === saved.id) {
      const school = this.schools().find(s => s.id === saved.schoolId);
      if (school) {
        school.teacherIds = school.teacherIds || [];
        if (!school.teacherIds.includes(saved.id!)) school.teacherIds.push(saved.id!);
        await this.schoolsRepo.save(school);
      }
    }
    this.editing.set(null);
    this.refresh();
  }

  async delete(t: Teacher) {
    if (!t.id) return;
    if (!confirm('Delete teacher?')) return;
    await this.teachersRepo.remove(t.id);
    const school = this.schools().find(s => s.id === t.schoolId);
    if (school && school.teacherIds) {
      school.teacherIds = school.teacherIds.filter(id => id !== t.id);
      await this.schoolsRepo.save(school);
    }
    this.refresh();
  }

  onSchoolChange() {
    const school = this.schools().find(s => s.id === this.editing()?.schoolId);
    if (school && this.editing()) {
      this.editing()!.salaryPaidByGovt = school.type === 'govt';
      this.editing()!.receivesTeacherGrant = school.type === 'private';
    }
  }

  schoolName(id: string): string { const s = this.schools().find(s => s.id === id); return s ? s.name : '—'; }

  exportCsv() {
    const rows = this.filteredTeachers();
    const csv = this.exporter.exportFilteredCsv(rows);
    if (!csv) { alert('No data to export.'); return; }
    const blob = new Blob([csv], { type: 'text/csv' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = this.filterSchoolId() ? `teachers_${this.filterSchoolId()}.csv` : 'teachers.csv';
    a.click();
    URL.revokeObjectURL(a.href);
  }
}
