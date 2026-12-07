import { useInfiniteQuery } from '@tanstack/react-query';

import axios from '@/api/client';

export type ProductRating = {
  uid: string;
  /** 1–5 */
  rate: number;
  content: string | null;
  /** Tag keys, e.g. `great_quality` (see REVIEW_TAG_LABELS). */
  tags: string[];
  /** Public image URLs. */
  images: string[];
  createdAt: string | null;
  /** "First L.", or null when the reviewer has no name. */
  author: string | null;
};

export type ProductRatingsPage = { items: ProductRating[]; page: number; itemsPerPage: number; total: number; totalPages: number };

/** GET /api/products/{uid}/ratings — public, moderated ratings only, newest first. */
export const useGetProductRatings = (productUid?: string, itemsPerPage = 5) =>
  useInfiniteQuery({
    queryKey: ['product-ratings', productUid],
    queryFn: async ({ pageParam, signal }): Promise<ProductRatingsPage> =>
      (await axios.get(`/products/${encodeURIComponent(productUid as string)}/ratings`, { params: { page: pageParam, itemsPerPage }, signal })).data,
    initialPageParam: 1,
    getNextPageParam: (last) => (last.page < last.totalPages ? last.page + 1 : undefined),
    enabled: !!productUid,
    staleTime: 1000 * 60 * 5,
  });

export const RATING_LABELS: Record<number, string> = { 1: 'Très mauvais', 2: 'Mauvais', 3: 'Moyen', 4: 'Bon', 5: 'Excellent' };

export const POSITIVE_REVIEW_TAGS = [
  'great_quality', 'value_for_money', 'as_described', 'durable', 'easy_to_use',
  'good_design', 'accurate_size', 'well_packaged', 'fast_delivery', 'would_recommend',
] as const;

export const NEGATIVE_REVIEW_TAGS = [
  'poor_quality', 'not_as_described', 'wrong_size', 'damaged_on_arrival',
  'missing_parts', 'overpriced', 'poor_packaging', 'late_delivery',
] as const;

export const REVIEW_TAG_LABELS: Record<string, string> = {
  great_quality: 'Excellente qualité',
  value_for_money: 'Bon rapport qualité-prix',
  as_described: 'Conforme à la description',
  durable: 'Robuste',
  easy_to_use: 'Facile à utiliser',
  good_design: 'Beau design',
  accurate_size: 'Taille conforme',
  well_packaged: 'Bien emballé',
  fast_delivery: 'Livraison rapide',
  would_recommend: 'Je recommande',
  poor_quality: 'Mauvaise qualité',
  not_as_described: 'Non conforme à la description',
  wrong_size: 'Taille incorrecte',
  damaged_on_arrival: 'Abîmé à la livraison',
  missing_parts: 'Pièces manquantes',
  overpriced: 'Trop cher',
  poor_packaging: 'Emballage insuffisant',
  late_delivery: 'Livraison en retard',
};

export type CreateRatingPayload = { orderUid: string; productUid: string; rate: number; content?: string; tags?: string[] };

/** POST /api/ratings (multipart). One rating per product of an order; it goes live after moderation. */
export const createRating = async ({ orderUid, productUid, rate, content, tags = [] }: CreateRatingPayload) => {
  const form = new FormData();
  form.append('orderUid', orderUid);
  form.append('productUid', productUid);
  form.append('rate', String(rate));
  if (content) form.append('content', content);
  tags.forEach((tag) => form.append('tags[]', tag));
  return (await axios.post('/ratings', form, { headers: { 'Content-Type': 'multipart/form-data' } })).data;
};

export const RATING_ERRORS: Record<string, string> = {
  unauthenticated: 'Votre session a expiré. Veuillez vous reconnecter.',
  invalid_input: 'Veuillez choisir une note entre 1 et 5 étoiles.',
  content_too_long: 'Votre commentaire est trop long.',
  product_not_found: "Ce produit n'existe plus.",
  order_not_found: 'Commande introuvable.',
  not_purchased: "Vous ne pouvez noter que les produits d'une commande payée et non annulée.",
  already_rated: 'Vous avez déjà noté ce produit pour cette commande.',
};
