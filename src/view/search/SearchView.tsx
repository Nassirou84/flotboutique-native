import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useRef, useState, type ComponentRef } from 'react';
import { ActivityIndicator, Pressable, SectionList, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  SUGGESTIONS_MIN_LENGTH,
  useSearchSuggestions,
  type KeySuggestion,
  type ProductSuggestion,
  type SearchSuggestion,
} from '@/api/product/search-suggestions';
import { useDebouncedValue } from '@/hooks/use-debounced-value';
import { colors } from '@/theme/colors';

import { SearchSuggestionRow } from './SearchSuggestionRow';

/**
 * Full-screen product search, like the storefront's mobile search: keyword and product suggestions while typing.
 * A keyword or the typed text opens the catalogue with that search; a product opens its page.
 */
export function SearchView() {
  const params = useLocalSearchParams<{ q?: string }>();
  const [value, setValue] = useState(params.q ?? '');
  const inputRef = useRef<ComponentRef<typeof TextInput>>(null);

  const trimmed = value.trim();
  const debounced = useDebouncedValue(trimmed, 250);
  const { data, isFetching } = useSearchSuggestions(debounced);

  const suggestions = trimmed.length >= SUGGESTIONS_MIN_LENGTH ? (data?.suggestions ?? []) : [];
  const keys = suggestions.filter((s): s is KeySuggestion => s.type === 'key');
  const products = suggestions.filter((s): s is ProductSuggestion => s.type === 'product');
  const sections = [
    ...(keys.length > 0 ? [{ title: 'Suggestions', data: keys as SearchSuggestion[] }] : []),
    ...(products.length > 0 ? [{ title: 'Produits', data: products as SearchSuggestion[] }] : []),
  ];
  // Only the answer for what is typed now counts as "nothing found".
  const settled = debounced === trimmed && data?.query !== undefined && !isFetching;
  const showEmpty = settled && trimmed.length > SUGGESTIONS_MIN_LENGTH && suggestions.length === 0;

  // Back to the tabs, on the catalogue with this search (a fresh `t` re-applies it even if unchanged).
  const searchCatalogue = (query: string) => {
    const q = query.trim();
    if (!q) return;
    router.dismissTo({ pathname: '/catalogue', params: { q, t: String(Date.now()) } });
  };

  const select = (item: SearchSuggestion) => {
    if (item.type === 'product') router.push({ pathname: '/product/[slug]', params: { slug: item.slug } });
    else searchCatalogue(item.key);
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} hitSlop={8} style={styles.back} accessibilityRole="button" accessibilityLabel="Fermer la recherche">
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </Pressable>
        <View style={styles.field}>
          <TextInput
            ref={inputRef}
            value={value}
            onChangeText={setValue}
            onSubmitEditing={() => searchCatalogue(value)}
            placeholder="Rechercher des produits..."
            placeholderTextColor={colors.strike}
            style={styles.input}
            autoFocus
            autoCorrect={false}
            autoCapitalize="none"
            returnKeyType="search"
            accessibilityLabel="Rechercher des produits"
          />
          {isFetching && trimmed.length >= SUGGESTIONS_MIN_LENGTH ? <ActivityIndicator size="small" color={colors.textMuted} /> : null}
          {value ? (
            <Pressable
              onPress={() => {
                setValue('');
                inputRef.current?.focus();
              }}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel="Effacer la recherche">
              <Ionicons name="close-circle" size={20} color={colors.strike} />
            </Pressable>
          ) : null}
        </View>
        <Pressable
          onPress={() => searchCatalogue(value)}
          disabled={!trimmed}
          style={[styles.submit, !trimmed && styles.submitOff]}
          accessibilityRole="button"
          accessibilityLabel="Rechercher">
          <Ionicons name="search" size={18} color={colors.surface} />
        </Pressable>
      </View>

      <SectionList
        sections={sections}
        keyExtractor={(item) => (item.type === 'key' ? `key-${item.key}` : `product-${item.slug}`)}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        stickySectionHeadersEnabled={false}
        contentContainerStyle={styles.list}
        ListHeaderComponent={
          trimmed ? (
            <Pressable
              onPress={() => searchCatalogue(value)}
              style={({ pressed }) => [styles.searchRow, pressed && { backgroundColor: colors.background }]}
              accessibilityRole="button">
              <Ionicons name="search" size={18} color={colors.primary} />
              <Text style={styles.searchRowText} numberOfLines={1}>
                Rechercher « {trimmed} »
              </Text>
            </Pressable>
          ) : undefined
        }
        renderSectionHeader={({ section }) => <Text style={styles.sectionTitle}>{section.title}</Text>}
        renderItem={({ item }) => <SearchSuggestionRow item={item} onPress={select} />}
        ListEmptyComponent={
          showEmpty ? (
            <Text style={styles.hint}>Aucune suggestion trouvée</Text>
          ) : trimmed.length < SUGGESTIONS_MIN_LENGTH ? (
            <Text style={styles.hint}>Tapez au moins {SUGGESTIONS_MIN_LENGTH} caractères pour voir des suggestions.</Text>
          ) : undefined
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.surface },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 8,
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  back: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  field: {
    flex: 1,
    height: 44,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.background,
  },
  input: { flex: 1, fontSize: 16, color: colors.text, padding: 0 },
  submit: { width: 44, height: 44, borderRadius: 10, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.primary },
  submitOff: { opacity: 0.5 },
  list: { paddingVertical: 8, paddingBottom: 40 },
  searchRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 12 },
  searchRowText: { flex: 1, fontSize: 15, fontWeight: '600', color: colors.primary },
  sectionTitle: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 4,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.6,
    textTransform: 'uppercase',
    color: colors.textMuted,
  },
  hint: { paddingHorizontal: 16, paddingVertical: 12, fontSize: 13, color: colors.textMuted },
});
