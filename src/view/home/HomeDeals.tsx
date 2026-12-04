import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import type { DealCampaignSummary } from '@/api/catalog/collections';
import { DealCountdown } from '@/components/DealCountdown';
import { colors } from '@/theme/colors';

/** Live deal campaigns as a strip of colored cards; hidden when none is live. */
export function HomeDeals({ deals }: { deals: DealCampaignSummary[] }) {
  if (deals.length === 0) return null;
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.bleed} contentContainerStyle={styles.list}>
      {deals.map((deal) => (
        <Pressable
          key={deal.id}
          onPress={() => router.push({ pathname: '/offre/[slug]', params: { slug: deal.slug } })}
          style={[styles.card, deals.length === 1 && styles.single, { backgroundColor: deal.color || colors.danger }]}
          accessibilityRole="button"
          accessibilityLabel={deal.title}>
          <View style={styles.top}>
            <Ionicons name="flash" size={16} color={colors.surface} />
            <Text style={styles.eyebrow}>OFFRE LIMITÉE</Text>
          </View>
          <Text style={styles.title} numberOfLines={2}>
            {deal.title}
          </Text>
          <DealCountdown endsAt={deal.endsAt} style={styles.time} />
          <View style={styles.cta}>
            <Text style={styles.ctaText}>
              Voir les {deal.productCount} produit{deal.productCount > 1 ? 's' : ''}
            </Text>
            <Ionicons name="arrow-forward" size={14} color={colors.surface} />
          </View>
        </Pressable>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  bleed: { marginHorizontal: -16 },
  list: { gap: 12, paddingHorizontal: 16 },
  card: { width: 260, gap: 6, padding: 16, borderRadius: 16 },
  single: { width: 343 },
  top: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  eyebrow: { fontSize: 11, fontWeight: '800', letterSpacing: 0.5, color: colors.surface },
  title: { fontSize: 18, fontWeight: '800', color: colors.surface },
  time: { fontSize: 12, fontWeight: '600', color: colors.surface, opacity: 0.9 },
  cta: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 6 },
  ctaText: { fontSize: 13, fontWeight: '700', color: colors.surface },
});
