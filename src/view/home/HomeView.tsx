import { router } from 'expo-router';
import { RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useQueryClient } from '@tanstack/react-query';

import { useCollections, useLiveDeals } from '@/api/catalog/collections';
import { HomeHeader } from '@/components/HomeHeader';
import { WhyFlot } from '@/components/WhyFlot';
import { usePullToRefresh } from '@/hooks/use-pull-to-refresh';
import { colors } from '@/theme/colors';
import { CollectionCard } from '@/view/collections';

import {
  DiscoverBrands,
  DiscoverCategories,
  DiscoverProductRow,
  GiftIdeas,
  WaysToShop,
  openCatalogue,
  useDiscoverProducts,
  useOverviewFacets,
} from './discover';
import { HomeDeals } from './HomeDeals';
import { HomeHero } from './HomeHero';
import { HomeSearchBox } from './HomeSearchBox';
import { HomeSection } from './HomeSection';
import { goToFilters, goToSearch } from './navigation';

const MAX_COLLECTIONS = 3;
const MAX_DEALS = 3;

// The same filter objects on every render, so the queries keep their keys.
const ON_DEAL = { onDeal: true };
const NEW_ARRIVALS = { newArrivals: true };
const SELLER_CHOICE = { sellerChoice: true };

/** The home screen: the storefront's Discover page, block by block. */
export function HomeView() {
  const queryClient = useQueryClient();
  const overview = useOverviewFacets();
  const facets = overview.data?.facets ?? [];
  const loadingFacets = overview.isLoading;

  const deals = useLiveDeals();
  const collections = useCollections();
  const onDeal = useDiscoverProducts(ON_DEAL);
  const newArrivals = useDiscoverProducts(NEW_ARRIVALS);
  const sellerChoice = useDiscoverProducts(SELLER_CHOICE);

  // Everything on this screen: counts, rows, deals, collections, categories, budgets.
  const { refreshing, refresh } = usePullToRefresh(() =>
    Promise.all([
      queryClient.refetchQueries({ queryKey: ['SEARCH_FACETS'], type: 'active' }),
      queryClient.refetchQueries({ queryKey: ['DISCOVER_PRODUCTS'], type: 'active' }),
      queryClient.refetchQueries({ queryKey: ['GET_CATEGORY_ALL'], type: 'active' }),
      deals.refetch(),
      collections.refetch(),
    ]),
  );

  const liveDeals = (deals.data ?? []).slice(0, MAX_DEALS);
  const allCollections = collections.data ?? [];

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={colors.primary} colors={[colors.primary]} />
        }>
        <View style={styles.pad}>
          <HomeHeader />
        </View>
        <HomeSearchBox onOpenSearch={() => goToSearch()} onOpenFilters={() => goToFilters()} />
        <HomeHero />

        <HomeSection
          title="Découvrir"
          subtitle="Trouvez vos produits par ce qui compte pour vous : livraison rapide, garantie, état, catégorie ou marque.">
          <WaysToShop facets={facets} loading={loadingFacets} />
        </HomeSection>

        <HomeSection title="Idées cadeaux" subtitle="Trouvez un cadeau selon votre budget, ou selon la personne.">
          <GiftIdeas facets={facets} loading={loadingFacets} />
        </HomeSection>

        {liveDeals.length > 0 || onDeal.isLoading || onDeal.data?.length ? (
          <HomeSection
            title="Bons plans"
            subtitle="Des prix réduits, pour une durée limitée."
            action={{ label: 'Tout voir', icon: 'chevron-forward', onPress: () => router.push('/offres') }}>
            <HomeDeals deals={liveDeals} />
            <DiscoverProductRow
              heading="En promotion maintenant"
              text="Tous les produits à prix réduit aujourd'hui."
              products={onDeal.data}
              isLoading={onDeal.isLoading}
            />
          </HomeSection>
        ) : null}

        <HomeSection
          title="Catégories"
          subtitle="Toutes les catégories, et ce qu'elles contiennent."
          action={{ label: 'Tous les produits', icon: 'chevron-forward', onPress: () => openCatalogue() }}>
          <DiscoverCategories facets={facets} loading={loadingFacets} />
        </HomeSection>

        {allCollections.length > 0 ? (
          <HomeSection
            title="Nos collections"
            subtitle="Des sélections de produits choisis par notre équipe."
            action={
              allCollections.length > MAX_COLLECTIONS
                ? { label: 'Tout voir', icon: 'chevron-forward', onPress: () => router.push('/collections') }
                : undefined
            }>
            <View style={styles.stack}>
              {allCollections.slice(0, MAX_COLLECTIONS).map((collection) => (
                <CollectionCard key={collection.id} collection={collection} wide />
              ))}
            </View>
          </HomeSection>
        ) : null}

        {newArrivals.isLoading || newArrivals.data?.length ? (
          <HomeSection
            title="Nouveautés"
            subtitle="Les derniers produits arrivés en boutique."
            action={{ label: 'Tout voir', icon: 'chevron-forward', onPress: () => openCatalogue({ flags: ['newArrivals'] }) }}>
            <DiscoverProductRow products={newArrivals.data} isLoading={newArrivals.isLoading} />
          </HomeSection>
        ) : null}

        {facets.some((f) => f.name === 'brand') ? (
          <HomeSection title="Marques" subtitle="Achetez une marque en qui vous avez confiance.">
            <DiscoverBrands facets={facets} />
          </HomeSection>
        ) : null}

        {sellerChoice.isLoading || sellerChoice.data?.length ? (
          <HomeSection
            title="Coups de cœur"
            subtitle="Les produits que notre équipe recommande."
            action={{ label: 'Tout voir', icon: 'chevron-forward', onPress: () => openCatalogue({ tag: 'sellerChoice' }) }}>
            <DiscoverProductRow products={sellerChoice.data} isLoading={sellerChoice.isLoading} />
          </HomeSection>
        ) : null}

        <View style={styles.pad}>
          <WhyFlot />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  content: { paddingTop: 8, paddingBottom: 28, gap: 26 },
  pad: { paddingHorizontal: 16 },
  stack: { gap: 10 },
});
