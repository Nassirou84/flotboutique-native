import { Ionicons } from '@expo/vector-icons';
import { Pressable, ScrollView, StyleSheet, Text } from 'react-native';

import { colors } from '@/theme/colors';

type Props = {
  /** Related searches the search engine suggests for the current results. */
  keywords: string[];
  onPress: (keyword: string) => void;
};

/** Horizontal row of related searches, like the storefront's "Recherches associées": a tap searches for it. */
export function RelatedSearches({ keywords, onPress }: Props) {
  if (keywords.length === 0) return null;
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.chips}
      keyboardShouldPersistTaps="handled"
      accessibilityLabel="Recherches associées">
      {keywords.map((keyword) => (
        <Pressable
          key={keyword}
          onPress={() => onPress(keyword)}
          style={({ pressed }) => [styles.chip, pressed && styles.chipPressed]}
          accessibilityRole="button"
          accessibilityLabel={`Rechercher ${keyword}`}>
          <Ionicons name="search" size={11} color={colors.textMuted} />
          <Text style={styles.chipText}>{keyword}</Text>
        </Pressable>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  chips: { gap: 6, paddingHorizontal: 12 },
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
  chipPressed: { borderColor: colors.primary },
  chipText: { fontSize: 12, color: colors.text },
});
