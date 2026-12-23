export type OrderStatus = 'new' | 'confirmed' | 'processing' | 'shipped' | 'completed' | 'cancelled';

export type PaymentMethod = 'cod' | 'bankak';

export interface Category {
  id: string;
  name: string;
  englishName: string;
  slug: string;
  description: string;
  image: string;
}

export interface ProductVariant {
  id: string;
  name: string;
  image: string;
  stock: number;
  price?: number;
  sortOrder?: number;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  shortDescription: string;
  description: string;
  price: number;
  originalPrice?: number;
  categoryId: string;
  brand: string;
  image: string;
  variants: string[];
  variantOptions?: ProductVariant[];
  inStock: boolean;
  isBestSeller: boolean;
  isNew: boolean;
  isFeatured: boolean;
  isDemo?: boolean;
  notes?: string[];
  createdAt: string;
}

export interface CartItem {
  productId: string;
  variant: string;
  quantity: number;
}

export interface OrderItem {
  productId: string;
  productName: string;
  variant: string;
  price: number;
  quantity: number;
  image: string;
}

export interface CustomerInfo {
  fullName: string;
  phone: string;
  state: string;
  city: string;
  address: string;
  paymentMethod?: PaymentMethod;
  notes?: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  customer: CustomerInfo;
  items: OrderItem[];
  total: number;
  status: OrderStatus;
  createdAt: string;
}

export interface SiteContent {
  brandName: string;
  heroEyebrow: string;
  heroTitle: string;
  heroSubtitle: string;
  heroCtaText: string;
  heroImage: string;
  aboutStoryTitle: string;
  aboutStoryBody: string;
  phone: string;
  whatsapp: string;
  email: string;
  address: string;
  workingHours: string;
  currency: string;
  shippingNote: string;
  featuredBrands: string[];
}

export type MessageStatus = 'new' | 'read' | 'replied';

export interface CustomerMessage {
  id: string;
  customerName: string;
  phone: string;
  subject: string;
  message: string;
  status: MessageStatus;
  createdAt: string;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export type ToastTone = 'plum' | 'gold' | 'rose';

export interface ToastMessage {
  id: string;
  text: string;
  tone: ToastTone;
  actionLabel?: string;
  onAction?: () => void;
}

export type AppRoute =
  | { name: 'home' }
  | { name: 'products'; categorySlug?: string; filter?: 'all' | 'bestsellers' | 'new' | 'offers'; brand?: string }
  | { name: 'product'; slug: string }
  | { name: 'categories' }
  | { name: 'wishlist' }
  | { name: 'cart' }
  | { name: 'checkout' }
  | { name: 'about' }
  | { name: 'contact' }
  | { name: 'terms' }
  | { name: 'faq' }
  | { name: 'admin' }
  | { name: 'not-found' };
