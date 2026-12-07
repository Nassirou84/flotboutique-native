import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { StyleSheet, Text, View } from 'react-native';

import type { CollectionSummary } from '@/api/catalog/collections';
import { resolveImage } from '@/data/products';
import { colors } from '@/theme/colors';

/** Top of a collection screen: its icon, name, product count and full description, on its own curated color. */
export function CollectionHeader({ collection }: { collection: CollectionSummary }) {
  const icon = resolveImage(collection.imageUrl ?? undefined);
  return (
    <View style={[styles.header, { backgroundColor: collection.color || colors.primary }]}>
      <View style={styles.glow} pointerEvents="none" />

      <View style={styles.badge}>
        <Ionicons name="sparkles" size={13} color="#2E1F4D" />
        <Text style={styles.badgeText}>Sélection Flot</Text>
      </View>

      <View style={styles.top}>
        {icon ? (
          <View style={styles.icon}>
            <Image source={{ uri: icon }} style={styles.iconImage} contentFit="contain" />
          </View>
        ) : null}
        <View style={styles.text}>
          <Text style={styles.title}>{collection.title}</Text>
          <Text style={styles.count}>
            {collection.productCount} produit{collection.productCount > 1 ? 's' : ''}
          </Text>
        </View>
      </View>
      {collection.description ? <Text style={styles.description}>{collection.description}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    gap: 12,
    margin: 12,
    padding: 18,
    borderRadius: 20,
    borderCurve: 'continuous',
    overflow: 'hidden',
    shadowColor: '#0F172A',
    shadowOpacity: 0.14,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 4,
  },
  glow: {
    ...StyleSheet.absoluteFill,
    experimental_backgroundImage: 'radial-gradient(circle at 92% -8%, rgba(212,175,106,0.4) 0%, transparent 55%)',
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
    width: 56,
    height: 56,
    borderRadius: 14,
    borderCurve: 'continuous',
    padding: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  iconImage: { width: '100%', height: '100%' },
  text: { flex: 1, gap: 2 },
  title: { fontSize: 22, fontWeight: '800', color: colors.surface },
  count: { fontSize: 13, fontWeight: '600', color: colors.surface, opacity: 0.9 },
  description: { fontSize: 14, lineHeight: 20, color: colors.surface, opacity: 0.95 },
});
