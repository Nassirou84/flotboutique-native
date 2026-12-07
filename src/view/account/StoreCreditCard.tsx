import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';

import { useStoreCredit } from '@/hooks/use-store-credit';
import { useCurrency } from '@/providers/currency-provider';
import { colors } from '@/theme/colors';

/** The signed-in customer's store credit balance, shown on the account screen. */
export function StoreCreditCard() {
  const { balance } = useStoreCredit(0);
  const { format } = useCurrency();

  return (
    <View style={styles.card}>
      <View style={styles.icon}>
        <Ionicons name="wallet-outline" size={22} color={colors.green} />
      </View>
      <View style={styles.text}>
        <Text style={styles.label}>Avoir en boutique</Text>
        <Text style={styles.value}>{format(balance)}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    marginHorizontal: 16,
    marginTop: 12,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: colors.surface,
    borderRadius: 16,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
  },
  icon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.greenSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: { gap: 2 },
  label: { fontSize: 12.5, fontWeight: '700', color: colors.textMuted, textTransform: 'uppercase', letterSpacing: 0.3 },
  value: { fontSize: 20, fontWeight: '800', color: colors.text },
});
