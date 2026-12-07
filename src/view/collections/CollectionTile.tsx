import { Image } from 'expo-image';
import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { CollectionSummary } from '@/api/catalog/collections';
import { resolveImage } from '@/data/products';
import { colors } from '@/theme/colors';

/** A compact tile for the two-column grid below the spotlight: fast to scan, not meant to carry much detail. */
export function CollectionTile({ collection }: { collection: CollectionSummary }) {
  const icon = resolveImage(collection.imageUrl ?? undefined);

  return (
    <Pressable
      onPress={() => router.push({ pathname: '/collection/[id]', params: { id: String(collection.id) } })}
      style={({ pressed }) => [styles.card, { backgroundColor: collection.color || colors.primary }, pressed && styles.pressed]}
      accessibilityRole="button"
      accessibilityLabel={collection.title}>
      {icon ? (
        <View style={styles.icon}>
          <Image source={{ uri: icon }} style={styles.iconImage} contentFit="contain" />
        </View>
      ) : null}
      <Text style={styles.title} numberOfLines={2}>
        {collection.title}
      </Text>
      <Text style={styles.count}>
        {collection.productCount} produit{collection.productCount > 1 ? 's' : ''}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    minHeight: 132,
    borderRadius: 16,
    borderCurve: 'continuous',
    padding: 14,
    justifyContent: 'flex-end',
    gap: 3,
    shadowColor: '#0F172A',
    shadowOpacity: 0.12,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 5 },
    elevation: 3,
  },
  pressed: { opacity: 0.92 },
  icon: {
    position: 'absolute',
    top: 12,
    left: 12,
    width: 34,
    height: 34,
    borderRadius: 10,
    borderCurve: 'continuous',
    padding: 6,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  iconImage: { width: '100%', height: '100%' },
  title: { fontSize: 14.5, fontWeight: '800', color: colors.surface },
  count: { fontSize: 11.5, fontWeight: '600', color: colors.surface, opacity: 0.85 },
});
