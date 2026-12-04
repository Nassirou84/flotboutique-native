import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text } from 'react-native';

import { colors } from '@/theme/colors';

type Props = {
  /** Opens the full-screen search. */
  onOpenSearch: () => void;
  /** Called when the filter button is pressed. */
  onOpenFilters: () => void;
};

/** Looks like a search field: tapping it opens the search screen; the filter button opens the filters page. */
export function HomeSearchBox({ onOpenSearch, onOpenFilters }: Props) {
  return (
    <Pressable onPress={onOpenSearch} style={styles.box} accessibilityRole="search" accessibilityLabel="Rechercher des produits">
      <Ionicons name="search" size={20} color={colors.textMuted} />
      <Text style={styles.placeholder} numberOfLines={1}>
        Rechercher un smartphone, Mac, écouteurs
      </Text>
      <Pressable onPress={onOpenFilters} style={styles.filterBtn} accessibilityRole="button" accessibilityLabel="Filtres">
        <Ionicons name="options-outline" size={20} color="#1D4ED8" />
      </Pressable>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  box: {
    height: 52,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingLeft: 14,
    paddingRight: 8,
    marginHorizontal: 16,
    borderRadius: 12,
    backgroundColor: colors.surface,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
  },
  placeholder: { flex: 1, fontSize: 14.5, color: '#94A3B8' },
  filterBtn: {
    width: 34,
    height: 34,
    borderRadius: 8,
    backgroundColor: '#E1E9FB',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
