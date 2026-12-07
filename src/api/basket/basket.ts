import { useMutation, useQuery } from '@tanstack/react-query';

import axios from '@/api/client';
import type { Basket, BasketItem } from '@/types/basket';
import type { ActualVariant } from '@/types/product';

/** A product often bought together with the one just added (POST /basket/add, signed-in users only). */
export interface RelatedItem {
  id: number;
  title: string | null;
  slug: string | null;
  uid: string | null;
  coverImage: string | null;
  actualPrice: number | null;
  relationType: string | null;
}

export type AddToBasketPayload = {
  productId: string | number;
  quantity: number;
  /** The product's variant object; the API matches it by title. */
  variant?: ActualVariant;
  /** Required for products sold by size; one of the product's sizeOptions. */
  size?: string;
  /** Added from the "often bought together" sheet. */
  isFromRelated?: boolean;
};

// --- Authenticated basket -------------------------------------------------------------------

export const getUserBasketQueryKey = (userId: number) => ['userBasket', userId];

export const useGetUserBasket = (userId: number) =>
  useQuery({
    queryKey: getUserBasketQueryKey(userId),
    queryFn: async ({ signal }) => {
      const response = await axios.get(`/customer/${userId}/baskets`, { signal });
      // The API answers a plain array ([basket], or [] before the first add); older versions wrapped it in `member`.
      const list: Basket[] = Array.isArray(response.data) ? response.data : (response.data?.member ?? []);
      // null, not undefined: React Query refuses undefined data.
      return list[0] ?? null;
    },
    enabled: !!userId,
    staleTime: 1000 * 60 * 5,
  });

// --- Guest basket (tracked server-side by session cookie) -----------------------------------

export const GUEST_BASKET_QUERY_KEY = ['guestBasket'];

export const getGuestBasket = async (signal?: AbortSignal) => (await axios.get('/guest/basket', { signal })).data;

export const useGetGuestBasket = () =>
  useQuery({ queryKey: GUEST_BASKET_QUERY_KEY, queryFn: ({ signal }) => getGuestBasket(signal) });

export const useMergeGuestBasket = () =>
  useMutation({ mutationFn: async () => (await axios.post('/basket/merge-guest-basket', {})).data });

// --- Mutations (work for both guests and signed-in users) -----------------------------------

type ApiResult = { success: boolean; message?: string };

const assertSuccess = (data: ApiResult, fallback: string) => {
  if (!data.success) throw new Error(data.message || fallback);
};

/** Rejects with the API body on errors, e.g. `{ success: false, error, code: 'size_required' | 'size_invalid' }`. */
export const useAddToBasket = () =>
  useMutation({
    mutationFn: async (data: AddToBasketPayload) => {
      const response = await axios.post('/basket/add', data);
      assertSuccess(response.data, "Impossible d'ajouter le produit au panier. Veuillez réessayer.");
      return {
        basketItem: response.data.basketItem as BasketItem,
        relatedItems: (Array.isArray(response.data.relatedItems) ? response.data.relatedItems : []) as RelatedItem[],
      };
    },
  });

/**
 * Sets the size of a basket line. When the basket already holds the same product and variant in that size, the
 * API merges the two lines and returns the surviving one, whose id may differ.
 */
export const updateBasketSize = async (basketItemId: number, size: string): Promise<BasketItem> => {
  const response = await axios.post(`/basket/update-size/${basketItemId}`, { size });
  if (!response.data.success) throw new Error(response.data.error || response.data.message || 'Impossible de mettre à jour la taille.');
  return response.data.basketItem as BasketItem;
};

export const useUpdateBasketQuantity = () =>
  useMutation({
    mutationFn: async (data: { basketItemId: number; quantity: number }) => {
      const response = await axios.post(`/basket/update-quantity/${data.basketItemId}`, { quantity: data.quantity });
      assertSuccess(response.data, 'Impossible de mettre à jour la quantité. Veuillez réessayer.');
      return response.data.newQuantity as number;
    },
  });

export const useRemoveFromBasket = () =>
  useMutation({
    mutationFn: async (data: { basketItemId: number }) => {
      const response = await axios.post(`/basket/remove/${data.basketItemId}`, {});
      assertSuccess(response.data, 'Impossible de supprimer le produit du panier. Veuillez réessayer.');
      return response.data.basketItem as BasketItem;
    },
  });

export const useClearBasket = () =>
  useMutation({
    mutationFn: async () => {
      const response = await axios.post('/basket/clear', {});
      assertSuccess(response.data, 'Impossible de vider le panier. Veuillez réessayer.');
      return response.data.basketItems as BasketItem[];
    },
  });

export const useMoveToBasket = () =>
  useMutation({
    mutationFn: async (data: { whishList: string | number; quantity: number; size?: string }) => {
      const response = await axios.post(`/basket/move-to-basket/${data.whishList}`, data);
      assertSuccess(response.data, 'Impossible de déplacer le produit vers le panier. Veuillez réessayer.');
      return response.data.newQuantity as number;
    },
  });
