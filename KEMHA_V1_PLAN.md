# KEMHA B2B Ecommerce - Version 1 Implementation Plan

## Project Overview

- **Technology**: Angular 22.3.0 (Latest)
- **Type**: B2B Ecommerce Platform
- **Theme**: Dark purpleish shade with smooth animations
- **Platform**: Cross-device compatible (Windows, Android, Mac, iPhone)
- **Focus**: High-quality UX with advanced Angular patterns

---

## 📋 Prerequisites

### Required Tools & Versions

- **Node.js**: v20.x or v22.x (LTS)
- **npm**: v11.20.0 (already installed)
- **Git**: Latest version
- **IDE**: VS Code with Angular extensions
  - Angular Language Service
  - Prettier
  - ESLint (optional)

### Knowledge Prerequisites

- TypeScript (Advanced)
- Angular 17+ features (Standalone components, Signals, Control Flow)
- RxJS (Advanced operators)
- SCSS/SASS
- Responsive Design principles
- Git version control

---

## 🎨 UI/UX Libraries to Install

### Core UI Framework

```bash
npm install @angular/cdk @angular/animations
```

### Animation Library (Device-agnostic)

```bash
npm install @angular/animations
npm install gsap  # GreenSock for complex animations (works across all devices)
# OR
npm install framer-motion  # Alternative with great mobile support
```

### Design System / Component Library

```bash
npm install @angular/material  # Material Design with theming
# OR
npm install ngx-bootstrap  # Bootstrap-based components
# OR
npm install primeng  # Feature-rich components
```

**Recommendation**: Use **PrimeNG** for B2B as it has excellent data tables, filters, and enterprise features.

### Responsive & Utilities

```bash
npm install @ngx-responsive/common  # Breakpoint detection
npm install ngx-device-detector  # Device detection for Apple-specific optimizations
```

### Icons

```bash
npm install @fortawesome/angular-fontawesome @fortawesome/free-solid-svg-icons
# OR
npm install @ngx-icons/core  # For modern icon sets
```

### Forms & Validation

```bash
npm install @ngx-formly/core @ngx-formly/material  # Dynamic forms
```

### Payment Integration Libraries

```bash
npm install @stripe/stripe-js  # Stripe client
npm install @angular/fire  # If using Firebase for backend
```

### State Management

```bash
npm install @ngrx/store @ngrx/effects @ngrx/entity @ngrx/store-devtools
```

### HTTP & Interceptors Utilities

```bash
npm install ngx-translate/core ngx-translate/http-loader  # i18n
```

### Date Handling

```bash
npm install date-fns  # Modern date library
```

---

## 🏗️ Project Structure

```bash
src/
├── app/
│   ├── core/                    # Singleton services, guards, interceptors
│   │   ├── guards/              # Route guards (canActivate, canLoad, etc.)
│   │   ├── interceptors/        # HTTP interceptors (auth, logging, error)
│   │   ├── services/            # Core services (auth, config, http)
│   │   └── models/              # Shared interfaces/types
│   ├── shared/                  # Reusable components, directives, pipes
│   │   ├── components/          # Generic components (button, card, modal)
│   │   ├── directives/          # Custom directives
│   │   ├── pipes/               # Custom pipes
│   │   └── animations/          # Reusable animations
│   ├── features/                # Feature modules (lazy-loaded)
│   │   ├── home/                # Home page with carousel
│   │   ├── products/            # Products listing
│   │   ├── order/               # Cart & checkout
│   │   ├── payment/             # Payment integration
│   │   ├── contact-us/          # Contact page
│   │   └── about-us/            # About page
│   ├── store/                   # NgRx store setup
│   │   ├── actions/
│   │   ├── reducers/
│   │   ├── effects/
│   │   ├── selectors/
│   │   └── state/
│   ├── layout/                  # Layout components
│   │   ├── header/
│   │   ├── footer/
│   │   └── sidebar/
│   ├── config/                  # Environment & app config
│   │   └── app.config.ts
│   └── app.routes.ts            # Routing configuration
├── assets/                      # Images, fonts, icons
├── environments/                # Environment configs
└── styles.scss                  # Global styles with theme
```

---

## 📅 Version 1 Implementation Steps

### Phase 1: Project Setup & Foundation (Week 1)

#### Step 1.1: Install Required Dependencies

```bash
# Core Angular
npm install @angular/cdk @angular/animations

# UI Framework (PrimeNG recommended for B2B)
npm install primeng @primeicons/themes

# Icons
npm install @fortawesome/angular-fontawesome @fortawesome/free-solid-svg-icons

# State Management
npm install @ngrx/store @ngrx/effects @ngrx/entity @ngrx/store-devtools

# Utilities
npm install ngx-device-detector
npm install date-fns

# Payment (Stripe)
npm install @stripe/stripe-js

# GSAP for animations
npm install gsap
```

#### Step 1.2: Configure Global Styles & Theme

- Create dark purple theme in `styles.scss`
- Define CSS custom properties for colors, spacing, typography
- Setup global animation classes
- Configure responsive breakpoints

**Key Files to Create:**

- `src/styles.scss` - Global theme with dark purple palette
- `src/styles/_variables.scss` - SCSS variables
- `src/styles/_mixins.scss` - Reusable mixins
- `src/styles/_animations.scss` - Animation definitions

#### Step 1.3: Setup Environment Configuration

- Create environment files for dev/staging/prod
- Define API endpoints, configuration flags
- Setup app config service using Angular's `provideEnvironmentInitializer`

**Tasks:**

- Create `src/environments/environment.ts`
- Create `src/environments/environment.prod.ts`
- Create `src/app/config/app.config.ts` with provide functions

#### Step 1.4: Configure Angular Router

- Setup lazy-loaded routes for each feature
- Configure route guards for protected routes
- Setup route resolvers for data fetching
- Implement custom route animations

**Tasks:**

- Create `src/app/app.routes.ts`
- Setup lazy loading for all feature modules
- Add route transition animations

---

### Phase 2: Core Architecture (Week 2)

#### Step 2.1: Create Custom Directives (Learning Opportunity)

Create advanced directives to demonstrate Angular mastery:

1. **DebounceClickDirective** - Prevent double clicks
2. **LazyLoadDirective** - Lazy load images
3. **ScrollToDirective** - Smooth scroll to element
4. **TrackByDirective** - Optimize ngFor performance
5. **RippleEffectDirective** - Material-like ripple on click
6. **DeviceOptimizedAnimationDirective** - Adjust animations based on device

**Location:** `src/app/shared/directives/`

#### Step 2.2: Create Custom Pipes (Learning Opportunity)

1. **TruncatePipe** - Truncate text with ellipsis
2. **CurrencyFormatPipe** - Format currency with locale
3. **SafeHtmlPipe** - Sanitize HTML content
4. **SearchHighlightPipe** - Highlight search terms
5. **FileSizePipe** - Format file sizes
6. **RelativeTimePipe** - Show "2 hours ago" format

**Location:** `src/app/shared/pipes/`

#### Step 2.3: Setup HTTP Interceptors (Learning Opportunity)

Create a chain of interceptors:

1. **AuthInterceptor** - Add auth tokens to requests
2. **LoadingInterceptor** - Show/hide loading indicators
3. **ErrorInterceptor** - Centralized error handling
4. **LoggingInterceptor** - Log HTTP requests/responses
5. **CacheInterceptor** - Cache GET requests
6. **RetryInterceptor** - Retry failed requests with exponential backoff

**Location:** `src/app/core/interceptors/`

**Advanced RxJS Operators to Use:**

- `retryWhen`, `delay`, `take`, `mergeMap`, `catchError`
- `tap`, `switchMap`, `exhaustMap`, `debounceTime`

#### Step 2.4: Create Route Guards (Learning Opportunity)

1. **AuthGuard** - Protect authenticated routes
2. **RoleGuard** - Check user roles/permissions
3. **CanDeactivateGuard** - Prevent navigation with unsaved changes
4. **ResolveGuard** - Pre-fetch data before route activation
5. **MaintenanceGuard** - Redirect during maintenance mode

**Location:** `src/app/core/guards/`

#### Step 2.5: Setup NgRx Store (Learning Opportunity)

Configure state management with best practices:

**Store Structure:**

```bash
store/
├── auth/
│   ├── actions.ts
│   ├── reducer.ts
│   ├── effects.ts
│   ├── selectors.ts
│   └── state.ts
├── products/
│   ├── actions.ts
│   ├── reducer.ts
│   ├── effects.ts
│   ├── selectors.ts
│   └── state.ts
├── cart/
│   ├── actions.ts
│   ├── reducer.ts
│   ├── effects.ts
│   ├── selectors.ts
│   └── state.ts
└── ui/
    ├── actions.ts
    ├── reducer.ts
    ├── effects.ts
    ├── selectors.ts
    └── state.ts
```

**Advanced NgRx Concepts:**

- Entity adapters for collections
- Meta-reducers for logging, localStorage sync
- Action creators with strong typing
- Memoized selectors with createSelector
- Effects with advanced operators (mergeMap, concatMap, exhaustMap, switchMap)

#### Step 2.6: Create Core Services

1. **AuthService** - Authentication & authorization
2. **HttpService** - Wrapper around HttpClient with interceptors
3. **StorageService** - LocalStorage/SessionStorage wrapper
4. **NotificationService** - Toast/snackbar notifications
5. **ModalService** - Centralized modal management
6. **DeviceService** - Device detection & optimization

**Location:** `src/app/core/services/`

---

### Phase 3: Shared Components (Week 3)

#### Step 3.1: Create Reusable UI Components

Using Signals for reactive state management:

1. **AppButton** - Custom button with loading state
2. **AppCard** - Product/order card with hover effects
3. **AppModal** - Dialog component with animations
4. **AppLoader** - Loading spinner/skeleton
5. **AppInput** - Form input with validation
6. **AppDropdown** - Select dropdown with search
7. **AppTable** - Data table with sorting/filtering
8. **AppPagination** - Pagination component
9. **AppToast** - Notification toast
10. **AppSearch** - Search input with debounce

**Location:** `src/app/shared/components/`

**Advanced Concepts:**

- Use Signals for component state
- Implement OnPush change detection
- Content projection with ng-content
- Template outlets for dynamic content
- Input transformers & required inputs

#### Step 3.2: Create Animation Components

1. **FadeInAnimation** - Reusable fade-in
2. **SlideInAnimation** - Slide from sides
3. **ScaleAnimation** - Scale up/down
4. **StaggerAnimation** - Staggered list animations
5. **ParallaxComponent** - Parallax scrolling effect

**Location:** `src/app/shared/animations/`

**Apple-Specific Optimizations:**

- Use `will-change` CSS property
- Prefer CSS transforms over top/left
- Use `requestAnimationFrame` for JS animations
- Test with Safari-specific animations

---

### Phase 4: Feature Implementation (Weeks 4-6)

#### Step 4.1: Home Page (Features: Header, Footer, Carousel)

**Components:**

- `home.component.ts` - Main container
- `header.component.ts` - Navigation header
- `footer.component.ts` - Footer with links
- `carousel.component.ts` - Image carousel with GSAP

**Advanced Implementations:**

- **Header**: Sticky on scroll, mobile hamburger menu with slide animation
- **Carousel**: Auto-play with swipe gestures, GSAP for smooth transitions
- **Footer**: Multi-column layout, responsive
- **Signals**: Use signals for carousel state (currentSlide, isPlaying)

**RxJS Patterns:**

- Use `fromEvent` for scroll detection
- `debounceTime` for search inputs
- `distinctUntilChanged` for preventing duplicate emissions
- `throttleTime` for scroll events

**Routes:**

```typescript
{
  path: '',
  loadComponent: () => import('./features/home/home.component'),
  title: 'KEMHA - Home'
}
```

#### Step 4.2: Products Page (Features: Product Cards)

**Components:**

- `products.component.ts` - Products listing
- `product-card.component.ts` - Individual product card
- `product-filter.component.ts` - Filter sidebar
- `product-search.component.ts` - Search bar

**Advanced Implementations:**

- **NgRx**: Store products state, cart state
- **Infinite Scroll**: Load more products on scroll (RxJS `scan`, `takeWhile`)
- **Filters**: Complex filtering with RxJS operators
- **Search**: Debounced search with `combineLatest`
- **Sorting**: Sort by price, name, rating
- **Signals**: Computed signals for filtered/sorted products

**RxJS Advanced Operators:**

- `combineLatest` - Combine filter selections
- `withLatestFrom` - Get latest state
- `forkJoin` - Parallel API calls
- `shareReplay` - Cache emissions
- `startWith` - Initial values

**Lazy Loading:**

```typescript
{
  path: 'products',
  loadComponent: () => import('./features/products/products.component'),
  title: 'KEMHA - Products',
  canActivate: [AuthGuard]
}
```

#### Step 4.3: Order/Cart Page (Features: Cart, Checkout)

**Components:**

- `cart.component.ts` - Shopping cart
- `cart-item.component.ts` - Individual cart item
- `checkout.component.ts` - Checkout form
- `order-summary.component.ts` - Order summary

**Advanced Implementations:**

- **NgRx Entity**: Use EntityAdapter for cart items
- **Signals**: Computed signals for cart total, item count
- **Form Validation**: Reactive forms with custom validators
- **FormArray**: Dynamic form for shipping addresses
- **Effects**: Handle add/remove/update cart actions

**RxJS Patterns:**

- `pairwise` - Track quantity changes
- `auditTime` - Batch cart updates
- `exhaustMap` - Prevent concurrent updates
- `tap` - Side effects (analytics)

**Routes:**

```typescript
{
  path: 'cart',
  loadComponent: () => import('./features/order/cart/cart.component'),
  canActivate: [AuthGuard]
},
{
  path: 'checkout',
  loadComponent: () => import('./features/order/checkout/checkout.component'),
  canActivate: [AuthGuard, CanDeactivateGuard]
}
```

#### Step 4.4: Payment Integration (Stripe)

**Payment Gateway Options:**

1. **Stripe** (Recommended) - Most popular, excellent docs
2. **PayPal** - Alternative
3. **Square** - Good for business-focused
4. **Razorpay** - Popular in India/Asia

**Stripe Implementation Steps:**

1. **Setup Stripe Account**
   - Create account at stripe.com
   - Get API keys (publishable & secret)
   - Add keys to environment variables (NEVER commit)

2. **Install Stripe SDK**

   ```bash
   npm install @stripe/stripe-js @stripe/react-stripe-js
   ```

3. **Create Payment Service**

   ```typescript
   // src/app/core/services/payment.service.ts
   import { loadStripe, Stripe } from '@stripe/stripe-js';

   export class PaymentService {
     private stripe: Stripe | null = null;

     async initializeStripe() {
       this.stripe = await loadStripe(environment.stripePublishableKey);
     }

     async createPaymentIntent(amount: number) {
       // Call backend to create payment intent
     }

     async confirmPayment(clientSecret: string) {
       // Confirm payment with Stripe
     }
   }
   ```

4. **Backend Requirements** (Note: You'll need a backend)
   - Node.js/Express endpoint to create payment intent
   - Stripe secret key on server (NEVER on client)
   - Webhook handler for payment confirmations

5. **Payment Component**
   - Credit card form with Stripe Elements
   - Loading states with signals
   - Error handling with interceptors
   - Success/failure animations

**Security Considerations:**

- Never store card details
- Use Stripe Elements for PCI compliance
- Validate amounts on server
- Implement webhook signatures

**Alternative (No Backend):**

- Use Stripe Checkout Redirect (simpler, requires backend though)
- For frontend-only, consider client-side payment forms (less secure)

#### Step 4.5: Contact Us Page

**Components:**

- `contact-us.component.ts` - Main page
- `contact-form.component.ts` - Contact form
- `contact-info.component.ts` - Contact details

**Advanced Implementations:**

- **Reactive Forms**: Complex form with validation
- **Custom Validators**: Email, phone format validators
- **Async Validators**: Check if email already exists
- **Signals**: Form value signals for real-time preview
- **RxJS**: `debounceTime` for form submission

**Routes:**

```typescript
{
  path: 'contact',
  loadComponent: () => import('./features/contact-us/contact-us.component'),
  title: 'KEMHA - Contact Us'
}
```

#### Step 4.6: About Us Page

**Components:**

- `about-us.component.ts` - Main page
- `team-section.component.ts` - Team members
- `mission-section.component.ts` - Mission/vision
- `timeline.component.ts` - Company timeline

**Advanced Implementations:**

- **GSAP Animations**: Scroll-triggered animations
- **Intersection Observer**: Lazy load sections
- **Signals**: Scroll position signals
- **RxJS**: `fromEvent` for scroll tracking

**Routes:**

```typescript
{
  path: 'about',
  loadComponent: () => import('./features/about-us/about-us.component'),
  title: 'KEMHA - About Us'
}
```

---

### Phase 5: Advanced Angular Concepts (Throughout Development)

#### 5.1 Signals Implementation

Replace traditional state management with Signals where appropriate:

**Signal Patterns:**

- **Computed Signals**: Derived state
- **Effect Signals**: Side effects
- **toSignal**: Convert RxJS observables to signals
- **Signal Inputs**: New input API for components

**Example:**

```typescript
// Instead of @Input() products: Product[];
products = input.required<Product[]>();

// Instead of ngOnChanges
filteredProducts = computed(() => {
  return this.products().filter(p => p.price > 100);
});
```

#### 5.2 Advanced RxJS Operators

Practice these throughout the project:

**Transformation:**

- `map`, `mergeMap`, `switchMap`, `concatMap`, `exhaustMap`
- `scan`, `reduce`, `toArray`

**Filtering:**

- `filter`, `take`, `takeUntil`, `debounceTime`, `throttleTime`
- `distinctUntilChanged`, `auditTime`, `sampleTime`

**Combination:**

- `combineLatest`, `forkJoin`, `zip`, `withLatestFrom`, `race`

**Error Handling:**

- `catchError`, `retry`, `retryWhen`, `throwError`

**Utility:**

- `tap`, `delay`, `timeout`, `finalize`, `shareReplay`

**Real-world Use Cases:**

- Search with debounce: `debounceTime(300) + distinctUntilChanged()`
- Auto-save: `debounceTime(1000) + distinctUntilChanged()`
- Cancel on new request: `switchMap`
- Sequential requests: `concatMap`
- Parallel requests: `forkJoin`

#### 5.3 Route Guards Deep Dive

Implement all guard types:

1. **canActivate** - Can user access route?
2. **canActivateChild** - Protect child routes
3. **canLoad** - Should module be loaded?
4. **canMatch** - Route matching logic
5. **canDeactivate** - Allow navigation away?

**Example:**

```typescript
export const authGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (authService.isAuthenticated()) {
    return true;
  }

  return router.createUrlTree(['/login'], {
    queryParams: { returnUrl: state.url }
  });
};
```

#### 5.4 Custom Directives Advanced

Create complex directives:

**Structural Directives:**

```typescript
@Directive({ selector: '[appUnless]' })
export class UnlessDirective {
  constructor(private templateRef: TemplateRef<any>,
              private viewContainer: ViewContainerRef) {}

  @Input() set appUnless(condition: boolean) {
    if (!condition) {
      this.viewContainer.createEmbeddedView(this.templateRef);
    } else {
      this.viewContainer.clear();
    }
  }
}
```

**Attribute Directives with HostBinding:**

```typescript
@Directive({ selector: '[appRipple]' })
export class RippleDirective {
  @HostBinding('class.ripple-active') isActive = false;

  @HostListener('click')
  onClick() {
    this.isActive = true;
    setTimeout(() => this.isActive = false, 300);
  }
}
```

#### 5.5 Custom Pipes Advanced

Create pipes with pure/impure strategies:

**Pure Pipe (Default):**

```typescript
@Pipe({ name: 'truncate', standalone: true })
export class TruncatePipe implements PipeTransform {
  transform(value: string, limit: number = 20): string {
    return value.length > limit ? value.substring(0, limit) + '...' : value;
  }
}
```

**Impure Pipe (for changing data):**

```typescript
@Pipe({ name: 'asyncCustom', pure: false, standalone: true })
export class AsyncCustomPipe implements PipeTransform {
  // Use for arrays/objects that change reference
}
```

---

### Phase 6: Cross-Device Optimization (Week 7)

#### 6.1 Responsive Design

- Use CSS Grid & Flexbox
- Implement mobile-first approach
- Test on various screen sizes
- Use `@ngx-responsive` for breakpoint detection

#### 6.2 Apple Device Optimization

- **iOS Safari Specifics:**
  - Use `-webkit-overflow-scrolling: touch`
  - Handle safe areas with `env(safe-area-inset-*)`
  - Fix 100vh issue on iOS (use `dvh` instead)
  - Use `backdrop-filter` for blur effects (works well on iOS)

- **macOS Safari:**
  - Test scroll behavior
  - Check smooth scrolling support
  - Verify font rendering

- **Animation Performance:**
  - Use CSS transforms over position changes
  - Add `will-change` for animated elements
  - Test with iOS Simulator & real devices
  - Use GSAP's iOS-optimized settings

#### 6.3 Android Optimization

- Test on Chrome for Android
- Handle back button behavior
- Optimize touch targets (min 48px)
- Use hardware acceleration hints

#### 6.4 Desktop Optimization

- Keyboard navigation
- Mouse hover states
- High DPI displays
- Performance monitoring

---

### Phase 7: Testing & Quality (Week 8)

#### 7.1 Unit Testing

- Test components with TestBed
- Test pipes
- Test directives
- Test services
- Test NgRx reducers/effects
- Use Vitest (already in package.json)

#### 7.2 Integration Testing

- Test feature modules
- Test routing
- Test form validation
- Test interceptor chains

#### 7.3 E2E Testing

- Use Playwright or Cypress
- Test user flows
- Test checkout process
- Test responsive layouts

#### 7.4 Performance Testing

- Lighthouse audits
- Bundle size analysis
- Memory leak detection
- Animation performance (60fps target)

---

### Phase 8: Deployment (Week 9)

#### 8.1 Build Configuration

- Production build optimizations
- Environment-specific configs
- AOT compilation
- Tree shaking

#### 8.2 Deployment Options

1. **Vercel/Netlify** - Easiest for Angular SSR
2. **AWS S3 + CloudFront** - Static hosting
3. **Firebase Hosting** - With Angular SSR
4. **Docker** - Containerized deployment

#### 8.3 CI/CD Setup

- GitHub Actions or GitLab CI
- Automated testing
- Automated deployment
- Environment management

---

## 🎯 Advanced Topics Checklist

### Custom Directives

- [ ] DebounceClickDirective
- [ ] LazyLoadDirective
- [ ] ScrollToDirective
- [ ] TrackByDirective
- [ ] RippleEffectDirective
- [ ] DeviceOptimizedAnimationDirective
- [ ] Structural directive (e.g., *appIf)

### Custom Pipes

- [ ] TruncatePipe
- [ ] CurrencyFormatPipe
- [ ] SafeHtmlPipe
- [ ] SearchHighlightPipe
- [ ] FileSizePipe
- [ ] RelativeTimePipe
- [ ] AsyncPipe alternative with signals

### Advanced RxJS Operators

- [ ] Transformation: map, mergeMap, switchMap, concatMap, exhaustMap
- [ ] Filtering: filter, take, debounceTime, throttleTime, distinctUntilChanged
- [ ] Combination: combineLatest, forkJoin, zip, withLatestFrom
- [ ] Error Handling: catchError, retry, retryWhen
- [ ] Utility: tap, delay, timeout, finalize, shareReplay

### NgRx Store

- [ ] Actions with createAction
- [ ] Reducers with createReducer
- [ ] Effects with createEffect
- [ ] Selectors with createSelector
- [ ] Entity adapters
- [ ] Meta-reducers
- [ ] Store devtools integration

### Signals

- [ ] Basic signals (signal, computed, effect)
- [ ] Signal inputs (input, output)
- [ ] toSignal from observables
- [ ] Signal in services
- [ ] Signal in components
- [ ] Signal vs RxJS decision matrix

### Interceptors

- [ ] AuthInterceptor
- [ ] LoadingInterceptor
- [ ] ErrorInterceptor
- [ ] LoggingInterceptor
- [ ] CacheInterceptor
- [ ] RetryInterceptor
- [ ] Interceptor chaining

### Route Guards

- [ ] canActivate
- [ ] canActivateChild
- [ ] canLoad
- [ ] canMatch
- [ ] canDeactivate
- [ ] Functional guards with inject()

### Advanced Forms

- [ ] Reactive forms
- [ ] Custom validators
- [ ] Async validators
- [ ] Dynamic form controls (FormArray)
- [ ] Cross-field validation
- [ ] Form with signals

### Advanced Components

- [ ] Content projection (ng-content)
- [ ] Template outlets
- [ ] View containers
- [ ] Component composition
- [ ] OnPush change detection
- [ ] Standalone components

---

## 📚 Learning Resources

### Angular Documentation

- [Angular Official Docs](https://angular.dev)
- [Angular Signals Guide](https://angular.dev/guide/signals)
- [NgRx Documentation](https://ngrx.io)

### RxJS Resources

- [RxJS Marbles](https://rxmarbles.com)
- [Learn RxJS](https://www.learnrxjs.io)

### Payment Integration

- [Stripe Docs](https://stripe.com/docs)
- [Stripe Angular Guide](https://stripe.com/docs/js)

### Animation Libraries

- [GSAP Docs](https://greensock.com/docs)
- [Angular Animations Guide](https://angular.dev/guide/animations)

---

## 🔧 Recommended npm Scripts

Add to `package.json`:

```json
{
  "scripts": {
    "ng": "ng",
    "start": "ng serve",
    "start:prod": "ng serve --configuration production",
    "build": "ng build",
    "build:prod": "ng build --configuration production",
    "build:ssr": "ng build && ng run KEMHA:server:production",
    "test": "ng test",
    "test:coverage": "ng test --coverage",
    "lint": "ng lint",
    "format": "prettier --write \"src/**/*.ts\"",
    "analyze": "ng build --stats-json && webpack-bundle-analyzer dist/stats.json"
  }
}
```

---

## 🚀 Quick Start Commands

```bash
# Install dependencies
npm install

# Start development server
npm start

# Build for production
npm run build:prod

# Run tests
npm test

# Format code
npm run format
```

---

## ⚠️ Important Notes

### Security

1. **NEVER commit API keys** - Use environment variables
2. **Sanitize all user input** - Use Angular's DomSanitizer
3. **HTTPS only** - Force HTTPS in production
4. **CORS configuration** - Configure backend properly
5. **Validate on server** - Never trust client-side validation

### Performance

1. **Lazy load routes** - Already configured in Angular
2. **Tree shaking** - Enable in production builds
3. **Image optimization** - Use WebP format, lazy load
4. **Bundle analysis** - Regularly check bundle size
5. **Change detection** - Use OnPush strategy

### Accessibility

1. **ARIA labels** - Add to interactive elements
2. **Keyboard navigation** - Ensure full keyboard support
3. **Color contrast** - Meet WCAG AA standards
4. **Screen reader** - Test with NVDA/JAWS
5. **Focus management** - Proper focus handling

---

## 📝 Version 1 Deliverables

- [ ] Home page with header, footer, carousel
- [ ] Products page with product cards
- [ ] Cart page with add/remove/update
- [ ] Checkout page with form validation
- [ ] Payment integration (Stripe)
- [ ] Contact Us page with form
- [ ] About Us page with animations
- [ ] Dark purple theme with smooth animations
- [ ] Cross-device compatibility (Windows, Android, Mac, iPhone)
- [ ] Custom directives (6+)
- [ ] Custom pipes (6+)
- [ ] HTTP interceptors (6+)
- [ ] Route guards (5+)
- [ ] NgRx store implementation
- [ ] Signals usage throughout
- [ ] Advanced RxJS operators
- [ ] Responsive design
- [ ] Apple-specific animation optimizations
- [ ] Unit tests for critical components
- [ ] Production build optimized

---

## 🎨 Design System Guidelines

### Color Palette (Dark Purple Theme)

```scss
// Primary Colors
$primary: #6b21a8;       // Deep purple
$primary-light: #7c3aed; // Lighter purple
$primary-dark: #4c1d95;  // Darker purple

// Accent Colors
$accent: #a855f7;        // Bright purple
$accent-light: #c084fc;  // Light accent

// Background Colors
$bg-primary: #0f0f23;    // Very dark purple
$bg-secondary: #1a1a2e;  // Dark purple
$bg-tertiary: #252542;   // Medium purple

// Text Colors
$text-primary: #ffffff;
$text-secondary: #a1a1aa;
$text-muted: #71717a;

// Semantic Colors
$success: #10b981;
$warning: #f59e0b;
$error: #ef4444;
$info: #3b82f6;
```

### Typography

- Font family: Inter or Roboto
- H1: 48px/56px, Bold
- H2: 36px/44px, Semibold
- H3: 24px/32px, Semibold
- Body: 16px/24px, Regular
- Small: 14px/20px, Regular

### Spacing Scale

- 4px, 8px, 12px, 16px, 24px, 32px, 48px, 64px, 96px

### Border Radius

- Small: 4px
- Medium: 8px
- Large: 16px
- XL: 24px

### Shadows

- Small: 0 1px 2px rgba(0,0,0,0.1)
- Medium: 0 4px 6px rgba(0,0,0,0.1)
- Large: 0 10px 15px rgba(0,0,0,0.1)
- Glow: 0 0 20px rgba(107, 33, 168, 0.3)

---

## 💡 Tips for Success

1. **Start Small** - Begin with basic features, add complexity gradually
2. **Test Early** - Write tests as you build features
3. **Commit Often** - Small, focused commits
4. **Document** - Add comments for complex logic
5. **Refactor** - Don't be afraid to improve code
6. **Learn by Doing** - Implement concepts, don't just read
7. **Measure** - Use performance tools regularly
8. **Get Feedback** - Test on real devices early

---

## 📞 Support & Next Steps

After completing Version 1, consider:

- Version 2: User authentication, order history, wishlist
- Version 3: Advanced filtering, product comparisons, reviews
- Version 4: Admin dashboard, analytics, reporting
- Version 5: Multi-language support, advanced search

---

## Good luck with your KEMHA B2B Ecommerce project! 🚀
