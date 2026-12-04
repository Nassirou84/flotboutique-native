import { Image } from 'expo-image';
import { StyleSheet, Text, View } from 'react-native';

import type { CollectionSummary } from '@/api/catalog/collections';
import { resolveImage } from '@/data/products';
import { colors } from '@/theme/colors';

/** Top of a collection screen: its icon, name, product count and full description, on its color. */
export function CollectionHeader({ collection }: { collection: CollectionSummary }) {
  const icon = resolveImage(collection.imageUrl ?? undefined);
  return (
    <View style={[styles.header, { backgroundColor: collection.color || colors.primary }]}>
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
  header: { gap: 12, marginHorizontal: 12, marginVertical: 8, padding: 16, borderRadius: 16 },
  top: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  icon: {
    width: 56,
    height: 56,
    borderRadius: 14,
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
