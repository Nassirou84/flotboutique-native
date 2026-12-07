import type { Ionicons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';

import { API_ORIGIN } from '@/config';
import type { Photo, Product } from '@/types/product';
import { displayedPrice } from '@/utils/deal';

export type Condition = 'neuf' | 'reconditionne' | 'occasion';

export const CONDITION_LABELS: Record<Condition, string> = {
  reconditionne: 'Reconditionné A+',
  neuf: 'Neuf Scellé',
  occasion: 'Occasion Vérifiée',
};

// Backend `productCondition` values -> the app's three certified states.
export const CONDITION_FROM_API: Record<string, Condition> = {
  new: 'neuf',
  refurbished: 'reconditionne',
  used: 'occasion',
};

/** Inverse of `CONDITION_FROM_API`: the value the API's `productCondition` filter expects. */
export const CONDITION_TO_API: Record<Condition, string> = {
  neuf: 'new',
  reconditionne: 'refurbished',
  occasion: 'used',
};

/** What the product cards render. Optional fields are hidden when the API doesn't provide them. */
export type ProductView = {
  id: number;
  /** JSON-LD IRI, needed to reference the product when writing to the wishlist. */
  iri: string;
  slug?: string;
  name: string;
  brand?: string;
  condition?: Condition;
  price?: number;
  oldPrice?: number;
  /** The live deal's percentage, when the product is on a deal. */
  dealPercent?: number;
  /** Store reviews: average out of 5 and count. */
  rating?: number;
  reviewCount?: number;
  /** How much the struck-through price saves, when there is one. */
  saved?: number;
  /** Marked by the team as a "Coup de cœur". */
  sellerChoice?: boolean;
  /** Prime delivery: 10 to 15 days instead of 14 to 20. */
  primeDelivery?: boolean;
  /** Flot Care extended warranty. */
  extendedWarranty?: boolean;
  /** How many purchasable variants (storage, size, color...) this product has, when it has any. */
  variantCount?: number;
  image?: string;
  icon: ComponentProps<typeof Ionicons>['name'];
};

export const resolveImage = (url?: string) => {
  if (!url) return undefined;
  return /^https?:\/\//.test(url) ? url : `${API_ORIGIN}${url.startsWith('/') ? '' : '/'}${url}`;
};

/** URL of the photo flagged as cover, or of the first one when none is. */
export const coverPhotoUrl = (photos?: Photo[]) => (photos?.find((p) => p.isCover) ?? photos?.[0])?.url;

export function toProductView(p: Product): ProductView {
  // The deal price while a deal is live, the normal (or previous) price struck through.
  const shown = displayedPrice(p);
  const reviewCount = p.totalRates ?? 0;
  // The backend precomputes these (list, search and detail payloads alike): how many variants the product
  // has, and the lowest, deal-adjusted price across the product and its variants.
  const variantCount = p.variantCount && p.variantCount > 0 ? p.variantCount : undefined;
  return {
    id: p.id,
    iri: p['@id'],
    slug: p.slug,
    name: p.title ?? '',
    brand: p.brand,
    condition: p.productCondition ? CONDITION_FROM_API[p.productCondition] : undefined,
    price: variantCount && p.fromPrice != null ? p.fromPrice : shown.price || p.actualPrice,
    oldPrice: shown.wasPrice > 0 ? shown.wasPrice : undefined,
    dealPercent: shown.dealPercent ?? undefined,
    rating: reviewCount > 0 ? (p.productRate ?? 0) / reviewCount : undefined,
    reviewCount: reviewCount || undefined,
    saved: shown.wasPrice > shown.price ? shown.wasPrice - shown.price : undefined,
    sellerChoice: p.sellerChoice === true,
    primeDelivery: p.primeDelivery === true,
    extendedWarranty: p.extendedWarranty === true,
    variantCount,
    image: resolveImage(coverPhotoUrl(p.photos)),
    icon: 'cube-outline',
  };
}
