import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

interface StudentAssessmentRow {
  id: string;
  name: string;
  grade: string;
  ratings: { [category: string]: number }; // 0-4 scale
  notes: { [category: string]: string };
  overall?: number; // computed
}

interface Category {
  key: string;
  label: string;
  description: string;
}

@Component({
  selector: 'app-class-assessment',
  imports: [CommonModule, FormsModule],
  templateUrl: './class-assessment.html',
  styleUrl: './class-assessment.scss'
})
export class ClassAssessment {
  // Configuration
  categories: Category[] = [
    { key: 'reading', label: 'Reading', description: 'Decoding, fluency & comprehension' },
    { key: 'writing', label: 'Writing', description: 'Structure, grammar, clarity' },
    { key: 'math', label: 'Math', description: 'Numeracy & problem solving' },
    { key: 'science', label: 'Science', description: 'Inquiry & scientific thinking' },
    { key: 'participation', label: 'Participation', description: 'Engagement & contribution' },
    { key: 'behavior', label: 'Behavior', description: 'Self-regulation & conduct' },
    { key: 'collaboration', label: 'Collaboration', description: 'Teamwork & cooperation' },
    { key: 'creativity', label: 'Creativity', description: 'Originality & innovation' }
  ];

  ratingLabels = ['Not Observed', 'Emerging', 'Developing', 'Proficient', 'Advanced'];
  ratingColors = ['#9e9e9e', '#ff9800', '#2196F3', '#4CAF50', '#9C27B0'];

  // Sample data
  students: StudentAssessmentRow[] = [
    'Aiden Smith','Bella Johnson','Carlos Martinez','Diana Lee','Ethan Brown','Fatima Khan','Grace Wilson','Henry Clark','Isabella Davis','Jack Miller','Kara Nguyen','Liam Anderson','Maya Patel','Noah Thompson','Olivia Garcia'
  ].map((name, idx) => ({
    id: 'S' + (idx + 1).toString().padStart(3,'0'),
    name,
    grade: 'Grade 5',
    ratings: this.initRatings(),
    notes: this.initNotes()
  }));

  term: string = 'First Term';
  academicYear: string = '2024-2025';
  assessor: string = '';
  lastSavedAt: Date | null = null;
  filterText: string = '';
  showDescriptions: boolean = false;

  private initRatings(): { [k: string]: number } {
    const obj: { [k: string]: number } = {};
    this.categories.forEach(c => obj[c.key] = 0);
    return obj;
  }

  private initNotes(): { [k: string]: string } {
    const obj: { [k: string]: string } = {};
    this.categories.forEach(c => obj[c.key] = '');
    return obj;
  }

  setRating(student: StudentAssessmentRow, category: string, value: number) {
    student.ratings[category] = value;
    student.overall = this.computeStudentAverage(student);
  }

  computeStudentAverage(student: StudentAssessmentRow): number {
    const vals = Object.values(student.ratings).filter(v => v > 0);
    if (!vals.length) return 0;
    return +(vals.reduce((a,b)=>a+b,0) / vals.length).toFixed(2);
  }

  categoryAverage(category: string): number {
    const vals: number[] = [];
    this.students.forEach(s => { const v = s.ratings[category]; if (v > 0) vals.push(v); });
    if (!vals.length) return 0;
    return +(vals.reduce((a,b)=>a+b,0) / vals.length).toFixed(2);
  }

  overallClassAverage(): number {
    const vals: number[] = [];
    this.students.forEach(s => Object.values(s.ratings).forEach(v => { if (v>0) vals.push(v); }));
    if (!vals.length) return 0;
    return +(vals.reduce((a,b)=>a+b,0) / vals.length).toFixed(2);
  }

  completionPercent(student: StudentAssessmentRow): number {
    const total = this.categories.length;
    const filled = Object.values(student.ratings).filter(v=>v>0).length;
    return Math.round((filled/total)*100);
  }

  classCompletionPercent(): number {
    const totalCells = this.categories.length * this.students.length;
    const filled = this.students.reduce((acc,s)=> acc + Object.values(s.ratings).filter(v=>v>0).length,0);
    return Math.round((filled/totalCells)*100);
  }

  ratingLabel(value: number): string { return this.ratingLabels[value] || '—'; }
  ratingColor(value: number): string { return this.ratingColors[value] || '#ccc'; }

  addStudent() {
    const name = prompt('Enter new student name');
    if (!name) return;
    const newStudent: StudentAssessmentRow = {
      id: 'S' + (this.students.length + 1).toString().padStart(3,'0'),
      name,
      grade: 'Grade 5',
      ratings: this.initRatings(),
      notes: this.initNotes()
    };
    this.students.push(newStudent);
  }

  reset() {
    if (!confirm('Reset all ratings and notes?')) return;
    this.students.forEach(s => { s.ratings = this.initRatings(); s.notes = this.initNotes(); s.overall = 0; });
    this.lastSavedAt = null;
  }

  exportCSV() {
    const headers = ['ID','Name','Grade',...this.categories.map(c=>c.label),'Overall'];
    const rows = this.students.map(s => {
      const ratings = this.categories.map(c => s.ratings[c.key] || 0);
      return [s.id, s.name, s.grade, ...ratings, this.computeStudentAverage(s)];
    });
    const csv = [headers.join(','), ...rows.map(r=>r.map(v=>`"${v}"`).join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'class_assessment.csv';
    a.click();
    URL.revokeObjectURL(url);
  }

  exportJSON() {
    const data = {
      term: this.term,
      academicYear: this.academicYear,
      assessor: this.assessor,
      generatedAt: new Date().toISOString(),
      categories: this.categories,
      students: this.students.map(s => ({
        ...s,
        overall: this.computeStudentAverage(s)
      }))
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'class_assessment.json';
    a.click();
    URL.revokeObjectURL(url);
  }

  saveDraft() {
    // Demo: store in localStorage (would be backend in production)
    const draft = {
      term: this.term,
      academicYear: this.academicYear,
      assessor: this.assessor,
      students: this.students,
      timestamp: new Date().toISOString()
    };
    localStorage.setItem('classAssessmentDraft', JSON.stringify(draft));
    this.lastSavedAt = new Date();
  }

  loadDraft() {
    const raw = localStorage.getItem('classAssessmentDraft');
    if (!raw) { alert('No draft saved.'); return; }
    try {
      const draft = JSON.parse(raw);
      this.term = draft.term || this.term;
      this.academicYear = draft.academicYear || this.academicYear;
      this.assessor = draft.assessor || '';
      if (draft.students) this.students = draft.students;
      this.lastSavedAt = draft.timestamp ? new Date(draft.timestamp) : null;
    } catch {
      alert('Failed to load draft');
    }
  }

  printPage() { window.print(); }

  filteredStudents(): StudentAssessmentRow[] {
    const ft = this.filterText.trim().toLowerCase();
    if (!ft) return this.students;
    return this.students.filter(s => s.name.toLowerCase().includes(ft) || s.id.toLowerCase().includes(ft));
  }
}
