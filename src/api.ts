import type { Product } from './types/Product';
import type { CartItem, Order, OrderStatus, SavedAddress, ShippingSettings, UserProfile } from './types/Store';

export interface Account extends UserProfile {
  id: number;
  admin?: boolean;
  token?: string;
}

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export interface CategoryDto {
  id: number;
  name: string;
  description: string | null;
}

export interface FragranceDto {
  id: number;
  name: string;
}

export interface CandleSizeDto {
  id: number;
  weightGrams: number;
}

export interface VariantDto {
  id: number;
  sku: string;
  fragranceId: number;
  fragrance: string;
  sizeId: number;
  weightGrams: number;
  price: number;
  stock: number;
  active: boolean;
}

export interface ImageDto {
  id: number;
  imageUrl: string;
  primary: boolean;
}

export interface ProductSummaryDto {
  id: number;
  name: string;
  categoryId: number;
  categoryName: string;
  active: boolean;
}

export interface ProductDetailDto {
  id: number;
  name: string;
  description: string | null;
  categoryId: number;
  categoryName: string;
  active: boolean;
  variants: VariantDto[];
  images: ImageDto[];
}

export interface ProductRequestPayload {
  categoryId: number;
  name: string;
  description: string;
}

export interface VariantCreatePayload {
  fragranceId: number;
  sizeId: number;
  sku: string;
  price: number;
  stock: number;
}

export interface VariantUpdatePayload {
  sku: string;
  price: number;
  active: boolean;
}

async function call<T>(
  path: string,
  method = 'GET',
  body?: unknown,
  token?: string | null
): Promise<T> {
  const headers: Record<string, string> = {};
  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  const res = await fetch(`/api${path}`, {
    method,
    headers: Object.keys(headers).length > 0 ? headers : undefined,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  if (!res.ok) {
    let message = `Request failed (${res.status})`;
    try {
      const parsed = JSON.parse(text);
      message = parsed.detail ?? parsed.message ?? message;
    } catch {
      // not JSON
    }
    throw new ApiError(res.status, message);
  }
  return (text ? JSON.parse(text) : undefined) as T;
}

interface Detail {
  id: number;
  name: string;
  categoryName: string;
  variants: { id: number; sku: string; price: number; stock: number }[];
  images: { imageUrl: string; primary: boolean }[];
}

export async function fetchProducts(): Promise<Product[]> {
  const list = await call<{ items: { id: number }[] }>('/products?size=100');
  const details = await Promise.all(list.items.map(p => call<Detail>(`/products/${p.id}`)));
  return details
    .filter(d => d.variants.length > 0)
    .map(d => {
      const variant = d.variants.find(v => v.stock > 0) ?? d.variants[0];
      const image = (d.images.find(i => i.primary) ?? d.images[0])?.imageUrl ?? '';
      return {
        id: d.id,
        variantId: variant.id,
        name: d.name,
        code: variant.sku,
        price: variant.price,
        image,
        category: d.categoryName,
        stock: variant.stock,
        soldOut: variant.stock === 0,
        imageFit: image.includes('daisy-candles-poster') ? 'contain' : 'cover',
      };
    });
}

export const login = (email: string, password: string) =>
  call<Account>('/auth/login', 'POST', { email, password });

export async function signUp(name: string, email: string, password: string) {
  const roles = await call<{ id: number; roleName: string }[]>('/roles');
  const role = roles.find(r => r.roleName === 'CUSTOMER');
  if (!role) throw new Error('CUSTOMER role is missing. Run seed.mjs first.');
  await call(`/users?roleId=${role.id}`, 'POST', { name, email, password });
  return login(email, password);
}

export const getUser = (id: number) => call<Account>(`/users/${id}`);

export const updateUser = (id: number, profile: UserProfile) =>
  call<Account>(`/users/${id}`, 'PUT', profile);

interface ApiAddress {
  id: number;
  label: string | null;
  fullName: string;
  phone: string;
  line1: string;
  line2: string | null;
  city: string;
  state: string;
  pincode: string;
  defaultAddress: boolean | null;
}

export async function fetchAddresses(userId: number): Promise<SavedAddress[]> {
  const list = await call<ApiAddress[]>(`/users/${userId}/addresses`);
  return list.map(a => ({
    id: String(a.id),
    label: a.label ?? 'Home',
    fullName: a.fullName,
    line1: a.line1,
    cityStatePin: `${a.city}, ${a.state} ${a.pincode}`,
    phone: a.phone,
    isDefault: Boolean(a.defaultAddress),
  }));
}

export async function addAddress(
  userId: number,
  a: Omit<SavedAddress, 'id'> & { city?: string; state?: string; pincode?: string }
) {
  let city = a.city?.trim() ?? '';
  let state = a.state?.trim() ?? '';
  let pincode = a.pincode?.trim() ?? '';
  if (!city || !state || !pincode) {
    const match = a.cityStatePin.trim().match(/^(.+?),\s*(.+?)[\s,-]+(\d{6})$/);
    if (!match) throw new Error('Please enter City, State, and a 6-digit PIN code.');
    [, city, state, pincode] = match;
  }
  if (!/^\d{6}$/.test(pincode)) {
    throw new Error('PIN code must be exactly 6 digits (e.g. 600001).');
  }
  const phone = a.phone.replace(/[^0-9+]/g, '');
  if (!/^[0-9+]{10,15}$/.test(phone)) {
    throw new Error('Phone number must be 10 to 15 digits (e.g. 9876543210).');
  }
  await call(`/users/${userId}/addresses`, 'POST', {
    label: a.label.trim() || 'Home',
    fullName: a.fullName.trim(),
    phone,
    line1: a.line1.trim(),
    city,
    state,
    pincode,
    defaultAddress: Boolean(a.isDefault),
  });
}

export const setDefaultAddress = (userId: number, id: string) =>
  call(`/users/${userId}/addresses/${id}/default`, 'PUT');

export const deleteAddress = (userId: number, id: string) =>
  call(`/users/${userId}/addresses/${id}`, 'DELETE');

interface ApiOrder {
  id: number;
  status: OrderStatus;
  total: number;
  createdAt: string;
  discount?: number;
  shippingFee?: number;
  giftWrap?: boolean;
  giftWrapFee?: number;
  items: {
    variantId: number;
    productName: string;
    quantity: number;
    unitPrice: number;
    imageUrl?: string | null;
  }[];
}

export async function fetchOrders(userId: number, products: Product[]): Promise<Order[]> {
  const list = await call<ApiOrder[]>(`/users/${userId}/orders`);
  return list.map(o => ({
    id: `SRN-${o.id}`,
    date: new Date(o.createdAt).toLocaleDateString('en-GB', {
      day: '2-digit', month: 'short', year: 'numeric',
    }),
    status: o.status,
    total: o.total,
    discount: o.discount ?? 0,
    shippingFee: o.shippingFee ?? 0,
    giftWrap: Boolean(o.giftWrap),
    giftWrapFee: o.giftWrapFee ?? 0,
    items: o.items.map(i => ({
      name: i.productName,
      quantity: i.quantity,
      price: i.unitPrice,
      image: i.imageUrl || products.find(p => p.variantId === i.variantId)?.image || '',
    })),
  }));
}

export interface AdminOrderDto {
  id: number;
  status: OrderStatus;
  total: number;
  createdAt: string;
  paymentStatus: string | null;
  adminNote: string | null;
  discount: number;
  shippingFee: number;
  giftWrap: boolean;
  giftWrapFee: number;
  customerName: string;
  customerEmail: string;
  deliveryName: string;
  deliveryPhone: string;
  deliveryAddress: string;
  items: {
    variantId: number;
    productName: string;
    variantLabel: string;
    unitPrice: number;
    quantity: number;
    lineTotal: number;
    imageUrl: string | null;
  }[];
}

export const fetchShippingSettings = () =>
  call<ShippingSettings>('/settings/shipping');

export const updateShippingSettings = (token: string, body: ShippingSettings) =>
  call<ShippingSettings>('/admin/settings/shipping', 'PUT', body, token);

export const fetchAdminOrders = (token: string, status?: OrderStatus) =>
  call<AdminOrderDto[]>(
    status ? `/admin/orders?status=${encodeURIComponent(status)}` : '/admin/orders',
    'GET',
    undefined,
    token
  );

export const updateOrderStatus = (token: string, orderId: number, value: OrderStatus) =>
  call<void>(`/admin/orders/${orderId}/status?value=${encodeURIComponent(value)}`, 'PATCH', undefined, token);

export const updateOrderNote = (token: string, orderId: number, note: string) =>
  call<AdminOrderDto>(`/admin/orders/${orderId}/note`, 'PATCH', { note }, token);

// Copies the browser cart to the server, then places the order
export async function placeOrder(
  userId: number,
  items: CartItem[],
  addressId: string,
  promoCode: string | null,
  giftWrap: boolean
) {
  const path = `/users/${userId}/cart`;
  const server = await call<{ items: { variantId: number }[] }>(path);
  for (const line of server.items) {
    if (!items.some(i => i.product.variantId === line.variantId)) {
      await call(`${path}/items`, 'PUT', { variantId: line.variantId, quantity: 0 });
    }
  }
  for (const { product, quantity } of items) {
    await call(`${path}/items`, 'PUT', { variantId: product.variantId, quantity });
  }
  const order = await call<{ id: number }>(`/users/${userId}/orders`, 'POST', {
    addressId: Number(addressId),
    promoCode,
    giftWrap,
  });
  return `SRN-${order.id}`;
}

// Public catalog lists
export const fetchCategories = () => call<CategoryDto[]>('/categories');
export const fetchFragrances = () => call<FragranceDto[]>('/fragrances');
export const fetchSizes = () => call<CandleSizeDto[]>('/sizes');

// Admin catalog CRUD
export const createCategory = (token: string, body: { name: string; description: string }) =>
  call<CategoryDto>('/admin/categories', 'POST', body, token);
export const updateCategory = (token: string, id: number, body: { name: string; description: string }) =>
  call<CategoryDto>(`/admin/categories/${id}`, 'PUT', body, token);
export const deleteCategory = (token: string, id: number) =>
  call<void>(`/admin/categories/${id}`, 'DELETE', undefined, token);

export const createFragrance = (token: string, body: { name: string }) =>
  call<FragranceDto>('/admin/fragrances', 'POST', body, token);
export const updateFragrance = (token: string, id: number, body: { name: string }) =>
  call<FragranceDto>(`/admin/fragrances/${id}`, 'PUT', body, token);
export const deleteFragrance = (token: string, id: number) =>
  call<void>(`/admin/fragrances/${id}`, 'DELETE', undefined, token);

export const createSize = (token: string, body: { weightGrams: number }) =>
  call<CandleSizeDto>('/admin/sizes', 'POST', body, token);
export const updateSize = (token: string, id: number, body: { weightGrams: number }) =>
  call<CandleSizeDto>(`/admin/sizes/${id}`, 'PUT', body, token);
export const deleteSize = (token: string, id: number) =>
  call<void>(`/admin/sizes/${id}`, 'DELETE', undefined, token);

// Admin products, variants, images
export async function fetchAdminProducts(token: string): Promise<ProductDetailDto[]> {
  const list = await call<{ items: ProductSummaryDto[] }>(
    '/admin/products?size=100',
    'GET',
    undefined,
    token
  );
  return Promise.all(
    list.items.map(p => call<ProductDetailDto>(`/admin/products/${p.id}`, 'GET', undefined, token))
  );
}

export const createProduct = (token: string, body: ProductRequestPayload) =>
  call<ProductDetailDto>('/admin/products', 'POST', body, token);

export const updateProduct = (token: string, id: number, body: ProductRequestPayload) =>
  call<ProductDetailDto>(`/admin/products/${id}`, 'PUT', body, token);

export const setProductActive = (token: string, id: number, value: boolean) =>
  call<void>(`/admin/products/${id}/active?value=${value}`, 'PATCH', undefined, token);

export const addVariant = (token: string, productId: number, body: VariantCreatePayload) =>
  call<VariantDto>(`/admin/products/${productId}/variants`, 'POST', body, token);

export const updateVariant = (token: string, variantId: number, body: VariantUpdatePayload) =>
  call<VariantDto>(`/admin/variants/${variantId}`, 'PUT', body, token);

export const adjustVariantStock = (token: string, variantId: number, delta: number) =>
  call<VariantDto>(`/admin/variants/${variantId}/stock`, 'PATCH', { delta }, token);

export const addProductImage = (
  token: string,
  productId: number,
  body: { imageUrl: string; primary: boolean }
) => call<ImageDto>(`/admin/products/${productId}/images`, 'POST', body, token);

export const deleteProductImage = (token: string, imageId: number) =>
  call<void>(`/admin/images/${imageId}`, 'DELETE', undefined, token);

export async function uploadProductImage(token: string, file: File): Promise<string> {
  const form = new FormData();
  form.append('file', file);
  const res = await fetch('/api/admin/uploads', {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: form,
  });
  const text = await res.text();
  if (!res.ok) {
    let message = `Upload failed (${res.status})`;
    try {
      const parsed = JSON.parse(text);
      message = parsed.detail ?? parsed.message ?? message;
    } catch {
      // not JSON
    }
    throw new ApiError(res.status, message);
  }
  const data = JSON.parse(text) as { url: string };
  return data.url;
}
