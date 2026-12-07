import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useLiveDeals } from '@/api/catalog/collections';
import { colors } from '@/theme/colors';

import { goToCatalogue } from '@/view/home/navigation';

import { DealListCard } from './DealListCard';
import { DealsHeroCard } from './DealsHeroCard';

const openDeal = (slug: string) => router.push({ pathname: '/offre/[slug]', params: { slug } });

/** Live deal campaigns: the soonest-to-end gets the hero spot, the rest a quieter list below it. */
export function DealsView() {
  const { data = [], isLoading } = useLiveDeals();
  const sorted = [...data].sort((a, b) => new Date(a.endsAt).getTime() - new Date(b.endsAt).getTime());
  const [hero, ...rest] = sorted;
  const totalProducts = data.reduce((sum, deal) => sum + deal.productCount, 0);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <View style={styles.headerGlow} pointerEvents="none" />
        <Pressable
          onPress={() => (router.canGoBack() ? router.back() : router.navigate('/'))}
          hitSlop={8}
          style={styles.back}
          accessibilityRole="button"
          accessibilityLabel="Retour">
          <Ionicons name="arrow-back" size={22} color="#fff" />
        </Pressable>
        <Text style={styles.title}>Offres du moment</Text>
        {totalProducts > 0 ? (
          <View style={styles.subtitleRow}>
            <Ionicons name="flame" size={13} color="#FFB020" />
            <Text style={styles.subtitle}>
              {totalProducts} produit{totalProducts > 1 ? 's' : ''} en promotion aujourd’hui
            </Text>
          </View>
        ) : null}
      </View>

      <ScrollView contentContainerStyle={styles.list} showsVerticalScrollIndicator={false}>
        {isLoading ? (
          <ActivityIndicator color={colors.primary} style={styles.loading} />
        ) : !hero ? (
          <View style={styles.empty}>
            <View style={styles.emptyIcon}>
              <Ionicons name="pricetags-outline" size={34} color={colors.primary} />
            </View>
            <Text style={styles.emptyTitle}>Aucune offre en cours</Text>
            <Text style={styles.emptyText}>Revenez bientôt : nos prochaines offres seront annoncées ici.</Text>
            <Pressable onPress={() => goToCatalogue()} style={styles.emptyCta} accessibilityRole="button">
              <Text style={styles.emptyCtaText}>Découvrir le catalogue</Text>
            </Pressable>
          </View>
        ) : (
          <>
            <DealsHeroCard deal={hero} onPress={() => openDeal(hero.slug)} />

            {rest.length > 0 ? (
              <View style={styles.rest}>
                <Text style={styles.restTitle}>Autres offres en cours</Text>
                {rest.map((deal) => (
                  <DealListCard key={deal.id} deal={deal} onPress={() => openDeal(deal.slug)} />
                ))}
              </View>
            ) : null}
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  header: { backgroundColor: '#0B1220', paddingHorizontal: 16, paddingTop: 4, paddingBottom: 20, overflow: 'hidden' },
  headerGlow: {
    ...StyleSheet.absoluteFill,
    experimental_backgroundImage: 'radial-gradient(circle at 90% -10%, rgba(255,106,61,0.35) 0%, transparent 55%)',
  },
  back: { width: 40, height: 40, marginLeft: -8, alignItems: 'center', justifyContent: 'center' },
  title: { marginTop: 6, fontSize: 24, fontWeight: '800', color: '#fff', letterSpacing: -0.3 },
  subtitleRow: { marginTop: 6, flexDirection: 'row', alignItems: 'center', gap: 6 },
  subtitle: { fontSize: 13, fontWeight: '600', color: 'rgba(255,255,255,0.8)' },
  list: { paddingTop: 16, paddingBottom: 32, gap: 16 },
  loading: { marginTop: 48 },
  rest: { gap: 10 },
  restTitle: { marginHorizontal: 16, fontSize: 13, fontWeight: '700', color: colors.textMuted },
  empty: {
    alignItems: 'center',
    gap: 8,
    marginHorizontal: 16,
    marginTop: 24,
    padding: 32,
    borderRadius: 18,
    borderCurve: 'continuous',
    backgroundColor: colors.surface,
  },
  emptyIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  emptyTitle: { fontSize: 17, fontWeight: '700', color: colors.text },
  emptyText: { textAlign: 'center', fontSize: 13.5, lineHeight: 19, color: colors.textMuted },
  emptyCta: {
    marginTop: 8,
    height: 44,
    paddingHorizontal: 18,
    borderRadius: 12,
    borderCurve: 'continuous',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
  },
  emptyCtaText: { color: '#fff', fontSize: 14, fontWeight: '700' },
});
