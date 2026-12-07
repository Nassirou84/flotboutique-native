import { useQueries } from '@tanstack/react-query';

import { getProductBySlug } from '@/api/product/products';
import { toProductView } from '@/data/products';
import { useRecentlyViewed } from '@/view/products/recently-viewed';

/**
 * The recently viewed products as full product cards, newest first. The device only keeps a few fields of each, so
 * they are fetched again (prices and stock may have changed); ones that no longer exist are left out.
 */
export function useViewedProducts() {
  const viewed = useRecentlyViewed();
  const results = useQueries({
    queries: viewed.map((p) => ({
      queryKey: ['GET_PRODUCT', p.slug],
      queryFn: ({ signal }: { signal: AbortSignal }) => getProductBySlug(p.slug, signal),
      staleTime: 60 * 1000,
    })),
  });

  const products = results.flatMap((r) => (r.data ? [toProductView(r.data)] : []));
  const isLoading = viewed.length > 0 && products.length === 0 && results.some((r) => r.isLoading);
  return { products, isLoading };
}
