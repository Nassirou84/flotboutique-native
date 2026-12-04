import { useLocalSearchParams } from 'expo-router';
import { useEffect } from 'react';

import { trackCollectionClick, useCollection } from '@/api/catalog/collections';
import { ProductGridScreen } from '@/components/ProductGridScreen';

import { CollectionHeader } from './CollectionHeader';

export function CollectionView() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const collectionId = Number(id) || 0;
  const { data: collection, isLoading } = useCollection(collectionId);

  useEffect(() => {
    if (collectionId) trackCollectionClick(collectionId);
  }, [collectionId]);

  return (
    <ProductGridScreen
      title={collection?.title ?? 'Collection'}
      filters={{ collection: collectionId, sort: 'relevance' }}
      emptyText={!isLoading && collection === null ? "Cette collection n'est plus disponible." : 'Aucun produit dans cette collection pour le moment.'}
      header={
        collection ? (
          <CollectionHeader collection={collection} />
        ) : null
      }
    />
  );
}
