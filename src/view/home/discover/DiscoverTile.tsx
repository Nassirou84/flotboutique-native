import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { SkeletonBlock } from '@/components/Skeleton';
import { colors } from '@/theme/colors';

import { productCount } from './facets';

export type Tone = { bg: string; fg: string };

type Props = {
  icon: keyof typeof Ionicons.glyphMap;
  tone: Tone;
  title: string;
  text?: string;
  /** Products it holds; hidden when unknown (search down). */
  count?: number | null;
  loadingCount?: boolean;
  /** Stacked (icon on top) in the 2-column grid, or a row in a list. */
  layout?: 'stacked' | 'row';
  /** Washes the whole tile in `tone.bg` instead of a plain white card — a warmer, more occasion-led read. */
  tint?: boolean;
  onPress: () => void;
};

/** A way into the catalogue: icon, title, a line of text and how many products it holds. */
export function DiscoverTile({ icon, tone, title, text, count, loadingCount, layout = 'stacked', tint, onPress }: Props) {
  const row = layout === 'row';
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.tile,
        row ? styles.row : styles.stacked,
        tint && [styles.tileTint, { backgroundColor: tone.bg, borderColor: 'transparent' }],
        pressed && (tint ? styles.pressedTint : styles.pressed),
      ]}
      accessibilityRole="button"
      accessibilityLabel={[title, text, count != null ? productCount(count) : null].filter(Boolean).join(', ')}>
      <View style={[styles.icon, tint ? styles.iconTint : { backgroundColor: tone.bg }]}>
        <Ionicons name={icon} size={20} color={tone.fg} />
      </View>
      <View style={[styles.body, row && styles.bodyRow]}>
        <Text style={styles.title} numberOfLines={1}>
          {title}
        </Text>
        {text ? (
          <Text style={styles.text} numberOfLines={2}>
            {text}
          </Text>
        ) : null}
        {loadingCount ? (
          <SkeletonBlock width={64} height={10} style={styles.countSkeleton} />
        ) : count != null ? (
          <Text style={[styles.count, !row && styles.countStacked]}>{productCount(count)}</Text>
        ) : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  tile: {
    gap: 10,
    padding: 14,
    borderRadius: 16,
    backgroundColor: colors.surface,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
  },
  stacked: { flex: 1 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  pressed: { borderColor: colors.primary },
  tileTint: {
    borderCurve: 'continuous',
    shadowColor: '#0F172A',
    shadowOpacity: 0.08,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  pressedTint: { opacity: 0.9 },
  icon: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  iconTint: { backgroundColor: 'rgba(255,255,255,0.65)' },
  body: { flex: 1, gap: 3 },
  bodyRow: { minWidth: 0 },
  title: { fontSize: 14, fontWeight: '700', color: colors.text },
  text: { fontSize: 12, lineHeight: 16, color: colors.textMuted },
  count: { fontSize: 12, fontWeight: '600', color: colors.text, fontVariant: ['tabular-nums'] },
  countStacked: { marginTop: 'auto', paddingTop: 4 },
  countSkeleton: { marginTop: 4 },
});
