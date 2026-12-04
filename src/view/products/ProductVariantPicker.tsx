import { Image } from 'expo-image';
import { Pressable, ScrollView, StyleSheet, Text } from 'react-native';

import { resolveImage } from '@/data/products';
import { colors } from '@/theme/colors';
import type { ActualVariant } from '@/types/product';
import { useCurrency } from '@/providers/currency-provider';

type Props = { variants: ActualVariant[]; selectedId?: string; onSelect: (id: string) => void };

export function ProductVariantPicker({ variants, selectedId, onSelect }: Props) {
  const { formatCompact } = useCurrency();
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.list}
      accessibilityRole="radiogroup">
      {variants.map((v) => {
        const key = v.id ?? v.title;
        const selected = key === selectedId;
        const image = resolveImage(v.image);
        return (
          <Pressable
            key={key}
            onPress={() => onSelect(key)}
            style={[styles.tile, !image && styles.textTile, selected && styles.tileActive]}
            accessibilityRole="radio"
            accessibilityLabel={v.title}
            accessibilityState={{ selected }}>
            {/* No photo for this variant: its name alone, no empty frame. */}
            {image ? <Image source={{ uri: image }} style={styles.thumb} contentFit="contain" /> : null}
            <Text style={[styles.title, !image && styles.textTitle]} numberOfLines={2}>
              {v.title}
            </Text>
            {v.actualPrice != null ? <Text style={styles.price}>{formatCompact(v.actualPrice)}</Text> : null}
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  list: { paddingHorizontal: 16, gap: 10, alignItems: 'flex-start' },
  tile: {
    width: 112,
    padding: 8,
    gap: 6,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: 'transparent',
    backgroundColor: colors.primarySoft,
  },
  tileActive: { borderColor: '#1D4ED8', backgroundColor: colors.surface },
  thumb: { width: '100%', height: 72, borderRadius: 6, backgroundColor: colors.surface },
  textTile: { width: undefined, minWidth: 72, maxWidth: 160, paddingHorizontal: 12, justifyContent: 'center' },
  title: { fontSize: 12, color: colors.text, minHeight: 32 },
  textTitle: { minHeight: 0, fontSize: 13, fontWeight: '600' },
  price: { fontSize: 13, fontWeight: '700', color: '#1D4ED8' },
});
