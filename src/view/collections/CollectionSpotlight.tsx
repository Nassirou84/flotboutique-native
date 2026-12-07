import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useCollectionPreview, type CollectionSummary } from '@/api/catalog/collections';
import { resolveImage } from '@/data/products';
import { colors } from '@/theme/colors';

/** The lead collection, given the shop-window treatment: the one considered pick above the grid of everything else. */
export function CollectionSpotlight({ collection }: { collection: CollectionSummary }) {
  const { data: photos } = useCollectionPreview(collection.id);
  const icon = resolveImage(collection.imageUrl ?? undefined);

  return (
    <Pressable
      onPress={() => router.push({ pathname: '/collection/[id]', params: { id: String(collection.id) } })}
      style={({ pressed }) => [styles.card, { backgroundColor: collection.color || colors.primary }, pressed && styles.pressed]}
      accessibilityRole="button"
      accessibilityLabel={collection.title}>
      <View style={styles.glow} pointerEvents="none" />

      <View style={styles.badge}>
        <Ionicons name="sparkles" size={13} color="#2E1F4D" />
        <Text style={styles.badgeText}>Sélection du moment</Text>
      </View>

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

      {collection.description ? (
        <Text style={styles.description} numberOfLines={2}>
          {collection.description}
        </Text>
      ) : null}

      {photos?.length ? (
        <View style={styles.photos}>
          {photos.map((uri) => (
            <View key={uri} style={styles.photo}>
              <Image source={{ uri }} style={StyleSheet.absoluteFill} contentFit="contain" transition={150} />
            </View>
          ))}
        </View>
      ) : null}

      <View style={styles.cta}>
        <Text style={styles.ctaText}>Découvrir la collection</Text>
        <Ionicons name="arrow-forward" size={16} color={colors.text} />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    marginHorizontal: 16,
    padding: 18,
    borderRadius: 20,
    borderCurve: 'continuous',
    overflow: 'hidden',
    gap: 12,
    shadowColor: '#0F172A',
    shadowOpacity: 0.16,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 8 },
    elevation: 5,
  },
  pressed: { opacity: 0.95 },
  glow: {
    ...StyleSheet.absoluteFill,
    experimental_backgroundImage: 'radial-gradient(circle at 92% -8%, rgba(212,175,106,0.5) 0%, transparent 55%)',
  },
  badge: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    borderCurve: 'continuous',
    backgroundColor: '#F0D9A8',
  },
  badgeText: { color: '#2E1F4D', fontSize: 11.5, fontWeight: '800' },
  top: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  icon: {
    width: 52,
    height: 52,
    borderRadius: 14,
    borderCurve: 'continuous',
    padding: 9,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  iconImage: { width: '100%', height: '100%' },
  text: { flex: 1, gap: 2 },
  title: { fontSize: 21, fontWeight: '800', color: colors.surface },
  count: { fontSize: 13, fontWeight: '600', color: colors.surface, opacity: 0.85 },
  description: { fontSize: 13.5, lineHeight: 19, color: colors.surface, opacity: 0.92 },
  photos: { flexDirection: 'row', gap: 8 },
  photo: { flex: 1, maxWidth: 76, aspectRatio: 1, borderRadius: 12, borderCurve: 'continuous', overflow: 'hidden', backgroundColor: colors.imageBg },
  cta: {
    alignSelf: 'flex-start',
    marginTop: 2,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    height: 42,
    paddingHorizontal: 16,
    borderRadius: 11,
    borderCurve: 'continuous',
    backgroundColor: '#fff',
  },
  ctaText: { fontSize: 13.5, fontWeight: '800', color: colors.text },
});
