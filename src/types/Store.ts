import type { Product } from './Product';

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface UserProfile {
  name: string;
  email: string;
  phone: string;
}

export interface SavedAddress {
  id: string;
  label: string;
  fullName: string;
  line1: string;
  cityStatePin: string;
  phone: string;
  isDefault?: boolean;
}

export interface OrderItem {
  name: string;
  quantity: number;
  price: number;
  image: string;
}

export type OrderStatus = 'PLACED' | 'ACCEPTED' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED';

export interface ShippingSettings {
  shippingFee: number;
  freeShippingMin: number;
  giftWrapEnabled: boolean;
  giftWrapFee: number;
}

export interface Order {
  id: string;
  date: string;
  status: OrderStatus;
  items: OrderItem[];
  total: number;
  discount?: number;
  shippingFee?: number;
  giftWrap?: boolean;
  giftWrapFee?: number;
}
