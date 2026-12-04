import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useLiveDeals } from '@/api/catalog/collections';
import { CampaignBanner } from '@/components/CampaignBanner';
import { colors } from '@/theme/colors';

/** Live deal campaigns; each opens its products. */
export function DealsView() {
  const { data = [], isLoading } = useLiveDeals();

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <Pressable onPress={() => (router.canGoBack() ? router.back() : router.navigate('/'))} hitSlop={8} style={styles.back} accessibilityRole="button" accessibilityLabel="Retour">
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </Pressable>
        <Text style={styles.title}>Offres du moment</Text>
      </View>
      <ScrollView contentContainerStyle={styles.list}>
        {isLoading ? <ActivityIndicator color={colors.primary} /> : null}
        {!isLoading && data.length === 0 ? <Text style={styles.empty}>Aucune offre en cours. Revenez bientôt !</Text> : null}
        {data.map((deal) => (
          <Pressable key={deal.id} onPress={() => router.push({ pathname: '/offre/[slug]', params: { slug: deal.slug } })} accessibilityRole="button" accessibilityLabel={deal.title}>
            <CampaignBanner title={deal.title} description={deal.description} imageUrl={deal.imageUrl} color={deal.color} endsAt={deal.endsAt} count={deal.productCount} />
          </Pressable>
        ))}
        <Pressable onPress={() => router.push('/collections')} style={styles.link} accessibilityRole="button">
          <Text style={styles.linkText}>Voir toutes les collections</Text>
          <Ionicons name="arrow-forward" size={16} color={colors.primary} />
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  header: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 8, height: 56 },
  back: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  title: { flex: 1, fontSize: 20, fontWeight: '700', color: colors.text },
  list: { padding: 8, paddingBottom: 32 },
  empty: { padding: 32, textAlign: 'center', color: colors.textMuted },
  link: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, height: 48 },
  linkText: { fontSize: 14, fontWeight: '700', color: colors.primary },
});
