// ==========================================
// KEMHA B2B Ecommerce - Can Deactivate Guard
// Prevents navigation with unsaved changes
// ==========================================

import { CanDeactivateFn } from '@angular/router';

export interface CanComponentDeactivate {
  canDeactivate: () => boolean | Promise<boolean>;
}

export const canDeactivateGuard: CanDeactivateFn<CanComponentDeactivate> = (
  component: CanComponentDeactivate,
  currentRoute,
  currentState,
  nextState
) => {
  // If component implements canDeactivate method, use it
  if (component && typeof component.canDeactivate === 'function') {
    const result = component.canDeactivate();

    // Handle both synchronous and asynchronous results
    if (result instanceof Promise) {
      return result;
    }

    return result;
  }

  // Check if there are unsaved changes in form data
  const hasUnsavedChanges = checkForUnsavedChanges();

  if (hasUnsavedChanges) {
    // Show confirmation dialog
    const confirmed = confirm(
      'You have unsaved changes. Are you sure you want to leave?'
    );
    return confirmed;
  }

  return true;
};

/**
 * Check for unsaved changes
 * This is a fallback check when component doesn't implement canDeactivate
 * TODO: Integrate with form state management when available
 */
function checkForUnsavedChanges(): boolean {
  // Check localStorage for unsaved form data
  const unsavedData = localStorage.getItem('unsaved_form_data');

  if (unsavedData) {
    try {
      const data = JSON.parse(unsavedData);
      return Object.keys(data).length > 0;
    } catch (e) {
      return false;
    }
  }

  return false;
}
