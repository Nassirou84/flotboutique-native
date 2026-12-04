import type { ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { colors } from '@/theme/colors';

type CategoryOption<T extends string> = { key: T; label: string; dot?: string };

type CategoryChipsProps<T extends string> = {
  options: CategoryOption<T>[];
  /** The highlighted option; null when none is (something else in the row is). */
  selected: T | null;
  onSelect: (key: T) => void;
  /** Chips after the options, in the same scrolling row. */
  children?: ReactNode;
  /** For a primary-colored background: translucent white chips, the highlighted one solid white. */
  onPrimary?: boolean;
};

export function CategoryChips<T extends string>({ options, selected, onSelect, children, onPrimary }: CategoryChipsProps<T>) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.scroll}>
      {options.map((o) => {
        const active = o.key === selected;
        return (
          <Pressable
            key={o.key}
            onPress={() => onSelect(o.key)}
            style={[styles.category, onPrimary && styles.categoryOnPrimary, active && (onPrimary ? styles.categoryActiveOnPrimary : styles.categoryActive)]}
            accessibilityRole="button"
            accessibilityState={{ selected: active }}>
            {o.dot ? <View style={[styles.dot, { backgroundColor: o.dot }]} /> : null}
            <Text style={[styles.categoryText, onPrimary && styles.textOnPrimary, active && { color: onPrimary ? colors.primary : '#fff' }]}>
              {o.label}
            </Text>
          </Pressable>
        );
      })}
      {children}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { gap: 8, paddingHorizontal: 16, alignItems: 'center' },
  category: {
    height: 36,
    paddingHorizontal: 16,
    borderRadius: 999,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    backgroundColor: colors.chipBg,
  },
  categoryActive: { backgroundColor: '#1D4ED8' },
  categoryOnPrimary: { backgroundColor: 'rgba(255, 255, 255, 0.2)' },
  categoryActiveOnPrimary: { backgroundColor: colors.surface },
  textOnPrimary: { color: colors.surface },
  categoryText: { fontSize: 13.5, fontWeight: '600', color: colors.text },
  dot: { width: 8, height: 8, borderRadius: 4 },
});
