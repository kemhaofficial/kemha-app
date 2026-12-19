// ==========================================
// KEMHA B2B Ecommerce - Development Environment
// ==========================================

export const environment = {
  production: false,

  // API Configuration
  apiUrl: 'http://localhost:3000/api',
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
    enableDevTools: true,
  },

  // Authentication
  auth: {
    tokenKey: 'kemha_auth_token',
    refreshTokenKey: 'kemha_refresh_token',
    tokenExpiry: 3600, // 1 hour in seconds
    refreshExpiry: 604800, // 7 days in seconds
  },

  // Payment Configuration (Stripe)
  // NOTE: These are placeholder keys - replace with actual keys from Stripe dashboard
  // NEVER commit real API keys to version control
  stripe: {
    publishableKey: 'pk_test_placeholder',
    // Secret key should NEVER be in client-side code
    // Use backend proxy for Stripe operations
  },

  // Admin Configuration
  // NOTE: Admin API key is entered at runtime via admin login page
  // Do NOT hardcode the key here - it's stored in sessionStorage after login
  admin: {
    enabled: true,
  },

  // Analytics
  analytics: {
    googleAnalyticsId: '', // Add GA tracking ID
    enableTracking: false,
  },

  // Cache Configuration
  cache: {
    enabled: true,
    defaultTTL: 300000, // 5 minutes in milliseconds
    maxSize: 100, // Maximum number of cached items
  },

  // File Upload
  upload: {
    maxFileSize: 5242880, // 5MB in bytes
    allowedTypes: ['image/jpeg', 'image/png', 'image/webp'],
    uploadUrl: 'http://localhost:3000/api/upload',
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
    level: 'debug', // debug, info, warn, error
    logToConsole: true,
  },

  // Development Tools
  devTools: {
    enableNgRxDevTools: true,
    enableAngularDevTools: true,
    showDebugInfo: true,
  },
};
