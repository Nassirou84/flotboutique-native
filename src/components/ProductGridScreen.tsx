import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useMemo, type ReactElement } from 'react';
import { FlatList, Pressable, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useGetProducts, type GetAllProductsFilters } from '@/api/product/products';
import { toProductView } from '@/data/products';
import { usePullToRefresh } from '@/hooks/use-pull-to-refresh';
import { colors } from '@/theme/colors';
import { getErrorMessage } from '@/utils/errors';
import { CatalogueProductItem } from '@/view/catalogue/CatalogueProductItem';
import { CatalogueListSkeleton } from '@/view/catalogue/CatalogueProductSkeleton';

// Same as the catalogue: list rows are tall, so bigger pages loaded well before the end.
const PAGE_SIZE = 24;

type Props = {
  title: string;
  /** Shown above the grid (a banner). */
  header?: ReactElement | null;
  filters: GetAllProductsFilters;
  emptyText: string;
};

/** A titled product list (the catalogue's rows) for a fixed set of filters: a collection, a deal campaign. */
export function ProductGridScreen({ title, header, filters, emptyText }: Props) {
  const { data, isLoading, isError, error, refetch, fetchNextPage, hasNextPage, isFetchingNextPage } = useGetProducts({
    itemsPerPage: PAGE_SIZE,
    ...filters,
  });
  const products = useMemo(() => (data?.pages ?? []).flatMap((p) => p.products.map(toProductView)), [data]);
  const { refreshing, refresh } = usePullToRefresh(refetch);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.headerBar}>
        <Pressable onPress={() => (router.canGoBack() ? router.back() : router.navigate('/'))} hitSlop={8} style={styles.back} accessibilityRole="button" accessibilityLabel="Retour">
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </Pressable>
        <Text style={styles.title} numberOfLines={1}>
          {title}
        </Text>
      </View>
      <FlatList
        data={products}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={header ?? undefined}
        renderItem={({ item }) => <CatalogueProductItem product={item} />}
        onEndReached={() => hasNextPage && !isFetchingNextPage && fetchNextPage()}
        onEndReachedThreshold={3}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={colors.primary} colors={[colors.primary]} />}
        ListEmptyComponent={
          isLoading ? (
            <CatalogueListSkeleton count={5} />
          ) : isError ? (
            <View style={styles.errorBox}>
              <Text style={styles.empty}>{getErrorMessage(error, 'Impossible de charger les produits.')}</Text>
              <Pressable onPress={() => refetch()} style={styles.retry} accessibilityRole="button">
                <Text style={styles.retryText}>Réessayer</Text>
              </Pressable>
            </View>
          ) : (
            <Text style={styles.empty}>{emptyText}</Text>
          )
        }
        ListFooterComponent={isFetchingNextPage ? <CatalogueListSkeleton count={2} /> : undefined}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  headerBar: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 8, height: 56 },
  back: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  title: { flex: 1, fontSize: 20, fontWeight: '700', color: colors.text },
  list: { paddingTop: 4, paddingBottom: 32 },
  empty: { padding: 32, textAlign: 'center', color: colors.textMuted },
  errorBox: { alignItems: 'center', gap: 12 },
  retry: { paddingHorizontal: 16, height: 36, borderRadius: 8, backgroundColor: colors.primary, justifyContent: 'center' },
  retryText: { color: '#fff', fontWeight: '700' },
});
