// ==========================================
// KEMHA B2B Ecommerce - Production Environment
// ==========================================

export const environment = {
  production: true,

  // API Configuration
  apiUrl: 'https://kemha-bed-7a8e.onrender.com/api',
  apiVersion: 'v1',
  apiTimeout: 30000,

  // Public site URL — used for canonical links and social preview tags
  siteUrl: 'https://kemha.in',

  // Application Configuration
  appName: 'KEMHA B2B Ecommerce',
  appVersion: '1.0.0',
  appDescription: 'KEMHA B2B Ecommerce Platform',

  // Feature Flags
  features: {
    enableAuth: true,
    enablePayments: true,
    enableAnalytics: true,
    enableNotifications: true,
    enableDarkMode: true,
    enableLazyLoading: true,
    enableCache: true,
    enableDevTools: false, // Disabled in production
  },

  // Authentication
  auth: {
    tokenKey: 'kemha_auth_token',
    refreshTokenKey: 'kemha_refresh_token',
    tokenExpiry: 3600, // 1 hour in seconds
    refreshExpiry: 604800, // 7 days in seconds
  },

  // Payment Configuration (Stripe)
  // NOTE: Replace with actual production publishable key from Stripe dashboard
  stripe: {
    publishableKey: 'pk_live_placeholder',
    // Secret key should NEVER be in client-side code
    // Use backend proxy for Stripe operations
  },

  // Analytics
  analytics: {
    googleAnalyticsId: '', // Add production GA tracking ID
    enableTracking: true,
  },

  // Cache Configuration
  cache: {
    enabled: true,
    defaultTTL: 600000, // 10 minutes in milliseconds (longer in production)
    maxSize: 200, // Larger cache in production
  },

  // File Upload
  upload: {
    maxFileSize: 5242880, // 5MB in bytes
    allowedTypes: ['image/jpeg', 'image/png', 'image/webp'],
    uploadUrl: 'https://api.kemha.com/api/upload',
  },

  // Pagination
  pagination: {
    defaultPageSize: 12,
    pageSizeOptions: [12, 24, 48, 96],
  },

  // Images
  images: {
    defaultPlaceholder: '/assets/images/placeholder.png',
    lazyLoadEnabled: true,
    webpEnabled: true,
  },

  // Notifications
  notifications: {
    autoClose: true,
    duration: 5000, // 5 seconds
    position: 'top-right',
    maxCount: 3,
  },

  // Session
  session: {
    inactivityTimeout: 1800000, // 30 minutes in milliseconds
    warningTime: 300000, // 5 minutes before timeout
  },

  // Maintenance Mode
  maintenance: {
    enabled: false,
    message: 'System under maintenance. Please try again later.',
  },

  // Logging
  logging: {
    enabled: true,
    level: 'error', // Only errors in production
    logToConsole: false, // Disable console logging in production
  },

  // Development Tools
  devTools: {
    enableNgRxDevTools: false,
    enableAngularDevTools: false,
    showDebugInfo: false,
  },
};
