import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors } from '@/theme/colors';
import { productCount } from '@/view/home/discover/facets';

import { categoryIcon } from './category-icon';

type Sub = { title: string; count?: number };

type Props = {
  title: string;
  count?: number;
  subcategories: Sub[];
  onPressCategory: () => void;
  onPressSubcategory: (title: string) => void;
};

/** One category of the drawer; its subcategories fold open under it. */
export function CategoryRow({ title, count, subcategories, onPressCategory, onPressSubcategory }: Props) {
  const [expanded, setExpanded] = useState(false);

  return (
    <View>
      <View style={styles.row}>
        <Pressable
          onPress={onPressCategory}
          style={({ pressed }) => [styles.main, pressed && styles.pressed]}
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
        </Pressable>
        {subcategories.length > 0 ? (
          <Pressable
            onPress={() => setExpanded((v) => !v)}
            hitSlop={6}
            style={styles.toggle}
            accessibilityRole="button"
            accessibilityState={{ expanded }}
            accessibilityLabel={`Sous-catégories de ${title}`}>
            <Ionicons name={expanded ? 'chevron-up' : 'chevron-down'} size={18} color={colors.textMuted} />
          </Pressable>
        ) : null}
      </View>
      {expanded
        ? subcategories.map((sub) => (
            <Pressable
              key={sub.title}
              onPress={() => onPressSubcategory(sub.title)}
              style={({ pressed }) => [styles.sub, pressed && styles.pressed]}
              accessibilityRole="button">
              <Text style={styles.subTitle} numberOfLines={1}>
                {sub.title}
              </Text>
              {sub.count !== undefined ? <Text style={styles.count}>{sub.count}</Text> : null}
            </Pressable>
          ))
        : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  main: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10, paddingHorizontal: 16 },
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
  toggle: { paddingHorizontal: 16, paddingVertical: 12 },
  sub: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
    paddingLeft: 64,
    paddingRight: 16,
  },
  subTitle: { flex: 1, fontSize: 13.5, fontWeight: '500', color: colors.text },
});
