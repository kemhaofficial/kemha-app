// ==========================================
// KEMHA B2B Ecommerce - Currency Format Pipe
// Formats currency with locale support
// Usage: {{ price | currencyFormat:'USD':'en-US' }}
// Usage: {{ price | currencyFormat:'EUR':'de-DE':true }} (with symbol)
// ==========================================

import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'currencyFormat',
  standalone: true,
})
export class CurrencyFormatPipe implements PipeTransform {
  transform(
    value: number | string,
    currencyCode: string = 'USD',
    locale: string = 'en-US',
    showSymbol: boolean = true
  ): string {
    if (value === null || value === undefined) {
      return '';
    }

    const numValue = typeof value === 'string' ? parseFloat(value) : value;

    if (isNaN(numValue)) {
      return '';
    }

    try {
      const formatter = new Intl.NumberFormat(locale, {
        style: showSymbol ? 'currency' : 'decimal',
        currency: showSymbol ? currencyCode : undefined,
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      });

      return formatter.format(numValue);
    } catch (error) {
      console.error('CurrencyFormatPipe: Error formatting currency', error);
      // Fallback to simple formatting
      return numValue.toFixed(2);
    }
  }
}
