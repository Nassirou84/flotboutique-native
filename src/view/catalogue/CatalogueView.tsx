import { FlashList, type FlashListRef } from '@shopify/flash-list';
import { router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { RefreshControl, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors } from '@/theme/colors';

import { CatalogueEmpty } from './CatalogueEmpty';
import { CatalogueFooter } from './CatalogueFooter';
import { CatalogueHeader } from './CatalogueHeader';
import { CatalogueProductItem } from './CatalogueProductItem';
import { CatalogueStickyHeader } from './CatalogueStickyHeader';
import { SortSheet } from './SortSheet';
import { setFiltersState } from './filters-store';
import { useCatalogue } from './use-catalogue';

export function CatalogueView() {
  const c = useCatalogue();
  const listRef = useRef<FlashListRef<ReturnType<typeof useCatalogue>['products'][number]>>(null);
  // Height of the full header; past it, the compact header slides down.
  const [headerHeight, setHeaderHeight] = useState(0);
  const [compact, setCompact] = useState(false);
  const [sortOpen, setSortOpen] = useState(false);
  // The related search tapped last, with the row it was tapped in: the row stays as it is (the new results suggest
  // other keywords) while it is what the search bar holds.
  const [picked, setPicked] = useState<{ keyword: string; row: string[] } | null>(null);
  const selectedKeyword = picked && c.query === picked.keyword ? picked.keyword : null;
  const keywords = picked && selectedKeyword ? picked.row : c.keywords;

  // A new search, filter or sort (or arriving from another screen) starts from the top of the results, not
  // where the list was scrolled to.
  const { resultsKey } = c;
  useEffect(() => {
    listRef.current?.scrollToOffset({ offset: 0, animated: false });
  }, [resultsKey]);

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
  // Tapping the selected one again clears the search.
  const searchKeyword = (keyword: string) => {
    const next = keyword === selectedKeyword ? '' : keyword;
    setPicked(next ? { keyword: next, row: keywords } : null);
    c.setQuery(next);
    listRef.current?.scrollToOffset({ offset: 0, animated: false });
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <FlashList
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
              onCycleSort={() => setSortOpen(true)}
              activeFilters={c.activeFilters}
              onPressFilters={openFilters}
              keywords={keywords}
              selectedKeyword={selectedKeyword}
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
        tag={c.tag}
        onSelectTag={c.setTag}
        keywords={keywords}
        selectedKeyword={selectedKeyword}
        onPressSearch={openSearch}
        onPressFilters={openFilters}
        onPressKeyword={searchKeyword}
      />

      <SortSheet
        visible={sortOpen}
        sort={c.sort}
        hasQuery={c.query.trim().length > 0}
        onSelect={(sort) => {
          setFiltersState({ sort });
          setSortOpen(false);
        }}
        onClose={() => setSortOpen(false)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  content: { paddingBottom: 24 },
});
