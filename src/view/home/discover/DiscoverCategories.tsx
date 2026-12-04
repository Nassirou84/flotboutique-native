import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useGetCategories } from '@/api/categories/categories';
import type { SearchFilter } from '@/api/product/products';
import { SkeletonBlock } from '@/components/Skeleton';
import { colors } from '@/theme/colors';
import type { Category } from '@/types/category';

import { countMap, productCount } from './facets';
import { openCatalogue } from './open-catalogue';

// Categories carry a web icon name (iconify); pick a close native one from the title, else a generic one.
const ICONS: [RegExp, keyof typeof Ionicons.glyphMap][] = [
  [/mode|vêtement|chaussure/i, 'shirt-outline'],
  [/téléphone|smartphone|mobile/i, 'phone-portrait-outline'],
  [/informatique|ordinateur|laptop/i, 'laptop-outline'],
  [/électronique|high-tech|tv|audio/i, 'tv-outline'],
  [/maison|cuisine|déco/i, 'home-outline'],
  [/beauté|santé|cosmétique/i, 'sparkles-outline'],
  [/sport/i, 'football-outline'],
  [/jeu|jouet|enfant|bébé/i, 'game-controller-outline'],
  [/auto|moto/i, 'car-outline'],
];
const iconFor = (title: string) => ICONS.find(([re]) => re.test(title))?.[1] ?? 'grid-outline';

function CategoryCard({
  category,
  count,
  subcategories,
}: {
  category: Category;
  count: number | undefined;
  subcategories: { title: string; count?: number }[];
}) {
  return (
    <View style={styles.card}>
      <Pressable
        onPress={() => openCatalogue({ terms: { category: [category.title] } })}
        style={styles.head}
        accessibilityRole="button"
        accessibilityLabel={[category.title, count !== undefined ? productCount(count) : null].filter(Boolean).join(', ')}>
        <View style={styles.icon}>
          <Ionicons name={iconFor(category.title)} size={20} color={colors.primary} />
        </View>
        <View style={styles.headText}>
          <Text style={styles.title} numberOfLines={1}>
            {category.title}
          </Text>
          {count !== undefined ? <Text style={styles.count}>{productCount(count)}</Text> : null}
        </View>
        <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
      </Pressable>
      {subcategories.length > 0 ? (
        <View style={styles.chips}>
          {subcategories.map((sub) => (
            <Pressable
              key={sub.title}
              onPress={() => openCatalogue({ terms: { category: [category.title], subcategory: [sub.title] } })}
              style={({ pressed }) => [styles.chip, pressed && styles.chipPressed]}
              accessibilityRole="button">
              <Text style={styles.chipText} numberOfLines={1}>
                {sub.title}
                {sub.count !== undefined ? <Text style={styles.chipCount}> {sub.count}</Text> : null}
              </Text>
            </Pressable>
          ))}
        </View>
      ) : null}
    </View>
  );
}

type Props = { facets: SearchFilter[]; loading: boolean };

/** Every category with what it holds; when the search engine gives counts, only the non-empty ones. */
export function DiscoverCategories({ facets, loading }: Props) {
  const { data: categories, isLoading } = useGetCategories();
  const categoryCounts = countMap(facets, 'category');
  const subCounts = countMap(facets, 'subcategory');
  const counted = categoryCounts.size > 0;

  if (isLoading || (loading && !counted)) {
    return (
      <View style={styles.list}>
        {[0, 1, 2].map((i) => (
          <SkeletonBlock key={i} height={96} radius={16} />
        ))}
      </View>
    );
  }

  const shown = (categories ?? []).filter((c) => !counted || (categoryCounts.get(c.title) ?? 0) > 0);
  if (shown.length === 0) return null;

  return (
    <View style={styles.list}>
      {shown.map((category) => (
        <CategoryCard
          key={category.id}
          category={category}
          count={counted ? categoryCounts.get(category.title) : undefined}
          subcategories={(category.subcategories ?? [])
            .filter((s) => !counted || (subCounts.get(s.title) ?? 0) > 0)
            .map((s) => ({ title: s.title, count: counted ? subCounts.get(s.title) : undefined }))}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { gap: 10 },
  card: {
    gap: 12,
    padding: 14,
    borderRadius: 16,
    backgroundColor: colors.surface,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
  },
  head: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  icon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primarySoft,
  },
  headText: { flex: 1, gap: 2 },
  title: { fontSize: 15, fontWeight: '700', color: colors.text },
  count: { fontSize: 12, color: colors.textMuted, fontVariant: ['tabular-nums'] },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  chip: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 999, backgroundColor: colors.chipBg, maxWidth: '100%' },
  chipPressed: { backgroundColor: colors.primarySoft },
  chipText: { fontSize: 12.5, fontWeight: '600', color: colors.text },
  chipCount: { fontWeight: '400', color: colors.textMuted },
});
