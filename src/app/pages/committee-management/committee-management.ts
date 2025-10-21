import { Component, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DataExportService } from '../../services/data-export.service';
import { School, CommitteeMember, Region } from '../../models/domain.models';
import { SchoolRepository } from '../../services/school.repository';
import { CommitteeRepository } from '../../services/committee.repository';
import { RegionRepository } from '../../services/region.repository';

@Component({
  selector: 'app-committee-management',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './committee-management.html',
  styleUrl: './committee-management.scss'
})
export class CommitteeManagementComponent {
  schools = signal<School[]>([]);
  regions = signal<Region[]>([]);
  committee = signal<CommitteeMember[]>([]);
  selectedSchoolId = signal<string>('');
  editing = signal<CommitteeMember | null>(null);
  constructor(private schoolsRepo: SchoolRepository, private committeeRepo: CommitteeRepository, private regionsRepo: RegionRepository, private exporter: DataExportService) {
    this.refresh();
  }

  async refresh() {
    const allSchools = await this.schoolsRepo.list();
    this.schools.set(allSchools.filter(s => s.type === 'private'));
    this.regions.set(await this.regionsRepo.list());
    this.committee.set(await this.committeeRepo.list());
    if (!this.selectedSchoolId() && this.schools().length) this.selectedSchoolId.set(this.schools()[0].id!);
  }

  committeeForSelected = computed(() => {
    const sid = this.selectedSchoolId();
    return this.committee().filter(m => m.schoolId === sid);
  });

  startAdd() {
    const sid = this.selectedSchoolId();
    if (!sid) return;
    this.editing.set({ schoolId: sid, name: '', role: '', email: '', phone: '' });
  }

  edit(member: CommitteeMember) { this.editing.set({ ...member }); }
  cancel() { this.editing.set(null); }

  async save() {
    const m = this.editing();
    if (!m) return;
    if (!m.name.trim() || !m.role.trim()) return;
    const isNew = !m.id;
    const saved = await this.committeeRepo.save(m);
    if (isNew) {
      const s = this.schools().find(sch => sch.id === saved.schoolId);
      if (s) {
        s.committeeMemberIds = s.committeeMemberIds || [];
        s.committeeMemberIds.push(saved.id!);
        await this.schoolsRepo.save(s);
      }
    }
    this.editing.set(null);
    this.refresh();
  }

  async delete(member: CommitteeMember) {
    if (!member.id) return;
    if (!confirm('Delete committee member?')) return;
    await this.committeeRepo.remove(member.id);
    const school = this.schools().find(s => s.id === member.schoolId);
    if (school && school.committeeMemberIds) {
      school.committeeMemberIds = school.committeeMemberIds.filter(id => id !== member.id);
      await this.schoolsRepo.save(school);
    }
    this.refresh();
  }

  exportCsv() {
    const rows = this.committeeForSelected();
    const csv = this.exporter.exportFilteredCsv(rows);
    if (!csv) { alert('No data to export.'); return; }
    const blob = new Blob([csv], { type: 'text/csv' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = this.selectedSchoolId() ? `committee_${this.selectedSchoolId()}.csv` : 'committee-members.csv';
    a.click();
    URL.revokeObjectURL(a.href);
  }
}
