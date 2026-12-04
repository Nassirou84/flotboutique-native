import type { GetAllProductsFilters, ProductSort } from '@/api/product/products';
import { CONDITION_TO_API, type Condition } from '@/data/products';
import { colors } from '@/theme/colors';

/** Single-choice row above the list, like the web storefront's tags. */
export type Tag = 'all' | Condition | 'sellerChoice' | 'primeDelivery';
export type Sort = ProductSort;

export const TAGS: { key: Tag; label: string; dot?: string }[] = [
  { key: 'all', label: 'Tous les produits' },
  { key: 'neuf', label: 'Neuf Scellé', dot: colors.green },
  { key: 'reconditionne', label: 'Reconditionné A+', dot: '#1D4ED8' },
  { key: 'occasion', label: 'Occasion Vérifiée', dot: colors.orange },
  { key: 'sellerChoice', label: 'Coup de cœur' },
  { key: 'primeDelivery', label: 'Livraison rapide' },
];

export const SORT_LABELS: Record<Sort, string> = {
  relevance: 'Pertinence',
  newest: 'Nouveautés',
  'price-asc': 'Prix croissant',
  'price-desc': 'Prix décroissant',
};
export const SORT_ORDER: Sort[] = ['newest', 'relevance', 'price-asc', 'price-desc'];

export const isTag = (v: unknown): v is Tag => TAGS.some((t) => t.key === v);

/** API filters behind each tag (`productCondition`, `sellerChoice`, `primeDelivery`). */
export const tagFilters = (tag: Tag): Pick<GetAllProductsFilters, 'productCondition' | 'sellerChoice' | 'primeDelivery'> => {
  if (tag === 'sellerChoice') return { sellerChoice: true };
  if (tag === 'primeDelivery') return { primeDelivery: true };
  if (tag === 'all') return {};
  return { productCondition: CONDITION_TO_API[tag] };
};

/**
 * What the filters page edits, shaped like the search engine's facets so any facet it offers can be used:
 * chosen values per term facet (category, subcategory, brand, size...), yes/no facets that are on, and a price range
 * (digits only, in the storefront currency; empty means no bound).
 */
export type CatalogueFilters = { terms: Record<string, string[]>; flags: string[]; minPrice: string; maxPrice: string };

export const EMPTY_FILTERS: CatalogueFilters = { terms: {}, flags: [], minPrice: '', maxPrice: '' };

/** Term facets where several values add up; the others hold one value (as on the storefront). */
export const MULTI_VALUE_FACETS = ['brand', 'size'];

/** Already offered by the tag row above the list, so not repeated on the filters page. */
export const TAG_ROW_FACETS = ['productCondition', 'sellerChoice', 'primeDelivery'];

/** Section titles of the term facets (the storefront's wording); unknown facets show their name. */
export const FACET_LABELS: Record<string, string> = {
  category: 'Catégorie',
  subcategory: 'Sous-catégorie',
  brand: 'Marque',
  size: 'Taille',
  productCondition: 'État',
};

/** Labels of the yes/no facets. */
export const FLAG_LABELS: Record<string, string> = {
  sellerChoice: 'Coup de cœur',
  primeDelivery: 'Livraison rapide',
  newArrivals: 'Nouveautés',
  extendedWarranty: 'Garantie Flot Care',
  onDeal: 'En promotion',
};

/** Chooses or unchooses a value. Single-value facets swap; a new category drops the subcategory (it belongs to it). */
export const toggleTerm = (f: CatalogueFilters, name: string, value: string): CatalogueFilters => {
  const current = f.terms[name] ?? [];
  const chosen = current.includes(value);
  const next = MULTI_VALUE_FACETS.includes(name)
    ? chosen
      ? current.filter((v) => v !== value)
      : [...current, value]
    : chosen
      ? []
      : [value];
  const terms = { ...f.terms, [name]: next };
  if (name === 'category') terms.subcategory = [];
  return { ...f, terms };
};

export const toggleFlag = (f: CatalogueFilters, name: string): CatalogueFilters => ({
  ...f,
  flags: f.flags.includes(name) ? f.flags.filter((n) => n !== name) : [...f.flags, name],
});

/** Count shown on the filters button: each chosen value, each yes/no filter, and the price range. */
export const countActiveFilters = (f: CatalogueFilters) =>
  Object.values(f.terms).reduce((n, values) => n + values.length, 0) + f.flags.length + (f.minPrice || f.maxPrice ? 1 : 0);

export const priceFilters = (f: CatalogueFilters): Pick<GetAllProductsFilters, 'minPrice' | 'maxPrice'> => ({
  minPrice: f.minPrice ? Number(f.minPrice) : undefined,
  maxPrice: f.maxPrice ? Number(f.maxPrice) : undefined,
});

const KNOWN_FLAGS = ['sellerChoice', 'primeDelivery', 'newArrivals', 'extendedWarranty', 'onDeal'] as const;
type KnownFlag = (typeof KNOWN_FLAGS)[number];

/**
 * The API filters for a catalogue state: search text, tag row, filters page and sort. Shared by the list and the
 * filters page (which shows the counts for what is being edited).
 */
export function catalogueApiFilters({
  query,
  tag,
  filters,
  sort,
}: {
  query: string;
  tag: Tag;
  filters: CatalogueFilters;
  sort: Sort;
}): GetAllProductsFilters {
  const { category, subcategory, brand, size, ...otherTerms } = filters.terms;
  const facetParams: Record<string, string | string[]> = {};
  for (const [name, values] of Object.entries(otherTerms)) {
    if (values.length === 0 || TAG_ROW_FACETS.includes(name)) continue;
    facetParams[name] = MULTI_VALUE_FACETS.includes(name) ? values : values[0];
  }
  const flags: Partial<Record<KnownFlag, boolean>> = {};
  for (const name of filters.flags) {
    if ((KNOWN_FLAGS as readonly string[]).includes(name)) flags[name as KnownFlag] = true;
    else facetParams[name] = 'true';
  }
  return {
    title: query || undefined,
    category: category?.[0] || undefined,
    subcategory: subcategory?.[0] || undefined,
    brand: brand?.length ? brand : undefined,
    size: size?.length ? size : undefined,
    ...priceFilters(filters),
    ...flags,
    // The tag row last: it owns condition, "Coup de cœur" and fast delivery.
    ...tagFilters(tag),
    facetParams: Object.keys(facetParams).length > 0 ? facetParams : undefined,
    // With a search term, the most relevant results first unless another order was picked.
    sort: query && sort === 'newest' ? 'relevance' : sort,
  };
}
