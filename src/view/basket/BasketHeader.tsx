import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors } from '@/theme/colors';

type Props = { count: number; onClear?: () => void };

/** Same look as the favourites header: an icon, the title and a pill with how many articles it holds. */
export function BasketHeader({ count, onClear }: Props) {
  return (
    <View style={styles.row}>
      <Ionicons name="bag" size={20} color={colors.primary} />
      <Text style={styles.title}>Panier</Text>
      {count > 0 ? (
        <View style={styles.count}>
          <Text style={styles.countText}>
            {count} article{count > 1 ? 's' : ''}
          </Text>
        </View>
      ) : null}
      {onClear ? (
        <Pressable
          onPress={onClear}
          hitSlop={8}
          style={styles.clear}
          accessibilityRole="button"
          accessibilityLabel="Vider le panier">
          <Ionicons name="trash-outline" size={22} color={colors.textMuted} />
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16,
    height: 60,
    backgroundColor: colors.surface,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  title: { fontSize: 18, fontWeight: '700', color: colors.text },
  count: { paddingHorizontal: 10, paddingVertical: 2, borderRadius: 999, backgroundColor: colors.primarySoft },
  countText: { fontSize: 12, fontWeight: '600', color: colors.primary },
  clear: { width: 44, height: 44, marginLeft: 'auto', marginRight: -8, alignItems: 'center', justifyContent: 'center' },
});
