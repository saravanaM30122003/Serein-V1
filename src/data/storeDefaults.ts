import type { Order, SavedAddress, UserProfile } from '../types/Store';

export const FREE_GIFT_WRAP_THRESHOLD = 999;
export const STANDARD_SHIPPING_FEE = 79;

export const defaultProfile: UserProfile = {
  name: 'Ananya Sharma',
  email: 'ananya.sharma@example.com',
  phone: '+91 98765 43210',
};

export const defaultAddresses: SavedAddress[] = [
  {
    id: 'addr-1',
    label: 'Home',
    fullName: 'Ananya Sharma',
    line1: '14 Rose Garden Lane, Indiranagar',
    cityStatePin: 'Bengaluru, Karnataka 560038',
    phone: '+91 98765 43210',
    isDefault: true,
  },
  {
    id: 'addr-2',
    label: 'Studio',
    fullName: 'Ananya Sharma',
    line1: '2nd Floor, Blossom Arcade, Koramangala',
    cityStatePin: 'Bengaluru, Karnataka 560034',
    phone: '+91 98765 43210',
  },
];

export const defaultOrders: Order[] = [
  {
    id: 'SRN-2026-1042',
    date: '12 Dec 2026',
    status: 'Delivered',
    items: [
      {
        name: 'Serein Sandalwood Soy Wax Jar Candle',
        quantity: 1,
        price: 499,
        image: '/products/sandalwood-jar-candle.jpg',
      },
      {
        name: 'Serein Pink Peony Wax Flower Card',
        quantity: 2,
        price: 149,
        image: '/products/peony-wax-flower-card.jpg',
      },
    ],
    total: 797,
  },
  {
    id: 'SRN-2026-1018',
    date: '28 Nov 2026',
    status: 'Delivered',
    items: [
      {
        name: 'Daisy Topped Glass Jar Candles (Set of 3)',
        quantity: 1,
        price: 699,
        image: '/products/daisy-glass-jar-candles.jpg',
      },
      {
        name: 'Pastel Daisy Lavender Wax Melts',
        quantity: 1,
        price: 249,
        image: '/products/lavender-daisy-wax-melts.jpg',
      },
    ],
    total: 948,
  },
];
