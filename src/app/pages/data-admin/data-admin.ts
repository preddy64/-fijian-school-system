import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DataExportService } from '../../services/data-export.service';

@Component({
  selector: 'app-data-admin',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './data-admin.html',
  styleUrl: './data-admin.scss'
})
export class DataAdminComponent {
  exportText = signal<string>('');
  importText = signal<string>('');
  status = signal<string>('');

  constructor(private exporter: DataExportService) {}

  doExport() {
    this.exportText.set(this.exporter.exportAllAsJson());
    this.status.set('Export generated.');
  }

  download() {
    const blob = new Blob([this.exportText()], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'school-data-export.json';
    a.click();
    URL.revokeObjectURL(a.href);
  }

  handleFile(event: Event) {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      this.importText.set(String(reader.result));
      this.status.set('File loaded. Ready to import.');
    };
    reader.readAsText(file);
  }

  doImport() {
    const res = this.exporter.importAllJson(this.importText());
    this.status.set(res.success ? 'Import successful.' : 'Import failed: ' + res.errors.join(', '));
  }
}
