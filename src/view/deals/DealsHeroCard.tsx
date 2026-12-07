import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { DealCampaignSummary } from '@/api/catalog/collections';
import { DealClock } from '@/components/DealClock';
import { resolveImage } from '@/data/products';
import { colors } from '@/theme/colors';

/** The most urgent live deal, given the full hero treatment: the page's one bold moment. */
export function DealsHeroCard({ deal, onPress }: { deal: DealCampaignSummary; onPress: () => void }) {
  const image = resolveImage(deal.imageUrl ?? undefined);

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.card, { backgroundColor: deal.color || '#0F1B33' }, pressed && styles.pressed]}
      accessibilityRole="button"
      accessibilityLabel={deal.title}>
      {image ? <Image source={{ uri: image }} style={StyleSheet.absoluteFill} contentFit="cover" /> : null}
      <View style={styles.scrim} />
      <View style={styles.glow} pointerEvents="none" />

      <View style={styles.badge}>
        <Ionicons name="flame" size={13} color="#fff" />
        <Text style={styles.badgeText}>Offre du moment</Text>
      </View>

      <View style={styles.body}>
        <Text style={styles.title} numberOfLines={2}>
          {deal.title}
        </Text>
        {deal.description ? (
          <Text style={styles.description} numberOfLines={2}>
            {deal.description}
          </Text>
        ) : null}

        <DealClock startsAt={deal.startsAt} endsAt={deal.endsAt} />

        <View style={styles.cta}>
          <Text style={styles.ctaText}>
            Voir les {deal.productCount} produit{deal.productCount > 1 ? 's' : ''}
          </Text>
          <Ionicons name="arrow-forward" size={16} color={colors.primary} />
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    minHeight: 300,
    marginHorizontal: 16,
    borderRadius: 20,
    borderCurve: 'continuous',
    overflow: 'hidden',
    justifyContent: 'space-between',
    padding: 18,
    shadowColor: '#0F172A',
    shadowOpacity: 0.18,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 5,
  },
  pressed: { opacity: 0.94 },
  scrim: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(8,14,28,0.5)' },
  glow: {
    ...StyleSheet.absoluteFill,
    experimental_backgroundImage: 'radial-gradient(circle at 88% 4%, rgba(255,106,61,0.55) 0%, transparent 55%)',
  },
  badge: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    borderCurve: 'continuous',
    experimental_backgroundImage: 'linear-gradient(120deg, #FF6A3D 0%, #FFB020 100%)',
  },
  badgeText: { color: '#fff', fontSize: 12, fontWeight: '800' },
  body: { gap: 10 },
  title: { color: '#fff', fontSize: 25, fontWeight: '800', letterSpacing: -0.3 },
  description: { color: 'rgba(255,255,255,0.85)', fontSize: 13.5, lineHeight: 19 },
  cta: {
    marginTop: 4,
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    height: 44,
    paddingHorizontal: 18,
    borderRadius: 12,
    borderCurve: 'continuous',
    backgroundColor: '#fff',
  },
  ctaText: { color: colors.primary, fontSize: 14.5, fontWeight: '800' },
});
