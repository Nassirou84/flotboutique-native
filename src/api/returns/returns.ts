import { useQuery } from '@tanstack/react-query';

import axios from '@/api/client';

export type ReturnResolution = 'credit' | 'refund';

export type ReturnableItem = { id: number; title: string | null; quantity: number };

/** Items of an order that can still be returned, and whether store credit is offered (not for guest orders). */
export const useGetReturnableItems = (orderUid?: string) =>
  useQuery({
    queryKey: ['order-items-by-uid', orderUid],
    queryFn: async ({ signal }): Promise<{ items: ReturnableItem[]; acceptStoreCredit: boolean }> => {
      const { data } = await axios.get(`/orders/uid/${encodeURIComponent(orderUid as string)}/items`, { signal });
      return { items: data?.items ?? [], acceptStoreCredit: data?.acceptStoreCredit ?? true };
    },
    enabled: !!orderUid,
    retry: false,
  });

export type InitiateReturnPayload = {
  orderNumber: string;
  email: string;
  resolution: ReturnResolution;
  items: { itemId: number; quantity: number; reason: string }[];
  message?: string;
};

export type InitiateReturnResponse = {
  success: boolean;
  message: string;
  returnUid: string;
  status: string;
  email: string;
  refundType: ReturnResolution;
  items: { title: string; quantity: number; reason: string }[];
};

/** Rejects with `{ error: '<code>' }` (see RETURN_ERRORS). */
export const initiateReturn = async (payload: InitiateReturnPayload): Promise<InitiateReturnResponse> =>
  (await axios.post('/product-returns/initiate', payload)).data;

export const RETURN_REASONS = [
  "J'ai changé d'avis",
  'Mauvais article reçu',
  'Défectueux ou endommagé',
  'Non conforme à la description',
  'Arrivé trop tard',
  'Autre',
];

export const RETURN_ERRORS: Record<string, string> = {
  order_not_found: "Nous n'avons trouvé aucune commande correspondant à ce numéro.",
  only_delivered_orders_allowed: 'Un retour ne peut être demandé que pour une commande livrée.',
  order_not_delivered: 'Un retour ne peut être demandé que pour une commande livrée.',
  return_window_expired: 'Le délai de retour de 10 jours pour cette commande est dépassé.',
  email_mismatch: 'Cet e-mail ne correspond pas à celui de la commande.',
  invalid_resolution: 'Veuillez choisir une option de remboursement.',
  return_items_are_required: 'Veuillez sélectionner au moins un article à retourner.',
  invalid_return_quantity: 'Veuillez choisir une quantité valide pour chaque article sélectionné.',
  return_reason_is_required: 'Veuillez sélectionner un motif pour chaque article sélectionné.',
  return_quantity_exceeds_available: 'Vous avez demandé plus que la quantité disponible au retour.',
  rate_limit_exceeded: 'Trop de tentatives. Veuillez patienter un instant et réessayer.',
  store_credit_not_available_for_guest_order: "L'avoir n'est pas disponible pour une commande passée sans compte.",
};
