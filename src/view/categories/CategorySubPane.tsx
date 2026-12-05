import { Ionicons } from '@expo/vector-icons';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { colors } from '@/theme/colors';
import { productCount } from '@/view/home/discover/facets';

export type Sub = { title: string; count?: number };

type Props = {
  title: string;
  count?: number;
  subcategories: Sub[];
  bottomInset: number;
  onBack: () => void;
  onClose: () => void;
  onSeeAll: () => void;
  onPressSubcategory: (title: string) => void;
};

/** The page the drawer slides to for a category: "Voir tout" on top, then its subcategories. */
export function CategorySubPane({ title, count, subcategories, bottomInset, onBack, onClose, onSeeAll, onPressSubcategory }: Props) {
  return (
    <View style={styles.pane}>
      <View style={styles.header}>
        <Pressable onPress={onBack} hitSlop={8} accessibilityRole="button" accessibilityLabel="Retour aux catégories">
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </Pressable>
        <Text style={styles.heading} numberOfLines={1}>
          {title}
        </Text>
        <Pressable onPress={onClose} hitSlop={8} accessibilityRole="button" accessibilityLabel="Fermer">
          <Ionicons name="close" size={24} color={colors.text} />
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={[styles.list, { paddingBottom: bottomInset + 16 }]} showsVerticalScrollIndicator={false}>
        <Pressable
          onPress={onSeeAll}
          style={({ pressed }) => [styles.sub, pressed && styles.pressed]}
          accessibilityRole="button"
          accessibilityLabel={`Voir tout ${title}`}>
          <Text style={styles.subTitle} numberOfLines={2}>
            Voir tout
          </Text>
          {count !== undefined ? <Text style={styles.subCount}>{productCount(count)}</Text> : null}
          <Ionicons name="chevron-forward" size={16} color={colors.textMuted} />
        </Pressable>

        {subcategories.map((sub) => (
          <Pressable
            key={sub.title}
            onPress={() => onPressSubcategory(sub.title)}
            style={({ pressed }) => [styles.sub, pressed && styles.pressed]}
            accessibilityRole="button">
            <Text style={styles.subTitle} numberOfLines={2}>
              {sub.title}
            </Text>
            {sub.count !== undefined ? <Text style={styles.subCount}>{sub.count}</Text> : null}
            <Ionicons name="chevron-forward" size={16} color={colors.textMuted} />
          </Pressable>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  pane: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  heading: { flex: 1, fontSize: 20, fontWeight: '800', color: colors.text },
  list: { padding: 16, gap: 4 },
  pressed: { backgroundColor: colors.primarySoft },
  sub: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 13, paddingHorizontal: 8, borderRadius: 8 },
  subTitle: { flex: 1, fontSize: 14, fontWeight: '700', color: colors.text },
  subCount: { fontSize: 12, color: colors.textMuted, fontVariant: ['tabular-nums'] },
});
