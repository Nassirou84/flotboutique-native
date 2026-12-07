import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, View } from 'react-native';

import type { Condition, ProductView } from '@/data/products';
import { colors } from '@/theme/colors';

/** What the product cards (list row and compact tile) show about a product, shared so both read the same. */

export const CONDITION_BADGE: Record<Condition, { bg: string; fg: string; icon: keyof typeof Ionicons.glyphMap }> = {
  neuf: { bg: colors.greenSoft, fg: colors.green, icon: 'sparkles-outline' },
  reconditionne: { bg: colors.primarySoft, fg: colors.primary, icon: 'refresh-outline' },
  occasion: { bg: colors.orangeSoft, fg: colors.orange, icon: 'repeat-outline' },
};

// Flot Care cover length by condition (as on the storefront); used products have none.
export const FLOT_CARE: Partial<Record<Condition, string>> = {
  neuf: "Garantie jusqu'à 6 mois par Flot Care",
  reconditionne: "Garantie jusqu'à 45 jours par Flot Care",
};

/** The Flot Care line of a product, null when it has no extended warranty. */
export const warrantyLabel = (product: ProductView) =>
  product.extendedWarranty ? ((product.condition && FLOT_CARE[product.condition]) ?? 'Garantie Flot Care') : null;

/** "3 variantes disponibles", null when the product has none. */
export const variantLabel = (product: ProductView) =>
  product.variantCount ? `${product.variantCount} variante${product.variantCount > 1 ? 's' : ''} disponible${product.variantCount > 1 ? 's' : ''}` : null;

const DAY_MS = 24 * 60 * 60 * 1000;
const SHORT_DATE = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'short' });
export const RATING = new Intl.NumberFormat('fr-FR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
export const COUNT = new Intl.NumberFormat('fr-FR', { notation: 'compact', maximumFractionDigits: 1 });

/** "Livraison du 13 déc. au 18 déc.": prime delivery in 10 to 15 days, the others in 14 to 20. */
export const deliveryLabel = (prime?: boolean) => {
  const [min, max] = prime ? [10, 15] : [14, 20];
  const now = Date.now();
  return `Livraison du ${SHORT_DATE.format(new Date(now + min * DAY_MS))} au ${SHORT_DATE.format(new Date(now + max * DAY_MS))}`;
};

/** Five stars filled to `value` out of 5, with a half star for fractions. */
export function Stars({ value }: { value: number }) {
  return (
    <View style={styles.stars}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Ionicons
          key={n}
          name={value >= n ? 'star' : value >= n - 0.5 ? 'star-half' : 'star-outline'}
          size={13}
          color={value >= n - 0.5 ? colors.star : colors.strike}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  stars: { flexDirection: 'row', gap: 1 },
});
