import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { Observable } from 'rxjs';

@Service()
export class ConverterService {
  private http = inject(HttpClient);
  private baseUrl = 'http://localhost:5072/api/convert';

  convert(file: File, mode: ConversionMode): Observable<Blob> {
    const formData = new FormData();
    formData.append('file', file);
    return this.http.post(`${this.baseUrl}/${mode}`, formData, {
      responseType: 'blob',
    });
  }
}
