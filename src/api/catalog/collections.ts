import { useQuery } from '@tanstack/react-query';

import axios from '@/api/client';
import { searchProductsWithFallback } from '@/api/product/products';
import { coverPhotoUrl, resolveImage } from '@/data/products';

/** An active collection (GET /collections, /collections/{id}); its products come from the search engine. */
export interface CollectionSummary {
  id: number;
  title: string;
  description: string | null;
  imageUrl: string | null;
  color: string;
  productCount: number;
  displayOnHomePage?: boolean;
}

export const useCollections = () =>
  useQuery({
    queryKey: ['COLLECTIONS'],
    queryFn: async ({ signal }): Promise<CollectionSummary[]> => (await axios.get('/collections', { signal })).data.member ?? [],
    staleTime: 60_000,
  });

const PREVIEW_COUNT = 3;

/** Photos of the first products of a collection: its own picture is usually an icon, these show what it holds. */
export const useCollectionPreview = (id: number, enabled = true) =>
  useQuery({
    queryKey: ['COLLECTION_PREVIEW', id],
    enabled: enabled && id > 0,
    staleTime: 5 * 60_000,
    queryFn: async ({ signal }): Promise<string[]> => {
      const page = await searchProductsWithFallback(1, { collection: id, itemsPerPage: PREVIEW_COUNT, sort: 'relevance' }, signal);
      return page.products.map((p) => resolveImage(coverPhotoUrl(p.photos))).filter((url): url is string => !!url);
    },
  });

/** The active collections the admin chose for the home screen, newest first. */
export const useHomePageCollections = () =>
  useQuery({
    queryKey: ['HOMEPAGE_COLLECTIONS'],
    queryFn: async ({ signal }): Promise<CollectionSummary[]> => (await axios.get('/collections/homepage', { signal })).data.member ?? [],
    staleTime: 60_000,
  });

/** The collection when active, null when unknown or inactive. */
export const useCollection = (id: number) =>
  useQuery({
    queryKey: ['COLLECTION', id],
    enabled: id > 0,
    staleTime: 60_000,
    queryFn: async ({ signal }): Promise<CollectionSummary | null> => {
      try {
        return (await axios.get(`/collections/${id}`, { signal })).data;
      } catch (error) {
        if ((error as { error?: string })?.error === 'collection_not_found') return null;
        throw error;
      }
    },
  });

/** Counts a view of the collection (one per visitor per 30 min). A statistic: never fails the screen. */
export const trackCollectionClick = (id: number) => {
  axios.post(`/collections/${id}/click`).catch(() => {});
};

/** A live deal campaign (GET /deals, /deals/{slug}). */
export interface DealCampaignSummary {
  id: number;
  title: string;
  slug: string;
  description: string | null;
  imageUrl: string | null;
  color: string;
  startsAt: string;
  endsAt: string;
  productCount: number;
}

export const useLiveDeals = () =>
  useQuery({
    queryKey: ['LIVE_DEALS'],
    queryFn: async ({ signal }): Promise<DealCampaignSummary[]> => (await axios.get('/deals', { signal })).data.member ?? [],
    staleTime: 60_000,
  });

/** The campaign when live, null when unknown or over. */
export const useDeal = (slug: string) =>
  useQuery({
    queryKey: ['DEAL', slug],
    enabled: !!slug,
    staleTime: 60_000,
    queryFn: async ({ signal }): Promise<DealCampaignSummary | null> => {
      try {
        return (await axios.get(`/deals/${encodeURIComponent(slug)}`, { signal })).data;
      } catch (error) {
        if ((error as { error?: string })?.error === 'deal_not_found') return null;
        throw error;
      }
    },
  });

export const trackDealClick = (slug: string) => {
  axios.post(`/deals/${encodeURIComponent(slug)}/click`).catch(() => {});
};
