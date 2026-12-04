import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text } from 'react-native';

import { BottomSheet, SheetHandle } from '@/components/BottomSheet';
import { colors } from '@/theme/colors';

import { SORT_LABELS, SORT_ORDER, type Sort } from './constants';

type Props = {
  visible: boolean;
  sort: Sort;
  /** Relevance is only offered when there is search text to rank by (as on the storefront). */
  hasQuery: boolean;
  onSelect: (sort: Sort) => void;
  onClose: () => void;
};

/** Bottom sheet, slid up from the "Trier" label of the results bar, to pick the order of the results. */
export function SortSheet({ visible, sort, hasQuery, onSelect, onClose }: Props) {
  return (
    <BottomSheet visible={visible} onClose={onClose} style={styles.sheet}>
      <SheetHandle />
      <Text style={styles.title}>Trier par</Text>

      {SORT_ORDER.filter((s) => s !== 'relevance' || hasQuery).map((s) => {
        const selected = s === sort;
        return (
          <Pressable
            key={s}
            onPress={() => onSelect(s)}
            style={({ pressed }) => [styles.option, pressed && styles.pressed]}
            accessibilityRole="radio"
            accessibilityState={{ selected }}>
            <Text style={[styles.optionText, selected && styles.optionSelected]}>{SORT_LABELS[s]}</Text>
            <Ionicons
              name={selected ? 'radio-button-on' : 'radio-button-off'}
              size={22}
              color={selected ? colors.primary : colors.strike}
            />
          </Pressable>
        );
      })}
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  sheet: { gap: 4 },
  title: { fontSize: 18, fontWeight: '700', color: colors.text, marginTop: 8, marginBottom: 4 },
  option: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 14 },
  pressed: { opacity: 0.6 },
  optionText: { fontSize: 15, color: colors.text },
  optionSelected: { fontWeight: '700', color: colors.primary },
});
