// ==========================================
// KEMHA B2B Ecommerce - Can Deactivate Guard
// Prevents navigation with unsaved changes
// TO BE IMPLEMENTED IN STEP 2.4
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
  // TODO: Implement can deactivate logic after components are created
  // if (component.canDeactivate) {
  //   return component.canDeactivate();
  // }
  // return confirm('You have unsaved changes. Are you sure you want to leave?');

  // Placeholder: Allow navigation for now until components are implemented
  console.log('CanDeactivateGuard: Placeholder - allowing navigation for now');
  return true;
};
