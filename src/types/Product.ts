
export interface Product {
  id: number;
  variantId: number;
  name: string;
  code: string;
  price: number;
  image: string;
  category: string;
  stock?: number;
  soldOut?: boolean;
  imageFit?: 'cover' | 'contain';
}
