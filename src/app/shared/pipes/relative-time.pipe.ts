// ==========================================
// KEMHA B2B Ecommerce - Relative Time Pipe
// Shows relative time like "2 hours ago" or "in 5 minutes"
// Usage: {{ timestamp | relativeTime }}
// Usage: {{ timestamp | relativeTime:true }} (without "ago" suffix)
// ==========================================

import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'relativeTime',
  standalone: true,
})
export class RelativeTimePipe implements PipeTransform {
  transform(value: string | Date | number, withoutSuffix: boolean = false): string {
    if (!value) {
      return '';
    }

    const date = new Date(value);
    const now = new Date();
    const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);

    const suffix = withoutSuffix ? '' : ' ago';
    const futurePrefix = withoutSuffix ? '' : 'in ';

    // Future dates
    if (seconds < 0) {
      const absSeconds = Math.abs(seconds);
      if (absSeconds < 60) {
        return withoutSuffix ? 'less than a minute' : 'in less than a minute';
      }
      const minutes = Math.floor(absSeconds / 60);
      if (minutes < 60) {
        return `${futurePrefix}${minutes} minute${minutes > 1 ? 's' : ''}`;
      }
      const hours = Math.floor(minutes / 60);
      if (hours < 24) {
        return `${futurePrefix}${hours} hour${hours > 1 ? 's' : ''}`;
      }
      const days = Math.floor(hours / 24);
      if (days < 30) {
        return `${futurePrefix}${days} day${days > 1 ? 's' : ''}`;
      }
      const months = Math.floor(days / 30);
      if (months < 12) {
        return `${futurePrefix}${months} month${months > 1 ? 's' : ''}`;
      }
      const years = Math.floor(months / 12);
      return `${futurePrefix}${years} year${years > 1 ? 's' : ''}`;
    }

    // Past dates
    if (seconds < 60) {
      return `less than a minute${suffix}`;
    }

    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) {
      return `${minutes} minute${minutes > 1 ? 's' : ''}${suffix}`;
    }

    const hours = Math.floor(minutes / 60);
    if (hours < 24) {
      return `${hours} hour${hours > 1 ? 's' : ''}${suffix}`;
    }

    const days = Math.floor(hours / 24);
    if (days < 30) {
      return `${days} day${days > 1 ? 's' : ''}${suffix}`;
    }

    const months = Math.floor(days / 30);
    if (months < 12) {
      return `${months} month${months > 1 ? 's' : ''}${suffix}`;
    }

    const years = Math.floor(months / 12);
    return `${years} year${years > 1 ? 's' : ''}${suffix}`;
  }
}
