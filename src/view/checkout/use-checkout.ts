import { useQueryClient } from '@tanstack/react-query';
import * as Crypto from 'expo-crypto';
import { router } from 'expo-router';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AppState } from 'react-native';

import { isDeviceBlockedError, type DeviceBlockedError } from '@/api/devices/devices';
import { checkPromoCode } from '@/api/order/check-promo-code';
import {
  abortPayment,
  initializePayment,
  isChargedOrder,
  verifyPayment,
  type CheckoutPaymentMethod,
  type OrderConfirmation,
} from '@/api/payment/paystack';
import { paymentMethodsQueryKey, useGetPaymentMethods } from '@/api/payment-method/payment-methods';
import { useAuth } from '@/auth/auth-provider';
import { useStoreCredit } from '@/hooks/use-store-credit';
import { useBasket } from '@/providers/basket-provider';
import { basketUnitPrice } from '@/utils/basket-price';
import { isMissingSize } from '@/utils/size';
import type { ShippingAddress, User } from '@/types/user';
import { getErrorMessage } from '@/utils/errors';
import { notifyError, notifySuccess } from '@/utils/notify';

import {
  CHECKOUT_ERRORS,
  EMPTY_ADDRESS,
  EXPRESS_SHIPPING_COST,
  PAYMENT_CANCELLED,
  PAYMENT_CONFIRMATION_DELAYED,
  PAYMENT_VERIFICATION_FAILED,
  promoErrorMessage,
  type AddressErrors,
  type CheckoutStep,
} from './constants';

const MAX_VERIFY_ATTEMPTS = 4;
const VERIFY_RETRY_DELAY_MS = 2000;
// While Paystack's page is open the payment is checked in the background, so the order is confirmed (and the page
// closed) even when Paystack does not redirect. The API allows 30 verifications per 10 minutes: at most 20 here
// leaves room for the final verification and its retries.
const POLL_FIRST_DELAY_MS = 10_000;
const POLL_INTERVAL_MS = 8_000;
const MAX_POLLS = 20;

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** A finalized order the confirmation screen can show (the API answers `success` with its details). */
const isConfirmed = (res: OrderConfirmation | null | undefined): res is OrderConfirmation =>
  !!res?.success && !!res.orderNumber;

const checkoutErrorCode = (error: unknown) =>
  error && typeof error === 'object' && typeof (error as { message?: unknown }).message === 'string'
    ? (error as { message: string }).message
    : null;

export type AppliedPromo = { code: string; discount: number };

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;


const addressFromUser = (user: User): Partial<ShippingAddress> => {
  const saved = user.addresses?.find((a) => a.isDefault) ?? user.addresses?.[0];
  return {
    fullName: [user.firstName, user.lastName].filter(Boolean).join(' '),
    email: user.email,
    phone: user.phone ?? '',
    street: saved?.street ?? user.street ?? '',
    suite: saved?.suite ?? '',
    city: saved?.city ?? user.city ?? '',
    state: saved?.state ?? user.state ?? '',
    lat: saved?.lat,
    lng: saved?.lng,
  };
};

const validate = (a: ShippingAddress): AddressErrors => {
  const errors: AddressErrors = {};
  if (!a.fullName.trim()) errors.fullName = 'Saisissez votre nom complet.';
  if (!a.email.trim()) errors.email = 'Saisissez votre adresse email.';
  else if (!EMAIL_PATTERN.test(a.email.trim())) errors.email = 'Adresse email invalide.';
  if (!a.phone.trim()) errors.phone = 'Saisissez votre numéro de téléphone.';
  if (!a.street.trim()) errors.street = 'Saisissez votre adresse.';
  // As the API and the storefront: `city` is the commune, `state` the city.
  if (!a.city.trim()) errors.city = 'Saisissez votre commune.';
  if (!a.state.trim()) errors.state = 'Saisissez votre ville.';
  return errors;
};

export function useCheckout() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const { basket, items, clearBasket } = useBasket();
  const { data: savedCards = [] } = useGetPaymentMethods(user?.id ?? 0);

  const [step, setStep] = useState<CheckoutStep>(1);
  const [address, setAddress] = useState<ShippingAddress>(EMPTY_ADDRESS);
  const [errors, setErrors] = useState<AddressErrors>({});
  const [paymentMethod, setPaymentMethodState] = useState<CheckoutPaymentMethod>('card');
  const [savedCardId, setSavedCardId] = useState<string | null>(null);
  const [saveCard, setSaveCard] = useState(false);
  const [placing, setPlacing] = useState(false);
  const [paystackUrl, setPaystackUrl] = useState<string | null>(null);
  const [deviceBlock, setDeviceBlock] = useState<DeviceBlockedError | null>(null);
  // One key per checkout attempt, kept across retries: the API resumes the same order instead of charging again.
  const idempotencyKey = useRef<string | null>(null);
  const pendingPayment = useRef<{ reference: string; orderUid: string } | null>(null);
  const preselectedCard = useRef(false);
  const [promo, setPromo] = useState<AppliedPromo | null>(null);
  const [promoError, setPromoError] = useState('');
  const [checkingPromo, setCheckingPromo] = useState(false);
  const [confirmation, setConfirmation] = useState<OrderConfirmation | null>(null);
  const prefilled = useRef(false);

  // Fill the form from the account once, without overwriting what was already typed.
  useEffect(() => {
    if (!user || prefilled.current) return;
    prefilled.current = true;
    const fromUser = addressFromUser(user);
    setAddress((prev) => {
      const next = { ...prev };
      for (const [key, value] of Object.entries(fromUser) as [keyof ShippingAddress, string][]) {
        if (!prev[key] && value) (next[key] as string) = value;
      }
      return next;
    });
  }, [user]);

  // Pay with the default saved card unless the customer picks something else.
  useEffect(() => {
    if (preselectedCard.current || savedCards.length === 0) return;
    preselectedCard.current = true;
    const preferred = savedCards.find((c) => c.isDefault);
    if (preferred) setSavedCardId(preferred.id);
  }, [savedCards]);

  const totalsBeforeCredit = useMemo(() => {
    const subtotal = items.reduce((sum, item) => sum + basketUnitPrice(item) * item.quantity, 0);
    const discount = Math.min(promo?.discount ?? 0, subtotal);
    const shipping = address.shippingOption === 'express' ? EXPRESS_SHIPPING_COST : 0;
    return { subtotal, discount, shipping, total: Math.max(0, subtotal - discount + shipping) };
  }, [items, promo, address.shippingOption]);

  // The API applies the customer's store credit to the order on its own; show what it covers.
  const credit = useStoreCredit(totalsBeforeCredit.total);
  const totals = useMemo(
    () => ({ ...totalsBeforeCredit, credit: credit.applied, toPay: credit.toPay }),
    [totalsBeforeCredit, credit.applied, credit.toPay],
  );

  const setPaymentMethod = useCallback((method: CheckoutPaymentMethod) => {
    setSavedCardId(null);
    setPaymentMethodState(method);
  }, []);

  const selectSavedCard = useCallback((id: string) => {
    setSavedCardId(id);
    setPaymentMethodState('card');
  }, []);

  /** Several fields at once (an address suggestion or the device's position fills street, commune, city...). */
  const patchAddress = useCallback((patch: Partial<ShippingAddress>) => setAddress((prev) => ({ ...prev, ...patch })), []);

  const updateAddress = useCallback(<K extends keyof ShippingAddress>(key: K, value: ShippingAddress[K]) => {
    setAddress((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => (prev[key] ? { ...prev, [key]: undefined } : prev));
  }, []);

  const applyPromo = useCallback(
    async (rawCode: string) => {
      const code = rawCode.trim().toUpperCase();
      if (!code) {
        setPromoError('Saisissez un code promo.');
        return;
      }
      if (!user) {
        setPromoError(promoErrorMessage('to_use_promo_code_you_must_be_logged_in'));
        return;
      }
      setCheckingPromo(true);
      setPromoError('');
      try {
        const result = await checkPromoCode(code);
        if (!result.success) throw new Error('invalid_promo_code');
        setPromo({ code, discount: result.discountedAmount });
      } catch (error) {
        setPromo(null);
        setPromoError(promoErrorMessage(getErrorMessage(error, 'invalid_promo_code')));
      } finally {
        setCheckingPromo(false);
      }
    },
    [user],
  );

  const removePromo = useCallback(() => {
    setPromo(null);
    setPromoError('');
  }, []);

  const showConfirmation = useCallback(
    (result: OrderConfirmation) => {
      setConfirmation(result);
      idempotencyKey.current = null;
      clearBasket().catch(() => {});
      if (user) {
        // The store credit and, with "save my card", the saved cards changed.
        queryClient.invalidateQueries({ queryKey: ['GET_ORDER_SUMMARY', user.id] });
        queryClient.invalidateQueries({ queryKey: paymentMethodsQueryKey(user.id) });
      }
    },
    [clearBasket, queryClient, user],
  );

  /** Verify with the API, retrying a few times: Paystack may take a moment to settle the transaction. */
  const verifyAndConfirm = useCallback(
    async (reference: string) => {
      for (let attempt = 1; attempt <= MAX_VERIFY_ATTEMPTS; attempt++) {
        try {
          const result = await verifyPayment(reference);
          if (isConfirmed(result)) {
            showConfirmation(result);
          } else {
            notifyError(PAYMENT_VERIFICATION_FAILED, 'Paiement');
          }
          return;
        } catch {
          if (attempt < MAX_VERIFY_ATTEMPTS) await wait(VERIFY_RETRY_DELAY_MS * attempt);
        }
      }
      notifyError(PAYMENT_CONFIRMATION_DELAYED, 'Paiement reçu');
    },
    [showConfirmation],
  );

  const submit = useCallback(async () => {
    if (!basket?.uid || items.length === 0) {
      notifyError('Votre panier est vide.');
      return;
    }
    if (items.some(isMissingSize)) {
      notifyError(CHECKOUT_ERRORS.size_required, 'Taille requise');
      return;
    }
    if (placing) return;
    idempotencyKey.current ??= Crypto.randomUUID();
    setPlacing(true);
    try {
      const res = await initializePayment({
        shippingAddress: {
          ...address,
          fullName: address.fullName.trim(),
          email: address.email.trim(),
          phone: address.phone.trim(),
          street: address.street.trim(),
          suite: address.suite?.trim(),
          city: address.city.trim(),
          state: address.state.trim(),
        },
        basketUid: basket.uid,
        paymentMethod,
        savedPaymentMethodId: savedCardId,
        saveCard: paymentMethod === 'card' && !savedCardId && !!user ? saveCard : false,
        promoCode: promo?.code,
        idempotencyKey: idempotencyKey.current,
      });

      // Saved card charged at once, or order fully covered by store credit.
      if (isChargedOrder(res)) {
        if (isConfirmed(res)) showConfirmation(res);
        else {
          idempotencyKey.current = null;
          clearBasket().catch(() => {});
          notifyError(PAYMENT_CONFIRMATION_DELAYED, 'Paiement reçu');
        }
        setPlacing(false);
        return;
      }

      if (!('authorization_url' in res) || !res.authorization_url) {
        notifyError(
          savedCardId ? CHECKOUT_ERRORS.card_charge_declined : CHECKOUT_ERRORS.paystack_initialization_failed,
          'Paiement impossible',
        );
        if (savedCardId) setStep(2);
        setPlacing(false);
        return;
      }

      pendingPayment.current = { reference: res.reference, orderUid: res.order_uid };
      // `placing` stays on while Paystack's page is open; the modal callbacks turn it off.
      setPaystackUrl(res.authorization_url);
    } catch (error) {
      setPlacing(false);
      if (isDeviceBlockedError(error)) {
        setDeviceBlock(error);
        return;
      }
      const code = checkoutErrorCode(error);
      if (code === 'card_charge_declined' || code === 'payment_method_not_found' || code === 'payment_method_not_chargeable') {
        setStep(2);
      }
      notifyError(
        (code && CHECKOUT_ERRORS[code]) ?? getErrorMessage(error, 'Une erreur inattendue est survenue.'),
        'Paiement impossible',
      );
    }
  }, [address, basket, clearBasket, items, paymentMethod, placing, promo, saveCard, savedCardId, showConfirmation, user]);

  // Background check while Paystack's page is open: as soon as the API reports the payment settled, close the page
  // and show the confirmation. Pending payments are left untouched by the API, so checking early is harmless.
  useEffect(() => {
    const reference = paystackUrl ? pendingPayment.current?.reference : undefined;
    if (!reference) return;
    let stopped = false;
    let inFlight = false;
    let polls = 0;
    let timer: ReturnType<typeof setTimeout> | undefined;

    const tick = async () => {
      if (stopped || inFlight || polls >= MAX_POLLS) return;
      clearTimeout(timer);
      inFlight = true;
      polls++;
      const result = await verifyPayment(reference).catch(() => null);
      inFlight = false;
      if (stopped) return;
      if (isConfirmed(result)) {
        stopped = true;
        pendingPayment.current = null;
        setPaystackUrl(null);
        showConfirmation(result);
        setPlacing(false);
        return;
      }
      if (polls < MAX_POLLS) timer = setTimeout(tick, POLL_INTERVAL_MS);
    };

    timer = setTimeout(tick, POLL_FIRST_DELAY_MS);
    // Back from a mobile money app (Wave, Orange Money...): check right away.
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') void tick();
    });
    return () => {
      stopped = true;
      clearTimeout(timer);
      subscription.remove();
    };
  }, [paystackUrl, showConfirmation]);

  /** Paystack redirected to its callback: confirm with the API. */
  const onPaystackCompleted = useCallback(
    async (reference: string | null) => {
      const pending = pendingPayment.current;
      pendingPayment.current = null;
      setPaystackUrl(null);
      await verifyAndConfirm(reference ?? pending?.reference ?? '');
      setPlacing(false);
    },
    [verifyAndConfirm],
  );

  /**
   * Paystack's page was cancelled or closed. A mobile money approval may still have gone through, so check
   * once before cleaning up; the API never removes a paid order.
   */
  const onPaystackClosed = useCallback(async () => {
    const pending = pendingPayment.current;
    pendingPayment.current = null;
    setPaystackUrl(null);
    if (pending) {
      const paid = await verifyPayment(pending.reference).catch(() => null);
      if (isConfirmed(paid)) {
        showConfirmation(paid);
        setPlacing(false);
        return;
      }
      abortPayment(pending.reference, pending.orderUid).catch(() => {});
    }
    setPlacing(false);
    notifySuccess(PAYMENT_CANCELLED);
  }, [showConfirmation]);

  const next = useCallback(() => {
    if (step === 1) {
      const found = validate(address);
      setErrors(found);
      if (Object.keys(found).length > 0) {
        notifyError('Veuillez remplir tous les champs obligatoires.');
        return;
      }
      setStep(2);
    } else if (step === 2) {
      setStep(3);
    } else {
      submit();
    }
  }, [address, step, submit]);

  const back = useCallback(() => {
    if (step > 1) setStep((step - 1) as CheckoutStep);
    else if (router.canGoBack()) router.back();
    else router.replace('/panier');
  }, [step]);

  return {
    user,
    items,
    step,
    setStep,
    address,
    errors,
    updateAddress,
    patchAddress,
    paymentMethod,
    setPaymentMethod,
    savedCards,
    savedCardId,
    selectSavedCard,
    saveCard,
    setSaveCard,
    creditBalance: credit.balance,
    paystackUrl,
    onPaystackCompleted,
    onPaystackClosed,
    deviceBlock,
    dismissDeviceBlock: () => setDeviceBlock(null),
    retryPayment: submit,
    promo,
    promoError,
    checkingPromo,
    applyPromo,
    removePromo,
    totals,
    placing,
    confirmation,
    next,
    back,
  };
}

export type CheckoutState = ReturnType<typeof useCheckout>;
