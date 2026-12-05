import { Ionicons } from '@expo/vector-icons';
import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';

import { colors } from '@/theme/colors';
import type { IconName } from '@/view/orders/constants';

export type ContactChannel = {
  key: string;
  icon: IconName;
  tag: string;
  title: string;
  value: string;
  desc: string;
  cta: string;
  url: string;
  tint: string;
  tintSoft: string;
};

export function ContactChannelCard({ channel }: { channel: ContactChannel }) {
  const open = () => Linking.openURL(channel.url).catch(() => {});

  return (
    <Pressable
      onPress={open}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
      accessibilityRole="button"
      accessibilityLabel={`${channel.title} : ${channel.cta}`}>
      <View style={styles.top}>
        <View style={[styles.icon, { backgroundColor: channel.tintSoft }]}>
          <Ionicons name={channel.icon} size={22} color={channel.tint} />
        </View>
        <View style={[styles.tagChip, { backgroundColor: channel.tintSoft }]}>
          <Text style={[styles.tagText, { color: channel.tint }]}>{channel.tag}</Text>
        </View>
      </View>
      <Text style={styles.title}>{channel.title}</Text>
      <Text style={styles.value} selectable>
        {channel.value}
      </Text>
      <Text style={styles.desc}>{channel.desc}</Text>
      <View style={styles.cta}>
        <Text style={[styles.ctaText, { color: channel.tint }]}>{channel.cta}</Text>
        <Ionicons name="arrow-forward" size={14} color={channel.tint} />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { padding: 16, borderRadius: 14, backgroundColor: colors.surface, borderWidth: StyleSheet.hairlineWidth, borderColor: colors.border, gap: 2 },
  pressed: { backgroundColor: colors.background },
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  icon: { width: 44, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  tagChip: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 999 },
  tagText: { fontSize: 10.5, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.4 },
  title: { marginTop: 8, fontSize: 16, fontWeight: '800', color: colors.text },
  value: { fontSize: 14, fontWeight: '700', color: colors.text },
  desc: { fontSize: 12.5, lineHeight: 18, color: colors.textMuted, marginTop: 2 },
  cta: { marginTop: 10, flexDirection: 'row', alignItems: 'center', gap: 6 },
  ctaText: { fontSize: 13, fontWeight: '700' },
});
