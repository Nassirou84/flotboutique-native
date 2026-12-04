import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { SearchSuggestion } from '@/api/product/search-suggestions';
import { CONDITION_FROM_API, CONDITION_LABELS, resolveImage } from '@/data/products';
import { colors } from '@/theme/colors';

type Props = { item: SearchSuggestion; onPress: (item: SearchSuggestion) => void };

/** One suggestion: a keyword (tag icon) or a product (thumbnail, title and condition). */
export function SearchSuggestionRow({ item, onPress }: Props) {
  if (item.type === 'key') {
    return (
      <Pressable
        onPress={() => onPress(item)}
        style={({ pressed }) => [styles.row, pressed && styles.pressed]}
        accessibilityRole="button"
        accessibilityLabel={`Rechercher ${item.key}`}>
        <View style={styles.thumb}>
          <Ionicons name="pricetag-outline" size={18} color={colors.textMuted} />
        </View>
        <Text style={styles.key} numberOfLines={1}>
          {item.key}
        </Text>
        <Ionicons name="arrow-up-outline" size={18} color={colors.strike} style={styles.fill} />
      </Pressable>
    );
  }

  const image = resolveImage(item.coverImage ?? undefined);
  const condition = item.productCondition ? CONDITION_FROM_API[item.productCondition.toLowerCase()] : undefined;
  return (
    <Pressable
      onPress={() => onPress(item)}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
      accessibilityRole="button"
      accessibilityLabel={item.title}>
      <View style={styles.thumb}>
        {image ? (
          <Image source={{ uri: image }} style={styles.image} contentFit="contain" />
        ) : (
          <Ionicons name="image-outline" size={18} color={colors.textMuted} />
        )}
      </View>
      <Text style={styles.title} numberOfLines={2}>
        {item.title}
      </Text>
      {condition ? (
        <View style={styles.condition}>
          <Text style={styles.conditionText} numberOfLines={1}>
            {CONDITION_LABELS[condition]}
          </Text>
        </View>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 8 },
  pressed: { backgroundColor: colors.background },
  thumb: {
    width: 44,
    height: 44,
    borderRadius: 10,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
  },
  image: { width: '100%', height: '100%', backgroundColor: colors.surface },
  key: { flex: 1, fontSize: 15, fontWeight: '600', color: colors.text },
  // The arrow points up-left, like "fill the field with this".
  fill: { transform: [{ rotate: '-45deg' }] },
  title: { flex: 1, fontSize: 14, lineHeight: 19, color: colors.text },
  condition: { maxWidth: 110, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 999, backgroundColor: colors.primarySoft },
  conditionText: { fontSize: 10.5, fontWeight: '700', color: colors.primary },
});
