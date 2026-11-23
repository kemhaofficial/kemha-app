// ==========================================
// KEMHA B2B Ecommerce - File Size Pipe
// Formats file sizes into human-readable format
// Usage: {{ fileSizeInBytes | fileSize }}
// Usage: {{ fileSizeInBytes | fileSize:2 }} (2 decimal places)
// ==========================================

import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'fileSize',
  standalone: true,
})
export class FileSizePipe implements PipeTransform {
  transform(bytes: number, decimals: number = 2): string {
    if (bytes === 0 || bytes === null || bytes === undefined) {
      return '0 Bytes';
    }

    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB', 'PB', 'EB', 'ZB', 'YB'];

    const i = Math.floor(Math.log(bytes) / Math.log(k));

    return `${parseFloat((bytes / Math.pow(k, i)).toFixed(dm))} ${sizes[i]}`;
  }
}
