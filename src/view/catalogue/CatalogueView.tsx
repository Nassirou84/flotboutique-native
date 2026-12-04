import { router } from 'expo-router';
import { useRef, useState, type ComponentRef } from 'react';
import { FlatList, RefreshControl, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors } from '@/theme/colors';

import { CatalogueEmpty } from './CatalogueEmpty';
import { CatalogueFooter } from './CatalogueFooter';
import { CatalogueHeader } from './CatalogueHeader';
import { CatalogueProductItem } from './CatalogueProductItem';
import { CatalogueStickyHeader } from './CatalogueStickyHeader';
import { useCatalogue } from './use-catalogue';

export function CatalogueView() {
  const c = useCatalogue();
  const listRef = useRef<ComponentRef<typeof FlatList<ReturnType<typeof useCatalogue>['products'][number]>>>(null);
  // Height of the full header; past it, the compact header slides down.
  const [headerHeight, setHeaderHeight] = useState(0);
  const [compact, setCompact] = useState(false);

  const openFilters = () =>
    router.push({
      pathname: '/filtres',
      params: { q: c.query.trim() || undefined, tag: c.tag },
    });
  const openSearch = () =>
    router.push({
      pathname: '/recherche',
      params: c.query ? { q: c.query } : undefined,
    });
  // A related search: a new search for it, other filters kept, from the top of the list (where the search bar
  // shows it).
  const searchKeyword = (keyword: string) => {
    c.setQuery(keyword);
    listRef.current?.scrollToOffset({ offset: 0, animated: false });
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <FlatList
        ref={listRef}
        data={c.products}
        onScroll={(e) => setCompact(headerHeight > 0 && e.nativeEvent.contentOffset.y > headerHeight)}
        scrollEventThrottle={32}
        keyExtractor={(p) => String(p.id)}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={c.refreshing} onRefresh={c.refresh} tintColor={colors.primary} colors={[colors.primary]} />
        }
        onEndReached={c.loadMore}
        // Start loading the next page about three screens before the end, so it is there when the user arrives.
        onEndReachedThreshold={3}
        ListHeaderComponent={
          <View onLayout={(e) => setHeaderHeight(e.nativeEvent.layout.height)}>
            <CatalogueHeader
              query={c.query}
              onChangeQuery={c.setQuery}
              tag={c.tag}
              onSelectTag={c.setTag}
              resultCount={c.resultCount}
              sort={c.sort}
              onCycleSort={c.cycleSort}
              activeFilters={c.activeFilters}
              onPressFilters={openFilters}
              keywords={c.keywords}
              onPressKeyword={searchKeyword}
            />
          </View>
        }
        renderItem={({ item }) => <CatalogueProductItem product={item} />}
        ListEmptyComponent={<CatalogueEmpty isLoading={c.isLoading} isError={c.isError} error={c.error} onRetry={c.refetch} />}
        ListFooterComponent={<CatalogueFooter loadingMore={c.isFetchingNextPage} />}
      />

      <CatalogueStickyHeader
        visible={compact}
        query={c.query}
        activeFilters={c.activeFilters}
        keywords={c.keywords}
        onPressSearch={openSearch}
        onPressFilters={openFilters}
        onPressKeyword={searchKeyword}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  content: { paddingBottom: 24 },
});
