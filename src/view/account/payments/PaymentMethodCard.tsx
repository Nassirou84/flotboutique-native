import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { CARD_DETAILS_HIDDEN } from '@/api/payment-method/payment-methods';
import { colors } from '@/theme/colors';
import type { PaymentMethod } from '@/types/payment-method';

import { brandLabel } from './constants';

type Props = {
  method: PaymentMethod;
  onRemove: () => void;
  onSetDefault: () => void;
};

export function PaymentMethodCard({ method, onRemove, onSetDefault }: Props) {

  return (
    <View style={[styles.card, method.isDefault && styles.cardDefault]}>
      <View style={styles.top}>
        <View style={styles.icon}>
          <Ionicons name="card-outline" size={22} color={colors.primary} />
        </View>

        <View style={styles.body}>
          <View style={styles.titleRow}>
            <Text style={styles.title}>{brandLabel(method.cardBrand)}</Text>
            {method.isDefault ? (
              <View style={styles.badge}>
                <Text style={styles.badgeText}>Par défaut</Text>
              </View>
            ) : null}
          </View>
          {method.lastFourDigits ? (
            <Text style={styles.number}>{`•••• •••• •••• ${method.lastFourDigits}`}</Text>
          ) : (
            // Untrusted device: the API sends only the brand.
            <Text style={styles.holder}>{CARD_DETAILS_HIDDEN}</Text>
          )}
        </View>
      </View>

      <View style={styles.footer}>
        <View style={styles.footerLeft}>
          {method.isDefault ? null : (
            <Pressable onPress={onSetDefault} hitSlop={8} accessibilityRole="button">
              <Text style={styles.setDefault}>Définir par défaut</Text>
            </Pressable>
          )}
          {method.expiry ? <Text style={styles.meta}>{`Expire le ${method.expiry}`}</Text> : null}
        </View>

        <View style={styles.actions}>
          <Pressable onPress={onRemove} hitSlop={8} accessibilityRole="button" accessibilityLabel="Supprimer">
            <Ionicons name="trash-outline" size={20} color={colors.textMuted} />
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: 12,
    padding: 16,
    borderRadius: 12,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  cardDefault: { borderColor: colors.primary, backgroundColor: colors.primarySoft },
  top: { flexDirection: 'row', gap: 12 },
  icon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: { flex: 1, gap: 2 },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' },
  title: { fontSize: 15, fontWeight: '700', color: colors.text },
  badge: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 999, backgroundColor: colors.primary },
  badgeText: { fontSize: 11, fontWeight: '700', color: '#fff' },
  number: { fontSize: 15, letterSpacing: 1, color: colors.text, marginTop: 2 },
  holder: { fontSize: 12.5, color: colors.textMuted },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    paddingTop: 10,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
  footerLeft: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12 },
  meta: { fontSize: 12, color: colors.textMuted },
  setDefault: { fontSize: 12, fontWeight: '600', color: colors.primary },
  actions: { flexDirection: 'row', alignItems: 'center', gap: 16 },
});
