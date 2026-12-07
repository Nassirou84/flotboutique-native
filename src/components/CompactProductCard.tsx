import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { CONDITION_LABELS, type ProductView } from '@/data/products';
import { useCurrency } from '@/providers/currency-provider';
import { colors } from '@/theme/colors';

import { CONDITION_BADGE, COUNT, RATING, Stars, deliveryLabel, variantLabel, warrantyLabel } from './product-info';

type Props = {
  product: ProductView;
  favorite: boolean;
  onToggleFavorite: () => void;
};

/** A product as a tile (carousels): the same facts as the catalogue list row, stacked under the photo. */
export function CompactProductCard({ product, favorite, onToggleFavorite }: Props) {
  const { formatCompact } = useCurrency();
  const condition = product.condition ? CONDITION_BADGE[product.condition] : undefined;
  const onDeal = product.dealPercent != null;
  const warranty = warrantyLabel(product);
  const variants = variantLabel(product);

  return (
    <Pressable
      style={styles.card}
      disabled={!product.slug}
      onPress={() =>
        router.push({
          pathname: '/product/[slug]',
          params: { slug: product.slug!, name: product.name, ...(product.brand ? { brand: product.brand } : {}) },
        })
      }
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
        <Pressable
          onPress={onToggleFavorite}
          hitSlop={8}
          style={styles.heart}
          accessibilityRole="button"
          accessibilityLabel={favorite ? 'Retirer des favoris' : 'Ajouter aux favoris'}>
          <Ionicons
            name={favorite ? 'heart' : 'heart-outline'}
            size={17}
            color={favorite ? colors.danger : colors.text}
          />
        </Pressable>
      </View>

      <View style={styles.body}>
        {condition || product.sellerChoice ? (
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
                <Text style={[styles.pillText, { color: colors.primary }]}>Boutique officielle</Text>
              </View>
            ) : null}
          </View>
        ) : null}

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
            <Text style={styles.muted} numberOfLines={1}>
              Pas d&apos;avis
            </Text>
          </View>
        )}

        <View style={styles.priceRow}>
          {product.price != null ? (
            <Text style={[styles.price, onDeal && { color: colors.danger }]}>
              {variants ? <Text style={styles.from}>À partir de </Text> : null}
              {formatCompact(product.price)}
            </Text>
          ) : (
            <Text style={styles.muted}>Prix sur demande</Text>
          )}
          {product.oldPrice ? <Text style={styles.oldPrice}>{formatCompact(product.oldPrice)}</Text> : null}
        </View>
        {variants ? (
          <View style={styles.row}>
            <Ionicons name="color-palette-outline" size={14} color={colors.textMuted} />
            <Text style={styles.muted} numberOfLines={1}>
              {variants}
            </Text>
          </View>
        ) : null}
        {product.saved ? (
          <View style={styles.saveChip}>
            <Text style={styles.saveText}>Économisez {formatCompact(product.saved)}</Text>
          </View>
        ) : null}

        {warranty ? (
          <View style={styles.row}>
            <Ionicons name="shield-checkmark-outline" size={14} color={colors.green} />
            <Text style={styles.warranty} numberOfLines={2}>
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
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: 14,
    overflow: 'hidden',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
  },
  imageWrap: { padding: 8, backgroundColor: colors.imageBg, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.border },
  image: { height: 144, borderRadius: 8, width: '100%', backgroundColor: colors.imageBg },
  placeholder: { alignItems: 'center', justifyContent: 'center' },
  dealBadge: { position: 'absolute', top: 14, left: 14, backgroundColor: colors.danger },
  heart: {
    position: 'absolute',
    top: 14,
    right: 14,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.9)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: { flex: 1, gap: 5, padding: 12 },
  badges: { flexDirection: 'row', flexWrap: 'wrap', gap: 4 },
  pill: { flexDirection: 'row', alignItems: 'center', gap: 3, height: 22, paddingHorizontal: 7, borderRadius: 999, maxWidth: '100%' },
  pillText: { fontSize: 10.5, fontWeight: '800' },
  brand: { fontSize: 11.5, fontWeight: '700', color: colors.textMuted },
  name: { fontSize: 14, fontWeight: '600', color: colors.text, lineHeight: 19 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  flex: { flex: 1 },
  ratingValue: { fontSize: 12, fontWeight: '700', color: colors.text },
  muted: { fontSize: 12, color: colors.textMuted },
  saveChip: { alignSelf: 'flex-start', paddingHorizontal: 7, paddingVertical: 2, borderRadius: 6, backgroundColor: colors.greenSoft },
  saveText: { fontSize: 11.5, fontWeight: '700', color: colors.green },
  warranty: { flex: 1, fontSize: 12, fontWeight: '600', color: colors.green },
  priceRow: { flexDirection: 'row', alignItems: 'baseline', flexWrap: 'wrap', columnGap: 8 },
  oldPrice: { fontSize: 12, color: colors.strike, textDecorationLine: 'line-through' },
  price: { fontSize: 17, fontWeight: '800', color: colors.text },
  from: { fontSize: 12, fontWeight: '600', color: colors.textMuted },
});
