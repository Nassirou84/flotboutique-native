import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { CompactProductCard } from '@/components/CompactProductCard';
import { SkeletonBlock, SkeletonPulse } from '@/components/Skeleton';
import type { ProductView } from '@/data/products';
import { useQuickAdd } from '@/hooks/use-quick-add';
import { useWishlist } from '@/providers/wishlist-provider';
import { colors } from '@/theme/colors';

type Props = {
  products: ProductView[] | undefined;
  isLoading: boolean;
  /** Small heading above the row, inside a block that has its own title. */
  heading?: string;
  text?: string;
};

const CARD_WIDTH = 168;

/** A horizontal strip of product cards, wired to the basket and the wishlist; nothing when it is empty. */
export function DiscoverProductRow({ products, isLoading, heading, text }: Props) {
  const quickAdd = useQuickAdd();
  const { wishlistMember, toggleWishlist } = useWishlist();

  if (!isLoading && !products?.length) return null;

  return (
    <View style={styles.wrap}>
      {heading ? (
        <View style={styles.head}>
          <Text style={styles.heading}>{heading}</Text>
          {text ? <Text style={styles.text}>{text}</Text> : null}
        </View>
      ) : null}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.bleed} contentContainerStyle={styles.list}>
        {isLoading && !products
          ? [0, 1, 2].map((i) => (
              <SkeletonPulse key={i} style={styles.skeleton}>
                <SkeletonBlock width="100%" height={144} radius={8} />
                <SkeletonBlock width="85%" height={12} />
                <SkeletonBlock width="50%" height={12} />
                <SkeletonBlock width={70} height={16} />
              </SkeletonPulse>
            ))
          : products?.map((product) => (
              <View key={product.id} style={styles.cell}>
                <CompactProductCard
                  product={product}
                  favorite={wishlistMember.has(product.id)}
                  onToggleFavorite={() => toggleWishlist({ id: product.id, '@id': product.iri })}
                  onAddToCart={() => quickAdd(product)}
                />
              </View>
            ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 10 },
  head: { gap: 2 },
  heading: { fontSize: 15, fontWeight: '700', color: colors.text },
  text: { fontSize: 12.5, color: colors.textMuted },
  bleed: { marginHorizontal: -16 },
  list: { gap: 12, paddingHorizontal: 16 },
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
