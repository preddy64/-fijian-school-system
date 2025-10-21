import { Component, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LocalStoreService } from '../../services/local-store.service';
import { School, Teacher, AssessmentResult } from '../../models/domain.models';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss'
})
export class DashboardComponent {
  schools = signal<School[]>([]);
  teachers = signal<Teacher[]>([]);
  results = signal<AssessmentResult[]>([]);
  govtPerStudent = 150; // mirror calculator default
  privateTeacherGrant = 1200; // mirror calculator default

  totals = computed(() => {
    const schools = this.schools();
    const teachers = this.teachers();
    const results = this.results();
    const govtSchools = schools.filter(s => s.type === 'govt');
    const privateSchools = schools.filter(s => s.type === 'private');
    const govtGrant = govtSchools.reduce((sum, s) => sum + s.studentCount * this.govtPerStudent, 0);
    const privateTeacherCount = teachers.filter(t => t.receivesTeacherGrant).length;
    const privateTeacherGrants = privateTeacherCount * this.privateTeacherGrant;
    const avgCriteriaScore = (() => {
      const scores: number[] = [];
      results.forEach(r => r.domainResults.forEach(d => d.criterionScores.forEach(c => scores.push(c.score))));
      return scores.length ? (scores.reduce((a,b)=>a+b,0)/scores.length) : 0;
    })();
    return {
      schoolCount: schools.length,
      govtSchools: govtSchools.length,
      privateSchools: privateSchools.length,
      teacherCount: teachers.length,
      govtGrant,
      privateTeacherGrants,
      assessmentCount: results.length,
      avgCriteriaScore: Number(avgCriteriaScore.toFixed(2))
    };
  });

  constructor(private store: LocalStoreService) { this.load(); }
  load() {
    this.schools.set(this.store.list<School>('schools'));
    this.teachers.set(this.store.list<Teacher>('teachers'));
    this.results.set(this.store.list<AssessmentResult>('assessmentResults'));
  }
}
