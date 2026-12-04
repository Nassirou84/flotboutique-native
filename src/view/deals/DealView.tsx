import { useLocalSearchParams } from 'expo-router';
import { useEffect } from 'react';

import { trackDealClick, useDeal } from '@/api/catalog/collections';
import { CampaignBanner } from '@/components/CampaignBanner';
import { ProductGridScreen } from '@/components/ProductGridScreen';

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
      header={
        deal ? (
          <CampaignBanner title={deal.title} description={deal.description} imageUrl={deal.imageUrl} color={deal.color} endsAt={deal.endsAt} count={deal.productCount} />
        ) : null
      }
    />
  );
}
