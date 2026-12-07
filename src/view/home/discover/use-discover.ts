import { useQuery } from '@tanstack/react-query';

import { searchProductsWithFallback, useSearchFacets, type GetAllProductsFilters } from '@/api/product/products';
import { toProductView } from '@/data/products';

/** Facets (counts) of the whole catalogue: one unfiltered search, one product fetched. */
export const useOverviewFacets = () => useSearchFacets({});

/** A short product row for a home block (12 products), newest first. */
export const useDiscoverProducts = (filters: GetAllProductsFilters) =>
  useQuery({
    queryKey: ['DISCOVER_PRODUCTS', filters],
    queryFn: async ({ signal }) => {
      const page = await searchProductsWithFallback(1, { sort: 'newest', ...filters, itemsPerPage: 12 }, signal);
      return page.products.map(toProductView);
    },
    staleTime: 60 * 1000,
  });
