import axios from '@/api/client';
import type { ShippingAddress } from '@/types/user';

// PaystackPaymentController (/api/paystack/*). The order is created by initialize-payment and finalized by
// verify-payment once Paystack has collected the money; abort-payment removes a pending, unpaid order.

/** Shape of a finalized order, returned by verify-payment and by an auto-charged initialize-payment. */
export type OrderConfirmation = {
  success: boolean;
  orderNumber: string | null;
  email: string | null;
  estimatedDeliveryAt: string | null;
  totalAmount: number | null;
  fullAddress: string | null;
  items: { productName: string; quantity: number }[];
};

/** What the customer picks at checkout; Paystack's own page collects the card or the wallet and number. */
export type CheckoutPaymentMethod = 'card' | 'mobile_money';

export type InitializePaymentData = {
  shippingAddress: ShippingAddress;
  basketUid: string;
  paymentMethod: CheckoutPaymentMethod;
  /** Cards only: mobile money has no reusable charge token. */
  saveCard?: boolean;
  savedPaymentMethodId?: string | null;
  promoCode?: string;
  /** One key per checkout attempt, kept across retries: the API resumes the same order instead of charging again. */
  idempotencyKey: string;
};

/** A pending order: open `authorization_url` (Paystack's hosted checkout) to collect the payment. */
export type InitializePaymentPending = {
  success: boolean;
  reference: string;
  authorization_url: string | null;
  order_uid: string;
  storeCreditUsed?: number;
  amountDue?: number;
};

/** A saved card charged at once, or an order fully covered by store credit: the order is already final. */
export type InitializePaymentCharged = OrderConfirmation & { status?: 'success'; charged?: boolean; reference?: string };

export type InitializePaymentResponse = InitializePaymentPending | InitializePaymentCharged;

export const isChargedOrder = (res: InitializePaymentResponse): res is InitializePaymentCharged =>
  !(res as InitializePaymentPending).authorization_url &&
  ((res as InitializePaymentCharged).status === 'success' || (res as InitializePaymentCharged).charged === true);

export const initializePayment = async (data: InitializePaymentData): Promise<InitializePaymentResponse> =>
  (await axios.post('/paystack/initialize-payment', data)).data;

/** Verifies the transaction with Paystack and finalizes the matching order. */
export const verifyPayment = async (reference: string): Promise<OrderConfirmation> =>
  (await axios.post('/paystack/verify-payment', { reference })).data;

/** Best-effort cleanup of an abandoned payment; the API never removes a paid order. */
export const abortPayment = async (reference: string, orderUid?: string): Promise<void> => {
  await axios.post('/paystack/abort-payment', { reference, orderUid });
};
