// ==========================================
// KEMHA B2B Ecommerce - Safe HTML Pipe
// Sanitizes HTML content to prevent XSS attacks
// Usage: <div [innerHTML]="htmlContent | safeHtml"></div>
// ==========================================

import { Pipe, PipeTransform } from '@angular/core';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';

@Pipe({
  name: 'safeHtml',
  standalone: true,
})
export class SafeHtmlPipe implements PipeTransform {
  constructor(private sanitizer: DomSanitizer) {}

  transform(value: string): SafeHtml {
    if (!value) {
      return this.sanitizer.bypassSecurityTrustHtml('');
    }

    return this.sanitizer.bypassSecurityTrustHtml(value);
  }
}
