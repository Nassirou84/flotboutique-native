import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useCollections, type CollectionSummary } from '@/api/catalog/collections';
import { colors } from '@/theme/colors';
import { goToCatalogue } from '@/view/home/navigation';

import { CollectionSpotlight } from './CollectionSpotlight';
import { CollectionTile } from './CollectionTile';

export function CollectionsView() {
  const { data = [], isLoading } = useCollections();
  const [spotlight, ...rest] = data;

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
        <Text style={styles.title}>Collections</Text>
        <Text style={styles.subtitle}>Des sélections pensées par notre équipe pour simplifier vos achats.</Text>
      </View>

      <FlatList
        data={rest}
        keyExtractor={(c) => String(c.id)}
        numColumns={2}
        columnWrapperStyle={styles.row}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }: { item: CollectionSummary }) => <CollectionTile collection={item} />}
        ListHeaderComponent={
          spotlight ? (
            <View style={styles.spotlightWrap}>
              <CollectionSpotlight collection={spotlight} />
              {rest.length > 0 ? <Text style={styles.sectionTitle}>Toutes les collections</Text> : null}
            </View>
          ) : undefined
        }
        ListEmptyComponent={
          isLoading ? (
            <ActivityIndicator color={colors.primary} style={styles.loading} />
          ) : !spotlight ? (
            <View style={styles.empty}>
              <View style={styles.emptyIcon}>
                <Ionicons name="albums-outline" size={34} color={colors.primary} />
              </View>
              <Text style={styles.emptyTitle}>Aucune collection pour le moment</Text>
              <Text style={styles.emptyText}>Nos prochaines sélections seront annoncées ici.</Text>
              <Pressable onPress={() => goToCatalogue()} style={styles.emptyCta} accessibilityRole="button">
                <Text style={styles.emptyCtaText}>Découvrir le catalogue</Text>
              </Pressable>
            </View>
          ) : undefined
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  header: { backgroundColor: '#2E1F4D', paddingHorizontal: 16, paddingTop: 4, paddingBottom: 20, overflow: 'hidden' },
  headerGlow: {
    ...StyleSheet.absoluteFill,
    experimental_backgroundImage: 'radial-gradient(circle at 90% -10%, rgba(212,175,106,0.35) 0%, transparent 55%)',
  },
  back: { width: 40, height: 40, marginLeft: -8, alignItems: 'center', justifyContent: 'center' },
  title: { marginTop: 6, fontSize: 24, fontWeight: '800', color: '#fff', letterSpacing: -0.3 },
  subtitle: { marginTop: 6, fontSize: 13, lineHeight: 18, fontWeight: '500', color: 'rgba(255,255,255,0.78)' },
  spotlightWrap: { gap: 16, paddingBottom: 4 },
  sectionTitle: { marginHorizontal: 16, fontSize: 13, fontWeight: '700', color: colors.textMuted },
  row: { gap: 12, paddingHorizontal: 16 },
  list: { paddingTop: 16, paddingBottom: 32, gap: 12 },
  loading: { marginTop: 48 },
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
