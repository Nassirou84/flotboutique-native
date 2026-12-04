import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useGetCategories } from '@/api/categories/categories';
import { colors } from '@/theme/colors';

import { FilterSection, filterStyles as s } from './FilterSection';

type Props = {
  category: string;
  subcategory: string;
  onSelect: (category: string, subcategory: string) => void;
};

/**
 * Categories and subcategories from the catalogue, used when the search engine is unavailable (no facets then).
 * Tapping the chosen one again clears it.
 */
export function CategoryFallbackSection({ category, subcategory, onSelect }: Props) {
  const { data: categories = [], isLoading } = useGetCategories();
  const [expanded, setExpanded] = useState<string | null>(category || null);

  const select = (c: string, sub = '') => (category === c && subcategory === sub ? onSelect('', '') : onSelect(c, sub));

  return (
    <FilterSection title="Catégories" icon="grid-outline">
      {isLoading ? <Text style={s.muted}>Chargement…</Text> : null}
      {categories.map((c) => {
        const subs = c.subcategories ?? [];
        const selected = category === c.title;
        const open = expanded === c.title;
        return (
          <View key={c.id}>
            <Pressable
              onPress={() => (subs.length === 0 ? select(c.title) : setExpanded(open ? null : c.title))}
              style={[s.option, selected && !subcategory && s.optionSelected]}
              accessibilityRole="button"
              accessibilityState={{ expanded: subs.length > 0 ? open : undefined, selected }}>
              <Text style={[s.optionText, selected && s.optionTextActive]} numberOfLines={1}>
                {c.title}
              </Text>
              {subs.length > 0 ? (
                <Ionicons name={open ? 'chevron-up' : 'chevron-down'} size={16} color={colors.textMuted} />
              ) : selected ? (
                <Ionicons name="checkmark" size={18} color={colors.primary} />
              ) : null}
            </Pressable>
            {open ? (
              <View style={styles.subs}>
                <Pressable onPress={() => select(c.title)} style={styles.subRow}>
                  <Text style={[styles.subText, styles.subAll]}>Tous les produits</Text>
                  {selected && !subcategory ? <Ionicons name="checkmark" size={16} color={colors.primary} /> : null}
                </Pressable>
                {subs.map((sub) => {
                  const on = selected && subcategory === sub.title;
                  return (
                    <Pressable key={sub.id} onPress={() => select(c.title, sub.title)} style={styles.subRow}>
                      <Text style={[styles.subText, on && s.optionTextActive]}>{sub.title}</Text>
                      {on ? <Ionicons name="checkmark" size={16} color={colors.primary} /> : null}
                    </Pressable>
                  );
                })}
              </View>
            ) : null}
          </View>
        );
      })}
    </FilterSection>
  );
}

const styles = StyleSheet.create({
  subs: { marginLeft: 18, paddingLeft: 10, borderLeftWidth: 1, borderLeftColor: colors.border },
  subRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 40, paddingHorizontal: 8 },
  subText: { fontSize: 14, color: colors.textMuted },
  subAll: { fontWeight: '600', color: colors.primary },
});
