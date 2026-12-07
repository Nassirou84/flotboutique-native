import { keepPreviousData, useInfiniteQuery, useQuery } from '@tanstack/react-query';
import { isCancel } from 'axios';

import axios from '@/api/client';
import type { Product } from '@/types/product';

/** Catalogue order; `relevance` only exists on the search engine. */
export type ProductSort = 'relevance' | 'newest' | 'price-asc' | 'price-desc';

export type GetAllProductsFilters = {
  title?: string;
  category?: string;
  subcategory?: string;
  /** `new`, `refurbished` or `used` (exact match). */
  productCondition?: string;
  /** Inclusive bounds on the displayed price, in the storefront currency. */
  minPrice?: number;
  maxPrice?: number;
  sellerChoice?: boolean;
  primeDelivery?: boolean;
  sort?: ProductSort;
  extendedWarranty?: boolean;
  newArrivals?: boolean;
  /** Only products on a live deal; `deal` narrows to one campaign (its slug). */
  onDeal?: boolean;
  deal?: string;
  /** Products of a collection (its id). Search engine only. */
  collection?: number;
  brand?: string[];
  /** Sizes (clothing, shoes). Search engine only. */
  size?: string[];
  /** Any other facet the search engine offers, sent as is (`name: value` or `name[]: values`). Search engine only. */
  facetParams?: Record<string, string | string[]>;
  itemsPerPage?: number;
};

/** A facet returned by the search engine with the results (counts per value). */
export type SearchFilter = (
  | { name: string; type: 'term'; multiple: boolean; values: { value: string; count: number; selected: boolean }[] }
  | { name: string; type: 'range'; min: number | null; max: number | null; selected: { min: number | null; max: number | null } }
  | { name: string; type: 'boolean'; count: number; selected: boolean }
) & { essential: boolean };

export type ProductsPage = { products: Product[]; totalItems: number; filters?: SearchFilter[]; keywords?: string[] };

const ORDER_CLAUSES: Record<Exclude<ProductSort, 'relevance'>, string> = {
  newest: '[createdAt]=desc',
  'price-asc': '[usdPrice]=asc',
  'price-desc': '[usdPrice]=desc',
};

const SEARCH_ORDERS: Record<ProductSort, string> = {
  relevance: 'relevance',
  newest: 'newest',
  'price-asc': 'price_asc',
  'price-desc': 'price_desc',
};

export const getAllProducts = async (page: number, filters: GetAllProductsFilters, signal?: AbortSignal): Promise<ProductsPage> => {
  const params = new URLSearchParams();
  params.append('page', page.toString());
  params.append('isAvailable', '1');
  if (filters.itemsPerPage) params.append('itemsPerPage', String(filters.itemsPerPage));

  if (filters.title) params.append('title', filters.title);
  if (filters.productCondition) params.append('productCondition', filters.productCondition);
  if (filters.minPrice !== undefined) params.append('minPrice', String(filters.minPrice));
  if (filters.maxPrice !== undefined) params.append('maxPrice', String(filters.maxPrice));
  if (filters.sellerChoice) params.append('sellerChoice', 'true');
  if (filters.primeDelivery) params.append('primeDelivery', 'true');
  if (filters.category) params.append('category.title', filters.category);
  if (filters.subcategory) params.append('subcategory.title', filters.subcategory);

  const sort = filters.sort && filters.sort !== 'relevance' ? filters.sort : 'newest';
  const response = await axios.get(`/products?${params.toString()}&order${ORDER_CLAUSES[sort]}`, { signal });
  return { products: response.data['member'], totalItems: response.data['totalItems'] };
};

/** A product as the search engine returns it (flatter than the API Platform resource). */
type SearchHit = {
  '@id'?: string | null;
  iri?: string | null;
  id: number;
  uid: string;
  slug?: string;
  title?: string;
  coverImage?: string | null;
  actualPrice?: number;
  lastPrice?: number | null;
  amountSaved?: number | null;
  productCondition?: string;
  sellerChoice?: boolean;
  primeDelivery?: boolean;
  extendedWarranty?: boolean;
  productRate?: number | null;
  totalRates?: number | null;
  dealPrice?: number | null;
  onDeal?: boolean;
  dealPercent?: number | null;
  dealEndsAt?: string | null;
  dealCampaign?: { id: number | null; slug: string | null; title: string | null } | null;
  brand?: string | null;
  variantCount?: number;
  fromPrice?: number | null;
};

const searchHitToProduct = (hit: SearchHit): Product => ({
  ...hit,
  '@id': hit['@id'] ?? hit.iri ?? `/api/products/${hit.id}`,
  '@type': 'Product',
  lastPrice: hit.lastPrice ?? undefined,
  amountSaved: hit.amountSaved ?? undefined,
  brand: hit.brand ?? undefined,
  photos: hit.coverImage ? [{ url: hit.coverImage, isCover: true }] : [],
  dealPrice: hit.onDeal ? (hit.dealPrice ?? null) : null,
  deal:
    hit.onDeal && hit.dealPercent
      ? {
          percent: hit.dealPercent,
          endsAt: hit.dealEndsAt ?? null,
          remaining: null,
          campaign: { id: hit.dealCampaign?.id ?? null, title: hit.dealCampaign?.title ?? null, slug: hit.dealCampaign?.slug ?? null, color: '' },
        }
      : null,
});

/** GET /api/search/products (Elasticsearch): typo-tolerant search, relevance order and facets. */
export const searchProducts = async (page: number, filters: GetAllProductsFilters, signal?: AbortSignal): Promise<ProductsPage> => {
  const params: Record<string, string | string[]> = { page: String(page) };
  if (filters.itemsPerPage) params.itemsPerPage = String(filters.itemsPerPage);
  if (filters.title?.trim()) params.q = filters.title.trim();
  if (filters.category) params.category = filters.category;
  if (filters.subcategory) params.subcategory = filters.subcategory;
  if (filters.productCondition) params.productCondition = filters.productCondition;
  if (filters.minPrice !== undefined) params.minPrice = String(filters.minPrice);
  if (filters.maxPrice !== undefined) params.maxPrice = String(filters.maxPrice);
  if (filters.sellerChoice) params.sellerChoice = 'true';
  if (filters.primeDelivery) params.primeDelivery = 'true';
  if (filters.newArrivals) params.newArrivals = 'true';
  if (filters.extendedWarranty) params.extendedWarranty = 'true';
  if (filters.onDeal) params.onDeal = 'true';
  if (filters.deal) params.deal = filters.deal;
  if (filters.collection) params.collection = String(filters.collection);
  if (filters.brand?.length) params.brand = filters.brand;
  if (filters.size?.length) params.size = filters.size;
  for (const [name, value] of Object.entries(filters.facetParams ?? {})) {
    if (Array.isArray(value) ? value.length > 0 : value) params[name] = value;
  }
  if (filters.sort) params.order = SEARCH_ORDERS[filters.sort];

  const { data } = await axios.get<{ totalItems: number; member: SearchHit[]; filters?: SearchFilter[]; keywords?: string[] }>(
    '/search/products',
    { params, signal },
  );
  return {
    products: data.member.map(searchHitToProduct),
    totalItems: data.totalItems,
    filters: (data.filters ?? []).filter((f) => f.name !== 'acceptReturn'),
    keywords: data.keywords ?? [],
  };
};

// When the search engine is down, use the classic catalogue for a while instead of failing every request.
const RETRY_SEARCH_AFTER_MS = 5 * 60 * 1000;
let searchUnavailableUntil = 0;

export const searchProductsWithFallback = async (page: number, filters: GetAllProductsFilters, signal?: AbortSignal): Promise<ProductsPage> => {
  // Collections and deal campaigns only exist on the search engine: there's no catalogue fallback for them, so
  // always call it directly rather than honoring the "down" cooldown below (that cooldown exists to avoid
  // retrying when the plain catalogue can serve the request instead — it never can here).
  if (filters.collection || filters.deal) return searchProducts(page, filters, signal);

  if (Date.now() >= searchUnavailableUntil) {
    try {
      return await searchProducts(page, filters, signal);
    } catch (error) {
      if (isCancel(error)) throw error;
      searchUnavailableUntil = Date.now() + RETRY_SEARCH_AFTER_MS;
    }
  }
  return getAllProducts(page, filters, signal);
};

/** Products like this one (search engine), else the rest of its category. */
export const useSimilarProducts = (productId?: number, category?: string) =>
  useQuery({
    queryKey: ['SIMILAR_PRODUCTS', productId, category],
    enabled: !!productId,
    queryFn: async ({ signal }): Promise<Product[]> => {
      if (Date.now() >= searchUnavailableUntil) {
        try {
          const { data } = await axios.get<{ totalItems: number; member: SearchHit[] }>(`/search/products/${productId}/similar`, {
            params: { page: '1', itemsPerPage: '12' },
            signal,
          });
          if (data.totalItems > 0) return data.member.map(searchHitToProduct);
        } catch (error) {
          if (isCancel(error)) throw error;
          if ((error as { status?: number })?.status !== 404) searchUnavailableUntil = Date.now() + RETRY_SEARCH_AFTER_MS;
        }
      }
      if (!category) return [];
      const catalog = await getAllProducts(1, { category }, signal);
      return catalog.products.filter((p) => p.id !== productId).slice(0, 12);
    },
  });

export const useGetProducts = (filters: GetAllProductsFilters = {}) =>
  useInfiniteQuery({
    queryKey: ['GET_ALL_PRODUCTS', filters],
    queryFn: ({ pageParam, signal }) => searchProductsWithFallback(pageParam, filters, signal),
    initialPageParam: 1,
    // Keep the list on screen while a new filter or sort loads, instead of flashing the loader.
    placeholderData: keepPreviousData,
    getNextPageParam: (last, pages) => {
      const loaded = pages.reduce((n, p) => n + p.products.length, 0);
      return last.products.length > 0 && loaded < last.totalItems ? pages.length + 1 : undefined;
    },
  });

/**
 * The filters the search engine offers for these filters' results (with counts) and how many products match.
 * Fetches a single product: only the facets and the total are used. Empty facets when the search engine is down.
 */
export const useSearchFacets = (filters: GetAllProductsFilters, enabled = true) =>
  useQuery({
    queryKey: ['SEARCH_FACETS', filters],
    queryFn: async ({ signal }) => {
      const page = await searchProducts(1, { ...filters, itemsPerPage: 1 }, signal);
      return { facets: page.filters ?? [], totalItems: page.totalItems };
    },
    enabled,
    // Keep the previous counts on screen while the next ones load.
    placeholderData: keepPreviousData,
    staleTime: 60 * 1000,
    retry: false,
  });

export const getProductBySlug = async (slug: string, signal?: AbortSignal): Promise<Product | null> => {
  try {
    const response = await axios.get(`/products/get-one-product?slug=${encodeURIComponent(slug)}`, { signal });
    return (response.data['member']?.[0] as Product | undefined) ?? null;
  } catch (error) {
    if ((error as { status?: number })?.status === 404) return null;
    throw error;
  }
};

export const useGetProduct = (slug?: string) =>
  useQuery({
    queryKey: ['GET_PRODUCT', slug],
    queryFn: ({ signal }) => getProductBySlug(slug as string, signal),
    enabled: !!slug,
  });
