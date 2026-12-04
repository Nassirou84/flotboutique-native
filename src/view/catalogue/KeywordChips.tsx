import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text } from 'react-native';

import { colors } from '@/theme/colors';

type Props = {
  /** Related searches the search engine suggests for the current results. */
  keywords: string[];
  /** The one being searched, highlighted where it stands. */
  selected?: string | null;
  onPress: (keyword: string) => void;
};

/** The related searches as bare chips, to sit in a row of other chips: a tap searches for the keyword. */
export function KeywordChips({ keywords, selected, onPress, large, onPrimary }: Props & { large?: boolean; onPrimary?: boolean }) {
  return (
    <>
      {keywords.map((keyword) => (
        <Pressable
          key={keyword}
          onPress={() => onPress(keyword)}
          style={({ pressed }) => [
            styles.chip,
            large && styles.chipLarge,
            onPrimary && styles.chipOnPrimary,
            keyword === selected && (onPrimary ? styles.chipSelectedOnPrimary : styles.chipSelected),
            pressed && styles.chipPressed,
          ]}
          accessibilityRole="button"
          accessibilityState={{ selected: keyword === selected }}
          accessibilityLabel={keyword === selected ? `Retirer la recherche ${keyword}` : `Rechercher ${keyword}`}>
          <Ionicons name="search" size={large ? 13 : 11} color={keyword === selected ? (onPrimary ? colors.primary : colors.surface) : onPrimary ? colors.surface : colors.textMuted}
          />
          <Text
            style={[
              styles.chipText,
              large && styles.chipTextLarge,
              onPrimary && styles.chipTextOnPrimary,
              keyword === selected && (onPrimary ? styles.chipTextSelectedOnPrimary : styles.chipTextSelected),
            ]}>
            {keyword}
          </Text>
        </Pressable>
      ))}
    </>
  );
}

const styles = StyleSheet.create({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    height: 28,
    paddingHorizontal: 10,
    borderRadius: 999,
    backgroundColor: colors.surface,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
  },
  // Same size and look as the tag chips of the catalogue header.
  chipLarge: { height: 36, gap: 7, paddingHorizontal: 16, backgroundColor: colors.chipBg, borderWidth: 0 },
  chipSelected: { backgroundColor: '#1D4ED8', borderColor: '#1D4ED8' },
  chipOnPrimary: { backgroundColor: 'rgba(255, 255, 255, 0.2)', borderColor: 'transparent' },
  chipSelectedOnPrimary: { backgroundColor: colors.surface, borderColor: colors.surface },
  chipPressed: { borderColor: colors.primary },
  chipText: { fontSize: 12, color: colors.text },
  chipTextOnPrimary: { color: colors.surface },
  chipTextSelectedOnPrimary: { color: colors.primary },
  chipTextSelected: { color: colors.surface },
  chipTextLarge: { fontSize: 13.5, fontWeight: '600' },
});
