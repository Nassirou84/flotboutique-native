import { StyleSheet, View } from 'react-native';

import { SkeletonBlock, SkeletonPulse } from '@/components/Skeleton';
import { colors } from '@/theme/colors';

/** Placeholder with the shape of an order card: reference and status on top, then a product thumb, name and price. */
function SkeletonCard() {
  return (
    <View style={styles.card}>
      <View style={styles.head}>
        <SkeletonBlock width={90} height={14} />
        <SkeletonBlock width={100} height={22} radius={999} />
      </View>
      <View style={styles.product}>
        <SkeletonBlock width={56} height={56} radius={8} />
        <View style={styles.text}>
          <SkeletonBlock width="80%" height={15} />
          <SkeletonBlock width="50%" height={13} />
          <SkeletonBlock width="35%" height={17} style={styles.price} />
        </View>
      </View>
    </View>
  );
}

/** `count` placeholder order cards, pulsing together, while the list loads (first page or the next one). */
export function OrdersSkeleton({ count = 4 }: { count?: number }) {
  return (
    <SkeletonPulse>
      {Array.from({ length: count }, (_, i) => (
        <View key={i} style={styles.cell}>
          <SkeletonCard />
        </View>
      ))}
    </SkeletonPulse>
  );
}

// Same outer spacing and card frame as OrderHistoryCard / ActiveOrderCard.
const styles = StyleSheet.create({
  cell: { paddingVertical: 6 },
  card: {
    marginHorizontal: 16,
    padding: 16,
    gap: 12,
    borderRadius: 12,
    backgroundColor: colors.surface,
  },
  head: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  product: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  text: { flex: 1, gap: 6 },
  price: { marginTop: 2 },
});
