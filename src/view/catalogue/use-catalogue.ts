import { useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';

import { useGetProducts } from '@/api/product/products';
import { toProductView } from '@/data/products';
import { useDebouncedValue } from '@/hooks/use-debounced-value';
import { usePullToRefresh } from '@/hooks/use-pull-to-refresh';

import { setFiltersState, useFiltersState } from './filters-store';
import { SORT_ORDER, catalogueApiFilters, countActiveFilters, isTag, type Tag } from './constants';

const PAGE_SIZE = 24;

/** State and data for the catalogue screen: URL params, search, filters, sort and the paginated product list. */
export function useCatalogue() {
  // `t` changes on every search from the search screen, so the same term can be re-applied after clearing it.
  const params = useLocalSearchParams<{ q?: string; condition?: string; t?: string }>();
  const [query, setQuery] = useState(params.q ?? '');
  const [tag, setTag] = useState<Tag>(isTag(params.condition) ? params.condition : 'all');

  // Tab screens stay mounted, so re-sync when the home screen links in with new params.
  const paramsKey = `${params.q ?? ''}|${params.condition ?? ''}|${params.t ?? ''}`;
  const [seenParams, setSeenParams] = useState(paramsKey);
  if (seenParams !== paramsKey) {
    setSeenParams(paramsKey);
    setQuery(params.q ?? '');
    setTag(isTag(params.condition) ? params.condition : 'all');
  }

  // Edited on the filters page, which is a separate route.
  const { filters, sort } = useFiltersState();

  // Search, tag, category, price and sort are all done by the API, so they apply to the whole catalogue
  // (and to the total shown), not just to the pages loaded so far.
  const debouncedQuery = useDebouncedValue(query.trim());
  const { data, isLoading, isPlaceholderData, isError, error, refetch, fetchNextPage, hasNextPage, isFetchingNextPage } = useGetProducts({
    ...catalogueApiFilters({ query: debouncedQuery, tag, filters, sort }),
    // List rows are tall: bigger pages so the next one is rarely needed while the user is still reading.
    itemsPerPage: PAGE_SIZE,
  });

  const totalItems = data?.pages[0]?.totalItems ?? 0;
  // Related searches the search engine suggests for these results.
  const keywords = data?.pages[0]?.keywords ?? [];

  // While a changed search, tag, filter or sort loads, `data` still holds the previous results: show the skeleton
  // instead of them.
  const loading = isLoading || isPlaceholderData;
  const products = useMemo(
    () => (loading ? [] : (data?.pages ?? []).flatMap((page) => page.products.map(toProductView))),
    [data, loading],
  );

  const { refreshing, refresh } = usePullToRefresh(refetch);

  // Changes whenever what the list shows changes (arrival from another screen, search, tag, filters, sort).
  const resultsKey = JSON.stringify([paramsKey, query.trim(), tag, filters, sort]);

  return {
    resultsKey,
    query,
    setQuery,
    tag,
    setTag,
    sort,
    activeFilters: countActiveFilters(filters),
    cycleSort: () => setFiltersState({ sort: SORT_ORDER[(SORT_ORDER.indexOf(sort) + 1) % SORT_ORDER.length] }),
    products,
    resultCount: totalItems,
    keywords,
    isLoading: loading,
    isError,
    error,
    refetch,
    refreshing,
    refresh,
    loadMore: () => hasNextPage && !isFetchingNextPage && fetchNextPage(),
    isFetchingNextPage,
  };
}
