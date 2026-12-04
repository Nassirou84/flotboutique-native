import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors } from '@/theme/colors';
import { DiscoverProductRow } from '@/view/home/discover';

import { useViewedProducts } from './use-viewed-products';

/** The empty basket: a way back to the catalogue, then what the customer looked at. */
export function BasketEmpty() {
  const viewed = useViewedProducts();

  return (
    // One card: the message, then (when there is a history) what the customer looked at.
    <View style={styles.card}>
      <Text style={styles.title}>Votre panier est vide</Text>
      <Text style={styles.text}>Ajoutez des produits certifiés pour les retrouver ici.</Text>
      <Pressable onPress={() => router.navigate('/catalogue')} style={styles.cta} accessibilityRole="button">
        <Text style={styles.ctaText}>Parcourir le catalogue</Text>
        <Ionicons name="arrow-forward" size={18} color="#fff" />
      </Pressable>

      {viewed.isLoading || viewed.products.length > 0 ? (
        <View style={styles.viewed}>
          <Text style={styles.heading}>Vus récemment</Text>
          {/* The row bleeds 16 pt past its parent; the card's padding is 20, so pull it 4 pt in to reach the edges. */}
          <View style={styles.row}>
            <DiscoverProductRow products={viewed.products} isLoading={viewed.isLoading} />
          </View>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  // Same card look as the basket's list.
  card: {
    marginTop: 8,
    overflow: 'hidden',
    alignItems: 'stretch',
    gap: 6,
    padding: 20,
    borderRadius: 12,
    backgroundColor: colors.surface,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
  },
  title: { fontSize: 17, fontWeight: '700', color: colors.text },
  text: { fontSize: 13.5, lineHeight: 19, color: colors.textMuted },
  cta: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 12,
    height: 44,
    paddingHorizontal: 20,
    borderRadius: 10,
    backgroundColor: colors.primary,
  },
  ctaText: { color: '#fff', fontWeight: '700' },
  viewed: { gap: 12, marginTop: 14, paddingTop: 14, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border },
  row: { marginHorizontal: -4 },
  heading: { fontSize: 17, fontWeight: '700', color: colors.text },
});
