import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text } from 'react-native';

import { colors } from '@/theme/colors';

type Props = {
  size?: string | null;
  options: string[];
  /** The product is sold by size and this line has none (moved from the wishlist, or added before sizes). */
  missing: boolean;
  disabled?: boolean;
  onChange: (size: string) => void;
};

/** A basket line's size: shown as a chip, changeable, and flagged when it must be picked before checkout. */
export function BasketItemSize({ size, options, missing, disabled, onChange }: Props) {
  const [open, setOpen] = useState(false);
  if (options.length === 0 && !size) return null;

  return (
    <>
      <Pressable
        onPress={() => options.length > 0 && setOpen(true)}
        disabled={disabled || options.length === 0}
        style={[styles.chip, missing && styles.chipMissing]}
        accessibilityRole="button"
        accessibilityLabel={missing ? 'Choisir une taille' : `Taille ${size}, modifier`}>
        {missing ? <Ionicons name="alert-circle" size={14} color={colors.orange} /> : null}
        <Text style={[styles.chipText, missing && styles.chipTextMissing]}>{missing ? 'Choisir une taille' : `Taille : ${size}`}</Text>
        {options.length > 0 ? <Ionicons name="chevron-down" size={14} color={missing ? colors.orange : colors.textMuted} /> : null}
      </Pressable>

      <Modal visible={open} transparent animationType="slide" onRequestClose={() => setOpen(false)}>
        <Pressable style={styles.backdrop} onPress={() => setOpen(false)}>
          <Pressable style={styles.sheet} onPress={() => {}}>
            <Text style={styles.title}>Choisir une taille</Text>
            <ScrollView contentContainerStyle={styles.grid}>
              {options.map((option) => {
                const selected = option === size;
                return (
                  <Pressable
                    key={option}
                    onPress={() => {
                      setOpen(false);
                      if (!selected) onChange(option);
                    }}
                    style={[styles.option, selected && styles.optionSelected]}
                    accessibilityRole="radio"
                    accessibilityState={{ selected }}>
                    <Text style={[styles.optionText, selected && styles.optionTextSelected]}>{option}</Text>
                  </Pressable>
                );
              })}
            </ScrollView>
          </Pressable>
        </Pressable>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 4,
    marginTop: 6,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: colors.chipBg,
  },
  chipMissing: { backgroundColor: colors.orangeSoft },
  chipText: { fontSize: 12, fontWeight: '600', color: colors.text },
  chipTextMissing: { color: colors.orange },
  backdrop: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(15, 23, 42, 0.4)' },
  sheet: { maxHeight: '60%', gap: 12, padding: 20, paddingBottom: 36, borderTopLeftRadius: 20, borderTopRightRadius: 20, backgroundColor: colors.surface },
  title: { fontSize: 17, fontWeight: '700', color: colors.text },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  option: { minWidth: 64, paddingHorizontal: 12, paddingVertical: 10, borderRadius: 10, borderWidth: 1, borderColor: colors.border, alignItems: 'center' },
  optionSelected: { borderColor: colors.primary, backgroundColor: colors.primarySoft },
  optionText: { fontSize: 14, fontWeight: '600', color: colors.text },
  optionTextSelected: { color: colors.primary },
});
