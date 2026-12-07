import { Ionicons } from '@expo/vector-icons';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors } from '@/theme/colors';
import { useCurrency } from '@/providers/currency-provider';

type Props = {
  price?: number;
  disabled?: boolean;
  /** This product (with the chosen option and size) is already in the basket. */
  inBasket?: boolean;
  adding?: boolean;
  onAddToCart: () => void;
  onBuyNow: () => void;
};

export function ProductBottomBar({ price, disabled, inBasket, adding, onAddToCart, onBuyNow }: Props) {
  const { formatCompact } = useCurrency();
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.bar, { paddingBottom: Math.max(insets.bottom, 12) }]}>
      <Pressable
        onPress={onAddToCart}
        disabled={adding || (disabled && !inBasket)}
        style={({ pressed }) => [styles.cart, inBasket && styles.cartAdded, pressed && { opacity: 0.8 }]}
        accessibilityRole="button"
        accessibilityLabel={inBasket ? 'Ajouté au panier, voir le panier' : 'Ajouter au panier'}>
        {adding ? (
          <ActivityIndicator color={colors.primary} />
        ) : (
          <>
            <Ionicons name={inBasket ? 'checkmark-circle' : 'cart-outline'} size={22} color={inBasket ? colors.green : colors.text} />
            <Text style={[styles.cartText, inBasket && { color: colors.green }]} numberOfLines={1}>
              {inBasket ? 'Ajouté' : 'Ajouter'}
            </Text>
          </>
        )}
      </Pressable>
      <Pressable
        onPress={onBuyNow}
        disabled={disabled}
        style={({ pressed }) => [styles.buy, (pressed || disabled) && { opacity: 0.8 }]}
        accessibilityRole="button">
        <Text style={styles.buyText} numberOfLines={1}>
          Acheter maintenant{price != null ? ` • ${formatCompact(price)}` : ''}
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 10,
    paddingHorizontal: 16,
    paddingTop: 12,
    backgroundColor: colors.surface,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
  cart: {
    width: 68,
    height: 48,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 1,
  },
  cartAdded: { borderColor: colors.green, backgroundColor: colors.greenSoft },
  cartText: { fontSize: 10.5, fontWeight: '700', color: colors.text },
  buy: {
    flex: 1,
    height: 48,
    borderRadius: 6,
    backgroundColor: '#1D4ED8',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
    gap: 8,
  },
  buyText: { color: '#fff', fontSize: 15, fontWeight: '700', textAlign: 'center' },
});
