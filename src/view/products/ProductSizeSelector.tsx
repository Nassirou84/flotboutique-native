import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { StyleSheet, Text, View, Pressable } from 'react-native';

import { colors } from '@/theme/colors';
import type { SizeType } from '@/types/product';

import { SizeChartSheet } from './SizeChartSheet';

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
  const [chartOpen, setChartOpen] = useState(false);

  return (
    <View style={styles.wrap}>
      <View style={styles.header}>
        <Text style={styles.label}>{(sizeType && LABELS[sizeType]) || 'Taille'}</Text>
        {selected ? <Text style={styles.selected}>{selected}</Text> : null}
        <Pressable onPress={() => setChartOpen(true)} style={styles.chartLink} hitSlop={8} accessibilityRole="button">
          <Ionicons name="resize-outline" size={14} color={colors.primary} />
          <Text style={styles.chartLinkText}>Guide des tailles</Text>
        </Pressable>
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
      <SizeChartSheet visible={chartOpen} onClose={() => setChartOpen(false)} sizeType={sizeType} selected={selected} />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 8, paddingHorizontal: 16 },
  header: { flexDirection: 'row', alignItems: 'baseline', gap: 8 },
  label: { fontSize: 14, fontWeight: '700', color: colors.text },
  selected: { fontSize: 14, fontWeight: '700', color: colors.primary },
  chartLink: { flexDirection: 'row', alignItems: 'center', gap: 4, marginLeft: 'auto' },
  chartLinkText: { fontSize: 12.5, fontWeight: '700', color: colors.primary },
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
