// ==========================================
// KEMHA B2B Ecommerce - Track By Directive
// Provides helper functions for ngFor trackBy to optimize performance
// Usage: <li *ngFor="let item of items; trackBy: trackById">{{ item.name }}</li>
// Usage: <li *ngFor="let item of items; trackBy: trackByPropertyFactory('uuid')">{{ item.name }}</li>
// ==========================================

import { Directive, Input } from '@angular/core';

// Helper function: Track by 'id' property
export const trackById = <T extends { id: any }>(index: number, item: T) => {
  return item.id;
};

// Helper function: Track by custom property (factory function)
export const trackByPropertyFactory = <T>(property: keyof T) => {
  return (index: number, item: T) => {
    return item[property];
  };
};

// Helper function: Track by index (fallback)
export const trackByIndex = (index: number, item: any) => {
  return index;
};

// Helper function: Track by UUID
export const trackByUuid = <T extends { uuid: string }>(
  index: number,
  item: T
) => {
  return item.uuid;
};

// Structural directive approach - sets a trackBy function on the parent ngFor
@Directive({
  selector: '[appTrackBy]',
  standalone: true,
})
export class TrackByDirective {
  // Property name to track by (default: 'id')
  @Input() appTrackBy: string = 'id';

  /**
   * Get the trackBy function for this directive
   * This is meant to be used with ngFor like:
   * <div *ngFor="let item of items; trackBy: trackByDirective.trackByFn">
   */
  get trackByFn() {
    return (index: number, item: any) => {
      if (item && this.appTrackBy) {
        return item[this.appTrackBy];
      }
      return index;
    };
  }
}


