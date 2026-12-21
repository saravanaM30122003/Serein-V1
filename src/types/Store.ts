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

export interface Order {
  id: string;
  date: string;
  status: 'Delivered' | 'Processing' | 'Shipped';
  items: OrderItem[];
  total: number;
}
