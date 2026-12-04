import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { CONDITION_LABELS, type Condition, type ProductView } from '@/data/products';
import { useCurrency } from '@/providers/currency-provider';
import { colors } from '@/theme/colors';

const CONDITION_BADGE: Record<Condition, { bg: string; fg: string; icon: keyof typeof Ionicons.glyphMap }> = {
  neuf: { bg: colors.greenSoft, fg: colors.green, icon: 'sparkles-outline' },
  reconditionne: { bg: colors.primarySoft, fg: colors.primary, icon: 'refresh-outline' },
  occasion: { bg: colors.orangeSoft, fg: colors.orange, icon: 'repeat-outline' },
};

// Flot Care cover length by condition (as on the storefront); used products have none.
const FLOT_CARE: Partial<Record<Condition, string>> = {
  neuf: "Garantie jusqu'à 6 mois par Flot Care",
  reconditionne: "Garantie jusqu'à 45 jours par Flot Care",
};

const DAY_MS = 24 * 60 * 60 * 1000;
const SHORT_DATE = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'short' });
const RATING = new Intl.NumberFormat('fr-FR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const COUNT = new Intl.NumberFormat('fr-FR', { notation: 'compact', maximumFractionDigits: 1 });

/** "Livraison du 13 déc. au 18 déc.": prime delivery in 10 to 15 days, the others in 14 to 20. */
const deliveryLabel = (prime?: boolean) => {
  const [min, max] = prime ? [10, 15] : [14, 20];
  const now = Date.now();
  return `Livraison du ${SHORT_DATE.format(new Date(now + min * DAY_MS))} au ${SHORT_DATE.format(new Date(now + max * DAY_MS))}`;
};

/** Five stars filled to `value` out of 5, with a half star for fractions. */
function Stars({ value }: { value: number }) {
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

type Props = {
  product: ProductView;
  favorite: boolean;
  onToggleFavorite: () => void;
};

/** A catalogue product as a list row: photo on the left, everything the storefront card shows on the right. */
export function CatalogueProductCard({ product, favorite, onToggleFavorite }: Props) {
  const { format } = useCurrency();
  const condition = product.condition ? CONDITION_BADGE[product.condition] : undefined;
  const onDeal = product.dealPercent != null;
  const warranty = product.extendedWarranty ? ((product.condition && FLOT_CARE[product.condition]) ?? 'Garantie Flot Care') : null;

  return (
    <Pressable
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
      disabled={!product.slug}
      onPress={() => router.push({ pathname: '/product/[slug]', params: { slug: product.slug! } })}
      accessibilityRole="button"
      accessibilityLabel={product.name}>
      <View style={styles.imageWrap}>
        {product.image ? (
          <Image source={{ uri: product.image }} style={styles.image} contentFit="contain" transition={150} />
        ) : (
          <View style={[styles.image, styles.placeholder]}>
            <Ionicons name={product.icon} size={40} color={colors.strike} />
          </View>
        )}
        {onDeal ? (
          <View style={[styles.pill, styles.dealBadge]} accessibilityLabel={`Offre -${product.dealPercent} %`}>
            <Text style={[styles.pillText, { color: colors.surface }]}>-{product.dealPercent}%</Text>
          </View>
        ) : null}
      </View>

      <View style={styles.body}>
        <View style={styles.topRow}>
          <View style={styles.badges}>
            {product.condition && condition ? (
              <View style={[styles.pill, { backgroundColor: condition.bg }]}>
                <Ionicons name={condition.icon} size={11} color={condition.fg} />
                <Text style={[styles.pillText, { color: condition.fg }]} numberOfLines={1}>
                  {CONDITION_LABELS[product.condition]}
                </Text>
              </View>
            ) : null}
            {product.sellerChoice ? (
              <View style={[styles.pill, { backgroundColor: colors.primarySoft }]}>
                <Ionicons name="checkmark-circle" size={11} color={colors.primary} />
                <Text style={[styles.pillText, { color: colors.primary }]}>Coup de cœur</Text>
              </View>
            ) : null}
          </View>
          <Pressable
            onPress={onToggleFavorite}
            hitSlop={10}
            style={styles.heart}
            accessibilityRole="button"
            accessibilityLabel={favorite ? 'Retirer des favoris' : 'Ajouter aux favoris'}>
            <Ionicons name={favorite ? 'heart' : 'heart-outline'} size={20} color={favorite ? colors.danger : colors.textMuted} />
          </Pressable>
        </View>

        {product.brand ? (
          <Text style={styles.brand} numberOfLines={1}>
            {product.brand}
          </Text>
        ) : null}
        <Text style={styles.name} numberOfLines={2}>
          {product.name}
        </Text>

        {product.reviewCount && product.rating != null ? (
          <View style={styles.row} accessibilityLabel={`Noté ${RATING.format(product.rating)} sur 5, ${product.reviewCount} avis`}>
            <Stars value={product.rating} />
            <Text style={styles.ratingValue}>{RATING.format(product.rating)}</Text>
            <Text style={styles.muted}>({COUNT.format(product.reviewCount)})</Text>
          </View>
        ) : (
          <View style={styles.row}>
            <Stars value={0} />
            <Text style={styles.muted}>Pas encore d&apos;avis</Text>
          </View>
        )}

        <View style={styles.priceRow}>
          {product.price != null ? (
            <Text style={[styles.price, onDeal && { color: colors.danger }]}>{format(product.price)}</Text>
          ) : (
            <Text style={styles.muted}>Prix sur demande</Text>
          )}
          {product.oldPrice ? <Text style={styles.oldPrice}>{format(product.oldPrice)}</Text> : null}
        </View>
        {product.saved ? (
          <View style={styles.saveChip}>
            <Text style={styles.saveText}>Économisez {format(product.saved)}</Text>
          </View>
        ) : null}

        {warranty ? (
          <View style={styles.row}>
            <Ionicons name="shield-checkmark-outline" size={14} color={colors.green} />
            <Text style={styles.warranty} numberOfLines={1}>
              {warranty}
            </Text>
          </View>
        ) : null}

        <View style={styles.row}>
          <Ionicons name="car-outline" size={14} color={product.primeDelivery ? colors.primary : colors.textMuted} />
          <Text style={[styles.muted, styles.flex]} numberOfLines={1}>
            {deliveryLabel(product.primeDelivery)}
          </Text>
        </View>

      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderRadius: 14,
    overflow: 'hidden',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
  },
  pressed: { opacity: 0.95 },
  imageWrap: { width: 124, backgroundColor: colors.imageBg, borderRightWidth: StyleSheet.hairlineWidth, borderRightColor: colors.border },
  image: { flex: 1, margin: 8, minHeight: 140, backgroundColor: colors.imageBg },
  placeholder: { alignItems: 'center', justifyContent: 'center' },
  dealBadge: { position: 'absolute', top: 8, left: 8, backgroundColor: colors.danger },
  body: { flex: 1, gap: 5, padding: 12 },
  topRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 6 },
  badges: { flex: 1, flexDirection: 'row', flexWrap: 'wrap', gap: 4 },
  pill: { flexDirection: 'row', alignItems: 'center', gap: 3, height: 22, paddingHorizontal: 7, borderRadius: 999, maxWidth: '100%' },
  pillText: { fontSize: 10.5, fontWeight: '800' },
  heart: { width: 28, height: 28, marginTop: -4, marginRight: -4, alignItems: 'center', justifyContent: 'center' },
  brand: { fontSize: 11.5, fontWeight: '700', color: colors.textMuted },
  name: { fontSize: 14, fontWeight: '600', color: colors.text, lineHeight: 19 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  flex: { flex: 1 },
  stars: { flexDirection: 'row', gap: 1 },
  ratingValue: { fontSize: 12, fontWeight: '700', color: colors.text },
  muted: { fontSize: 12, color: colors.textMuted },
  priceRow: { flexDirection: 'row', alignItems: 'baseline', flexWrap: 'wrap', columnGap: 8 },
  price: { fontSize: 17, fontWeight: '800', color: colors.text },
  oldPrice: { fontSize: 12, color: colors.strike, textDecorationLine: 'line-through' },
  saveChip: { alignSelf: 'flex-start', paddingHorizontal: 7, paddingVertical: 2, borderRadius: 6, backgroundColor: colors.greenSoft },
  saveText: { fontSize: 11.5, fontWeight: '700', color: colors.green },
  warranty: { flex: 1, fontSize: 12, fontWeight: '600', color: colors.green },
});
