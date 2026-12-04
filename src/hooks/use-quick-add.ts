import { router } from 'expo-router';
import { useCallback } from 'react';

import type { ProductView } from '@/data/products';
import { useBasket } from '@/providers/basket-provider';

/** "Add to cart" from a product card: opens the product page when a size must be picked first. */
export function useQuickAdd() {
  const { addToBasket } = useBasket();
  return useCallback(
    async (product: Pick<ProductView, 'id' | 'slug'>) => {
      const result = await addToBasket(product.id);
      if (result.needsOptions && product.slug) router.push({ pathname: '/product/[slug]', params: { slug: product.slug } });
      return result;
    },
    [addToBasket],
  );
}
