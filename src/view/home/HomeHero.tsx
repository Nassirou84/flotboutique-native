import { router } from 'expo-router';
import { View } from 'react-native';

import type { DealCampaignSummary } from '@/api/catalog/collections';
import { resolveImage } from '@/data/products';
import { HeroCarousel, type HeroSlide } from '@/components/HeroCarousel';

import { goToCatalogue } from './navigation';

const SLIDES: HeroSlide[] = [
  {
    id: 'black-november',
    badge: 'OFFRE SPÉCIALE 3 ÉTATS',
    title: 'Black November Abidjan',
    subtitle: "Jusqu'à -45% sur MacBooks & iPhones...",
    cta: 'Découvrir la sélection',
    onPress: () => goToCatalogue(),
  },
  {
    id: 'neuf',
    badge: 'NEUF SCELLÉ',
    icon: 'shield-checkmark',
    title: 'Garantie 6 mois',
    subtitle: '6 mois de garantie sur tous les neufs',
    cta: 'Voir les neufs',
    onPress: () => goToCatalogue({ condition: 'neuf' }),
  },
  {
    id: 'recond',
    badge: 'RECONDITIONNÉ A+',
    icon: 'checkmark-done',
    title: 'Testé en 40 points',
    subtitle: 'Atelier Cocody, garantie 45 jours incluse',
    cta: 'Voir les reconditionnés',
    onPress: () => goToCatalogue({ condition: 'reconditionne' }),
  },
];

const dealSlide = (deal: DealCampaignSummary): HeroSlide => ({
  id: `deal-${deal.id}`,
  badge: 'OFFRE LIMITÉE',
  title: deal.title,
  subtitle: deal.description ?? '',
  endsAt: deal.endsAt,
  cta: `Voir les ${deal.productCount} produit${deal.productCount > 1 ? 's' : ''}`,
  image: resolveImage(deal.imageUrl ?? undefined) ?? undefined,
  color: deal.color || undefined,
  onPress: () => router.push({ pathname: '/offre/[slug]', params: { slug: deal.slug } }),
});

/** The live Bons plans as slides; the store's standing offers when none is live. */
export function HomeHero({ deals }: { deals: DealCampaignSummary[] }) {
  const slides = deals.length > 0 ? deals.map(dealSlide) : SLIDES;
  return (
    <View style={{ paddingHorizontal: 16 }}>
      <HeroCarousel slides={slides} />
    </View>
  );
}
