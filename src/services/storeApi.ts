import {
  CheckoutFormData,
  ContactFormData,
  OrderReceipt,
  Product,
  ProductCategory,
} from '../types/store';
import { httpClient } from './httpClient';

interface SessionResponse {
  token: string;
  expiresIn: string;
}

interface ProductsResponse {
  products: Product[];
}

interface PromoResponse {
  valid: boolean;
  code: string;
  discountPercent: number;
  message: string;
}

interface NewsletterResponse {
  subscribed: boolean;
  email: string;
  message: string;
}

interface ContactResponse {
  received: boolean;
  ticketId: string;
  message: string;
}

export interface CreateOrderPayload {
  customer: Omit<CheckoutFormData, 'cardNumber' | 'cardExpiry' | 'cardCvv'>;
  items: {
    productId: string;
    size: string;
    color: string;
    quantity: number;
  }[];
  promoCode?: string;
}

export const storeApi = {
  async ensureSessionToken(): Promise<string> {
    const existing = httpClient.getBearerToken();
    if (existing) {
      return existing;
    }
    const res = await httpClient.post<SessionResponse>('/auth/session', {
      client: 'storefront-web',
    });
    httpClient.setBearerToken(res.token);
    return res.token;
  },

  async fetchProducts(category?: ProductCategory): Promise<Product[]> {
    const query =
      category && category !== ProductCategory.ALL
        ? `?category=${encodeURIComponent(category)}`
        : '';
    const res = await httpClient.get<ProductsResponse>(`/products${query}`);
    return res.products;
  },

  async validatePromoCode(code: string): Promise<PromoResponse> {
    return httpClient.post<PromoResponse>('/promo/validate', {
      code: code.trim().toUpperCase(),
    });
  },

  async createOrder(payload: CreateOrderPayload): Promise<OrderReceipt> {
    await this.ensureSessionToken();
    const res = await httpClient.post<{ order: OrderReceipt }>(
      '/orders',
      payload
    );
    return res.order;
  },

  async trackOrder(orderNumber: string): Promise<OrderReceipt> {
    const clean = orderNumber.trim().toUpperCase();
    const res = await httpClient.get<{ order: OrderReceipt }>(
      `/orders/${encodeURIComponent(clean)}`
    );
    return res.order;
  },

  async subscribeNewsletter(email: string): Promise<NewsletterResponse> {
    return httpClient.post<NewsletterResponse>('/newsletter', {
      email: email.trim(),
    });
  },

  async submitContact(payload: ContactFormData): Promise<ContactResponse> {
    await this.ensureSessionToken();
    return httpClient.post<ContactResponse>('/contact', payload);
  },
};
