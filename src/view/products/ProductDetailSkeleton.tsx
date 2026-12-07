import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View, useWindowDimensions } from 'react-native';

import { SkeletonBlock, SkeletonPulse } from '@/components/Skeleton';
import { colors } from '@/theme/colors';

// Same ratio ProductGallery uses, so the placeholder photo doesn't jump in height once the real one loads.
const GALLERY_HEIGHT_RATIO = 0.65;

type Props = { brand?: string; title?: string };

/**
 * Shown while the product is loading. The brand and title are real text as soon as the caller already knows
 * them (passed from the card the customer tapped) instead of waiting on the fetch; the certified-store row is
 * static copy, not product data. Everything else (photo, price, trust cards, description) is a skeleton block.
 */
export function ProductDetailSkeleton({ brand, title }: Props) {
  const { width } = useWindowDimensions();
  const galleryHeight = Math.round((width - 32) * GALLERY_HEIGHT_RATIO);

  return (
    <View style={styles.content}>
      <View style={styles.header}>
        {brand ? (
          <Text style={styles.brand}>{brand.toUpperCase()}</Text>
        ) : (
          <SkeletonPulse>
            <SkeletonBlock width={90} height={11} />
          </SkeletonPulse>
        )}
        {title ? (
          <Text style={styles.title} numberOfLines={2}>
            {title}
          </Text>
        ) : (
          <SkeletonPulse>
            <View style={styles.titleLines}>
              <SkeletonBlock width="95%" height={14} />
              <SkeletonBlock width="60%" height={14} />
            </View>
          </SkeletonPulse>
        )}
      </View>

      <View style={styles.gallery}>
        <View style={styles.certified}>
          <Ionicons name="shield-checkmark-outline" size={14} color={colors.textMuted} />
          <Text style={styles.certifiedText}>Certifié Flot Boutique</Text>
        </View>
        <SkeletonPulse>
          <SkeletonBlock width="100%" height={galleryHeight} radius={14} />
        </SkeletonPulse>
      </View>

      <SkeletonPulse>
        <View style={styles.priceCard}>
          <SkeletonBlock width="35%" height={11} />
          <SkeletonBlock width="50%" height={26} style={styles.spaced} />
          <SkeletonBlock width="40%" height={11} style={styles.spaced} />
        </View>
      </SkeletonPulse>

      <SkeletonPulse>
        <View style={styles.row}>
          <SkeletonBlock width="31%" height={70} radius={12} />
          <SkeletonBlock width="31%" height={70} radius={12} />
          <SkeletonBlock width="31%" height={70} radius={12} />
        </View>
      </SkeletonPulse>

      <SkeletonPulse>
        <View style={styles.section}>
          <SkeletonBlock width="30%" height={14} />
          <SkeletonBlock width="100%" height={12} style={styles.spaced} />
          <SkeletonBlock width="100%" height={12} style={styles.line} />
          <SkeletonBlock width="75%" height={12} style={styles.line} />
        </View>
      </SkeletonPulse>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { paddingBottom: 24, gap: 16 },
  header: { paddingHorizontal: 16, gap: 8 },
  titleLines: { gap: 6, marginTop: 2 },
  brand: { fontSize: 12, fontWeight: '700', color: '#1D4ED8' },
  title: { fontSize: 14, fontWeight: '600', color: colors.text, marginTop: 6, lineHeight: 20 },
  gallery: { paddingHorizontal: 16 },
  certified: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 8 },
  certifiedText: { fontSize: 12, color: colors.textMuted },
  priceCard: {
    marginHorizontal: 16,
    padding: 16,
    borderRadius: 14,
    backgroundColor: colors.surface,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
  },
  spaced: { marginTop: 10 },
  row: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 16 },
  section: {
    marginHorizontal: 16,
    padding: 16,
    borderRadius: 14,
    backgroundColor: colors.surface,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
  },
  line: { marginTop: 8 },
});
