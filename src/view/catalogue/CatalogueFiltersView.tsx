import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

import { useSearchFacets, type SearchFilter } from '@/api/product/products';
import { useDebouncedValue } from '@/hooks/use-debounced-value';
import { useCurrency } from '@/providers/currency-provider';
import { colors } from '@/theme/colors';
import { notifyError } from '@/utils/notify';

import { EMPTY_FILTERS, TAG_ROW_FACETS, catalogueApiFilters, countActiveFilters, isTag, toggleFlag, toggleTerm } from './constants';
import { CategoryFallbackSection } from './filters/CategoryFallbackSection';
import { FacetFlagsSection } from './filters/FacetFlagsSection';
import { FacetTermSection } from './filters/FacetTermSection';
import { PriceSection } from './filters/PriceSection';
import { SortSection } from './filters/SortSection';
import { getFiltersState, setFiltersState } from './filters-store';

type TermFacet = Extract<SearchFilter, { type: 'term' }>;
type RangeFacet = Extract<SearchFilter, { type: 'range' }>;
type BooleanFacet = Extract<SearchFilter, { type: 'boolean' }>;

const goBack = () => (router.canGoBack() ? router.back() : router.navigate('/catalogue'));

/**
 * Full-page filters built from what the search engine offers for the current results, like the storefront: its
 * facets in its order (category, subcategory, brand...), a price range and the yes/no filters, each with the number
 * of matching products. Counts follow the choices as they are made; the catalogue only changes on apply.
 */
export function CatalogueFiltersView() {
  // `q` and `tag`: the catalogue's search and tag row, so the counts match what the list will show.
  const { from, q, tag: tagParam } = useLocalSearchParams<{ from?: string; q?: string; tag?: string }>();
  const query = q?.trim() ?? '';
  const tag = isTag(tagParam) ? tagParam : 'all';
  const { currency } = useCurrency();
  const insets = useSafeAreaInsets();

  // Edit a copy: the catalogue only changes on apply; leaving the page discards it.
  const [draft, setDraft] = useState(() => getFiltersState().filters);
  const [sort, setSort] = useState(() => getFiltersState().sort);

  // Typed prices update the counts once the customer pauses.
  const priced = useDebouncedValue(draft, 400);
  const { data, isFetching, isLoading } = useSearchFacets({
    ...catalogueApiFilters({ query, tag, filters: { ...draft, minPrice: priced.minPrice, maxPrice: priced.maxPrice }, sort }),
  });
  const facets = data?.facets ?? [];
  const panel = facets.filter((f) => !TAG_ROW_FACETS.includes(f.name));
  const priceFacet = facets.find((f): f is RangeFacet => f.type === 'range');
  const flagFacets = panel.filter((f): f is BooleanFacet => f.type === 'boolean');
  // No facets once loaded: the search engine is unavailable, so offer the catalogue's categories instead.
  const fallback = !isLoading && facets.length === 0;

  const active = countActiveFilters(draft);

  const reset = () => {
    setDraft(EMPTY_FILTERS);
    setSort('newest');
  };

  const apply = () => {
    if (draft.minPrice && draft.maxPrice && Number(draft.minPrice) > Number(draft.maxPrice)) {
      notifyError('Le prix minimum doit être inférieur au prix maximum.');
      return;
    }
    setFiltersState({ filters: draft, sort });
    if (from === 'home') router.navigate({ pathname: '/catalogue', params: query ? { q: query } : {} });
    else goBack();
  };

  const price = (
    <PriceSection
      key="price"
      currency={currency}
      minPrice={draft.minPrice}
      maxPrice={draft.maxPrice}
      bounds={priceFacet ? { min: priceFacet.min, max: priceFacet.max } : undefined}
      onChange={(minPrice, maxPrice) => setDraft((d) => ({ ...d, minPrice, maxPrice }))}
    />
  );

  const total = data?.totalItems;
  const applyLabel = !fallback && total != null ? (total === 0 ? 'Aucun produit' : `Afficher ${total} produit${total > 1 ? 's' : ''}`) : 'Appliquer';

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <Pressable onPress={goBack} hitSlop={8} style={styles.back} accessibilityRole="button" accessibilityLabel="Retour">
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </Pressable>
        <Text style={styles.title}>Filtres</Text>
        {active > 0 || sort !== 'newest' ? (
          <Pressable onPress={reset} hitSlop={8} style={styles.reset} accessibilityRole="button">
            <Ionicons name="refresh" size={14} color={colors.primary} />
            <Text style={styles.resetText}>Réinitialiser</Text>
          </Pressable>
        ) : null}
      </View>

      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          <SortSection sort={sort} hasQuery={!!query} onChange={setSort} />

          {isLoading ? <ActivityIndicator color={colors.primary} style={styles.loading} /> : null}

          {fallback ? (
            <>
              <CategoryFallbackSection
                category={draft.terms.category?.[0] ?? ''}
                subcategory={draft.terms.subcategory?.[0] ?? ''}
                onSelect={(category, subcategory) =>
                  setDraft((d) => ({ ...d, terms: { ...d.terms, category: category ? [category] : [], subcategory: subcategory ? [subcategory] : [] } }))
                }
              />
              {price}
            </>
          ) : (
            <>
              {/* The search engine's facets, in its order; the price range is always offered. */}
              {panel.map((facet) => {
                if (facet.type === 'range') return price;
                if (facet.type === 'term')
                  return (
                    <FacetTermSection
                      key={facet.name}
                      facet={facet as TermFacet}
                      chosen={draft.terms[facet.name] ?? []}
                      onToggle={(value) => setDraft((d) => toggleTerm(d, facet.name, value))}
                    />
                  );
                return null;
              })}
              {!isLoading && !priceFacet ? price : null}
              <FacetFlagsSection facets={flagFacets} chosen={draft.flags} onToggle={(name) => setDraft((d) => toggleFlag(d, name))} />
            </>
          )}
        </ScrollView>

        <View style={[styles.footer, Platform.OS === 'android' && { paddingBottom: insets.bottom + 16 }]}>
          <Pressable onPress={apply} style={({ pressed }) => [styles.apply, pressed && { opacity: 0.85 }]} accessibilityRole="button">
            {isFetching && !fallback ? <ActivityIndicator color={colors.surface} size="small" /> : null}
            <Text style={styles.applyText}>{applyLabel}</Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  flex: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 8, height: 56 },
  back: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  title: { flex: 1, fontSize: 20, fontWeight: '700', color: colors.text },
  reset: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 8 },
  resetText: { fontSize: 13, fontWeight: '600', color: colors.primary },
  content: { gap: 12, padding: 16, paddingBottom: 24 },
  loading: { marginVertical: 16 },
  footer: { padding: 16, backgroundColor: colors.surface, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border },
  apply: {
    height: 52,
    borderRadius: 12,
    backgroundColor: colors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  applyText: { color: '#fff', fontSize: 15, fontWeight: '700' },
});
