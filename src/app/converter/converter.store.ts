import { computed, inject, Service, signal } from '@angular/core';
import { ConverterService } from './converter.service';

@Service()
export class ConverterStore {
  private service = inject(ConverterService);

  // State signals
  readonly mode = signal<ConversionMode>('docx-to-pdf');
  readonly state = signal<ConversionState>('idle');
  readonly selectedFile = signal<File | null>(null);
  readonly errorMessage = signal<string | null>(null);
  readonly downloadUrl = signal<string | null>(null);
  readonly downloadFileName = signal<string | null>(null);
  readonly isDragOver = signal(false);

  // Derived signals
  readonly acceptedExtension = computed(() => (this.mode() === 'docx-to-pdf' ? '.docx' : '.pdf'));

  readonly outputExtension = computed(() => (this.mode() === 'docx-to-pdf' ? 'PDF' : 'DOCX'));

  readonly canConvert = computed(
    () => this.selectedFile() !== null && this.state() !== 'converting',
  );

  // Actions
  setMode(mode: ConversionMode) {
    this.mode.set(mode);
    this.reset();
  }

  setDragOver(value: boolean) {
    this.isDragOver.set(value);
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

    this.state.set('converting');
    this.errorMessage.set(null);

    this.service.convert(file, this.mode()).subscribe({
      next: (blob) => {
        const url = URL.createObjectURL(blob);
        const ext = this.mode() === 'docx-to-pdf' ? '.pdf' : '.docx';
        const baseName = file.name.replace(/\.[^.]+$/, '');
        const fileName = baseName + ext;

        this.downloadUrl.set(url);
        this.downloadFileName.set(fileName);
        this.state.set('done');

        // Auto-trigger download
        const a = document.createElement('a');
        a.href = url;
        a.download = fileName;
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
