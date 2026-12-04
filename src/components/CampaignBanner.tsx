import { Image } from 'expo-image';
import { StyleSheet, Text, View } from 'react-native';

import { resolveImage } from '@/data/products';
import { colors } from '@/theme/colors';

import { DealCountdown } from './DealCountdown';

type Props = { title: string; description?: string | null; imageUrl?: string | null; color?: string; endsAt?: string | null; count?: number };

/** Colored banner of a collection or a deal campaign, with its picture and, for deals, the time left. */
export function CampaignBanner({ title, description, imageUrl, color, endsAt, count }: Props) {
  const image = resolveImage(imageUrl ?? undefined);
  return (
    <View style={[styles.banner, { backgroundColor: color || colors.primary }]}>
      {image ? <Image source={{ uri: image }} style={StyleSheet.absoluteFill} contentFit="cover" /> : null}
      {image ? <View style={styles.scrim} /> : null}
      <View style={styles.text}>
        <Text style={styles.title} numberOfLines={2}>
          {title}
        </Text>
        {description ? (
          <Text style={styles.description} numberOfLines={3}>
            {description}
          </Text>
        ) : null}
        <View style={styles.metaRow}>
          {count ? <Text style={styles.meta}>{count} produit{count > 1 ? 's' : ''}</Text> : null}
          {endsAt ? <DealCountdown endsAt={endsAt} style={styles.meta} /> : null}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: { minHeight: 140, marginHorizontal: 12, marginVertical: 8, borderRadius: 16, overflow: 'hidden', justifyContent: 'flex-end' },
  scrim: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(15, 23, 42, 0.45)' },
  text: { gap: 4, padding: 16 },
  title: { fontSize: 22, fontWeight: '800', color: colors.surface },
  description: { fontSize: 13, lineHeight: 18, color: colors.surface, opacity: 0.9 },
  metaRow: { flexDirection: 'row', gap: 12, marginTop: 4 },
  meta: { fontSize: 12, fontWeight: '700', color: colors.surface },
});
