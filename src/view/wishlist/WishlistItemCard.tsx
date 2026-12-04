import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

import { useGetProduct } from '@/api/product/products';
import { DealCountdown } from '@/components/DealCountdown';
import { coverPhotoUrl, resolveImage } from '@/data/products';
import { useBasket } from '@/providers/basket-provider';
import { useCurrency } from '@/providers/currency-provider';
import { colors } from '@/theme/colors';
import type { WishlistItem } from '@/types/wishlist';
import { displayedPrice } from '@/utils/deal';
import { notifyError } from '@/utils/notify';
import { requiresSize } from '@/utils/size';

type Props = { item: WishlistItem; onRemove: (item: WishlistItem) => Promise<void> };

/** A saved product, like the storefront's wishlist drawer: photo, name, price, and a cart button. */
export function WishlistItemCard({ item, onRemove }: Props) {
  const { format } = useCurrency();
  const { addToBasket, items: basketItems } = useBasket();
  const [busy, setBusy] = useState(false);
  const { product } = item;
  // The wishlist only carries photo IRIs, so the cover comes from the full product (cached, shared with the product page).
  const { data: fullProduct } = useGetProduct(product.slug);
  const image = resolveImage(coverPhotoUrl(fullProduct?.photos));

  // The price now (the deal price while a deal is live); struck through: the normal or previous price, else the
  // price when it was saved if it has dropped since. Only a live deal is highlighted.
  // The wishlist payload may lack the live deal, so prices come from the full product when it has loaded.
  const priced = fullProduct ?? product;
  const deal = priced.deal ?? product.deal;
  const shown = displayedPrice({ ...product, ...priced, deal });
  const wasPrice = shown.wasPrice > 0 ? shown.wasPrice : item.priceAtAdd > shown.price ? item.priceAtAdd : 0;
  const saved = wasPrice > 0 ? wasPrice - shown.price : 0;
  const onDeal = shown.dealPercent !== null && saved > 0;

  const unavailable = product.isAvailable === false;
  // Options and sizes are picked on the product page, so those products can't be moved straight from here.
  const needsVariant = Object.keys(item.variant ?? {}).length > 0 || requiresSize(product);
  const inBasket = basketItems.some((i) => i.product.id === product.id);

  const openProduct = () => {
    if (product.slug) router.push({ pathname: '/product/[slug]', params: { slug: product.slug } });
  };

  const remove = async () => {
    setBusy(true);
    try {
      await onRemove(item);
    } finally {
      setBusy(false);
    }
  };

  // Moves the product: it leaves the wishlist only once it is in the basket, so a failed add loses nothing.
  const moveToBasket = async () => {
    if (needsVariant) {
      notifyError('Choisissez une option ou une taille sur la page du produit.', 'Option requise');
      openProduct();
      return;
    }
    if (inBasket) {
      router.navigate('/panier');
      return;
    }
    setBusy(true);
    try {
      if ((await addToBasket(product.id)).added) await onRemove(item);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Pressable
      onPress={openProduct}
      disabled={!product.slug}
      style={[styles.card, onDeal && styles.cardDeal]}
      accessibilityRole="button"
      accessibilityLabel={product.title}>
      {onDeal && deal ? (
        <View style={styles.dealBanner}>
          <Ionicons name="flash" size={14} color={colors.surface} />
          <Text style={styles.dealBannerText} numberOfLines={1}>
            {deal.campaign.title ? `${deal.campaign.title} · ` : 'Offre '}-{shown.dealPercent}%
          </Text>
          <DealCountdown endsAt={deal.endsAt} style={styles.dealCountdown} />
        </View>
      ) : null}
      <View style={styles.row}>
        <View style={styles.imageWrap}>
          {onDeal ? (
            <View style={styles.dealBadge} accessibilityLabel={`Offre -${shown.dealPercent} %`}>
              <Text style={styles.dealBadgeText}>-{shown.dealPercent}%</Text>
            </View>
          ) : null}
          {image ? (
            <Image source={{ uri: image }} style={styles.image} contentFit="contain" />
          ) : (
            <View style={[styles.image, styles.placeholder]}>
              <Ionicons name="cube-outline" size={28} color={colors.strike} />
            </View>
          )}
        </View>

        <View style={styles.body}>
          <View>
            <Text style={styles.title} numberOfLines={1}>
              {product.title}
            </Text>
            {product.brand ? <Text style={styles.brand}>{product.brand}</Text> : null}
            {unavailable ? <Text style={styles.unavailable}>Actuellement indisponible</Text> : null}
          </View>

          <View style={styles.actions}>
            <View>
              <Text style={[styles.price, onDeal && styles.priceDeal]}>{format(shown.price)}</Text>
              {saved > 0 ? <Text style={styles.oldPrice}>{format(wasPrice)}</Text> : null}
            </View>
            <Pressable
              onPress={moveToBasket}
              disabled={busy || unavailable}
              style={({ pressed }) => [styles.cart, unavailable && styles.cartOff, pressed && { opacity: 0.85 }]}
              accessibilityRole="button"
              accessibilityLabel={inBasket ? 'Voir le panier' : 'Ajouter au panier'}>
              {busy ? <ActivityIndicator size="small" color="#fff" /> : <Ionicons name="cart-outline" size={16} color="#fff" />}
            </Pressable>
          </View>
        </View>

        <Pressable
          onPress={remove}
          disabled={busy}
          hitSlop={8}
          style={styles.remove}
          accessibilityRole="button"
          accessibilityLabel="Retirer de la liste de souhaits">
          <Ionicons name="trash-outline" size={18} color={colors.textMuted} />
        </Pressable>
      </View>
    </Pressable>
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
  row: { flexDirection: 'row', gap: 16, padding: 16 },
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
  body: { flex: 1, justifyContent: 'space-between', paddingRight: 24 },
  title: { fontSize: 14, fontWeight: '700', color: colors.text },
  brand: { fontSize: 10, fontWeight: '500', color: colors.textMuted },
  unavailable: { marginTop: 2, fontSize: 11, fontWeight: '600', color: colors.orange },
  actions: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, marginTop: 8 },
  price: { fontSize: 14, fontWeight: '700', color: colors.primary },
  priceDeal: { color: colors.danger },
  oldPrice: { fontSize: 11, color: colors.strike, textDecorationLine: 'line-through' },
  cart: {
    height: 32,
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cartOff: { backgroundColor: colors.strike },
  remove: { position: 'absolute', top: 12, right: 12, padding: 4 },
});
