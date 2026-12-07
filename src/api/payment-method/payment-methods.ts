import { useQuery } from '@tanstack/react-query';

import axios from '@/api/client';
import type { PaymentMethod } from '@/types/payment-method';

// Cards are saved only by Paystack, when the customer ticks "save my card" while paying: the app never
// handles card numbers. Mobile money carries no reusable token, so it is never saved.
// The last four digits and expiry are only returned to a TRUSTED device; elsewhere the API sends the brand.

export const paymentMethodsQueryKey = (userId: number) => ['GET_PAYMENT_METHODS', userId] as const;

type RawPaymentMethod = {
  id: number | string;
  methodType?: string | null;
  cardLast4?: string | null;
  cardBrand?: string | null;
  expiryMonth?: string | number | null;
  expiryYear?: string | number | null;
  isDefault?: boolean | null;
  createdAt?: string | null;
};

const expiryOf = (raw: RawPaymentMethod) =>
  raw.expiryMonth == null || raw.expiryYear == null
    ? null
    : `${String(raw.expiryMonth).padStart(2, '0')}/${String(raw.expiryYear).slice(-2)}`;

const listOf = (data: unknown): RawPaymentMethod[] => {
  if (Array.isArray(data)) return data;
  const envelope = data as { member?: unknown; 'hydra:member'?: unknown } | null;
  if (Array.isArray(envelope?.member)) return envelope.member;
  if (Array.isArray(envelope?.['hydra:member'])) return envelope['hydra:member'] as RawPaymentMethod[];
  return [];
};

export const getPaymentMethods = async (signal?: AbortSignal): Promise<PaymentMethod[]> =>
  listOf((await axios.get('/payment-methods', { signal })).data)
    // Mobile money rows saved before it was removed can no longer be charged.
    .filter((raw) => raw.methodType === 'card')
    .map((raw) => ({
      id: String(raw.id),
      method: 'card',
      cardBrand: raw.cardBrand ?? null,
      lastFourDigits: raw.cardLast4 ?? null,
      expiry: expiryOf(raw),
      isDefault: !!raw.isDefault,
      createdAt: raw.createdAt ?? null,
    }));

export const useGetPaymentMethods = (userId: number) =>
  useQuery({
    queryKey: paymentMethodsQueryKey(userId),
    enabled: !!userId,
    staleTime: 0,
    queryFn: ({ signal }) => getPaymentMethods(signal),
  });

/** The API unsets the previous default. */
export const setDefaultPaymentMethod = async (id: string): Promise<void> => {
  await axios.patch(`/payment-methods/${id}/default`);
};

export const deletePaymentMethod = async (id: string): Promise<void> => {
  await axios.delete(`/payment-methods/${id}`);
};

/** "Carte VISA •••• 4242", or "Carte VISA" when the device may not see the digits. */
export const cardLabel = (method: PaymentMethod) => {
  const brand = method.cardBrand ? method.cardBrand.toUpperCase() : 'bancaire';
  return method.lastFourDigits ? `Carte ${brand} •••• ${method.lastFourDigits}` : `Carte ${brand}`;
};

export const CARD_DETAILS_HIDDEN = "Les détails de la carte ne s'affichent que sur vos appareils de confiance.";
