import { StyleSheet, Text, View, Pressable } from 'react-native';

import { colors } from '@/theme/colors';
import type { SizeType } from '@/types/product';

const LABELS: Partial<Record<SizeType, string>> = {
  shoe: 'Pointure (EU/US)',
  pants: 'Tour de taille (pouces)',
  baby_clothing: 'Taille bébé (NB = naissance, M = mois)',
  kids_clothing: 'Taille enfant (US, T = tout-petit)',
  kids_shoe: 'Pointure enfant (EU/US)',
};

type Props = { options: string[]; sizeType?: SizeType | null; selected?: string; error?: boolean; onSelect: (size: string) => void };

/** Size chips for a product sold by size; one must be picked before it can go in the basket. */
export function ProductSizeSelector({ options, sizeType, selected, error, onSelect }: Props) {
  return (
    <View style={styles.wrap}>
      <View style={styles.header}>
        <Text style={styles.label}>{(sizeType && LABELS[sizeType]) || 'Taille'}</Text>
        {selected ? <Text style={styles.selected}>{selected}</Text> : null}
      </View>
      <View style={styles.grid} accessibilityRole="radiogroup">
        {options.map((option) => {
          const active = option === selected;
          return (
            <Pressable
              key={option}
              onPress={() => onSelect(option)}
              style={[styles.chip, active && styles.chipActive, error && !selected && styles.chipError]}
              accessibilityRole="radio"
              accessibilityState={{ selected: active }}>
              <Text style={[styles.chipText, active && styles.chipTextActive]}>{option}</Text>
            </Pressable>
          );
        })}
      </View>
      {error && !selected ? <Text style={styles.error}>Veuillez choisir une taille</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 8, paddingHorizontal: 16 },
  header: { flexDirection: 'row', alignItems: 'baseline', gap: 8 },
  label: { fontSize: 14, fontWeight: '700', color: colors.text },
  selected: { fontSize: 14, fontWeight: '700', color: colors.primary },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    minWidth: 52,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: 'center',
  },
  chipActive: { borderColor: colors.primary, backgroundColor: colors.primarySoft },
  chipError: { borderColor: colors.orange },
  chipText: { fontSize: 13, fontWeight: '600', color: colors.text },
  chipTextActive: { color: colors.primary },
  error: { fontSize: 12, color: colors.orange },
});
