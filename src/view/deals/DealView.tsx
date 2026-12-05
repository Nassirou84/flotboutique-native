import { useLocalSearchParams } from 'expo-router';
import { useEffect } from 'react';

import { trackDealClick, useDeal } from '@/api/catalog/collections';
import { ProductGridScreen } from '@/components/ProductGridScreen';

import { DealOfferBanner } from './DealOfferBanner';

export function DealView() {
  const { slug = '' } = useLocalSearchParams<{ slug: string }>();
  const { data: deal, isLoading } = useDeal(slug);

  useEffect(() => {
    if (slug) trackDealClick(slug);
  }, [slug]);

  return (
    <ProductGridScreen
      title={deal?.title ?? 'Offre'}
      filters={{ onDeal: true, deal: slug, sort: 'relevance' }}
      emptyText={!isLoading && deal === null ? 'Cette offre est terminée.' : 'Aucun produit dans cette offre pour le moment.'}
      header={deal ? <DealOfferBanner deal={deal} /> : null}
    />
  );
}
