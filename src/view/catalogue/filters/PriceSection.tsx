import { StyleSheet, Text, TextInput, View } from 'react-native';

import { formatPrice } from '@/utils/format';
import { colors } from '@/theme/colors';

import { FilterSection } from './FilterSection';

const digitsOnly = (v: string) => v.replace(/\D/g, '');

type Props = {
  currency: string;
  minPrice: string;
  maxPrice: string;
  /** Cheapest and dearest prices among the current results, shown as hints. */
  bounds?: { min: number | null; max: number | null };
  onChange: (minPrice: string, maxPrice: string) => void;
};

export function PriceSection({ currency, minPrice, maxPrice, bounds, onChange }: Props) {
  return (
    <FilterSection title={`Fourchette de prix (${currency})`} icon="cash-outline">
      <View style={styles.row}>
        <TextInput
          value={minPrice}
          onChangeText={(v) => onChange(digitsOnly(v), maxPrice)}
          placeholder={bounds?.min != null ? formatPrice(Math.floor(bounds.min)) : 'Min'}
          placeholderTextColor={colors.strike}
          keyboardType="number-pad"
          style={styles.input}
          accessibilityLabel="Prix minimum"
        />
        <Text style={styles.dash}>–</Text>
        <TextInput
          value={maxPrice}
          onChangeText={(v) => onChange(minPrice, digitsOnly(v))}
          placeholder={bounds?.max != null ? formatPrice(Math.ceil(bounds.max)) : 'Max'}
          placeholderTextColor={colors.strike}
          keyboardType="number-pad"
          style={styles.input}
          accessibilityLabel="Prix maximum"
        />
      </View>
    </FilterSection>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  input: {
    flex: 1,
    height: 48,
    paddingHorizontal: 12,
    borderRadius: 8,
    fontSize: 15,
    color: colors.text,
    backgroundColor: colors.background,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
  },
  dash: { color: colors.textMuted },
});
