import { keepPreviousData, useQuery } from '@tanstack/react-query';

import axios from '@/api/client';
import type { ProductCondition } from '@/types/product';

/** A search keyword (a brand, for instance): searching it runs a catalogue search. */
export type KeySuggestion = { type: 'key'; key: string };

/** A product whose title matches: opens its page. coverImage is null without photos. */
export type ProductSuggestion = {
  type: 'product';
  title: string;
  slug: string;
  productCondition?: ProductCondition | null;
  coverImage?: string | null;
};

export type SearchSuggestion = KeySuggestion | ProductSuggestion;

export type SearchSuggestionsResponse = { query: string; suggestions: SearchSuggestion[] };

/** Suggestions start at this many characters, as on the storefront. */
export const SUGGESTIONS_MIN_LENGTH = 3;

/** GET /api/product/search-suggestions?q= : keywords and matching products while the customer types. */
export const useSearchSuggestions = (query: string) =>
  useQuery({
    queryKey: ['search-suggestions', query],
    queryFn: async ({ signal }) =>
      (await axios.get<SearchSuggestionsResponse>('/product/search-suggestions', { params: { q: query }, signal })).data,
    enabled: query.length >= SUGGESTIONS_MIN_LENGTH,
    // Keep the previous list on screen while the next one loads, instead of flashing empty.
    placeholderData: keepPreviousData,
    staleTime: 5 * 60 * 1000,
  });
