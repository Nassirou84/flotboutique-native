import { Pressable, StyleSheet, Text, View } from 'react-native';

import { cardLabel } from '@/api/payment-method/payment-methods';
import { basketUnitPrice, variantLabel } from '@/utils/basket-price';
import { colors } from '@/theme/colors';
import { useCurrency } from '@/providers/currency-provider';

import { CheckoutCard } from './CheckoutCard';
import { paymentMethodTitle, SHIPPING_OPTIONS } from './constants';
import { CheckoutTotals } from './CheckoutTotals';
import { PromoCodeBox } from './PromoCodeBox';
import type { CheckoutState } from './use-checkout';

type Props = Pick<
  CheckoutState,
  | 'items'
  | 'address'
  | 'paymentMethod'
  | 'savedCards'
  | 'savedCardId'
  | 'promo'
  | 'promoError'
  | 'checkingPromo'
  | 'applyPromo'
  | 'removePromo'
  | 'totals'
  | 'setStep'
>;

function EditLink({ onPress }: { onPress: () => void }) {
  return (
    <Pressable onPress={onPress} hitSlop={8} accessibilityRole="button">
      <Text style={styles.edit}>Modifier</Text>
    </Pressable>
  );
}

export function CheckoutReviewStep({
  items,
  address,
  paymentMethod,
  savedCards,
  savedCardId,
  promo,
  promoError,
  checkingPromo,
  applyPromo,
  removePromo,
  totals,
  setStep,
}: Props) {
  const { format } = useCurrency();
  const shipping = SHIPPING_OPTIONS.find((o) => o.id === address.shippingOption);
  const savedCard = savedCardId ? savedCards.find((c) => c.id === savedCardId) : undefined;

  return (
    <View style={styles.stack}>
      <CheckoutCard title="Livraison" right={<EditLink onPress={() => setStep(1)} />}>
        <Text style={styles.strong}>{address.fullName}</Text>
        <Text style={styles.text}>
          {address.street}
          {address.suite ? `, ${address.suite}` : ''}
          {'\n'}
          {address.city}, {address.state}
        </Text>
        <Text style={styles.text}>
          {address.phone} • {address.email}
        </Text>
        {shipping ? (
          <Text style={styles.muted}>
            {shipping.title} ({shipping.delay})
          </Text>
        ) : null}
      </CheckoutCard>

      <CheckoutCard title="Paiement" right={<EditLink onPress={() => setStep(2)} />}>
        {totals.credit > 0 && totals.toPay === 0 ? (
          <Text style={styles.strong}>Avoir (rien à payer)</Text>
        ) : savedCard ? (
          <>
            <Text style={styles.strong}>{cardLabel(savedCard)}</Text>
            <Text style={styles.muted}>Débitée dès la confirmation.</Text>
          </>
        ) : (
          <>
            <Text style={styles.strong}>{paymentMethodTitle(paymentMethod)}</Text>
            <Text style={styles.muted}>Vous serez redirigé vers la page sécurisée de Paystack.</Text>
          </>
        )}
      </CheckoutCard>

      <CheckoutCard title={`Articles (${items.length})`}>
        <View style={styles.items}>
          {items.map((item) => (
            <View key={item.id} style={styles.item}>
              <Text style={styles.itemQty}>×{item.quantity}</Text>
              <View style={styles.itemText}>
                <Text style={styles.itemTitle} numberOfLines={2}>
                  {item.product.title}
                </Text>
                {item.variant || item.size ? (
                  <Text style={styles.muted}>{[variantLabel(item.variant), item.size ? `Taille ${item.size}` : null].filter(Boolean).join(' · ')}</Text>
                ) : null}
              </View>
              <Text style={styles.itemPrice}>
                {format(basketUnitPrice(item) * item.quantity)}
              </Text>
            </View>
          ))}
        </View>
      </CheckoutCard>

      <CheckoutCard title="Code promo">
        <PromoCodeBox
          promo={promo}
          promoError={promoError}
          checkingPromo={checkingPromo}
          applyPromo={applyPromo}
          removePromo={removePromo}
        />
      </CheckoutCard>

      <CheckoutCard title="Récapitulatif">
        <CheckoutTotals {...totals} />
      </CheckoutCard>
    </View>
  );
}

const styles = StyleSheet.create({
  stack: { gap: 16 },
  edit: { fontSize: 13, fontWeight: '800', color: '#1D4ED8' },
  strong: { fontSize: 15, fontWeight: '700', color: colors.text },
  text: { fontSize: 14, lineHeight: 20, color: colors.text },
  muted: { fontSize: 13, color: colors.textMuted },
  items: { gap: 12 },
  item: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  itemQty: { minWidth: 28, fontSize: 13, fontWeight: '700', color: colors.textMuted },
  itemText: { flex: 1, gap: 2 },
  itemTitle: { fontSize: 14, fontWeight: '600', color: colors.text },
  itemPrice: { fontSize: 14, fontWeight: '700', color: colors.text },
});
