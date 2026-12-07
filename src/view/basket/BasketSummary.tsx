import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useStoreCredit } from '@/hooks/use-store-credit';
import { useCurrency } from '@/providers/currency-provider';
import { colors } from '@/theme/colors';

type Props = { itemCount: number; total: number; onCheckout: () => void };

/** The bar under the basket: what the order comes to, and the way to pay for it. */
export function BasketSummary({ itemCount, total, onCheckout }: Props) {
  const { format } = useCurrency();
  // Shipping is only known at checkout, so this covers the subtotal shown here, not necessarily the final order.
  const credit = useStoreCredit(total);
  const fullyCovered = credit.applied > 0 && credit.toPay === 0;

  return (
    <View style={styles.bar}>
      <View style={styles.row}>
        <Text style={styles.label}>
          Sous-total ({itemCount} article{itemCount > 1 ? 's' : ''})
        </Text>
        <Text style={styles.value}>{format(total)}</Text>
      </View>
      {credit.applied > 0 ? (
        <View style={styles.row}>
          <Text style={styles.creditLabel}>
            <Ionicons name="wallet-outline" size={13} color={colors.green} /> Avoir en boutique appliqué
          </Text>
          <Text style={styles.creditValue}>− {format(credit.applied)}</Text>
        </View>
      ) : null}
      <View style={styles.row}>
        <Text style={styles.label}>Livraison</Text>
        <Text style={styles.muted}>Calculée à la commande</Text>
      </View>

      {credit.applied > 0 ? (
        <View style={styles.creditNote}>
          <Ionicons name="wallet-outline" size={14} color={colors.green} />
          <Text style={styles.creditNoteText}>
            {fullyCovered
              ? `Votre avoir couvre l’intégralité de ce panier. Il vous restera ${format(credit.remaining)} après cette commande (hors frais de livraison éventuels).`
              : `Une partie de votre avoir en boutique sera déduite automatiquement ; vous ne payez que la différence.`}
          </Text>
        </View>
      ) : null}

      <Pressable
        onPress={onCheckout}
        style={({ pressed }) => [styles.cta, pressed && { opacity: 0.85 }]}
        accessibilityRole="button"
        accessibilityLabel={`Passer la commande, ${format(credit.toPay)}`}>
        <View style={styles.side}>
          <Ionicons name="lock-closed" size={18} color="#fff" />
          <Text style={styles.ctaText}>Passer la commande</Text>
        </View>
        <View style={styles.side}>
          <Text style={styles.ctaText}>{format(credit.toPay)}</Text>
          <Ionicons name="arrow-forward" size={18} color="#fff" />
        </View>
      </Pressable>
      <View style={styles.reassurance}>
        <Ionicons name="shield-checkmark" size={14} color={colors.primary} />
        <Text style={styles.reassuranceText}>Paiement sécurisé • Contrôle du colis avant règlement</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: colors.surface,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  label: { flex: 1, fontSize: 13.5, color: colors.textMuted },
  value: { fontSize: 14, fontWeight: '600', color: colors.text },
  muted: { fontSize: 12.5, color: colors.textMuted },
  creditLabel: { flex: 1, fontSize: 13.5, fontWeight: '600', color: colors.green },
  creditValue: { fontSize: 14, fontWeight: '700', color: colors.green },
  creditNote: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    padding: 10,
    borderRadius: 8,
    backgroundColor: colors.greenSoft,
  },
  creditNoteText: { flex: 1, fontSize: 12, lineHeight: 17, fontWeight: '600', color: colors.green },
  cta: {
    height: 52,
    marginTop: 4,
    paddingHorizontal: 16,
    borderRadius: 12,
    backgroundColor: colors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  side: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  ctaText: { color: '#fff', fontSize: 15, fontWeight: '700' },
  reassurance: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 4 },
  reassuranceText: { fontSize: 11, color: colors.textMuted },
});
