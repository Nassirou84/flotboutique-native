import { StyleSheet, View } from 'react-native';

import { SkeletonBlock, SkeletonPulse } from '@/components/Skeleton';
import { colors } from '@/theme/colors';

/** Placeholder with the shape of a catalogue row: photo on the left, badges, title, stars, price and delivery. */
function SkeletonRow() {
  return (
    <View style={styles.card}>
      <View style={styles.image}>
        <SkeletonBlock width="100%" height={120} radius={8} />
      </View>
      <View style={styles.body}>
        <View style={styles.row}>
          <SkeletonBlock width={78} height={20} radius={999} />
          <SkeletonBlock width={20} height={20} radius={10} style={styles.push} />
        </View>
        <SkeletonBlock width="35%" height={10} />
        <SkeletonBlock width="95%" height={13} />
        <SkeletonBlock width="70%" height={13} />
        <SkeletonBlock width={110} height={11} />
        <SkeletonBlock width="45%" height={18} style={styles.price} />
        <SkeletonBlock width="80%" height={11} />
      </View>
    </View>
  );
}

/** `count` placeholder rows, pulsing together, while the list loads (first page or the next one). */
export function CatalogueListSkeleton({ count = 4 }: { count?: number }) {
  return (
    <SkeletonPulse>
      {Array.from({ length: count }, (_, i) => (
        <View key={i} style={styles.cell}>
          <SkeletonRow />
        </View>
      ))}
    </SkeletonPulse>
  );
}

// Same outer spacing and card frame as CatalogueProductItem / CatalogueProductCard.
const styles = StyleSheet.create({
  cell: { paddingHorizontal: 12, paddingVertical: 5 },
  card: {
    flexDirection: 'row',
    minHeight: 190,
    backgroundColor: colors.surface,
    borderRadius: 14,
    overflow: 'hidden',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
  },
  image: {
    width: 124,
    padding: 8,
    justifyContent: 'center',
    borderRightWidth: StyleSheet.hairlineWidth,
    borderRightColor: colors.border,
  },
  body: { flex: 1, gap: 8, padding: 12 },
  row: { flexDirection: 'row', alignItems: 'center' },
  push: { marginLeft: 'auto' },
  price: { marginTop: 4 },
});
