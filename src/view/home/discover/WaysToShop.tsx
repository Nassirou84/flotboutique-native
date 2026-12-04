import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import type { SearchFilter } from '@/api/product/products';
import { colors } from '@/theme/colors';

import { DiscoverTile, type Tone } from './DiscoverTile';
import { booleanCount, termCount } from './facets';
import { openCatalogue } from './open-catalogue';

type Way = {
  key: string;
  icon: Parameters<typeof DiscoverTile>[0]['icon'];
  tone: Tone;
  title: string;
  text: string;
  count: (facets: SearchFilter[]) => number | null;
  open: () => void;
};

const BLUE: Tone = { bg: colors.primarySoft, fg: colors.primary };
const GREEN: Tone = { bg: colors.greenSoft, fg: colors.green };
const RED: Tone = { bg: colors.dangerSoft, fg: colors.danger };
const ORANGE: Tone = { bg: colors.orangeSoft, fg: colors.orange };

const WAYS: Way[] = [
  {
    key: 'prime',
    icon: 'rocket-outline',
    tone: BLUE,
    title: 'Livraison prime',
    text: 'Livré en 10 à 15 jours',
    count: (f) => booleanCount(f, 'primeDelivery'),
    open: () => openCatalogue({ tag: 'primeDelivery' }),
  },
  {
    key: 'flot_care',
    icon: 'shield-checkmark-outline',
    tone: GREEN,
    title: 'Flot Care',
    text: "Jusqu'à 6 mois de garantie",
    count: (f) => booleanCount(f, 'extendedWarranty'),
    open: () => openCatalogue({ flags: ['extendedWarranty'] }),
  },
  {
    key: 'deals',
    icon: 'pricetag-outline',
    tone: RED,
    title: 'Bons plans',
    text: 'Prix réduits pour une durée limitée',
    count: (f) => booleanCount(f, 'onDeal'),
    open: () => router.push('/offres'),
  },
  {
    key: 'refurbished',
    icon: 'refresh-outline',
    tone: BLUE,
    title: 'Reconditionné',
    text: 'Testé et remis à neuf',
    count: (f) => termCount(f, 'productCondition', 'refurbished'),
    open: () => openCatalogue({ tag: 'reconditionne' }),
  },
  {
    key: 'top_picks',
    icon: 'heart-outline',
    tone: ORANGE,
    title: 'Coups de cœur',
    text: 'Choisis par notre équipe',
    count: (f) => booleanCount(f, 'sellerChoice'),
    open: () => openCatalogue({ tag: 'sellerChoice' }),
  },
  {
    key: 'new',
    icon: 'sparkles-outline',
    tone: GREEN,
    title: 'Nouveautés',
    text: 'Ajoutés ces 30 derniers jours',
    count: (f) => booleanCount(f, 'newArrivals'),
    open: () => openCatalogue({ flags: ['newArrivals'] }),
  },
];

type Props = { facets: SearchFilter[]; loading: boolean };

/** The ways to shop the catalogue, two per row, each with how many products it holds. */
export function WaysToShop({ facets, loading }: Props) {
  const rows = [WAYS.slice(0, 2), WAYS.slice(2, 4), WAYS.slice(4, 6)];
  return (
    <View style={styles.grid}>
      {rows.map((row, i) => (
        <View key={i} style={styles.row}>
          {row.map((way) => (
            <DiscoverTile
              key={way.key}
              icon={way.icon}
              tone={way.tone}
              title={way.title}
              text={way.text}
              count={way.count(facets)}
              loadingCount={loading}
              onPress={way.open}
            />
          ))}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: { gap: 10 },
  row: { flexDirection: 'row', gap: 10 },
});
