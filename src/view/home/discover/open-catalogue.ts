import { router } from 'expo-router';

import { EMPTY_FILTERS, type CatalogueFilters, type Tag } from '@/view/catalogue/constants';
import { setFiltersState } from '@/view/catalogue/filters-store';

type Options = {
  /** The tag row choice (a condition, "Coup de cœur", fast delivery). */
  tag?: Tag;
  terms?: CatalogueFilters['terms'];
  flags?: string[];
  minPrice?: number;
  maxPrice?: number;
};

/**
 * Opens the catalogue on exactly this selection (no search text, other filters cleared), like the storefront's
 * Discover links to /products?... A fresh `t` makes the mounted catalogue tab apply it even if unchanged.
 */
export function openCatalogue({ tag = 'all', terms = {}, flags = [], minPrice, maxPrice }: Options = {}) {
  setFiltersState({
    filters: {
      ...EMPTY_FILTERS,
      terms,
      flags,
      minPrice: minPrice !== undefined ? String(minPrice) : '',
      maxPrice: maxPrice !== undefined ? String(maxPrice) : '',
    },
    sort: 'newest',
  });
  router.navigate({ pathname: '/catalogue', params: { condition: tag, q: '', t: String(Date.now()) } });
}
