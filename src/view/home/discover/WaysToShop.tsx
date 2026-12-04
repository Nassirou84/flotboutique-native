import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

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

// Narrow enough that the next tile peeks in from the right edge, telling the row scrolls.
const TILE_WIDTH = 164;
const HINT_HIDE_AFTER = 24;

/** The ways to shop the catalogue as a row that slides sideways, each with how many products it holds. */
export function WaysToShop({ facets, loading }: Props) {
  const [scrolled, setScrolled] = useState(false);
  return (
    <View>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.bleed}
        contentContainerStyle={styles.list}
        scrollEventThrottle={32}
        onScroll={(e) => {
          if (!scrolled && e.nativeEvent.contentOffset.x > HINT_HIDE_AFTER) setScrolled(true);
        }}>
        {WAYS.map((way) => (
          <View key={way.key} style={styles.cell}>
            <DiscoverTile
              icon={way.icon}
              tone={way.tone}
              title={way.title}
              text={way.text}
              count={way.count(facets)}
              loadingCount={loading}
              onPress={way.open}
            />
          </View>
        ))}
      </ScrollView>
      {scrolled ? null : (
        <View style={styles.hint} pointerEvents="none">
          <Ionicons name="chevron-forward" size={16} color={colors.primary} />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  bleed: { marginHorizontal: -16 },
  list: { gap: 10, paddingHorizontal: 16 },
  cell: { width: TILE_WIDTH },
  hint: {
    position: 'absolute',
    right: -8,
    top: '50%',
    marginTop: -16,
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    shadowColor: '#0F172A',
    shadowOpacity: 0.15,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
  },
});
