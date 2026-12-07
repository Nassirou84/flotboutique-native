import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { useSimilarProducts } from '@/api/product/products';
import { CompactProductCard } from '@/components/CompactProductCard';
import { SkeletonBlock, SkeletonPulse } from '@/components/Skeleton';
import { toProductView } from '@/data/products';
import { useWishlist } from '@/providers/wishlist-provider';
import { colors } from '@/theme/colors';

const CARD_WIDTH = 170;

/** Other products like this one, scrolling sideways; nothing while there is nothing to show. */
export function ProductRelated({ productId, category }: { productId: number; category?: string }) {
  const { data, isLoading } = useSimilarProducts(productId, category);
  const { wishlistMember, toggleWishlist } = useWishlist();
  const products = (data ?? []).filter((p) => p.id !== productId).map(toProductView);

  if (!isLoading && products.length === 0) return null;

  return (
    <View style={styles.wrap}>
      <Text style={styles.title}>Produits similaires</Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.list}>
        {isLoading && products.length === 0
          ? [0, 1, 2].map((i) => (
              <SkeletonPulse key={i} style={styles.skeleton}>
                <SkeletonBlock width="100%" height={120} radius={8} />
                <SkeletonBlock width="85%" height={12} />
                <SkeletonBlock width="50%" height={12} />
                <SkeletonBlock width={60} height={16} />
              </SkeletonPulse>
            ))
          : products.map((product) => (
              <View key={product.id} style={styles.cell}>
                <CompactProductCard
                  product={product}
                  favorite={wishlistMember.has(product.id)}
                  onToggleFavorite={() => toggleWishlist({ id: product.id, '@id': product.iri })}
                />
              </View>
            ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 10, paddingHorizontal: 16 },
  title: { fontSize: 17, fontWeight: '700', color: colors.text },
  list: { gap: 12 },
  cell: { width: CARD_WIDTH },
  skeleton: {
    width: CARD_WIDTH,
    gap: 8,
    padding: 8,
    borderRadius: 14,
    backgroundColor: colors.surface,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
  },
});
