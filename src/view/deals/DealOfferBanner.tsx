import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { StyleSheet, Text, View } from 'react-native';

import type { DealCampaignSummary } from '@/api/catalog/collections';
import { DealClock } from '@/components/DealClock';
import { resolveImage } from '@/data/products';

/** The hero banner atop a single deal's product grid: the same urgent, flame-lit mood as the deals hub. */
export function DealOfferBanner({ deal }: { deal: DealCampaignSummary }) {
  const image = resolveImage(deal.imageUrl ?? undefined);

  return (
    <View style={[styles.card, { backgroundColor: deal.color || '#0F1B33' }]}>
      {image ? <Image source={{ uri: image }} style={StyleSheet.absoluteFill} contentFit="cover" /> : null}
      <View style={styles.scrim} />
      <View style={styles.glow} pointerEvents="none" />

      <View style={styles.badge}>
        <Ionicons name="flame" size={13} color="#fff" />
        <Text style={styles.badgeText}>Offre en cours</Text>
      </View>

      <Text style={styles.title} numberOfLines={2}>
        {deal.title}
      </Text>
      {deal.description ? (
        <Text style={styles.description} numberOfLines={3}>
          {deal.description}
        </Text>
      ) : null}

      <View style={styles.footer}>
        <DealClock startsAt={deal.startsAt} endsAt={deal.endsAt} />
        <View style={styles.countChip}>
          <Ionicons name="pricetags-outline" size={13} color="#fff" />
          <Text style={styles.countText}>
            {deal.productCount} produit{deal.productCount > 1 ? 's' : ''}
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    margin: 12,
    padding: 18,
    borderRadius: 20,
    borderCurve: 'continuous',
    overflow: 'hidden',
    gap: 10,
    shadowColor: '#0F172A',
    shadowOpacity: 0.16,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 7 },
    elevation: 4,
  },
  scrim: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(8,14,28,0.48)' },
  glow: {
    ...StyleSheet.absoluteFill,
    experimental_backgroundImage: 'radial-gradient(circle at 88% 4%, rgba(255,106,61,0.5) 0%, transparent 55%)',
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
  badgeText: { color: '#fff', fontSize: 11.5, fontWeight: '800' },
  title: { color: '#fff', fontSize: 22, fontWeight: '800', letterSpacing: -0.3 },
  description: { color: 'rgba(255,255,255,0.85)', fontSize: 13, lineHeight: 18 },
  footer: { marginTop: 4, flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between' },
  countChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    height: 38,
    paddingHorizontal: 12,
    borderRadius: 10,
    borderCurve: 'continuous',
    backgroundColor: 'rgba(255,255,255,0.16)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.28)',
  },
  countText: { color: '#fff', fontSize: 12.5, fontWeight: '700' },
});
