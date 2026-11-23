// ==========================================
// KEMHA B2B Ecommerce - Search Highlight Pipe
// Highlights search terms in text
// Usage: <div [innerHTML]="text | searchHighlight:searchTerm:'highlightClass'"></div>
// ==========================================

import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'searchHighlight',
  standalone: true,
})
export class SearchHighlightPipe implements PipeTransform {
  transform(
    text: string,
    searchTerm: string,
    highlightClass: string = 'highlight'
  ): string {
    if (!text || !searchTerm) {
      return text;
    }

    // Escape special regex characters in search term
    const escapedSearchTerm = searchTerm.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

    // Create regex with case-insensitive flag
    const regex = new RegExp(`(${escapedSearchTerm})`, 'gi');

    // Replace matches with highlighted version
    return text.replace(regex, `<span class="${highlightClass}">$1</span>`);
  }
}
