import { Image } from 'expo-image';
import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { CollectionSummary } from '@/api/catalog/collections';
import { resolveImage } from '@/data/products';
import { colors } from '@/theme/colors';

/** A collection tile; `wide` fills the row (list screen), otherwise a fixed-width card for a carousel. */
export function CollectionCard({ collection, wide }: { collection: CollectionSummary; wide?: boolean }) {
  const image = resolveImage(collection.imageUrl ?? undefined);
  return (
    <Pressable
      onPress={() => router.push({ pathname: '/collection/[id]', params: { id: String(collection.id) } })}
      style={[styles.card, wide ? styles.wide : styles.narrow, { backgroundColor: collection.color || colors.primary }]}
      accessibilityRole="button"
      accessibilityLabel={collection.title}>
      {image ? <Image source={{ uri: image }} style={StyleSheet.absoluteFill} contentFit="cover" /> : null}
      <View style={styles.scrim} />
      <View style={styles.text}>
        <Text style={styles.title} numberOfLines={2}>
          {collection.title}
        </Text>
        <Text style={styles.count}>
          {collection.productCount} produit{collection.productCount > 1 ? 's' : ''}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: 14, overflow: 'hidden', justifyContent: 'flex-end' },
  wide: { height: 140 },
  narrow: { width: 220, height: 130 },
  scrim: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(15, 23, 42, 0.35)' },
  text: { gap: 2, padding: 12 },
  title: { fontSize: 17, fontWeight: '800', color: colors.surface },
  count: { fontSize: 12, fontWeight: '600', color: colors.surface },
});
