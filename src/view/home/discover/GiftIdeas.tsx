import { StyleSheet, Text, View } from 'react-native';

import { useSearchFacets, type SearchFilter } from '@/api/product/products';
import { useCurrency } from '@/providers/currency-provider';
import { colors } from '@/theme/colors';

import { DiscoverTile, type Tone } from './DiscoverTile';
import { termCount } from './facets';
import { openCatalogue } from './open-catalogue';

const BUDGETS: { min?: number; max: number }[] = [{ max: 20000 }, { min: 20000, max: 50000 }, { min: 50000, max: 100000 }];

const GIFT_CATEGORY = 'Mode';
const PEOPLE: { title: string; subcategory: string; icon: Parameters<typeof DiscoverTile>[0]['icon']; tone: Tone }[] = [
  { title: 'Pour elle', subcategory: 'Vêtements Femme', icon: 'woman-outline', tone: { bg: '#FCE7F3', fg: '#BE185D' } },
  { title: 'Pour lui', subcategory: 'Vêtements Homme', icon: 'man-outline', tone: { bg: colors.primarySoft, fg: colors.primary } },
  {
    title: 'Pour les enfants',
    subcategory: 'Vêtements Enfant & Bébé',
    icon: 'happy-outline',
    tone: { bg: colors.orangeSoft, fg: colors.orange },
  },
];

const BUDGET_TONE: Tone = { bg: colors.greenSoft, fg: colors.green };

/** A gift idea by budget, with how many products it holds (one small search each). */
function BudgetTile({ min, max }: { min?: number; max: number }) {
  const { formatCompact } = useCurrency();
  const { data, isLoading } = useSearchFacets({ minPrice: min, maxPrice: max });
  const title = min === undefined ? `Moins de ${formatCompact(max)}` : `${formatCompact(min)} – ${formatCompact(max)}`;
  return (
    <DiscoverTile
      layout="row"
      icon="gift-outline"
      tone={BUDGET_TONE}
      title={title}
      count={data?.totalItems ?? null}
      loadingCount={isLoading}
      onPress={() => openCatalogue({ minPrice: min, maxPrice: max })}
    />
  );
}

type Props = { facets: SearchFilter[]; loading: boolean };

/** Gift ideas: by budget, and for her / him / kids. Each opens the matching listing. */
export function GiftIdeas({ facets, loading }: Props) {
  return (
    <View style={styles.wrap}>
      <Text style={styles.label}>Par budget</Text>
      <View style={styles.list}>
        {BUDGETS.map((b) => (
          <BudgetTile key={`${b.min ?? 0}-${b.max}`} {...b} />
        ))}
      </View>
      <Text style={styles.label}>Par personne</Text>
      <View style={styles.list}>
        {PEOPLE.map((p) => (
          <DiscoverTile
            key={p.subcategory}
            layout="row"
            icon={p.icon}
            tone={p.tone}
            title={p.title}
            count={termCount(facets, 'subcategory', p.subcategory)}
            loadingCount={loading}
            onPress={() => openCatalogue({ terms: { category: [GIFT_CATEGORY], subcategory: [p.subcategory] } })}
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 8 },
  label: { fontSize: 12, fontWeight: '700', color: colors.textMuted, textTransform: 'uppercase', letterSpacing: 0.4 },
  list: { gap: 8, marginBottom: 6 },
});
