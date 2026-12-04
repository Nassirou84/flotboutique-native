/** A card saved by Paystack (GET /payment-methods). The card number and CVV never reach the app. */
export interface PaymentMethod {
  id: string;
  method: 'card';
  /** `visa`, `mastercard`, `amex`... */
  cardBrand: string | null;
  /** Null on a device that is not trusted yet: the API sends only the brand. */
  lastFourDigits: string | null;
  /** "MM/YY", or null on an untrusted device. */
  expiry: string | null;
  isDefault: boolean;
  createdAt: string | null;
}
