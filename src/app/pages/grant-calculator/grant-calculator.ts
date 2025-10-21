import { Component, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { LocalStoreService } from '../../services/local-store.service';
import { School, Teacher } from '../../models/domain.models';

@Component({
  selector: 'app-grant-calculator',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './grant-calculator.html',
  styleUrl: './grant-calculator.scss'
})
export class GrantCalculatorComponent {
  private schoolKey = 'schools';
  private teacherKey = 'teachers';
  schools = signal<School[]>([]);
  teachers = signal<Teacher[]>([]);
  govtPerStudentAmount = signal<number>(150); // Example baseline
  privateTeacherGrantAmount = signal<number>(1200); // Annual grant per teacher for private schools
  selectedSchoolId = signal<string>('');

  selectedSchool = computed(() => this.schools().find(s => s.id === this.selectedSchoolId()) || null);
  schoolTeachers = computed(() => this.teachers().filter(t => t.schoolId === this.selectedSchoolId()));

  govtSchoolGrant = computed(() => {
    const s = this.selectedSchool();
    if (!s || s.type !== 'govt') return 0;
    return s.studentCount * this.govtPerStudentAmount();
  });

  privateTeacherGrantTotal = computed(() => {
    const s = this.selectedSchool();
    if (!s || s.type !== 'private') return 0;
    return this.schoolTeachers().length * this.privateTeacherGrantAmount();
  });

  constructor(private store: LocalStoreService) {
    this.load();
  }

  load() {
    this.schools.set(this.store.list<School>(this.schoolKey));
    this.teachers.set(this.store.list<Teacher>(this.teacherKey));
    if (!this.selectedSchoolId() && this.schools().length) this.selectedSchoolId.set(this.schools()[0].id!);
  }
}
