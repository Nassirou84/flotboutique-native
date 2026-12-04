import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Switch, Text, View } from 'react-native';

import { CARD_DETAILS_HIDDEN, cardLabel } from '@/api/payment-method/payment-methods';
import { useCurrency } from '@/providers/currency-provider';
import { colors } from '@/theme/colors';

import { CheckoutCard } from './CheckoutCard';
import { PAYMENT_METHODS } from './constants';
import { SelectableRow } from './SelectableRow';
import type { CheckoutState } from './use-checkout';

type Props = Pick<
  CheckoutState,
  | 'user'
  | 'paymentMethod'
  | 'setPaymentMethod'
  | 'savedCards'
  | 'savedCardId'
  | 'selectSavedCard'
  | 'saveCard'
  | 'setSaveCard'
  | 'creditBalance'
  | 'totals'
>;

export function CheckoutPaymentStep({
  user,
  paymentMethod,
  setPaymentMethod,
  savedCards,
  savedCardId,
  selectSavedCard,
  saveCard,
  setSaveCard,
  creditBalance,
  totals,
}: Props) {
  const { format } = useCurrency();
  const coveredByCredit = totals.credit > 0 && totals.toPay === 0;

  return (
    <View style={styles.stack}>
      {totals.credit > 0 ? (
        <View style={styles.credit}>
          <Ionicons name="wallet-outline" size={20} color={colors.green} />
          <Text style={styles.creditText}>
            {coveredByCredit
              ? `Votre avoir (${format(creditBalance)}) couvre toute la commande : rien à payer.`
              : `Votre avoir de ${format(totals.credit)} est déduit automatiquement. Reste à payer : ${format(totals.toPay)}.`}
          </Text>
        </View>
      ) : null}

      {savedCards.length > 0 && !coveredByCredit ? (
        <CheckoutCard title="Cartes enregistrées" subtitle="Payez en un clic avec une carte déjà utilisée.">
          <View style={styles.options}>
            {savedCards.map((card) => (
              <SelectableRow
                key={card.id}
                icon="card"
                title={cardLabel(card)}
                description={card.lastFourDigits ? (card.expiry ? `Expire le ${card.expiry}` : undefined) : CARD_DETAILS_HIDDEN}
                selected={savedCardId === card.id}
                onPress={() => selectSavedCard(card.id)}
                trailing={card.isDefault ? <Text style={styles.badge}>Par défaut</Text> : undefined}
              />
            ))}
          </View>
        </CheckoutCard>
      ) : null}

      {!coveredByCredit ? (
        <CheckoutCard
          title={savedCards.length > 0 ? 'Autre moyen de paiement' : 'Moyen de paiement'}
          subtitle="Vous saisirez vos informations sur la page sécurisée de Paystack.">
          <View style={styles.options}>
            {PAYMENT_METHODS.map((method) => (
              <SelectableRow
                key={method.id}
                icon={method.icon}
                title={method.title}
                description={method.description}
                selected={!savedCardId && paymentMethod === method.id}
                onPress={() => setPaymentMethod(method.id)}
              />
            ))}
          </View>

          {user && !savedCardId && paymentMethod === 'card' ? (
            <Pressable onPress={() => setSaveCard(!saveCard)} style={styles.saveRow} accessibilityRole="switch" accessibilityState={{ checked: saveCard }}>
              <View style={styles.saveText}>
                <Text style={styles.saveTitle}>Enregistrer ma carte</Text>
                <Text style={styles.saveHint}>Pour payer plus vite la prochaine fois. Paystack la conserve, pas Flot.</Text>
              </View>
              <Switch value={saveCard} onValueChange={setSaveCard} trackColor={{ true: colors.primary }} />
            </Pressable>
          ) : null}
        </CheckoutCard>
      ) : null}

      <View style={styles.secure}>
        <Ionicons name="lock-closed" size={14} color={colors.textMuted} />
        <Text style={styles.secureText}>Paiement chiffré. Flot ne voit jamais votre numéro de carte ni votre code CVV.</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  stack: { gap: 16 },
  options: { gap: 10 },
  credit: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12, borderRadius: 10, backgroundColor: colors.greenSoft },
  creditText: { flex: 1, fontSize: 13, lineHeight: 19, color: colors.green, fontWeight: '600' },
  badge: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.primary,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 999,
    overflow: 'hidden',
    backgroundColor: colors.primarySoft,
  },
  saveRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 4, paddingTop: 12, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border },
  saveText: { flex: 1, gap: 2 },
  saveTitle: { fontSize: 14, fontWeight: '700', color: colors.text },
  saveHint: { fontSize: 12, lineHeight: 17, color: colors.textMuted },
  secure: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 4 },
  secureText: { flex: 1, fontSize: 12, color: colors.textMuted },
});
