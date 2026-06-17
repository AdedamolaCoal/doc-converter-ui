import { Component, signal, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-converter',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './converter.html',
  styleUrl: './converter.scss',
})
export class Converter {
  private http = inject(HttpClient);

  // --- SIGNALS ---
  // signal() is like useState() in React or a BehaviorSubject in RxJS
  // Reading a signal: this.mode() — note the () call
  // Writing a signal: this.mode.set('pdf-to-docx')

  mode = signal<ConversionMode>('docx-to-pdf');
  state = signal<ConversionState>('idle');
  selectedFile = signal<File | null>(null);
  errorMessage = signal<string | null>(null);
  downloadUrl = signal<string | null>(null);
  downloadFileName = signal<string | null>(null);
  isDragOver = signal(false);

  // computed() derives a value from other signals — like a memo/getter
  // Re-runs automatically when mode() changes
  acceptedExtension = computed(() => (this.mode() === 'docx-to-pdf' ? '.docx' : '.pdf'));

  outputExtension = computed(() => (this.mode() === 'docx-to-pdf' ? 'PDF' : 'DOCX'));

  canConvert = computed(() => this.selectedFile() !== null && this.state() !== 'converting');

  // Switch between modes and reset state
  setMode(mode: ConversionMode) {
    this.mode.set(mode);
    this.reset();
  }

  // Handle file picked via click
  onFileSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    if (input.files?.length) {
      this.setFile(input.files[0]);
    }
  }

  // Drag and drop handlers
  onDragOver(event: DragEvent) {
    event.preventDefault();
    this.isDragOver.set(true);
  }

  onDragLeave() {
    this.isDragOver.set(false);
  }

  onDrop(event: DragEvent) {
    event.preventDefault();
    this.isDragOver.set(false);
    const file = event.dataTransfer?.files[0];
    if (file) this.setFile(file);
  }

  setFile(file: File) {
    const ext = this.acceptedExtension();
    if (!file.name.toLowerCase().endsWith(ext)) {
      this.errorMessage.set(`Please upload a ${ext.toUpperCase()} file.`);
      return;
    }
    this.selectedFile.set(file);
    this.errorMessage.set(null);
    this.downloadUrl.set(null);
  }

  convert() {
    const file = this.selectedFile();
    if (!file) return;

    // FormData works exactly like in browser JS / Angular HttpClient
    const formData = new FormData();
    formData.append('file', file);

    const endpoint = `http://localhost:5072/api/convert/${this.mode()}`;

    this.state.set('converting');
    this.errorMessage.set(null);

    // HttpClient with responseType: 'blob' — gets back raw binary (the PDF/DOCX bytes)
    // This is a standard Observable subscription — we'll move to httpResource in a moment
    // but for file downloads, blob handling is cleaner with subscribe
    this.http.post(endpoint, formData, { responseType: 'blob' }).subscribe({
      next: (blob) => {
        // Create a temporary object URL from the blob — like URL.createObjectURL() in JS
        const url = URL.createObjectURL(blob);
        const ext = this.mode() === 'docx-to-pdf' ? '.pdf' : '.docx';
        const baseName = file.name.replace(/\.[^.]+$/, '');

        this.downloadUrl.set(url);
        this.downloadFileName.set(baseName + ext);
        this.state.set('done');

        // Auto-trigger download
        const a = document.createElement('a');
        a.href = url;
        a.download = baseName + ext;
        a.click();
      },
      error: (err) => {
        this.state.set('error');
        this.errorMessage.set('Conversion failed. Please try again.');
        console.error(err);
      },
    });
  }

  reset() {
    this.selectedFile.set(null);
    this.errorMessage.set(null);
    this.downloadUrl.set(null);
    this.downloadFileName.set(null);
    this.state.set('idle');
  }
}
