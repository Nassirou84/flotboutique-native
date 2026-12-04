import { Image } from 'expo-image';
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions } from 'react-native';

import { resolveImage } from '@/data/products';
import { colors } from '@/theme/colors';
import type { ActualVariant } from '@/types/product';

type Props = { variants: ActualVariant[]; selectedId?: string; onSelect: (id: string) => void };

const PAD = 16;
const GAP = 10;

export function ProductVariantPicker({ variants, selectedId, onSelect }: Props) {
  const { width } = useWindowDimensions();
  // Two tiles whole and half of the third: the row visibly continues past the edge.
  const tileWidth = Math.floor((width - PAD - 2 * GAP) / 2.5);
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
            style={[styles.tile, { width: tileWidth }, !image && styles.textTile, selected && styles.tileActive]}
            accessibilityRole="radio"
            accessibilityLabel={v.title}
            accessibilityState={{ selected }}>
            {/* No photo for this variant: its name alone, no empty frame. */}
            {image ? <Image source={{ uri: image }} style={styles.thumb} contentFit="contain" /> : null}
            <Text style={[styles.title, !image && styles.textTitle]}>
              {v.title}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  list: { paddingHorizontal: PAD, gap: GAP, alignItems: 'flex-start' },
  tile: {
    padding: 6,
    gap: 6,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: 'transparent',
    backgroundColor: colors.primarySoft,
  },
  tileActive: { borderColor: '#1D4ED8', backgroundColor: colors.surface },
  thumb: { width: '100%', height: 72, borderRadius: 6, backgroundColor: colors.surface },
  textTile: { paddingHorizontal: 12, justifyContent: 'center' },
  title: { fontSize: 11.5, color: colors.text },
  textTitle: { minHeight: 0, fontSize: 13, fontWeight: '600' },
});
