// ==========================================
// KEMHA B2B Ecommerce - Route Transition Animations
// Angular animations for smooth route transitions
// ==========================================

import {
  trigger,
  transition,
  style,
  animate,
  query,
  group,
  animateChild,
  stagger,
} from '@angular/animations';

/**
 * Fade In Animation
 * Simple fade in effect
 */
export const fadeIn = trigger('fadeIn', [
  transition(':enter', [
    style({ opacity: 0 }),
    animate('300ms ease-out', style({ opacity: 1 })),
  ]),
  transition(':leave', [
    animate('200ms ease-in', style({ opacity: 0 })),
  ]),
]);

/**
 * Fade In Up Animation
 * Fade in with slide up effect
 */
export const fadeInUp = trigger('fadeInUp', [
  transition(':enter', [
    style({ opacity: 0, transform: 'translateY(20px)' }),
    animate('400ms ease-out', style({ opacity: 1, transform: 'translateY(0)' })),
  ]),
  transition(':leave', [
    animate('200ms ease-in', style({ opacity: 0, transform: 'translateY(-20px)' })),
  ]),
]);

/**
 * Fade In Down Animation
 * Fade in with slide down effect
 */
export const fadeInDown = trigger('fadeInDown', [
  transition(':enter', [
    style({ opacity: 0, transform: 'translateY(-20px)' }),
    animate('400ms ease-out', style({ opacity: 1, transform: 'translateY(0)' })),
  ]),
  transition(':leave', [
    animate('200ms ease-in', style({ opacity: 0, transform: 'translateY(20px)' })),
  ]),
]);

/**
 * Slide In Right Animation
 * Slide in from the right
 */
export const slideInRight = trigger('slideInRight', [
  transition(':enter', [
    style({ opacity: 0, transform: 'translateX(100%)' }),
    animate('400ms ease-out', style({ opacity: 1, transform: 'translateX(0)' })),
  ]),
  transition(':leave', [
    animate('300ms ease-in', style({ opacity: 0, transform: 'translateX(100%)' })),
  ]),
]);

/**
 * Slide In Left Animation
 * Slide in from the left
 */
export const slideInLeft = trigger('slideInLeft', [
  transition(':enter', [
    style({ opacity: 0, transform: 'translateX(-100%)' }),
    animate('400ms ease-out', style({ opacity: 1, transform: 'translateX(0)' })),
  ]),
  transition(':leave', [
    animate('300ms ease-in', style({ opacity: 0, transform: 'translateX(-100%)' })),
  ]),
]);

/**
 * Slide In Up Animation
 * Slide in from the bottom
 */
export const slideInUp = trigger('slideInUp', [
  transition(':enter', [
    style({ opacity: 0, transform: 'translateY(100%)' }),
    animate('400ms ease-out', style({ opacity: 1, transform: 'translateY(0)' })),
  ]),
  transition(':leave', [
    animate('300ms ease-in', style({ opacity: 0, transform: 'translateY(100%)' })),
  ]),
]);

/**
 * Scale In Animation
 * Scale up with bounce effect
 */
export const scaleIn = trigger('scaleIn', [
  transition(':enter', [
    style({ opacity: 0, transform: 'scale(0.9)' }),
    animate('400ms cubic-bezier(0.68, -0.55, 0.265, 1.55)', style({ opacity: 1, transform: 'scale(1)' })),
  ]),
  transition(':leave', [
    animate('200ms ease-in', style({ opacity: 0, transform: 'scale(0.9)' })),
  ]),
]);

/**
 * Shake Animation
 * Shake effect (for errors)
 */
export const shake = trigger('shake', [
  transition(':enter', [
    style({ opacity: 0 }),
    animate('300ms ease-out', style({ opacity: 1 })),
  ]),
  transition(':leave', [
    animate('500ms ease-in-out', style({ opacity: 0 })),
  ]),
]);

/**
 * Main Route Transition Animation
 * Used for route-level transitions based on route data
 */
export const routeAnimation = trigger('routeAnimation', [
  transition('home <=> *', [
    style({ position: 'relative' }),
    query(':enter, :leave', [
      style({
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
      }),
    ]),
    query(':enter', [style({ opacity: 0 })], { optional: true }),
    query(':leave', [animate('200ms ease-in', style({ opacity: 0 }))], { optional: true }),
    query(':enter', [animate('300ms ease-out', style({ opacity: 1 }))], { optional: true }),
  ]),
  transition('* <=> *', [
    style({ position: 'relative' }),
    query(':enter, :leave', [
      style({
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
      }),
    ]),
    group([
      query(':leave', [
        animate('200ms ease-in', style({ opacity: 0, transform: 'translateX(-20px)' })),
      ], { optional: true }),
      query(':enter', [
        style({ opacity: 0, transform: 'translateX(20px)' }),
        animate('300ms ease-out', style({ opacity: 1, transform: 'translateX(0)' })),
      ], { optional: true }),
    ]),
  ]),
]);

/**
 * Dynamic Route Animation
 * Selects animation based on route data
 */
export const dynamicRouteAnimation = trigger('dynamicRouteAnimation', [
  transition('* <=> *', [
    query(':enter, :leave', [
      style({
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
      }),
    ], { optional: true }),
    group([
      query(':leave', [
        animate('200ms ease-in', style({ opacity: 0 })),
      ], { optional: true }),
      query(':enter', [
        style({ opacity: 0 }),
        animate('300ms ease-out', style({ opacity: 1 })),
      ], { optional: true }),
    ]),
  ]),
]);

/**
 * Card Animation
 * For card-based layouts with staggered children
 */
export const cardAnimation = trigger('cardAnimation', [
  transition(':enter', [
    query(':enter', [
      style({ opacity: 0, transform: 'translateY(30px)' }),
      stagger('50ms', [
        animate('400ms ease-out', style({ opacity: 1, transform: 'translateY(0)' })),
      ]),
    ], { optional: true }),
  ]),
]);

/**
 * List Animation
 * For list items with staggered children
 */
export const listAnimation = trigger('listAnimation', [
  transition(':enter', [
    query(':enter', [
      style({ opacity: 0, transform: 'translateX(-20px)' }),
      stagger('30ms', [
        animate('300ms ease-out', style({ opacity: 1, transform: 'translateX(0)' })),
      ]),
    ], { optional: true }),
  ]),
]);

/**
 * Export all animations as a map for easy access
 */
export const routeAnimations = {
  fadeIn,
  fadeInUp,
  fadeInDown,
  slideInRight,
  slideInLeft,
  slideInUp,
  scaleIn,
  shake,
  routeAnimation,
  dynamicRouteAnimation,
  cardAnimation,
  listAnimation,
};
