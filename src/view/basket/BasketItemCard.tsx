import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useGetProduct } from '@/api/product/products';
import { DealCountdown } from '@/components/DealCountdown';
import { CONDITION_FROM_API, CONDITION_LABELS, coverPhotoUrl, resolveImage } from '@/data/products';
import { colors } from '@/theme/colors';
import type { BasketItem } from '@/types/basket';
import { useCurrency } from '@/providers/currency-provider';
import { basketLineDiscount, basketUnitPrice, priceChangedSinceAdded, variantLabel } from '@/utils/basket-price';
import { getSizeOptions } from '@/utils/size';

import { BasketItemSize } from './BasketItemSize';
import { QuantityStepper } from './QuantityStepper';

type Props = {
  item: BasketItem;
  onChangeQuantity: (item: BasketItem, quantity: number) => Promise<void>;
  onRemove: (item: BasketItem) => Promise<void>;
  onChangeSize: (item: BasketItem, size: string) => Promise<void>;
};

export function BasketItemCard({ item, onChangeQuantity, onRemove, onChangeSize }: Props) {
  const { format } = useCurrency();
  const [busy, setBusy] = useState(false);
  const { product } = item;
  // The basket only carries photo IRIs, so the cover comes from the full product (cached, shared with the product page).
  const { data: fullProduct } = useGetProduct(product.slug);
  const image = resolveImage(coverPhotoUrl(fullProduct?.photos));
  // The basket payload may lack the live deal, so it is read from the full product when that has loaded.
  const priced: BasketItem = fullProduct
    ? { ...item, product: { ...product, actualPrice: fullProduct.actualPrice ?? product.actualPrice, dealPrice: fullProduct.dealPrice, deal: fullProduct.deal } }
    : item;
  const unitPrice = basketUnitPrice(priced);
  const discount = basketLineDiscount(priced);
  const oldPrice = discount.wasPrice > 0 ? discount.wasPrice : undefined;
  const priceChanged = priceChangedSinceAdded(priced);
  // A live deal lowers this line's price: the card is highlighted with the deal, its end and the saving.
  const deal = discount.isDeal ? priced.product.deal : null;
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
    <View style={[styles.card, deal && styles.cardDeal, busy && styles.busy]}>
      {deal ? (
        <View style={styles.dealBanner}>
          <Ionicons name="flash" size={14} color={colors.surface} />
          <Text style={styles.dealBannerText} numberOfLines={1}>
            {deal.campaign.title ? `${deal.campaign.title} · ` : 'Offre '}-{discount.percent}%
          </Text>
          <DealCountdown endsAt={deal.endsAt} style={styles.dealCountdown} />
        </View>
      ) : null}

      <View style={styles.row}>
        <Pressable
          onPress={openProduct}
          disabled={!product.slug}
          style={styles.imageWrap}
          accessibilityRole="button"
          accessibilityLabel={product.title}>
          {deal ? (
            <View style={styles.dealBadge} accessibilityLabel={`Offre -${discount.percent} %`}>
              <Text style={styles.dealBadgeText}>-{discount.percent}%</Text>
            </View>
          ) : null}
          {image ? (
            <Image source={{ uri: image }} style={styles.image} contentFit="contain" />
          ) : (
            <View style={[styles.image, styles.placeholder]}>
              <Ionicons name="cube-outline" size={28} color={colors.strike} />
            </View>
          )}
        </Pressable>

        <View style={styles.body}>
          <Pressable onPress={openProduct} disabled={!product.slug}>
            <Text style={styles.title} numberOfLines={1}>
              {product.title}
            </Text>
            {product.brand || condition || item.variant ? (
              <Text style={styles.brand} numberOfLines={1}>
                {[product.brand, condition ? CONDITION_LABELS[condition] : null, item.variant ? variantLabel(item.variant) : null]
                  .filter(Boolean)
                  .join(' · ')}
              </Text>
            ) : null}
          </Pressable>

          <BasketItemSize
            size={item.size}
            options={sizeOptions}
            missing={missingSize}
            disabled={busy}
            onChange={(size) => run(() => onChangeSize(item, size))}
          />

          <View style={styles.actions}>
            <View>
              <Text style={[styles.price, deal && styles.priceDeal]}>{format(unitPrice)}</Text>
              {oldPrice ? <Text style={styles.oldPrice}>{format(oldPrice)}</Text> : null}
              {item.quantity > 1 ? <Text style={styles.lineTotal}>Total : {format(unitPrice * item.quantity)}</Text> : null}
            </View>
            <QuantityStepper value={item.quantity} min={1} disabled={busy} onChange={(q) => run(() => onChangeQuantity(item, q))} />
          </View>
        </View>

        <Pressable
          onPress={() => run(() => onRemove(item))}
          disabled={busy}
          hitSlop={8}
          style={styles.remove}
          accessibilityRole="button"
          accessibilityLabel="Retirer du panier">
          <Ionicons name="trash-outline" size={18} color={colors.textMuted} />
        </Pressable>
      </View>

      {savedPerUnit > 0 ? (
        <Text style={styles.saved}>Vous économisez {format(savedPerUnit * item.quantity)}</Text>
      ) : null}

      {unavailable || priceChanged ? (
        <View style={[styles.notice, unavailable && styles.noticeWarn]}>
          <Ionicons
            name={unavailable ? 'alert-circle' : 'information-circle'}
            size={14}
            color={unavailable ? colors.orange : colors.textMuted}
          />
          <Text style={[styles.noticeText, unavailable && styles.noticeTextWarn]}>
            {unavailable ? 'Actuellement indisponible' : 'Prix mis à jour depuis l’ajout'}
          </Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  cardDeal: { borderColor: colors.danger },
  busy: { opacity: 0.6 },
  dealBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 7,
    backgroundColor: colors.danger,
  },
  dealBannerText: { flexShrink: 1, fontSize: 12.5, fontWeight: '800', color: colors.surface },
  dealCountdown: { marginLeft: 'auto', fontSize: 11, fontWeight: '600', color: colors.dangerSoft },
  row: { flexDirection: 'row', gap: 16, padding: 16 },
  imageWrap: {
    width: 80,
    height: 96,
    borderRadius: 8,
    overflow: 'hidden',
    backgroundColor: colors.imageBg,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
  },
  image: { width: '100%', height: '100%' },
  placeholder: { alignItems: 'center', justifyContent: 'center' },
  dealBadge: {
    position: 'absolute',
    top: 4,
    left: 4,
    zIndex: 1,
    height: 20,
    paddingHorizontal: 6,
    borderRadius: 999,
    justifyContent: 'center',
    backgroundColor: colors.danger,
  },
  dealBadgeText: { fontSize: 10, fontWeight: '800', color: colors.surface },
  body: { flex: 1, gap: 6, paddingRight: 24 },
  title: { fontSize: 14, fontWeight: '700', color: colors.text },
  brand: { fontSize: 10, fontWeight: '500', color: colors.textMuted },
  actions: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', gap: 8, marginTop: 'auto' },
  price: { fontSize: 14, fontWeight: '700', color: colors.primary },
  priceDeal: { color: colors.danger },
  oldPrice: { fontSize: 11, color: colors.strike, textDecorationLine: 'line-through' },
  lineTotal: { fontSize: 11, fontWeight: '600', color: colors.textMuted },
  remove: { position: 'absolute', top: 12, right: 12, padding: 4 },
  saved: {
    alignSelf: 'flex-start',
    marginHorizontal: 16,
    marginBottom: 12,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    overflow: 'hidden',
    fontSize: 11,
    fontWeight: '700',
    color: colors.green,
    backgroundColor: colors.greenSoft,
  },
  notice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginHorizontal: 16,
    marginBottom: 12,
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: colors.background,
  },
  noticeWarn: { backgroundColor: colors.orangeSoft },
  noticeText: { flex: 1, fontSize: 11, color: colors.textMuted },
  noticeTextWarn: { color: colors.orange },
});
