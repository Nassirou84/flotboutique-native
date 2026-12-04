import { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';

import type { CollectionSummary } from '@/api/catalog/collections';
import { colors } from '@/theme/colors';
import { CollectionCard } from '@/view/collections';

import { DiscoverProductRow, useDiscoverProducts } from './discover';

/** A collection on the home screen: its header, then its products in full, sliding sideways, all on its color. */
export function HomeCollection({ collection }: { collection: CollectionSummary }) {
  const filters = useMemo(() => ({ collection: collection.id }), [collection.id]);
  const products = useDiscoverProducts(filters);
  const color = collection.color || colors.primary;
  const hasProducts = products.isLoading || !!products.data?.length;

  return (
    <View style={[styles.block, { backgroundColor: color }]}>
      <CollectionCard collection={collection} wide preview={false} />
      {hasProducts ? (
        <View style={styles.products}>
          <DiscoverProductRow products={products.data} isLoading={products.isLoading} />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  block: { borderRadius: 16, overflow: 'hidden' },
  products: { paddingHorizontal: 16, paddingVertical: 12 },
});
