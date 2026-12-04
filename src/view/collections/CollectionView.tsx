import { useLocalSearchParams } from 'expo-router';
import { useEffect } from 'react';

import { trackCollectionClick, useCollection } from '@/api/catalog/collections';
import { CampaignBanner } from '@/components/CampaignBanner';
import { ProductGridScreen } from '@/components/ProductGridScreen';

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
          <CampaignBanner title={collection.title} description={collection.description} imageUrl={collection.imageUrl} color={collection.color} count={collection.productCount} />
        ) : null
      }
    />
  );
}
