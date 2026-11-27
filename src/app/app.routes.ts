// ==========================================
// KEMHA B2B Ecommerce - Application Routes
// Lazy-loaded routes with transition animations
// ==========================================

import { Routes } from '@angular/router';
import { canDeactivateGuard, adminGuard } from './core/guards';

// Route transitions will be configured with animations
// Guards are commented out until components and services are implemented

export const routes: Routes = [
  // ==========================================
  // Home Route
  // ==========================================
  {
    path: '',
    loadComponent: () => import('./features/home/home.component').then(m => m.HomeComponent),
    title: 'KEMHA - Home',
    data: {
      animation: 'fadeIn',
    },
  },

  // ==========================================
  // Products Routes
  // ==========================================
  {
    path: 'products',
    loadComponent: () => import('./features/products/products.component').then(m => m.ProductsComponent),
    title: 'KEMHA - Products',
    data: {
      animation: 'slideInRight',
    },
    // canActivate: [authGuard], // Uncomment after auth service implementation
  },
  {
    path: 'products/:id',
    loadComponent: () => import('./features/products/product-detail/product-detail.component').then(m => m.ProductDetailComponent),
    title: 'KEMHA - Product Details',
    data: {
      animation: 'fadeIn',
    },
  },

  // ==========================================
  // Order/Cart Routes
  // ==========================================
  {
    path: 'cart',
    loadComponent: () => import('./features/order/cart/cart.component').then(m => m.CartComponent),
    title: 'KEMHA - Shopping Cart',
    data: {
      animation: 'slideInUp',
    },
    // canActivate: [authGuard], // Uncomment after auth service implementation
  },
  {
    path: 'checkout',
    loadComponent: () => import('./features/order/checkout/checkout.component').then(m => m.CheckoutComponent),
    title: 'KEMHA - Checkout',
    data: {
      animation: 'fadeIn',
    },
    // canActivate: [authGuard], // Uncomment after auth service implementation
    canDeactivate: [canDeactivateGuard],
  },

  // ==========================================
  // Payment Routes
  // ==========================================
  {
    path: 'payment',
    loadComponent: () => import('./features/payment/payment.component').then(m => m.PaymentComponent),
    title: 'KEMHA - Payment',
    data: {
      animation: 'fadeIn',
    },
    // canActivate: [authGuard], // Uncomment after auth service implementation
  },
  {
    path: 'payment/success',
    loadComponent: () => import('./features/payment/payment-success/payment-success.component').then(m => m.PaymentSuccessComponent),
    title: 'KEMHA - Payment Successful',
    data: {
      animation: 'scaleIn',
    },
  },
  {
    path: 'payment/failure',
    loadComponent: () => import('./features/payment/payment-failure/payment-failure.component').then(m => m.PaymentFailureComponent),
    title: 'KEMHA - Payment Failed',
    data: {
      animation: 'shake',
    },
  },

  // ==========================================
  // Static Pages
  // ==========================================
  {
    path: 'contact',
    loadComponent: () => import('./features/contact-us/contact-us.component').then(m => m.ContactUsComponent),
    title: 'KEMHA - Contact Us',
    data: {
      animation: 'slideInLeft',
    },
  },
  {
    path: 'about',
    loadComponent: () => import('./features/about-us/about-us.component').then(m => m.AboutUsComponent),
    title: 'KEMHA - About Us',
    data: {
      animation: 'fadeInUp',
    },
  },

  // ==========================================
  // Authentication Routes (to be added in future versions)
  // ==========================================
  {
    path: 'login',
    loadComponent: () => import('./features/auth/login/login.component').then(m => m.LoginComponent),
    title: 'KEMHA - Login',
    data: {
      animation: 'fadeIn',
    },
  },
  {
    path: 'register',
    loadComponent: () => import('./features/auth/register/register.component').then(m => m.RegisterComponent),
    title: 'KEMHA - Register',
    data: {
      animation: 'fadeIn',
    },
  },
  {
    path: 'forgot-password',
    loadComponent: () => import('./features/auth/forgot-password/forgot-password.component').then(m => m.ForgotPasswordComponent),
    title: 'KEMHA - Forgot Password',
    data: {
      animation: 'fadeIn',
    },
  },

  // ==========================================
  // User Account Routes (to be added in future versions)
  // ==========================================
  {
    path: 'account',
    loadComponent: () => import('./features/account/account/account.component').then(m => m.AccountComponent),
    title: 'KEMHA - My Account',
    data: {
      animation: 'fadeIn',
    },
    // canActivate: [authGuard], // Uncomment after auth service implementation
  },
  {
    path: 'account/orders',
    loadComponent: () => import('./features/account/orders/orders.component').then(m => m.OrdersComponent),
    title: 'KEMHA - Order History',
    data: {
      animation: 'slideInRight',
    },
    // canActivate: [authGuard], // Uncomment after auth service implementation
  },
  {
    path: 'account/wishlist',
    loadComponent: () => import('./features/account/wishlist/wishlist.component').then(m => m.WishlistComponent),
    title: 'KEMHA - Wishlist',
    data: {
      animation: 'slideInRight',
    },
    // canActivate: [authGuard], // Uncomment after auth service implementation
  },

  // ==========================================
  // Admin Routes
  // ==========================================
  {
    path: 'admin/login',
    loadComponent: () => import('./features/admin/admin-login/admin-login.component').then(m => m.AdminLoginComponent),
    title: 'KEMHA - Admin Login',
  },
  {
    path: 'admin',
    loadComponent: () => import('./features/admin/admin-layout/admin-layout.component').then(m => m.AdminLayoutComponent),
    canActivate: [adminGuard],
    children: [
      {
        path: '',
        loadComponent: () => import('./features/admin/admin-dashboard/admin-dashboard.component').then(m => m.AdminDashboardComponent),
        title: 'KEMHA - Admin Dashboard',
      },
      {
        path: 'products',
        loadComponent: () => import('./features/admin/admin-products/admin-products.component').then(m => m.AdminProductsComponent),
        title: 'KEMHA - Admin Products',
      },
      {
        path: 'products/new',
        loadComponent: () => import('./features/admin/admin-product-form/admin-product-form.component').then(m => m.AdminProductFormComponent),
        title: 'KEMHA - Add Product',
      },
      {
        path: 'products/:id/edit',
        loadComponent: () => import('./features/admin/admin-product-form/admin-product-form.component').then(m => m.AdminProductFormComponent),
        title: 'KEMHA - Edit Product',
      },
    ],
  },

  // ==========================================
  // Wildcard Route - 404 Not Found
  // ==========================================
  {
    path: '**',
    loadComponent: () => import('./shared/components/not-found/not-found.component').then(m => m.NotFoundComponent),
    title: 'KEMHA - Page Not Found',
    data: {
      animation: 'fadeIn',
    },
  },
];

