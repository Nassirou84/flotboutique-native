import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors } from '@/theme/colors';
import { productCount } from '@/view/home/discover/facets';

import { categoryIcon } from './category-icon';

type Props = { title: string; count?: number; hasSubcategories: boolean; onPress: () => void };

/** One category of the drawer's list; with subcategories, a tap slides to them. */
export function CategoryRow({ title, count, hasSubcategories, onPress }: Props) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
      accessibilityRole="button"
      accessibilityLabel={[title, count !== undefined ? productCount(count) : null].filter(Boolean).join(', ')}>
      <View style={styles.icon}>
        <Ionicons name={categoryIcon(title)} size={18} color={colors.primary} />
      </View>
      <View style={styles.text}>
        <Text style={styles.title} numberOfLines={1}>
          {title}
        </Text>
        {count !== undefined ? <Text style={styles.count}>{productCount(count)}</Text> : null}
      </View>
      {hasSubcategories ? <Ionicons name="chevron-forward" size={18} color={colors.textMuted} /> : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10, paddingHorizontal: 16 },
  pressed: { backgroundColor: colors.primarySoft },
  icon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primarySoft,
  },
  text: { flex: 1, gap: 1 },
  title: { fontSize: 14.5, fontWeight: '700', color: colors.text },
  count: { fontSize: 12, color: colors.textMuted, fontVariant: ['tabular-nums'] },
});
