import { keepPreviousData, useQuery } from '@tanstack/react-query';
import * as Crypto from 'expo-crypto';
import { useEffect, useRef, useState } from 'react';

import axios from '@/api/client';

/** A suggestion for what was typed (Google Places, through the API). */
export type AddressSuggestion = {
  placeId: string;
  /** Full text, e.g. "Rue des Jardins, Cocody, Abidjan, Côte d'Ivoire". */
  description: string;
  /** Usually the street or place name. */
  mainText: string | null;
  /** Usually "area, city, country". */
  secondaryText: string | null;
};

/**
 * An address mapped to the form fields by the API: `city` is the commune (Cocody, Yopougon, Bouaké...), `state` the
 * city / region above it. Any field may be null.
 */
export type ResolvedAddress = {
  formattedAddress: string;
  street: string | null;
  city: string | null;
  state: string | null;
  country: string | null;
  countryCode: string | null;
  postalCode: string | null;
  placeId: string | null;
  lat: number;
  lng: number;
};

export const AUTOCOMPLETE_MIN_LENGTH = 3;
export const AUTOCOMPLETE_MAX_LENGTH = 200;
/** Wait after the last keystroke before searching (as on the storefront). */
const AUTOCOMPLETE_DEBOUNCE_MS = 500;

/**
 * GET /api/address/autocomplete. `sessionToken` groups one search's keystrokes (and the place lookup that ends it) so
 * Google bills a single session; `lat`/`lng` rank nearby addresses first.
 * Errors: invalid_input / invalid_coordinates (400), too_many_requests (429), address_lookup_failed (502).
 */
export const autocompleteAddress = async (
  params: { input: string; sessionToken?: string; lat?: number; lng?: number },
  signal?: AbortSignal,
) => (await axios.get<{ suggestions: AddressSuggestion[] }>('/address/autocomplete', { params, signal })).data?.suggestions ?? [];

/** GET /api/address/place/{placeId}: the full address of a picked suggestion, mapped to the form fields. */
export const getPlaceAddress = async (placeId: string, sessionToken?: string) =>
  (await axios.get<{ address: ResolvedAddress }>(`/address/place/${encodeURIComponent(placeId)}`, { params: { sessionToken } })).data.address;

/**
 * GET /api/address/reverse: the address at a position (the device's location).
 * Errors: invalid_coordinates (400), address_not_found (404), too_many_requests (429), address_lookup_failed (502).
 */
export const reverseGeocode = async (lat: number, lng: number) =>
  (await axios.get<{ address: ResolvedAddress }>('/address/reverse', { params: { lat, lng } })).data.address;

/** Error code of a rejected address call (the client rejects with the API body). */
export const addressErrorCode = (error: unknown): string | undefined =>
  error && typeof error === 'object' ? (error as { error?: string }).error : undefined;

/**
 * Debounced suggestions for what the customer typed. `sessionToken()` is the current billing session; call
 * `endSession()` once a suggestion is picked so the next search starts a new one.
 */
export function useAddressAutocomplete(input: string, near?: { lat?: number; lng?: number }) {
  const [debounced, setDebounced] = useState(input);
  const session = useRef<string | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(input), AUTOCOMPLETE_DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [input]);

  const term = debounced.trim();
  const hasNear = typeof near?.lat === 'number' && typeof near?.lng === 'number';
  const sessionToken = () => (session.current ??= Crypto.randomUUID());

  const query = useQuery({
    queryKey: ['address-autocomplete', term, hasNear ? near?.lat : null, hasNear ? near?.lng : null],
    queryFn: ({ signal }) =>
      autocompleteAddress({ input: term, sessionToken: sessionToken(), ...(hasNear ? { lat: near?.lat, lng: near?.lng } : {}) }, signal),
    enabled: term.length >= AUTOCOMPLETE_MIN_LENGTH && term.length <= AUTOCOMPLETE_MAX_LENGTH,
    staleTime: 5 * 60 * 1000,
    retry: false,
    // Keep the previous list on screen while the next keystroke loads.
    placeholderData: keepPreviousData,
  });

  return {
    ...query,
    /** Waiting for the debounce or the request. */
    pending: input.trim() !== term || query.isFetching,
    sessionToken,
    endSession: () => {
      session.current = null;
    },
  };
}
