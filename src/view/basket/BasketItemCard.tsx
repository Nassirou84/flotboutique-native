import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

import { useGetProduct } from '@/api/product/products';
import { DealCountdown } from '@/components/DealCountdown';
import { CONDITION_FROM_API, CONDITION_LABELS, coverPhotoUrl, resolveImage } from '@/data/products';
import { colors } from '@/theme/colors';
import type { BasketItem } from '@/types/basket';
import { useCurrency } from '@/providers/currency-provider';
import { basketLineDiscount, basketUnitPrice, priceChangedSinceAdded, variantLabel } from '@/utils/basket-price';
import { getSizeOptions } from '@/utils/size';
import { formatPrice } from '@/utils/format';

import { BasketItemSize } from './BasketItemSize';
import { QuantityStepper } from './QuantityStepper';

type Props = {
  item: BasketItem;
  onChangeQuantity: (item: BasketItem, quantity: number) => Promise<void>;
  onRemove: (item: BasketItem) => Promise<void>;
  onChangeSize: (item: BasketItem, size: string) => Promise<void>;
};

export function BasketItemCard({ item, onChangeQuantity, onRemove, onChangeSize }: Props) {
  const { currency, format } = useCurrency();
  const [busy, setBusy] = useState(false);
  const { product } = item;
  // The basket only carries photo IRIs, so the cover comes from the full product (cached, shared with the product page).
  const { data: fullProduct } = useGetProduct(product.slug);
  const image = resolveImage(coverPhotoUrl(fullProduct?.photos));
  const unitPrice = basketUnitPrice(item);
  const discount = basketLineDiscount(item);
  const oldPrice = discount.wasPrice > 0 ? discount.wasPrice : undefined;
  const priceChanged = priceChangedSinceAdded(item);
  // A live deal lowers this line's price: the card is highlighted with the deal, its end and the saving.
  const deal = discount.isDeal ? product.deal : null;
  const savedPerUnit = deal && oldPrice ? oldPrice - unitPrice : 0;
  // Basket payloads have the sizeType but not the options; the full product has them.
  const sizeOptions = getSizeOptions(fullProduct ?? product);
  const missingSize = sizeOptions.length > 0 && !item.size;
  const condition = product.productCondition ? CONDITION_FROM_API[product.productCondition] : undefined;
  const unavailable = product.isAvailable === false;

  const run = async (action: () => Promise<void>) => {
    setBusy(true);
    try {
      await action();
    } finally {
      setBusy(false);
    }
  };

  const openProduct = () => {
    if (product.slug) router.push({ pathname: '/product/[slug]', params: { slug: product.slug } });
  };

  return (
    <View style={[styles.card, deal && styles.cardDeal]}>
      {deal ? (
        <View style={styles.dealBanner}>
          <Ionicons name="flash" size={14} color={colors.surface} />
          <Text style={styles.dealBannerText} numberOfLines={1}>
            {deal.campaign.title ? `${deal.campaign.title} · ` : 'Offre '}-{discount.percent}%
          </Text>
          <DealCountdown endsAt={deal.endsAt} style={styles.dealCountdown} />
        </View>
      ) : null}
      <View style={styles.main}>
        <Pressable onPress={openProduct} disabled={!product.slug} accessibilityRole="button" accessibilityLabel={product.title}>
          {image ? (
            <Image source={{ uri: image }} style={styles.image} contentFit="contain" />
          ) : (
            <View style={[styles.image, styles.placeholder]}>
              <Ionicons name="cube-outline" size={28} color={colors.strike} />
            </View>
          )}
          {item.variant ? (
            <View style={styles.variant}>
              <Text style={styles.variantText} numberOfLines={1}>
                {variantLabel(item.variant)}
              </Text>
            </View>
          ) : null}
        </Pressable>

        <View style={styles.body}>
          <View style={styles.top}>
            <Pressable onPress={openProduct} disabled={!product.slug} style={styles.titleWrap}>
              <Text style={styles.title} numberOfLines={2}>
                {product.title}
              </Text>
            </Pressable>
          </View>

          {condition || product.brand ? (
            <View style={styles.tags}>
              {condition ? (
                <View style={styles.condition}>
                  <Ionicons name="checkmark-circle" size={12} color={colors.primary} />
                  <Text style={styles.conditionText}>{CONDITION_LABELS[condition]}</Text>
                </View>
              ) : null}
              {product.brand ? <Text style={styles.brand}>{product.brand}</Text> : null}
            </View>
          ) : null}

          <BasketItemSize
            size={item.size}
            options={sizeOptions}
            missing={missingSize}
            disabled={busy}
            onChange={(size) => run(() => onChangeSize(item, size))}
          />

          <View style={styles.bottom}>
            <View>
              {oldPrice ? (
                <View style={styles.oldRow}>
                  <Text style={styles.oldPrice}>{format(oldPrice)}</Text>
                  {discount.percent ? (
                    <Text style={styles.discountBadge}>-{discount.percent}%</Text>
                  ) : null}
                </View>
              ) : null}
              <Text style={[styles.price, deal && styles.priceDeal]}>
                {formatPrice(unitPrice)} <Text style={styles.currency}>{currency}</Text>
              </Text>
              {savedPerUnit > 0 ? (
                <Text style={styles.saved}>Vous économisez {format(savedPerUnit * item.quantity)}</Text>
              ) : null}
            </View>
            <QuantityStepper
              value={item.quantity}
              disabled={busy}
              onChange={(q) => run(() => onChangeQuantity(item, q))}
              onRemove={() => run(() => onRemove(item))}
            />
          </View>
        </View>
      </View>

      <View style={[styles.footer, unavailable && styles.footerWarn]}>
        <View style={styles.footerLeft}>
          <View style={[styles.dot, unavailable && styles.dotWarn]} />
          <Text style={[styles.footerText, unavailable && styles.footerTextWarn]}>
            {unavailable ? 'Actuellement indisponible' : priceChanged ? 'Prix mis à jour depuis l’ajout' : 'Disponible'}
          </Text>
        </View>
        {busy ? (
          <ActivityIndicator size="small" color={colors.primary} />
        ) : item.quantity > 1 ? (
          <Text style={styles.lineTotal}>Total : {format(unitPrice * item.quantity)}</Text>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: 8,
    padding: 16,
    borderRadius: 12,
    backgroundColor: colors.surface,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
  },
  cardDeal: { borderWidth: 1.5, borderColor: colors.danger, paddingTop: 0, overflow: 'hidden' },
  dealBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginHorizontal: -16,
    marginBottom: 4,
    paddingHorizontal: 16,
    paddingVertical: 7,
    backgroundColor: colors.danger,
  },
  dealBannerText: { flexShrink: 1, fontSize: 12.5, fontWeight: '800', color: colors.surface },
  dealCountdown: { marginLeft: 'auto', fontSize: 11, fontWeight: '600', color: colors.dangerSoft },
  priceDeal: { color: colors.danger },
  saved: {
    alignSelf: 'flex-start',
    marginTop: 3,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    overflow: 'hidden',
    fontSize: 11,
    fontWeight: '700',
    color: colors.green,
    backgroundColor: colors.greenSoft,
  },
  main: { flexDirection: 'row', gap: 16 },
  image: { width: 96, height: 96, borderRadius: 8, backgroundColor: colors.imageBg },
  placeholder: { alignItems: 'center', justifyContent: 'center' },
  variant: {
    position: 'absolute',
    top: 4,
    left: 4,
    maxWidth: 88,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    backgroundColor: colors.chipBg,
  },
  variantText: { fontSize: 10, fontWeight: '600', color: colors.text },
  oldRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  // Same red pill as the -X% badge on the product listings.
  discountBadge: {
    fontSize: 11,
    fontWeight: '800',
    color: colors.surface,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 999,
    overflow: 'hidden',
    backgroundColor: colors.danger,
  },
  body: { flex: 1, gap: 6 },
  top: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  titleWrap: { flex: 1 },
  title: { fontSize: 15, fontWeight: '600', lineHeight: 20, color: colors.text },
  tags: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 6 },
  condition: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 999,
    backgroundColor: colors.primarySoft,
  },
  conditionText: { fontSize: 11, fontWeight: '500', color: colors.primary },
  brand: { fontSize: 11, color: colors.textMuted },
  bottom: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', gap: 8, marginTop: 'auto' },
  oldPrice: { fontSize: 11, color: colors.strike, textDecorationLine: 'line-through' },
  price: { fontSize: 18, fontWeight: '700', color: colors.primary },
  currency: { fontSize: 12 },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: colors.background,
  },
  footerWarn: { backgroundColor: colors.orangeSoft },
  footerLeft: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.green },
  dotWarn: { backgroundColor: colors.orange },
  footerText: { fontSize: 11, color: colors.text },
  footerTextWarn: { color: colors.orange },
  lineTotal: { fontSize: 11, fontWeight: '600', color: colors.text },
});
