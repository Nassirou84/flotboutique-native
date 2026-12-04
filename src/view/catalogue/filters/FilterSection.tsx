import { Ionicons } from '@expo/vector-icons';
import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { colors } from '@/theme/colors';

/** A card of the filters page: icon, title, then its options. */
export function FilterSection({ title, icon, children }: { title: string; icon: keyof typeof Ionicons.glyphMap; children: ReactNode }) {
  return (
    <View style={styles.card}>
      <View style={styles.head}>
        <Ionicons name={icon} size={18} color={colors.primary} />
        <Text style={styles.title}>{title}</Text>
      </View>
      {children}
    </View>
  );
}

export const filterStyles = StyleSheet.create({
  option: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 44, paddingHorizontal: 10, borderRadius: 8 },
  optionSelected: { backgroundColor: colors.primarySoft },
  optionDisabled: { opacity: 0.4 },
  optionText: { flex: 1, fontSize: 15, color: colors.textMuted },
  optionTextActive: { color: colors.primary, fontWeight: '600' },
  count: { fontSize: 12.5, color: colors.textMuted, fontVariant: ['tabular-nums'] },
  more: { alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 8 },
  moreText: { fontSize: 13, fontWeight: '600', color: colors.primary },
  muted: { fontSize: 13, color: colors.textMuted },
});

const styles = StyleSheet.create({
  card: {
    gap: 4,
    padding: 16,
    borderRadius: 12,
    backgroundColor: colors.surface,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
  },
  head: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 6 },
  title: { fontSize: 16, fontWeight: '700', color: colors.text },
});
