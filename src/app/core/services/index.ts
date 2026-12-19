// ==========================================
// KEMHA B2B Ecommerce - Core Services Index
// Barrel file for all core services
// ==========================================

export { AuthService } from './auth.service';
export type { LoginCredentials, AuthResponse, RegisterPayload } from './auth.service';

export { HttpService } from './http.service';
export type { RequestOptions } from './http.service';

export { ProductService } from './product.service';
export type { ProductQueryParams, ProductsResponse } from './product.service';

export { OrderService } from './order.service';
export type {
  CheckoutRequest,
  CheckoutResponse,
  ConfirmOrderRequest,
  ConfirmOrderResponse,
  Order,
  OrderEmailResult,
  ShippingAddress,
} from './order.service';

export { StorageService } from './storage.service';

export { NotificationService } from './notification.service';
export type { AppNotification, NotificationType } from './notification.service';

export { ModalService } from './modal.service';
export type { ModalConfig, ModalInstance } from './modal.service';

export { DeviceService } from './device.service';

export { SeoService } from './seo.service';
export type { RouteSeo } from './seo.service';

export { AdminService } from './admin.service';
export type {
  AdminProductsResponse,
  CreateProductPayload,
  UpdateProductPayload,
} from './admin.service';
