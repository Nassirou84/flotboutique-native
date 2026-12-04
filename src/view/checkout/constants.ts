import type { ComponentProps } from 'react';
import type { Ionicons } from '@expo/vector-icons';

import type { CheckoutPaymentMethod } from '@/api/payment/paystack';
import type { ShippingAddress } from '@/types/user';

export type IconName = ComponentProps<typeof Ionicons>['name'];

export type CheckoutStep = 1 | 2 | 3;

export const CHECKOUT_STEPS: { step: CheckoutStep; label: string }[] = [
  { step: 1, label: 'Livraison' },
  { step: 2, label: 'Paiement' },
  { step: 3, label: 'Confirmation' },
];

/** Mirrors the API's `EXPRESS_SHIPPING_COST`; the API recomputes the real total on its side. */
export const EXPRESS_SHIPPING_COST = 10_000;

export const SHIPPING_OPTIONS: {
  id: ShippingAddress['shippingOption'];
  title: string;
  delay: string;
  price: number;
  icon: IconName;
}[] = [
  { id: 'free', title: 'Livraison standard', delay: '3 semaines', price: 0, icon: 'cube-outline' },
  { id: 'express', title: 'Livraison express', delay: '2 semaines', price: EXPRESS_SHIPPING_COST, icon: 'flash-outline' },
];

// Paystack's own page collects the card or the wallet (Wave, Orange, MTN...) and the phone number.
export const PAYMENT_METHODS: {
  id: CheckoutPaymentMethod;
  title: string;
  description: string;
  icon: IconName;
}[] = [
  { id: 'card', title: 'Carte bancaire', description: 'Visa, Mastercard. Paiement sécurisé par Paystack.', icon: 'card-outline' },
  { id: 'mobile_money', title: 'Mobile Money', description: 'Wave, Orange Money, MTN... Saisi sur la page Paystack.', icon: 'phone-portrait-outline' },
];

const PAYMENT_TITLES: Record<string, string> = {
  card: 'Carte bancaire',
  credit_card: 'Carte bancaire',
  saved_card: 'Carte enregistrée',
  mobile_money: 'Mobile Money',
  'wave-money': 'Wave',
  cod: 'Paiement à la livraison',
  store_credit: 'Avoir',
};

/** Label of a payment method id, from the checkout or from an order's payment. */
export const paymentMethodTitle = (id: string) => PAYMENT_TITLES[id] ?? id;

export type AddressErrors = Partial<Record<keyof ShippingAddress, string>>;

export const EMPTY_ADDRESS: ShippingAddress = {
  fullName: '',
  email: '',
  phone: '',
  street: '',
  suite: '',
  city: '',
  state: '',
  country: '',
  shippingOption: 'free',
};

/** The API answers with translation keys; the web app translates them, here they are mapped by hand. */
const PROMO_ERRORS: Record<string, string> = {
  promo_code_not_applicable: 'Ce code promo ne peut pas être appliqué à votre panier.',
  to_use_promo_code_you_must_be_logged_in: 'Connectez-vous pour utiliser un code promo.',
  invalid_promo_code: 'Code promo invalide.',
};

export const promoErrorMessage = (key: string) => PROMO_ERRORS[key] ?? 'Code promo invalide.';

/** Checkout and payment refusals (initialize / verify), mapped from the API's codes. */
export const CHECKOUT_ERRORS: Record<string, string> = {
  size_required: 'Certains articles de votre panier nécessitent une taille. Choisissez-en une pour passer à la caisse.',
  basket_not_found: 'Votre panier a expiré. Ajoutez à nouveau vos articles.',
  too_many_payment_attempts: 'Trop de tentatives de paiement. Veuillez patienter une minute et réessayer.',
  checkout_email_invalid:
    "L'adresse email de votre compte n'est pas valide, le paiement ne peut donc pas démarrer. Veuillez contacter le support pour la corriger.",
  checkout_email_required: "Votre compte n'a pas d'adresse email, le paiement ne peut donc pas démarrer. Veuillez contacter le support.",
  email_missing: "Votre compte n'a pas d'adresse email, le paiement ne peut donc pas démarrer. Veuillez contacter le support.",
  paystack_initialization_failed: 'Impossible de démarrer le paiement. Veuillez réessayer.',
  checkout_in_progress: 'Un paiement est déjà en cours pour cette commande. Patientez quelques secondes.',
  card_charge_declined: "Votre paiement n'a pas pu aboutir avec ce moyen de paiement. Veuillez en choisir un autre.",
  card_requires_hosted_checkout: "Cette carte demande une vérification. Choisissez « Carte bancaire » pour la saisir sur la page Paystack.",
  payment_method_not_found: "Cette carte n'est plus enregistrée. Choisissez un autre moyen de paiement.",
  payment_method_not_chargeable: "Cette carte ne peut plus être débitée. Choisissez un autre moyen de paiement.",
  order_already_paid: 'Cette commande est déjà payée.',
  idempotency_key_conflict: 'Votre panier a changé pendant le paiement. Réessayez.',
};

export const PAYMENT_CANCELLED = 'Le paiement a été annulé.';
export const PAYMENT_CONFIRMATION_DELAYED =
  "Votre paiement a bien été effectué, mais la confirmation de votre commande prend plus de temps que d'habitude. Vous recevrez un e-mail de confirmation sous peu — inutile de payer à nouveau.";
export const PAYMENT_VERIFICATION_FAILED =
  "Nous n'avons pas pu vérifier votre paiement. Si vous avez été débité, veuillez contacter le support.";
