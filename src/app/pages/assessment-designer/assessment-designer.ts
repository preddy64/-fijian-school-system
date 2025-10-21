import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DataExportService } from '../../services/data-export.service';
import { School, AssessmentTemplate, AssessmentTemplateDomain } from '../../models/domain.models';
import { SchoolRepository } from '../../services/school.repository';
import { AssessmentTemplateRepository } from '../../services/assessment-template.repository';

@Component({
  selector: 'app-assessment-designer',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './assessment-designer.html',
  styleUrl: './assessment-designer.scss'
})
export class AssessmentDesignerComponent {
  schools = signal<School[]>([]);
  templates = signal<AssessmentTemplate[]>([]);
  selectedSchoolId = signal<string>('');
  editing = signal<AssessmentTemplate | null>(null);

  constructor(private schoolsRepo: SchoolRepository, private templatesRepo: AssessmentTemplateRepository, private exporter: DataExportService) { this.refresh(); }

  async refresh() {
    this.schools.set(await this.schoolsRepo.list());
    this.templates.set(await this.templatesRepo.list());
    if (!this.selectedSchoolId() && this.schools().length) this.selectedSchoolId.set(this.schools()[0].id!);
  }

  templatesForSchool() {
    return this.templates().filter(t => t.schoolId === this.selectedSchoolId());
  }

  startAdd() {
    const sid = this.selectedSchoolId(); if (!sid) return;
    this.editing.set({ schoolId: sid, name: '', grade: '', domains: [] });
  }
  edit(t: AssessmentTemplate) { this.editing.set(JSON.parse(JSON.stringify(t))); }
  cancel() { this.editing.set(null); }
  async save() {
    const t = this.editing(); if (!t) return;
    if (!t.name.trim() || !t.grade.trim() || !t.domains.length) return;
    // cleanup empty criteria
    t.domains.forEach(d => d.criteria = d.criteria.filter(c => c.label.trim()));
    await this.templatesRepo.save(t);
    this.editing.set(null); this.refresh();
  }
  async delete(t: AssessmentTemplate) {
    if (!t.id) return; if (!confirm('Delete template?')) return;
    await this.templatesRepo.remove(t.id); this.refresh();
  }

  addDomain() {
    const tpl = this.editing(); if (!tpl) return;
    const domain: AssessmentTemplateDomain = { id: `dom_${Math.random().toString(36).slice(2,8)}`, name: 'New Domain', criteria: [] };
    tpl.domains.push(domain);
  }
  removeDomain(dom: AssessmentTemplateDomain) {
    const tpl = this.editing(); if (!tpl) return;
    tpl.domains = tpl.domains.filter(d => d !== dom);
  }
  addCriterion(dom: AssessmentTemplateDomain) {
    dom.criteria.push({ id: `crit_${Math.random().toString(36).slice(2,8)}`, label: 'New Criterion', description: '' });
  }
  removeCriterion(dom: AssessmentTemplateDomain, idx: number) {
    dom.criteria.splice(idx,1);
  }

  exportCsv() {
    const rows = this.templatesForSchool();
    const csv = this.exporter.exportFilteredCsv(rows);
    if (!csv) { alert('No data to export.'); return; }
    const blob = new Blob([csv], { type: 'text/csv' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = this.selectedSchoolId() ? `assessment-templates_${this.selectedSchoolId()}.csv` : 'assessment-templates.csv';
    a.click();
    URL.revokeObjectURL(a.href);
  }
}
