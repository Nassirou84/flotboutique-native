import type { BasketItem } from '@/types/basket';
import type { ActualVariant } from '@/types/product';

type PricedItem = Pick<BasketItem, 'priceAtAdd' | 'unitPrice'> & {
  quantity?: number;
  variant?: ActualVariant | null;
  product?: Pick<BasketItem['product'], 'actualPrice' | 'dealPrice' | 'deal'>;
};

/**
 * The deal price of a line while its product's deal is live and has enough units left for it, else null.
 * Lines added before a deal started keep the normal price in priceAtAdd, so the live deal must be read from the product.
 */
const liveDealPrice = (item: PricedItem): number | null => {
  const deal = item.product?.deal;
  if (!deal) return null;
  if (deal.remaining != null && deal.remaining < Math.max(1, item.quantity ?? 1)) return null;
  const price = item.variant ? item.variant.dealPrice : item.product?.dealPrice;
  if (price != null) return price;
  // Variant without its own deal price: apply the deal's percentage to the variant's price.
  const normal = item.variant?.actualPrice;
  return normal != null ? Math.round(normal * (1 - deal.percent / 100)) : null;
};

/**
 * What checkout charges for one unit now: the API's live unitPrice (deal price while live), else the live deal price
 * read from the product, else the price when added.
 */
export const basketUnitPrice = (item: PricedItem): number =>
  item.unitPrice ?? liveDealPrice(item) ?? item.priceAtAdd ?? item.product?.actualPrice ?? 0;

/** Whether the price changed since the line was added (e.g. a deal started or ended, or sold out). */
export const priceChangedSinceAdded = (item: PricedItem): boolean => {
  const now = basketUnitPrice(item);
  return item.priceAtAdd != null && now > 0 && Math.round(now) !== Math.round(item.priceAtAdd);
};

/** The discount on a line, per unit: against the normal price when at a deal price, else against the previous price. */
export function basketLineDiscount(item: BasketItem): { wasPrice: number; percent: number | null; isDeal: boolean } {
  const unit = basketUnitPrice(item);
  const normal = item.variant?.actualPrice ?? item.product.actualPrice ?? 0;
  if (normal > unit && unit > 0) {
    return { wasPrice: normal, percent: item.product.deal?.percent ?? Math.round(((normal - unit) / normal) * 100), isDeal: !!item.product.deal };
  }
  const previous = item.variant?.previousPrice ?? item.product.lastPrice ?? item.product.previousPrice ?? 0;
  if (previous > unit && unit > 0) {
    return { wasPrice: previous, percent: Math.round(((previous - unit) / previous) * 100), isDeal: false };
  }
  return { wasPrice: 0, percent: null, isDeal: false };
}

/** Text of a basket line's variant ("256 Go"), whatever shape the API stored. */
export const variantLabel = (variant?: ActualVariant | null): string | null => {
  if (!variant) return null;
  const v = variant as ActualVariant & { name?: string };
  return v.title ?? v.name ?? null;
};
