import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors } from '@/theme/colors';

/** Like the storefront drawer's header: a heart, "Votre liste de souhaits" and how many products it holds. */
export function WishlistHeader({ count }: { count: number }) {
  return (
    <View style={styles.row}>
      <Pressable
        onPress={() => (router.canGoBack() ? router.back() : router.navigate('/compte'))}
        hitSlop={8}
        style={styles.back}
        accessibilityRole="button"
        accessibilityLabel="Retour">
        <Ionicons name="arrow-back" size={24} color={colors.text} />
      </Pressable>
      <Ionicons name="heart" size={20} color={colors.danger} />
      <Text style={styles.title} numberOfLines={1}>
        Votre liste de souhaits
      </Text>
      <View style={styles.count}>
        <Text style={styles.countText}>
          {count} article{count > 1 ? 's' : ''}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 8,
    height: 60,
    backgroundColor: colors.surface,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  back: { width: 40, height: 44, alignItems: 'center', justifyContent: 'center' },
  title: { flexShrink: 1, fontSize: 18, fontWeight: '700', color: colors.text },
  count: { paddingHorizontal: 10, paddingVertical: 2, borderRadius: 999, backgroundColor: colors.dangerSoft },
  countText: { fontSize: 12, fontWeight: '600', color: colors.danger },
});
