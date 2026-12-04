import { StyleSheet, View } from 'react-native';

import type { ProductView } from '@/data/products';
import { useWishlist } from '@/providers/wishlist-provider';

import { CatalogueProductCard } from './CatalogueProductCard';

type Props = { product: ProductView };

/** One row of the catalogue: a full product block wired to the wishlist. */
export function CatalogueProductItem({ product }: Props) {
  const { wishlistMember, toggleWishlist } = useWishlist();

  return (
    <View style={styles.cell}>
      <CatalogueProductCard
        product={product}
        favorite={wishlistMember.has(product.id)}
        onToggleFavorite={() => toggleWishlist({ id: product.id, '@id': product.iri })}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  cell: { paddingHorizontal: 12, paddingVertical: 5 },
});
