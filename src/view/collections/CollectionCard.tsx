import { Image } from 'expo-image';
import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useCollectionPreview, type CollectionSummary } from '@/api/catalog/collections';
import { resolveImage } from '@/data/products';
import { colors } from '@/theme/colors';

/**
 * A collection tile; `wide` fills the row (list screen), otherwise a fixed-width card for a carousel.
 * Its icon and name on top, then photos of the products it holds.
 */
export function CollectionCard({
  collection,
  wide,
  preview = true,
}: {
  collection: CollectionSummary;
  wide?: boolean;
  /** Small photos of its products under the title; off where the card is the header of a block that holds the products and paints its own background. */
  preview?: boolean;
}) {
  const { data: photos } = useCollectionPreview(collection.id, preview);
  const icon = resolveImage(collection.imageUrl ?? undefined);
  return (
    <Pressable
      onPress={() => router.push({ pathname: '/collection/[id]', params: { id: String(collection.id) } })}
      style={({ pressed }) => [
        styles.card,
        wide ? styles.wide : styles.narrow,
        preview ? { backgroundColor: collection.color || colors.primary } : styles.embedded,
        preview && pressed && styles.pressed,
      ]}
      accessibilityRole="button"
      accessibilityLabel={collection.title}>
      <View style={styles.top}>
        {icon ? (
          <View style={styles.icon}>
            <Image source={{ uri: icon }} style={styles.iconImage} contentFit="contain" />
          </View>
        ) : null}
        <View style={styles.text}>
          <Text style={styles.title} numberOfLines={2}>
            {collection.title}
          </Text>
          <Text style={styles.count}>
            {collection.productCount} produit{collection.productCount > 1 ? 's' : ''}
          </Text>
        </View>
      </View>
      {preview && photos?.length ? (
        <View style={styles.photos}>
          {photos.map((uri) => (
            <View key={uri} style={styles.photo}>
              <Image source={{ uri }} style={StyleSheet.absoluteFill} contentFit="contain" transition={150} />
            </View>
          ))}
        </View>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    borderCurve: 'continuous',
    overflow: 'hidden',
    justifyContent: 'space-between',
    gap: 10,
    padding: 14,
    shadowColor: '#0F172A',
    shadowOpacity: 0.12,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 5 },
    elevation: 3,
  },
  pressed: { opacity: 0.95 },
  wide: { minHeight: 200 },
  narrow: { width: 240, minHeight: 200 },
  embedded: { minHeight: 0, height: undefined, borderRadius: 0, shadowOpacity: 0, elevation: 0 },
  top: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  icon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    borderCurve: 'continuous',
    padding: 8,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  iconImage: { width: '100%', height: '100%' },
  text: { flex: 1, gap: 2 },
  title: { fontSize: 17, fontWeight: '800', color: colors.surface },
  count: { fontSize: 12, fontWeight: '600', color: colors.surface },
  photos: { flexDirection: 'row', gap: 8 },
  photo: { flex: 1, maxWidth: 64, aspectRatio: 1, borderRadius: 10, borderCurve: 'continuous', overflow: 'hidden', backgroundColor: colors.imageBg },
});
