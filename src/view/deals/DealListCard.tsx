import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { DealCampaignSummary } from '@/api/catalog/collections';
import { DealCountdown } from '@/components/DealCountdown';
import { resolveImage } from '@/data/products';
import { colors } from '@/theme/colors';

/** A quieter row for every other live deal, so the hero above stays the one loud thing on the page. */
export function DealListCard({ deal, onPress }: { deal: DealCampaignSummary; onPress: () => void }) {
  const image = resolveImage(deal.imageUrl ?? undefined);

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
      accessibilityRole="button"
      accessibilityLabel={deal.title}>
      <View style={[styles.thumb, { backgroundColor: deal.color || colors.chipBg }]}>
        {image ? (
          <Image source={{ uri: image }} style={StyleSheet.absoluteFill} contentFit="cover" />
        ) : (
          <Ionicons name="pricetag" size={20} color="rgba(255,255,255,0.85)" />
        )}
      </View>
      <View style={styles.text}>
        <Text style={styles.title} numberOfLines={1}>
          {deal.title}
        </Text>
        {deal.description ? (
          <Text style={styles.description} numberOfLines={1}>
            {deal.description}
          </Text>
        ) : null}
        <View style={styles.metaRow}>
          <View style={styles.countBadge}>
            <Text style={styles.countText}>
              {deal.productCount} produit{deal.productCount > 1 ? 's' : ''}
            </Text>
          </View>
          <View style={styles.timeRow}>
            <Ionicons name="time-outline" size={12} color={colors.orange} />
            <DealCountdown endsAt={deal.endsAt} style={styles.timeText} />
          </View>
        </View>
      </View>
      <Ionicons name="chevron-forward" size={18} color={colors.strike} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    marginHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 10,
    borderRadius: 14,
    borderCurve: 'continuous',
    backgroundColor: colors.surface,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    shadowColor: '#0F172A',
    shadowOpacity: 0.05,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 1,
  },
  pressed: { backgroundColor: colors.background },
  thumb: { width: 60, height: 60, borderRadius: 10, borderCurve: 'continuous', overflow: 'hidden', alignItems: 'center', justifyContent: 'center' },
  text: { flex: 1, gap: 3 },
  title: { fontSize: 14.5, fontWeight: '700', color: colors.text },
  description: { fontSize: 12, color: colors.textMuted },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 2 },
  countBadge: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 999, backgroundColor: colors.primarySoft },
  countText: { fontSize: 10.5, fontWeight: '700', color: colors.primary },
  timeRow: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  timeText: { fontSize: 11, fontWeight: '600', color: colors.orange },
});
