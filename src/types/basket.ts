import type { ActualVariant, Product } from './product';

export interface Basket {
  '@type': 'basket';
  '@id': string;
  id: number;
  basketItems: BasketItem[];
  uid: string;
  createdAt: string;
}

export interface BasketItem {
  '@type': 'basket_item';
  '@id': string;
  id: number;
  product: Product;
  createdAt: string;
  priceAtAdd: number;
  /** What checkout charges now for one unit (the deal price while a deal is live). */
  unitPrice?: number | null;
  quantity: number;
  variant?: ActualVariant | null;
  /** Size picked by the customer ("M", "42EU/9US"); null for products not sold by size. */
  size?: string | null;
  /** Added from the "often bought together" sheet. */
  isFromRelated?: boolean;
  basket: Basket;
}
