// ==========================================
// KEMHA - Shared Animations Index
// Reusable animation components & route triggers
// ==========================================

// Animation wrapper components
export { FadeInComponent } from './fade-in.component';
export type { FadeDirection } from './fade-in.component';

export { SlideInComponent } from './slide-in.component';
export type { SlideDirection } from './slide-in.component';

export { ScaleComponent } from './scale.component';
export type { ScaleVariant } from './scale.component';

export { StaggerComponent } from './stagger.component';

export { ParallaxComponent } from './parallax.component';

// Route transition triggers (used by app.routes / router outlet)
export * from './route-animations';
