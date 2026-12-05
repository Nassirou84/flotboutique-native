import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors } from '@/theme/colors';

type Props = { quantity: number; onChange: (quantity: number) => void };

/** "Quantité souhaitée" stepper, min 1. */
export function QuantityField({ quantity, onChange }: Props) {
  return (
    <View style={styles.row}>
      <Text style={styles.label}>Quantité souhaitée</Text>
      <View style={styles.stepper}>
        <Pressable
          onPress={() => onChange(Math.max(1, quantity - 1))}
          disabled={quantity <= 1}
          style={[styles.button, quantity <= 1 && styles.buttonDisabled]}
          accessibilityRole="button"
          accessibilityLabel="Diminuer la quantité">
          <Ionicons name="remove" size={16} color={colors.text} />
        </Pressable>
        <Text style={styles.value}>{quantity}</Text>
        <Pressable
          onPress={() => onChange(quantity + 1)}
          style={styles.button}
          accessibilityRole="button"
          accessibilityLabel="Augmenter la quantité">
          <Ionicons name="add" size={16} color={colors.text} />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 12,
    borderRadius: 10,
    backgroundColor: colors.primarySoft,
  },
  label: { fontSize: 13.5, fontWeight: '600', color: colors.text },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 36,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    overflow: 'hidden',
  },
  button: { width: 36, height: '100%', alignItems: 'center', justifyContent: 'center' },
  buttonDisabled: { opacity: 0.35 },
  value: { minWidth: 32, textAlign: 'center', fontSize: 14, fontWeight: '700', color: colors.text },
});
