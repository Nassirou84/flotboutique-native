import type { Product, SizeType } from '@/types/product';

// Mirror of the API's SizeTypeEnum::sizes(). Basket payloads carry the product's sizeType but not its
// sizeOptions, so this is what the basket uses to let the customer fix a missing size. Exported for the size
// chart, which shows the EU/US equivalent per row.
export const SHOE_EU_TO_US: [number, string][] = [
  [36, '4'], [37, '4.5'], [38, '5.5'], [39, '6'], [40, '7'], [41, '8'], [42, '9'],
  [43, '10'], [44, '11'], [45, '12'], [46, '13'], [47, '14'], [48, '15'], [49, '16'],
];

// EU kids shoe size with its US kids equivalent (C = toddler/little kid, Y = youth).
export const KIDS_SHOE_EU_TO_US: [number, string][] = [
  [16, '1C'], [17, '2C'], [18, '3C'], [19, '4C'], [20, '5C'], [21, '5.5C'], [22, '6.5C'], [23, '7C'], [24, '8C'],
  [25, '8.5C'], [26, '9.5C'], [27, '10C'], [28, '11C'], [29, '11.5C'], [30, '12.5C'], [31, '13C'], [32, '1Y'],
  [33, '2Y'], [34, '2.5Y'], [35, '3.5Y'],
];

export const SIZES_BY_TYPE: Record<SizeType, string[]> = {
  clothing: ['XXS', 'XS', 'S', 'M', 'L', 'XL', 'XXL', '3XL', '4XL'],
  // Waist size in inches
  pants: Array.from({ length: 21 }, (_, i) => String(24 + i)),
  shoe: SHOE_EU_TO_US.map(([eu, us]) => `${eu}EU/${us}US`),
  // Newborn, then age in months
  baby_clothing: ['NB', '0-3M', '3-6M', '6-9M', '9-12M', '12-18M', '18-24M'],
  // US toddler sizes (2T = 2 years), then kids sizes
  kids_clothing: ['2T', '3T', '4T', '5T', '6', '7', '8', '10', '12', '14', '16'],
  kids_shoe: KIDS_SHOE_EU_TO_US.map(([eu, us]) => `${eu}EU/${us}`),
};

export const SIZE_TYPE_LABELS: Record<SizeType, string> = {
  clothing: 'Taille',
  pants: 'Tour de taille (pouces)',
  shoe: 'Pointure',
  baby_clothing: 'Taille bébé',
  kids_clothing: 'Taille enfant',
  kids_shoe: 'Pointure enfant',
};

type SizedProduct = Pick<Product, 'sizeSupport' | 'sizeType' | 'sizeOptions'>;

/** Sizes the customer can pick for this product; empty when it isn't sold by size. */
export function getSizeOptions(product?: SizedProduct | null): string[] {
  if (!product) return [];
  if (product.sizeOptions?.length) return product.sizeOptions;
  if (product.sizeSupport !== true || !product.sizeType) return [];
  return SIZES_BY_TYPE[product.sizeType] ?? [];
}

/** Whether a size must be picked before this product can go in the basket (same rule as Product::requiresSize()). */
export const requiresSize = (product?: SizedProduct | null) => getSizeOptions(product).length > 0;

/** Whether a basket line still needs a size before checkout. */
export const isMissingSize = (item: { product: SizedProduct; size?: string | null }) => requiresSize(item.product) && !item.size;

/** Optional sizes compared as equal when both are "no size" (null, undefined, ''). */
export const isSameSize = (a?: string | null, b?: string | null) => (a || null) === (b || null);
