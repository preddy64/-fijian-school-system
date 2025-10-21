import { Component, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DataExportService } from '../../services/data-export.service';
import { School, AssessmentTemplate, AssessmentResult } from '../../models/domain.models';
import { SchoolRepository } from '../../services/school.repository';
import { AssessmentTemplateRepository } from '../../services/assessment-template.repository';
import { AssessmentResultRepository } from '../../services/assessment-result.repository';

@Component({
  selector: 'app-assessment-outcomes',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './assessment-outcomes.html',
  styleUrl: './assessment-outcomes.scss'
})
export class AssessmentOutcomesComponent {
  schools = signal<School[]>([]);
  templates = signal<AssessmentTemplate[]>([]);
  results = signal<AssessmentResult[]>([]);
  selectedSchoolId = signal<string>('');
  selectedTemplateId = signal<string>('');
  editing = signal<AssessmentResult | null>(null);

  templatesForSchool = computed(() => this.templates().filter(t => t.schoolId === this.selectedSchoolId()));
  resultsForTemplate = computed(() => this.results().filter(r => r.templateId === this.selectedTemplateId()));

  constructor(private schoolsRepo: SchoolRepository, private templatesRepo: AssessmentTemplateRepository, private resultsRepo: AssessmentResultRepository, private exporter: DataExportService) { this.refresh(); }

  async refresh() {
    this.schools.set(await this.schoolsRepo.list());
    this.templates.set(await this.templatesRepo.list());
    this.results.set(await this.resultsRepo.list());
    if (!this.selectedSchoolId() && this.schools().length) this.selectedSchoolId.set(this.schools()[0].id!);
    if (!this.selectedTemplateId() && this.templatesForSchool().length) this.selectedTemplateId.set(this.templatesForSchool()[0].id!);
  }

  startAdd() {
    const tid = this.selectedTemplateId(); if (!tid) return;
    const tpl = this.templates().find(t => t.id === tid); if (!tpl) return;
    this.editing.set({ templateId: tid, studentName: '', date: new Date().toISOString().slice(0,10), domainResults: tpl.domains.map(d => ({ domainId: d.id!, criterionScores: d.criteria.map(c => ({ criterionId: c.id!, score: 0, comment: '' })) })) });
  }
  edit(r: AssessmentResult) { this.editing.set(JSON.parse(JSON.stringify(r))); }
  cancel() { this.editing.set(null); }
  async save() {
    const r = this.editing(); if (!r) return;
    if (!r.studentName.trim()) return;
    await this.resultsRepo.save(r); this.editing.set(null); this.refresh();
  }
  async delete(r: AssessmentResult) {
    if (!r.id) return; if (!confirm('Delete assessment result?')) return;
    await this.resultsRepo.remove(r.id); this.refresh();
  }

  domainName(domainId: string, templateId: string): string {
    const tpl = this.templates().find(t => t.id === templateId);
    const dom = tpl?.domains.find(d => d.id === domainId);
    return dom ? dom.name : '';
  }
  criterionLabel(domainId: string, criterionId: string, templateId: string): string {
    const tpl = this.templates().find(t => t.id === templateId);
    const dom = tpl?.domains.find(d => d.id === domainId);
    const crit = dom?.criteria.find(c => c.id === criterionId);
    return crit ? crit.label : '';
  }

  printView() { window.print(); }

  exportCsv() {
    const rows = this.resultsForTemplate();
    const csv = this.exporter.exportFilteredCsv(rows);
    if (!csv) { alert('No data to export.'); return; }
    const blob = new Blob([csv], { type: 'text/csv' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    const base = this.selectedTemplateId() ? `assessment-results_${this.selectedTemplateId()}` : 'assessment-results';
    a.download = `${base}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
  }
}
