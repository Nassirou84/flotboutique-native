import type { Category, Subcategory } from './category';

export interface Photo {
  '@id'?: string;
  '@type'?: string;
  id?: number;
  url: string;
  isCover?: boolean;
}

export type Variant = { [key: string]: string | number };

/** A purchasable option (storage, config...). `actualPrice` is the FCFA price; `price` is the source currency. */
export interface ActualVariant {
  id?: string;
  title: string;
  image?: string;
  price?: number;
  actualPrice?: number;
  previousPrice?: number;
  amountSaved?: number;
  /** The variant's price while the product's deal is live; actualPrice stays the normal price. */
  dealPrice?: number | null;
}

/** A product's live deal (API `Product::getDeal()`). */
export type ProductDeal = {
  percent: number;
  /** ISO date the deal ends. */
  endsAt: string | null;
  /** Units left at the deal price; null for no limit. */
  remaining: number | null;
  campaign: { id: number | null; title: string | null; slug: string | null; color: string };
};

export type SizeType = 'clothing' | 'pants' | 'shoe' | 'baby_clothing' | 'kids_clothing' | 'kids_shoe';

export type Automobile = {
  id?: number;
  automobileType?: string | null;
  year?: number | null;
  brand?: string | null;
  model?: string | null;
  trim?: string | null;
  engyneType?: string | null;
  transmissionType?: string | null;
  bodyStyle?: string | null;
};

export type CarCompatibility = { id?: number; automobile?: Automobile | null };

export type ProductDetail = { [key: string]: string | number | boolean | undefined };

/** `new`, `refurbished` and `used` are the values the backend currently returns. */
export type ProductCondition = 'new' | 'refurbished' | 'used' | (string & {});

export interface Product {
  '@id': string;
  '@type': string;
  id: number;
  uid?: string;
  title?: string;
  category?: Category;
  subcategory?: Subcategory;
  variants?: Variant[];
  actualVariants?: ActualVariant[];
  /** How many variants (options) the customer can pick from; 0 for a product without variants. On list, search and detail payloads alike. */
  variantCount?: number;
  /** The lowest price across the product and its variants (deal-adjusted), for "À partir de" listing cards. Null without variants. */
  fromPrice?: number | null;
  createdAt?: string;
  updatedAt?: string;
  scrappingUrl?: string;
  seller?: string;
  sellerChoice?: boolean;
  /** Prime delivery: arrives in 10 to 15 days instead of 14 to 20. */
  primeDelivery?: boolean;
  brand?: string;
  photos?: Photo[];
  description?: string;
  usdPrice?: number;
  isAvailable?: boolean;
  customerSays?: string;
  features?: string[];
  details?: ProductDetail[];
  slug?: string;
  /** Selling price in local currency (FCFA). */
  actualPrice?: number;
  previousPrice?: number;
  productCondition?: ProductCondition;
  overallRating?: number;
  acceptReturn?: boolean;
  lastPrice?: number;
  amountSaved?: number;
  /** Price while a deal is live, null otherwise; actualPrice always stays the normal price. */
  dealPrice?: number | null;
  /** The live deal, null when there is none. */
  deal?: ProductDeal | null;
  /** Set by the admin: covered by an extended warranty. */
  extendedWarranty?: boolean | null;
  /** Set by the admin: show the condition block on the product page. */
  showConditionChart?: boolean | null;
  /** The store's own reviews: sum of the live rates (average = productRate / totalRates). */
  productRate?: number | null;
  /** How many live reviews the product has. */
  totalRates?: number | null;
  carCompatibilities?: CarCompatibility[];
  /** Set by the admin: a size must be picked to add this product to the basket. */
  sizeSupport?: boolean | null;
  sizeType?: SizeType | null;
  /** Sizes the customer can pick, in display order. Only on product payloads, not basket ones. */
  sizeOptions?: string[];
}
