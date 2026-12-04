import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { SearchFilter } from '@/api/product/products';
import { colors } from '@/theme/colors';

import { termValues } from './facets';
import { openCatalogue } from './open-catalogue';

const MAX_BRANDS = 24;

/** Brands the catalogue holds (most products first), each opening its listing. Hidden without the search engine. */
export function DiscoverBrands({ facets }: { facets: SearchFilter[] }) {
  const brands = termValues(facets, 'brand')
    .filter((b) => b.count > 0)
    .sort((a, b) => b.count - a.count)
    .slice(0, MAX_BRANDS);
  if (brands.length === 0) return null;

  return (
    <View style={styles.chips}>
      {brands.map((b) => (
        <Pressable
          key={b.value}
          onPress={() => openCatalogue({ terms: { brand: [b.value] } })}
          style={({ pressed }) => [styles.chip, pressed && styles.pressed]}
          accessibilityRole="button"
          accessibilityLabel={`${b.value}, ${b.count} produit${b.count > 1 ? 's' : ''}`}>
          <Text style={styles.name} numberOfLines={1}>
            {b.value}
          </Text>
          <Text style={styles.count}>{b.count}</Text>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: colors.surface,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    maxWidth: '100%',
  },
  pressed: { borderColor: colors.primary },
  name: { fontSize: 13, fontWeight: '700', color: colors.text, flexShrink: 1 },
  count: { fontSize: 12, color: colors.textMuted, fontVariant: ['tabular-nums'] },
});
