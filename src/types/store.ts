export enum ProductCategory {
  ALL = 'All',
  MENS_THOBE = "Men's Thobe",
  MENS_KURTA = "Men's Kurta",
  MENS_PANJABI = "Men's Panjabi",
  WOMENS_ABAYA = "Women's Abaya",
  WOMENS_HIJAB = "Women's Hijab",
}

export enum PaymentMethod {
  CARD = 'CARD',
  COD = 'COD',
}

export enum OrderStatus {
  CONFIRMED = 'Confirmed — Preparing Shipment',
  SHIPPED = 'In Transit — Worldwide Express',
  DELIVERED = 'Delivered',
}

export interface CategoryItem {
  id: string;
  name: ProductCategory;
  shortLabel: string;
  image: string;
  description: string;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  category: ProductCategory;
  price: number;
  originalPrice: number;
  image: string;
  description: string;
  fabric: string;
  care: string;
  sizes: string[];
  colors: { name: string; hex: string }[];
  featured: boolean;
  stockCount: number;
  arrivalDate: string;
  tag?: string;
}

export interface CartItem {
  product: Product;
  size: string;
  color: string;
  quantity: number;
}

export interface CheckoutFormData {
  fullName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  postalCode: string;
  country: string;
  paymentMethod: PaymentMethod;
  cardNumber: string;
  cardExpiry: string;
  cardCvv: string;
}

export interface OrderItemSummary {
  productId: string;
  name: string;
  size: string;
  color: string;
  quantity: number;
  unitPrice: number;
}

export interface OrderReceipt {
  orderNumber: string;
  createdAt: string;
  status: OrderStatus;
  customerName: string;
  email: string;
  phone: string;
  shippingAddress: string;
  paymentMethod: PaymentMethod;
  promoCode?: string;
  subtotal: number;
  discount: number;
  shippingFee: number;
  total: number;
  items: OrderItemSummary[];
}

export interface BlogPost {
  id: string;
  title: string;
  category: string;
  readTime: string;
  publishedAt: string;
  excerpt: string;
  paragraphs: string[];
  visualType: 'mosque' | 'manuscript' | 'lantern';
  relatedCategory: ProductCategory;
}

export interface Testimonial {
  id: string;
  name: string;
  role: string;
  location: string;
  rating: number;
  quote: string;
  initials: string;
}

export interface ContactFormData {
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
}

export type ValidationErrors<T> = Partial<Record<keyof T, string>>;
